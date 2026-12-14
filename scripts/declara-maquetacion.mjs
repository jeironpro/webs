import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ANCHOS, DECLARACIONES, medir, nombreDeclaracion, servir } from "./lib/maquetacion.mjs";
import { RAIZ } from "./lib/huella.mjs";

/**
 * Escribe la maqueta declarada de una o varias webs. Sirve para los cambios
 * de maqueta que se hacen a propósito: el check los acepta solo si la rama
 * coincide caja por caja con lo declarado, y solo para el commit base con el
 * que se registró el fichero.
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

const base = commitBase();
const carpeta = join(RAIZ, DECLARACIONES);
mkdirSync(carpeta, { recursive: true });

const servidor = await servir(RAIZ);
try {
    for (const ancho of ANCHOS) {
        const medidas = await medir(servidor, webs, ancho);
        webs.forEach((web, i) => {
            const { alto, filas } = medidas[i];
            const ruta = join(carpeta, nombreDeclaracion(web, ancho));
            const texto = `${JSON.stringify({ web, ancho, base, alto, filas }, null, 2)}\n`;
            writeFileSync(ruta, texto);
            console.log(`  + ${web} @${ancho}px: ${filas.length} cajas declaradas`);
        });
    }
} finally {
    await servidor.cerrar();
}

console.log(
    `maquetacion:declarar: base ${base.slice(0, 7)}, ${webs.length * ANCHOS.length} ficheros.`
);
