#!/usr/bin/env node
/**
 * Regenera el mapa de Leónida de la guía GTA VI.
 *
 * - Copia las teselas del mapa (niveles 0 a 4) desde GTADB y escribe su índice.
 * - Descarga el catálogo de ubicaciones de GTADB, lo limpia, lo agrupa en
 *   categorías y añade los puntos propios de la guía.
 *
 * Fuente: https://github.com/rolux/gtadb.org (teselas YANIS V18 y catálogo de
 * ubicaciones, CC BY 4.0). Los datos se filtran, agrupan, traducen y ordenan;
 * las teselas se copian sin modificar.
 *
 * Uso:
 *   node scripts/gta-mapa.mjs             # datos e índice (teselas ya copiadas)
 *   node scripts/gta-mapa.mjs --tiles     # vuelve a descargar las teselas
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const WEB = join(RAIZ, "web-guia-gta-vi");
const TILES = join(WEB, "assets", "mapa");
const DATA = join(WEB, "data", "gta-vi", "ubicaciones.json");
const LANDMARKS =
    "https://raw.githubusercontent.com/rolux/gtadb.org/main/map/data/6/landmarks.json";
const REPO = "https://github.com/rolux/gtadb.org";
const NIVELES = [0, 1, 2, 3, 4];

const GRUPOS = [
    { id: "guia", label: "Puntos de la guía" },
    { id: "comercio", label: "Tiendas y servicios" },
    { id: "ocio", label: "Comida y ocio" },
    { id: "transporte", label: "Transporte" },
    { id: "civico", label: "Gobierno y salud" },
    { id: "industria", label: "Vivienda e industria" },
    { id: "lugares", label: "Lugares y naturaleza" },
    { id: "otros", label: "Edificios y otros" },
];

/** Etiquetas de servicio; el orden decide la prioridad. */
const SERVICIOS = new Map(
    Object.entries({
        "#gas": ["Gasolinera", "transporte"],
        "#bus": ["Parada de autobús", "transporte"],
        "#train": ["Estación de tren", "transporte"],
        "#metro": ["Metro", "transporte"],
        "#metromover": ["Metromover", "transporte"],
        "#airport": ["Aeropuerto", "transporte"],
        "#airbase": ["Base aérea", "transporte"],
        "#garage": ["Garaje", "transporte"],
        "#modshop": ["Taller de vehículos", "transporte"],
        "#blimp": ["Dirigible", "transporte"],
        "#supermarket": ["Supermercado", "comercio"],
        "#clothes": ["Tienda de ropa", "comercio"],
        "#shoes": ["Zapatería", "comercio"],
        "#electronics": ["Electrónica", "comercio"],
        "#jewelry": ["Joyería", "comercio"],
        "#diamonds": ["Diamantes", "comercio"],
        "#guns": ["Armería", "comercio"],
        "#tattoos": ["Tatuajes", "comercio"],
        "#hair": ["Peluquería", "comercio"],
        "#liquor": ["Licorería", "comercio"],
        "#pharmacy": ["Farmacia", "comercio"],
        "#carwash": ["Lavadero", "comercio"],
        "#curiosity": ["Tienda de curiosidades", "comercio"],
        "#vendor": ["Vendedor", "comercio"],
        "#bikeshop": ["Bicicletas", "comercio"],
        "#bar": ["Bar", "ocio"],
        "#fastfood": ["Comida rápida", "ocio"],
        "#nightclub": ["Discoteca", "ocio"],
        "#stripclub": ["Club", "ocio"],
        "#gym": ["Gimnasio", "ocio"],
        "#golf": ["Campo de golf", "ocio"],
        "#tennis": ["Pistas de tenis", "ocio"],
        "#racetrack": ["Circuito", "ocio"],
        "#ferriswheel": ["Noria", "ocio"],
        "#marina": ["Marina", "ocio"],
        "#volleyball": ["Voleibol", "ocio"],
        "#sculpture": ["Escultura", "ocio"],
        "#drinks": ["Bebidas", "ocio"],
        "#police": ["Comisaría", "civico"],
        "#hospital": ["Hospital", "civico"],
        "#jail": ["Prisión", "civico"],
        "#safehouse": ["Casa franca", "civico"],
    })
);

const TIPOS = {
    residential: ["Vivienda", "industria"],
    retail: ["Comercio", "comercio"],
    supermarket: ["Supermercado", "comercio"],
    restaurant: ["Restaurante", "ocio"],
    hotel: ["Hotel", "ocio"],
    leisure: ["Ocio", "ocio"],
    transportation: ["Transporte", "transporte"],
    government: ["Gobierno", "civico"],
    public: ["Edificio público", "civico"],
    office: ["Oficina", "civico"],
    utilities: ["Servicios", "civico"],
    industrial: ["Industria", "industria"],
    construction: ["En obras", "industria"],
    agriculture: ["Agro", "industria"],
    natural: ["Naturaleza", "lugares"],
    landmark: ["Punto de interés", "lugares"],
    "point-of-interest": ["Punto de interés", "lugares"],
    service: ["Servicio", "lugares"],
};

/** Puntos propios de la guía; se colocan en el centro de su zona. */
const GUIA = [
    {
        id: "vice-city",
        name: "Vice City",
        region: "Vice-Dale",
        match: { area: "Vice City" },
        desc: "Capital del sol y del exceso: Downtown, Little Cuba, Stockyard, Starfish Island y el puerto. El centro económico y criminal de Leónida.",
    },
    {
        id: "ocean-beach",
        name: "Ocean Beach",
        region: "Vice City",
        match: { area: "Ocean Beach" },
        desc: "Hoteles art déco, arena blanca y paseo marítimo. El South Beach de Leónida y una de las zonas más reconocibles del juego.",
    },
    {
        id: "vice-beach",
        name: "Vice Beach",
        region: "Vice City",
        match: { area: "Vice Beach" },
        desc: "Isla barrera unida a la ciudad por calzada: playa, motos de agua y aviones con pancarta sobrevolando la costa.",
    },
    {
        id: "vcia",
        name: "Aeropuerto (VCIA)",
        region: "Vice City",
        match: { text: "Vice City International Airport" },
        desc: "El aeropuerto internacional de Vice City: aduanas, hangares y pista. Escenario del gran golpe del capítulo 4.",
    },
    {
        id: "key-lento",
        name: "Key Lento",
        region: "Leonida Keys",
        match: { text: "Jason's House" },
        desc: "Donde arranca la historia: la casa de Jason, la tienda, el bar, el muelle y el astillero de Brian. Aquí viven Cal y Shirley.",
    },
    {
        id: "hamlet",
        name: "Hamlet",
        region: "Mariana",
        match: { area: "Hamlet" },
        desc: "Pueblo al suroeste de Vice City, sobre la Route 35. Tiene comisaría y depósito de vehículos, y aparece en las primeras misiones.",
    },
    {
        id: "watson-bay",
        name: "Watson Bay",
        region: "Mariana",
        match: { area: "Watson Bay" },
        desc: "Localidad de Mariana County al oeste de Hamlet. Almacenes, agua y humedales a su alrededor.",
    },
    {
        id: "grassrivers",
        name: "Grassrivers",
        region: "Mariana",
        match: { area: "Grassrivers" },
        desc: "Manglares, agua marrón, caimanes y airboats. El Everglades de Leónida y el sitio donde se pierden los paquetes de Donnie.",
    },
    {
        id: "port-gellhorn",
        name: "Port Gellhorn",
        region: "Kelly",
        match: { area: "Port Gellhorn" },
        desc: "Costa oeste en declive: moteles baratos, atracciones cerradas, puerto activo y el Starlet Motel del capítulo 2.",
    },
    {
        id: "ambrosia",
        name: "Ambrosia",
        region: "Kelly",
        match: { area: "Ambrosia" },
        desc: "Corazón industrial del estado: la refinería de Allied Crystal, campos de caña y una banda de moteros que condiciona el pueblo.",
    },
    {
        id: "mount-kalaga",
        name: "Mount Kalaga",
        region: "Lummox",
        match: { text: "Mount Kalaga" },
        desc: "Parque nacional en el norte: bosques, colinas, caza, pesca y rutas todoterreno. El sitio más tranquilo del mapa.",
    },
    {
        id: "lake-leonida",
        name: "Lake Leonida",
        region: "Leonard",
        match: { text: "Lake Leonida" },
        desc: "El gran lago central del estado. Pescadores, hidroaviones y rutas de agua que cruzan el interior.",
    },
];

const limpiar = (valor) =>
    String(valor ?? "")
        .replace(/\u00a0/g, " ")
        .replace(/\s+/g, " ")
        .trim();

const redondear = (valor) => Math.round(valor * 10) / 10;

function partirNombre(bruto) {
    const partes = limpiar(bruto).split(",").map(limpiar).filter(Boolean);
    let nombre = partes.shift() ?? "";
    if (!nombre || /^\?+$/.test(nombre)) nombre = "";
    return { nombre, zona: partes.join(", ") };
}

function clasificar(etiquetas) {
    for (const [clave, [tipo, grupo]] of SERVICIOS) {
        if (etiquetas.includes(clave)) return { tipo, grupo };
    }
    for (const etiqueta of etiquetas) {
        const encontrado = TIPOS[etiqueta];
        if (encontrado) return { tipo: encontrado[0], grupo: encontrado[1] };
    }
    return { tipo: "Edificio", grupo: "otros" };
}

/** Descarga las teselas de los niveles 0 a 4 con un clon disperso. */
function sincronizarTeselas() {
    const destino = join(tmpdir(), "gta-mapa-gtadb");
    rmSync(destino, { recursive: true, force: true });
    console.log("Clonando teselas de GTADB…");
    execFileSync(
        "git",
        ["clone", "--filter=blob:none", "--no-checkout", "--depth", "1", REPO, destino],
        { stdio: "inherit" }
    );
    const rutas = NIVELES.map((nivel) => `maps/tiles/6/day/${nivel}`);
    execFileSync("git", ["-C", destino, "sparse-checkout", "init", "--cone"], {
        stdio: "inherit",
    });
    execFileSync("git", ["-C", destino, "sparse-checkout", "set", ...rutas], {
        stdio: "inherit",
    });
    execFileSync("git", ["-C", destino, "checkout"], { stdio: "inherit" });

    rmSync(TILES, { recursive: true, force: true });
    mkdirSync(TILES, { recursive: true });
    for (const nivel of NIVELES) {
        const origen = join(destino, "maps", "tiles", "6", "day", String(nivel));
        if (!existsSync(origen)) continue;
        cpSync(origen, join(TILES, String(nivel)), { recursive: true });
    }
    rmSync(destino, { recursive: true, force: true });
}

/** Índice de teselas disponibles para no pedir imágenes que no existen. */
function escribirIndice() {
    const indice = {};
    for (const nivel of NIVELES) {
        const carpeta = join(TILES, String(nivel));
        if (!existsSync(carpeta)) continue;
        const claves = readdirSync(carpeta)
            .filter((archivo) => archivo.endsWith(".jpg"))
            .map((archivo) => archivo.replace(/^\d+,/, "").replace(/\.jpg$/, ""))
            .sort();
        indice[nivel] = claves.join(" ");
    }
    writeFileSync(join(TILES, "indice.json"), `${JSON.stringify(indice, null, 2)}\n`);
    console.log(
        `Índice de teselas: ${Object.entries(indice)
            .map(([nivel, claves]) => `${nivel}→${claves ? claves.split(" ").length : 0}`)
            .join(", ")}`
    );
}

async function descargarLandmarks() {
    console.log("Descargando ubicaciones de GTADB…");
    const respuesta = await fetch(LANDMARKS);
    if (!respuesta.ok) {
        throw new Error(`GTADB respondió ${respuesta.status} ${respuesta.statusText}`);
    }
    return respuesta.json();
}

function construir(bruto) {
    const lugares = [];
    let sinCoordenadas = 0;

    for (const [clave, registro] of Object.entries(bruto)) {
        const coordenadas = registro?.[1];
        if (!Array.isArray(coordenadas) || coordenadas.length < 2) {
            sinCoordenadas += 1;
            continue;
        }
        const x = Number(coordenadas[0]);
        const y = Number(coordenadas[1]);
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            sinCoordenadas += 1;
            continue;
        }

        const { nombre, zona } = partirNombre(registro[0]);
        const etiquetas = Array.isArray(registro[6]) ? registro[6] : [];
        const { tipo, grupo } = clasificar(etiquetas);
        const real = limpiar(registro[3]).slice(0, 160);

        lugares.push({
            i: `gtadb-${clave}`,
            n: nombre,
            a: zona,
            r: real,
            t: tipo,
            g: grupo,
            x: redondear(x),
            y: redondear(y),
        });
    }

    const centro = (filtro) => {
        const puntos = lugares.filter(filtro);
        if (!puntos.length) return null;
        return {
            x: redondear(puntos.reduce((total, punto) => total + punto.x, 0) / puntos.length),
            y: redondear(puntos.reduce((total, punto) => total + punto.y, 0) / puntos.length),
            total: puntos.length,
        };
    };

    for (const punto of GUIA) {
        const patron = punto.match.area ?? punto.match.text;
        const filtro = (lugar) =>
            (punto.match.area ? lugar.a : `${lugar.n}, ${lugar.a}`).includes(patron);
        const encontrado = centro(filtro);
        if (!encontrado) {
            console.warn(`Sin coincidencias para el punto de la guía «${punto.name}»`);
            continue;
        }
        lugares.push({
            i: `guia-${punto.id}`,
            n: punto.name,
            a: punto.region,
            r: "",
            t: "Punto de la guía",
            g: "guia",
            x: encontrado.x,
            y: encontrado.y,
            d: punto.desc,
        });
    }

    const orden = new Map(GRUPOS.map((grupo, indice) => [grupo.id, indice]));
    lugares.sort((a, b) => {
        const grupoA = orden.get(a.g) ?? 99;
        const grupoB = orden.get(b.g) ?? 99;
        if (grupoA !== grupoB) return grupoA - grupoB;
        if (Boolean(a.n) !== Boolean(b.n)) return a.n ? -1 : 1;
        return a.n.localeCompare(b.n, "es") || a.a.localeCompare(b.a, "es");
    });

    console.log(`Ubicaciones: ${lugares.length} (${sinCoordenadas} sin coordenadas descartadas)`);
    for (const grupo of GRUPOS) {
        const total = lugares.filter((lugar) => lugar.g === grupo.id).length;
        console.log(`  ${grupo.label}: ${total}`);
    }

    return {
        updated: new Date().toISOString().slice(0, 10),
        source: {
            name: "GTA VI Landmarks · GTADB",
            url: REPO,
            map: "YANIS V18 · GTADB",
            license: "CC BY 4.0",
            licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
        },
        groups: GRUPOS,
        places: lugares,
    };
}

if (process.argv.includes("--tiles") || !existsSync(join(TILES, "4"))) {
    sincronizarTeselas();
}
escribirIndice();

const datos = construir(await descargarLandmarks());
mkdirSync(dirname(DATA), { recursive: true });
writeFileSync(DATA, `${JSON.stringify(datos, null, 2)}\n`);
console.log(`Escrito ${DATA}`);
