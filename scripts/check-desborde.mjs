import { existsSync } from "node:fs";
import { join } from "node:path";
import { leerProjects } from "./lib/data.mjs";
import { LOTE, desbordes, medir, servir } from "./lib/maquetacion.mjs";
import { RAIZ } from "./lib/huella.mjs";

/**
 * Anchos que se revisan, en píxeles CSS: móvil pequeño, móvil, tableta y
 * portátil.
 */
const ANCHOS = [320, 390, 768, 1280];

const CONCURRENCIA = 2;

/** Webs que se revisan: las del catálogo. Con argumentos, solo esas. */
const WEBS = leerProjects()
    .map((web) => web.id)
    .filter((web) => existsSync(join(RAIZ, web, "index.html")))
    .sort();

/** Cuántos elementos se nombran por vista, para que la salida no se desborde. */
const TOPE = 5;

function enLotes(webs) {
    const lotes = [];
    for (let i = 0; i < webs.length; i += LOTE) lotes.push(webs.slice(i, i + LOTE));
    return lotes;
}

async function cola(items, concurrency, trabajo) {
    const resultados = new Array(items.length);
    let indice = 0;
    async function obrero() {
        while (indice < items.length) {
            const pos = indice++;
            resultados[pos] = await trabajo(items[pos]);
        }
    }
    await Promise.all(Array.from({ length: concurrency }, obrero));
    return resultados;
}

function nombre(fila) {
    return fila[1] ? `${fila[0].toLowerCase()}.${fila[1].split(" ")[0]}` : fila[0].toLowerCase();
}

async function main() {
    const solo = process.argv.slice(2).filter((argumento) => !argumento.startsWith("--"));
    const webs = solo.length > 0 ? solo : WEBS;
    const ausentes = webs.filter((web) => !existsSync(join(RAIZ, web, "index.html")));
    if (ausentes.length > 0) {
        console.error(`Sin index.html: ${ausentes.join(", ")}`);
        process.exit(1);
    }

    const servidor = await servir(RAIZ);
    const casos = ANCHOS.flatMap((ancho) => enLotes(webs).map((lote) => ({ ancho, lote })));
    let resultados;
    try {
        resultados = await cola(casos, CONCURRENCIA, async ({ ancho, lote }) => {
            try {
                const medidas = await medir(servidor, lote, ancho);
                return lote.map((web, i) => ({ web, ancho, medido: medidas[i] }));
            } catch (error) {
                return lote.map((web) => ({ web, ancho, error: error.message }));
            }
        });
    } finally {
        await servidor.cerrar();
    }

    const enCI = Boolean(process.env.GITHUB_ACTIONS);
    const porWeb = new Map();
    let fallos = 0;

    for (const { web, ancho, medido, error } of resultados.flat()) {
        if (error) {
            if (!porWeb.has(web)) porWeb.set(web, []);
            porWeb.get(web).push(`@${ancho}px: ${error}`);
            continue;
        }
        const problema = desbordes(medido);
        if (!problema.barra && problema.fuera.length === 0) continue;
        if (!porWeb.has(web)) porWeb.set(web, []);
        const avisos = porWeb.get(web);
        if (problema.barra) {
            avisos.push(`@${ancho}px: barra horizontal de ${problema.barraPx} px`);
        }
        if (problema.fuera.length > 0) {
            const nombres = problema.fuera.slice(0, TOPE).map(nombre).join(", ");
            const resto =
                problema.fuera.length > TOPE ? ` y ${problema.fuera.length - TOPE} más` : "";
            avisos.push(
                `@${ancho}px: ${problema.fuera.length} fuera de la pantalla (${nombres}${resto})`
            );
        }
    }

    for (const [web, avisos] of porWeb) {
        fallos++;
        console.log(`  ! ${web}`);
        for (const aviso of avisos) console.log(`      ${aviso}`);
        if (enCI) console.log(`::error file=${web}/index.html::${avisos.join(" | ")}`);
    }

    const vistas =
        casos.length * LOTE > webs.length * ANCHOS.length
            ? webs.length * ANCHOS.length
            : casos.length * LOTE;
    console.log(
        `desborde: ${webs.length} webs y ${vistas} vistas en Chrome headless, ${fallos} con desbordamiento horizontal.`
    );
    process.exitCode = fallos > 0 ? 1 : 0;
}

main();
