#!/usr/bin/env node
/**
 * Sincroniza las menciones de «última actualización» de la guía con la fecha
 * del último commit que tocó web-guia-gta-vi.
 *
 * Uso:
 *   node scripts/gta-fecha.mjs           # escribe la fecha en contenido.json e index.html
 *   node scripts/gta-fecha.mjs --check   # falla si las fechas no coinciden con el commit
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const GUIA = join(RAIZ, "web-guia-gta-vi");
const CONTENIDO = join(GUIA, "data/gta-vi/contenido.json");
const PARCHES = join(GUIA, "data/gta-vi/parches.json");
const INDEX = join(GUIA, "index.html");

const MESES = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
];

const check = process.argv.includes("--check");

const fechaUltimoCommit = () => {
    try {
        const fecha = execFileSync(
            "git",
            ["-c", "core.quotepath=false", "log", "-1", "--format=%cs", "--", "web-guia-gta-vi"],
            { cwd: RAIZ, encoding: "utf8" }
        ).trim();
        return /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha : null;
    } catch {
        return null;
    }
};

const fechaParche = (() => {
    try {
        const notas = JSON.parse(readFileSync(PARCHES, "utf8")).notas ?? [];
        return notas[0]?.fecha ?? null;
    } catch {
        return null;
    }
})();

const fechas = [fechaUltimoCommit(), fechaParche].filter((valor) =>
    /^\d{4}-\d{2}-\d{2}$/.test(valor ?? "")
);

if (!fechas.length) {
    console.error("gta-fecha: no se pudo leer ni la fecha del commit ni la del último parche.");
    process.exit(1);
}

// La guía está al día con lo último: el commit o el parche más reciente.
const fecha = fechas.sort().at(-1);

const [anio, mes, dia] = fecha.split("-").map(Number);
const larga = `${dia} de ${MESES[mes - 1]} de ${anio}`;
const corta = `${String(dia).padStart(2, "0")}/${String(mes).padStart(2, "0")}/${anio}`;

const HERO = /(Guía no oficial actualizada el )([^\\\n<]+)/g;
const FOOTER = /(Actualizada el )(\d{2}\/\d{2}\/\d{4})/g;
const UPDATED = /("updated": ")\d{4}-\d{2}-\d{2}(")/g;

const contar = (texto, patron) => (texto.match(patron) ?? []).length;

const actualizarContenido = (texto) => {
    if (contar(texto, UPDATED) !== 1) {
        throw new Error("contenido.json: no hay un único campo «updated»");
    }
    if (contar(texto, HERO) !== 1) {
        throw new Error("contenido.json: no se encontró la fecha del hero");
    }
    return texto.replace(UPDATED, `$1${fecha}$2`).replace(HERO, `$1${larga}`);
};

const actualizarIndex = (texto) => {
    if (contar(texto, HERO) !== 1) {
        throw new Error("index.html: no se encontró la fecha del hero");
    }
    if (contar(texto, FOOTER) !== 1) {
        throw new Error("index.html: no se encontró la fecha del pie");
    }
    return texto.replace(HERO, `$1${larga}`).replace(FOOTER, `$1${corta}`);
};

const originalContenido = readFileSync(CONTENIDO, "utf8");
const originalIndex = readFileSync(INDEX, "utf8");

let nuevoContenido;
let nuevoIndex;

try {
    nuevoContenido = actualizarContenido(originalContenido);
    nuevoIndex = actualizarIndex(originalIndex);
} catch (error) {
    console.error(`gta-fecha: ${error.message}`);
    process.exit(1);
}

const desfasado = nuevoContenido !== originalContenido || nuevoIndex !== originalIndex;

if (check) {
    if (desfasado) {
        console.error(
            `gta-fecha: las fechas no coinciden con la última actualización (${fecha}). ` +
                "Ejecuta `npm run gta:fecha`."
        );
        process.exit(1);
    }
    console.log(`gta-fecha: fechas al día (${fecha}).`);
    process.exit(0);
}

if (desfasado) {
    writeFileSync(CONTENIDO, nuevoContenido);
    writeFileSync(INDEX, nuevoIndex);
    console.log(`gta-fecha: última actualización fijada en el ${larga}.`);
} else {
    console.log(`gta-fecha: sin cambios; ya estaba el ${larga}.`);
}
