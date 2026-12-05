/* Guía GTA VI · Trucos: códigos por plataforma, categorías y secuencias */

import { loadJSON, whenVisible } from "./data.js";

const ARROWS = { up: "↑", right: "→", down: "↓", left: "←" };
const ARROW_NAMES = { up: "arriba", right: "derecha", down: "abajo", left: "izquierda" };
const PLATFORM_KEY = "gta6-leonida-trucos-platform-v1";

const platformsEl = document.getElementById("trucos-platforms");
const howEl = document.getElementById("trucos-how");
const filtersEl = document.getElementById("trucos-filters");
const countEl = document.getElementById("trucos-count");
const gridEl = document.getElementById("trucos-grid");

const makeEl = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
};

const arrowText = (code) => code.map((step) => ARROWS[step] ?? step).join(" ");

const loadPlatform = (platforms) => {
    try {
        const saved = window.localStorage.getItem(PLATFORM_KEY);
        if (platforms.some((platform) => platform.id === saved)) return saved;
    } catch {
        /* sin almacenamiento: se usa la primera consola */
    }
    return platforms[0].id;
};

const savePlatform = (id) => {
    try {
        window.localStorage.setItem(PLATFORM_KEY, id);
    } catch {
        /* sin almacenamiento: la elección solo dura la sesión */
    }
};

/* Los enlaces «ver trucos de PS5/Xbox» pueden pulsarse antes de que la sección
   se haya inicializado: se guarda la consola y se aplica al montar. */
let applyPlatform = null;

document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-cheats-platform]");
    if (!link) return;
    const id = link.dataset.cheatsPlatform;
    savePlatform(id);
    if (applyPlatform) applyPlatform(id);
});

function buildPlatformTabs(platforms, onSelect) {
    const buttons = new Map();

    platforms.forEach((platform) => {
        const button = makeEl("button", "cheats__tab");
        button.type = "button";
        button.setAttribute("aria-pressed", "false");
        button.dataset.platform = platform.id;
        button.textContent = platform.label;
        button.addEventListener("click", () => onSelect(platform.id));
        platformsEl.append(button);
        buttons.set(platform.id, button);
    });

    return buttons;
}

function buildFilters(categories, cheats, current, onSelect) {
    const counts = new Map(categories.map((category) => [category.id, 0]));
    cheats.forEach((cheat) => counts.set(cheat.category, (counts.get(cheat.category) ?? 0) + 1));

    const list = [
        { id: "all", label: "Todo", total: cheats.length },
        ...categories.map((category) => ({
            id: category.id,
            label: category.label,
            total: counts.get(category.id) ?? 0,
        })),
    ];

    filtersEl.replaceChildren(
        ...list.map(({ id, label, total }) => {
            const button = makeEl("button", "chip", label);
            button.type = "button";
            button.dataset.filter = id;
            button.setAttribute("aria-pressed", String(id === current));
            button.setAttribute("aria-label", `${label}: ${total} trucos`);
            button.append(makeEl("span", "chip__count", String(total)));
            button.addEventListener("click", () => onSelect(id));
            return button;
        })
    );
}

function buildCard(cheat, categoryLabel, platform) {
    const card = makeEl("article", "truco");
    card.dataset.category = cheat.category;

    const top = makeEl("div", "truco__top");
    const label = makeEl("span", "truco__cat", categoryLabel ?? cheat.category);
    const copy = makeEl("button", "truco__copy", "Copiar");
    copy.type = "button";
    copy.setAttribute("aria-label", `Copiar la secuencia de ${cheat.name}`);
    copy.addEventListener("click", async () => {
        const text = arrowText(cheat.code);
        try {
            await navigator.clipboard.writeText(text);
            copy.textContent = "Copiado";
        } catch {
            copy.textContent = text;
        }
        window.setTimeout(() => {
            copy.textContent = "Copiar";
        }, 1600);
    });
    top.append(label, copy);

    const name = makeEl("h3", "truco__name", cheat.name);
    const effect = makeEl("p", "truco__effect", cheat.effect);

    const unlock = makeEl("p", "truco__unlock");
    unlock.append(makeEl("span", null, "Desbloqueo"), document.createTextNode(cheat.unlock));

    const code = makeEl("div", "truco__code");
    code.setAttribute("role", "img");
    code.setAttribute(
        "aria-label",
        `Secuencia: ${cheat.code.map((step) => ARROW_NAMES[step] ?? step).join(", ")}`
    );
    cheat.code.forEach((step) => {
        const key = makeEl("kbd", "truco__key", ARROWS[step] ?? step);
        key.setAttribute("aria-hidden", "true");
        code.append(key);
    });

    const hint = makeEl("p", "truco__hint");
    hint.append(
        makeEl("span", null, "Teléfono"),
        document.createTextNode(
            ` ↑, mantén ${platform.hold} y pulsa ${platform.press}; después marca la secuencia.`
        )
    );

    card.append(top, name, effect, unlock, code, hint);
    return card;
}

function initWithData(data) {
    const platforms = Array.isArray(data.platforms) ? data.platforms : [];
    const categories = Array.isArray(data.categories) ? data.categories : [];
    const cheats = Array.isArray(data.cheats) ? data.cheats : [];

    if (!gridEl || !platforms.length || !cheats.length) {
        if (gridEl)
            gridEl.append(makeEl("p", "secrets__empty", "No se pudieron cargar los trucos."));
        return;
    }

    const categoryLabels = new Map(categories.map((category) => [category.id, category.label]));
    applyPlatform = selectPlatform;
    let platformId = loadPlatform(platforms);
    let filterId = "all";

    const platformTabs = buildPlatformTabs(platforms, selectPlatform);

    function selectPlatform(id) {
        if (!platforms.some((platform) => platform.id === id)) return;
        platformId = id;
        savePlatform(id);
        platformTabs.forEach((button, key) => {
            const active = key === id;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        });
        render();
    }

    function selectFilter(id) {
        filterId = id;
        render();
    }

    function render() {
        const platform = platforms.find((item) => item.id === platformId) ?? platforms[0];

        if (howEl) {
            howEl.replaceChildren();
            howEl.append(
                makeEl("strong", null, "Cómo se introducen. "),
                document.createTextNode(
                    `Abre el teléfono con ↑ en la cruceta, mantén ${platform.hold} y pulsa ${platform.press}: aparece el teclado de trucos. Marca la secuencia y el truco se aplica al instante. `
                ),
                makeEl("strong", null, "Ojo. "),
                document.createTextNode(
                    "Usar un truco bloquea los trofeos y el guardado durante el resto de la sesión."
                )
            );
        }

        const visible =
            filterId === "all" ? cheats : cheats.filter((cheat) => cheat.category === filterId);

        gridEl.replaceChildren(
            ...visible.map((cheat) =>
                buildCard(cheat, categoryLabels.get(cheat.category), platform)
            )
        );

        if (countEl) {
            countEl.textContent = `${visible.length} ${
                visible.length === 1 ? "truco" : "trucos"
            } · ${platform.full ?? platform.label}`;
        }

        buildFilters(categories, cheats, filterId, selectFilter);
    }

    selectPlatform(platformId);
}

whenVisible(document.getElementById("trucos"), async () => {
    const data = await loadJSON("trucos.json", { platforms: [], categories: [], cheats: [] });
    initWithData(data);
});
