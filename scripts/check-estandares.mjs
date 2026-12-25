import { existsSync } from "node:fs";
import { join } from "node:path";
import { leerProjects } from "./lib/data.mjs";
import { analizarEstandares } from "./lib/estandares.mjs";
import { RAIZ } from "./lib/huella.mjs";

/**
 * Revisa los estándares comunes de las webs: favicon propio, Material Symbols
 * de Google Fonts, aviso de copyright con año dinámico en el footer y
 * skeleton. Con argumentos revisa solo esas webs.
 */
const TODAS = leerProjects()
    .map((web) => web.id)
    .filter((web) => existsSync(join(RAIZ, web, "index.html")));
const webs = ["."];
webs.push(...TODAS.sort());

const solo = process.argv.slice(2).filter((argumento) => !argumento.startsWith("--"));
const revisar = solo.length > 0 ? solo : webs;

let fallos = 0;
for (const web of revisar) {
    const resultado = analizarEstandares(RAIZ, web);
    if (!resultado) {
        console.log(`  ! ${web}: sin index.html`);
        fallos += 1;
        continue;
    }
    if (resultado.problemas.length === 0) continue;
    fallos += 1;
    console.log(`  ! ${web}`);
    resultado.problemas.forEach((problema) => console.log(`      ${problema}`));
}

console.log(
    `estándares: ${revisar.length} webs revisadas, ${fallos} ${fallos === 1 ? "web" : "webs"} con problemas.`
);
process.exitCode = fallos > 0 ? 1 : 0;
