#!/usr/bin/env node
/**
 * Genera el informe HTML de auditoría de las webs del monorepo.
 *
 * Uso:
 *   npm run auditoria:informe
 *   npm run auditoria:informe -- --check
 *
 * Sin argumentos escribe `audit.html` en la raíz del repositorio. Con `--check`
 * no escribe nada: genera la página y falla si no coincide con la que hay
 * versionada, para que CI avise cuando la web cambia y la página no. Reutiliza el diseño del
 * catálogo (css/tokens.css, css/styles.css y css/audit.css) y los filtros de
 * js/audit.js, así que la página se sirve junto al catálogo.
 *
 * Las entradas salen de `entradas()` en `scripts/lib/data.mjs`, la misma lista
 * que usan los checks del repositorio. Los checks de accesibilidad y de consola
 * se piden a los scripts del repositorio (Chrome headless) para que el informe
 * use los mismos criterios que CI.
 */
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { analizarEntrada } from "./lib/auditoria.mjs";
import { entradas, leerProjects } from "./lib/data.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const EXCLUIR = /(^|\/)(node_modules|vendor|dist|site|\.git|\.rea|coverage|build|\.next)(\/|$)/;

/** Temporal de `--check`: va dentro del repositorio para que Prettier use el mismo `.editorconfig`. */
const TEMPORAL = "audit-check.tmp.html";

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

const esc = (valor) =>
    String(valor)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

const marca = (n) => `<span class="marca marca--${n === 0 ? "bien" : "mal"}">${n}</span>`;
const marcaNo = '<span class="marca marca--na">—</span>';

const celdaSiNo = (estado, detalle) => {
    if (estado === "na") return marcaNo;
    const clase = estado === "si" ? "bien" : "mal";
    const texto = estado === "si" ? "sí" : "no";
    return `<span class="marca marca--${clase}" title="${esc(detalle)}">${texto}</span>`;
};

/** Una fila de la tabla de auditoría, ya en HTML. */
function filaHtml(fila) {
    const c = fila.estatico;
    const estaticos = c.html + c.css + c.js + c.limpieza;
    const mal =
        fila.a11y > 0 ||
        Boolean(fila.consola) ||
        estaticos > 0 ||
        fila.favicon === "no" ||
        fila.readme === "no";
    const grupo = fila.tipo === "catalogo" ? "Catálogo" : fila.grupo;
    const subgrupo = fila.subgrupo && fila.subgrupo !== fila.grupo ? ` · ${fila.subgrupo}` : "";

    const detalles = [...(fila.mensajes ?? [])];
    if (fila.a11yMensajes.length) {
        for (const mensaje of fila.a11yMensajes) detalles.push(`a11y: ${mensaje}`);
    }
    const bloqueDetalles = detalles.length
        ? '<details class="audit__detalles"><summary>' +
          `${detalles.length} ${detalles.length === 1 ? "detalle" : "detalles"}</summary><ul>` +
          detalles.map((mensaje) => `<li>${esc(mensaje)}</li>`).join("") +
          "</ul></details>"
        : "";

    const sinPagina = !fila.pagina;
    const accesibilidad = sinPagina ? marcaNo : marca(fila.a11y);
    const consola = sinPagina
        ? marcaNo
        : fila.consola
          ? `<span class="marca marca--mal" title="${esc(fila.consola)}">error</span>`
          : marca(0);
    // El inglés es una estimación del código, no una regla: se muestra en gris.
    const ingles =
        !fila.ingles || fila.ingles.clase === "na"
            ? marcaNo
            : `<span class="marca marca--na" title="Identificadores con palabras en español (estimación)">${fila.ingles.porcentaje} %</span>`;

    const numero = (n) => `<td class="audit__num">${marca(n)}</td>`;

    const nombre = fila.pagina
        ? `<a class="audit__web" href="./${esc(fila.id)}/">${esc(fila.titulo)}</a>`
        : `<span class="audit__web">${esc(fila.titulo)}</span>`;

    return `<tr data-grupo="${esc(grupo)}" data-estado="${mal ? "mal" : "bien"}">
    <td>
        ${nombre}
        <span class="audit__ruta">${esc(fila.id)}</span>
        ${bloqueDetalles}
    </td>
    <td class="oculta-movil"><span class="audit__grupo">${esc(grupo + subgrupo)}</span></td>
    <td class="audit__num">${fila.paginas}</td>
    ${numero(c.html)}
    <td class="audit__num oculta-movil">${marca(c.css)}</td>
    <td class="audit__num oculta-movil">${marca(c.js)}</td>
    <td class="audit__num oculta-movil">${marca(c.limpieza)}</td>
    <td>${sinPagina ? marcaNo : celdaSiNo(fila.favicon, fila.faviconDetalle)}</td>
    <td>${celdaSiNo(fila.readme, fila.readmeDetalle)}</td>
    <td class="oculta-movil">${ingles}</td>
    <td>${accesibilidad}</td>
    <td>${consola}</td>
</tr>`;
}

async function generar(opciones = {}) {
    const destino = opciones.destino ?? join(RAIZ, "audit.html");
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

    // Una pasada con varias páginas a la vez puede fallar por carga del
    // navegador. Las entradas que salen mal se revisan otra vez, una a una.
    const sospechosas = filas.filter((fila) => fila.a11y > 0 || fila.consola).map((f) => f.id);
    if (sospechosas.length > 0) {
        process.stderr.write(`Repitiendo ${sospechosas.length} entradas con avisos...\n`);
        const [a11yRepetida, humoRepetido] = await Promise.all([
            ejecutarCheck("check-accesibilidad.mjs", sospechosas),
            ejecutarCheck("check-humo-navegador.mjs", sospechosas),
        ]);
        const a11yMapa = parsearA11y(a11yRepetida);
        const humoMapa = parsearHumo(humoRepetido);
        for (const fila of filas) {
            if (!sospechosas.includes(fila.id)) continue;
            const hallazgos = a11yMapa.get(fila.id) ?? { n: 0, mensajes: [] };
            fila.a11y = hallazgos.n;
            fila.a11yMensajes = hallazgos.mensajes.slice(0, 12);
            fila.consola = humoMapa.get(fila.id) ?? null;
        }
    }

    const commit =
        opciones.commit ??
        execFileSync("git", ["log", "-1", "--format=%h %cs", "HEAD"], {
            cwd: RAIZ,
            encoding: "utf8",
        })
            .trim()
            .split(" ")[0];
    const hoy =
        opciones.hoy ??
        new Date().toLocaleDateString("es-ES", {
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

    const salida = destino;
    const cuerpoFilas = filas.map((fila) => filaHtml(fila)).join("\n");

    const html = `<!doctype html>
<html lang="es">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Auditoría de las webs · webs</title>
        <meta
            name="description"
            content="Estado de las ${filas.length} entradas del monorepo: accesibilidad, consola y reglas de HTML, CSS y JS, medidas con los mismos checks que CI."
        />
        <meta name="color-scheme" content="light" />
        <link rel="icon" href="./favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;600&family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
            rel="stylesheet"
        />
        <link rel="stylesheet" href="./css/tokens.css" />
        <link rel="stylesheet" href="./css/styles.css" />
        <link rel="stylesheet" href="./css/audit.css" />
    </head>
    <body>
        <a class="salto" href="#auditoria">Saltar a la auditoría</a>

        <header class="masthead">
            <a class="masthead__marca" href="./index.html" aria-label="Inicio: catálogo de webs">
                <span class="ms" aria-hidden="true">apps</span>
                <span class="masthead__nombre">webs</span>
            </a>
            <a class="btn btn--secundario btn--compacto" href="./index.html">
                <span class="ms" aria-hidden="true">grid_view</span>
                Catálogo
            </a>
        </header>

        <main id="principal">
            <section class="hero" aria-labelledby="hero-titulo">
                <p class="hero__meta">
                    jeironpro · auditoría · commit ${esc(commit)} · ${hoy}
                </p>
                <div class="hero__cuadricula">
                    <h1 id="hero-titulo" class="hero__titulo">${filas.length} entradas, una revisión.</h1>
                    <p class="hero__lede">
                        Accesibilidad, consola y reglas de HTML, CSS y JS de todo el monorepo,
                        medidas con los mismos checks que CI. Los datos salen de
                        <code>npm run auditoria:informe</code>.
                    </p>
                </div>
                <ul class="hero__stats" aria-label="Resumen de la auditoría">
                    <li>
                        <strong>${resumen.paginas}</strong><span>páginas revisadas</span>
                    </li>
                    <li>
                        <strong>${resumen.conA11y}</strong><span>con accesibilidad</span>
                    </li>
                    <li>
                        <strong>${resumen.conConsola}</strong><span>con consola</span>
                    </li>
                    <li>
                        <strong>${resumen.conEstaticos}</strong><span>con estáticos</span>
                    </li>
                </ul>
            </section>

            <section id="auditoria" class="catalogo" aria-labelledby="auditoria-titulo">
                <h2 class="sr-only" id="auditoria-titulo">Resultados de la auditoría</h2>
                <div class="barra-filtros" role="search">
                    <div class="cercador">
                        <label class="sr-only" for="cerca">Buscar por nombre o ruta</label>
                        <span class="ms cercador__icona" aria-hidden="true">search</span>
                        <input
                            id="cerca"
                            type="search"
                            placeholder="Buscar entradas…"
                            autocomplete="off"
                        />
                    </div>
                    <div class="controles">
                        <label class="sr-only" for="grupo">Filtrar por grupo</label>
                        <select id="grupo" class="ordenador__select">
                            <option value="">Todos los grupos</option>
                            <option value="catalogo">Solo el catálogo</option>
                        </select>
                        <label class="sr-only" for="estado">Filtrar por estado</label>
                        <select id="estado" class="ordenador__select">
                            <option value="">Todo el estado</option>
                            <option value="mal">Con algún hallazgo</option>
                            <option value="bien">Sin hallazgos</option>
                        </select>
                        <p class="comptador" id="contador" aria-live="polite"></p>
                    </div>
                </div>

                <div
                    class="audit-marco"
                    role="region"
                    aria-label="Tabla de la auditoría"
                    tabindex="0"
                >
                    <table class="audit">
                        <thead>
                            <tr>
                                <th scope="col">Web</th>
                                <th scope="col" class="oculta-movil">Grupo</th>
                                <th scope="col" class="audit__num">Páginas</th>
                                <th scope="col" class="audit__num">HTML</th>
                                <th scope="col" class="audit__num oculta-movil">CSS</th>
                                <th scope="col" class="audit__num oculta-movil">JS</th>
                                <th scope="col" class="audit__num oculta-movil">Limpieza</th>
                                <th scope="col">Favicon</th>
                                <th scope="col">README</th>
                                <th scope="col" class="oculta-movil">Inglés</th>
                                <th scope="col">Accesibilidad</th>
                                <th scope="col">Consola</th>
                            </tr>
                        </thead>
                        <tbody id="filas">
${cuerpoFilas}
                        </tbody>
                    </table>
                </div>

                <div class="vacio" id="vacio" hidden>
                    <p class="vacio__text" id="vacio-mensaje"></p>
                    <button class="btn btn--secundario" type="button" id="vacio-reset">
                        Limpiar filtros
                    </button>
                </div>
            </section>
        </main>

        <footer class="pie">
            <p class="pie__linea">
                <span>webs · auditoría de jeironpro</span>
                <span class="pie__medio">Datos del ${hoy}, commit ${esc(commit)}</span>
                <a href="https://github.com/jeironpro/webs" rel="noreferrer" target="_blank"
                    >github.com/jeironpro/webs</a
                >
            </p>
        </footer>

        <script type="module" src="./js/audit.js"></script>
    </body>
</html>
`;

    writeFileSync(salida, html, "utf8");

    const prettier = join(RAIZ, "node_modules", "prettier", "bin", "prettier.cjs");
    if (existsSync(prettier)) {
        spawnSync(process.execPath, [prettier, "--write", salida], {
            cwd: RAIZ,
            stdio: "ignore",
        });
    }

    process.stdout.write(`Informe escrito en ${salida} (${filas.length} entradas)\n`);
    const sinReadme = filas.filter((fila) => fila.readme === "no").map((fila) => fila.id);
    return { resumen, salidaA11y, salidaHumo, sinReadme };
}

/** Falla si alguna entrada no tiene README.md. */
function avisarSinReadme(sinReadme) {
    if (!sinReadme.length) return;
    process.stderr.write(
        `Faltan README.md en ${sinReadme.length} web(s): ${sinReadme.join(", ")}.\n` +
            "Cada web necesita su README.md en la raíz de su carpeta.\n"
    );
    process.exitCode = 1;
}

/**
 * En `--check` el commit y la fecha salen de la página versionada, porque son
 * lo único que cambia sin que cambien las webs. Así la comparación es exacta.
 */
function leerEncabezado(texto) {
    const m = /jeironpro · auditoría · commit ([0-9a-f]+) · ([^<]+)</.exec(texto);
    if (!m) return null;
    return { commit: m[1], hoy: m[2].trim() };
}

/**
 * El temporal vive dentro del repositorio, así que un corte lo deja suelto.
 * Estos apoyos lo borran al salir por error, excepción o señal.
 */
function limpiarAlSalir(temporal) {
    const senales = ["SIGINT", "SIGTERM", "SIGHUP"];
    const borrar = () => rmSync(temporal, { force: true });
    const alSalir = () => borrar();
    const alRecibir = (senal) => {
        borrar();
        dejarDeVigilar(alSalir, senales, alRecibir);
        // Repite la señal para que el proceso termine como siempre.
        process.kill(process.pid, senal);
    };
    process.on("exit", alSalir);
    for (const senal of senales) process.on(senal, alRecibir);
    return () => dejarDeVigilar(alSalir, senales, alRecibir);
}

function dejarDeVigilar(alSalir, senales, alRecibir) {
    process.removeListener("exit", alSalir);
    for (const senal of senales) process.removeListener(senal, alRecibir);
}

/** Avisa y borra un temporal que dejó una ejecución cortada. */
function retirarTemporal(temporal) {
    if (!existsSync(temporal)) return;
    let versionado = false;
    try {
        execFileSync("git", ["ls-files", "--error-unmatch", TEMPORAL], {
            cwd: RAIZ,
            stdio: "ignore",
        });
        versionado = true;
    } catch {
        versionado = false;
    }
    rmSync(temporal, { force: true });
    if (versionado) {
        process.stderr.write(
            `Aviso: ${TEMPORAL} está versionado y no debe estarlo; quítalo con git rm --cached ${TEMPORAL}.\n`
        );
        process.exitCode = 1;
        return;
    }
    process.stderr.write(
        `Aviso: había un ${TEMPORAL} suelto, de una ejecución anterior cortada. Se ha borrado.\n`
    );
}

async function comprobar() {
    const versionada = join(RAIZ, "audit.html");
    const temporal = join(RAIZ, TEMPORAL);

    // Un temporal suelto no puede pasar desapercibido: se avisa, se borra y,
    // si está versionado, la comprobación falla.
    retirarTemporal(temporal);
    if (process.exitCode === 1) return;

    if (!existsSync(versionada)) {
        process.stderr.write("audit.html no existe: ejecuta npm run auditoria:informe\n");
        process.exitCode = 1;
        return;
    }
    const esperado = leerEncabezado(readFileSync(versionada, "utf8"));
    if (!esperado) {
        process.stderr.write("No se pudo leer el commit de audit.html\n");
        process.exitCode = 1;
        return;
    }

    const dejarDeVigilar = limpiarAlSalir(temporal);
    try {
        const resultado = await generar({
            destino: temporal,
            commit: esperado.commit,
            hoy: esperado.hoy,
        });
        avisarSinReadme(resultado.sinReadme);
        const generada = readFileSync(temporal, "utf8");
        const actual = readFileSync(versionada, "utf8");
        if (generada === actual) {
            process.stdout.write("audit.html está al día.\n");
            return;
        }
        const lineasGeneradas = generada.split("\n");
        const lineasActuales = actual.split("\n");
        const total = Math.max(lineasGeneradas.length, lineasActuales.length);
        let primera = -1;
        for (let i = 0; i < total; i += 1) {
            if (lineasGeneradas[i] !== lineasActuales[i]) {
                primera = i;
                break;
            }
        }
        process.stderr.write(
            `audit.html no coincide con el informe generado (primera diferencia en la línea ${primera + 1}).\n` +
                `  generado: ${(lineasGeneradas[primera] ?? "").trim()}\n` +
                `  versionado: ${(lineasActuales[primera] ?? "").trim()}\n` +
                "Ejecuta npm run auditoria:informe y commitea audit.html.\n"
        );
        const avisos = `${resultado.salidaA11y}\n${resultado.salidaHumo}`
            .split("\n")
            .filter((linea) => /^\s+[x!] /.test(linea));
        if (avisos.length > 0) {
            process.stderr.write(`Avisos de los checks en esta ejecución:\n${avisos.join("\n")}\n`);
        }
        process.exitCode = 1;
    } finally {
        rmSync(temporal, { force: true });
        dejarDeVigilar();
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const tarea = process.argv.includes("--check")
        ? comprobar()
        : generar().then((resultado) => avisarSinReadme(resultado.sinReadme));
    tarea.catch((error) => {
        process.stderr.write(`${error.stack ?? error}\n`);
        process.exit(1);
    });
}

export { generar };
