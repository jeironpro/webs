import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ANCHOS, TOLERANCIA, comparar, medir, servir } from "./lib/maquetacion.mjs";
import { RAIZ } from "./lib/huella.mjs";

/**
 * Webs que se comparan, de más a menos CSS cambiado en la auditoría. Se
 * pueden añadir más: cada entrada es una carpeta con su index.html.
 */
const WEBS = [
    "web-guia-gta-vi",
    "web-dashboards/dashboard-administrador",
    "web-diseno-sistemas",
    "web-dashboards/dashboard-soporte",
    "web-csv",
    "web-sql",
    "web-http",
    "web-pomodoro",
    "web-flashcards",
    "web-the-professor",
];

const BASE = join(RAIZ, "assets", "maquetacion", "cajas.json");
const CONCURRENCIA = 4;
const INTENTOS = 3;
const ACTUALIZAR = process.argv.includes("--update");
const SOLO = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const webs = SOLO.length > 0 ? SOLO : WEBS;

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

const firma = (medida) => JSON.stringify(medida);

function diferenciasDe(referencia, actual) {
    const diferencias = comparar(referencia.filas, actual.filas);
    const salto = Math.abs(actual.alto - referencia.alto);
    if (salto > TOLERANCIA) {
        diferencias.push({
            indice: -1,
            motivo: "alto del documento",
            antes: `${referencia.alto}px`,
            ahora: `${actual.alto}px`,
            delta: salto,
        });
    }
    return diferencias;
}

/** Mide hasta encontrar un resultado repetido: descarta estados de animación. */
async function medirEstable(base, web, ancho) {
    const vistas = [];
    for (let intento = 0; intento < INTENTOS; intento++) {
        const medida = await medir(base, web, ancho);
        const repetida = vistas.find((vista) => firma(vista.medida) === firma(medida));
        if (repetida) return repetida.medida;
        vistas.push({ medida });
    }
    return vistas[0].medida;
}

/** Mide y repite solo si el resultado no cuadra con la base. */
async function medirYComparar(base, web, ancho, referencia) {
    let diferencias = [];
    for (let intento = 0; intento < INTENTOS; intento++) {
        const medida = await medir(base, web, ancho);
        diferencias = diferenciasDe(referencia, medida);
        if (diferencias.length === 0) return { diferencias, inestable: intento > 0 };
    }
    return { diferencias, inestable: false };
}

async function main() {
    const ausentes = webs.filter((web) => !existsSync(join(RAIZ, web, "index.html")));
    if (ausentes.length > 0) {
        console.error(`Sin index.html: ${ausentes.join(", ")}`);
        process.exit(1);
    }

    const casos = webs.flatMap((web) => ANCHOS.map((ancho) => ({ web, ancho })));
    const base = await servir();
    let resultado;
    try {
        resultado = await cola(casos, CONCURRENCIA, async ({ web, ancho }) => {
            try {
                if (ACTUALIZAR) return { medida: await medirEstable(base, web, ancho) };
                const referencia = esperado?.webs?.[web]?.[ancho];
                if (!referencia) return { sinReferencia: true };
                const { diferencias, inestable } = await medirYComparar(
                    base,
                    web,
                    ancho,
                    referencia
                );
                return { diferencias, inestable };
            } catch (error) {
                return { error: error.message };
            }
        });
    } finally {
        await base.cerrar();
    }

    if (resultado.some((r) => r.error)) {
        for (const r of resultado.filter((x) => x.error)) console.error(`  x ${r.error}`);
        process.exit(1);
    }

    if (ACTUALIZAR) {
        const nuevo = {};
        casos.forEach(({ web, ancho }, i) => {
            nuevo[web] ??= {};
            nuevo[web][ancho] = resultado[i].medida;
        });
        const ordenado = {};
        for (const web of [...webs].sort()) {
            ordenado[web] = {};
            for (const ancho of ANCHOS) ordenado[web][ancho] = nuevo[web][ancho];
        }
        mkdirSync(join(RAIZ, "assets", "maquetacion"), { recursive: true });
        writeFileSync(
            BASE,
            `${JSON.stringify({ version: 1, tolerancia: TOLERANCIA, anchos: ANCHOS, webs: ordenado })}\n`
        );
        console.log(`Base escrita en assets/maquetacion/cajas.json (${webs.length} webs).`);
        return;
    }

    const enCI = Boolean(process.env.GITHUB_ACTIONS);
    let movidas = 0;
    let cajas = 0;

    casos.forEach(({ web, ancho }, i) => {
        const { diferencias, sinReferencia, inestable } = resultado[i];
        if (sinReferencia) {
            const detalle = `${web} @${ancho}px: no está en la base`;
            console.log(`  ! ${detalle}`);
            if (enCI) console.log(`::error file=${web}/index.html::${detalle}`);
            movidas++;
            return;
        }
        if (inestable) console.log(`  ~ ${web} @${ancho}px: estable tras repetir la medida`);
        if (diferencias.length === 0) return;
        movidas++;
        cajas += diferencias.length;
        const detalle = `${web} @${ancho}px: ${diferencias.length} cajas se mueven`;
        console.log(`  ! ${detalle}`);
        if (enCI) console.log(`::error file=${web}/index.html::${detalle}`);
        for (const diferencia of diferencias.slice(0, 5)) {
            const sufijo = diferencia.delta ? `, ${diferencia.delta}px` : "";
            console.log(
                `      ${diferencia.indice} ${diferencia.antes || "-"} → ${
                    diferencia.ahora || "-"
                } (${diferencia.motivo}${sufijo})`
            );
        }
    });

    console.log(
        `maquetacion: ${webs.length} webs, ${casos.length} vistas, ${movidas} con cambios${
            cajas > 0 ? `, ${cajas} cajas movidas` : ""
        } (tolerancia ${TOLERANCIA}px).`
    );
    if (movidas > 0) {
        console.log("Si el cambio es intencionado, regenera la base:");
        console.log(`  npm run maquetacion:base -- ${webs.join(" ")}`);
    }
    process.exitCode = movidas > 0 ? 1 : 0;
}

const esperado = ACTUALIZAR || !existsSync(BASE) ? null : JSON.parse(readFileSync(BASE, "utf8"));

if (!esperado && !ACTUALIZAR) {
    console.error("Falta assets/maquetacion/cajas.json. Genera la base con:");
    console.error("  npm run maquetacion:base");
    process.exit(1);
}

main();
