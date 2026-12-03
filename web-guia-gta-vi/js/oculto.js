/* Guía GTA VI · Oculto: secretos, misiones, vehículos, armas y lugares */

import { loadJSON } from "./data.js";

const grid = document.getElementById("oculto-grid");
const filters = document.getElementById("oculto-filters");
const counter = document.getElementById("oculto-count");

const TYPES = {
    mision: { label: "Misión", icon: "attractions" },
    vehiculo: { label: "Vehículo", icon: "directions_car" },
    arma: { label: "Arma", icon: "sports_martial_arts" },
    lugar: { label: "Lugar", icon: "place" },
    garaje: { label: "Garaje", icon: "garage" },
    objeto: { label: "Objeto", icon: "diamond" },
};

const STATUS = {
    confirmado: "Confirmado",
    reportado: "Reportado",
    "sin-resolver": "Sin resolver",
};

const makeEl = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
};

function icon(name, className = "material-symbols-rounded") {
    const node = makeEl("span", className, name);
    node.setAttribute("aria-hidden", "true");
    return node;
}

function setStat(id, value) {
    const node = document.getElementById(id);
    if (node) node.textContent = String(value);
}

function createCard(entry) {
    const type = TYPES[entry.type];
    const status = STATUS[entry.status] ?? entry.status;

    const card = makeEl("article", "secret");
    card.dataset.type = entry.type;

    const top = makeEl("div", "secret__top");
    const typeLabel = makeEl("span", "secret__type");
    typeLabel.append(icon(type.icon), document.createTextNode(type.label));
    const statusLabel = makeEl("span", `secret__status is-${entry.status}`, status);
    top.append(typeLabel, statusLabel);

    const title = makeEl("h3", "secret__title", entry.title);

    const where = makeEl("p", "secret__where");
    where.append(
        icon("place", "material-symbols-rounded secret__pin"),
        document.createTextNode(entry.where)
    );

    const details = makeEl("details", "secret__more");
    const summary = makeEl("summary", null, "Cómo conseguirlo");
    const how = makeEl("p", "secret__how", entry.how);

    const reward = makeEl("p", "secret__reward");
    reward.append(makeEl("strong", null, "Recompensa. "), document.createTextNode(entry.reward));

    details.append(summary, how, reward);
    if (entry.source) {
        details.append(makeEl("p", "secret__source", `Fuente: ${entry.source}`));
    }

    card.append(top, title, where, details);
    return card;
}

async function init() {
    const data = await loadJSON("oculto.json", { entries: [] });
    const entries = Array.isArray(data.entries)
        ? data.entries.filter((entry) => entry && entry.title && TYPES[entry.type])
        : [];

    setStat("oculto-total", entries.length);
    setStat("oculto-confirmados", entries.filter((entry) => entry.status === "confirmado").length);
    setStat("oculto-reportados", entries.filter((entry) => entry.status === "reportado").length);
    setStat(
        "oculto-sin-resolver",
        entries.filter((entry) => entry.status === "sin-resolver").length
    );

    if (!entries.length) {
        grid.append(makeEl("p", "secrets__empty", "No se pudieron cargar los secretos."));
        return;
    }

    const filterList = [
        { id: "all", label: "Todo", total: entries.length },
        ...Object.entries(TYPES).map(([id, meta]) => ({
            id,
            label: meta.label,
            total: entries.filter((entry) => entry.type === id).length,
        })),
    ];

    const buttons = filterList.map(({ id, label, total }) => {
        const button = makeEl("button", "chip");
        button.type = "button";
        button.dataset.filter = id;
        button.setAttribute("aria-pressed", String(id === "all"));
        button.setAttribute("aria-label", `${label}: ${total} hallazgos`);
        button.append(document.createTextNode(label), makeEl("span", "chip__count", String(total)));
        button.addEventListener("click", () => applyFilter(id));
        filters.append(button);
        return button;
    });

    function applyFilter(id) {
        const visible = id === "all" ? entries : entries.filter((entry) => entry.type === id);

        buttons.forEach((button) => {
            const active = button.dataset.filter === id;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        });

        grid.replaceChildren(...visible.map(createCard));
        counter.textContent = `Mostrando ${visible.length} de ${entries.length} hallazgos`;
    }

    applyFilter("all");
}

if (grid && filters && counter) init();
