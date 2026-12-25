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
    fuentesDe,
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

describe("similitud", () => {
    const base = {
        esqueleto: ["header.a", "h1", "main.b", "section.c", "p"],
        clases: ["a", "b", "c", "d"],
        fuentes: ["Sora", "Inter"],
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
