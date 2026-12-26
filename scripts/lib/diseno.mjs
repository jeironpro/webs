import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/**
 * Medidas con las que se compara el diseño de dos webs del catálogo:
 *
 * - `esqueleto`: semejanza de la secuencia de etiquetas del <body>, con la
 *   primera clase de los elementos estructurales. Usa la subsecuencia común
 *   más larga normalizada entre 0 y 1.
 * - `clases`: índice de Jaccard de las clases que aparecen en el HTML y en el
 *   JS (las que los scripts crean al pintar).
 * - `fuentes`: índice de Jaccard de las familias tipográficas pedidas a Google
 *   Fonts, sin contar las fuentes de iconos.
 * - `tokens`: parecido de la paleta de colores declarada en los tokens CSS
 *   (custom properties). Los colores se pasan a OKLab y se emparejan con una
 *   tolerancia perceptual, sin depender del nombre de la variable.
 * - `visual`: el menor de `tokens` y de la similitud de las familias
 *   tipográficas de tokens y de Google Fonts. Solo sube si coinciden la paleta
 *   y las fuentes; detecta una misma familia visual aunque cambien clases y
 *   esqueleto.
 */
export const PESOS = { esqueleto: 0.5, clases: 0.3, fuentes: 0.2 };

/**
 * Umbrales calibrados con las webs del catálogo: el clon detectado
 * (`web-dashboards` ~ `web-juegos`) daba 0,87 de puntaje, y el siguiente par
 * más parecido se quedaba en 0,42. Un puntaje de 0,70 o más delata una copia;
 * el esqueleto casi idéntico (0,90), las clases casi idénticas (0,75) o la
 * misma familia visual de tokens y fuentes (0,75) fallan aunque el resto
 * cambie. La medida visual usa el menor de paleta y fuentes: los tres pares que
 * solo compartían fuentes daban paleta de 0,52 a 0,65 y ya no se marcan; el
 * siguiente par visual del catálogo se queda en 0,65; dos copias de tokens y
 * fuentes dan 1.
 */
export const UMBRALES = { puntaje: 0.7, esqueleto: 0.9, clases: 0.75, visual: 0.75 };

const TOLERANCIA_COLOR = 0.04;
const MINIMO_COLOR = 0.01;

const ETIQUETAS_ESTRUCTURALES = new Set([
    "a",
    "aside",
    "button",
    "footer",
    "header",
    "input",
    "main",
    "nav",
    "section",
    "select",
]);

const SALTAR = new Set([
    "script",
    "style",
    "link",
    "meta",
    "br",
    "hr",
    "template",
    "noscript",
    "path",
    "rect",
    "circle",
    "line",
    "polyline",
    "polygon",
    "ellipse",
    "g",
    "defs",
    "use",
    "clippath",
    "lineargradient",
    "stop",
]);

/** Contenido del <body> sin comentarios, <script>, <style> ni SVG. */
function cuerpo(html) {
    const encontrado = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    const texto = encontrado ? encontrado[1] : html;
    return texto
        .replace(/<!--[\s\S]*?-->/g, " ")
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<svg[\s\S]*?<\/svg>/gi, " ");
}

/** Secuencia de etiquetas que dibuja la página, en orden. */
export function esqueletoDe(html) {
    const secuencia = [];
    for (const encontrado of cuerpo(html).matchAll(/<([a-zA-Z][a-zA-Z0-9-]*)(\s[^>]*)?>/g)) {
        const etiqueta = encontrado[1].toLowerCase();
        if (SALTAR.has(etiqueta)) continue;
        if (ETIQUETAS_ESTRUCTURALES.has(etiqueta)) {
            const clase = /class="([^"]+)"/.exec(encontrado[2] ?? "");
            const primera = clase ? clase[1].trim().split(/\s+/)[0] : "";
            secuencia.push(primera ? `${etiqueta}.${primera}` : etiqueta);
        } else {
            secuencia.push(etiqueta);
        }
    }
    return secuencia;
}

function leerJs(carpeta) {
    if (!existsSync(carpeta)) return "";
    let salida = "";
    for (const entrada of readdirSync(carpeta, { withFileTypes: true, recursive: true })) {
        if (!entrada.isFile()) continue;
        if (!/\.m?js$/.test(entrada.name)) continue;
        const ruta = join(entrada.parentPath ?? carpeta, entrada.name);
        try {
            salida += readFileSync(ruta, "utf8") + "\n";
        } catch {
            /* fichero ilegible: se salta */
        }
    }
    return salida;
}

/** Clases usadas en el HTML y en el JS de una web. */
export function clasesDe(html, carpetaJs) {
    const clases = new Set();
    for (const encontrado of html.matchAll(/class="([^"]+)"/g)) {
        for (const clase of encontrado[1].split(/\s+/)) if (clase) clases.add(clase);
    }
    const js = leerJs(carpetaJs);
    const patrones = [
        /className\s*=\s*["`]([^"`]+)["`]/g,
        /classList\.(?:add|remove|toggle)\(\s*["`]([^"`]+)["`]/g,
    ];
    for (const patron of patrones) {
        for (const encontrado of js.matchAll(patron)) {
            for (const clase of encontrado[1].split(/\s+/)) {
                if (clase && !clase.includes("$")) clases.add(clase);
            }
        }
    }
    return [...clases].sort();
}

/** Familias tipográficas de Google Fonts que pide una web, sin iconos. */
export function fuentesDe(html) {
    const fuentes = new Set();
    for (const encontrado of html.matchAll(/fonts\.googleapis\.com\/css2?\?([^"']+)/g)) {
        for (const parametro of encontrado[1].split("&")) {
            const familia = parametro.match(/^family=([^:]+)/);
            if (!familia) continue;
            for (const nombre of familia[1].split("|")) {
                const limpio = decodeURIComponent(nombre.replace(/\+/g, " ")).trim();
                if (!limpio) continue;
                if (/^Material(\+|\s)?(Symbols|Icons)/.test(limpio)) continue;
                fuentes.add(limpio);
            }
        }
    }
    return [...fuentes].sort();
}

/** Declaraciones de custom properties CSS, sin comentarios. */
function declaracionesDe(css) {
    const texto = css.replace(/\/\*[\s\S]*?\*\//g, " ");
    const salida = [];
    for (const encontrado of texto.matchAll(/--([a-z0-9-]+)\s*:\s*([^;{}]+);?/gi)) {
        salida.push([encontrado[1], encontrado[2].trim()]);
    }
    return salida;
}

function oklchALab(L, C, H) {
    const radianes = (H * Math.PI) / 180;
    return [L, C * Math.cos(radianes), C * Math.sin(radianes)];
}

function rgbALab(r, g, b) {
    const lineal = (canal) => {
        const valor = canal / 255;
        return valor <= 0.04045 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4;
    };
    const R = lineal(r);
    const G = lineal(g);
    const B = lineal(b);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    return [
        0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
}

function hexALab(hex) {
    const valor = hex.replace("#", "");
    if (valor.length !== 3 && valor.length !== 6) return null;
    const completo =
        valor.length === 3
            ? valor
                  .split("")
                  .map((c) => c + c)
                  .join("")
            : valor;
    return rgbALab(
        parseInt(completo.slice(0, 2), 16),
        parseInt(completo.slice(2, 4), 16),
        parseInt(completo.slice(4, 6), 16)
    );
}

function hslALab(h, s, l) {
    const saturacion = s / 100;
    const luminosidad = l / 100;
    const c = (1 - Math.abs(2 * luminosidad - 1)) * saturacion;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = luminosidad - c / 2;
    let r = 0;
    let g = 0;
    let b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return rgbALab((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function alfaOpaca(texto) {
    if (!texto) return true;
    const valor = texto.endsWith("%") ? parseFloat(texto) / 100 : parseFloat(texto);
    return Number.isFinite(valor) && valor >= 0.999;
}

/** Convierte un literal de color CSS opaco a OKLab; `null` si no se reconoce. */
function parsearColor(valor) {
    const texto = valor.trim();
    let encontrado = texto.match(/^#([0-9a-f]{3,8})$/i);
    if (encontrado) {
        if (encontrado[1].length === 4 || encontrado[1].length === 8) return null;
        return hexALab(encontrado[1]);
    }
    encontrado = texto.match(
        /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+%?))?\s*\)$/i
    );
    if (encontrado) {
        if (!alfaOpaca(encontrado[5])) return null;
        const L =
            encontrado[2] === "%" ? parseFloat(encontrado[1]) / 100 : parseFloat(encontrado[1]);
        return oklchALab(L, parseFloat(encontrado[3]), parseFloat(encontrado[4]));
    }
    encontrado = texto.match(
        /^rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)\s*(?:[,/]\s*([\d.]+%?))?\s*\)$/i
    );
    if (encontrado) {
        if (!alfaOpaca(encontrado[4])) return null;
        const canal = (dato) =>
            dato.endsWith("%") ? (parseFloat(dato) / 100) * 255 : parseFloat(dato);
        return rgbALab(canal(encontrado[1]), canal(encontrado[2]), canal(encontrado[3]));
    }
    encontrado = texto.match(
        /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%\s*(?:[,/]\s*([\d.]+%?))?\s*\)$/i
    );
    if (encontrado) {
        if (!alfaOpaca(encontrado[4])) return null;
        return hslALab(
            parseFloat(encontrado[1]),
            parseFloat(encontrado[2]),
            parseFloat(encontrado[3])
        );
    }
    return null;
}

const PATRON_COLOR = /(#[0-9a-f]{3,8}\b|oklch\([^)]*\)|rgba?\([^)]*\)|hsla?\([^)]*\))/gi;

function distanciaColor(a, b) {
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/**
 * Paleta de una web a partir de sus tokens CSS: colores opacos declarados en
 * custom properties, en OKLab y sin duplicados cercanos. No usa el nombre de
 * la variable, así que detecta la misma paleta aunque los tokens se llamen de
 * otra forma.
 */
export function paletaDe(css) {
    const colores = [];
    for (const [nombre, valor] of declaracionesDe(css)) {
        if (/shadow|sombra|gradient|gradiente|glow|filter|mask|scrim|overlay/i.test(nombre)) {
            continue;
        }
        if (/\b\d+(?:\.\d+)?(?:px|rem|em)\b/i.test(valor)) continue;
        for (const encontrado of valor.matchAll(PATRON_COLOR)) {
            const lab = parsearColor(encontrado[1]);
            if (!lab) continue;
            if (!colores.some((color) => distanciaColor(color, lab) < MINIMO_COLOR)) {
                colores.push(lab);
            }
        }
    }
    return colores.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
}

const GENERICAS = new Set([
    "serif",
    "sans-serif",
    "monospace",
    "cursive",
    "fantasy",
    "system-ui",
    "ui-serif",
    "ui-sans-serif",
    "ui-monospace",
    "ui-rounded",
    "-apple-system",
    "blinkmacsystemfont",
    "segoe ui",
    "inherit",
    "initial",
    "unset",
    "revert",
]);

/**
 * Familias tipográficas de una web: las de Google Fonts más las declaradas en
 * tokens `--font-*` / `--...font...` del CSS. Toma la primera familia de cada
 * token (la cargada) y descarta genéricas.
 */
export function familiasDe(css, html = "") {
    const familias = new Set(fuentesDe(html));
    for (const [nombre, valor] of declaracionesDe(css)) {
        if (!/font|tipograf|typeface|lettering/i.test(nombre)) continue;
        if (
            /size|weight|style|line|leading|letter|spacing|scale|feature|variation|variant|stretch|smooth/i.test(
                nombre
            )
        ) {
            continue;
        }
        const comillas = [...valor.matchAll(/["']([^"']+)["']/g)].map((m) => m[1].trim());
        let familia = comillas.find(Boolean) ?? "";
        if (!familia) {
            const primero = valor
                .replace(/var\([^)]*\)/g, "")
                .split(",")[0]
                .trim()
                .replace(/^["']|["']$/g, "");
            if (/^[a-zA-Z][a-zA-Z0-9\s-]*$/.test(primero)) familia = primero;
        }
        if (familia && !GENERICAS.has(familia.toLowerCase())) familias.add(familia);
    }
    return [...familias].sort();
}

function leerCssDeRuta(rutaCss, vistos) {
    if (!rutaCss || vistos.has(rutaCss) || !existsSync(rutaCss)) return "";
    vistos.add(rutaCss);
    let css = readFileSync(rutaCss, "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
    for (const encontrado of css.matchAll(/@import\s+(?:url\(\s*)?["']([^"']+\.css)["']\s*\)?/gi)) {
        const relativo = encontrado[1].split(/[?#]/)[0];
        if (/^(?:[a-z]+:)?\/\//i.test(relativo)) continue;
        css += "\n" + leerCssDeRuta(resolve(dirname(rutaCss), relativo), vistos);
    }
    return css;
}

/** CSS que carga una página: hojas enlazadas, sus @import y estilos inline. */
function cssDePagina(rutaHtml) {
    const html = readFileSync(rutaHtml, "utf8");
    const vistos = new Set();
    let css = "";
    for (const encontrado of html.matchAll(/<link\b[^>]*>/gi)) {
        const etiqueta = encontrado[0];
        if (!/\brel\s*=\s*["'][^"']*stylesheet/i.test(etiqueta)) continue;
        const href = /\bhref\s*=\s*["']([^"']+)["']/i.exec(etiqueta)?.[1];
        if (!href || /^(?:[a-z]+:)?\/\//i.test(href) || href.startsWith("data:")) continue;
        css += "\n" + leerCssDeRuta(resolve(dirname(rutaHtml), href.split(/[?#]/)[0]), vistos);
    }
    for (const encontrado of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
        css += "\n" + encontrado[1];
    }
    if (!css.trim()) {
        const carpeta = join(dirname(rutaHtml), "css");
        if (existsSync(carpeta)) {
            for (const entrada of readdirSync(carpeta, {
                withFileTypes: true,
                recursive: true,
            })) {
                if (!entrada.isFile() || !entrada.name.endsWith(".css")) continue;
                css +=
                    "\n" + leerCssDeRuta(join(entrada.parentPath ?? carpeta, entrada.name), vistos);
            }
        }
    }
    return css;
}

/**
 * Medidas de una web del catálogo. Devuelve `null` si la carpeta no tiene
 * `index.html` (las APIs de `web-apis`, por ejemplo, son descargables).
 */
export function analizarWeb(raiz, web) {
    const html = join(raiz, web, "index.html");
    if (!existsSync(html)) return null;
    const texto = readFileSync(html, "utf8");
    const css = cssDePagina(html);
    return {
        web,
        esqueleto: esqueletoDe(texto),
        clases: clasesDe(texto, join(raiz, web, "js")),
        fuentes: fuentesDe(texto),
        paleta: paletaDe(css),
        tipografias: familiasDe(css, texto),
    };
}

function lcs(a, b) {
    const ancho = b.length;
    let previo = new Uint16Array(ancho + 1);
    let actual = new Uint16Array(ancho + 1);
    for (let i = 1; i <= a.length; i += 1) {
        for (let j = 1; j <= ancho; j += 1) {
            actual[j] =
                a[i - 1] === b[j - 1] ? previo[j - 1] + 1 : Math.max(previo[j], actual[j - 1]);
        }
        [previo, actual] = [actual, previo];
        actual.fill(0);
    }
    return previo[ancho];
}

function jaccard(a, b) {
    const conjuntoA = new Set(a);
    const conjuntoB = new Set(b);
    let comunes = 0;
    for (const valor of conjuntoA) if (conjuntoB.has(valor)) comunes += 1;
    const union = conjuntoA.size + conjuntoB.size - comunes;
    return union === 0 ? 0 : comunes / union;
}

function comoLab(color) {
    if (Array.isArray(color)) return color;
    if (typeof color === "string") return parsearColor(color);
    if (color && Array.isArray(color.lab)) return color.lab;
    return null;
}

function similitudPaleta(a, b) {
    const paletaA = (a ?? []).map(comoLab).filter(Boolean);
    const paletaB = (b ?? []).map(comoLab).filter(Boolean);
    if (paletaA.length === 0 || paletaB.length === 0) return 0;
    const pares = [];
    for (let i = 0; i < paletaA.length; i += 1) {
        for (let j = 0; j < paletaB.length; j += 1) {
            const distancia = distanciaColor(paletaA[i], paletaB[j]);
            if (distancia <= TOLERANCIA_COLOR) pares.push([distancia, i, j]);
        }
    }
    pares.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]);
    const usadosA = new Set();
    const usadosB = new Set();
    let comunes = 0;
    for (const [, i, j] of pares) {
        if (usadosA.has(i) || usadosB.has(j)) continue;
        usadosA.add(i);
        usadosB.add(j);
        comunes += 1;
    }
    const union = paletaA.length + paletaB.length - comunes;
    return union === 0 ? 0 : comunes / union;
}

/** Parecido entre dos webs en las medidas, el puntaje ponderado y la medida visual. */
export function similitud(a, b) {
    const esqueleto =
        a.esqueleto.length === 0 && b.esqueleto.length === 0
            ? 0
            : (2 * lcs(a.esqueleto, b.esqueleto)) / (a.esqueleto.length + b.esqueleto.length);
    const clases = jaccard(a.clases, b.clases);
    const fuentes = jaccard(a.fuentes, b.fuentes);
    const tokens = similitudPaleta(a.paleta, b.paleta);
    const tipografia = jaccard(a.tipografias ?? a.fuentes ?? [], b.tipografias ?? b.fuentes ?? []);
    const visual = Math.min(tokens, tipografia);
    const puntaje = PESOS.esqueleto * esqueleto + PESOS.clases * clases + PESOS.fuentes * fuentes;
    return { esqueleto, clases, fuentes, tokens, visual, puntaje };
}

/** Si un par de medidas cruza algún umbral de diseño compartido. */
export function compartenDiseno(medidas) {
    return (
        medidas.puntaje >= UMBRALES.puntaje ||
        medidas.esqueleto >= UMBRALES.esqueleto ||
        medidas.clases >= UMBRALES.clases ||
        (medidas.visual ?? 0) >= UMBRALES.visual
    );
}

/** Mide una página concreta (el índice raíz o el de un sub-catálogo). */
export function analizarPagina(raiz, htmlRelativo, carpetaJs, nombre) {
    const ruta = join(raiz, htmlRelativo);
    const texto = readFileSync(ruta, "utf8");
    const css = cssDePagina(ruta);
    return {
        web: nombre,
        esqueleto: esqueletoDe(texto),
        clases: clasesDe(texto, carpetaJs),
        fuentes: fuentesDe(texto),
        paleta: paletaDe(css),
        tipografias: familiasDe(css, texto),
    };
}

/** Sub-catálogos que repiten el diseño del índice raíz del catálogo. */
export function duplicadosConRaiz(raiz, subcatalogos) {
    const indice = join(raiz, "index.html");
    if (!existsSync(indice)) return [];
    const raizMedida = analizarPagina(raiz, "index.html", join(raiz, "js"), "raíz");
    const duplicados = [];
    for (const web of subcatalogos) {
        const html = join(web, "index.html");
        if (!existsSync(join(raiz, html))) continue;
        const medidas = similitud(
            raizMedida,
            analizarPagina(raiz, html, join(raiz, web, "js"), web)
        );
        if (compartenDiseno(medidas)) duplicados.push({ a: "raíz", b: web, medidas });
    }
    return duplicados;
}

export function buscarDuplicados(raiz, webs) {
    const analizadas = [];
    for (const web of webs) {
        const analisis = analizarWeb(raiz, web);
        if (analisis) analizadas.push(analisis);
    }
    const duplicados = [];
    for (let i = 0; i < analizadas.length; i += 1) {
        for (let j = i + 1; j < analizadas.length; j += 1) {
            const medidas = similitud(analizadas[i], analizadas[j]);
            if (!compartenDiseno(medidas)) continue;
            duplicados.push({
                a: analizadas[i].web,
                b: analizadas[j].web,
                medidas,
            });
        }
    }
    duplicados.sort(
        (x, y) =>
            y.medidas.puntaje - x.medidas.puntaje ||
            x.a.localeCompare(y.a, "es") ||
            x.b.localeCompare(y.b, "es")
    );
    return { analizadas: analizadas.length, duplicados };
}
