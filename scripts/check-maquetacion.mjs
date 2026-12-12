import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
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

const CONCURRENCIA = 3;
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
    const rama = await servir(RAIZ);
    const contra = await servir(arbol.dir);
    const casos = webs.flatMap((web) => ANCHOS.map((ancho) => ({ web, ancho })));
    let resultados;
    try {
        resultados = await cola(casos, CONCURRENCIA, async ({ web, ancho }) => {
            let diferencias = [];
            try {
                for (let intento = 0; intento < INTENTOS; intento++) {
                    const antes = await medir(contra, web, ancho);
                    const ahora = await medir(rama, web, ancho);
                    diferencias = diferenciasDe(antes, ahora);
                    if (diferencias.length === 0) return { diferencias, inestable: intento > 0 };
                }
            } catch (error) {
                return { error: error.message };
            }
            return { diferencias, inestable: false };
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
    let movidas = 0;
    let cajas = 0;

    casos.forEach(({ web, ancho }, i) => {
        const { diferencias, inestable } = resultados[i];
        if (inestable) console.log(`  ~ ${web} @${ancho}px: sin cambios tras repetir la medida`);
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
        `maquetacion: ${webs.length} webs, ${casos.length} vistas contra ${base.ref} (${base.sha.slice(
            0,
            7
        )}), ${movidas} con cambios${cajas > 0 ? `, ${cajas} cajas movidas` : ""} (tolerancia ${TOLERANCIA}px).`
    );
    process.exitCode = movidas > 0 ? 1 : 0;
}

main();
