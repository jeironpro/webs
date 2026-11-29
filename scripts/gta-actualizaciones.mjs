/**
 * Guía GTA VI · sincroniza el Newswire de Rockstar con el JSON de la guía.
 *
 * Rockstar solo sirve su API al propio dominio de Rockstar (CORS), así que el
 * navegador no puede leerla desde GitHub Pages. Este script guarda una copia
 * local que refresca el workflow `gta-newswire` cada seis horas.
 *
 *   node scripts/gta-actualizaciones.mjs
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const DESTINO = join(RAIZ, "web-guia-gta-vi", "data", "gta-vi", "actualizaciones.json");
const LIMITE = 9;
// La etiqueta de GTA VI mezcla notas de GTA Online y Red Dead Online en su
// listado, así que se piden de más y se filtra por etiqueta principal.
const CONSULTA = 24;
const ORIGEN = "https://www.rockstargames.com";
const GRAFO = "https://graph.rockstargames.com/";
const HASH = "7ec00215aecc70de257b0719a1dfcfa84fe57fdc7bf5c10ec2e8f377defede58";

const variables = {
    tagIdHash: null,
    page: 1,
    metaUrl: "/newswire?tag=vi",
    limit: CONSULTA,
    locale: "en_us",
};

const consulta = [
    `${GRAFO}?origin=${encodeURIComponent(ORIGEN)}`,
    "operationName=NewswireList",
    `variables=${encodeURIComponent(JSON.stringify(variables))}`,
    `extensions=${encodeURIComponent(
        JSON.stringify({ persistedQuery: { version: 1, sha256Hash: HASH } })
    )}`,
].join("&");

const respuesta = await fetch(consulta, { headers: { accept: "application/json" } });
if (!respuesta.ok) throw new Error(`Rockstar Newswire respondió ${respuesta.status}`);

const { data, errors } = await respuesta.json();
if (errors?.length) throw new Error(errors.map((error) => error.message).join("; "));

/** «11/19/26, 3:00 PM» → «2026-11-19» */
const aFecha = (valor) => {
    const [dia] = String(valor ?? "").split(",");
    const [mes, numero, anio] = dia.split("/").map(Number);
    if (!mes || !numero || !anio) return null;
    return `${2000 + anio}-${String(mes).padStart(2, "0")}-${String(numero).padStart(2, "0")}`;
};

const posts = (data?.posts?.results ?? [])
    .filter((post) => post.primary_tags?.some((tag) => tag.name === "Grand Theft Auto VI"))
    .map((post) => ({
        id: post.id,
        title: post.title,
        url: `${ORIGEN}${post.url}`,
        date: aFecha(post.created),
        image: post.preview_images_parsed?.newswire_block?.d16x9 ?? null,
        tag: post.primary_tags?.[0]?.name ?? "Grand Theft Auto VI",
    }))
    .filter((post) => post.date)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, LIMITE);

if (!posts.length) throw new Error("Rockstar no devolvió novedades de GTA VI");

const previo = existsSync(DESTINO) ? JSON.parse(readFileSync(DESTINO, "utf8")) : null;
if (previo && JSON.stringify(previo.posts) === JSON.stringify(posts)) {
    console.log(`actualizaciones.json · sin cambios · última: ${posts[0].date}`);
    process.exit(0);
}

const salida = {
    source: "Rockstar Newswire · Grand Theft Auto VI",
    url: `${ORIGEN}/newswire?tag=vi`,
    updated: new Date().toISOString(),
    posts,
};

writeFileSync(DESTINO, `${JSON.stringify(salida, null, 2)}\n`);
console.log(`actualizaciones.json · ${posts.length} novedades · última: ${posts[0].date}`);
