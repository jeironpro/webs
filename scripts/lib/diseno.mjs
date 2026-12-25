import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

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
 */
export const PESOS = { esqueleto: 0.5, clases: 0.3, fuentes: 0.2 };

/**
 * Umbrales calibrados con las 78 webs del catálogo: el clon detectado
 * (`web-dashboards` ~ `web-juegos`) daba 0,87 de puntaje, y el siguiente par
 * más parecido se quedaba en 0,42. Un puntaje de 0,70 o más delata una copia;
 * el esqueleto casi idéntico (0,90) o las clases casi idénticas (0,75) fallan
 * aunque el resto cambie.
 */
export const UMBRALES = { puntaje: 0.7, esqueleto: 0.9, clases: 0.75 };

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

/**
 * Medidas de una web del catálogo. Devuelve `null` si la carpeta no tiene
 * `index.html` (las APIs de `web-apis`, por ejemplo, son descargables).
 */
export function analizarWeb(raiz, web) {
    const html = join(raiz, web, "index.html");
    if (!existsSync(html)) return null;
    const texto = readFileSync(html, "utf8");
    return {
        web,
        esqueleto: esqueletoDe(texto),
        clases: clasesDe(texto, join(raiz, web, "js")),
        fuentes: fuentesDe(texto),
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

/** Parecido entre dos webs en las tres medidas y en el puntaje ponderado. */
export function similitud(a, b) {
    const esqueleto =
        a.esqueleto.length === 0 && b.esqueleto.length === 0
            ? 0
            : (2 * lcs(a.esqueleto, b.esqueleto)) / (a.esqueleto.length + b.esqueleto.length);
    const clases = jaccard(a.clases, b.clases);
    const fuentes = jaccard(a.fuentes, b.fuentes);
    const puntaje = PESOS.esqueleto * esqueleto + PESOS.clases * clases + PESOS.fuentes * fuentes;
    return { esqueleto, clases, fuentes, puntaje };
}

/** Si un par de medidas cruza el umbral de diseño compartido. */
export function compartenDiseno(medidas) {
    return (
        medidas.puntaje >= UMBRALES.puntaje ||
        medidas.esqueleto >= UMBRALES.esqueleto ||
        medidas.clases >= UMBRALES.clases
    );
}

/** Compara todas las parejas de las webs indicadas y devuelve las copias. */
/** Mide una página concreta (el índice raíz o el de un sub-catálogo). */
export function analizarPagina(raiz, htmlRelativo, carpetaJs, nombre) {
    const texto = readFileSync(join(raiz, htmlRelativo), "utf8");
    return {
        web: nombre,
        esqueleto: esqueletoDe(texto),
        clases: clasesDe(texto, carpetaJs),
        fuentes: fuentesDe(texto),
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
