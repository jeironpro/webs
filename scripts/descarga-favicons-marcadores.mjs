import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RAIZ } from "./lib/huella.mjs";

/*
 * Migración de descargar_iconos.py. Descarga el favicon de cada enlace de
 * web-marcadores que aún no tiene icono y actualiza el manifiesto
 * ICONOS_ENLACES de web-marcadores/js/script.js.
 *
 *   node scripts/descarga-favicons-marcadores.mjs
 *
 * Orden de fuentes (igual que el script original): <link rel="icon"> del
 * HTML, Google s2/favicons, /favicon.ico del dominio, DuckDuckGo y, por
 * último, un icono MDI de api.iconify.design.
 */

const DIR_WEB = join(RAIZ, "web-marcadores");
const DATA_FILE = join(DIR_WEB, "js", "script.js");
const ICON_DIR = join(DIR_WEB, "assets", "favicons", "enlaces");
const FALLBACK_API = "https://api.iconify.design";
const DEFAULT_EXT = "png";
const TIMEOUT = 10000;
const GOOGLE_FAVICON = "https://www.google.com/s2/favicons?domain={domain}&sz=64";
const HEADERS = {
    "User-Agent":
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
};

const EXTENSIONES = ["svg", "jpg", "jpeg", "ico", "gif", "png", "webp"];
const EXCEPCIONES_DOMINIO = ["github.io"];

const REMAP = {
    juego: "gamepad",
    web: "earth",
    calculadora: "calculator",
    codigos: "code-json",
    codi: "code-bracket",
    algoritmos: "sitemap",
    calendario: "calendar",
    pokemon: "pokeball",
    sopa: "square-opacity",
    sudoku: "check-circle",
    trivia: "help-box",
    serpiente: "arrow-up-right",
    carta: "credit-card",
    palabra: "uppercase-letter",
    marcadores: "bookmark",
    linkedin: "linkedin",
    threads: "message-diamond",
    instagram: "brand-instagram",
    facebook: "brand-facebook",
    github: "github",
    jira: "bug",
    google: "google",
    aws: "amazon",
    python: "python",
    flask: "flask",
    django: "django",
    fastapi: "fastapi",
    tailwind: "tailwindcss",
    react: "react",
    svelte: "svelte",
    vue: "vuejs",
    angular: "angular",
    node: "nodejs",
    typescript: "typescript",
    javascript: "javascript",
    html: "html5",
    css: "css3",
    mongodb: "mongodb",
    postgresql: "postgresql",
    mysql: "database",
    docker: "docker",
    kubernetes: "kubernetes",
    redis: "redis",
    terraform: "terraform",
    cli: "terminal",
    api: "api-connection",
    server: "server",
    frontend: "monitor",
    backend: "database",
    blog: "blog",
    portfolio: "palette",
    site: "earth",
    page: "page-down",
    demo: "playbox",
    proyecto: "folder",
    project: "folder",
};

mkdirSync(ICON_DIR, { recursive: true });

function limpiarNombre(texto) {
    return texto.toLowerCase().replaceAll(" ", "_");
}

function esDominioExcepcion(domain) {
    const d = (domain || "").toLowerCase().replace(/\/+$/, "");
    return EXCEPCIONES_DOMINIO.some((exc) => d === exc || d.endsWith(`.${exc}`));
}

function claveDominio(domain) {
    return domain.toLowerCase().replaceAll(".", "_").replaceAll(":", "_");
}

function extraerEnlacesDesdeJs(ruta) {
    const contenido = readFileSync(ruta, "utf8");
    const enlaces = [];
    const re = /\{\s*nombre\s*:\s*"([^"]+)"\s*,\s*descripcion\s*:[^}]*?url\s*:\s*"([^"]+)"/gs;
    for (const m of contenido.matchAll(re)) {
        enlaces.push([m[1], m[2]]);
    }
    return enlaces;
}

function dominioDeUrl(url) {
    try {
        return new URL(url).hostname || "localhost";
    } catch {
        return url;
    }
}

function iconoYaExiste(clave) {
    return EXTENSIONES.some((ext) => existsSync(join(ICON_DIR, `${clave}.${ext}`)));
}

async function pedir(url, opciones = {}) {
    try {
        return await fetch(url, {
            headers: HEADERS,
            redirect: "follow",
            signal: AbortSignal.timeout(TIMEOUT),
            ...opciones,
        });
    } catch {
        return null;
    }
}

async function obtenerHtml(url) {
    const resp = await pedir(url);
    if (!resp || resp.status !== 200) return null;
    const tipo = (resp.headers.get("content-type") || "").toLowerCase();
    if (!tipo.includes("text/html")) return null;
    return resp.text();
}

function extensionSegunContentType(contentType, url) {
    const ctype = (contentType || "").toLowerCase();
    if (ctype.includes("svg")) return "svg";
    if (ctype.includes("icon") || ctype.endsWith("/ico")) return "ico";
    if (ctype.includes("png")) return "png";
    if (ctype.includes("jpeg") || ctype.includes("jpg")) return "jpg";
    if (ctype.includes("gif")) return "gif";
    if (ctype.includes("webp")) return "webp";
    const ruta = new URL(url, "https://x.invalid").pathname;
    const ext = ruta.split(".").pop().toLowerCase();
    if (EXTENSIONES.includes(ext)) return ext;
    return null;
}

function guardarDataUri(dataUri, destino) {
    const m = dataUri.match(/^data:([^;,]+)?(;base64)?,([\s\S]*)$/);
    if (!m) return null;
    const mime = (m[1] || "").toLowerCase();
    const base64 = Boolean(m[2]);
    const datos = m[3];
    const ext = mime.includes("svg")
        ? "svg"
        : mime.includes("png")
          ? "png"
          : mime.includes("icon")
            ? "ico"
            : null;
    if (!ext) return null;
    let contenido;
    try {
        contenido = base64
            ? Buffer.from(datos, "base64")
            : Buffer.from(decodeURIComponent(datos), "utf8");
    } catch {
        return null;
    }
    if (!contenido.length) return null;
    const ruta = `${destino.slice(0, destino.lastIndexOf("."))}.${ext}`;
    writeFileSync(ruta, contenido);
    return ruta;
}

async function descargarArchivo(url, destino) {
    const resp = await pedir(url);
    if (!resp || resp.status !== 200) return null;
    const contenido = Buffer.from(await resp.arrayBuffer());
    if (contenido.length <= 100) return null;
    const contentType = (resp.headers.get("content-type") || "").toLowerCase();
    if (!(contentType.includes("image") || contentType.includes("octet-stream") || !contentType)) {
        return null;
    }
    const ext = extensionSegunContentType(contentType, url);
    const ruta = ext ? `${destino.slice(0, destino.lastIndexOf("."))}.${ext}` : destino;
    writeFileSync(ruta, contenido);
    return ruta;
}

function descargarViaGoogleFavicon(domain, destino) {
    return descargarArchivo(GOOGLE_FAVICON.replace("{domain}", domain), destino);
}

function descargarFaviconDirecto(domain, destino) {
    return descargarArchivo(`https://${domain}/favicon.ico`, destino);
}

function descargarFaviconDuckduckgo(domain, destino) {
    return descargarArchivo(`https://icons.duckduckgo.com/ip3/${domain}.ico`, destino);
}

function prioridadIcono(tag) {
    const t = tag.toLowerCase();
    const m = t.match(/sizes\s*=\s*["']?(\d+)x\d+/);
    let size = m ? Number(m[1]) : 16;
    if (t.includes("apple-touch-icon")) size = Math.max(size, 180);
    return size;
}

async function descargarFaviconDesdeHtml(paginaUrl, destino) {
    const html = await obtenerHtml(paginaUrl);
    if (!html) return null;
    const base = paginaUrl.endsWith("/") ? paginaUrl : `${paginaUrl}/`;

    const candidatos = [];
    const re = /<link\b[^>]*?(?:\s*href\s*=\s*"([^"]*)"|\s*href\s*=\s*'([^']*)')[^>]*>/gi;
    for (const m of html.matchAll(re)) {
        const tag = m[0];
        if (!/\brel\s*=\s*["'](?:shortcut\s+)?(?:apple-touch-)?icon["']/i.test(tag)) continue;
        const href = (m[1] || m[2] || "").trim();
        if (href) candidatos.push([prioridadIcono(tag), href]);
    }
    candidatos.sort((a, b) => b[0] - a[0]);

    for (const [, href] of candidatos) {
        if (href.startsWith("data:")) {
            const ruta = guardarDataUri(href, destino);
            if (ruta) return ruta;
        } else {
            const ruta = await descargarArchivo(new URL(href, base).href, destino);
            if (ruta) return ruta;
        }
    }
    return descargarArchivo(new URL("favicon.ico", base).href, destino);
}

async function descargarFallbackPixel(nombreClave, destino) {
    const nombre = nombreClave.toLowerCase();
    let iconKey = "link";
    for (const [key, mapped] of Object.entries(REMAP)) {
        if (nombre.includes(key)) {
            iconKey = mapped;
            break;
        }
    }
    return descargarArchivo(`${FALLBACK_API}/mdi/${iconKey}.svg`, destino);
}

async function descargarIconoPara(clave, nombre, domain, paginaUrl) {
    const destino = join(ICON_DIR, `${clave}.${DEFAULT_EXT}`);

    let ruta = await descargarFaviconDesdeHtml(paginaUrl, destino);
    if (ruta) return ruta;

    if (domain && domain !== "localhost") {
        ruta = await descargarViaGoogleFavicon(domain, destino);
        if (ruta) return ruta;
        ruta = await descargarFaviconDirecto(domain, destino);
        if (ruta) return ruta;
        ruta = await descargarFaviconDuckduckgo(domain, destino);
        if (ruta) return ruta;
    }

    return descargarFallbackPixel(nombre, destino);
}

/* Reescribe ICONOS_ENLACES con los iconos presentes en la carpeta */
function actualizarManifiesto() {
    const archivos = readdirSync(ICON_DIR)
        .filter((f) => EXTENSIONES.includes(f.split(".").pop().toLowerCase()))
        .sort((a, b) => a.localeCompare(b));
    const lineas = archivos
        .map((archivo) => {
            const clave = archivo.slice(0, archivo.lastIndexOf("."));
            const comilla = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(clave) ? clave : `"${clave}"`;
            return `    ${comilla}: "${archivo}",`;
        })
        .join("\n");
    const contenido = readFileSync(DATA_FILE, "utf8");
    const inicio = contenido.indexOf("const ICONOS_ENLACES = {");
    if (inicio === -1) throw new Error("No se encuentra ICONOS_ENLACES en script.js");
    const fin = contenido.indexOf("\n};", inicio);
    const nuevo = `const ICONOS_ENLACES = {\n${lineas}\n};`;
    writeFileSync(DATA_FILE, contenido.slice(0, inicio) + nuevo + contenido.slice(fin + 3));
    return archivos.length;
}

const enlaces = extraerEnlacesDesdeJs(DATA_FILE);
const totalEnlaces = enlaces.length;
let descargados = 0;
let omitidos = 0;
let fallaron = 0;
const dominiosProcesados = new Set();

console.log(`Encontrados ${totalEnlaces} enlaces en ${DATA_FILE}`);
console.log(`Directorio de iconos: ${ICON_DIR}\n`);

let idx = 0;
for (const [nombre, url] of enlaces) {
    idx++;
    const domain = dominioDeUrl(url);
    let clave;
    let fuente;
    if (domain && domain !== "localhost" && !esDominioExcepcion(domain)) {
        clave = claveDominio(domain);
        fuente = "dominio";
    } else {
        clave = limpiarNombre(nombre);
        fuente = "nombre";
    }
    if (dominiosProcesados.has(clave)) continue;
    dominiosProcesados.add(clave);

    if (iconoYaExiste(clave)) {
        omitidos++;
        console.log(`[${idx}/${totalEnlaces}] ${clave} (${fuente}) -> omite (ya existe)`);
        continue;
    }

    console.log(`[${idx}/${totalEnlaces}] ${clave} (${fuente})`);
    const resultado = await descargarIconoPara(clave, nombre, domain, url);
    if (resultado) {
        console.log(`  -> OK: ${resultado.split("/").pop()}`);
        descargados++;
    } else {
        console.log("  -> FALLÓ");
        fallaron++;
    }
}

const totalIconos = actualizarManifiesto();

console.log("\n=== RESUMEN ===");
console.log(`Total enlaces: ${totalEnlaces}`);
console.log(`Iconos únicos procesados: ${dominiosProcesados.size}`);
console.log(`Descargados: ${descargados}`);
console.log(`Omitidos (ya existían): ${omitidos}`);
console.log(`Fallidos: ${fallaron}`);
console.log(`Manifiesto ICONOS_ENLACES: ${totalIconos} iconos`);
