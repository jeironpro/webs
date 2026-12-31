import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Aviso de copyright común; admite saltos de línea de Prettier. */
export const AVISO_PIE =
    /© Todos los derechos reservados\s*<span[^>]*data-year[^>]*>\d{4}<\/span>\s*-\s*JeironPro/;

/** Enlace a Material Symbols servido por Google Fonts. */
const MATERIAL_SYMBOLS = /fonts\.googleapis\.com\/css2?\?[^"']*Material(\+|%20|\s)?Symbols/;

/** Un SVG completo: el icono se escribe a mano en el HTML. */
const SVG_ICONO = /<svg\b[^>]*>[\s\S]*?<\/svg>/gi;

/** Lo que no se considera icono propio en un SVG: un gráfico con su rol o marca. */
const SVG_GRAFICO = /\b(?:role\s*=\s*["']img["']|data-grafico|role\s*=\s*["']presentation["'])/i;
const SVG_ETIQUETA_ARIA = /<svg\b[^>]*aria-label\s*=/i;

/** Símbolos de flecha, estrella, check y parecidos que se usan como icono. */
const SIMBOLO_ICONO = /[\u2190-\u2199\u2600-\u27BF\u2B00-\u2BFF]/g;
const VARIACION_EMOJI = /\uFE0F/;

/** Comentarios de código que explican pasos con flechas. */
const COMENTARIO_HTML = /<!--[\s\S]*?-->/g;

/** Quita lo que es texto o código literal: no es un icono. */
function textoDeInterfaz(texto) {
    return texto
        .replace(COMENTARIO_HTML, "")
        .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, " ")
        .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, " ")
        .replace(/<kbd\b[^>]*>[\s\S]*?<\/kbd>/gi, " ")
        .replace(/<samp\b[^>]*>[\s\S]*?<\/samp>/gi, " ")
        .replace(/<[^>]+>/g, " ");
}

/** Quita scripts y estilos: el código que dibuja no es un icono escrito a mano. */
function textoVisible(html) {
    return html
        .replace(/<script\b[\s\S]*?<\/script>/gi, "")
        .replace(/<style\b[\s\S]*?<\/style>/gi, "");
}

/** Etiquetas que abren y cierran contenedores donde puede vivir una escena. */
const CONTENEDOR =
    /<(\/?)div\b[^>]*>|<(\/?)figure\b[^>]*>|<(\/?)section\b[^>]*>|<(\/?)span\b[^>]*>/gi;

/**
 * Un SVG está dentro de una escena si, al mirar las etiquetas que se abren y
 * cierran antes de él, hay un contenedor con data-grafico todavía abierto.
 */
function dentroDeGrafico(texto, pos) {
    const pila = [];
    for (const m of texto.slice(0, pos).matchAll(CONTENEDOR)) {
        const cierra = m[1] || m[2] || m[3] || m[4];
        if (cierra) {
            pila.pop();
            continue;
        }
        pila.push(/data-grafico/.test(m[0]));
    }
    return pila.includes(true);
}

/** SVG de icono sin contar los que están dentro de una escena marcada. */
function svgDeIconoFueraDeGrafico(html) {
    const texto = textoVisible(html);
    return [...texto.matchAll(SVG_ICONO)]
        .filter((m) => {
            const svg = m[0];
            if (SVG_GRAFICO.test(svg) || SVG_ETIQUETA_ARIA.test(svg)) return false;
            return !dentroDeGrafico(texto, m.index);
        })
        .map((m) => m[0]);
}

/** Símbolos o emojis usados como icono dentro del texto de la página. */
function simbolosDeIcono(html) {
    const visible = textoDeInterfaz(textoVisible(html));
    const simbolos = [...new Set(visible.match(SIMBOLO_ICONO) ?? [])];
    if (VARIACION_EMOJI.test(visible)) simbolos.push("\uFE0F");
    return simbolos;
}

/** Imágenes de la web que se usan como icono propio (no el favicon). */
function imagenesDeIcono(html) {
    const encontradas = [];
    for (const etiqueta of textoVisible(html).match(/<img\b[^>]*>/gi) ?? []) {
        const src = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(etiqueta)?.[1] ?? "";
        const esIconoPropio =
            /\.(?:svg|png|webp|gif|ico)(?:\?[^"']*)?$/i.test(src) &&
            /assets\/(?:icons?|img|images?)\//i.test(src) &&
            /icon/i.test(src) &&
            !/favicon|logo/i.test(src);
        if (esIconoPropio) encontradas.push(src);
    }
    return encontradas;
}

/** Lee todos los .js de una carpeta, sin dependencias de terceros. */
function leerJs(carpeta) {
    let salida = "";
    if (!existsSync(carpeta)) return salida;
    for (const entrada of readdirSync(carpeta, { withFileTypes: true, recursive: true })) {
        if (!entrada.isFile()) continue;
        if (!/\.m?js$/.test(entrada.name)) continue;
        const ruta = join(entrada.parentPath ?? carpeta, entrada.name);
        if (/[/\\](vendor|node_modules)[/\\]/.test(ruta)) continue;
        try {
            salida += `${readFileSync(ruta, "utf8")}\n`;
        } catch {
            /* fichero ilegible: se salta */
        }
    }
    return salida;
}

/** Rutas de los favicons declarados en el HTML. */
function faviconsDe(html) {
    const rutas = [];
    for (const etiqueta of html.match(/<link\b[^>]*>/gi) ?? []) {
        if (!/\brel\s*=\s*["'](?:shortcut )?icon["']/i.test(etiqueta)) continue;
        const href = /\bhref\s*=\s*["']([^"']+)["']/i.exec(etiqueta)?.[1] ?? "";
        if (href) rutas.push(href);
    }
    return rutas;
}

/** Ruta del primer favicon declarado en el HTML, o "" si no hay enlace. */
export function faviconDe(html) {
    return faviconsDe(html)[0] ?? "";
}

/** Imágenes que la web muestra como logo dentro de header o nav. */
function logosDeCabecera(html) {
    const sinGuiones = html
        .replace(/<script\b[\s\S]*?<\/script>/gi, "")
        .replace(/<svg\b[\s\S]*?<\/svg>/gi, "");
    const bloques = sinGuiones.match(/<(?:header|nav)\b[\s\S]*?<\/(?:header|nav)>/gi) ?? [];
    const logos = new Set();
    for (const bloque of bloques) {
        for (const imagen of bloque.match(/<img\b[^>]*>/gi) ?? []) {
            const src = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(imagen)?.[1] ?? "";
            if (src) logos.add(src);
        }
    }
    return [...logos];
}

const normalizarRuta = (ruta) => ruta.replace(/^\.\//, "").replace(/^\/+/, "");

/**
 * Problemas de estándares de una web a partir de su HTML y su JS. Es una
 * función pura para poder probarla sin tocar el disco.
 */
export function problemasDeHtml(html, { faviconExiste = true, js = "" } = {}) {
    const problemas = [];

    const favicon = faviconDe(html);
    if (!favicon) problemas.push('sin <link rel="icon">');
    else if (!faviconExiste) problemas.push(`el favicon no existe: ${favicon}`);

    const favicons = new Set(faviconsDe(html).map(normalizarRuta));
    if (favicons.size > 0) {
        for (const logo of logosDeCabecera(html)) {
            if (!favicons.has(normalizarRuta(logo))) {
                problemas.push(`el logo de la cabecera no usa el favicon: ${logo}`);
            }
        }
    }

    if (!MATERIAL_SYMBOLS.test(html)) {
        problemas.push("sin Material Symbols de Google Fonts");
    }

    for (const svg of svgDeIconoFueraDeGrafico(html)) {
        problemas.push(
            `icono SVG dibujado a mano en vez de Google Fonts: ${svg.replace(/\s+/g, " ").slice(0, 60)}`
        );
    }

    for (const imagen of new Set(imagenesDeIcono(html))) {
        problemas.push(`icono en imagen propia en vez de Google Fonts: ${imagen}`);
    }

    const simbolos = simbolosDeIcono(html);
    if (simbolos.length > 0) {
        problemas.push(`símbolos usados como icono en vez de Google Fonts: ${simbolos.join(" ")}`);
    }

    const pies = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi) ?? [];
    if (!pies.some((pie) => AVISO_PIE.test(pie))) {
        problemas.push(
            "el footer no tiene el aviso «© Todos los derechos reservados … - JeironPro»"
        );
    }

    const conYear = /data-year/.test(html);
    const anioDinamico =
        /getFullYear/.test(html) || (/data-year/.test(js) && /getFullYear/.test(js));
    if (!conYear || !anioDinamico) {
        problemas.push("el año del footer no es dinámico desde JS");
    }

    if (!/data-esqueleto-carga/.test(html)) {
        problemas.push("sin skeleton");
    }

    return problemas;
}

/** Analiza una web del catálogo (o "." para el índice raíz). */
export function analizarEstandares(raiz, web) {
    const rutaHtml = join(raiz, web, "index.html");
    if (!existsSync(rutaHtml)) return null;
    const html = readFileSync(rutaHtml, "utf8");
    const favicon = faviconDe(html);
    const faviconRuta = favicon ? join(raiz, web, favicon.replace(/^\.\//, "")) : "";
    const faviconExiste = Boolean(favicon) && !/^[a-z]+:/i.test(favicon) && existsSync(faviconRuta);
    const js = leerJs(join(raiz, web, "js"));
    return { web, problemas: problemasDeHtml(html, { faviconExiste, js }) };
}
