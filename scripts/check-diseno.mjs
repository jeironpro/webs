import { existsSync } from "node:fs";
import { join } from "node:path";
import { leerProjects } from "./lib/data.mjs";
import { UMBRALES, buscarDuplicados, duplicadosConRaiz } from "./lib/diseno.mjs";
import { RAIZ } from "./lib/huella.mjs";

/**
 * Compara las webs del catálogo (las 79 de `projects.yml`) por esqueleto de
 * página, clases, fuentes y medida visual de tokens y fuentes, y falla si dos
 * comparten diseño. Con argumentos se comparan solo esas webs
 * (`npm run diseno:check -- web-csv`).
 */
const TODAS = leerProjects()
    .map((web) => web.id)
    .filter((web) => existsSync(join(RAIZ, web, "index.html")))
    .sort();

const solo = process.argv.slice(2).filter((argumento) => !argumento.startsWith("--"));
const webs = solo.length > 0 ? solo : TODAS;
const ausentes = webs.filter((web) => !existsSync(join(RAIZ, web, "index.html")));

if (ausentes.length > 0) {
    console.error(`Sin index.html: ${ausentes.join(", ")}`);
    process.exit(1);
}

const { analizadas, duplicados } = buscarDuplicados(RAIZ, webs);
const subcatalogos = leerProjects()
    .filter((web) => web.subcatalogo && (solo.length === 0 || solo.includes(web.id)))
    .map((web) => web.id);
const contraRaiz = duplicadosConRaiz(RAIZ, subcatalogos);
const pares = (analizadas * (analizadas - 1)) / 2;
const enCI = Boolean(process.env.GITHUB_ACTIONS);
const tanto = (valor) => valor.toFixed(2).replace(".", ",");

for (const { a, b, medidas } of duplicados) {
    const detalle =
        `esqueleto ${tanto(medidas.esqueleto)}, clases ${tanto(medidas.clases)}, ` +
        `fuentes ${tanto(medidas.fuentes)}, tokens ${tanto(medidas.tokens)}, ` +
        `visual ${tanto(medidas.visual)}, puntaje ${tanto(medidas.puntaje)}`;
    console.log(`  ! ${a} ~ ${b}`);
    console.log(
        `      ${detalle} (umbrales: puntaje ${tanto(UMBRALES.puntaje)}, ` +
            `esqueleto ${tanto(UMBRALES.esqueleto)}, clases ${tanto(UMBRALES.clases)}, ` +
            `visual ${tanto(UMBRALES.visual)})`
    );
    if (enCI) {
        console.log(
            `::error file=${b}/index.html::comparte diseño con ${a} (${detalle}); ` +
                "cambia el esqueleto, las clases, las fuentes o los tokens visuales"
        );
    }
}

for (const { a, b, medidas } of contraRaiz) {
    const detalle =
        `esqueleto ${tanto(medidas.esqueleto)}, clases ${tanto(medidas.clases)}, ` +
        `fuentes ${tanto(medidas.fuentes)}, tokens ${tanto(medidas.tokens)}, ` +
        `visual ${tanto(medidas.visual)}, puntaje ${tanto(medidas.puntaje)}`;
    console.log(`  ! ${a} ~ ${b}`);
    console.log(
        `      ${detalle} (umbrales: puntaje ${tanto(UMBRALES.puntaje)}, ` +
            `esqueleto ${tanto(UMBRALES.esqueleto)}, clases ${tanto(UMBRALES.clases)}, ` +
            `visual ${tanto(UMBRALES.visual)})`
    );
    if (enCI) {
        console.log(
            `::error file=${b}/index.html::el sub-catálogo repite el diseño del índice raíz ` +
                `(${detalle}); cambia el esqueleto, las clases, las fuentes o los tokens visuales`
        );
    }
}

const totalDuplicados = duplicados.length + contraRaiz.length;
console.log(
    `diseño: ${analizadas} webs y ${pares} pares comparados, ${duplicados.length} ` +
        `${duplicados.length === 1 ? "par" : "pares"} repetidos; ` +
        `${subcatalogos.length} sub-catálogos comparados con el índice raíz, ` +
        `${contraRaiz.length} repetidos.`
);
process.exitCode = totalDuplicados > 0 ? 1 : 0;
