import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { leerProjects } from "../scripts/lib/data.mjs";
import { analizarEstandares, faviconDe, problemasDeHtml } from "../scripts/lib/estandares.mjs";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));

const base = `<!doctype html>
<html lang="es">
    <head>
        <link rel="icon" href="assets/icons/favicon.svg" type="image/svg+xml" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined&display=swap" rel="stylesheet" />
    </head>
    <body>
        <header class="masthead">
            <a href="../"><img src="assets/icons/favicon.svg" alt="" /></a>
        </header>
        <main><h1>Prueba</h1></main>
        <footer><p>© Todos los derechos reservados <span data-year>2026</span> - JeironPro</p></footer>
        <script>
            document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));
        </script>
        <div data-esqueleto-carga></div>
    </body>
</html>`;

describe("estándares de las webs", () => {
    test("una página que cumple todos los estándares no tiene problemas", () => {
        expect(problemasDeHtml(base, { faviconExiste: true })).toEqual([]);
    });

    test("señala favicon ausente, sin Material Symbols, sin aviso ni skeleton", () => {
        const html = "<!doctype html><html><body><main><h1>Hola</h1></main></body></html>";
        const problemas = problemasDeHtml(html, { faviconExiste: false });
        expect(problemas).toEqual([
            'sin <link rel="icon">',
            "sin Material Symbols de Google Fonts",
            "el footer no tiene el aviso «© Todos los derechos reservados … - JeironPro»",
            "el año del footer no es dinámico desde JS",
            "sin skeleton",
        ]);
    });

    test("señala el pie sin aviso y el año estático", () => {
        const html = base
            .replace(/<footer>[\s\S]*?<\/footer>/, "<footer><p>Otro texto</p></footer>")
            .replace(/<script>[\s\S]*?<\/script>/, "");
        const problemas = problemasDeHtml(html, { faviconExiste: true });
        expect(problemas).toContain(
            "el footer no tiene el aviso «© Todos los derechos reservados … - JeironPro»"
        );
        expect(problemas).toContain("el año del footer no es dinámico desde JS");
    });

    test("acepta el aviso repartido en varias líneas por Prettier", () => {
        const html = `<!doctype html><html><body><footer>
            <p>© Todos los derechos reservados
                <span data-year>2026</span> - JeironPro</p>
        </footer></body></html>`;
        const problemas = problemasDeHtml(html, {
            faviconExiste: true,
            js: 'document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));',
        });
        expect(problemas).not.toContain(
            "el footer no tiene el aviso «© Todos los derechos reservados … - JeironPro»"
        );
    });

    test("señala un logo de cabecera que no es el favicon", () => {
        const html = base.replace('src="assets/icons/favicon.svg"', 'src="assets/icons/logo.svg"');
        const problemas = problemasDeHtml(html, { faviconExiste: true });
        expect(problemas).toContain(
            "el logo de la cabecera no usa el favicon: assets/icons/logo.svg"
        );
    });

    test("señala iconos SVG, símbolos e imágenes propias en vez de Google Fonts", () => {
        const conIcono = base.replace(
            "<h1>Prueba</h1>",
            `<h1>Prueba</h1>
            <span class="material-symbols-outlined" aria-hidden="true">home</span>
            <a href="#">github ↗</a>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0h24v24H0z" /></svg>
            <img src="assets/icons/tilde.png" alt="" />`
        );
        const problemas = problemasDeHtml(conIcono, { faviconExiste: true });
        expect(problemas.some((p) => p.startsWith("icono SVG dibujado a mano"))).toBe(true);
        expect(problemas).toContain("símbolos usados como icono en vez de Google Fonts: ↗");
        expect(problemas).toContain(
            "icono en imagen propia en vez de Google Fonts: assets/icons/tilde.png"
        );
    });

    test("no señala un gráfico con su rol ni un icono de Google Fonts", () => {
        const limpio = base.replace(
            "<h1>Prueba</h1>",
            `<h1>Prueba</h1>
            <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
            <svg role="img" aria-label="Gráfico"><path d="M0 0h24v24H0z" /></svg>
            <div data-grafico><svg viewBox="0 0 10 10"><path d="M0 0h10v10H0z" /></svg></div>
            <p><kbd>←</kbd> <kbd>→</kbd> mover</p>`
        );
        const problemas = problemasDeHtml(limpio, { faviconExiste: true });
        expect(problemas.filter((p) => /icono|Google Fonts|símbolo/.test(p))).toEqual([]);
    });

    test("señala la falta de footer en la página", () => {
        const html = base.replace(/<footer>[\s\S]*?<\/footer>/, "");
        const problemas = problemasDeHtml(html, { faviconExiste: true });
        expect(problemas).toContain(
            "el footer no tiene el aviso «© Todos los derechos reservados … - JeironPro»"
        );
    });

    test("lee el favicon aunque los atributos vayan en otro orden", () => {
        expect(faviconDe('<link href="./favicon.svg" type="image/svg+xml" rel="icon" />')).toBe(
            "./favicon.svg"
        );
    });

    test("todas las webs del catálogo y el índice raíz cumplen los estándares", () => {
        const webs = [
            ".",
            ...leerProjects()
                .map((web) => web.id)
                .filter((web) => existsSync(join(RAIZ, web, "index.html"))),
        ];
        const fallos = webs
            .map((web) => analizarEstandares(RAIZ, web))
            .filter((resultado) => resultado && resultado.problemas.length > 0)
            .map((resultado) => `${resultado.web}: ${resultado.problemas.join("; ")}`);
        expect(fallos).toEqual([]);
    });
});
