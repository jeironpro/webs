#!/usr/bin/env node
/**
 * Guía GTA VI · añade a parches.json las notas de actualización nuevas de
 * Rockstar Support. Si no hay fechas nuevas, no toca el archivo.
 *
 * Uso:
 *   node scripts/gta-parches.mjs                 # añade la última actualización
 *   node scripts/gta-parches.mjs --dry-run       # muestra lo que haría
 *   node scripts/gta-parches.mjs --html=x.html   # usa un HTML guardado (pruebas)
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const DESTINO =
    process.argv.find((arg) => arg.startsWith("--destino="))?.slice("--destino=".length) ??
    join(RAIZ, "web-guia-gta-vi", "data", "gta-vi", "parches.json");
const ORIGEN =
    "https://support.rockstargames.com/articles/2Xfk96a8GyQSMKFrogTzNL/gtavi-title-update-930-087-001-notes-ps5-xbox-series-x-or-s";

const MESES = {
    January: "enero",
    February: "febrero",
    March: "marzo",
    April: "abril",
    May: "mayo",
    June: "junio",
    July: "julio",
    August: "agosto",
    September: "septiembre",
    October: "octubre",
    November: "noviembre",
    December: "diciembre",
};

const TITULOS = new Map([
    ["Headline Fixes", "Correcciones principales"],
    ["General", "General"],
    ["Player Behavior Fixes", "Jugador"],
    ["Partner Behavior Fixes", "Compañeros"],
    ["Ambient Population and NPC Behavior Fixes", "NPC y población"],
    ["Police Behavior and Wanted System Fixes", "Policía y nivel de búsqueda"],
    ["Stores and Clothing Fixes", "Tiendas y ropa"],
    ["Gameplay Fixes", "Jugabilidad"],
    ["Graphical and Visual Fixes", "Gráficos"],
    ["Vehicle Physics and Behavior Fixes", "Vehículos"],
    ["UI and Display Fixes", "Interfaz"],
]);

const dryRun = process.argv.includes("--dry-run");
const rutaHtml = process.argv.find((arg) => arg.startsWith("--html="))?.slice("--html=".length);

const decodificar = (html) =>
    html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<li[^>]*>/gi, "\n* ")
        .replace(/<\/(p|div|h[1-6]|li|ul|ol|tr|table|section|article)>/gi, "\n")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;|&rsquo;|&#8217;/gi, "’")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));

const aISO = (texto) => {
    const match = texto.match(/^([A-Za-z]+) (\d{1,2}), (\d{4})$/);
    if (!match) return null;
    const mes = Object.keys(MESES).indexOf(match[1]) + 1;
    if (!mes) return null;
    return `${match[3]}-${String(mes).padStart(2, "0")}-${String(Number(match[2])).padStart(2, "0")}`;
};

const sSeccion = (linea) => {
    const limpia = linea.replace(/:$/, "").trim();
    if (TITULOS.has(limpia)) return TITULOS.get(limpia);
    if (/Fixes$/.test(limpia) && limpia.length < 70) return limpia;
    return null;
};

const leerHtml = async () => {
    if (rutaHtml) {
        if (!existsSync(rutaHtml)) throw new Error(`no existe ${rutaHtml}`);
        return readFileSync(rutaHtml, "utf8");
    }

    const respuesta = await fetch(ORIGEN, {
        headers: {
            "user-agent": "Mozilla/5.0 (compatible; guia-gta-vi/1.0)",
            accept: "text/html",
        },
    });
    if (!respuesta.ok) throw new Error(`Rockstar Support respondió ${respuesta.status}`);
    return respuesta.text();
};

const html = await leerHtml();
const tituloHtml = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "";
const version = decodificar(tituloHtml).match(/Title Update ([\d.]+)/)?.[1] ?? null;

const texto = decodificar(html);
const lineas = texto
    .split("\n")
    .map((linea) => linea.replace(/\s+/g, " ").trim())
    .filter(Boolean);

const inicio = lineas.findIndex((linea) => /^Last Updated:/i.test(linea));
const fin = lineas.findIndex((linea) => /^Still need help\?/i.test(linea));
const cuerpo = lineas.slice(inicio >= 0 ? inicio + 1 : 0, fin > inicio ? fin : undefined);

const porFecha = new Map();
let fechaActual = null;
let seccionActual = null;

cuerpo.forEach((linea) => {
    const fecha = linea.match(/^\[([A-Za-z]+ \d{1,2}, \d{4})\]$/)?.[1];
    if (fecha) {
        fechaActual = aISO(fecha);
        seccionActual = null;
        if (fechaActual && !porFecha.has(fechaActual)) porFecha.set(fechaActual, []);
        return;
    }
    if (!fechaActual) return;

    const titulo = sSeccion(linea);
    if (titulo) {
        seccionActual = { titulo, puntos: [] };
        porFecha.get(fechaActual).push(seccionActual);
        return;
    }

    if (!seccionActual) {
        seccionActual = { titulo: "General", puntos: [] };
        porFecha.get(fechaActual).push(seccionActual);
    }

    const punto = linea.startsWith("* ") ? linea.slice(2) : linea;
    if (punto) seccionActual.puntos.push({ texto: punto });
});

if (!porFecha.size) throw new Error("no se encontraron notas con fecha en la página");

const fechas = [...porFecha.keys()].sort((a, b) => b.localeCompare(a));
const ultima = fechas[0];
const secciones = porFecha.get(ultima).filter((seccion) => seccion.puntos.length);

if (!secciones.length) throw new Error(`la entrada del ${ultima} no tiene viñetas`);

if (dryRun) {
    console.log(
        JSON.stringify(
            {
                version,
                fecha: ultima,
                secciones: secciones.map((s) => [s.titulo, s.puntos.length]),
            },
            null,
            2
        )
    );
    process.exit(0);
}

const datos = JSON.parse(readFileSync(DESTINO, "utf8"));
const notas = Array.isArray(datos.notas) ? datos.notas : [];
const contar = (numero, uno, varios) => `${numero} ${numero === 1 ? uno : varios}`;

const larga = (fecha) => {
    const [, mes, dia] = fecha.split("-").map(Number);
    return `${dia} de ${MESES[Object.keys(MESES)[mes - 1]]} de ${fecha.slice(0, 4)}`;
};

const crearEntrada = (fecha) => {
    const seccionesFecha = (porFecha.get(fecha) ?? []).filter((seccion) => seccion.puntos.length);
    const principales = seccionesFecha.find(
        (seccion) => seccion.titulo === "Correcciones principales"
    );
    const nombres = (principales?.puntos ?? [])
        .map((punto) => punto.texto.split(/[–-]/)[0].trim())
        .filter((nombre) => nombre && !nombre.endsWith(":"))
        .slice(0, 3);
    const lista =
        nombres.length > 1
            ? `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`
            : (nombres[0] ?? "");
    const total = seccionesFecha.reduce((suma, seccion) => suma + seccion.puntos.length, 0);

    return {
        version,
        fecha,
        tipo: "Title Update",
        titulo: version
            ? `GTAVI Title Update ${version} · ${larga(fecha)}`
            : `Actualización del ${larga(fecha)}`,
        resumen: `${lista ? `Corrige ${lista}. ` : ""}Incluye ${contar(total, "corrección", "correcciones")} en ${contar(seccionesFecha.length, "sección", "secciones")}.`,
        url: ORIGEN,
        idioma: "en",
        secciones: seccionesFecha,
    };
};

const existentes = new Set(notas.map((nota) => nota.fecha));
const nuevas = fechas.filter((fecha) => !existentes.has(fecha));

if (!nuevas.length) {
    console.log(`parches.json · sin cambios · última: ${ultima}`);
    process.exit(0);
}

datos.notas = [...nuevas.map(crearEntrada), ...notas].sort((a, b) =>
    String(b.fecha).localeCompare(String(a.fecha))
);
datos.actualizado = datos.notas[0].fecha;

writeFileSync(DESTINO, `${JSON.stringify(datos, null, 2)}\n`);
console.log(
    `parches.json · añadidas ${contar(nuevas.length, "actualización", "actualizaciones")}: ${nuevas.map(larga).join(", ")}`
);
