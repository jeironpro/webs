/**
 * Checks estáticos y de contenido por entrada para el informe de auditoría.
 * Reutiliza las reglas del repositorio (scripts/lib/rules.mjs) y añade favicon,
 * README, limpieza y el uso de identificadores en inglés.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { analizarCss, analizarHtml, analizarJs, enmascararCss, enmascararJs } from "./rules.mjs";

const SALTAR =
    /(^|\/)(node_modules|vendor|dist|site|_build|\.doctrees|_sources|_static|sphinx|\.rea|chrome-profile|coverage|build|\.next|\.venv|\.git)(\/|$)/;
const HERRAMIENTA = /(^|\/)(tools|scripts|tests|test)\//;
const EXT = new Set([".html", ".htm", ".css", ".js", ".mjs"]);

export const esCssGenerado = (texto) =>
    /tailwindcss/i.test(texto.slice(0, 300)) ||
    texto.includes("@layer properties{") ||
    texto.includes("--tw-") ||
    texto.split("\n").some((linea) => linea.length > 500);
export const esHtmlGenerado = (texto) => /writer-html5|sphinxsidebar/.test(texto);
const esJsGenerado = (texto) => texto.split("\n").some((linea) => linea.length > 500);

function listar(base) {
    const salida = [];
    const andar = (dir) => {
        let entradas;
        try {
            entradas = readdirSync(dir, { withFileTypes: true });
        } catch {
            return;
        }
        for (const entrada of entradas) {
            const ruta = join(dir, entrada.name);
            const rel = relative(base, ruta) + (entrada.isDirectory() ? "/" : "");
            if (SALTAR.test(rel)) continue;
            if (entrada.isDirectory()) andar(ruta);
            else if (EXT.has(extname(entrada.name).toLowerCase())) salida.push(ruta);
        }
    };
    andar(base);
    return salida;
}

const leer = (ruta) => {
    try {
        return readFileSync(ruta, "utf8");
    } catch {
        return "";
    }
};

/** Enlaces locales de un HTML que no resuelven. */
function enlacesRotos(archivo, texto) {
    const rotos = [];
    const marcado = texto
        .replace(/<pre\b[\s\S]*?<\/pre>/gi, " ")
        .replace(/<code\b[\s\S]*?<\/code>/gi, " ");
    const re = /(?:href|src)\s*=\s*["']([^"']+)["']/gi;
    let m;
    while ((m = re.exec(marcado))) {
        const valor = m[1].trim();
        if (!valor || /^(https?:|mailto:|data:|javascript:|tel:|\/\/|\/|#|\?)/i.test(valor))
            continue;
        if (/\{\{|\{%|\$\{/.test(valor)) continue;
        const limpio = valor.split(/[?#]/)[0];
        if (!limpio) continue;
        let destino = resolve(dirname(archivo), limpio);
        let existe = existsSync(destino);
        if (!existe) {
            try {
                destino = resolve(dirname(archivo), decodeURIComponent(limpio));
                existe = existsSync(destino);
            } catch {
                existe = false;
            }
        }
        if (!existe) rotos.push(valor);
    }
    return rotos;
}

/**
 * IDs repetidos dentro de un documento. Ignora lo que va dentro de `pre` y
 * `code`, que son ejemplos de código, y solo cuenta el atributo `id` real
 * (no `data-...-id`, que también termina en `id`).
 */
function idsDuplicados(texto) {
    const marcado = texto
        .replace(/<pre\b[\s\S]*?<\/pre>/gi, " ")
        .replace(/<code\b[\s\S]*?<\/code>/gi, " ");
    const vistos = new Set();
    const repetidos = new Set();
    for (const m of marcado.matchAll(/(?<![\w-])id\s*=\s*["']([^"']+)["']/gi)) {
        const id = m[1];
        if (vistos.has(id)) repetidos.add(id);
        vistos.add(id);
    }
    return [...repetidos];
}

/** Carácter tras el que un `/` abre una expresión regular, no una división. */
const ANTES_REGEX = /[(,=:[!&|?{};+\-*%<>~^]$/;

function comentariosJs(texto) {
    let cuenta = 0;
    let i = 0;
    let previo = "";
    while (i < texto.length) {
        const actual = texto[i];
        const siguiente = texto[i + 1];
        if (actual === '"' || actual === "'" || actual === "`") {
            i += 1;
            while (i < texto.length && texto[i] !== actual) {
                i += texto[i] === "\\" ? 2 : 1;
            }
            i += 1;
            previo = "a";
        } else if (actual === "/" && siguiente === "/") {
            cuenta += 1;
            const fin = texto.indexOf("\n", i);
            i = fin === -1 ? texto.length : fin;
        } else if (actual === "/" && siguiente === "*") {
            cuenta += 1;
            const fin = texto.indexOf("*/", i + 2);
            i = fin === -1 ? texto.length : fin + 2;
        } else if (actual === "/" && (previo === "" || ANTES_REGEX.test(previo))) {
            i += 1;
            let enClase = false;
            while (i < texto.length) {
                const caracter = texto[i];
                if (caracter === "\\") {
                    i += 2;
                    continue;
                }
                if (caracter === "[") enClase = true;
                else if (caracter === "]") enClase = false;
                else if (caracter === "/" && !enClase) {
                    i += 1;
                    break;
                } else if (caracter === "\n") break;
                i += 1;
            }
            previo = "a";
        } else {
            if (!/\s/.test(actual)) previo = actual;
            i += 1;
        }
    }
    return cuenta;
}

/** Palabras españolas frecuentes en identificadores de este monorepo. */
const PALABRAS_ES = new Set(
    `juego juegos jugador jugadores partida partidas ficha fichas casilla casillas tablero tableros
     palabra palabras letra letras numero numeros punto puntos caja cajas nivel niveles intento intentos
     tiempo tiempos movimiento movimientos dificultad puntuacion reiniciar comenzar empezar jugar ganar
     perder empate turno turnos ayuda pista pistas solucion soluciones comprobar cargar guardar borrar
     crear genera generar mostrar ocultar abrir cerrar elegir seleccionar actualizar obtener calcular
     sumar restar resultado resultados inicio principal boton botones controles selector seleccion nuevo
     nueva nuevos nuevas anterior siguiente ultimo ultima primera primero pantalla titulo subtitulo texto
     textos icono iconos imagen imagenes fondo borde ancho alto tamano fuente estilo lineas fila columna
     columnas celda celdas barra lista listas elemento elementos contenedor seccion secciones cabecera
     cuerpo lado derecha izquierda arriba abajo centro totales pregunta preguntas respuesta respuestas
     opcion opciones valor valores clave claves dato datos usuario usuarios sesion cuenta cuentas perfil
     ajustes configuracion estado estados cargando listo listos aviso avisos exito fallo fin final activo
     activa inactivo desactivado habilitado visible oculto abierta abierto cerrada cerrado segundo tercero
     ultimas mismo misma iguales diferentes distintos vacio vacia lleno llena unico unica sola solo
     oculta ocultas secreta secreto diaria diario facil medio dificil puntaje vidas racha`.split(
        /\s+/
    )
);

const partes = (identificador) =>
    identificador
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .split(/[\s_-]+/)
        .map((parte) => parte.toLowerCase())
        .filter(Boolean);

function identificadoresDe(archivo, texto) {
    const salida = [];
    if (/\.html?$/i.test(archivo)) {
        for (const m of texto.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)) salida.push(m[1]);
        for (const m of texto.matchAll(/\bclass\s*=\s*["']([^"']+)["']/gi))
            salida.push(...m[1].split(/\s+/));
    } else if (/\.css$/i.test(archivo)) {
        const limpio = enmascararCss(texto);
        for (const m of limpio.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) salida.push(m[1]);
    } else {
        const limpio = enmascararJs(texto);
        for (const m of limpio.matchAll(/\b(?:function|class|const|let|var)\s+([A-Za-z_$][\w$]*)/g))
            salida.push(m[1]);
        for (const m of limpio.matchAll(/\bfunction\b[^(]*\(([^)]*)\)/g)) {
            for (const parametro of m[1].split(",")) {
                const nombre = parametro.trim().split(/[\s=]/)[0];
                if (/^[A-Za-z_$][\w$]*$/.test(nombre)) salida.push(nombre);
            }
        }
    }
    return salida;
}

function analizarIdioma(archivos) {
    const total = new Set();
    const espanoles = new Set();
    for (const archivo of archivos) {
        const texto = leer(archivo);
        if (!texto) continue;
        if (/\.css$/i.test(archivo) && esCssGenerado(texto)) continue;
        if (/\.html?$/i.test(archivo) && esHtmlGenerado(texto)) continue;
        if (/\.m?js$/i.test(archivo) && esJsGenerado(texto)) continue;
        for (const identificador of identificadoresDe(archivo, texto)) {
            const normalizado = identificador.trim();
            if (!normalizado) continue;
            total.add(normalizado);
            if (partes(normalizado).some((parte) => PALABRAS_ES.has(parte)))
                espanoles.add(normalizado);
        }
    }
    if (total.size === 0) return { clase: "na", porcentaje: 0, muestra: [] };
    const porcentaje = Math.round((espanoles.size / total.size) * 100);
    const clase = porcentaje === 0 ? "si" : porcentaje <= 8 ? "parcial" : "no";
    return { clase, porcentaje, muestra: [...espanoles].slice(0, 5) };
}

/** Comprueba el favicon enlazado en la página raíz de la entrada. */
function analizarFavicon(htmls, base) {
    if (htmls.length === 0) return { estado: "na", detalle: "sin página" };
    const principal = join(base, "index.html");
    if (!existsSync(principal)) return { estado: "na", detalle: "sin página en la raíz" };
    const texto = leer(principal);
    if (esHtmlGenerado(texto)) return { estado: "na", detalle: "página generada" };
    let href = null;
    for (const m of texto.matchAll(/<link\b[^>]*>/gi)) {
        if (!/\brel\s*=\s*["']?(?:shortcut\s+)?icon\b/i.test(m[0])) continue;
        const valor = /\bhref\s*=\s*["']([^"']+)["']/i.exec(m[0])?.[1];
        if (!valor || /\{\{|\{%|\$\{/.test(valor)) continue;
        href = valor.trim();
    }
    if (!href) return { estado: "no", detalle: "sin <link rel=icon>" };
    if (/^(https?:|data:|\/\/)/i.test(href))
        return { estado: "no", detalle: `icono externo: ${href}` };
    const destino = resolve(dirname(principal), href.split(/[?#]/)[0]);
    if (!existsSync(destino)) return { estado: "no", detalle: `no existe ${href}` };
    return { estado: "si", detalle: href };
}

/** README de la entrada (o del web-* que la contiene) y sus enlaces locales. */
function analizarReadme(base) {
    let raiz = base;
    let archivo = join(raiz, "README.md");
    if (!existsSync(archivo)) {
        while (raiz !== dirname(raiz)) {
            const padre = dirname(raiz);
            if (padre === raiz || !/(^|[\\/])web-[^\\/]+([\\/]|$)/.test(padre)) break;
            raiz = padre;
            archivo = join(raiz, "README.md");
            if (existsSync(archivo)) break;
        }
    }
    if (!existsSync(archivo)) return { estado: "no", detalle: "sin README.md" };
    const relReadme = relative(base, archivo);
    const texto = leer(archivo);
    const rotos = [];
    for (const m of texto.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
        const valor = m[1].trim();
        if (/^(https?:|mailto:|\/\/|#)/i.test(valor)) continue;
        const limpio = valor.split("#")[0].split("?")[0];
        if (!limpio) continue;
        const destino = resolve(dirname(archivo), limpio);
        if (!existsSync(destino)) rotos.push(valor.replace(/^\.\//, "").replace(/\/$/, ""));
    }
    if (rotos.length) {
        return {
            estado: "no",
            detalle: `${rotos.length} enlace(s) roto(s): ${rotos.slice(0, 3).join(", ")}`,
        };
    }
    return {
        estado: "si",
        detalle: relReadme.startsWith("..") ? `README del web raíz (${relReadme})` : relReadme,
    };
}

/**
 * Analiza una entrada completa.
 * @returns {{conteos: object, mensajes: Array, favicon: object, readme: object, ingles: object, tieneHtml: boolean}}
 */
export function analizarEntrada(base) {
    const conteos = { html: 0, css: 0, js: 0, limpieza: 0 };
    const mensajes = [];
    const anotar = (categoria, texto) => {
        conteos[categoria] += 1;
        if (mensajes.length < 14) mensajes.push(texto);
    };

    let archivos = [];
    try {
        if (statSync(base).isDirectory()) archivos = listar(base);
    } catch {
        archivos = [];
    }

    const codigo = archivos.filter(
        (ruta) => !HERRAMIENTA.test(relative(base, ruta).replace(/\\/g, "/"))
    );
    const htmls = codigo.filter((f) => /\.html?$/i.test(f));
    const csss = codigo.filter((f) => /\.css$/i.test(f));
    const jss = codigo.filter((f) => /\.m?js$/i.test(f));

    for (const archivo of htmls) {
        const texto = leer(archivo);
        if (!texto || esHtmlGenerado(texto)) continue;
        const rel = relative(base, archivo);
        analizarHtml(texto).forEach((h) =>
            anotar("html", `${h.regla} · ${rel}:${h.linea} · ${h.fragmento}`)
        );
        if (!/^\s*<!doctype html>/i.test(texto)) anotar("html", `html-doctype · ${rel}`);
        if (!/<main[\s>]/i.test(texto)) anotar("html", `html-main · ${rel}`);
        const h1 = (texto.match(/<h1[\s>]/gi) ?? []).length;
        if (h1 !== 1) anotar("html", `html-h1 · ${rel} · hay ${h1}`);
        idsDuplicados(texto).forEach((dup) =>
            anotar("html", `html-id-duplicado · ${rel} · ${dup}`)
        );
        enlacesRotos(archivo, texto).forEach((roto) =>
            anotar("html", `html-enlace-roto · ${rel} · ${roto}`)
        );

        const marcado = texto
            .replace(/<pre\b[\s\S]*?<\/pre>/gi, " ")
            .replace(/<code\b[\s\S]*?<\/code>/gi, " ");
        const comentarios = (texto.match(/<!--/g) ?? []).length;
        if (comentarios) anotar("limpieza", `html-comentarios · ${rel} · ${comentarios}`);
        if (/\sstyle\s*=\s*["']/i.test(marcado)) anotar("limpieza", `estilo-inline · ${rel}`);
        /* Los scripts estándar del proyecto (esqueleto de carga y año del pie)
           van en línea a propósito: los exige estandares:check y el esqueleto
           tiene que ejecutarse antes de pintar. Solo se avisa de otros. */
        let scriptRaro = false;
        for (const [, attrs, cuerpo] of texto.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
            if (/\bsrc\s*=/i.test(attrs)) continue;
            if (/type\s*=\s*["'](?:application\/ld\+json|importmap)["']/i.test(attrs)) continue;
            if (!/\S/.test(cuerpo)) continue;
            const esEstandar =
                /data-esqueleto-carga/.test(cuerpo) ||
                (/data-year/.test(cuerpo) && /getFullYear/.test(cuerpo));
            if (!esEstandar) {
                scriptRaro = true;
                break;
            }
        }
        if (scriptRaro) anotar("limpieza", `script-inline · ${rel}`);
    }

    for (const archivo of csss) {
        const texto = leer(archivo);
        if (!texto || esCssGenerado(texto) || /\.min\.css$/i.test(archivo)) continue;
        const rel = relative(base, archivo);
        analizarCss(texto).forEach((h) =>
            anotar("css", `${h.regla} · ${rel}:${h.linea} · ${h.fragmento}`)
        );
        const px = enmascararCss(texto).match(/\b\d*\.?\d+px\b/g) ?? [];
        if (px.length) anotar("css", `css-px · ${rel} · ${px.length}`);
        const comentarios = (texto.match(/\/\*/g) ?? []).length;
        if (comentarios) anotar("limpieza", `css-comentarios · ${rel} · ${comentarios}`);
    }

    for (const archivo of jss) {
        const texto = leer(archivo);
        if (!texto || esJsGenerado(texto) || /\.min\.(m?js)$/i.test(archivo)) continue;
        const rel = relative(base, archivo);
        analizarJs(texto).forEach((h) =>
            anotar("js", `${h.regla} · ${rel}:${h.linea} · ${h.fragmento}`)
        );
        const limpio = enmascararJs(texto);
        const consoleUsos =
            limpio.match(/\bconsole\.(log|warn|error|info|debug|table)\s*\(/g) ?? [];
        if (consoleUsos.length) anotar("js", `js-console · ${rel} · ${consoleUsos.length}`);
        if (comentariosJs(texto) > 0) anotar("limpieza", `js-comentarios · ${rel}`);
    }

    return {
        conteos,
        mensajes,
        favicon: analizarFavicon(htmls, base),
        readme: analizarReadme(base),
        ingles: analizarIdioma(codigo),
        tieneHtml: htmls.length > 0,
    };
}
