import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";
import { describe, expect, test } from "vitest";
import { leerProjects } from "../scripts/lib/data.mjs";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const webs = leerProjects()
    .map((web) => web.id)
    .sort();

/**
 * jsdom no es un navegador completo: no descarga recursos ni implementa toda
 * la API. Estos avisos hablan de jsdom, no de la web, y se descartan.
 */
const RUIDO = [/^Not implemented:/, /Could not parse CSS stylesheet/, /^Could not load/];

/** Carga una web y devuelve su documento junto a lo que ha fallado. */
function cargar(id) {
    const html = readFileSync(join(RAIZ, id, "index.html"), "utf8");
    const errores = [];
    const virtual = new VirtualConsole();
    virtual.on("error", (...args) => errores.push(args.join(" ")));
    virtual.on("jsdomError", (error) => errores.push(error.message));
    const dom = new JSDOM(html, {
        url: `https://ejemplo.test/${id}/`,
        runScripts: "dangerously",
        pretendToBeVisual: true,
        virtualConsole: virtual,
    });
    return { dom, errores };
}

const esRuido = (mensaje) => RUIDO.some((patron) => patron.test(mensaje));

describe.each(webs.map((id) => [id]))("humo: %s", (id) => {
    test("carga con main, h1, título y sin errores de consola", () => {
        const { dom, errores } = cargar(id);
        const problemas = [];
        try {
            const { document } = dom.window;
            if (document.querySelectorAll("main").length === 0) problemas.push("sin <main>");
            if (document.querySelectorAll("h1").length === 0) problemas.push("sin <h1>");
            if (document.title.trim() === "") problemas.push("sin <title>");
        } finally {
            dom.window.close();
        }
        expect({
            problemas,
            errores: errores.filter((mensaje) => !esRuido(mensaje)),
        }).toEqual({ problemas: [], errores: [] });
    });
});
