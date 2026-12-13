import { spawn } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { leerProjects } from "./lib/data.mjs";
import { CHROME, inyectarEnHead, servir } from "./lib/maquetacion.mjs";
import { RAIZ } from "./lib/huella.mjs";

/**
 * Webs que se cargan: todas las del catálogo. Con argumentos se prueban solo
 * esas (`npm run humo:navegador -- web-csv`).
 */
const WEBS = leerProjects()
    .map((web) => web.id)
    .sort();

const CONCURRENCIA = 3;

/**
 * Sonda que se inyecta al principio del <head>, antes de los scripts de la
 * web. Apunta los errores de consola, las excepciones y las promesas que
 * fallan, y los va escribiendo en un <pre> oculto que `--dump-dom` devuelve.
 * Solo cuenta los recursos del propio servidor: las fuentes y los CDN de
 * fuera están bloqueados a propósito. Un recurso que el servidor no encuentra
 * (404) no dispara `error` en un <link>, así que el servidor los apunta aparte.
 */
const SONDA = `<script>(() => {
    const errores = [];
    const pintar = () => {
        let muro = document.getElementById("sonda");
        if (!muro) {
            muro = document.createElement("pre");
            muro.id = "sonda";
            muro.hidden = true;
            document.documentElement.appendChild(muro);
        }
        muro.textContent = JSON.stringify(errores);
    };
    const apuntar = (texto) => {
        const limpio = String(texto).replace(/\\\\s+/g, " ").trim().slice(0, 300);
        if (limpio && !errores.includes(limpio)) errores.push(limpio);
        pintar();
    };
    console.error = (...args) => apuntar("consola: " + args.map(String).join(" "));
    window.addEventListener(
        "error",
        (evento) => {
            const objetivo = evento.target;
            if (objetivo && objetivo !== window && objetivo.tagName) {
                const src = objetivo.currentSrc || objetivo.src || objetivo.href || "";
                if (!src || src.indexOf(location.origin) !== 0) return;
                // una hoja que cargó y solo falló en un @import de fuera no cuenta
                if (objetivo.tagName === "LINK" && objetivo.sheet) return;
                setTimeout(() => {
                    if (objetivo.tagName === "LINK" && objetivo.sheet) return;
                    apuntar("recurso: " + src);
                }, 0);
                return;
            }
            apuntar("excepcion: " + (evento.message || evento.error));
        },
        true
    );
    window.addEventListener("unhandledrejection", (evento) => {
        const razon = evento.reason;
        apuntar("promesa: " + ((razon && (razon.message || razon)) || "sin motivo"));
    });
    pintar();
    setInterval(pintar, 100);
})();</script>`;

/**
 * Piezas que el navegador pide por su cuenta y que no salen de la página.
 * Un 404 aquí no es un recurso roto del repo.
 */
const RUIDO = new Set(["/favicon.ico"]);

function ancho(web) {
    return web.replace(/[^a-z0-9]/gi, "-");
}
/** Carga una web en Chrome headless con sus scripts y devuelve lo que falla. */
function cargar(base, web) {
    return new Promise((listo, fallo) => {
        const perfil = join(tmpdir(), `humo-${process.pid}-${ancho(web)}-${Date.now()}`);
        const destino = `${base.url}/${web}/index.html?sonda=1`;
        const chrome = spawn(
            CHROME,
            [
                "--headless=new",
                "--disable-gpu",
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
            const muro = salida.match(/<pre[^>]*id="sonda"[^>]*>([\s\S]*?)<\/pre>/);
            if (!muro) {
                fallo(new Error(`${web}: la página no se cargó`));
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
                fallo(new Error(`${web}: la sonda devolvió un texto ilegible`));
            }
        });
    });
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
    let resultados;
    resultados = await cola(webs, CONCURRENCIA, async (web) => {
        const faltas = [];
        const base = await servir(RAIZ, {
            inyectar: (html) => inyectarEnHead(html, SONDA),
            faltas,
        });
        try {
            let errores;
            try {
                errores = await cargar(base, web);
            } catch {
                // Sin GPU, un navegador headless a veces no devuelve el DOM de
                // una página que pinta con WebGL. Se prueba una segunda vez.
                errores = await cargar(base, web);
            }
            for (const ruta of faltas) {
                if (RUIDO.has(ruta)) continue;
                // el 404 de un <img> o un <script> ya llega como "recurso: url"
                const url = base.url + ruta;
                if (errores.some((mensaje) => mensaje.includes(url))) continue;
                const aviso = `falta (404): ${ruta}`;
                if (!errores.includes(aviso)) errores.push(aviso);
            }
            return { web, errores };
        } catch (error) {
            return { web, error: error.message };
        } finally {
            await base.cerrar();
        }
    });

    const enCI = Boolean(process.env.GITHUB_ACTIONS);
    let fallos = 0;
    for (const { web, errores, error } of resultados) {
        if (error) {
            fallos++;
            console.log(`  x ${web}: ${error}`);
            if (enCI) console.log(`::error file=${web}/index.html::${error}`);
            continue;
        }
        if (errores.length === 0) continue;
        fallos++;
        console.log(`  ! ${web}: ${errores.length} errores`);
        if (enCI) console.log(`::error file=${web}/index.html::${errores.join(" | ")}`);
        for (const mensaje of errores.slice(0, 5)) console.log(`      ${mensaje}`);
    }

    console.log(`humo:navegador: ${webs.length} webs en Chrome headless, ${fallos} con errores.`);
    process.exitCode = fallos > 0 ? 1 : 0;
}

main();
