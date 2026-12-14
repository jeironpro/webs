import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { dirname, join, relative } from "node:path";
import { parse } from "yaml";

const ARCHIVO_YM = join(join(dirname(fileURLToPath(import.meta.url)), ".."), "..", "projects.yml");
const SALIDA_JSON = join(
    join(dirname(fileURLToPath(import.meta.url)), ".."),
    "..",
    "assets",
    "projects.json"
);

const RAICES_PERMITIDAS = [
    "html",
    "css",
    "javascript",
    "typescript",
    "react",
    "vite",
    "yarn",
    "tailwind",
    "gsap",
    "three",
    "svg",
    "python",
    "sphinx",
    "myst",
];
const CATEGORIAS_PERMITIDAS = [
    "utilidades",
    "generadores",
    "educacion",
    "entretenimiento",
    "productividad",
    "referencia",
    "curricular",
];
const ESTADOS_PERMITIDOS = ["live", "pendiente", "externo"];
const ID_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MOTIVO_RELLENO = /\b(todo|tbd|pendiente|relleno|placeholder|sin motivo|ninguno|n\/a|xxx)\b/i;

const RAIZ_CATALOGO = dirname(ARCHIVO_YM);
const EXCLUIR_ENTRADA =
    /(^|\/)(node_modules|vendor|dist|site|\.git|\.rea|coverage|build|\.next)(\/|$)/;

/**
 * Carpetas con `index.html` dentro de un sub-catálogo. No baja dentro de una
 * carpeta que ya es una entrada.
 */
function entradasDeSubcatalogo(base) {
    const salida = [];
    const andar = (dir) => {
        if (dir !== base && existsSync(join(dir, "index.html"))) {
            salida.push(relative(RAIZ_CATALOGO, dir));
            return;
        }
        let contenido;
        try {
            contenido = readdirSync(dir, { withFileTypes: true });
        } catch {
            return;
        }
        for (const entrada of contenido) {
            if (!entrada.isDirectory()) continue;
            if (entrada.name.startsWith(".")) continue;
            if (EXCLUIR_ENTRADA.test(entrada.name + "/")) continue;
            andar(join(dir, entrada.name));
        }
    };
    andar(base);
    return salida;
}

/** Entradas del catálogo y de sus subcatálogos (las 127 del informe). */
export function entradas() {
    const proyectos = leerProjects();
    const catalogo = proyectos.map((proyecto) => proyecto.id);
    const subs = [];
    for (const proyecto of proyectos.filter((p) => p.subcatalogo)) {
        const base = join(RAIZ_CATALOGO, proyecto.id);
        if (proyecto.id === "web-apis") {
            // Las APIs no tienen index.html: son carpetas descargables.
            const catalog = join(base, "catalog");
            if (existsSync(catalog)) {
                readdirSync(catalog, { withFileTypes: true })
                    .filter((entrada) => entrada.isDirectory())
                    .forEach((entrada) => subs.push(`web-apis/catalog/${entrada.name}`));
            }
            continue;
        }
        subs.push(...entradasDeSubcatalogo(base));
    }
    return [...catalogo, ...subs.sort()];
}

export function leerProjects() {
    const doc = parse(readFileSync(ARCHIVO_YM, "utf8"));
    if (!doc || !Array.isArray(doc.webs)) {
        throw new Error("projects.yml debe tener una lista top-level `webs`");
    }
    return doc.webs;
}

/**
 * El motivo es la frase que justifica la entrada en el catálogo. Se exige una
 * frase legible para que no se rellene con una palabra suelta ni con la
 * descripción copiada.
 */
export function validarMotivo(web, push) {
    const motivo = web.motivo;
    if (typeof motivo !== "string" || motivo.trim().length === 0) {
        push("motivo", "obligatorio: una frase que justifique la web en el catalogo");
        return;
    }
    const texto = motivo.trim();
    if (texto !== motivo) {
        push("motivo", "sin espacios al principio ni al final");
    }
    if (texto.length < 20) {
        push("motivo", "debe ser una frase de al menos 20 caracteres");
    } else if (texto.length > 200) {
        push("motivo", "no debe superar 200 caracteres");
    }
    if (!/^[A-Z]/.test(texto)) {
        push("motivo", "debe empezar en mayuscula");
    }
    if (!/[.!?]$/.test(texto)) {
        push("motivo", "debe terminar en punto");
    }
    if (texto.split(/\s+/).length < 5) {
        push("motivo", "debe ser una frase de al menos 5 palabras");
    }
    if (!/^[\x20-\x7E]+$/.test(texto)) {
        push("motivo", "solo ASCII: sin acentos ni comillas tipograficas");
    }
    if (MOTIVO_RELLENO.test(texto)) {
        push("motivo", "no vale relleno: escribe el motivo real");
    }
    if (typeof web.descripcion === "string" && texto === web.descripcion.trim()) {
        push("motivo", "no puede ser la descripcion copiada");
    }
    if (typeof web.titulo === "string" && texto === web.titulo.trim()) {
        push("motivo", "no puede ser el titulo copiado");
    }
}

export function validarWeb(web, errores) {
    const { id } = web;
    const ref = id ? `[${id}]` : "[?]";
    const push = (campo, motivo) => errores.push(`${ref} ${campo}: ${motivo}`);

    if (typeof id !== "string" || !ID_REGEX.test(id)) {
        push("id", `el id "${id}" no es valido (solo minusculas, numeros y guiones)`);
    }
    if (typeof web.titulo !== "string" || web.titulo.trim().length === 0) {
        push("titulo", "obligatorio y no vacio");
    } else if (web.titulo.length > 60) {
        push("titulo", "no debe superar 60 caracteres");
    }
    if (typeof web.descripcion !== "string" || web.descripcion.trim().length < 10) {
        push("descripcion", "obligatoria y de al menos 10 caracteres");
    } else if (web.descripcion.length > 240) {
        push("descripcion", "no debe superar 240 caracteres");
    }
    validarMotivo(web, push);
    if (web.url !== `./${id}/`) {
        push("url", `debe ser el subpath relativo "./${id}/"`);
    }
    if (web.repo !== `https://github.com/jeironpro/webs/tree/main/${id}`) {
        push("repo", "debe apuntar a la ruta del monorepo en main");
    }
    const rutaCaptura = new URL(`../../${web.screenshot}`, import.meta.url);
    if (!existsSync(fileURLToPath(rutaCaptura))) {
        push("screenshot", `no existe la captura "${web.screenshot}"`);
    }
    if (!Array.isArray(web.stack) || web.stack.length === 0) {
        push("stack", "debe ser una lista no vacia");
    } else {
        web.stack.forEach((s) => {
            if (!RAICES_PERMITIDAS.includes(s)) {
                push("stack", `tecnologia "${s}" no permitida (${RAICES_PERMITIDAS.join(", ")})`);
            }
        });
    }
    if (!Array.isArray(web.categorias) || web.categorias.length === 0) {
        push("categorias", "debe ser una lista no vacia");
    } else {
        web.categorias.forEach((c) => {
            if (!CATEGORIAS_PERMITIDAS.includes(c)) {
                push(
                    "categorias",
                    `categoria "${c}" no permitida (${CATEGORIAS_PERMITIDAS.join(", ")})`
                );
            }
        });
    }
    if (!Array.isArray(web.tags) || web.tags.length === 0) {
        push("tags", "debe ser una lista no vacia");
    } else if (!web.tags.every((t) => typeof t === "string" && /^[a-z0-9 ]+$/.test(t))) {
        push("tags", "solo minusculas, numeros y espacios");
    }
    if (!ESTADOS_PERMITIDOS.includes(web.estado)) {
        push("estado", `debe ser uno de ${ESTADOS_PERMITIDOS.join(", ")}`);
    }
    if (web.subcatalogo !== undefined && typeof web.subcatalogo !== "boolean") {
        push("subcatalogo", "debe ser booleano si aparece");
    }
    if (typeof web.destacado !== "boolean") {
        push("destacado", "debe ser booleano");
    }
}

export function validarCarpetasLocales(webs, errores) {
    const raiz = dirname(ARCHIVO_YM);
    const locales = readdirSync(raiz, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .filter((n) => /^web-/.test(n));
    const enDataset = new Set(webs.map((w) => w.id));
    locales.forEach((n) => {
        if (!enDataset.has(n)) {
            errores.push(`[${n}] falta su entrada en projects.yml`);
        }
    });
    webs.forEach((w) => {
        if (!locales.includes(w.id)) {
            errores.push(`[${w.id}] no existe la carpeta local ${w.id}`);
        }
    });
}

export function validar(webs) {
    const errores = [];
    const vistos = new Set();
    webs.forEach((w) => {
        if (vistos.has(w.id)) {
            errores.push(`[${w.id}] id duplicado`);
        }
        vistos.add(w.id);
        validarWeb(w, errores);
    });
    validarCarpetasLocales(webs, errores);
    return errores;
}

/**
 * Fecha del último cambio del catálogo, para que la regeneración sea
 * determinista: si se usara la fecha del build, el JSON nunca coincidiría
 * con el commit y la comprobación de CI fallaría cualquier otro día.
 */
function fechaCatalogo() {
    try {
        const fecha = execFileSync("git", ["log", "-1", "--format=%cs", "--", "projects.yml"], {
            cwd: dirname(ARCHIVO_YM),
            stdio: ["ignore", "pipe", "ignore"],
        })
            .toString()
            .trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return fecha;
    } catch {
        /* sin git: se usa la fecha actual */
    }
    return new Date().toISOString().slice(0, 10);
}

export function construirJSON(webs) {
    const ordenadas = [...webs].sort((a, b) => a.titulo.localeCompare(b.titulo, "es"));
    return {
        proyecto: "webs",
        actualizado: fechaCatalogo(),
        total: ordenadas.length,
        webs: ordenadas,
    };
}

export function generar(output = SALIDA_JSON) {
    const webs = leerProjects();
    const errores = validar(webs);
    if (errores.length > 0) {
        return { errores };
    }
    writeFileSync(output, `${JSON.stringify(construirJSON(webs), null, 2)}\n`, "utf8");
    return { output: pathToFileURL(output).href };
}
