import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Aviso de copyright común; admite saltos de línea de Prettier. */
export const AVISO_PIE =
    /© Todos los derechos reservados\s*<span[^>]*data-year[^>]*>\d{4}<\/span>\s*-\s*JeironPro/;

/** Enlace a Material Symbols servido por Google Fonts. */
const MATERIAL_SYMBOLS = /fonts\.googleapis\.com\/css2?\?[^"']*Material(\+|%20|\s)?Symbols/;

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

/** Ruta del favicon declarado en el HTML, o "" si no hay enlace. */
export function faviconDe(html) {
    for (const etiqueta of html.match(/<link\b[^>]*>/gi) ?? []) {
        if (!/\brel\s*=\s*["'](?:shortcut )?icon["']/i.test(etiqueta)) continue;
        const href = /\bhref\s*=\s*["']([^"']+)["']/i.exec(etiqueta)?.[1] ?? "";
        if (href) return href;
    }
    return "";
}

/**
 * Problemas de estándares de una web a partir de su HTML y su JS. Es una
 * función pura para poder probarla sin tocar el disco.
 */
export function problemasDeHtml(html, { faviconExiste = true, js = "" } = {}) {
    const problemas = [];

    const favicon = faviconDe(html);
    if (!favicon) problemas.push('sin <link rel="icon">');
    else if (!faviconExiste) problemas.push(`el favicon no existe: ${favicon}`);

    if (!MATERIAL_SYMBOLS.test(html)) {
        problemas.push("sin Material Symbols de Google Fonts");
    }

    if (/<footer\b/i.test(html)) {
        const pies = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi) ?? [];
        if (!pies.some((pie) => AVISO_PIE.test(pie))) {
            problemas.push(
                "el footer no tiene el aviso «© Todos los derechos reservados … - JeironPro»"
            );
        }
    }

    const conYear = /data-year/.test(html);
    const anioDinamico =
        /getFullYear/.test(html) || (/data-year/.test(js) && /getFullYear/.test(js));
    if (/<footer\b/i.test(html) && (!conYear || !anioDinamico)) {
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
