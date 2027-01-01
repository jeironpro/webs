import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { analizarEntrada } from "../scripts/lib/auditoria.mjs";

const documento = (scripts) => `<!doctype html>
<html lang="es">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Prueba</title>
        <link rel="icon" href="favicon.svg" type="image/svg+xml" />
    </head>
    <body>
        <main><h1>Prueba</h1></main>
        ${scripts}
    </body>
</html>`;

const carpetas = [];
const crearWeb = (scripts) => {
    const carpeta = mkdtempSync(join(tmpdir(), "auditoria-"));
    carpetas.push(carpeta);
    writeFileSync(join(carpeta, "index.html"), documento(scripts));
    writeFileSync(join(carpeta, "favicon.svg"), "<svg xmlns='http://www.w3.org/2000/svg'/>");
    writeFileSync(join(carpeta, "README.md"), "# Prueba\n");
    return carpeta;
};

const avisosScriptInline = (carpeta) =>
    analizarEntrada(carpeta).mensajes.filter((mensaje) => mensaje.startsWith("script-inline"));

afterEach(() => {
    for (const carpeta of carpetas.splice(0)) rmSync(carpeta, { recursive: true, force: true });
});

describe("regla script-inline de la auditoría", () => {
    test("no avisa con el script del esqueleto de carga", () => {
        const carpeta = crearWeb(`<script>
            (() => {
                const marca = "data-esqueleto-carga";
                const caja = document.createElement("div");
                caja.setAttribute(marca, "");
                document.body.append(caja);
            })();
        </script>`);
        expect(avisosScriptInline(carpeta)).toEqual([]);
    });

    test("no avisa con el script del año del pie", () => {
        const carpeta = crearWeb(`<script>
            document.querySelectorAll("[data-year]").forEach((nodo) => {
                nodo.textContent = String(new Date().getFullYear());
            });
        </script>`);
        expect(avisosScriptInline(carpeta)).toEqual([]);
    });

    test("avisa con otro script en línea", () => {
        const carpeta = crearWeb(`<script>
            document.body.dataset.listo = "si";
        </script>`);
        expect(avisosScriptInline(carpeta)).toEqual(["script-inline · index.html"]);
    });

    test("no avisa con un script externo", () => {
        const carpeta = crearWeb('<script src="js/app.js" defer></script>');
        expect(avisosScriptInline(carpeta)).toEqual([]);
    });
});
