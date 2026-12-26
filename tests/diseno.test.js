import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { leerProjects } from "../scripts/lib/data.mjs";
import {
    UMBRALES,
    buscarDuplicados,
    clasesDe,
    duplicadosConRaiz,
    compartenDiseno,
    esqueletoDe,
    familiasDe,
    fuentesDe,
    paletaDe,
    similitud,
} from "../scripts/lib/diseno.mjs";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));

const pagina = (body, fuentes = "") =>
    `<!doctype html><html lang="es"><head>${fuentes}</head><body>${body}</body></html>`;
const google = (familias) =>
    `<link href="https://fonts.googleapis.com/css2?family=${familias}&display=swap" rel="stylesheet" />`;

describe("esqueleto de página", () => {
    test("recoge las etiquetas del body y marca la primera clase de las estructurales", () => {
        const html = pagina(
            `<header class="cabecera"><h1>Hola</h1></header>
             <main class="cuerpo"><section class="bloque"><p>Texto</p></section></main>`
        );
        expect(esqueletoDe(html)).toEqual([
            "header.cabecera",
            "h1",
            "main.cuerpo",
            "section.bloque",
            "p",
        ]);
    });

    test("ignora comentarios, scripts, estilos y SVG", () => {
        const html = pagina(
            `<!-- <p>fuera</p> --><p>dentro</p><script>const x = "<b>no</b>";</script>
             <svg viewBox="0 0 10 10"><path d="M0 0" /></svg><style>.a { color: red; }</style>`
        );
        expect(esqueletoDe(html)).toEqual(["p"]);
    });
});

describe("clases y fuentes", () => {
    test("lee las clases del HTML y salta las de JS sin carpeta", () => {
        const html = pagina(`<div class="uno dos"><span class="tres">x</span></div>`);
        expect(clasesDe(html, join(RAIZ, "no-existe"))).toEqual(["dos", "tres", "uno"]);
    });

    test("lee las familias de Google Fonts y salta las fuentes de iconos", () => {
        const html = pagina(
            "",
            google("Space+Grotesk:wght@400;700&family=Material+Symbols+Outlined:wght,FILL@400,0")
        );
        expect(fuentesDe(html)).toEqual(["Space Grotesk"]);
    });
});

describe("medida visual de tokens y fuentes", () => {
    test("lee colores de tokens en cualquier formato, sin alfa, sombras ni duplicados", () => {
        const css = `:root {
            --color-paper: oklch(96% 0.011 85);
            --color-ink: #112233;
            --color-ink-2: #112233;
            --color-overlay: oklch(20% 0.01 50 / 0.5);
            --shadow-card: 0 10px 20px oklch(20% 0.01 50 / 0.3);
            --sombra: #000000;
        }`;
        expect(paletaDe(css)).toHaveLength(2);
    });

    test("reúne las fuentes de Google y de los tokens sin pesos ni genéricas", () => {
        const html = google("Newsreader&family=Source+Serif+4&family=Material+Symbols+Outlined");
        const css = `:root {
            --font-display: "Newsreader", ui-serif, serif;
            --font-body: "Source Serif 4", Georgia, serif;
            --font-weight-bold: 700;
            --font-size-xl: 2rem;
        }`;
        expect(familiasDe(css, html)).toEqual(["Newsreader", "Source Serif 4"]);
    });

    test("la misma familia crema falla aunque cambien clases y esqueleto", () => {
        const paleta = paletaDe(`:root {
            --color-paper: oklch(96.5% 0.012 75);
            --color-ink: oklch(19% 0.012 55);
            --color-accent: oklch(52% 0.12 40);
        }`);
        const una = {
            esqueleto: ["header.uno", "h1", "main.dos", "form", "input", "button"],
            clases: ["uno", "dos", "tres"],
            fuentes: ["Newsreader", "Source Serif 4"],
            paleta,
            tipografias: ["Newsreader", "Source Serif 4"],
        };
        const otra = {
            esqueleto: ["section.a", "article.b", "p", "ul", "li"],
            clases: ["a", "b"],
            fuentes: ["Newsreader", "Source Serif 4"],
            paleta: paletaDe(`:root {
                --papel-crema: oklch(96.5% 0.012 75);
                --tinta: oklch(19% 0.012 55);
                --acento: oklch(52% 0.12 40);
            }`),
            tipografias: ["Newsreader", "Source Serif 4"],
        };
        const medidas = similitud(una, otra);
        expect(medidas.tokens).toBe(1);
        expect(medidas.visual).toBe(1);
        expect(compartenDiseno(medidas)).toBe(true);
    });

    test("las mismas fuentes con paletas distintas no comparten la medida visual", () => {
        const una = {
            esqueleto: ["header.a", "main.b"],
            clases: ["a"],
            fuentes: ["Newsreader"],
            paleta: paletaDe(
                "--color-paper: #f6efe3; --color-ink: #2b211a; --color-accent: #b4552d;"
            ),
            tipografias: ["Newsreader"],
        };
        const otra = {
            esqueleto: ["section.x", "article.y"],
            clases: ["x"],
            fuentes: ["Newsreader"],
            paleta: paletaDe(
                "--color-paper: #0b1624; --color-ink: #e8f0f8; --color-accent: #4ea3ff;"
            ),
            tipografias: ["Newsreader"],
        };
        const medidas = similitud(una, otra);
        expect(medidas.tokens).toBeLessThan(UMBRALES.visual);
        expect(compartenDiseno(medidas)).toBe(false);
    });

    test("dos paletas y tipografías distintas no comparten la medida visual", () => {
        const una = {
            esqueleto: ["header.a", "main.b"],
            clases: ["a"],
            fuentes: ["Newsreader"],
            paleta: paletaDe("--color-paper: #f6efe3; --color-ink: #2b211a;"),
            tipografias: ["Newsreader"],
        };
        const otra = {
            esqueleto: ["section.x", "article.y"],
            clases: ["x"],
            fuentes: ["Geologica"],
            paleta: paletaDe("--color-paper: #0b1624; --color-ink: #e8f0f8;"),
            tipografias: ["Geologica"],
        };
        expect(compartenDiseno(similitud(una, otra))).toBe(false);
    });
});

describe("similitud", () => {
    const base = {
        esqueleto: ["header.a", "h1", "main.b", "section.c", "p"],
        clases: ["a", "b", "c", "d"],
        fuentes: ["Sora", "Inter"],
        paleta: paletaDe("--color-paper: #fafafa; --color-ink: #111111;"),
        tipografias: ["Sora", "Inter"],
    };

    test("dos copias de la misma página dan puntaje alto y fallan", () => {
        const medidas = similitud(base, base);
        expect(medidas.puntaje).toBe(1);
        expect(compartenDiseno(medidas)).toBe(true);
    });

    test("dos páginas distintas no comparten diseño", () => {
        const otra = {
            esqueleto: ["header.x", "nav", "ul", "li", "a", "main.y", "form", "label", "input"],
            clases: ["x", "y", "z"],
            fuentes: ["Lora"],
            paleta: paletaDe("--color-paper: #102030; --color-ink: #abcdef;"),
            tipografias: ["Lora"],
        };
        const medidas = similitud(base, otra);
        expect(medidas.puntaje).toBeLessThan(UMBRALES.puntaje);
        expect(compartenDiseno(medidas)).toBe(false);
    });

    test("mismo esqueleto con otras clases y fuentes también falla", () => {
        const otra = { esqueleto: base.esqueleto, clases: ["x", "y"], fuentes: ["Lora"] };
        const medidas = similitud(base, otra);
        expect(medidas.esqueleto).toBe(1);
        expect(compartenDiseno(medidas)).toBe(true);
    });

    test("el mismo vocabulario de clases falla aunque cambie el esqueleto", () => {
        const otra = {
            esqueleto: ["header.x", "nav", "ul", "li", "a"],
            clases: base.clases,
            fuentes: ["Lora"],
        };
        expect(compartenDiseno(similitud(base, otra))).toBe(true);
    });

    test("compartir solo la tipografía no es compartir diseño", () => {
        const otra = {
            esqueleto: ["header.x", "nav", "ul", "li", "a"],
            clases: ["x", "y", "z"],
            fuentes: base.fuentes,
        };
        const medidas = similitud(base, otra);
        expect(medidas.fuentes).toBe(1);
        expect(compartenDiseno(medidas)).toBe(false);
    });
});

describe("catálogo", () => {
    test("ninguna pareja de webs del catálogo comparte diseño", () => {
        const webs = leerProjects()
            .map((web) => web.id)
            .filter((web) => existsSync(join(RAIZ, web, "index.html")));
        const { analizadas, duplicados } = buscarDuplicados(RAIZ, webs);
        expect(analizadas).toBeGreaterThanOrEqual(78);
        expect(duplicados.map((par) => `${par.a} ~ ${par.b}`)).toEqual([]);
    });

    test("ningún sub-catálogo repite el diseño del índice raíz", () => {
        const subcatalogos = leerProjects()
            .filter((web) => web.subcatalogo)
            .map((web) => web.id);
        expect(subcatalogos.length).toBeGreaterThanOrEqual(5);
        expect(duplicadosConRaiz(RAIZ, subcatalogos).map((par) => par.b)).toEqual([]);
    });
});
