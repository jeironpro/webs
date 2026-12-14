import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";

/**
 * Anchos de ventana que se comparan, en píxeles CSS. El de 390 px equivale a
 * un móvil; el de 1280 px, a un portátil.
 */
const ANCHOS = [390, 1280];

/** Diferencia máxima tolerada en cualquier borde o tamaño, en píxeles. */
const TOLERANCIA = 1;

const ALTO = 1000;

/**
 * Webs que se miden en cada arranque del navegador. Arrancar Chrome cuesta
 * más que medir, así que cada proceso mide varias webs a la vez en iframes
 * paralelos y el total de las 78 webs cabe en una decena de arranques.
 */
const LOTE = 6;

const MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".mp3": "audio/mpeg",
    ".mp4": "video/mp4",
    ".txt": "text/plain; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
};

export const CHROME =
    process.env.CHROME_PATH ??
    [
        "/usr/bin/google-chrome",
        "/usr/bin/google-chrome-stable",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
    ].find((ruta) => existsSync(ruta)) ??
    "google-chrome";

/**
 * Página que mide. Carga cada web en un iframe del ancho pedido, espera a las
 * fuentes, para las animaciones y escribe la caja de cada elemento en un
 * <pre>, que `--dump-dom` devuelve como texto.
 */
const MEDIDOR = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>cajas</title>
    <style>
      html,
      body {
        margin: 0;
        background: #fff;
      }
    </style>
  </head>
  <body>
    <pre id="datos"></pre>
    <script>
      (async () => {
        const params = new URLSearchParams(location.search);
        const urls = JSON.parse(params.get("urls"));
        const ancho = Number(params.get("ancho"));
        const marcos = urls.map((url) => {
          const marco = document.createElement("iframe");
          marco.style.cssText =
            "width:" + ancho + "px;height:${ALTO}px;border:0;position:fixed;left:0;top:0";
          document.body.appendChild(marco);
          const cargado = new Promise((listo) => {
            marco.onload = listo;
            marco.onerror = listo;
            setTimeout(listo, 15000);
            marco.src = url;
          });
          return { marco, cargado };
        });
        await Promise.all(marcos.map((m) => m.cargado));
        await new Promise((listo) => setTimeout(listo, 800));
        const quieto = "* { animation: none !important; transition: none !important; }";
        for (const { marco } of marcos) {
          const doc = marco.contentDocument;
          if (!doc) continue;
          try {
            await doc.fonts.ready;
          } catch {
            /* sin fuentes que esperar */
          }
          const estilo = doc.createElement("style");
          estilo.textContent = quieto;
          (doc.head || doc.documentElement).appendChild(estilo);
        }
        await new Promise((listo) => setTimeout(listo, 200));
        const datos = marcos.map(({ marco }) => {
          const doc = marco.contentDocument;
          const filas = [];
          for (const el of doc.querySelectorAll("body *")) {
            const tag = el.tagName;
            if (/^(SCRIPT|STYLE|LINK|META|BR|TEMPLATE|NOSCRIPT)$/.test(tag)) continue;
            if (el.tagName.toLowerCase() !== "svg" && el.closest("svg")) continue;
            const r = el.getBoundingClientRect();
            const clase =
              typeof el.className === "string" ? el.className.replace(/\\\\s+/g, " ").trim() : "";
            let recortado = 0;
            for (let padre = el.parentElement; padre; padre = padre.parentElement) {
              const estiloPadre = doc.defaultView.getComputedStyle(padre);
              if (/(auto|scroll|hidden|clip)/.test(estiloPadre.overflowX + estiloPadre.overflow)) {
                recortado = 1;
                break;
              }
            }
            filas.push([
              tag,
              clase.slice(0, 60),
              Math.round(r.x),
              Math.round(r.y),
              Math.round(r.width),
              Math.round(r.height),
              recortado,
            ]);
          }
          return {
            ancho: doc.documentElement.clientWidth,
            alto: doc.documentElement.scrollHeight,
            scroll: doc.documentElement.scrollWidth,
            filas,
          };
        });
        document.getElementById("datos").textContent = JSON.stringify(datos);
      })();
    </script>
  </body>
</html>
`;

/**
 * Sello que se inyecta solo en las páginas medidas: fija el azar y el reloj
 * para que dos medidas de la misma web den el mismo contenido. Sin esto, una
 * web que sortea palabras o escribe la hora cambia de cajas sin tocar el CSS.
 */
const SELLO = `<script>(() => {
    const fijo = Date.parse("2026-01-01T00:00:00Z");
    let semilla = 1;
    Math.random = () => {
        semilla = (semilla * 16807) % 2147483647;
        return (semilla - 1) / 2147483646;
    };
    const Reloj = Date;
    class Quieto extends Reloj {
        constructor(...args) {
            if (args.length === 0) super(fijo);
            else super(...args);
        }
        static now() {
            return fijo;
        }
    }
    window.Date = Quieto;
})();</script>`;

/** Mete un script al principio del <head>, antes que los scripts de la web. */
export function inyectarEnHead(html, codigo) {
    const cabeza = html.match(/<head[^>]*>/i);
    if (cabeza) {
        const corte = cabeza.index + cabeza[0].length;
        return html.slice(0, corte) + codigo + html.slice(corte);
    }
    return codigo + html;
}

/**
 * Servidor estático de una carpeta del repo, con la ruta /__cajas__/ para
 * medir. `inyectar(html, url)` puede cambiar las páginas antes de servirlas.
 * `faltas` recibe la ruta de cada petición que devuelve 404.
 */
export function servir(raiz, { inyectar, faltas } = {}) {
    const server = createServer((req, res) => {
        const url = new URL(req.url, "http://127.0.0.1");
        if (url.pathname === "/__cajas__/") {
            res.writeHead(200, { "content-type": MIME[".html"], "cache-control": "no-store" });
            res.end(MEDIDOR);
            return;
        }
        let ruta = decodeURIComponent(url.pathname);
        if (ruta.endsWith("/")) ruta += "index.html";
        const archivo = normalize(join(raiz, ruta));
        if (!archivo.startsWith(raiz) || !existsSync(archivo)) {
            if (faltas) faltas.push(ruta);
            res.writeHead(404, { "content-type": MIME[".txt"] });
            res.end("404");
            return;
        }
        const tipo = MIME[extname(archivo)] ?? "application/octet-stream";
        res.writeHead(200, { "content-type": tipo, "cache-control": "no-store" });
        if (!tipo.startsWith("text/html")) {
            res.end(readFileSync(archivo));
            return;
        }
        let html = readFileSync(archivo, "utf8");
        if (url.searchParams.has("cajas")) html = inyectarEnHead(html, SELLO);
        if (inyectar) html = inyectar(html, url);
        res.end(html);
    });

    return new Promise((listo) => {
        server.listen(0, "127.0.0.1", () => {
            const { port } = server.address();
            listo({
                url: `http://127.0.0.1:${port}`,
                cerrar: () => new Promise((fin) => server.close(fin)),
            });
        });
    });
}

function desescapar(texto) {
    return texto
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, "&");
}

/**
 * Caja de cada elemento de varias webs a un ancho dado, en el mismo arranque
 * del navegador. Bloquea los hosts externos: solo carga el repo, así el
 * resultado no depende de internet. Devuelve una lista en el mismo orden.
 */
export function medir(base, webs, ancho) {
    return new Promise((listo, fallo) => {
        const perfil = join(
            tmpdir(),
            `cajas-${process.pid}-${ancho}-${Date.now()}-${Math.random()}`
        );
        const urls = webs.map((web) => `/${web}/index.html?cajas=1`);
        const destino = `${base.url}/__cajas__/?urls=${encodeURIComponent(
            JSON.stringify(urls)
        )}&ancho=${ancho}`;
        const chrome = spawn(
            CHROME,
            [
                "--headless=new",
                "--disable-gpu",
                "--no-first-run",
                "--no-default-browser-check",
                "--hide-scrollbars",
                "--force-prefers-reduced-motion",
                "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
                `--user-data-dir=${perfil}`,
                `--window-size=${Math.max(ancho, 640)},${ALTO}`,
                "--virtual-time-budget=40000",
                "--dump-dom",
                destino,
            ],
            { stdio: ["ignore", "pipe", "ignore"] }
        );
        let salida = "";
        chrome.stdout.on("data", (trozo) => {
            salida += trozo;
        });
        const limite = setTimeout(() => chrome.kill("SIGKILL"), 120000);
        chrome.on("close", () => {
            clearTimeout(limite);
            rmSync(perfil, { recursive: true, force: true });
            const cuerpo = salida.match(/<pre id="datos">([\s\S]*?)<\/pre>/);
            if (!cuerpo) {
                fallo(new Error(`lote de ${webs.length} webs a ${ancho}px no devolvió medidas`));
                return;
            }
            let datos;
            try {
                datos = JSON.parse(desescapar(cuerpo[1]));
            } catch {
                fallo(
                    new Error(`lote de ${webs.length} webs a ${ancho}px devolvió medidas ilegibles`)
                );
                return;
            }
            if (!Array.isArray(datos) || datos.length !== webs.length) {
                fallo(
                    new Error(
                        `lote de ${webs.length} webs a ${ancho}px devolvió otro número de webs`
                    )
                );
                return;
            }
            for (let i = 0; i < webs.length; i++) {
                if (!datos[i] || !Array.isArray(datos[i].filas) || datos[i].filas.length === 0) {
                    fallo(new Error(`${webs[i]} a ${ancho}px no tiene cajas`));
                    return;
                }
            }
            listo(datos);
        });
    });
}

/**
 * Diferencias entre dos listas de cajas. Compara por orden y exige la misma
 * etiqueta: un elemento nuevo o reordenado también cuenta como cambio.
 */
export function comparar(esperado, actual, tolerancia = TOLERANCIA) {
    const diferencias = [];
    const total = Math.max(esperado.length, actual.length);
    for (let i = 0; i < total; i++) {
        const antes = esperado[i];
        const ahora = actual[i];
        if (!antes || !ahora) {
            diferencias.push({
                indice: i,
                motivo: antes ? "falta" : "anade",
                antes: antes ? `${antes[0]}.${antes[1]}` : "",
                ahora: ahora ? `${ahora[0]}.${ahora[1]}` : "",
                delta: 0,
            });
            continue;
        }
        if (antes[0] !== ahora[0]) {
            diferencias.push({
                indice: i,
                motivo: "etiqueta",
                antes: `${antes[0]}.${antes[1]}`,
                ahora: `${ahora[0]}.${ahora[1]}`,
                delta: 0,
            });
            continue;
        }
        const delta = Math.max(
            Math.abs(antes[2] - ahora[2]),
            Math.abs(antes[3] - ahora[3]),
            Math.abs(antes[4] - ahora[4]),
            Math.abs(antes[5] - ahora[5])
        );
        if (delta > tolerancia) {
            diferencias.push({
                indice: i,
                motivo: "caja",
                antes: `${antes[0]}.${antes[1]}`,
                ahora: `${ahora[0]}.${ahora[1]}`,
                delta,
            });
        }
    }
    return diferencias;
}

/**
 * Carpeta de las maquetas declaradas: una por web. Sirve para los cambios de
 * maqueta que se hacen a propósito (por ejemplo, arreglar un desbordamiento).
 * El fichero guarda la huella de los ficheros de la web y el commit base con
 * el que se registró; se revisa en el PR como cualquier otro cambio.
 */
export const DECLARACIONES = "assets/maquetacion";

/** Nombre del fichero de una declaración. */
export function nombreDeclaracion(web) {
    return `${web}.json`;
}

/**
 * Una declaración solo vale para el commit base con el que se registró. Así
 * no tapa cambios posteriores: al entrar en `main`, el base cambia y la
 * declaración deja de aplicarse.
 */
export function declaracionVigente(declaracion, base) {
    return Boolean(declaracion) && Boolean(base) && declaracion.base === base;
}

/**
 * Problemas de desbordamiento horizontal de una medida: barra en la página o
 * cajas que se salen por la derecha. Se saltan las cajas que viven dentro de
 * un contenedor con scroll propio (`pre` de código, tablas anchas), porque
 * ahí el desplazamiento es a propósito, y las que están a la izquierda del
 * todo (menús fuera de pantalla que se abren con un botón).
 */
export function desbordes(medido, tolerancia = TOLERANCIA) {
    const ancho = medido.ancho ?? 0;
    const fuera = (medido.filas ?? []).filter(
        (fila) => fila[6] !== 1 && fila[2] + fila[4] > ancho + tolerancia
    );
    return {
        barra: (medido.scroll ?? 0) - ancho > tolerancia,
        barraPx: Math.max(0, (medido.scroll ?? 0) - ancho),
        fuera,
        ancho,
    };
}

export { ANCHOS, TOLERANCIA, LOTE };
