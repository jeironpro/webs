import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { leerProjects } from "./lib/data.mjs";
import {
    ANCHOS,
    DECLARACIONES,
    LOTE,
    TOLERANCIA,
    comparar,
    compararDeclaracion,
    declaracionVigente,
    medir,
    nombreDeclaracion,
    servir,
} from "./lib/maquetacion.mjs";
import { RAIZ } from "./lib/huella.mjs";

/**
 * Webs que se comparan: todas las del catálogo. Con argumentos se miden solo
 * esas (`npm run maquetacion:check -- web-csv`).
 */
const WEBS = leerProjects()
    .map((web) => web.id)
    .sort();

const CONCURRENCIA = 2;
const INTENTOS = 3;

function arg(nombre) {
    const i = process.argv.indexOf(nombre);
    return i > -1 ? process.argv[i + 1] : undefined;
}

/** Commit base con el que se compara: el punto donde nace la rama. */
function baseDeGit() {
    const pedida =
        arg("--base") ??
        (process.env.GITHUB_BASE_REF ? `origin/${process.env.GITHUB_BASE_REF}` : "origin/main");
    const candidatas = [pedida, "origin/main", "main", "HEAD~1"];
    for (const candidata of candidatas) {
        try {
            const sha = execFileSync("git", ["rev-parse", "--verify", `${candidata}^{commit}`], {
                cwd: RAIZ,
                stdio: ["ignore", "pipe", "ignore"],
            })
                .toString()
                .trim();
            if (!sha) continue;
            const punto = execFileSync("git", ["merge-base", "HEAD", sha], {
                cwd: RAIZ,
                stdio: ["ignore", "pipe", "ignore"],
            })
                .toString()
                .trim();
            return { ref: candidata, sha: punto || sha };
        } catch {
            /* prueba la siguiente */
        }
    }
    return null;
}

function montarBase(sha) {
    const dir = mkdtempSync(join(tmpdir(), "maquetacion-"));
    execFileSync("git", ["worktree", "add", "--detach", dir, sha], {
        cwd: RAIZ,
        stdio: "ignore",
    });
    return {
        dir,
        quitar() {
            try {
                execFileSync("git", ["worktree", "remove", "--force", dir], {
                    cwd: RAIZ,
                    stdio: "ignore",
                });
            } catch {
                rmSync(dir, { recursive: true, force: true });
            }
        },
    };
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

/** Maqueta declarada de una web y un ancho, o null si no hay fichero. */
function leerDeclaracion(web, ancho) {
    const ruta = join(RAIZ, DECLARACIONES, nombreDeclaracion(web, ancho));
    if (!existsSync(ruta)) return null;
    try {
        return JSON.parse(readFileSync(ruta, "utf8"));
    } catch {
        return null;
    }
}

function diferenciasDe(antes, ahora) {
    const diferencias = comparar(antes.filas, ahora.filas);
    const salto = Math.abs(ahora.alto - antes.alto);
    if (salto > TOLERANCIA) {
        diferencias.push({
            indice: -1,
            motivo: "alto del documento",
            antes: `${antes.alto}px`,
            ahora: `${ahora.alto}px`,
            delta: salto,
        });
    }
    return diferencias;
}

/** Reparte las webs en lotes: cada arranque del navegador mide uno por ancho. */
function enLotes(webs) {
    const lotes = [];
    for (let i = 0; i < webs.length; i += LOTE) lotes.push(webs.slice(i, i + LOTE));
    return lotes;
}

async function main() {
    const solo = process.argv.slice(2).filter((a) => !a.startsWith("--") && !/^origin\//.test(a));
    const webs = solo.length > 0 ? solo : WEBS;
    const ausentes = webs.filter((web) => !existsSync(join(RAIZ, web, "index.html")));
    if (ausentes.length > 0) {
        console.error(`Sin index.html: ${ausentes.join(", ")}`);
        process.exit(1);
    }

    const base = baseDeGit();
    if (!base) {
        console.error("No encuentro el commit base. Pasa uno con --base <ref>.");
        process.exit(1);
    }

    const arbol = montarBase(base.sha);
    const nuevas = webs.filter((web) => !existsSync(join(arbol.dir, web, "index.html")));
    const comunes = webs.filter((web) => !nuevas.includes(web));
    if (nuevas.length > 0) {
        console.log(`  + sin base con la que comparar: ${nuevas.join(", ")}`);
    }

    const rama = await servir(RAIZ);
    const contra = await servir(arbol.dir);
    const casos = ANCHOS.flatMap((ancho) => enLotes(comunes).map((lote) => ({ ancho, lote })));
    let resultados;
    try {
        resultados = await cola(casos, CONCURRENCIA, async ({ lote, ancho }) => {
            let diferencias = [];
            let ultimas = null;
            const medidas = () => (ultimas ?? []).map((medido, i) => ({ web: lote[i], medido }));
            try {
                for (let intento = 0; intento < INTENTOS; intento++) {
                    const antes = await medir(contra, lote, ancho);
                    const ahora = await medir(rama, lote, ancho);
                    ultimas = ahora;
                    diferencias = lote.flatMap((web, i) => {
                        const cambios = diferenciasDe(antes[i], ahora[i]);
                        return cambios.map((cambio) => ({ web, ...cambio }));
                    });
                    if (diferencias.length === 0) {
                        return { diferencias, medidas: medidas(), inestable: intento > 0 };
                    }
                }
            } catch (error) {
                return { error: error.message };
            }
            return { diferencias, medidas: medidas(), inestable: false };
        });
    } finally {
        await rama.cerrar();
        await contra.cerrar();
        arbol.quitar();
    }

    const errores = resultados.filter((r) => r.error);
    if (errores.length > 0) {
        for (const r of errores) console.error(`  x ${r.error}`);
        process.exit(1);
    }

    const enCI = Boolean(process.env.GITHUB_ACTIONS);
    const porVista = new Map();
    const medidoPor = new Map();
    const declaradas = [];
    let cajas = 0;
    let declaracionRota = false;

    casos.forEach(({ ancho, lote }, i) => {
        for (const { web, medido } of resultados[i].medidas ?? []) {
            medidoPor.set(`${web} @${ancho}px`, medido);
        }
        const { diferencias, inestable } = resultados[i];
        if (inestable)
            console.log(
                `  ~ lote de ${lote.length} webs @${ancho}px: sin cambios tras repetir la medida`
            );
        for (const diferencia of diferencias) {
            const clave = `${diferencia.web} @${ancho}px`;
            if (!porVista.has(clave)) porVista.set(clave, []);
            porVista.get(clave).push(diferencia);
            cajas++;
        }
    });

    for (const [vista, diferencias] of [...porVista]) {
        const web = vista.split(" ")[0];
        const ancho = Number(vista.split("@")[1].replace("px", ""));
        const declaracion = leerDeclaracion(web, ancho);
        if (declaracionVigente(declaracion, base.sha)) {
            const medido = medidoPor.get(vista);
            const resto = medido ? compararDeclaracion(declaracion, medido) : [];
            if (medido && resto.length === 0) {
                porVista.delete(vista);
                declaradas.push({ vista, cajas: diferencias.length });
                cajas -= diferencias.length;
                continue;
            }
            declaracionRota = true;
            console.log(`  x ${vista}: la maqueta declarada ya no cuadra (${resto.length} cajas)`);
            for (const cambio of resto.slice(0, 5)) {
                console.log(
                    `      ${cambio.indice} ${cambio.antes || "-"} -> ${cambio.ahora || "-"} (${cambio.motivo})`
                );
            }
        }
        const detalle = `${vista}: ${diferencias.length} cajas se mueven`;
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
    }

    for (const { vista, cajas: movidas } of declaradas) {
        console.log(`  + ${vista}: maqueta declarada, ${movidas} cajas aprobadas en el PR`);
    }

    console.log(
        `maquetacion: ${comunes.length} webs, ${casos.length * 2} vistas contra ${base.ref} (${base.sha.slice(
            0,
            7
        )}), ${porVista.size} con cambios${
            cajas > 0 ? `, ${cajas} cajas movidas` : ""
        }${declaradas.length > 0 ? `, ${declaradas.length} declaradas` : ""} (tolerancia ${TOLERANCIA}px).`
    );
    process.exitCode = porVista.size > 0 || declaracionRota ? 1 : 0;
}

main();
