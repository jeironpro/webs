import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "vitest";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "web-histlombia");
const read = (relativePath) => readFileSync(join(ROOT, relativePath), "utf8");

const html = read("index.html");
const css = read("css/styles.css");

/** Devuelve todos los archivos .js de una carpeta, de forma recursiva. */
function listJsFiles(directory) {
    const absolute = join(ROOT, directory);
    return readdirSync(absolute).flatMap((entry) => {
        const relative = join(directory, entry);
        if (statSync(join(ROOT, relative)).isDirectory()) {
            return listJsFiles(relative);
        }
        return entry.endsWith(".js") ? [relative] : [];
    });
}

/** Extrae los hitos de la cronología con sus categorías y fechas. */
function parseTimelineItems() {
    const start = html.indexOf('id="cronologia"');
    const end = html.indexOf('id="ascenso"');
    assert.ok(
        start > -1 && end > start,
        "La sección de cronología debe existir antes de la de ascenso"
    );
    const section = html.slice(start, end);
    return Array.from(
        section.matchAll(
            /<li\b[^>]*class="timeline__item[^"]*"[^>]*data-categories="([^"]+)"[^>]*>[\s\S]*?<time\b[^>]*datetime="([^"]+)"/g
        ),
        (match) => ({ categories: match[1].split(" "), datetime: match[2] })
    );
}

test("el documento tiene los metadatos y la estructura semántica mínimos", () => {
    assert.match(html, /<html lang="es">/);
    assert.match(html, /<meta charset="utf-8" \/>/);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1" \/>/);
    assert.match(html, /<title>\s*HISTLOMBIA /);
    assert.match(
        html,
        /<link rel="icon" href="assets\/img\/favicon\.svg" type="image\/svg\+xml" \/>/
    );
    assert.match(html, /<link rel="stylesheet" href="css\/styles\.css" \/>/);
    assert.match(html, /<script type="module" src="js\/main\.js"><\/script>/);
    assert.match(html, /<header class="site-header"/);
    assert.match(html, /<nav /);
    assert.match(html, /<main id="contenido">/);
    assert.match(html, /<footer class="site-footer"/);
});

test("todas las secciones enlazadas desde la navegación existen", () => {
    const requiredIds = [
        "inicio",
        "expediente",
        "cronologia",
        "ascenso",
        "terror",
        "epoca",
        "organizaciones",
        "popeye",
        "ultimo-dia",
        "archivo",
        "galeria",
        "memoria",
    ];
    requiredIds.forEach((id) => {
        assert.ok(html.includes(`id="${id}"`), `Falta la sección con id="${id}"`);
        assert.ok(
            html.includes(`href="#${id}"`) || id === "ultimo-dia",
            `Ningún enlace apunta a #${id}`
        );
    });
});

test("la cronología tiene 62 hitos ordenados, con categorías válidas y conteos coherentes con los chips", () => {
    const items = parseTimelineItems();
    assert.equal(items.length, 62);

    const allowed = new Set([
        "escobar",
        "popeye",
        "violencia",
        "estado",
        "contexto",
        "organizaciones",
        "memoria",
    ]);
    items.forEach((item) => {
        assert.ok(item.categories.length > 0, "Cada hito debe tener al menos una categoría");
        item.categories.forEach((category) => {
            assert.ok(allowed.has(category), `Categoría no permitida: ${category}`);
        });
    });

    // Las fechas deben estar en orden cronológico no decreciente.
    const datetimes = items.map((item) => item.datetime);
    const sorted = [...datetimes].sort((a, b) => a.localeCompare(b));
    assert.deepEqual(datetimes, sorted, "Los hitos deben estar ordenados por fecha");

    // Cada categoría del archivo debe estar representada.
    allowed.forEach((category) => {
        assert.ok(
            items.some((item) => item.categories.includes(category)),
            `La categoría ${category} no tiene hitos`
        );
    });

    // Los contadores de los chips deben coincidir con los hitos reales.
    allowed.forEach((category) => {
        const expected = items.filter((item) => item.categories.includes(category)).length;
        const chipPattern = new RegExp(
            `data-filter="${category}"[\\s\\S]*?<span class="chip__count">(\\d+)</span>`
        );
        const chipMatch = html.match(chipPattern);
        assert.ok(chipMatch, `No se encontró el chip de ${category}`);
        assert.equal(Number(chipMatch[1]), expected, `Conteo incorrecto en el chip de ${category}`);
    });

    const todosChip = html.match(
        /data-filter="todos"[\s\S]*?<span class="chip__count">(\d+)<\/span>/
    );
    assert.ok(todosChip);
    assert.equal(Number(todosChip[1]), items.length);
});

test("los hechos clave del archivo están presentes y con las fechas correctas", () => {
    const expectedTexts = [
        "1 dic 1949",
        "15 abr 1962",
        "30 abr 1984",
        "6 nov 1986",
        "27 nov 1989",
        "6 dic 1989",
        "19 jun 1991",
        "22 jul 1992",
        "2 dic 1993",
        "6 feb 2020",
        "Rionegro",
        "Yarumal",
        "La Catedral",
        "Avianca 203",
        "Los Pepes",
        "Bloque de Búsqueda",
        "Guillermo Cano",
        "Luis Carlos Galán",
        "Diana Turbay",
        "23 años y 3 meses",
        "250 – 300",
        "Instituto Nacional de Cancerología",
    ];
    expectedTexts.forEach((text) => {
        assert.ok(html.includes(text), `Falta el dato esperado en el HTML: ${text}`);
    });

    // La fecha de muerte de Popeye es el 6 de febrero de 2020 (no el 2 de enero).
    assert.ok(html.includes("6 de febrero de 2020"));
    assert.ok(html.includes('<time datetime="2020-02-06">6 feb 2020</time>'));
    assert.ok(!html.includes('datetime="2020-01-02"'));
});

test("todos los recursos locales referenciados existen en disco", () => {
    const localReferences = Array.from(
        html.matchAll(/(?:src|href)="((?:assets|css|js)\/[^"]+)"/g),
        (match) => match[1]
    );
    assert.ok(localReferences.length >= 10);
    localReferences.forEach((reference) => {
        assert.ok(existsSync(join(ROOT, reference)), `Recurso inexistente: ${reference}`);
    });
});

test("todas las imágenes tienen atributo alt y dimensiones declaradas", () => {
    const images = Array.from(html.matchAll(/<img\b[^>]*>/g), (match) => match[0]);
    assert.ok(images.length >= 8);
    images.forEach((image) => {
        assert.match(image, /\balt="/, `Imagen sin alt: ${image.slice(0, 80)}`);
        assert.match(image, /\bwidth="/, `Imagen sin width: ${image.slice(0, 80)}`);
        assert.match(image, /\bheight="/, `Imagen sin height: ${image.slice(0, 80)}`);
    });
});

test("la galería tiene doce láminas, cuarenta y cinco retratos y un lightbox accesible", () => {
    const galleryStart = html.indexOf('id="galeria"');
    const galleryEnd = html.indexOf('id="memoria"');
    assert.ok(galleryStart > -1 && galleryEnd > galleryStart);
    const gallery = html.slice(galleryStart, galleryEnd);
    const triggers = gallery.match(/data-lightbox-src="/g) ?? [];
    assert.equal(triggers.length, 12);

    const retratos = html.match(/class="retrato__btn"/g) ?? [];
    assert.equal(retratos.length, 45);
    const retratoImgs = html.match(/assets\/img\/retratos\/[a-z-]+\.jpg/g) ?? [];
    assert.ok(retratoImgs.length >= 90, "Cada retrato debe tener imagen y origen en el visor");
    const retratoCredits =
        html.match(/href="https:\/\/commons\.wikimedia\.org\/wiki\/File:/g) ?? [];
    assert.ok(
        retratoCredits.length >= 45,
        "Cada retrato debe acreditar su fuente en Wikimedia Commons"
    );
    for (const slug of [
        "fidel-castano",
        "carlos-castano",
        "pardo-leal",
        "jaramillo",
        "pizarro",
        "reyes-echandia",
        "valdemar",
        "pastrana-padre",
    ]) {
        assert.ok(
            !html.includes(`assets/img/retratos/${slug}.jpg`),
            `No debe quedar el retrato de procedencia dudosa: ${slug}`
        );
    }
    for (const slug of [
        "galan",
        "lara",
        "jorge-ochoa",
        "gilberto",
        "miguel",
        "fabio-ochoa",
        "laureano-gomez",
        "pacho-herrera",
        "vicente-castano",
        "wilber-varela",
    ]) {
        const card = html.match(
            new RegExp(`data-lightbox-src="assets/img/retratos/${slug}\\.jpg"[\\s\\S]*?</article>`)
        )?.[0];
        assert.match(
            card ?? "",
            /class="retrato__note"/,
            `El retrato de baja resolución debe explicarlo en la ficha: ${slug}`
        );
    }
    assert.match(html, /<dialog class="lightbox" id="lightbox" aria-labelledby="lightbox-caption"/);
    assert.match(html, /aria-label="Cerrar imagen ampliada"/);
});

test("la sección de la época documenta víctimas y magnicidios con fuentes verificadas", () => {
    const start = html.indexOf('id="victimas"');
    const end = html.indexOf('id="organizaciones"');
    assert.ok(start > -1 && end > start, "Debe existir el directorio de víctimas en La época");
    const section = html.slice(start, end);
    [
        "Rodrigo Lara Bonilla",
        "Luis Carlos Galán Sarmiento",
        "Guillermo Cano Isaza",
        "Carlos Mauro Hoyos Jiménez",
        "Diana Turbay Quintero",
        "Palacio de Justicia",
        "Ana Cecilia Cartagena Hernández",
        "Carlos Valencia García",
        "Mariela Espinosa Arango",
        "Myriam Rocío Vélez Pérez",
        "Enrique Low Murtra",
        "Bernardo Jaramillo Ossa",
        "Carlos Pizarro Leongómez",
    ].forEach((name) => {
        assert.ok(section.includes(name), `Falta documentar a ${name}`);
    });
    const totalRows = section.match(/<tr>/g) ?? [];
    assert.ok(totalRows.length >= 23, "El directorio debe reunir al menos veinte víctimas");
    const links = section.match(/href="https:\/\//g) ?? [];
    assert.ok(links.length >= 20, "Cada víctima debe enlazar a una fuente verificada");
});

test("la sección de carteles y organizaciones documenta varios grupos de la época", () => {
    const start = html.indexOf('id="organizaciones"');
    const end = html.indexOf('id="popeye"');
    assert.ok(
        start > -1 && end > start,
        "La sección de organizaciones debe existir antes de Popeye"
    );
    const section = html.slice(start, end);
    const expected = [
        "Cartel de Cali",
        "Cartel del Norte del Valle",
        "Cartel de la Costa",
        "Los Extraditables",
        "Muerte a Secuestradores",
        "Los Pepes",
        "Oficina de Envigado",
        "Autodefensas Unidas de Colombia",
        "Clan Úsuga",
        "Cartel de Bogotá",
        "Los Rastrojos",
        "Los Machos",
        "Ejército Popular de Liberación",
        "ERPAC",
        "Los Paisas",
        "Águilas Negras",
        "Cartel de los Sapos",
        "Los Priscos",
    ];
    expected.forEach((name) => {
        assert.ok(section.includes(name), `Falta documentar en la sección: ${name}`);
    });
});

test("la cronología comparada de carteles tiene columnas, filas y fuentes verificadas", () => {
    const start = html.indexOf('class="compare reveal"');
    const end = html.indexOf("</table>", start);
    assert.ok(start > -1 && end > start, "Debe existir la tabla comparada de carteles");
    const table = html.slice(start, end);
    [
        "Fundación",
        "Jefes principales",
        "Disolución o declive",
        "Muertes principales",
        "Fuente",
    ].forEach((heading) => {
        assert.ok(table.includes(heading), `Falta la columna: ${heading}`);
    });
    const rows = table.match(/<tr>/g) ?? [];
    // Una fila de encabezado más al menos doce organizaciones.
    assert.ok(rows.length >= 13, "La tabla debe comparar varias organizaciones");
    assert.ok(table.includes("Cartel de Medellín"));
    assert.ok(table.includes("Cartel de Cali"));
    assert.ok(table.includes("Cartel del Norte del Valle"));
    assert.ok(table.includes("Los Rastrojos"));
    assert.ok(table.includes("Clan Úsuga"));
    const links = table.match(/href="https:\/\//g) ?? [];
    assert.ok(links.length >= 12, "Cada organización debe enlazar a una fuente verificada");
    // Enlace directo desde el menú y botón de salto desde la sección de organizaciones.
    assert.ok(html.includes('class="site-nav__link" href="#comparada"'));
    assert.ok(html.includes('id="comparada"'));
    const orgStart = html.indexOf('id="organizaciones"');
    const orgEnd = html.indexOf('id="comparada"', orgStart);
    assert.ok(
        orgStart > -1 &&
            orgEnd > orgStart &&
            html.slice(orgStart, orgEnd).includes('href="#comparada"'),
        "La sección de organizaciones debe tener un botón que salte a la cronología comparada"
    );
});

test("el pie de página usa el aviso de Jeironpro con año dinámico y sin la licencia MIT", () => {
    const footerMatch = html.match(/<footer class="site-footer"[\s\S]*?<\/footer>/);
    assert.ok(footerMatch, "Debe existir el pie de página");
    const footer = footerMatch[0];
    assert.match(
        footer,
        /© Todos los derechos reservados\s*<span data-year>\d{4}<\/span>\s*-\s*JeironPro/
    );
    assert.ok(!footer.includes("Licencia MIT"), "El pie no debe mostrar la licencia MIT");
    assert.ok(
        !footer.includes("Hecho con HTML, CSS y JavaScript"),
        "El pie no debe mostrar la línea de tecnologías"
    );
});

test("el JavaScript cumple las reglas: sin inyección de HTML, sin declaraciones var; con igualdad estricta", () => {
    const jsFiles = listJsFiles("js");
    assert.ok(jsFiles.length >= 9);
    jsFiles.forEach((file) => {
        const code = read(file);
        assert.ok(!/\.(innerHTML|outerHTML)\b/.test(code), `${file} usa innerHTML/outerHTML`);
        assert.ok(!/insertAdjacentHTML/.test(code), `${file} usa insertAdjacentHTML`);
        assert.ok(!new RegExp("\\bvar\\s").test(code), `${file} usa var`);
        assert.ok(!/[^=!<>]==[^=]/.test(code), `${file} usa igualdad no estricta`);
    });
});

test("el CSS respeta las reglas: sin !important, con movimiento reducido y variables centralizadas", () => {
    assert.ok(!css.includes("!important"));
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
    assert.match(css, /&:root|:root\s*\{/);
    assert.match(css, /--color-flag-yellow:/);
    // Mobile-first: las media queries de layout usan min-width, no max-width.
    assert.ok(!/@media[^{]*max-width/.test(css), "El CSS debe ser mobile-first (sin max-width)");
});

test("el libro de estilo existe y define paleta y tipografía", () => {
    const styleGuide = read("docs/style-guide.md");
    assert.match(styleGuide, /--color-ink/);
    assert.match(styleGuide, /--font-display/);
    assert.match(styleGuide, /Material Symbols/);
});
