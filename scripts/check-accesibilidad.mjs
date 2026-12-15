import { spawn } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { entradas } from "./lib/data.mjs";
import { CHROME, servir } from "./lib/maquetacion.mjs";
import { RAIZ } from "./lib/huella.mjs";

/**
 * Webs que se revisan: el catálogo y las páginas de sus subcatálogos. Con
 * argumentos se prueban solo esas (`npm run accesibilidad:check -- web-csv`).
 */
const WEBS = entradas()
    .filter((web) => existsSync(join(RAIZ, web, "index.html")))
    .sort();

const CONCURRENCIA = 3;

/**
 * Intentos por web. En CI, con el runner cargado, un arranque de Chrome puede
 * morir sin devolver el DOM; se reintenta con un perfil nuevo antes de dar la
 * web por rota.
 */
const INTENTOS = 3;
/**
 * Tope de espera por página. Queda alto por si una web lenta tarda en escribir
 * el DOM; con el 3D desactivado (ver `revisar`) ya no se alcanza.
 */
const LIMITE_CARGA = 240000;

/** Avisos que se listan por web y por tipo, para que la salida no se desborde. */
const TOPE = 20;

/**
 * Sonda que se inyecta al final del <body> y revisa la página ya cargada, con
 * sus scripts ejecutados. Escribe los hallazgos en un <pre> oculto que
 * `--dump-dom` devuelve.
 *
 * Mide el contraste con el color de texto y el fondo que resultan de las hojas
 * de estilo: se sube por los padres hasta un fondo opaco. Si algún padre pinta
 * una imagen o un degradado, no se puede saber el color real y el elemento no
 * cuenta.
 */
const SONDA = `<script>(() => {
    const salida = document.getElementById("accesibilidad");
    const hallazgos = [];
    const apuntar = (tipo, texto) => hallazgos.push([tipo, String(texto).replace(/\\s+/g, " ").trim().slice(0, 160)]);
    const nombre = (el) => {
        const aria = el.getAttribute("aria-label");
        if (aria && aria.trim()) return aria.trim();
        const ref = el.getAttribute("aria-labelledby");
        if (ref) {
            const texto = ref
                .split(/\\s+/)
                .map((id) => {
                    const nodo = document.getElementById(id);
                    return nodo ? nodo.textContent : "";
                })
                .join(" ")
                .trim();
            if (texto) return texto;
        }
        if (el.id) {
            const etiqueta = document.querySelector('label[for="' + CSS.escape(el.id) + '"]');
            if (etiqueta && etiqueta.textContent.trim()) return etiqueta.textContent.trim();
        }
        const envuelta = el.closest("label");
        if (envuelta && envuelta.textContent.trim()) return envuelta.textContent.trim();
        for (const atributo of ["alt", "title"]) {
            const valor = el.getAttribute(atributo);
            if (valor && valor.trim()) return valor.trim();
        }
        if (el.tagName === "INPUT" && /^(submit|reset|button)$/.test(el.type)) return el.value || "boton";
        const texto = (el.textContent || "").trim();
        if (texto) return texto;
        return "";
    };
    const rgb = (color) => {
        const m = /^rgba?\\(([^)]+)\\)$/.exec(color || "");
        if (!m) return null;
        const partes = m[1].split(/[,/ ]+/).filter(Boolean);
        const numeros = partes.map((p) => (p.endsWith("%") ? Number(p.slice(0, -1)) * 2.55 : Number(p)));
        if (numeros.length < 3 || numeros.some((n) => !isFinite(n))) return null;
        return { r: numeros[0], g: numeros[1], b: numeros[2], a: numeros.length > 3 ? numeros[3] : 1 };
    };
    const luz = (c) => {
        const canal = (v) => {
            const x = v / 255;
            return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * canal(c.r) + 0.7152 * canal(c.g) + 0.0722 * canal(c.b);
    };
    const razon = (a, b) => {
        const la = luz(a);
        const lb = luz(b);
        return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
    };
    const encima = (arriba, abajo) => ({
        r: arriba.r * arriba.a + abajo.r * (1 - arriba.a),
        g: arriba.g * arriba.a + abajo.g * (1 - arriba.a),
        b: arriba.b * arriba.a + abajo.b * (1 - arriba.a),
        a: 1,
    });
    const fondo = (el) => {
        const capas = [];
        for (let nodo = el; nodo; nodo = nodo.parentElement) {
            const estilo = getComputedStyle(nodo);
            if (estilo.backgroundImage && estilo.backgroundImage !== "none") return null;
            const color = rgb(estilo.backgroundColor);
            if (!color || color.a === 0) continue;
            capas.push(color);
            if (color.a >= 1) break;
        }
        let base = { r: 255, g: 255, b: 255, a: 1 };
        for (let i = capas.length - 1; i >= 0; i--) base = encima(capas[i], base);
        return base;
    };
    const firma = (el) => {
        const clase = typeof el.className === "string" ? el.className.trim().split(/\\s+/)[0] : "";
        return el.tagName.toLowerCase() + (clase ? "." + clase : "");
    };
    const visible = (el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) return false;
        const estilo = getComputedStyle(el);
        return estilo.visibility !== "hidden" && Number(estilo.opacity) > 0.1;
    };

    const revisar = () => {
        // 1. un solo h1. Se saltan los que van dentro de contenido renderizado
        // marcado con data-documento: ese contenido trae su propia estructura.
        const titulos = Array.from(document.querySelectorAll("h1")).filter(
            (h) => !h.closest("[data-documento]")
        );
        if (titulos.length !== 1) {
            const textos = Array.from(titulos)
                .map((h) => (h.textContent || "").trim().slice(0, 40))
                .join(" | ");
            apuntar("h1", titulos.length + " h1" + (textos ? ": " + textos : ""));
        }

        // 2. imagenes con alt
        for (const img of document.images) {
            if (!img.hasAttribute("alt")) apuntar("alt", "img sin alt: " + (img.getAttribute("src") || "(sin src)"));
        }

        // 3. controles con nombre accesible
        const controles = document.querySelectorAll("a[href], button, input, select, textarea");
        for (const control of controles) {
            if (control.tagName === "INPUT" && control.type === "hidden") continue;
            if (control.hasAttribute("disabled")) continue;
            if (!visible(control)) continue;
            if (!nombre(control)) apuntar("nombre", firma(control) + " sin nombre accesible");
        }

        // 4. contraste del texto
        const vistos = new Set();
        for (const el of document.querySelectorAll("body *")) {
            if (!visible(el)) continue;
            if (el.closest("svg")) continue;
            if (el.closest("[aria-hidden='true'], [disabled]")) continue;
            const propio = Array.from(el.childNodes).some(
                (nodo) => nodo.nodeType === 3 && nodo.textContent.trim().length > 0
            );
            if (!propio) continue;
            const estilo = getComputedStyle(el);
            const texto = rgb(estilo.color);
            const atras = fondo(el);
            if (!texto || !atras) continue;
            const tamano = parseFloat(estilo.fontSize);
            const grueso = Number(estilo.fontWeight) >= 700;
            const grande = tamano >= 24 || (tamano >= 18.66 && grueso);
            const minimo = grande ? 3 : 4.5;
            const medida = razon(texto, atras);
            if (medida >= minimo - 0.01) continue;
            const muestra = (el.textContent || "").trim().slice(0, 30);
            // un aviso por clase: 300 tarjetas iguales son el mismo problema
            const clave = firma(el);
            if (vistos.has(clave)) continue;
            vistos.add(clave);
            const hex = (c) =>
                "#" +
                [c.r, c.g, c.b]
                    .map((v) => Math.round(v).toString(16).padStart(2, "0"))
                    .join("");
            apuntar(
                "contraste",
                medida.toFixed(2) + ":1 (minimo " + minimo + ") " + hex(texto) + " sobre " + hex(atras) + ": " + firma(el) + ' "' + muestra + '"'
            );
        }
    };

    const escribir = () => {
        salida.textContent = JSON.stringify(hallazgos);
    };
    let hecho = false;
    const arrancar = () => {
        if (hecho) return;
        hecho = true;
        try {
            revisar();
        } catch (error) {
            apuntar("error", "la revision fallo: " + (error && error.message));
        }
        escribir();
    };
    window.addEventListener("load", () => setTimeout(arrancar, 1200));
    // si load nunca llega, se revisa igual
    setTimeout(arrancar, 6000);
})();</script>`;

/** Mete el código antes de </body>, para que la página ya esté en el documento. */
function inyectarEnCola(html, codigo) {
    const cierre = html.search(/<\/body\s*>/i);
    if (cierre < 0) return html + codigo;
    return html.slice(0, cierre) + codigo + html.slice(cierre);
}

function ancho(web) {
    return web.replace(/[^a-z0-9]/gi, "-");
}

/** Carga una web en Chrome headless y devuelve sus hallazgos. */
function revisar(base, web) {
    return new Promise((listo, fallo) => {
        const perfil = join(tmpdir(), `accesibilidad-${process.pid}-${ancho(web)}-${Date.now()}`);
        const destino = `${base.url}/${web}/index.html`;
        const chrome = spawn(
            CHROME,
            [
                "--headless=new",
                "--disable-gpu",
                // el check solo mira el DOM y los estilos: sin WebGL ni WebGPU
                // una máquina sin GPU no se cuelga dibujando en software; las
                // webs con 3D muestran su aviso de respaldo
                "--disable-3d-apis",
                // los runners de CI dan 64 MB a /dev/shm; sin esto, una página
                // pesada agota la memoria compartida y el renderer muere
                "--disable-dev-shm-usage",
                "--no-first-run",
                "--no-default-browser-check",
                "--hide-scrollbars",
                "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
                `--user-data-dir=${perfil}`,
                "--window-size=1280,900",
                "--virtual-time-budget=8000",
                "--dump-dom",
                destino,
            ],
            { stdio: ["ignore", "pipe", "pipe"] }
        );
        let salida = "";
        let avisos = "";
        chrome.stdout.on("data", (trozo) => {
            salida += trozo;
        });
        chrome.stderr.on("data", (trozo) => {
            // solo la cola: sirve para saber por qué murió el navegador
            avisos = (avisos + trozo).slice(-600);
        });
        let agotado = false;
        const limite = setTimeout(() => {
            agotado = true;
            chrome.kill("SIGKILL");
        }, LIMITE_CARGA);
        chrome.on("close", (codigo, senal) => {
            clearTimeout(limite);
            rmSync(perfil, { recursive: true, force: true });
            const muro = salida.match(/<pre[^>]*id="accesibilidad"[^>]*>([\s\S]*?)<\/pre>/);
            if (!muro) {
                // el detalle separa una página lenta de un navegador que murió
                const causa = agotado
                    ? `no respondió en ${LIMITE_CARGA / 1000} s`
                    : senal
                      ? `señal ${senal}`
                      : `código ${codigo}`;
                const cola = avisos.trim().split("\n").filter(Boolean).slice(-2).join(" | ");
                fallo(
                    new Error(`la página no se cargó (chrome: ${causa}${cola ? `; ${cola}` : ""})`)
                );
                return;
            }
            const texto = muro[1]
                .replace(/&lt;/g, "<")
                .replace(/&gt;/g, ">")
                .replace(/&quot;/g, '"')
                .replace(/&amp;/g, "&");
            try {
                listo(JSON.parse(texto));
            } catch {
                fallo(new Error("la sonda devolvió un texto ilegible"));
            }
        });
    });
}

/**
 * Revisa la web y, si Chrome no devuelve el DOM, lo intenta otra vez con un
 * perfil limpio. Cada reintento se avisa, para que un fallo intermitente no pase
 * desapercibido en el log del check.
 */
async function revisarConReintentos(base, web) {
    let ultimo = null;
    for (let intento = 1; intento <= INTENTOS; intento++) {
        try {
            return await revisar(base, web);
        } catch (error) {
            ultimo = error;
            if (intento === INTENTOS) break;
            const aviso = `${web}: ${error.message} (intento ${intento}/${INTENTOS})`;
            console.log(`  … ${aviso}`);
            if (process.env.GITHUB_ACTIONS) {
                console.log(`::warning file=${web}/index.html::${error.message}`);
            }
            await new Promise((listo) => setTimeout(listo, 500 * intento));
        }
    }
    throw ultimo;
}

async function cola(items, concurrency, trabajo) {
    const resultados = new Array(items.length);
    let indice = 0;
    async function obrero() {
        while (indice < items.length) {
            const pos = indice++;
            resultados[pos] = await trabajo(items[pos]);
        }
    }
    await Promise.all(Array.from({ length: concurrency }, obrero));
    return resultados;
}

async function main() {
    const opciones = process.argv.slice(2);
    const solo = opciones.filter((a) => !a.startsWith("--"));
    const webs = solo.length > 0 ? solo : WEBS;
    const ausentes = webs.filter((web) => !existsSync(join(RAIZ, web, "index.html")));
    if (ausentes.length > 0) {
        console.error(`Sin index.html: ${ausentes.join(", ")}`);
        process.exit(1);
    }
    const resultados = await cola(webs, CONCURRENCIA, async (web) => {
        const base = await servir(RAIZ, {
            inyectar: (html) => {
                if (!html.includes('id="accesibilidad"')) {
                    html = html.replace(
                        /(<body[^>]*>)/i,
                        '$1<pre id="accesibilidad" hidden></pre>'
                    );
                }
                return inyectarEnCola(html, SONDA);
            },
        });
        try {
            return { web, hallazgos: await revisarConReintentos(base, web) };
        } catch (error) {
            return { web, error: error.message };
        } finally {
            await base.cerrar();
        }
    });

    const enCI = Boolean(process.env.GITHUB_ACTIONS);
    let fallos = 0;
    for (const { web, hallazgos, error } of resultados) {
        if (error) {
            fallos++;
            console.log(`  x ${web}: ${error}`);
            if (enCI) console.log(`::error file=${web}/index.html::${error}`);
            continue;
        }
        if (hallazgos.length === 0) continue;
        fallos++;
        console.log(`  ! ${web}: ${hallazgos.length} hallazgos`);
        const vistos = new Map();
        for (const [tipo, texto] of hallazgos) {
            const cuantos = vistos.get(tipo) ?? 0;
            if (cuantos >= TOPE) continue;
            vistos.set(tipo, cuantos + 1);
            console.log(`      ${tipo}: ${texto}`);
        }
        if (enCI) {
            const resumen = hallazgos
                .slice(0, 12)
                .map(([, texto]) => texto)
                .join(" | ");
            console.log(`::error file=${web}/index.html::${resumen}`);
        }
    }

    console.log(`accesibilidad: ${webs.length} webs en Chrome headless, ${fallos} con hallazgos.`);
    process.exitCode = fallos > 0 ? 1 : 0;
}

main();
