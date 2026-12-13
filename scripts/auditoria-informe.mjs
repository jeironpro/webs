#!/usr/bin/env node
/**
 * Genera el informe HTML de auditoría de las webs del monorepo.
 *
 * Uso:
 *   node scripts/auditoria-informe.mjs <carpeta>
 *   npm run auditoria:informe -- ../auditoria
 *
 * Escribe `<carpeta>/index.html`. La carpeta se crea si no existe.
 *
 * Las entradas salen de `entradas()` en `scripts/lib/data.mjs`, la misma lista
 * que usan los checks del repositorio. Los checks de accesibilidad y de consola
 * se piden a los scripts del repositorio (Chrome headless) para que el informe
 * use los mismos criterios que CI.
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { analizarEntrada } from "./lib/auditoria.mjs";
import { entradas, leerProjects } from "./lib/data.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const EXCLUIR = /(^|\/)(node_modules|vendor|dist|site|\.git|\.rea|coverage|build|\.next)(\/|$)/;

/** Entidades HTML del <title> a texto normal. */
const ENTIDADES = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    aacute: "á",
    eacute: "é",
    iacute: "í",
    oacute: "ó",
    uacute: "ú",
    ntilde: "ñ",
    uuml: "ü",
    Aacute: "Á",
    Eacute: "É",
    Iacute: "Í",
    Oacute: "Ó",
    Uacute: "Ú",
    Ntilde: "Ñ",
    iexcl: "¡",
    iquest: "¿",
    ndash: "–",
    mdash: "—",
    hellip: "…",
    middot: "·",
    times: "×",
};
const decodificar = (texto) =>
    texto
        .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
        .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
        .replace(/&([a-z]+);/gi, (entidad, nombre) => ENTIDADES[nombre] ?? entidad);

const leer = (ruta) => {
    try {
        return readFileSync(ruta, "utf8");
    } catch {
        return "";
    }
};

/** Ficheros de una entrada, sin dependencias ni artefactos. */
function ficheros(dir) {
    const lista = [];
    const andar = (actual) => {
        let entradas;
        try {
            entradas = readdirSync(actual, { withFileTypes: true });
        } catch {
            return;
        }
        for (const entrada of entradas) {
            const ruta = join(actual, entrada.name);
            if (EXCLUIR.test(relative(RAIZ, ruta) + "/")) continue;
            if (entrada.isDirectory()) andar(ruta);
            else lista.push(ruta);
        }
    };
    andar(dir);
    return lista;
}

/** Lanza un check del repositorio con los ids dados y devuelve su salida. */
function ejecutarCheck(script, ids) {
    return new Promise((resolver) => {
        const hijo = spawn(process.execPath, [join(RAIZ, "scripts", script), ...ids], {
            cwd: RAIZ,
            stdio: ["ignore", "pipe", "inherit"],
        });
        let salida = "";
        hijo.stdout.on("data", (trozo) => {
            salida += trozo;
        });
        hijo.on("close", () => resolver(salida));
    });
}

/** Accesibilidad: `! web: N hallazgos` y sus líneas de detalle. */
function parsearA11y(texto) {
    const mapa = new Map();
    let actual = null;
    for (const linea of texto.split("\n")) {
        const cabecera = /^\s+! (\S+): (\d+) hallazgos/.exec(linea);
        if (cabecera) {
            actual = { n: Number(cabecera[2]), mensajes: [] };
            mapa.set(cabecera[1], actual);
            continue;
        }
        const detalle = /^\s{6,}(\S.*)$/.exec(linea);
        if (detalle && actual) {
            actual.mensajes.push(detalle[1].trim());
            continue;
        }
        if (!/^\s/.test(linea)) actual = null;
    }
    return mapa;
}

/** Consola: `x web: error` si no carga, `! web: N errores` si falla. */
function parsearHumo(texto) {
    const mapa = new Map();
    let actual = null;
    for (const linea of texto.split("\n")) {
        const carga = /^\s+x (\S+): (.+)$/.exec(linea);
        if (carga) {
            mapa.set(carga[1], carga[2].replace(`${carga[1]}: `, ""));
            actual = null;
            continue;
        }
        const fallo = /^\s+! (\S+): (\d+) errores/.exec(linea);
        if (fallo) {
            mapa.set(fallo[1], `${fallo[2]} errores`);
            actual = fallo[1];
            continue;
        }
        const detalle = /^\s{6,}(\S.*)$/.exec(linea);
        if (detalle && actual) {
            const previo = mapa.get(actual);
            if (previo && !previo.includes("·"))
                mapa.set(actual, `${previo} · ${detalle[1].trim()}`);
            continue;
        }
        if (!/^\s/.test(linea)) actual = null;
    }
    return mapa;
}

function construirFilas(ids) {
    const filas = [];
    const proyectos = leerProjects();
    const catalogo = new Set(proyectos.map((proyecto) => proyecto.id));
    for (const entrada of ids) {
        const base = join(RAIZ, entrada);
        if (!existsSync(base)) continue;
        const proyecto = proyectos.find((p) => p.id === entrada);
        const html = leer(join(base, "index.html"));
        const archivos = ficheros(base);
        const contar = (extension) => archivos.filter((f) => f.endsWith(extension)).length;
        const bytes = archivos.reduce((suma, f) => suma + statSync(f).size, 0);
        const tituloHtml = (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "").trim();
        const padre = entrada.split("/")[0];
        const subgrupo = entrada.includes("/") ? entrada.split("/").slice(1, -1).join("/") : "";
        filas.push({
            id: entrada,
            titulo: proyecto
                ? proyecto.titulo
                : decodificar(tituloHtml) || entrada.split("/").pop(),
            descripcion: proyecto ? proyecto.descripcion : "",
            grupo: catalogo.has(entrada) ? "Catálogo" : padre,
            subgrupo,
            tipo: catalogo.has(entrada) ? "catalogo" : "subcatalogo",
            pagina: Boolean(html),
            paginas: contar(".html"),
            css: contar(".css"),
            js: contar(".js") + contar(".mjs"),
            kb: Math.round(bytes / 1024),
        });
    }
    return filas;
}

async function generar(destino) {
    const ids = entradas();
    const filas = construirFilas(ids);
    const conPagina = ids.filter((id) => existsSync(join(RAIZ, id, "index.html")));

    process.stderr.write(`Revisando ${conPagina.length} páginas en Chrome headless...\n`);
    const [salidaA11y, salidaHumo] = await Promise.all([
        ejecutarCheck("check-accesibilidad.mjs", conPagina),
        ejecutarCheck("check-humo-navegador.mjs", conPagina),
    ]);
    const a11y = parsearA11y(salidaA11y);
    const humo = parsearHumo(salidaHumo);

    for (const fila of filas) {
        const estatico = analizarEntrada(join(RAIZ, fila.id));
        const hallazgos = a11y.get(fila.id) ?? { n: 0, mensajes: [] };
        fila.estatico = estatico.conteos;
        fila.mensajes = estatico.mensajes;
        fila.favicon = estatico.favicon.estado;
        fila.faviconDetalle = estatico.favicon.detalle;
        fila.readme = estatico.readme.estado;
        fila.readmeDetalle = estatico.readme.detalle;
        fila.ingles = estatico.ingles;
        fila.a11y = hallazgos.n;
        fila.a11yMensajes = hallazgos.mensajes.slice(0, 12);
        fila.consola = humo.get(fila.id) ?? null;
    }

    const commit = execFileSync("git", ["log", "-1", "--format=%h %cs", "HEAD"], {
        cwd: RAIZ,
        encoding: "utf8",
    }).trim();
    const hoy = new Date().toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });

    const resumen = {
        filas: filas.length,
        catalogo: filas.filter((f) => f.tipo === "catalogo").length,
        subcatalogo: filas.filter((f) => f.tipo === "subcatalogo").length,
        paginas: filas.filter((f) => f.pagina).length,
        conA11y: filas.filter((f) => f.a11y > 0).length,
        conConsola: filas.filter((f) => f.consola).length,
        conEstaticos: filas.filter((f) => {
            const c = f.estatico;
            return c && c.html + c.css + c.js + c.limpieza > 0;
        }).length,
        sinFavicon: filas.filter((f) => f.pagina && f.favicon === "no").length,
        sinReadme: filas.filter((f) => f.readme === "no").length,
        enIngles: filas.filter((f) => f.ingles && f.ingles.clase === "si").length,
        peso: filas.reduce((suma, f) => suma + f.kb, 0),
    };

    const datos = JSON.stringify({ resumen, filas }).replace(/</g, "\\u003c");

    const html = `<!doctype html>
<html lang="es">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Auditoría de las webs — ${hoy}</title>
        <style>
            :root {
                --papel: #f7f6f2;
                --superficie: #ffffff;
                --tinta: #1d1c19;
                --tinta-suave: #5c5850;
                --linea: #e3e0d8;
                --verde: #17683f;
                --verde-fondo: #e6f2ea;
                --ambar: #7a4d05;
                --ambar-fondo: #fbf0d9;
                --rojo: #8c2b1c;
                --rojo-fondo: #fbe8e3;
                --acento: #1d4ed8;
                --radio: 0.75rem;
                --sombra: 0 1px 2px rgb(0 0 0 / 6%), 0 8px 24px rgb(0 0 0 / 4%);
                --fuente: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
                --mono: ui-monospace, "SFMono-Regular", Menlo, monospace;
            }

            * {
                box-sizing: border-box;
            }

            body {
                margin: 0;
                padding: 2.5rem 1.25rem 4rem;
                background: var(--papel);
                color: var(--tinta);
                font-family: var(--fuente);
                line-height: 1.5;
            }

            .lienzo {
                max-width: 78rem;
                margin: 0 auto;
            }

            header h1 {
                margin: 0 0 0.35rem;
                font-size: clamp(1.6rem, 4vw, 2.3rem);
                letter-spacing: -0.02em;
            }

            header p {
                margin: 0;
                color: var(--tinta-suave);
            }

            header code,
            .nota code {
                font-family: var(--mono);
                font-size: 0.85em;
                background: var(--superficie);
                border: 1px solid var(--linea);
                border-radius: 0.35rem;
                padding: 0.05rem 0.3rem;
            }

            .tarjetas {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
                gap: 0.75rem;
                margin: 1.75rem 0;
            }

            .tarjeta {
                background: var(--superficie);
                border: 1px solid var(--linea);
                border-radius: var(--radio);
                box-shadow: var(--sombra);
                padding: 0.9rem 1rem;
            }

            .tarjeta b {
                display: block;
                font-size: 1.7rem;
                line-height: 1.1;
                font-variant-numeric: tabular-nums;
            }

            .tarjeta span {
                color: var(--tinta-suave);
                font-size: 0.82rem;
            }

            .controles {
                display: flex;
                flex-wrap: wrap;
                gap: 0.6rem;
                align-items: center;
                margin-bottom: 0.9rem;
            }

            .controles input,
            .controles select {
                font: inherit;
                font-size: 0.9rem;
                padding: 0.45rem 0.6rem;
                border: 1px solid var(--linea);
                border-radius: 0.5rem;
                background: var(--superficie);
                color: inherit;
            }

            .controles input {
                flex: 1 1 16rem;
            }

            .controles output {
                color: var(--tinta-suave);
                font-size: 0.85rem;
                font-variant-numeric: tabular-nums;
            }

            table {
                width: 100%;
                border-collapse: collapse;
                background: var(--superficie);
                border: 1px solid var(--linea);
                border-radius: var(--radio);
                overflow: hidden;
                box-shadow: var(--sombra);
                font-size: 0.88rem;
            }

            thead th {
                position: sticky;
                top: 0;
                z-index: 1;
                background: #efece4;
                text-align: left;
                font-size: 0.74rem;
                letter-spacing: 0.06em;
                text-transform: uppercase;
                color: var(--tinta-suave);
                padding: 0.6rem 0.7rem;
                border-bottom: 1px solid var(--linea);
            }

            tbody td {
                padding: 0.6rem 0.7rem;
                border-bottom: 1px solid var(--linea);
                vertical-align: top;
            }

            tbody tr:hover {
                background: #fbfaf6;
            }

            tbody tr:last-child td {
                border-bottom: 0;
            }

            .web {
                display: block;
                font-weight: 600;
                color: var(--tinta);
                text-decoration-color: var(--linea);
                text-underline-offset: 0.15em;
            }

            .web:hover {
                color: var(--acento);
            }

            .ruta {
                display: block;
                font-family: var(--mono);
                font-size: 0.72rem;
                color: var(--tinta-suave);
            }

            .grupo {
                display: inline-block;
                font-size: 0.72rem;
                color: var(--tinta-suave);
                background: var(--papel);
                border: 1px solid var(--linea);
                border-radius: 999px;
                padding: 0.05rem 0.45rem;
            }

            .num {
                font-variant-numeric: tabular-nums;
                text-align: right;
                white-space: nowrap;
            }

            .marca {
                display: inline-block;
                border-radius: 999px;
                padding: 0.1rem 0.5rem;
                font-size: 0.78rem;
                font-weight: 600;
                white-space: nowrap;
            }

            .marca--bien {
                background: var(--verde-fondo);
                color: var(--verde);
            }

            .marca--mal {
                background: var(--rojo-fondo);
                color: var(--rojo);
            }

            .marca--aviso {
                background: var(--ambar-fondo);
                color: var(--ambar);
            }

            .marca--na {
                background: var(--papel);
                color: var(--tinta-suave);
                border: 1px solid var(--linea);
                font-weight: 500;
            }

            details summary {
                cursor: pointer;
                color: var(--tinta-suave);
                font-size: 0.8rem;
            }

            details ul {
                margin: 0.4rem 0 0;
                padding-left: 1.1rem;
            }

            details li {
                font-family: var(--mono);
                font-size: 0.74rem;
                color: var(--tinta-suave);
                margin-bottom: 0.15rem;
            }

            .nota {
                margin-top: 1.5rem;
                color: var(--tinta-suave);
                font-size: 0.85rem;
                max-width: 60rem;
            }

            .nota h2 {
                font-size: 1rem;
                color: var(--tinta);
                margin: 1.6rem 0 0.4rem;
            }

            .nota ul {
                padding-left: 1.1rem;
            }

            @media (max-width: 46rem) {
                .oculta-movil {
                    display: none;
                }

                body {
                    padding: 1.5rem 0.75rem 3rem;
                }
            }
        </style>
    </head>
    <body>
        <div class="lienzo">
            <header>
                <h1>Auditoría de las webs</h1>
                <p>
                    ${resumen.filas} entradas y ${resumen.paginas} páginas: ${resumen.catalogo} webs del
                    catálogo y ${resumen.subcatalogo} de los subcatálogos. Datos del ${hoy}, sobre el
                    commit <code>${commit}</code>
                </p>
            </header>

            <section class="tarjetas" aria-label="Resumen">
                <div class="tarjeta"><b id="t-total">0</b><span>páginas revisadas</span></div>
                <div class="tarjeta"><b id="t-estaticos">0</b><span>con hallazgos de HTML, CSS o JS</span></div>
                <div class="tarjeta"><b id="t-favicon">0</b><span>sin favicon local</span></div>
                <div class="tarjeta"><b id="t-readme">0</b><span>sin README válido</span></div>
                <div class="tarjeta"><b id="t-a11y">0</b><span>con hallazgos de accesibilidad</span></div>
                <div class="tarjeta"><b id="t-consola">0</b><span>con errores en consola</span></div>
                <div class="tarjeta"><b id="t-peso">0</b><span>GB de ficheros</span></div>
            </section>

            <div class="controles">
                <input id="buscar" type="search" placeholder="Buscar por nombre, ruta o título" />
                <select id="grupo">
                    <option value="">Todos los grupos</option>
                    <option value="catalogo">Solo el catálogo</option>
                </select>
                <select id="estado">
                    <option value="">Todo el estado</option>
                    <option value="mal">Con algún hallazgo</option>
                    <option value="bien">Sin hallazgos</option>
                </select>
                <output id="cuenta"></output>
            </div>

            <table>
                <thead>
                    <tr>
                        <th scope="col">Web</th>
                        <th scope="col" class="oculta-movil">Grupo</th>
                        <th scope="col" class="num">Páginas</th>
                        <th scope="col" class="num oculta-movil">Peso</th>
                        <th scope="col" class="num">HTML</th>
                        <th scope="col" class="num">CSS</th>
                        <th scope="col" class="num">JS</th>
                        <th scope="col" class="num">Limpieza</th>
                        <th scope="col">Favicon</th>
                        <th scope="col">README</th>
                        <th scope="col">Inglés</th>
                        <th scope="col">Accesibilidad</th>
                        <th scope="col">Consola</th>
                    </tr>
                </thead>
                <tbody id="filas"></tbody>
            </table>

            <div class="nota">
                <h2>Cómo se ha medido</h2>
                <ul>
                    <li>
                        <strong>HTML</strong>: por página, las reglas de <code>audit:rules</code>
                        (lang, charset, viewport, title, alt, labels y elementos interactivos) y
                        además doctype, <code>main</code>, un solo <code>h1</code>, IDs únicos y
                        enlaces locales que resuelven.
                    </li>
                    <li>
                        <strong>CSS</strong>: <code>!important</code>, colores hex fuera de
                        <code>:root</code>, <code>max-width</code> en media queries, <code>0</code>
                        sin unidad en <code>calc()</code> y medidas en <code>px</code>.
                    </li>
                    <li>
                        <strong>JS</strong>: <code>innerHTML</code>/<code>outerHTML</code>,
                        <code>var</code>, <code>==</code>/<code>!=</code>, <code>.then()</code>,
                        <code>require()</code> y <code>console</code>.
                    </li>
                    <li>
                        <strong>Limpieza</strong>: comentarios en el código propio, estilos inline
                        y scripts inline.
                    </li>
                    <li>
                        <strong>Favicon</strong>: el HTML principal enlaza un icono local y el
                        fichero existe.
                    </li>
                    <li>
                        <strong>README</strong>: existe en la carpeta de la entrada o en su web raíz,
                        y sus enlaces locales resuelven.
                    </li>
                    <li>
                        <strong>Inglés</strong> (informativo): porcentaje de identificadores de
                        HTML, CSS y JS que usan palabras españolas. Mide el código, no los textos
                        visibles.
                    </li>
                    <li>
                        <strong>Accesibilidad</strong>: Chrome headless sobre cada página, con sus
                        scripts. Cuenta un hallazgo si no hay un solo <code>h1</code>, si una imagen no
                        tiene <code>alt</code>, si un control no tiene nombre accesible o si el texto no
                        llega a 4.5:1 de contraste (3:1 en texto grande).
                    </li>
                    <li>
                        <strong>Consola</strong>: Chrome headless con los scripts reales. Falla si hay
                        errores de consola, excepciones, promesas rechazadas o una petición local con 404.
                    </li>
                    <li>
                        <strong>KB</strong>: peso de los ficheros de la web, sin dependencias de
                        terceros ni artefactos.
                    </li>
                </ul>
                <p>
                    Las ${resumen.catalogo} webs del catálogo pasan los checks del repositorio
                    (<code>audit:rules</code>, <code>capturas:check</code>,
                    <code>maquetacion:check</code>, <code>npm test</code>, <code>lint</code> y
                    <code>format:check</code>). Las ${resumen.subcatalogo} entradas de los
                    subcatálogos se revisan aquí con los mismos criterios estáticos, además de
                    accesibilidad y consola. La columna de inglés es una estimación y no computa
                    como deuda técnica. El informe se regenera con
                    <code>npm run auditoria:informe -- &lt;carpeta&gt;</code>.
                </p>
            </div>
        </div>

        <script>
            const { resumen, filas } = ${datos};

            document.getElementById("t-total").textContent = resumen.paginas;
            document.getElementById("t-estaticos").textContent = resumen.conEstaticos;
            document.getElementById("t-favicon").textContent = resumen.sinFavicon;
            document.getElementById("t-readme").textContent = resumen.sinReadme;
            document.getElementById("t-a11y").textContent = resumen.conA11y;
            document.getElementById("t-consola").textContent = resumen.conConsola;
            document.getElementById("t-peso").textContent = (resumen.peso / 1048576).toFixed(2);

            const grupos = [...new Set(filas.map((f) => f.grupo))].sort();
            for (const grupo of grupos) {
                if (grupo === "Catálogo") continue;
                const opcion = document.createElement("option");
                opcion.value = grupo;
                opcion.textContent = grupo;
                document.getElementById("grupo").append(opcion);
            }

            const cuerpo = document.getElementById("filas");
            const buscar = document.getElementById("buscar");
            const porGrupo = document.getElementById("grupo");
            const porEstado = document.getElementById("estado");
            const cuenta = document.getElementById("cuenta");
            const simbolos = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
            const escapar = (texto) => String(texto).replace(/[&<>"]/g, (c) => simbolos[c]);
            const marca = (estado, texto) =>
                '<span class="marca marca--' + estado + '">' + texto + "</span>";
            const numero = (n) => marca(n === 0 ? "bien" : "mal", n);
            const conTitulo = (estado, texto, titulo) =>
                '<span class="marca marca--' +
                estado +
                '" title="' +
                escapar(titulo || "") +
                '">' +
                texto +
                "</span>";
            const siNo = (estado, bueno, malo, titulo) =>
                estado === "na"
                    ? marca("na", "—")
                    : estado === "si"
                      ? conTitulo("bien", bueno, titulo)
                      : conTitulo("mal", malo, titulo);

            function pintar(fila) {
                const tr = document.createElement("tr");
                const grupo = fila.tipo === "catalogo" ? "Catálogo" : fila.grupo;
                const subgrupo = fila.subgrupo && fila.subgrupo !== fila.grupo ? " · " + fila.subgrupo : "";
                const c = fila.estatico || { html: 0, css: 0, js: 0, limpieza: 0 };
                const accesibilidad = !fila.pagina
                    ? marca("na", "sin página")
                    : fila.a11y === 0
                      ? marca("bien", "0")
                      : marca("mal", fila.a11y);
                const consola = !fila.pagina
                    ? marca("na", "sin página")
                    : fila.consola
                      ? conTitulo("mal", "error", fila.consola)
                      : marca("bien", "0");
                const ingles =
                    !fila.ingles || fila.ingles.clase === "na"
                        ? marca("na", "—")
                        : fila.ingles.clase === "si"
                          ? conTitulo("bien", "sí", "Sin identificadores en español")
                          : marca(
                                fila.ingles.clase === "parcial" ? "aviso" : "mal",
                                fila.ingles.porcentaje + " %"
                            );
                const lineas = [...(fila.mensajes || [])];
                if (fila.a11yMensajes.length)
                    lineas.push(...fila.a11yMensajes.map((m) => "a11y: " + m));
                const detalles = lineas.length
                    ? "<details><summary>" +
                      lineas.length +
                      (lineas.length === 1 ? " detalle" : " detalles") +
                      "</summary><ul>" +
                      lineas.map((m) => "<li>" + escapar(m) + "</li>").join("") +
                      "</ul></details>"
                    : "";
                tr.innerHTML =
                    "<td>" +
                    '<a class="web" href="https://github.com/jeironpro/webs/tree/main/' +
                    escapar(fila.id) +
                    '">' +
                    escapar(fila.titulo) +
                    "</a>" +
                    '<span class="ruta">' +
                    escapar(fila.id) +
                    "</span>" +
                    detalles +
                    "</td>" +
                    '<td class="oculta-movil"><span class="grupo">' +
                    escapar(grupo) +
                    escapar(subgrupo) +
                    "</span></td>" +
                    '<td class="num">' +
                    fila.paginas +
                    "</td>" +
                    '<td class="num oculta-movil">' +
                    (fila.kb >= 1024 ? (fila.kb / 1024).toFixed(1) + " MB" : fila.kb + " KB") +
                    "</td>" +
                    '<td class="num">' +
                    numero(c.html) +
                    "</td>" +
                    '<td class="num">' +
                    numero(c.css) +
                    "</td>" +
                    '<td class="num">' +
                    numero(c.js) +
                    "</td>" +
                    '<td class="num">' +
                    numero(c.limpieza) +
                    "</td>" +
                    "<td>" +
                    siNo(fila.favicon, "sí", "no", fila.faviconDetalle) +
                    "</td>" +
                    "<td>" +
                    siNo(fila.readme, "sí", "no", fila.readmeDetalle) +
                    "</td>" +
                    "<td>" +
                    ingles +
                    "</td>" +
                    "<td>" +
                    accesibilidad +
                    "</td>" +
                    "<td>" +
                    consola +
                    "</td>";
                return tr;
            }

            function filtrar() {
                const texto = buscar.value.trim().toLowerCase();
                const grupo = porGrupo.value;
                const estado = porEstado.value;
                const visibles = filas.filter((fila) => {
                    const c = fila.estatico || {};
                    const conFallos =
                        fila.a11y > 0 ||
                        Boolean(fila.consola) ||
                        (c.html || 0) + (c.css || 0) + (c.js || 0) + (c.limpieza || 0) > 0 ||
                        fila.favicon === "no" ||
                        fila.readme === "no";
                    if (estado === "mal" && !conFallos) return false;
                    if (estado === "bien" && conFallos) return false;
                    if (grupo === "catalogo" && fila.tipo !== "catalogo") return false;
                    if (grupo && grupo !== "catalogo" && fila.grupo !== grupo) return false;
                    if (!texto) return true;
                    return (fila.id + " " + fila.titulo + " " + fila.descripcion)
                        .toLowerCase()
                        .includes(texto);
                });
                cuerpo.replaceChildren(...visibles.map(pintar));
                cuenta.textContent = visibles.length + " de " + filas.length;
            }

            buscar.addEventListener("input", filtrar);
            porGrupo.addEventListener("change", filtrar);
            porEstado.addEventListener("change", filtrar);
            filtrar();
        </script>
    </body>
</html>
`;

    mkdirSync(destino, { recursive: true });
    writeFileSync(join(destino, "index.html"), html);
    process.stdout.write(
        `Informe escrito en ${join(destino, "index.html")} (${filas.length} entradas)\n`
    );
    return resumen;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const destino = process.argv[2];
    if (!destino) {
        process.stderr.write("Uso: node scripts/auditoria-informe.mjs <carpeta>\n");
        process.exit(1);
    }
    generar(destino).catch((error) => {
        process.stderr.write(`${error.stack ?? error}\n`);
        process.exit(1);
    });
}

export { generar };
