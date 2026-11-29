#!/usr/bin/env node
/**
 * Reconstruye las zonas editoriales de la guía GTA VI desde
 * data/gta-vi/contenido.json.
 *
 * Uso:
 *   node scripts/gta-contenido.mjs          # reescribe index.html
 *   node scripts/gta-contenido.mjs --check  # falla si index.html no coincide
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "parse5";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const WEB = join(RAIZ, "web-guia-gta-vi");
const INDEX = join(WEB, "index.html");
const DATOS = join(WEB, "data", "gta-vi", "contenido.json");
const CHECK = process.argv.includes("--check");

const TARGETS = [
    ["hero", (root) => byClass(root, "hero__inner")],
    ["facts", (root) => byClass(byTag(root, "section", "facts"), "wrap")],
    ["ticker", (root) => byClass(root, "ticker__track")],
    ...[
        "historia",
        "personajes",
        "protagonistas",
        "leonida",
        "sistemas",
        "primeras-horas",
        "finales",
        "dinero",
        "ediciones",
        "cronologia",
        "recepcion",
        "faq",
        "fuentes",
    ].map((id) => [id, (root) => byClass(byId(root, id), "wrap")]),
];

function walk(node, fn) {
    if (fn(node)) return node;
    for (const child of node.childNodes ?? []) {
        const found = walk(child, fn);
        if (found) return found;
    }
    return null;
}

function byId(root, id) {
    return walk(root, (node) => node.attrs?.some((a) => a.name === "id" && a.value === id));
}

function byClass(root, className) {
    if (!root) return null;
    return walk(root, (node) =>
        node.attrs?.some((a) => a.name === "class" && a.value.split(/\s+/).includes(className))
    );
}

function byTag(root, tag, className) {
    if (!root) return null;
    return walk(
        root,
        (node) =>
            node.tagName === tag &&
            node.attrs?.some((a) => a.name === "class" && a.value.split(/\s+/).includes(className))
    );
}

function targetNode(root, key) {
    const target = TARGETS.find(([name]) => name === key);
    if (!target) throw new Error(`Destino desconocido: ${key}`);
    return target[1](root);
}

function main() {
    const data = JSON.parse(readFileSync(DATOS, "utf8"));
    const html = readFileSync(INDEX, "utf8");
    const doc = parse(html, { sourceCodeLocationInfo: true });
    const replacements = [];

    for (const key of Object.keys(data.targets)) {
        const node = targetNode(doc, key);
        if (!node) throw new Error(`No se encontró el destino ${key} en index.html`);
        const loc = node.sourceCodeLocation;
        if (!loc?.startTag?.endOffset || !loc?.endTag?.startOffset) {
            throw new Error(`Sin offsets para ${key}`);
        }
        replacements.push({
            start: loc.startTag.endOffset,
            end: loc.endTag.startOffset,
            html: data.targets[key].html,
        });
    }

    replacements.sort((a, b) => b.start - a.start);
    let output = html;
    for (const { start, end, html: content } of replacements) {
        output = output.slice(0, start) + content + output.slice(end);
    }

    if (CHECK) {
        if (output !== html) {
            console.error(
                "index.html no coincide con contenido.json. Ejecuta npm run gta:contenido."
            );
            process.exitCode = 1;
            return;
        }
        console.log("contenido: index.html está sincronizado.");
        return;
    }

    writeFileSync(INDEX, output);
    console.log(`contenido: ${Object.keys(data.targets).length} zonas actualizadas.`);
}

main();
