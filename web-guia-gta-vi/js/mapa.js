/* Guía GTA VI · mapa de Leónida: teselas, capas y progreso */

import { loadJSON } from "./data.js";

const WORLD = 16384;
const TILE = 256;
const MAX_LEVEL = 4;
const MAX_ZOOM = 4.6;
const MAX_RESULTS = 24;
const MAP_VISITED_KEY = "gta6-leonida-map-visited-v1";
const CONSENT_KEY = "gta6-leonida-consent-v1";
const LAND = { minX: -12288, maxX: 5120, minY: -10240, maxY: 12288 };

const GROUP_COLOR = {
    guia: "--map-guia",
    comercio: "--map-comercio",
    ocio: "--map-ocio",
    transporte: "--map-transporte",
    civico: "--map-civico",
    industria: "--map-industria",
    lugares: "--map-lugares",
    otros: "--map-otros",
};

const GROUP_ICON = {
    guia: "star",
    comercio: "storefront",
    ocio: "restaurant",
    transporte: "directions_bus",
    civico: "account_balance",
    industria: "apartment",
    lugares: "park",
    otros: "location_city",
};

const TYPE_ICON = {
    "Punto de la guía": "star",
    "Casa franca": "house",
    Comisaría: "local_police",
    "Edificio público": "account_balance",
    Gobierno: "account_balance",
    Hospital: "local_hospital",
    Oficina: "business",
    Prisión: "gavel",
    Servicios: "engineering",
    Armería: "sports_martial_arts",
    Bicicletas: "pedal_bike",
    Comercio: "storefront",
    Diamantes: "diamond",
    Electrónica: "devices",
    Farmacia: "local_pharmacy",
    Joyería: "diamond",
    Lavadero: "local_car_wash",
    Licorería: "liquor",
    Peluquería: "content_cut",
    Supermercado: "shopping_cart",
    Tatuajes: "brush",
    "Tienda de curiosidades": "redeem",
    "Tienda de ropa": "checkroom",
    Vendedor: "sell",
    Zapatería: "shopping_bag",
    Agro: "agriculture",
    "En obras": "construction",
    Industria: "factory",
    Vivienda: "home",
    Naturaleza: "forest",
    "Punto de interés": "landscape",
    Servicio: "room_service",
    Bar: "local_bar",
    Bebidas: "local_drink",
    "Campo de golf": "golf_course",
    Circuito: "stadium",
    Club: "nightlife",
    "Comida rápida": "fastfood",
    Discoteca: "nightlife",
    Escultura: "palette",
    Gimnasio: "fitness_center",
    Hotel: "hotel",
    Marina: "sailing",
    Noria: "attractions",
    Ocio: "attractions",
    "Pistas de tenis": "sports_tennis",
    Restaurante: "restaurant",
    Voleibol: "sports_volleyball",
    Edificio: "apartment",
    Aeropuerto: "flight",
    "Base aérea": "flight",
    Dirigible: "flight",
    "Estación de tren": "train",
    Garaje: "garage",
    Gasolinera: "local_gas_station",
    Metro: "subway",
    Metromover: "tram",
    "Parada de autobús": "directions_bus",
    "Taller de vehículos": "car_repair",
    Transporte: "directions_car",
};

const iconOf = (place) => TYPE_ICON[place.t] ?? GROUP_ICON[place.g] ?? "place";

const fmt = new Intl.NumberFormat("es-ES");

const normalize = (value) =>
    String(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function consentStatus() {
    try {
        const value = window.localStorage.getItem(CONSENT_KEY);
        if (value === "granted" || value === "denied") return value;
        return "pending";
    } catch {
        return "unavailable";
    }
}

function readVisited() {
    const status = consentStatus();
    if (status !== "granted" && status !== "pending") return new Set();

    try {
        const raw = JSON.parse(window.localStorage.getItem(MAP_VISITED_KEY) ?? "[]");
        return new Set(Array.isArray(raw) ? raw.filter((id) => typeof id === "string") : []);
    } catch {
        return new Set();
    }
}

function writeVisited(ids) {
    if (consentStatus() !== "granted") return false;
    try {
        window.localStorage.setItem(MAP_VISITED_KEY, JSON.stringify([...ids]));
        return true;
    } catch {
        return false;
    }
}

async function loadIndex(url) {
    try {
        const response = await fetch(url);
        return response.ok ? await response.json() : {};
    } catch {
        return {};
    }
}

export async function initMapa() {
    const panel = document.getElementById("mapa");
    const viewport = document.getElementById("map-viewport");
    const tiles = document.getElementById("map-tiles");
    const canvas = document.getElementById("map-pins");
    const detail = document.getElementById("map-detail");
    const count = document.getElementById("map-count");
    const progress = document.getElementById("map-progress");
    const search = document.getElementById("map-search");
    const results = document.getElementById("map-results");
    const filters = document.getElementById("map-filters");
    const full = document.getElementById("map-full");
    const drawerToggle = document.getElementById("map-filters-toggle");
    const scrim = document.getElementById("map-scrim");
    const searchClear = document.getElementById("map-search-clear");
    const closeBtn = document.getElementById("map-close");

    if (!panel || !viewport || !tiles || !canvas || !detail) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const iconSprites = new Map();

    const [data, index] = await Promise.all([
        loadJSON("ubicaciones.json", null),
        loadIndex(new URL("../assets/mapa/indice.json", import.meta.url)),
    ]);

    if (document.fonts?.load) {
        try {
            await document.fonts.load('400 24px "Material Symbols Rounded"');
        } catch {
            /* si la fuente no está, el sprite usa el glifo de respaldo */
        }
    }

    const places = Array.isArray(data?.places) ? data.places : [];
    const groups = Array.isArray(data?.groups) ? data.groups : [];
    const byId = new Map(places.map((place) => [place.i, place]));

    const rootStyle = getComputedStyle(document.documentElement);
    const colorOf = (group) => {
        const token = GROUP_COLOR[group] ?? GROUP_COLOR.otros;
        return rootStyle.getPropertyValue(token).trim() || "#7c8497";
    };
    const groupColors = new Map(groups.map((group) => [group.id, colorOf(group.id)]));
    const groupLabels = new Map(groups.map((group) => [group.id, group.label]));
    const groupTotals = new Map(
        groups.map((group) => [group.id, places.filter((place) => place.g === group.id).length])
    );

    const typeOf = (place) => `${place.g}|${place.t || "Otros"}`;
    const typeTotals = new Map();
    const typesByGroup = new Map(groups.map((group) => [group.id, []]));
    for (const place of places) {
        const key = typeOf(place);
        if (!typeTotals.has(key)) {
            typeTotals.set(key, 0);
            typesByGroup.get(place.g)?.push({ key, label: place.t || "Otros" });
        }
        typeTotals.set(key, (typeTotals.get(key) ?? 0) + 1);
    }
    typesByGroup.forEach((types) => {
        types.sort((a, b) => (typeTotals.get(b.key) ?? 0) - (typeTotals.get(a.key) ?? 0));
    });
    const allTypeKeys = [...typeTotals.keys()];
    const otherPlaces = places.filter((place) => place.g === "otros");
    const mainPlaces = places.filter((place) => place.g !== "otros" && place.g !== "guia");
    const guidePlaces = places.filter((place) => place.g === "guia");

    const available = new Map();
    for (const [level, keys] of Object.entries(index ?? {})) {
        available.set(
            Number(level),
            new Set(
                String(keys ?? "")
                    .split(" ")
                    .filter(Boolean)
            )
        );
    }

    places.forEach((place) => {
        place.haystack = normalize(
            `${place.n ?? ""} ${place.a ?? ""} ${place.r ?? ""} ${place.t ?? ""}`
        );
    });

    const visited = readVisited();
    const state = {
        center: {
            x: (LAND.minX + LAND.maxX) / 2,
            y: (LAND.minY + LAND.maxY) / 2,
        },
        zoom: 0,
        minZoom: 0,
        vw: 0,
        vh: 0,
        k: 1,
    };

    const activeTypes = new Set(allTypeKeys);
    let hideFound = false;
    let query = "";
    let visiblePlaces = places;
    let activeId = null;
    let rafId = 0;
    let tileLevel = -1;
    let lastHits = [];
    let drag = null;
    let gesture = null;
    let moved = false;

    const pointers = new Map();
    const tileEls = new Map();
    const failedTiles = new Set();

    const scaleOf = (zoom) => 2 ** zoom / 32;

    const toScreenX = (x) => (x - state.center.x) * state.k + state.vw / 2;
    const toScreenY = (y) => (state.center.y - y) * state.k + state.vh / 2;
    const toWorldX = (sx) => state.center.x + (sx - state.vw / 2) / state.k;
    const toWorldY = (sy) => state.center.y - (sy - state.vh / 2) / state.k;

    const clampCenter = () => {
        const margin = 2500;
        state.center.x = clamp(state.center.x, LAND.minX - margin, LAND.maxX + margin);
        state.center.y = clamp(state.center.y, LAND.minY - margin, LAND.maxY + margin);
    };

    function measure() {
        const rect = viewport.getBoundingClientRect();
        state.vw = Math.max(1, Math.round(rect.width));
        state.vh = Math.max(1, Math.round(rect.height));
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(state.vw * dpr);
        canvas.height = Math.round(state.vh * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function updateMinZoom() {
        const width = LAND.maxX - LAND.minX;
        const height = LAND.maxY - LAND.minY;
        const k = Math.min(state.vw / (width * 1.06), state.vh / (height * 1.06));
        state.minZoom = Math.log2(k * 32);
    }

    function fitView() {
        updateMinZoom();
        state.zoom = state.minZoom;
        state.k = scaleOf(state.zoom);
        state.center = {
            x: (LAND.minX + LAND.maxX) / 2,
            y: (LAND.minY + LAND.maxY) / 2,
        };
    }

    function startView() {
        updateMinZoom();
        state.zoom = clamp(2, state.minZoom, MAX_ZOOM);
        state.k = scaleOf(state.zoom);
        state.center = { x: -1036, y: 7 };
    }

    function matches(place) {
        if (!activeTypes.has(typeOf(place))) return false;
        if (hideFound && visited.has(place.i)) return false;
        if (query && !place.haystack.includes(query)) return false;
        return true;
    }

    function updateTiles() {
        const level = clamp(Math.floor(state.zoom), 0, MAX_LEVEL);
        const factor = 2 ** (state.zoom - level);

        if (level !== tileLevel) {
            tileEls.forEach((img) => img.remove());
            tileEls.clear();
            failedTiles.clear();
            tileLevel = level;
        }

        const ox = state.vw / 2 - state.k * (state.center.x + WORLD);
        const oy = state.vh / 2 - state.k * (WORLD - state.center.y);
        tiles.style.transform = `translate3d(${ox}px, ${oy}px, 0) scale(${factor})`;

        const n = 2 ** (level + 2);
        const first = { x: -ox / factor, y: -oy / factor };
        const last = { x: (state.vw - ox) / factor, y: (state.vh - oy) / factor };
        const col0 = clamp(Math.floor(first.x / TILE), 0, n - 1);
        const col1 = clamp(Math.floor(last.x / TILE), 0, n - 1);
        const row0 = clamp(Math.floor(first.y / TILE), 0, n - 1);
        const row1 = clamp(Math.floor(last.y / TILE), 0, n - 1);

        const wanted = new Set();
        const keys = available.get(level);

        for (let row = row0; row <= row1; row += 1) {
            for (let col = col0; col <= col1; col += 1) {
                const key = `${row},${col}`;
                if (keys && !keys.has(key)) continue;
                wanted.add(key);
                if (tileEls.has(key)) continue;

                const img = new Image();
                img.className = "map-tile";
                img.alt = "";
                img.decoding = "async";
                img.draggable = false;
                img.style.left = `${col * TILE}px`;
                img.style.top = `${row * TILE}px`;
                img.src = `./assets/mapa/${level}/${level},${row},${col}.jpg`;
                img.addEventListener("error", () => {
                    failedTiles.add(key);
                    tileEls.delete(key);
                    img.remove();
                });
                tiles.append(img);
                tileEls.set(key, img);
            }
        }

        tileEls.forEach((img, key) => {
            if (wanted.has(key) || failedTiles.has(key)) return;
            img.remove();
            tileEls.delete(key);
        });
    }

    function blip(icon, color, size) {
        const key = `blip|${icon}|${color}|${size}`;
        const cached = iconSprites.get(key);
        if (cached) return cached;

        const scale = 2;
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(size * scale);
        canvas.height = Math.ceil(size * scale);
        const g = canvas.getContext("2d");
        g.scale(scale, scale);

        // Pin redondo con el símbolo dentro, como los blips del mapa de referencia.
        g.beginPath();
        g.arc(size / 2, size / 2, size / 2 - Math.max(0.75, size * 0.045), 0, Math.PI * 2);
        g.fillStyle = color;
        g.fill();
        g.lineWidth = Math.max(1, size * 0.06);
        g.strokeStyle = "rgba(255, 255, 255, 0.92)";
        g.stroke();

        g.font = `400 ${size * (size < 14 ? 0.74 : 0.56)}px "Material Symbols Rounded"`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = "#141428";
        g.fillText(icon, size / 2, size / 2 + size * 0.03);

        iconSprites.set(key, canvas);
        return canvas;
    }

    function clusterSprite(count, color, size) {
        const label =
            count >= 1000 ? `${(count / 1000).toFixed(count >= 10000 ? 0 : 1)}k` : String(count);
        const key = `cluster|${label}|${color}|${size}`;
        const cached = iconSprites.get(key);
        if (cached) return cached;

        const scale = 2;
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(size * scale);
        canvas.height = Math.ceil(size * scale);
        const g = canvas.getContext("2d");
        g.scale(scale, scale);

        g.beginPath();
        g.arc(size / 2, size / 2, size / 2 - 1.5, 0, Math.PI * 2);
        g.fillStyle = color;
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = "rgba(255, 255, 255, 0.95)";
        g.stroke();

        g.font = `600 ${Math.max(12, size * 0.4)}px "Jost", sans-serif`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = "#141428";
        g.fillText(label, size / 2, size / 2 + 0.5);

        iconSprites.set(key, canvas);
        return canvas;
    }

    function drawPins() {
        ctx.clearRect(0, 0, state.vw, state.vh);
        lastHits = [];

        // Al alejar, los lugares se agrupan en burbujas con el número de puntos.
        const clusterOn = state.zoom < 2.7;
        const cellSize = state.zoom < 1.8 ? 76 : state.zoom < 2.3 ? 64 : 58;
        const cells = new Map();

        const paintBlip = (place, x, y, size, alpha = 1) => {
            const done = visited.has(place.i);
            const color = groupColors.get(place.g) ?? "#8b94a8";
            const image = blip(iconOf(place), color, size);

            ctx.globalAlpha = (done ? 0.35 : 1) * alpha;
            ctx.drawImage(image, x - size / 2, y - size / 2, size, size);

            if (place.i === activeId) {
                ctx.beginPath();
                ctx.arc(x, y, size / 2 + 4.5, 0, Math.PI * 2);
                ctx.strokeStyle = "rgba(255, 166, 201, 0.95)";
                ctx.lineWidth = 2;
                ctx.stroke();
            }

            ctx.globalAlpha = 1;
            lastHits.push({ place, x, y, r: size / 2 + 5 });
        };

        for (const place of [...mainPlaces, ...otherPlaces]) {
            if (!matches(place)) continue;

            const x = toScreenX(place.x);
            const y = toScreenY(place.y);
            if (x < -16 || y < -16 || x > state.vw + 16 || y > state.vh + 16) continue;

            // Los edificios sin nombre no se dibujan ni suman en los grupos: tapaban el mapa.
            if (place.g === "otros" && !place.n) continue;

            if (clusterOn) {
                const key = `${Math.round(x / cellSize)},${Math.round(y / cellSize)}`;
                const cell = cells.get(key);
                if (cell) cell.push({ place, x, y });
                else cells.set(key, [{ place, x, y }]);
                continue;
            }

            paintBlip(place, x, y, 18);
        }

        for (const group of cells.values()) {
            if (group.length === 1) {
                const { place, x, y } = group[0];
                paintBlip(place, x, y, 18);
                continue;
            }

            const counts = new Map();
            let x = 0;
            let y = 0;
            for (const item of group) {
                counts.set(item.place.g, (counts.get(item.place.g) ?? 0) + 1);
                x += item.x;
                y += item.y;
            }
            x /= group.length;
            y /= group.length;

            const color =
                [...counts.entries()]
                    .sort((a, b) => b[1] - a[1])
                    .map(([id]) => groupColors.get(id))[0] ?? "#8b94a8";
            const size = 28 + Math.min(10, String(group.length).length * 2);
            ctx.drawImage(
                clusterSprite(group.length, color, size),
                x - size / 2,
                y - size / 2,
                size,
                size
            );

            lastHits.push({
                cluster: true,
                x,
                y,
                r: size / 2 + 4,
                count: group.length,
                places: group.map((item) => item.place),
            });
        }

        // Los puntos de la guía quedan siempre visibles por encima.
        for (const place of guidePlaces) {
            if (!matches(place)) continue;
            const x = toScreenX(place.x);
            const y = toScreenY(place.y);
            if (x < -16 || y < -16 || x > state.vw + 16 || y > state.vh + 16) continue;
            paintBlip(place, x, y, 26);
        }
    }

    function paint() {
        rafId = 0;
        state.k = scaleOf(state.zoom);
        updateTiles();
        drawPins();
    }

    const schedule = () => {
        if (!rafId) rafId = requestAnimationFrame(paint);
    };

    function zoomAt(target, anchor) {
        const world = { x: toWorldX(anchor.x), y: toWorldY(anchor.y) };
        state.zoom = clamp(target, state.minZoom, MAX_ZOOM);
        state.k = scaleOf(state.zoom);
        state.center.x = world.x - (anchor.x - state.vw / 2) / state.k;
        state.center.y = world.y + (anchor.y - state.vh / 2) / state.k;
        clampCenter();
        schedule();
    }

    const viewportCenter = () => ({ x: state.vw / 2, y: state.vh / 2 });

    function centerOn(place, zoom = 3.2) {
        state.zoom = clamp(Math.max(state.zoom, zoom), state.minZoom, MAX_ZOOM);
        state.k = scaleOf(state.zoom);
        state.center = { x: place.x, y: place.y };
        clampCenter();
        schedule();
    }

    const placeName = (place) => place.n || "Punto sin nombre";

    function hideDetail() {
        activeId = null;
        detail.hidden = true;
        schedule();
    }

    function buildDetail(place) {
        const head = document.createElement("div");
        head.className = "map-detail__head";

        const tag = document.createElement("p");
        tag.className = "tag";
        tag.textContent = groupLabels.get(place.g) ?? "Mapa";

        const close = document.createElement("button");
        close.type = "button";
        close.className = "map-detail__close";
        close.setAttribute("aria-label", "Cerrar la ficha");
        const closeIcon = document.createElement("span");
        closeIcon.className = "material-symbols-rounded";
        closeIcon.setAttribute("aria-hidden", "true");
        closeIcon.textContent = "close";
        close.append(closeIcon);
        close.addEventListener("click", hideDetail);

        const title = document.createElement("h3");
        title.textContent = placeName(place);

        const meta = document.createElement("p");
        meta.className = "map-detail__meta";
        [place.t, place.a, visited.has(place.i) ? "Visitado" : ""]
            .filter(Boolean)
            .forEach((label) => {
                const chip = document.createElement("span");
                chip.textContent = label;
                meta.append(chip);
            });

        head.append(tag, close, title, meta);

        const body = document.createElement("div");
        body.className = "map-detail__body";

        if (place.d) {
            const desc = document.createElement("p");
            desc.textContent = place.d;
            body.append(desc);
        } else if (!place.n) {
            const desc = document.createElement("p");
            desc.textContent =
                "El catálogo de GTADB no tiene un nombre confirmado para este punto.";
            body.append(desc);
        }

        if (place.r) {
            const real = document.createElement("p");
            real.textContent = `En la vida real: ${place.r}`;
            body.append(real);
        }

        const actions = document.createElement("div");
        actions.className = "map-detail__actions";

        const center = document.createElement("button");
        center.type = "button";
        center.className = "btn btn--outline btn--sm";
        center.textContent = "Centrar en el mapa";
        center.addEventListener("click", () => centerOn(place));
        actions.append(center);

        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = `btn btn--sm ${visited.has(place.i) ? "btn--gradient" : "btn--outline"}`;
        toggle.textContent = visited.has(place.i) ? "Quitar de visitados" : "Marcar como visitado";
        toggle.setAttribute("aria-pressed", String(visited.has(place.i)));
        toggle.dataset.mapVisited = "true";

        if (consentStatus() === "unavailable") {
            toggle.disabled = true;
            toggle.title = "Este navegador bloquea el almacenamiento local.";
        } else if (consentStatus() !== "granted") {
            toggle.disabled = true;
            toggle.title = "Acepta el guardado en el aviso de almacenamiento para usar esta marca.";
        }

        toggle.addEventListener("click", () => {
            if (visited.has(place.i)) visited.delete(place.i);
            else visited.add(place.i);
            writeVisited(visited);
            updateProgress();
            showDetail(place);
            detail.querySelector("[data-map-visited]")?.focus();
        });
        actions.append(toggle);
        body.append(actions);

        const note = document.createElement("p");
        note.className = "map-detail__note";
        note.append(document.createTextNode("Datos de ubicaciones: GTADB · CC BY 4.0. "));
        const link = document.createElement("a");
        link.href = "https://github.com/rolux/gtadb.org";
        link.rel = "noreferrer noopener";
        link.target = "_blank";
        link.textContent = "Ver la fuente";
        note.append(link);
        body.append(note);

        return [head, body];
    }

    function showDetail(place) {
        activeId = place.i;
        detail.hidden = false;
        detail.replaceChildren(...buildDetail(place));
        schedule();
    }

    function updateLayerCounts() {
        const doneByType = new Map();
        const doneByGroup = new Map(groups.map((group) => [group.id, 0]));
        for (const place of places) {
            if (!visited.has(place.i)) continue;
            const key = typeOf(place);
            doneByType.set(key, (doneByType.get(key) ?? 0) + 1);
            doneByGroup.set(place.g, (doneByGroup.get(place.g) ?? 0) + 1);
        }

        filters?.querySelectorAll("[data-type]").forEach((row) => {
            const target = row.querySelector(".map-row__count");
            if (target) {
                target.textContent = `${fmt.format(doneByType.get(row.dataset.type) ?? 0)}/${fmt.format(
                    typeTotals.get(row.dataset.type) ?? 0
                )}`;
            }
        });

        filters?.querySelectorAll("[data-group]").forEach((section) => {
            const target = section.querySelector(".map-group__count");
            if (target) {
                target.textContent = `${fmt.format(doneByGroup.get(section.dataset.group) ?? 0)}/${fmt.format(
                    groupTotals.get(section.dataset.group) ?? 0
                )}`;
            }
        });
    }

    function updateProgress() {
        const done = places.reduce((total, place) => total + (visited.has(place.i) ? 1 : 0), 0);
        if (progress) {
            progress.hidden = false;
            progress.textContent = `${fmt.format(done)} de ${fmt.format(places.length)} visitados`;
            if (consentStatus() !== "granted") {
                progress.textContent += " · guardado inactivo";
            }
        }
        updateLayerCounts();
    }

    function renderResults() {
        if (!results) return;

        if (!query) {
            results.hidden = true;
            results.replaceChildren();
            return;
        }

        results.hidden = false;
        results.replaceChildren();

        if (!visiblePlaces.length) {
            const empty = document.createElement("p");
            empty.className = "map-results__empty";
            empty.textContent = "Ningún lugar coincide con la búsqueda.";
            results.append(empty);
            return;
        }

        visiblePlaces.slice(0, MAX_RESULTS).forEach((place) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "map-result";

            const name = document.createElement("strong");
            name.textContent = placeName(place);

            const meta = document.createElement("small");
            meta.textContent = [place.a, place.t].filter(Boolean).join(" · ");

            const icon = document.createElement("span");
            icon.className = "map-result__blip";
            icon.style.setProperty("--dot", groupColors.get(place.g) ?? "var(--paper)");
            const glyph = document.createElement("span");
            glyph.className = "material-symbols-rounded";
            glyph.setAttribute("aria-hidden", "true");
            glyph.textContent = iconOf(place);
            icon.append(glyph);

            const text = document.createElement("span");
            text.className = "map-result__text";
            text.append(name, meta);

            button.append(icon, text);
            button.addEventListener("click", () => {
                showDetail(place);
                centerOn(place);
                closeDrawer();
            });
            results.append(button);
        });

        if (visiblePlaces.length > MAX_RESULTS) {
            const note = document.createElement("p");
            note.className = "map-results__empty";
            note.textContent = `y ${fmt.format(visiblePlaces.length - MAX_RESULTS)} más · afina la búsqueda`;
            results.append(note);
        }
    }

    function applyFilters() {
        visiblePlaces = places.filter(matches);

        if (count) {
            count.textContent =
                query || hideFound || activeTypes.size < allTypeKeys.length
                    ? `${fmt.format(visiblePlaces.length)} de ${fmt.format(
                          places.length
                      )} ubicaciones`
                    : `${fmt.format(places.length)} ubicaciones`;
        }

        if (activeId) {
            const active = byId.get(activeId);
            if (!active || !matches(active)) hideDetail();
        }

        renderResults();
        schedule();
    }

    function syncChecks() {
        filters?.querySelectorAll("[data-type-check]").forEach((input) => {
            const key = input.closest("[data-type]")?.dataset.type;
            input.checked = key ? activeTypes.has(key) : false;
        });

        filters?.querySelectorAll("[data-group-check]").forEach((input) => {
            const types = typesByGroup.get(input.dataset.groupCheck) ?? [];
            const active = types.filter((type) => activeTypes.has(type.key)).length;
            input.checked = active > 0 && active === types.length;
            input.indeterminate = active > 0 && active < types.length;
        });

        const hide = filters?.querySelector("[data-map-hide]");
        if (hide) hide.checked = hideFound;
    }

    function updateSearchClear() {
        if (searchClear) searchClear.hidden = !search?.value;
    }

    function setAllLayers(show) {
        activeTypes.clear();
        if (show) allTypeKeys.forEach((key) => activeTypes.add(key));
        syncChecks();
        applyFilters();
    }

    function resetFilters() {
        activeTypes.clear();
        allTypeKeys.forEach((key) => activeTypes.add(key));
        hideFound = false;
        query = "";
        if (search) search.value = "";
        updateSearchClear();
        syncChecks();
        applyFilters();
    }

    function buildLayers() {
        if (!filters) return;
        filters.replaceChildren();

        const actions = document.createElement("div");
        actions.className = "map-filter-actions";

        [
            ["Todo", true],
            ["Nada", false],
        ].forEach(([label, show]) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "map-filter-all";
            button.textContent = label;
            button.addEventListener("click", () => setAllLayers(show));
            actions.append(button);
        });

        filters.append(actions);

        const hideRow = document.createElement("label");
        hideRow.className = "map-check map-check--hide";

        const hideInput = document.createElement("input");
        hideInput.type = "checkbox";
        hideInput.dataset.mapHide = "true";

        const hideText = document.createElement("span");
        hideText.textContent = "Ocultar visitados";

        hideRow.append(hideInput, hideText);
        hideInput.addEventListener("change", () => {
            hideFound = hideInput.checked;
            applyFilters();
        });
        filters.append(hideRow);

        groups.forEach((group) => {
            const types = typesByGroup.get(group.id) ?? [];
            if (!types.length) return;

            const section = document.createElement("section");
            section.className = "map-group";
            section.dataset.group = group.id;

            const head = document.createElement("div");
            head.className = "map-group__head";

            const groupLabel = document.createElement("label");
            groupLabel.className = "map-check map-check--group";

            const groupCheck = document.createElement("input");
            groupCheck.type = "checkbox";
            groupCheck.checked = true;
            groupCheck.dataset.groupCheck = group.id;
            groupCheck.setAttribute("aria-label", `Mostrar ${group.label}`);

            const groupIcon = document.createElement("span");
            groupIcon.className = "map-group__blip";
            groupIcon.style.setProperty("--dot", groupColors.get(group.id) ?? "var(--paper)");
            const groupGlyph = document.createElement("span");
            groupGlyph.className = "material-symbols-rounded";
            groupGlyph.setAttribute("aria-hidden", "true");
            groupGlyph.textContent = GROUP_ICON[group.id] ?? "place";
            groupIcon.append(groupGlyph);

            const groupName = document.createElement("span");
            groupName.className = "map-group__name";
            groupName.textContent = group.label;

            groupLabel.append(groupCheck, groupIcon, groupName);

            const groupCount = document.createElement("span");
            groupCount.className = "map-group__count";
            groupCount.textContent = `0/${fmt.format(groupTotals.get(group.id) ?? 0)}`;

            const fold = document.createElement("button");
            fold.type = "button";
            fold.className = "map-group__fold";
            fold.setAttribute("aria-expanded", "true");
            fold.setAttribute("aria-label", `Plegar ${group.label}`);

            const foldIcon = document.createElement("span");
            foldIcon.className = "material-symbols-rounded";
            foldIcon.setAttribute("aria-hidden", "true");
            foldIcon.textContent = "expand_more";
            fold.append(foldIcon);

            head.append(groupLabel, groupCount, fold);

            const rows = document.createElement("div");
            rows.className = "map-group__rows";

            types.forEach((type) => {
                const row = document.createElement("label");
                row.className = "map-row";
                row.dataset.type = type.key;

                const check = document.createElement("input");
                check.type = "checkbox";
                check.checked = true;
                check.dataset.typeCheck = "true";
                check.setAttribute("aria-label", `Mostrar ${type.label}`);

                const rowIcon = document.createElement("span");
                rowIcon.className = "map-row__blip";
                rowIcon.style.setProperty("--dot", groupColors.get(group.id) ?? "var(--paper)");
                const rowGlyph = document.createElement("span");
                rowGlyph.className = "material-symbols-rounded";
                rowGlyph.setAttribute("aria-hidden", "true");
                rowGlyph.textContent = TYPE_ICON[type.label] ?? GROUP_ICON[group.id] ?? "place";
                rowIcon.append(rowGlyph);

                const name = document.createElement("span");
                name.className = "map-row__name";
                name.textContent = type.label;

                const total = document.createElement("span");
                total.className = "map-row__count";
                total.textContent = `0/${fmt.format(typeTotals.get(type.key) ?? 0)}`;

                row.append(check, rowIcon, name, total);
                check.addEventListener("change", () => {
                    if (check.checked) activeTypes.add(type.key);
                    else activeTypes.delete(type.key);
                    syncChecks();
                    applyFilters();
                });
                rows.append(row);
            });

            groupCheck.addEventListener("change", () => {
                types.forEach((type) => {
                    if (groupCheck.checked) activeTypes.add(type.key);
                    else activeTypes.delete(type.key);
                });
                syncChecks();
                applyFilters();
            });

            fold.addEventListener("click", () => {
                const open = fold.getAttribute("aria-expanded") === "true";
                fold.setAttribute("aria-expanded", String(!open));
                fold.setAttribute(
                    "aria-label",
                    open ? `Desplegar ${group.label}` : `Plegar ${group.label}`
                );
                rows.hidden = open;
                fold.classList.toggle("is-open", !open);
            });

            section.append(head, rows);
            filters.append(section);
        });

        const reset = document.createElement("button");
        reset.type = "button";
        reset.className = "map-filter-reset";
        reset.textContent = "Restablecer filtros";
        reset.addEventListener("click", resetFilters);
        filters.append(reset);

        const note = document.createElement("p");
        note.className = "map-filter-note";
        note.textContent = `${fmt.format(allTypeKeys.length)} categorías · ${fmt.format(
            groups.length
        )} grupos`;
        filters.append(note);

        syncChecks();
    }

    function pick(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        let best = null;
        let bestDistance = Number.POSITIVE_INFINITY;

        for (const hit of lastHits) {
            const dx = hit.x - x;
            const dy = hit.y - y;
            const distance = Math.hypot(dx, dy);
            if (distance <= hit.r && distance <= bestDistance) {
                bestDistance = distance;
                best = hit;
            }
        }
        return best;
    }

    const tip = document.createElement("p");
    tip.className = "map-tip";
    tip.hidden = true;
    viewport.append(tip);

    function showTip(place, clientX, clientY) {
        const rect = viewport.getBoundingClientRect();
        tip.textContent = place ? `${placeName(place)}${place.a ? ` · ${place.a}` : ""}` : "";
        tip.hidden = !place;
        if (!place) return;

        const x = clamp(clientX - rect.left, 90, rect.width - 90);
        const y = clamp(clientY - rect.top, 34, rect.height - 12);
        tip.style.left = `${x}px`;
        tip.style.top = `${y}px`;
    }

    const side = document.getElementById("map-side");
    const narrow = window.matchMedia("(width <= 900px)");

    function applyDrawerState(open) {
        panel.classList.toggle("is-filters-open", open);
        drawerToggle?.setAttribute("aria-expanded", String(open));
        if (scrim) scrim.hidden = !open;

        if (side) {
            if (narrow.matches && !open) side.setAttribute("inert", "");
            else side.removeAttribute("inert");
        }
    }

    function closeDrawer() {
        applyDrawerState(false);
    }

    function openDrawer() {
        applyDrawerState(true);
    }

    drawerToggle?.addEventListener("click", () => {
        if (panel.classList.contains("is-filters-open")) closeDrawer();
        else openDrawer();
    });

    scrim?.addEventListener("click", closeDrawer);

    viewport.addEventListener("pointerdown", (event) => {
        if (event.target.closest(".map-controls")) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;

        const rect = canvas.getBoundingClientRect();
        const point = {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        };

        viewport.setPointerCapture(event.pointerId);
        viewport.classList.add("is-dragging");
        pointers.set(event.pointerId, point);
        showTip(null);

        if (pointers.size === 1) {
            moved = false;
            drag = {
                point,
                center: { ...state.center },
            };
        } else if (pointers.size === 2) {
            const [first, second] = [...pointers.values()];
            const mid = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
            gesture = {
                distance: Math.hypot(first.x - second.x, first.y - second.y),
                zoom: state.zoom,
                world: { x: toWorldX(mid.x), y: toWorldY(mid.y) },
            };
            drag = null;
            moved = true;
        }
    });

    viewport.addEventListener("pointermove", (event) => {
        const rect = canvas.getBoundingClientRect();
        const point = {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        };

        if (!pointers.has(event.pointerId)) {
            if (event.pointerType === "mouse") {
                const hit = pick(event.clientX, event.clientY);
                showTip(hit && !hit.cluster ? hit.place : null, event.clientX, event.clientY);
            }
            return;
        }

        pointers.set(event.pointerId, point);

        if (gesture && pointers.size >= 2) {
            const [first, second] = [...pointers.values()];
            const distance = Math.hypot(first.x - second.x, first.y - second.y);
            const mid = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };

            if (gesture.distance > 4 && distance > 4) {
                state.zoom = clamp(
                    gesture.zoom + Math.log2(distance / gesture.distance),
                    state.minZoom,
                    MAX_ZOOM
                );
                state.k = scaleOf(state.zoom);
                state.center.x = gesture.world.x - (mid.x - state.vw / 2) / state.k;
                state.center.y = gesture.world.y + (mid.y - state.vh / 2) / state.k;
                clampCenter();
                schedule();
            }
            return;
        }

        if (drag) {
            const dx = point.x - drag.point.x;
            const dy = point.y - drag.point.y;
            if (Math.hypot(dx, dy) > 3) moved = true;
            state.center.x = drag.center.x - dx / state.k;
            state.center.y = drag.center.y + dy / state.k;
            clampCenter();
            schedule();
        }
    });

    function release(event) {
        pointers.delete(event.pointerId);

        if (pointers.size < 2) gesture = null;

        if (pointers.size === 0) {
            const wasDrag = Boolean(drag);
            const wasMoved = moved;
            drag = null;
            viewport.classList.remove("is-dragging");

            if (wasDrag && !wasMoved && event.type === "pointerup") {
                const hit = pick(event.clientX, event.clientY);
                if (!hit) return;
                if (hit.cluster) {
                    zoomAt(Math.min(MAX_ZOOM, state.zoom + 1), { x: hit.x, y: hit.y });
                    return;
                }
                showDetail(hit.place);
            }
        }
    }

    viewport.addEventListener("pointerup", release);
    viewport.addEventListener("pointercancel", release);
    viewport.addEventListener("pointerleave", () => showTip(null));

    viewport.addEventListener(
        "wheel",
        (event) => {
            event.preventDefault();
            const rect = canvas.getBoundingClientRect();
            zoomAt(state.zoom - event.deltaY * 0.0025, {
                x: event.clientX - rect.left,
                y: event.clientY - rect.top,
            });
        },
        { passive: false }
    );

    viewport.addEventListener("dblclick", (event) => {
        const rect = canvas.getBoundingClientRect();
        zoomAt(state.zoom + 0.8, {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        });
    });

    viewport.addEventListener("keydown", (event) => {
        const step = 70;
        const handled = [
            "ArrowLeft",
            "ArrowRight",
            "ArrowUp",
            "ArrowDown",
            "+",
            "=",
            "-",
            "_",
            "0",
            "Home",
            "Escape",
        ].includes(event.key);
        if (!handled) return;

        if (event.key === "Escape") {
            if (panel.classList.contains("is-filters-open")) closeDrawer();
            if (!detail.hidden) hideDetail();
            return;
        }

        event.preventDefault();

        if (event.key === "ArrowLeft") state.center.x -= step / state.k;
        else if (event.key === "ArrowRight") state.center.x += step / state.k;
        else if (event.key === "ArrowUp") state.center.y += step / state.k;
        else if (event.key === "ArrowDown") state.center.y -= step / state.k;
        else if (event.key === "+" || event.key === "=") {
            zoomAt(state.zoom + 0.35, viewportCenter());
            return;
        } else if (event.key === "-" || event.key === "_") {
            zoomAt(state.zoom - 0.35, viewportCenter());
            return;
        } else {
            fitView();
        }

        clampCenter();
        schedule();
    });

    panel.querySelectorAll("[data-map-zoom]").forEach((button) => {
        button.addEventListener("click", () => {
            const action = button.dataset.mapZoom;
            if (action === "in") zoomAt(state.zoom + 0.5, viewportCenter());
            else if (action === "out") zoomAt(state.zoom - 0.5, viewportCenter());
            else if (action === "full") {
                if (document.fullscreenElement) document.exitFullscreen?.();
                else panel.requestFullscreen?.();
            } else {
                fitView();
                schedule();
            }
        });
    });

    if (full) {
        if (!document.fullscreenEnabled) {
            full.hidden = true;
        } else {
            document.addEventListener("fullscreenchange", () => {
                const active = document.fullscreenElement === panel;
                full.setAttribute("aria-pressed", String(active));
                full.setAttribute(
                    "aria-label",
                    active ? "Salir de pantalla completa" : "Pantalla completa"
                );
                const icon = full.querySelector(".material-symbols-rounded");
                if (icon) icon.textContent = active ? "fullscreen_exit" : "fullscreen";
            });
        }
    }

    search?.addEventListener("input", () => {
        query = normalize(search.value);
        updateSearchClear();
        applyFilters();
    });

    searchClear?.addEventListener("click", () => {
        if (search) {
            search.value = "";
            search.focus();
        }
        query = "";
        updateSearchClear();
        applyFilters();
    });

    closeBtn?.addEventListener("click", () => closeDrawer());

    updateSearchClear();

    window.addEventListener("gta:datos-borrados", () => {
        visited.clear();
        updateProgress();
        if (activeId) {
            const active = byId.get(activeId);
            if (active) showDetail(active);
        }
        schedule();
    });

    narrow.addEventListener("change", (event) => {
        if (!event.matches) closeDrawer();
        else applyDrawerState(false);
    });

    panel.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        if (panel.classList.contains("is-filters-open")) {
            event.preventDefault();
            closeDrawer();
            drawerToggle?.focus();
        }
    });

    const observer = new ResizeObserver(() => {
        const hadSize = state.vw > 10;
        const wasFit = Math.abs(state.zoom - state.minZoom) < 0.02;

        measure();

        if (!hadSize && state.vw > 10) {
            startView();
        } else {
            updateMinZoom();
            if (wasFit || state.zoom < state.minZoom) {
                state.zoom = state.minZoom;
                state.k = scaleOf(state.zoom);
            }
        }

        schedule();
    });
    observer.observe(viewport);

    document.fonts?.addEventListener("loadingdone", () => {
        iconSprites.clear();
        schedule();
    });

    measure();
    if (state.vw > 10) startView();
    buildLayers();
    applyFilters();
    updateProgress();
    applyDrawerState(false);
    if (!places.length && count) count.textContent = "No se pudo cargar el mapa";
    document.getElementById("map-skeleton")?.remove();
    paint();
}
