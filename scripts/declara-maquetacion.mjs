import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DECLARACIONES, nombreDeclaracion } from "./lib/maquetacion.mjs";
import { RAIZ, huellaDe } from "./lib/huella.mjs";

/**
 * Escribe la maqueta declarada de una o varias webs. Sirve para los cambios
 * de maqueta que se hacen a propósito: el check acepta el movimiento solo si
 * la huella de los ficheros de la web coincide con la declarada, y solo
 * mientras el commit base sea el mismo.
 *
 *   npm run maquetacion:declarar -- web-chuleta-css web-generador-favicon
 */
const webs = process.argv.slice(2).filter((argumento) => !argumento.startsWith("--"));

if (webs.length === 0) {
    console.error("Uso: npm run maquetacion:declarar -- <web> [más webs]");
    process.exit(1);
}

/** Commit base del PR: el mismo que usa el check para comparar. */
function commitBase() {
    const referencia = process.env.GITHUB_BASE_REF
        ? `origin/${process.env.GITHUB_BASE_REF}`
        : "origin/main";
    return execFileSync("git", ["merge-base", "HEAD", referencia], { cwd: RAIZ }).toString().trim();
}

const faltan = webs.filter((web) => !existsSync(join(RAIZ, web, "index.html")));
if (faltan.length > 0) {
    console.error(`Sin index.html: ${faltan.join(", ")}`);
    process.exit(1);
}

const base = commitBase();
const carpeta = join(RAIZ, DECLARACIONES);
mkdirSync(carpeta, { recursive: true });

for (const web of webs) {
    const ruta = join(carpeta, nombreDeclaracion(web));
    const texto = `${JSON.stringify({ web, base, huella: huellaDe(web) }, null, 2)}\n`;
    writeFileSync(ruta, texto);
    console.log(`  + ${web}: maqueta declarada`);
}

console.log(`maquetacion:declarar: base ${base.slice(0, 7)}, ${webs.length} ficheros.`);
