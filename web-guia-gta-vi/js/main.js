/* Guía GTA VI · interacciones y checklist persistente */

import { loadJSON } from "./data.js";
import { initMapa } from "./mapa.js";

document.documentElement.classList.add("js");

const STORAGE_KEY = "gta6-leonida-checklist-v1";
const DETAIL_STORAGE_KEY = "gta6-leonida-checklist-detail-v1";
const CAMPAIGN_STORAGE_KEY = "gta6-leonida-campaign-v1";
const MAP_VISITED_KEY = "gta6-leonida-map-visited-v1";
const CONSENT_KEY = "gta6-leonida-consent-v1";
const DECISIONS_STORAGE_KEY = "gta6-leonida-decisions-v1";
const TROPHIES_STORAGE_KEY = "gta6-leonida-trofeos-v1";
const PLATFORM_STORAGE_KEY = "gta6-leonida-trucos-platform-v1";

const [CHECKLIST, CAMPANA, SECUNDARIAS, PARCHES, NEWSWIRE, LEGACY_IDS] = await Promise.all([
    loadJSON("checklist.json", []),
    loadJSON("campana.json", { chapters: [], choices: {} }),
    loadJSON("secundarias.json", { chains: [], hidden: [] }),
    loadJSON("parches.json", { notas: [] }),
    loadJSON("actualizaciones.json", { posts: [] }),
    loadJSON("progreso-legacy-ids.json", {}),
]);

const { chapters: CHAPTERS, choices: MISSION_CHOICES, simulador: SIMULADOR } = CAMPANA;
const { chains: SIDE_QUESTS, hidden: HIDDEN_QUESTS, optional: OPTIONAL_QUESTS = [] } = SECUNDARIAS;

const progressResetters = [];
const progressPersisters = [];

/* ---------- Utilidades ---------- */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

function getStore() {
    try {
        return window.localStorage;
    } catch {
        return null;
    }
}

function consentStatus() {
    const store = getStore();
    if (!store) return "unavailable";

    try {
        const value = store.getItem(CONSENT_KEY);
        if (value === "granted" || value === "denied") return value;
        return "pending";
    } catch {
        return "unavailable";
    }
}

function canWriteStorage() {
    return consentStatus() === "granted";
}

function canReadStorage() {
    const status = consentStatus();
    return status === "granted" || status === "pending";
}

function loadState(key = STORAGE_KEY) {
    if (!canReadStorage()) return new Set();

    try {
        const raw = localStorage.getItem(key);
        if (!raw) return new Set();
        const parsed = JSON.parse(raw);
        return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
        return new Set();
    }
}

function saveState(state, key = STORAGE_KEY) {
    if (!canWriteStorage()) return;

    try {
        localStorage.setItem(key, JSON.stringify([...state]));
    } catch {
        /* almacenamiento no disponible: la checklist sigue funcionando en memoria */
    }
}

/* ---------- Header, progreso y navegación ---------- */

const progressBar = $("#scroll-progress");

function onScroll() {
    const y = window.scrollY;

    const height = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = height > 0 ? Math.min(y / height, 1) : 0;
    if (progressBar) progressBar.style.width = `${ratio * 100}%`;
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const sidebar = $("#sidebar");
const navToggle = $("#nav-toggle");
const sidebarClose = $("#sidebar-close");
const sidebarScrim = $("#sidebar-scrim");

function setNav(open) {
    if (!sidebar) return;
    sidebar.classList.toggle("is-open", open);
    document.body.classList.toggle("is-sidebar-open", open);
    navToggle?.setAttribute("aria-expanded", String(open));
    navToggle?.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    if (open) sidebarClose?.focus();
}

function closeNav() {
    setNav(false);
}

let navDragStart = null;
let navDragged = false;

const resetNavDrag = () => {
    navDragStart = null;
    if (navToggle) navToggle.style.transform = "";
};

navToggle?.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    navDragStart = event.clientX;
    navDragged = false;
    try {
        navToggle.setPointerCapture(event.pointerId);
    } catch {
        /* Punteros sintéticos sin captura activa. */
    }
});

navToggle?.addEventListener("pointermove", (event) => {
    if (navDragStart === null) return;
    const delta = Math.max(event.clientX - navDragStart, 0);

    if (delta > 6) {
        navDragged = true;
        navToggle.style.transform = `translate(${Math.min(delta, 72)}px, -50%)`;
    }
    if (delta > 44) {
        setNav(true);
        resetNavDrag();
    }
});

navToggle?.addEventListener("pointerup", resetNavDrag);
navToggle?.addEventListener("pointercancel", resetNavDrag);

navToggle?.addEventListener("click", () => {
    if (navDragged) {
        navDragged = false;
        return;
    }
    setNav(!sidebar?.classList.contains("is-open"));
});

sidebarClose?.addEventListener("click", () => {
    closeNav();
    navToggle?.focus();
});

sidebarScrim?.addEventListener("click", closeNav);

$$("#nav a").forEach((link) => link.addEventListener("click", closeNav));

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
});

/* ---------- Vistas por sección ---------- */

const navLinks = $$("#nav a");
const navGroups = $$("#nav .nav__toggle").map((toggle) => {
    const sub = document.getElementById(toggle.getAttribute("aria-controls"));
    const set = (open) => {
        if (!sub) return;
        toggle.setAttribute("aria-expanded", String(open));
        sub.hidden = !open;
    };

    toggle.addEventListener("click", () => {
        set(toggle.getAttribute("aria-expanded") !== "true");
    });

    toggle.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        if (toggle.getAttribute("aria-expanded") !== "true") return;
        event.preventDefault();
        set(false);
    });

    return { toggle, sub, set };
});

const setNavGroup = (id, open) => {
    navGroups.find((group) => group.toggle.id === id)?.set(open);
};

const mainEl = $("#contenido");
const heroEl = $("#inicio");
const factsEl = $(".facts");
const tickerEl = $(".ticker");

const VIEW_LABELS = {
    inicio: "Inicio",
    historia: "Historia",
    personajes: "El reparto",
    protagonistas: "Jason y Lucía",
    leonida: "Leónida",
    ubicaciones: "Ubicaciones",
    sistemas: "Sistemas",
    "primeras-horas": "Primeras horas",
    misiones: "Misiones",
    oculto: "Oculto",
    finales: "Finales",
    progreso: "Progreso",
    trucos: "Trucos",
    trofeos: "Trofeos",
    dinero: "Dinero",
    checklist: "100%",
    actualizaciones: "Actualizaciones",
    ediciones: "Ediciones",
    cronologia: "Cronología",
    recepcion: "Recepción",
    faq: "Preguntas",
    fuentes: "Fuentes",
};

const views = [];

if (mainEl && heroEl) {
    views.push({
        id: "inicio",
        label: "Inicio",
        els: [heroEl, factsEl, tickerEl].filter(Boolean),
    });
    $$("main > section.section", mainEl).forEach((section) => {
        if (!section.id) return;
        views.push({
            id: section.id,
            label: VIEW_LABELS[section.id] ?? section.id,
            els: [section],
        });
    });
}

const viewById = new Map(views.map((view) => [view.id, view]));
const pagerEl = $("#view-pager");
let activeView = null;

const viewForElement = (element) =>
    views.find((view) => view.els.some((node) => node === element || node.contains(element)));

const scrollToElement = (element) => {
    const offset = 16;
    const top = element ? window.scrollY + element.getBoundingClientRect().top - offset : 0;
    window.scrollTo({ top: Math.max(top, 0), behavior: "instant" });
};

const renderPager = (view) => {
    if (!pagerEl) return;

    const index = views.indexOf(view);
    const previous = views[index - 1];
    const next = views[index + 1];
    pagerEl.replaceChildren();

    const meta = document.createElement("p");
    meta.className = "view-pager__meta";
    meta.textContent = `Sección ${index + 1} de ${views.length}`;

    const links = document.createElement("div");
    links.className = "view-pager__links";

    [
        { target: previous, prefix: "← ", suffix: "" },
        { target: next, prefix: "", suffix: " →" },
    ].forEach(({ target, prefix, suffix }) => {
        if (!target) {
            links.append(document.createElement("span"));
            return;
        }

        const link = document.createElement("a");
        link.className = "view-pager__link";
        link.href = `#${target.id}`;
        link.textContent = `${prefix}${target.label}${suffix}`;
        links.append(link);
    });

    pagerEl.append(meta, links);
    pagerEl.hidden = views.length < 2;
};

const showView = (view, target = null, options = {}) => {
    const changed = view !== activeView;
    activeView = view;

    views.forEach((item) => {
        item.els.forEach((node) => {
            node.hidden = item !== view;
        });
    });

    navLinks.forEach((link) => {
        const current = link.getAttribute("href") === `#${view.id}` && !link.closest(".nav__sub");
        link.classList.toggle("is-active", current);
        if (current) link.setAttribute("aria-current", "page");
        else if (!link.closest(".nav__sub")) link.removeAttribute("aria-current");
    });

    if (view.id === "misiones") {
        applyMissionsTab(getMissionsTab());
        syncMissionsHash(getMissionsTab());
        setNavGroup("nav-misiones-toggle", true);
    }

    if (view.id === "trucos") setNavGroup("nav-trucos-toggle", true);

    renderPager(view);
    scrollToElement(target && !view.els.includes(target) ? target : null);

    if (changed && options.focus) {
        const heading = view.els[0].querySelector("h1, h2");
        if (heading) {
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
        }
    }

    onScroll();
};

const route = (hash, options = {}) => {
    const id = (hash || "").replace(/^#/, "") || "inicio";
    const chapterHash = chapterHashPattern.exec(`#${id}`);

    if (chapterHash && chapterSelection[chapterHash[1]] !== Number(chapterHash[2])) {
        chapterSelection[chapterHash[1]] = Number(chapterHash[2]);
        renderType(chapterHash[1]);
    }

    const element = document.getElementById(id);
    const view = (element && viewForElement(element)) || viewById.get(id) || viewById.get("inicio");

    if (!view) return;
    showView(view, element, options);

    document.documentElement.dataset.guideRoute = "1";
    document.dispatchEvent(new CustomEvent("guide:route", { detail: { id: view.id } }));
};

document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const hash = link.getAttribute("href");
    if (!hash || hash === "#" || hash === "#contenido") return;

    if (link.dataset.missionsTab) setMissionsTab(link.dataset.missionsTab);

    const element = document.getElementById(hash.slice(1));
    if (!element) return;

    event.preventDefault();
    closeNav();
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    route(hash, { focus: true });
});

window.addEventListener("popstate", () => route(window.location.hash));
window.addEventListener("hashchange", () => route(window.location.hash));

if (views.length) document.body.classList.add("is-paged");

/* ---------- Aparición al hacer scroll ---------- */

const reveals = $$(".reveal");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
} else {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach((el) => revealObserver.observe(el));
}

/* ---------- Spoilers ---------- */

$$(".spoiler-toggle").forEach((button) => {
    const target = document.getElementById(button.dataset.spoiler);
    if (!target) return;

    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", target.id);

    button.addEventListener("click", () => {
        const open = target.hidden;
        target.hidden = !open;
        button.setAttribute("aria-expanded", String(open));
        button.textContent = open ? "Ocultar spoiler" : "Mostrar aviso con spoiler";
    });
});

/* ---------- Pestañas del panel Jason y Lucía ---------- */

const tabs = $$(".tab");
const panels = $$(".tab-panel");

if (tabs.length && panels.length === tabs.length) {
    const activateTab = (index, moveFocus = false) => {
        tabs.forEach((tab, i) => {
            const active = i === index;
            tab.classList.toggle("is-active", active);
            tab.setAttribute("aria-selected", String(active));
            tab.tabIndex = active ? 0 : -1;
            panels[i].classList.toggle("is-active", active);
            panels[i].hidden = !active;
        });
        if (moveFocus) tabs[index].focus();
    };

    activateTab(0);

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activateTab(index));

        tab.addEventListener("keydown", (event) => {
            let next = null;
            if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
            if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
            if (event.key === "Home") next = 0;
            if (event.key === "End") next = tabs.length - 1;
            if (next === null) return;
            event.preventDefault();
            activateTab(next, true);
        });
    });
}

/* ---------- Mapa completo de Leónida ---------- */

/* ---------- Mapa bajo demanda ---------- */

// El mapa pesa casi 1 MB de datos y vive muy por debajo del pliegue. Se inicia
// solo cuando el panel se acerca a la vista o si la URL apunta directamente a él.
function whenMapVisible() {
    const panel = document.getElementById("mapa");
    if (!panel) return;

    let started = false;
    const start = () => {
        if (started) return;
        started = true;
        initMapa();
    };

    const hash = window.location.hash;
    if (!("IntersectionObserver" in window) || hash === "#mapa" || hash === "#ubicaciones") {
        start();
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            observer.disconnect();
            start();
        },
        { rootMargin: "1200px 0px" }
    );
    observer.observe(panel);
}

whenMapVisible();

/* ---------- Actualizaciones: notas de parche ---------- */

const makeEl = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
};

const formatDay = (iso) => {
    const date = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat("es-ES", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(date);
};

const patchListEl = document.getElementById("patch-list");

if (patchListEl) {
    const patchStatus = document.getElementById("patches-status");
    const patches = Array.isArray(PARCHES.notas) ? PARCHES.notas : [];

    patches.forEach((patch) => {
        const item = makeEl("li", "patch");

        const head = makeEl("header", "patch__head");
        if (patch.version) head.append(makeEl("span", "patch__version", `v${patch.version}`));
        head.append(
            makeEl("span", "patch__type", patch.tipo),
            makeEl("time", "patch__date", formatDay(patch.fecha))
        );
        head.lastChild.setAttribute("datetime", patch.fecha);

        item.append(
            head,
            makeEl("h3", "patch__title", patch.titulo),
            makeEl("p", "patch__summary", patch.resumen)
        );

        if (patch.idioma === "en") {
            item.append(
                makeEl("p", "patch__official", "Texto oficial de Rockstar Support, sin traducir.")
            );
        }

        const sections = Array.isArray(patch.secciones) ? patch.secciones : [];
        if (sections.length) {
            const wrapper = makeEl("div", "patch__sections");
            sections.forEach((section, index) => {
                const points = Array.isArray(section.puntos) ? section.puntos : [];
                if (!points.length) return;

                const details = makeEl("details", "patch__section");
                details.open = index === 0;

                const summary = makeEl("summary");
                const icon = makeEl("span", "material-symbols-rounded", "expand_more");
                icon.setAttribute("aria-hidden", "true");
                summary.append(
                    icon,
                    makeEl("span", "patch__section-title", section.titulo),
                    makeEl("span", "patch__section-count", String(points.length))
                );

                const list = makeEl("ul", "patch__notes");
                points.forEach((point) => {
                    const text = typeof point === "string" ? point : point.texto;
                    if (!text) return;
                    const row = makeEl("li", null, text);
                    const subs = typeof point === "string" ? [] : point.sub;
                    if (Array.isArray(subs) && subs.length) {
                        const sublist = makeEl("ul", "patch__subnotes");
                        subs.forEach((sub) => sublist.append(makeEl("li", null, sub)));
                        row.append(sublist);
                    }
                    list.append(row);
                });

                details.append(summary, list);
                wrapper.append(details);
            });
            item.append(wrapper);
        }

        if (patch.url) {
            const source = makeEl("p", "patch__source");
            const link = makeEl("a", null, "Leer las notas completas en Rockstar Support");
            link.href = patch.url;
            link.target = "_blank";
            link.rel = "noreferrer noopener";
            source.append(link);
            item.append(source);
        }

        patchListEl.append(item);
    });

    if (patchStatus) {
        patchStatus.textContent = patches.length
            ? `${patches.length} actualizaciones · última el ${formatDay(patches[0].fecha)}`
            : "Todavía no hay notas de parche publicadas.";
    }
}

/* ---------- Actualizaciones: novedades del Newswire ---------- */

const newswireListEl = document.getElementById("newswire-list");

if (newswireListEl) {
    const newswireStatus = document.getElementById("newswire-status");
    let renderedKey = "";

    const renderNewswire = (data) => {
        const posts = Array.isArray(data?.posts) ? data.posts : [];
        newswireListEl.replaceChildren();

        if (!posts.length) {
            if (newswireStatus) newswireStatus.textContent = "Todavía no hay novedades de GTA VI.";
            return;
        }

        posts.forEach((post) => {
            const item = makeEl("li", "newswire__item");
            const link = makeEl("a", "newswire__link");
            link.href = post.url;
            link.target = "_blank";
            link.rel = "noreferrer noopener";

            if (post.image) {
                const image = document.createElement("img");
                image.src = post.image;
                image.alt = "";
                image.width = 168;
                image.height = 94;
                image.loading = "lazy";
                image.decoding = "async";
                link.append(image);
            }

            const body = makeEl("div", "newswire__body");
            const date = makeEl("time", "newswire__date", formatDay(post.date));
            date.setAttribute("datetime", post.date);
            body.append(date, makeEl("strong", "newswire__title", post.title));
            link.append(body);
            item.append(link);
            newswireListEl.append(item);
        });

        if (newswireStatus) {
            newswireStatus.textContent = `${posts.length} novedades · última el ${formatDay(posts[0].date)}`;
        }

        renderedKey = `${posts.map((post) => post.id).join("|")}@${data.updated ?? ""}`;
    };

    const checkNewswire = async () => {
        if (document.visibilityState === "hidden") return;

        try {
            const response = await fetch("./data/gta-vi/actualizaciones.json", {
                cache: "no-store",
            });
            if (!response.ok) return;

            const data = await response.json();
            const key = `${(data.posts ?? []).map((post) => post.id).join("|")}@${data.updated ?? ""}`;
            if (key !== renderedKey) renderNewswire(data);
        } catch {
            /* sin conexión: se mantiene la copia que ya está en pantalla */
        }
    };

    renderNewswire(NEWSWIRE);
    window.setInterval(checkNewswire, 5 * 60 * 1000);
    document.addEventListener("visibilitychange", checkNewswire);
}

/* ---------- Misiones: cuatro tipos, cinco capítulos ---------- */

const missionContainers = {
    principales: document.getElementById("campaign"),
    secundarias: document.getElementById("side-quests"),
    opcionales: document.getElementById("optional-quests"),
    extranos: document.getElementById("hidden-quests"),
};

const missionPickers = {
    principales: document.getElementById("chapter-picker-principales"),
    secundarias: document.getElementById("chapter-picker-secundarias"),
    opcionales: document.getElementById("chapter-picker-opcionales"),
    extranos: document.getElementById("chapter-picker-extranos"),
};

const chapterSelection = {
    principales: 1,
    secundarias: 1,
    opcionales: 2,
    extranos: 1,
};

const chapterHashPattern = /^#(principales|secundarias|opcionales|extranos)-cap-([1-5])$/;

function syncMissionsHash(type) {
    const hash = `#${type}-cap-${chapterSelection[type]}`;
    if (window.location.hash !== hash) window.history.replaceState(null, "", hash);
}

const initialChapterHash = window.location.hash.match(chapterHashPattern);
if (initialChapterHash) chapterSelection[initialChapterHash[1]] = Number(initialChapterHash[2]);
const initialMissionsTab = initialChapterHash ? initialChapterHash[1] : "principales";

const missionTabs = $$(".missions__tab");
const missionTabIds = missionTabs.map((tab) => tab.dataset.missionsTab);

const getMissionsTab = () =>
    missionTabs.find((tab) => tab.classList.contains("is-active"))?.dataset.missionsTab ??
    "principales";

function applyMissionsTab(name) {
    const index = Math.max(missionTabIds.indexOf(name), 0);

    missionTabs.forEach((tab, i) => {
        const active = i === index;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
    });

    Object.keys(missionContainers).forEach((key) => {
        const panel = document.getElementById(`panel-${key}`);
        if (!panel) return;
        const active = key === missionTabIds[index];
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
    });

    $$("#nav .nav__sub a").forEach((link) => {
        const active = link.dataset.missionsTab === missionTabIds[index];
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
}

function setMissionsTab(name) {
    applyMissionsTab(name);
}

missionTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
        applyMissionsTab(tab.dataset.missionsTab);
        syncMissionsHash(tab.dataset.missionsTab);
    });

    tab.addEventListener("keydown", (event) => {
        let next = null;
        if (event.key === "ArrowRight") next = (index + 1) % missionTabs.length;
        if (event.key === "ArrowLeft") next = (index - 1 + missionTabs.length) % missionTabs.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = missionTabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        applyMissionsTab(missionTabIds[next]);
        syncMissionsHash(missionTabIds[next]);
        missionTabs[next].focus();
    });
});

/* Ids estables por nombre: insertar una misión en medio de un capítulo ya no
   mueve las casillas guardadas. Las fichas pueden fijar su propio id en el JSON. */
const slugify = (value) =>
    String(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const stableMissionId = (prefix, mission) => {
    if (!mission.id) mission.id = `${prefix}-${slugify(mission.name)}`;
    return mission.id;
};

CHAPTERS.forEach((chapter) => {
    chapter.missions.forEach((mission) => stableMissionId("m", mission));
});

SIDE_QUESTS.forEach((quest) => {
    quest.missions.forEach((mission) => stableMissionId(`s-${quest.id}`, mission));
});

/* El prefijo "x" marca encargos, no pestaña: mover una ficha entre Extraños y
   Opcionales conserva su id y el progreso guardado sigue apuntando a ella. */
const assignErrandId = (quest) => {
    if (!quest.id) quest.id = `x-${slugify(quest.name)}`;
    if (Array.isArray(quest.missions)) {
        quest.missions.forEach((mission) => stableMissionId(quest.id, mission));
    }
};

HIDDEN_QUESTS.forEach(assignErrandId);
OPTIONAL_QUESTS.forEach(assignErrandId);

const allMissions = CHAPTERS.flatMap((chapter) => chapter.missions);

const mainMissions = allMissions.filter((mission) => !mission.opt);
const missionNumbers = new Map(mainMissions.map((mission, index) => [mission.id, index + 1]));

const doneMissions = loadState(CAMPAIGN_STORAGE_KEY);

const decisions = (() => {
    if (!canReadStorage()) return {};
    try {
        const raw = localStorage.getItem(DECISIONS_STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
        return {};
    }
})();

function saveDecisions() {
    if (!canWriteStorage()) return;
    try {
        localStorage.setItem(DECISIONS_STORAGE_KEY, JSON.stringify(decisions));
    } catch {
        /* el simulador sigue funcionando en memoria */
    }
}

/* ---------- Migración de los ids posicionales antiguos ---------- */

const LEGACY_ID_PATTERNS = [/^m\d+-\d+$/, /^s-.+-\d+$/, /^x-\d+$/];
const isLegacyMissionId = (id) => LEGACY_ID_PATTERNS.some((pattern) => pattern.test(id));

function migrateStoredProgress() {
    if (!Object.keys(LEGACY_IDS).length) return;

    const migrated = new Set();
    doneMissions.forEach((id) => {
        const next = LEGACY_IDS[id] ?? (isLegacyMissionId(id) ? null : id);
        if (next) migrated.add(next);
    });

    if ([...doneMissions].sort().join("|") !== [...migrated].sort().join("|")) {
        doneMissions.clear();
        migrated.forEach((id) => doneMissions.add(id));
        saveState(doneMissions, CAMPAIGN_STORAGE_KEY);
    }

    let decisionsChanged = false;
    Object.keys(decisions).forEach((key) => {
        const cut = key.lastIndexOf("-");
        if (cut < 0) return;

        const suffix = key.slice(cut + 1);
        if (!/^\d+$/.test(suffix)) return;

        const next = LEGACY_IDS[key.slice(0, cut)];
        if (!next) return;

        const nextKey = `${next}-${suffix}`;
        if (nextKey === key) return;

        decisions[nextKey] = decisions[key];
        delete decisions[key];
        decisionsChanged = true;
    });
    if (decisionsChanged) saveDecisions();
}

migrateStoredProgress();

const buildDecisions = (mission) => {
    const choices = MISSION_CHOICES[mission.name];

    if (!choices) {
        return makeEl(
            "p",
            "mission__linear",
            mission.pending
                ? "Decisiones sin confirmar"
                : mission.tracker
                  ? "Preparación del golpe"
                  : "Sin decisiones · misión lineal"
        );
    }

    const details = makeEl("details", "mission__choices");
    const summary = makeEl("summary", null, "Decisiones ");
    summary.append(makeEl("span", "mission__choices-count", String(choices.length)));

    const list = makeEl("div", "mission__choices-list");

    choices.forEach((decision, decisionIndex) => {
        const key = `${mission.id}-${decisionIndex}`;
        const fieldset = makeEl("fieldset", "decision");
        fieldset.append(makeEl("legend", "decision__q", decision.q));

        const options = makeEl("div", "decision__opts");

        decision.opts.forEach(([label, effect], optionIndex) => {
            const id = `decision-${key}-${optionIndex}`;
            const option = makeEl("label", "decision__option");
            option.setAttribute("for", id);

            const input = document.createElement("input");
            input.type = "radio";
            input.className = "decision__radio";
            input.name = `decision-${key}`;
            input.id = id;
            input.value = String(optionIndex);
            input.checked = decisions[key] === optionIndex;
            input.addEventListener("change", () => {
                decisions[key] = optionIndex;
                saveDecisions();
                updateSimulator();
            });

            const body = makeEl("span", "decision__body");
            body.append(
                makeEl("span", "decision__opt", label),
                makeEl("span", "decision__effect", effect)
            );

            option.append(input, body);
            options.append(option);
        });

        fieldset.append(options);
        list.append(fieldset);
    });

    details.append(summary, list);
    return details;
};

const IMPORTANT_FALLBACK_TYPE = "No te lo pierdas";

const buildImportant = (mission) => {
    const items = Array.isArray(mission.importante) ? mission.importante : [];
    if (!items.length) return null;

    const details = makeEl("details", "mission__important");
    const summary = makeEl("summary");
    const chevron = makeEl("span", "material-symbols-rounded", "expand_more");
    chevron.setAttribute("aria-hidden", "true");
    summary.append(document.createTextNode("Importante"), chevron);

    const list = makeEl("ul", "mission__important-list");
    items.forEach((item) => {
        const tipo =
            typeof item === "string"
                ? IMPORTANT_FALLBACK_TYPE
                : item.tipo || IMPORTANT_FALLBACK_TYPE;
        const texto = typeof item === "string" ? item : item.texto;
        if (!texto) return;
        const row = makeEl("li", "mission__important-item");
        row.append(
            makeEl("span", "mission__important-tipo", tipo),
            makeEl("span", "mission__important-text", texto)
        );
        list.append(row);
    });

    if (!list.children.length) return null;
    details.append(summary, list);
    return details;
};

const AVAILABILITY_STATES = {
    safe: "No perdible",
    missable: "Perdible",
    timed: "Contrarreloj",
    window: "Horario",
    warning: "Advertencia",
};

const buildAvailability = (availability) => {
    if (!availability?.texto || !AVAILABILITY_STATES[availability.estado]) return null;

    const estado = availability.estado;
    const box = makeEl("div", `availability availability--${estado}`);
    box.append(
        makeEl("span", "availability__label", "Disponibilidad"),
        makeEl("strong", "availability__state", AVAILABILITY_STATES[estado]),
        makeEl("span", "availability__text", availability.texto)
    );
    return box;
};

const buildVinculos = (vinculos) => {
    const items = Array.isArray(vinculos) ? vinculos.filter((item) => item?.texto) : [];
    if (!items.length) return null;

    const box = makeEl("div", "vinculos");
    box.append(makeEl("span", "vinculos__label", "Vínculos"));
    const list = makeEl("ul", "vinculos__list");
    items.forEach((item) => {
        const row = makeEl("li", "vinculo");
        row.append(
            makeEl("span", "vinculo__tipo", item.tipo || "Vínculo"),
            makeEl("span", "vinculo__texto", item.texto)
        );
        list.append(row);
    });
    box.append(list);
    return box;
};

const buildMissionMeta = (mission) => {
    const fragment = document.createDocumentFragment();
    const availabilityBox = buildAvailability(mission.availability);
    if (availabilityBox) fragment.append(availabilityBox);

    const vinculos = buildVinculos(mission.vinculos);
    if (vinculos) fragment.append(vinculos);

    return fragment.childNodes.length ? fragment : null;
};

const createMissionCheck = (id, item) => {
    const check = document.createElement("input");
    check.type = "checkbox";
    check.className = "mission__check";
    check.value = id;
    check.checked = doneMissions.has(id);
    check.addEventListener("change", () => {
        if (check.checked) doneMissions.add(id);
        else doneMissions.delete(id);
        item.classList.toggle("is-done", check.checked);
        saveState(doneMissions, CAMPAIGN_STORAGE_KEY);
        updateCampaignProgress();
        const article = item.closest(".chapter");
        if (article) updateChapterCount(article);
    });
    return check;
};

const buildMissionRow = (mission, number) => {
    const item = makeEl("li", "mission");
    item.dataset.mission = mission.id;
    if (doneMissions.has(mission.id)) item.classList.add("is-done");

    const num = makeEl("span", "mission__num", String(number).padStart(2, "0"));
    num.setAttribute("aria-hidden", "true");

    const body = makeEl("div", "mission__body");
    const heading = document.createElement("h3");
    const label = makeEl("label", "mission__label");
    const check = createMissionCheck(mission.id, item);

    const nameClass = mission.spoil ? "mission__name mission__name--spoil" : "mission__name";
    label.append(check, makeEl("span", nameClass, mission.name));
    heading.append(label);

    body.append(heading, makeEl("p", null, mission.desc));

    const meta = buildMissionMeta(mission);
    if (meta) body.append(meta);

    const important = buildImportant(mission);
    if (important) body.append(important);
    body.append(buildDecisions(mission));
    item.append(num, body);
    return item;
};

const progressNowEl = document.getElementById("campaign-progress-now");
const progressFillEl = document.getElementById("campaign-progress-fill");
const progressBarEl = document.getElementById("campaign-progress-bar");
const campaignProgressEl = document.getElementById("campaign-progress");
function updateCampaignProgress() {
    if (!mainMissions.length) return;

    const complete = mainMissions.filter((mission) => doneMissions.has(mission.id)).length;

    if (progressNowEl) progressNowEl.textContent = String(complete);
    if (progressFillEl) {
        progressFillEl.style.width = `${(complete / mainMissions.length) * 100}%`;
    }
    if (progressBarEl) {
        progressBarEl.setAttribute("aria-valuenow", String(complete));
        progressBarEl.setAttribute("aria-valuemax", String(mainMissions.length));
    }
    campaignProgressEl?.classList.toggle("is-complete", complete === mainMissions.length);
}

function updateChapterCount(article) {
    const countEl = article?.querySelector(".chapter__count");
    if (!countEl) return;

    const missions = $$("[data-mission]", article);
    const done = missions.filter((node) => doneMissions.has(node.dataset.mission)).length;
    const suffix = article.closest("#hidden-quests") ? "completados" : "completadas";
    countEl.textContent = `${done} de ${missions.length} ${suffix}`;
    countEl.classList.toggle("is-complete", missions.length > 0 && done === missions.length);
}

const chapterData = (type, chapter) => {
    if (type === "secundarias") {
        const chains = SIDE_QUESTS.filter(
            (quest) => Number(String(quest.chapter).split(/[–-]/)[0]) === chapter.n
        );
        const total = chains.reduce((sum, quest) => sum + quest.missions.length, 0);
        return {
            chains,
            total,
            meta: `${chains.length} ${chains.length === 1 ? "cadena" : "cadenas"} · ${total} ${total === 1 ? "misión" : "misiones"}`,
        };
    }

    if (type === "extranos") {
        const errands = HIDDEN_QUESTS.filter((quest) => Number(quest.chapter) === chapter.n);
        const total = errands.reduce(
            (sum, quest) => sum + (Array.isArray(quest.missions) ? quest.missions.length : 1),
            0
        );
        return {
            errands,
            total,
            meta: `${errands.length} ${errands.length === 1 ? "encargo" : "encargos"} · ${total} misiones`,
        };
    }

    if (type === "opcionales") {
        const missions = chapter.missions.filter((mission) => mission.opt);
        const errands = OPTIONAL_QUESTS.filter((quest) => Number(quest.chapter) === chapter.n);
        return {
            missions,
            errands,
            total: missions.length + errands.length,
            meta: [
                missions.length &&
                    `${missions.length} ${missions.length === 1 ? "misión" : "misiones"}`,
                errands.length &&
                    `${errands.length} ${errands.length === 1 ? "encargo" : "encargos"}`,
            ]
                .filter(Boolean)
                .join(" · "),
        };
    }

    const missions = chapter.missions.filter((mission) => !mission.opt);
    return {
        missions,
        total: missions.length,
        meta: `${missions.length} ${missions.length === 1 ? "misión" : "misiones"}`,
    };
};

const emptyChapterLabel = (type) =>
    ({
        principales: "Sin misiones principales en este capítulo.",
        secundarias: "Sin cadenas secundarias en este capítulo.",
        opcionales: "Sin encargos opcionales en este capítulo.",
        extranos: "Sin encargos de Extraños y locos en este capítulo.",
    })[type];

const buildCarList = (cars) => {
    const list = makeEl("ol", "mission__cars");
    cars.forEach((car) => {
        const item = makeEl("li", "mission__car");
        item.append(
            makeEl("strong", "mission__car-name", car.name),
            makeEl("span", "mission__car-place", car.lugar)
        );
        list.append(item);
    });
    return list;
};

const buildMissionEntry = (mission, index, tag = "h4") => {
    const item = makeEl("li", "mission");
    item.dataset.mission = mission.id;
    if (doneMissions.has(mission.id)) item.classList.add("is-done");

    const num = makeEl("span", "mission__num", String(index + 1).padStart(2, "0"));
    num.setAttribute("aria-hidden", "true");

    const body = makeEl("div", "mission__body");
    const heading = document.createElement(tag);
    const label = makeEl("label", "mission__label");
    label.append(
        createMissionCheck(mission.id, item),
        makeEl("span", "mission__name", mission.name)
    );
    heading.append(label);
    body.append(heading, makeEl("p", null, mission.desc));

    if (mission.place) {
        body.append(buildFactRow("Dónde", mission.place, "mission__place", null));
    }

    if (Array.isArray(mission.cars) && mission.cars.length) {
        body.append(buildCarList(mission.cars));
    }

    const important = buildImportant(mission);
    if (important) body.append(important);

    item.append(num, body);
    return item;
};

const buildQuestCard = (quest) => {
    const card = makeEl("article", "quest");
    card.id = `cadena-${quest.id}`;

    const head = makeEl("header", "quest__head");
    head.append(
        makeEl("p", "quest__kicker", `Cadena · ${quest.giver}`),
        makeEl("h4", "quest__title", quest.title),
        makeEl("p", "quest__place", quest.place),
        makeEl("p", "quest__summary", quest.summary)
    );

    const facts = makeEl("ul", "side-quest__facts");
    [
        ["Quién", quest.who],
        ["Misiones", String(quest.missions.length)],
        ["Recompensa", quest.reward],
    ].forEach(([label, value]) => {
        const fact = makeEl("li");
        fact.append(makeEl("span", null, label), makeEl("strong", null, value));
        facts.append(fact);
    });
    head.append(facts);

    const meta = buildMissionMeta(quest);
    if (meta) head.append(meta);

    const track = makeEl("ol", "mission-track");
    quest.missions.forEach((mission, index) => {
        track.append(buildMissionEntry(mission, index));
    });

    const tip = makeEl("p", "side-quest__tip");
    tip.append(makeEl("strong", null, "Aviso. "), document.createTextNode(quest.tip));

    card.append(head, track, tip);
    return card;
};

const buildFactRow = (label, value, rowClass = "errand__row", labelClass = "errand__label") => {
    const row = makeEl("p", rowClass);
    row.append(makeEl("span", labelClass, label), document.createTextNode(value));
    return row;
};

const buildErrand = (quest) => {
    const grouped = Array.isArray(quest.missions) && quest.missions.length > 0;
    const item = makeEl("li", grouped ? "errand errand--grouped" : "errand");
    if (!grouped) {
        item.dataset.mission = quest.id;
        if (doneMissions.has(quest.id)) item.classList.add("is-done");
    }

    const heading = makeEl("h4", "errand__title");
    const name = makeEl("span", "mission__name", quest.name);
    if (grouped) {
        heading.append(name);
    } else {
        const checkLabel = makeEl("label", "mission__label");
        checkLabel.append(createMissionCheck(quest.id, item), name);
        heading.append(checkLabel);
    }
    item.append(heading);

    const meta = buildMissionMeta(quest);
    if (meta) item.append(meta);

    [
        ["Dónde", quest.place],
        ["Cómo empieza", quest.start],
        ["Qué hay que hacer", quest.steps],
        ["Recompensa", quest.reward],
    ].forEach(([label, value]) => {
        if (value) item.append(buildFactRow(label, value));
    });

    const important = buildImportant(quest);
    if (important) item.append(important);

    if (grouped) {
        const track = makeEl("ol", "mission-track errand__missions");
        quest.missions.forEach((mission, index) => {
            track.append(buildMissionEntry(mission, index, "h5"));
        });
        item.append(track);
    }

    return item;
};

const buildChapterPoster = (type, chapter) => {
    const data = chapterData(type, chapter);
    const active = chapterSelection[type] === chapter.n;
    const poster = makeEl("button", `chapter-poster${active ? " is-active" : ""}`);
    poster.type = "button";
    poster.dataset.chapter = String(chapter.n);
    poster.setAttribute("aria-pressed", String(active));
    poster.setAttribute("aria-controls", missionContainers[type]?.id ?? `panel-${type}`);
    poster.setAttribute("aria-label", `Capítulo ${chapter.n}: ${chapter.title}. ${data.meta}`);

    const media = makeEl("span", "chapter-poster__media");
    const image = document.createElement("img");
    image.src = `./assets/progreso/grupo-resumen-de-la-historia-capitulo-${chapter.n}.jpg`;
    image.alt = "";
    image.width = 800;
    image.height = 800;
    image.loading = "lazy";
    image.decoding = "async";
    media.append(image);

    const body = makeEl("span", "chapter-poster__body");
    body.append(
        makeEl("span", "chapter-poster__num", `Capítulo ${String(chapter.n).padStart(2, "0")}`),
        makeEl("span", "chapter-poster__title", chapter.title),
        makeEl("span", "chapter-poster__meta", data.meta)
    );

    poster.append(media, body);
    poster.addEventListener("click", () => selectChapter(type, chapter.n));
    return poster;
};

const selectChapter = (type, chapterNumber) => {
    if (chapterSelection[type] === chapterNumber) return;
    chapterSelection[type] = chapterNumber;
    renderType(type);
    syncMissionsHash(type);
    missionPickers[type]
        ?.querySelector(`.chapter-poster[data-chapter="${chapterNumber}"]`)
        ?.focus({ preventScroll: true });
};

function renderChapterContent(type) {
    const container = missionContainers[type];
    if (!container) return;

    const chapter = CHAPTERS.find((item) => item.n === chapterSelection[type]) ?? CHAPTERS[0];
    const data = chapterData(type, chapter);

    container.replaceChildren();

    const article = makeEl("article", "chapter");
    article.id = `${type}-cap-${chapter.n}`;

    const header = makeEl("header", "chapter__head");
    const countEl = makeEl("p", "chapter__count");
    header.append(
        makeEl(
            "p",
            "chapter__kicker",
            `Capítulo ${String(chapter.n).padStart(2, "0")}${data.meta ? ` · ${data.meta}` : ""}`
        ),
        makeEl("h3", "chapter__title", chapter.title),
        makeEl("p", "chapter__place", chapter.place),
        makeEl("p", "chapter__summary", chapter.summary),
        countEl
    );
    article.append(header);

    if (!data.total) {
        countEl.remove();
        article.append(makeEl("p", "chapter__empty", emptyChapterLabel(type)));
        container.append(article);
        updateCampaignProgress();
        return;
    }

    if (type === "principales") {
        const track = makeEl("ol", "mission-track");
        data.missions.forEach((mission) => {
            track.append(buildMissionRow(mission, missionNumbers.get(mission.id)));
        });
        article.append(track);
    } else if (type === "secundarias") {
        const list = makeEl("div", "quest-list");
        data.chains.forEach((quest) => list.append(buildQuestCard(quest)));
        article.append(list);
    } else {
        if (data.missions?.length) {
            const track = makeEl("ol", "mission-track");
            data.missions.forEach((mission, index) => {
                track.append(buildMissionRow(mission, index + 1));
            });
            article.append(track);
        }
        const list = makeEl("ul", "errands");
        data.errands.forEach((quest) => list.append(buildErrand(quest)));
        article.append(list);
    }

    container.append(article);
    updateChapterCount(article);
    updateCampaignProgress();
}

function renderType(type) {
    const picker = missionPickers[type];

    if (picker) {
        picker.replaceChildren(...CHAPTERS.map((chapter) => buildChapterPoster(type, chapter)));
    }

    renderChapterContent(type);
}

const attachPickerKeyboard = (type) => {
    const picker = missionPickers[type];
    if (!picker) return;

    picker.addEventListener("keydown", (event) => {
        const posters = $$(".chapter-poster", picker);
        const current = posters.indexOf(document.activeElement);
        if (current === -1) return;

        let next = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
            next = (current + 1) % posters.length;
        }
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
            next = (current - 1 + posters.length) % posters.length;
        }
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = posters.length - 1;
        if (next === null) return;

        event.preventDefault();
        const chapterNumber = Number(posters[next].dataset.chapter);
        chapterSelection[type] = chapterNumber;
        renderType(type);
        missionPickers[type]
            ?.querySelector(`.chapter-poster[data-chapter="${chapterNumber}"]`)
            ?.focus({ preventScroll: true });
    });
};

Object.keys(missionPickers).forEach((type) => {
    attachPickerKeyboard(type);
    renderType(type);
});

/* ---------- Simulador de final ---------- */

const simEl = document.getElementById("final-sim");
const simSection = document.getElementById("misiones");

const ENDING_INFO = {
    neon: {
        tag: "Final mejor",
        title: "Dos años después",
        text: "Disparas a Méndez y nadas hasta Exit con la relación al máximo, perfiles limpios y 2.000.000 $ en Ahorros Familiares: Lucía compra la libertad de Jason y la familia se va junta.",
        anchor: "final-dos-anos",
    },
    pasajes: {
        tag: "Final bueno",
        title: "Jason asume la culpa",
        text: "El puente sale igual de bien, pero sin los 2.000.000 $: Lucía escapa, Jason va a prisión y ella lo visita con Tomás.",
        anchor: "final-culpa",
    },
    coche: {
        tag: "Final malo",
        title: "Escape fallido",
        text: "Nadas con un perfil violento: Jason sale del coche con la pistola en la mano y la policía mata a los dos.",
        anchor: "final-escape",
    },
    cartucho: {
        tag: "Final malo",
        title: "Sin rendición",
        text: "Eliges no rendirte en el puente: el coche embiste el control de carretera y los dos mueren; Tomás queda con la familia de Lucía.",
        anchor: "final-rendicion",
    },
    trato: {
        tag: "Final malo",
        title: "El trato de Méndez",
        text: "Aceptas el trato y Méndez los traiciona: se saltan el puente y el capítulo 5, y no hay escena de Cal.",
        anchor: "final-trato",
    },
    torre: {
        tag: "Fuera del puente",
        title: "Final de la azotea",
        text: "Con la relación en Not So Hot o Running on Empty la pareja no llega al puente: el capítulo termina en la torre de Giorgio Gallo, con «Defend Jason» o «Stay Down».",
        anchor: "finales",
    },
};

const SIM_RELATIONSHIPS = [
    ["running", "Running on Empty (1/4)"],
    ["notso", "Not So Hot (2/4)"],
    ["crazy", "Crazy in Love (3/4)"],
    ["hot", "Hot Together (4/4)"],
];

const SIM_PROFILES = [
    ["professional", "Profesional", true],
    ["hardened", "Endurecido", true],
    ["violent", "Violento", false],
    ["psycho", "Psicópata", false],
    ["irredeemable", "Irredimible", false],
];

const SIM_DEFAULTS = {
    relationship: "hot",
    jason: "professional",
    lucia: "professional",
    savings: 2000000,
    mendez: "shoot",
    bridge: "swim",
    exit: "press",
};

const SIM_SAVINGS_GOAL = SIMULADOR?.umbrales?.ahorros ?? 2000000;

const money = (value) => `${Math.max(0, Math.round(value)).toLocaleString("es-ES")} $`;

const cleanProfile = (value) => SIM_PROFILES.find(([id]) => id === value)?.[2] ?? false;

const simField = (label, control, hint) => {
    const field = makeEl("div", "sim__field");
    const labelEl = makeEl("label", null, label);
    labelEl.htmlFor = control.id;
    field.append(labelEl, control);
    if (hint) {
        const hintEl = makeEl("p", "sim__field-hint", hint);
        hintEl.id = `${control.id}-hint`;
        control.setAttribute("aria-describedby", hintEl.id);
        field.append(hintEl);
    }
    return field;
};

const simSelect = (key, options) => {
    const select = makeEl("select");
    select.id = `sim-${key}`;
    select.dataset.sim = key;
    options.forEach(([value, label]) => {
        const option = makeEl("option", null, label);
        option.value = value;
        select.append(option);
    });
    select.value = SIM_DEFAULTS[key];
    return select;
};

const buildSimulator = () => {
    simEl.replaceChildren();

    const head = makeEl("div", "sim__head");
    head.append(
        makeEl("p", "sim__kicker", "Simulador de final"),
        makeEl("h3", "sim__title", "¿Estás en la misión final?")
    );
    simEl.append(
        head,
        makeEl(
            "p",
            "sim__intro",
            "Responde con la partida que llevarás al último tramo y el simulador te dirá qué final te toca."
        )
    );

    const grid = makeEl("div", "sim__grid");

    const form = makeEl("form", "sim__form");
    form.id = "sim-form";
    form.noValidate = true;
    form.addEventListener("submit", (event) => event.preventDefault());

    const stateFieldset = makeEl("fieldset", "sim__fieldset");
    stateFieldset.append(makeEl("legend", "sim__legend", "Estado de la partida"));

    const savings = makeEl("input");
    savings.type = "number";
    savings.id = "sim-savings";
    savings.dataset.sim = "savings";
    savings.min = "0";
    savings.step = "10000";
    savings.inputMode = "numeric";
    savings.value = String(SIM_DEFAULTS.savings);

    stateFieldset.append(
        simField("Relación con Lucía", simSelect("relationship", SIM_RELATIONSHIPS)),
        simField("Perfil criminal de Jason", simSelect("jason", SIM_PROFILES)),
        simField("Perfil criminal de Lucía", simSelect("lucia", SIM_PROFILES)),
        simField(
            "Ahorros familiares (BuckMe)",
            savings,
            `El mejor final pide ${money(SIM_SAVINGS_GOAL)}. El efectivo del bolsillo no cuenta.`
        )
    );
    form.append(stateFieldset);

    const finalFieldset = makeEl("fieldset", "sim__fieldset");
    finalFieldset.append(makeEl("legend", "sim__legend", "Decisiones del final"));
    finalFieldset.append(
        simField(
            "En Protective Custody, con Méndez en el suelo",
            simSelect("mendez", [
                ["shoot", "Disparar a Méndez"],
                ["deal", "Aceptar el trato"],
            ])
        ),
        simField(
            "En el puente de The End of the Road",
            simSelect("bridge", [
                ["swim", "Nadar para ello"],
                ["surrender", "No rendirse"],
            ])
        ),
        simField(
            "Cuando aparece Exit en el agua",
            simSelect("exit", [
                ["press", "Pulsar Exit"],
                ["expire", "Dejarlo pasar"],
            ])
        )
    );
    form.append(finalFieldset);

    form.addEventListener("input", refreshSimulator);
    form.addEventListener("change", refreshSimulator);

    const outcome = makeEl("div", "sim__outcome");
    outcome.setAttribute("aria-live", "polite");

    grid.append(form, outcome);
    simEl.append(grid, makeEl("div", "sim__after"));
};

const readSimState = () => {
    const value = (key) => simEl.querySelector(`[data-sim="${key}"]`)?.value;
    return {
        relationship: value("relationship"),
        jason: value("jason"),
        lucia: value("lucia"),
        savings: Number(value("savings")) || 0,
        mendez: value("mendez"),
        bridge: value("bridge"),
        exit: value("exit"),
    };
};

const resolveEnding = (state) => {
    if (state.mendez === "deal") return "trato";
    if (state.bridge === "surrender") return "cartucho";
    if (!cleanProfile(state.jason) || !cleanProfile(state.lucia)) return "coche";
    if (state.exit === "expire") return "coche";
    if (state.relationship === "hot" && state.savings >= SIM_SAVINGS_GOAL) return "neon";
    if (state.relationship === "hot" || state.relationship === "crazy") return "pasajes";
    return "torre";
};

const syncSimControls = (state) => {
    const bridge = simEl.querySelector('[data-sim="bridge"]');
    const exit = simEl.querySelector('[data-sim="exit"]');
    const onBridge = state.mendez === "shoot";

    bridge.disabled = !onBridge;
    exit.disabled = !onBridge || state.bridge !== "swim";
};

function refreshSimulator() {
    if (!simEl) return;

    const state = readSimState();
    const endingKey = resolveEnding(state);
    const ending = ENDING_INFO[endingKey];
    const outcome = simEl.querySelector(".sim__outcome");
    const after = simEl.querySelector(".sim__after");

    syncSimControls(state);

    const result = makeEl("div", `sim__result is-${endingKey}`);
    result.append(
        makeEl("p", "sim__tag", ending.tag),
        makeEl("p", "sim__final", ending.title),
        makeEl("p", "sim__text", ending.text)
    );
    if (ending.anchor) {
        const link = makeEl("a", "sim__link", "Leer el final completo");
        link.href = `#${ending.anchor}`;
        result.append(link);
    }
    outcome.replaceChildren(result);

    after.replaceChildren();

    if (state.mendez === "shoot" && state.bridge === "swim") {
        const bothClean = cleanProfile(state.jason) && cleanProfile(state.lucia);
        const checks = makeEl("ul", "sim__checks");
        [
            [
                "Relación en Hot Together",
                state.relationship === "hot",
                state.relationship === "hot" ? "Sí" : "No",
            ],
            [
                "Perfiles Professional o Endurecido",
                bothClean,
                `${Number(cleanProfile(state.jason)) + Number(cleanProfile(state.lucia))}/2`,
            ],
            [
                `${money(SIM_SAVINGS_GOAL)} en Ahorros Familiares`,
                state.savings >= SIM_SAVINGS_GOAL,
                money(state.savings),
            ],
        ].forEach(([label, met, value]) => {
            const item = makeEl("li", met ? "is-met" : "is-missing");
            item.append(
                makeEl("span", "sim__check-mark", met ? "✓" : "✗"),
                makeEl("span", "sim__check-label", label),
                makeEl("strong", null, value)
            );
            checks.append(item);
        });
        after.append(checks);
    }

    const notes = [];

    if (endingKey === "trato") {
        notes.push("El trato no depende de la relación, el perfil ni los ahorros.");
    } else if (endingKey === "cartucho") {
        notes.push("No rendirse no depende de la relación, el perfil ni los ahorros.");
    } else if (endingKey === "coche") {
        notes.push(
            state.exit === "expire"
                ? "Dejar pasar Exit también acaba en escape fallido: Jason sale del coche armado."
                : "Perfil violento o irredimible: Jason sale del coche con la pistola y la policía mata a los dos."
        );
    } else if (endingKey === "torre") {
        notes.push(
            "Con Not So Hot o Running on Empty la pareja no llega al puente: el capítulo acaba en la torre de Giorgio Gallo."
        );
    } else if (endingKey === "pasajes" && state.relationship === "crazy") {
        notes.push(
            "Con Crazy in Love (3/4) y 2 M, Game8 da el final bueno; aquí se aplica el criterio conservador de 4/4."
        );
    }

    if (
        state.mendez === "shoot" &&
        state.bridge === "swim" &&
        (state.jason === "hardened" || state.lucia === "hardened")
    ) {
        notes.push(
            "Con Endurecido, algunas guías exigen Profesional; el simulador lo acepta como perfil limpio."
        );
    }

    if (notes.length) {
        after.append(
            ...notes.map((note) => {
                const paragraph = makeEl("p", "sim__note", note);
                return paragraph;
            })
        );
    }
}

const resetSimulator = () => {
    if (!simEl) return;

    simEl.querySelectorAll("[data-sim]").forEach((control) => {
        control.value = SIM_DEFAULTS[control.dataset.sim];
    });
    refreshSimulator();
};

const updateSimulator = () => refreshSimulator();

buildSimulator();
refreshSimulator();

/* ---------- Progreso y reinicio de misiones ---------- */

const resetMissions = () => {
    doneMissions.clear();
    Object.keys(decisions).forEach((key) => delete decisions[key]);

    $$(".mission__check", document.getElementById("misiones") ?? document).forEach((input) => {
        input.checked = false;
        input.closest(".mission, .errand")?.classList.remove("is-done");
    });
    $$(".chapter", document.getElementById("misiones") ?? document).forEach(updateChapterCount);
    $$(".decision__radio").forEach((input) => {
        input.checked = false;
    });

    saveState(doneMissions, CAMPAIGN_STORAGE_KEY);
    saveDecisions();
    updateCampaignProgress();
    resetSimulator();
};

document.getElementById("missions-reset")?.addEventListener("click", resetMissions);
progressResetters.push(resetMissions);
progressPersisters.push(() => {
    saveState(doneMissions, CAMPAIGN_STORAGE_KEY);
    saveDecisions();
});

const spoilerFinal = document.getElementById("spoiler-final");

if (spoilerFinal && simSection) {
    spoilerFinal.setAttribute("aria-pressed", "false");
    spoilerFinal.addEventListener("click", () => {
        const revealed = simSection.classList.toggle("is-revealed");
        spoilerFinal.setAttribute("aria-pressed", String(revealed));
        spoilerFinal.textContent = revealed
            ? "Ocultar nombre del final"
            : "Mostrar nombre del final";
    });
}

applyMissionsTab(initialMissionsTab);

/* ---------- Checklist 100% ---------- */

const list = $("#check-list");
const count = $("#check-count");
const fill = $("#check-fill");
const bar = $("#check-progress");

if (list) {
    const state = loadState();
    const detailState = loadState(DETAIL_STORAGE_KEY);
    const total = CHECKLIST.length;

    CHECKLIST.forEach((item) => {
        const li = document.createElement("li");
        li.className = "check-item";
        li.dataset.group = item.group;

        const head = document.createElement("div");
        head.className = "check-item__head";

        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = item.id;
        input.checked = state.has(item.id);

        const box = document.createElement("span");
        box.className = "check-box";
        box.setAttribute("aria-hidden", "true");

        const text = document.createElement("span");
        text.className = "check-text";

        const title = document.createElement("strong");
        title.textContent = item.title;

        const detail = document.createElement("small");
        detail.textContent = item.detail;

        text.append(title, detail);
        label.append(input, box, text);
        head.append(label);

        const subs = Array.isArray(item.items) ? item.items : [];
        const hasPanel = subs.length > 0 || item.tip || item.where;
        let panel = null;

        if (hasPanel) {
            const panelId = `check-panel-${item.id}`;
            const toggle = document.createElement("button");
            toggle.type = "button";
            toggle.className = "check-item__toggle";
            toggle.dataset.title = item.title;
            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-controls", panelId);
            toggle.setAttribute("aria-label", `Ver consejos y detalle de ${item.title}`);

            const icon = document.createElement("span");
            icon.className = "material-symbols-rounded";
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = "expand_more";
            toggle.append(icon);
            head.append(toggle);

            panel = document.createElement("div");
            panel.className = "check-item__panel";
            panel.id = panelId;
            panel.hidden = true;

            if (item.tip) {
                const tip = document.createElement("p");
                tip.className = "check-item__tip";
                tip.append(makeEl("strong", null, "Consejo. "), item.tip);
                panel.append(tip);
            }

            if (item.where) {
                const where = document.createElement("p");
                where.className = "check-item__where";
                where.append(makeEl("strong", null, "Dónde mirar. "), item.where);
                panel.append(where);
            }

            if (subs.length) {
                const sublist = document.createElement("ul");
                sublist.className = "check-sub";

                subs.forEach((sub) => {
                    const subItem = document.createElement("li");
                    const subLabel = document.createElement("label");
                    subLabel.className = "check-sub__label";

                    const subInput = document.createElement("input");
                    subInput.type = "checkbox";
                    subInput.value = sub.id;
                    subInput.checked = detailState.has(sub.id);

                    const subBox = document.createElement("span");
                    subBox.className = "check-box";
                    subBox.setAttribute("aria-hidden", "true");

                    const subText = document.createElement("span");
                    subText.className = "check-sub__text";
                    subText.append(sub.label);

                    if (sub.where) {
                        const subWhere = document.createElement("small");
                        subWhere.textContent = sub.where;
                        subText.append(subWhere);
                    }

                    subLabel.append(subInput, subBox, subText);
                    subItem.append(subLabel);
                    sublist.append(subItem);
                });

                panel.append(sublist);
            }
        }

        li.append(head);
        if (panel) li.append(panel);
        list.append(li);
    });

    const update = () => {
        const done = state.size;
        if (count) count.textContent = String(done);
        const percent = (done / total) * 100;
        if (fill) fill.style.width = `${percent}%`;
        if (bar) {
            bar.setAttribute("aria-valuenow", String(done));
            bar.setAttribute("aria-valuemax", String(total));
            bar.setAttribute("aria-valuetext", `${done} de ${total} requisitos completados`);
        }
    };

    update();

    const setChecked = (input, checked, store) => {
        input.checked = checked;
        if (checked) store.add(input.value);
        else store.delete(input.value);
    };

    list.addEventListener("change", (event) => {
        const input = event.target.closest("input[type='checkbox']");
        if (!input) return;

        const item = input.closest(".check-item");
        const parent = item?.querySelector(":scope > .check-item__head input[type='checkbox']");
        const subs = item ? $$(".check-sub input[type='checkbox']", item) : [];

        if (input.closest(".check-sub")) {
            if (input.checked) detailState.add(input.value);
            else detailState.delete(input.value);
        } else {
            if (input.checked) state.add(input.value);
            else state.delete(input.value);
        }

        if (input === parent) {
            subs.forEach((sub) => setChecked(sub, input.checked, detailState));
        } else if (parent && subs.length) {
            setChecked(
                parent,
                subs.every((sub) => sub.checked),
                state
            );
        }

        saveState(state);
        saveState(detailState, DETAIL_STORAGE_KEY);
        update();
    });

    list.addEventListener("click", (event) => {
        const toggle = event.target.closest(".check-item__toggle");
        if (!toggle) return;

        const expanded = toggle.getAttribute("aria-expanded") === "true";
        const panel = document.getElementById(toggle.getAttribute("aria-controls"));
        if (!panel) return;

        toggle.setAttribute("aria-expanded", String(!expanded));
        toggle.setAttribute(
            "aria-label",
            `${expanded ? "Ver" : "Ocultar"} consejos y detalle de ${toggle.dataset.title}`
        );
        panel.hidden = expanded;
    });

    const reset = () => {
        state.clear();
        detailState.clear();
        saveState(state);
        saveState(detailState, DETAIL_STORAGE_KEY);
        $$("input[type='checkbox']", list).forEach((input) => {
            input.checked = false;
        });
        update();
    };

    $("#check-reset")?.addEventListener("click", reset);

    $$(".checklist__filters .chip").forEach((chip) => {
        chip.addEventListener("click", () => {
            $$(".checklist__filters .chip").forEach((other) => {
                other.classList.toggle("is-active", other === chip);
            });

            const filter = chip.dataset.filter;
            $$(".check-item", list).forEach((item) => {
                item.hidden = filter !== "all" && item.dataset.group !== filter;
            });
        });
    });

    progressResetters.push(reset);

    progressPersisters.push(() => {
        saveState(state);
        saveState(detailState, DETAIL_STORAGE_KEY);
    });
}

/* ---------- Consentimiento de almacenamiento ---------- */

const storageBanner = $("#storage-banner");
const storageOpen = $("#storage-open");
const storageAccept = $("#storage-accept");
const storageDelete = $("#storage-delete");
const storageClose = $("#storage-close");
const storageActions = $("#storage-actions");
const storageConfirm = $("#storage-confirm");
const storageConfirmText = $("#storage-confirm-text");
const storageConfirmDelete = $("#storage-confirm-delete");
const storageCancel = $("#storage-cancel");
const storageStatus = $("#storage-status");

const plural = (count, singular, pluralForm) => `${count} ${count === 1 ? singular : pluralForm}`;

const countSavedProgress = () => {
    const store = getStore();
    const empty = {
        checklist: 0,
        campaign: 0,
        places: 0,
        trophies: 0,
        decisions: 0,
        platform: "",
    };
    if (!store) return empty;

    try {
        const checklist = JSON.parse(store.getItem(STORAGE_KEY) ?? "[]");
        const campaign = JSON.parse(store.getItem(CAMPAIGN_STORAGE_KEY) ?? "[]");
        const places = JSON.parse(store.getItem(MAP_VISITED_KEY) ?? "[]");
        const trophies = JSON.parse(store.getItem(TROPHIES_STORAGE_KEY) ?? "[]");
        const decisions = JSON.parse(store.getItem(DECISIONS_STORAGE_KEY) ?? "{}");
        const platform = store.getItem(PLATFORM_STORAGE_KEY);
        return {
            checklist: Array.isArray(checklist) ? checklist.length : 0,
            campaign: Array.isArray(campaign) ? campaign.length : 0,
            places: Array.isArray(places) ? places.length : 0,
            trophies: Array.isArray(trophies) ? trophies.length : 0,
            decisions:
                decisions && typeof decisions === "object" && !Array.isArray(decisions)
                    ? Object.keys(decisions).length
                    : 0,
            platform: typeof platform === "string" ? platform : "",
        };
    } catch {
        return empty;
    }
};

const savedPieces = (saved) => {
    const pieces = [
        `${plural(saved.checklist, "requisito", "requisitos")} de la checklist`,
        `${plural(saved.campaign, "misión", "misiones")} de Misiones`,
        `${plural(saved.trophies, "trofeo", "trofeos")}`,
        `${plural(saved.places, "lugar", "lugares")} del mapa`,
    ];
    if (saved.platform) pieces.push("la consola elegida en Trucos");
    if (saved.decisions)
        pieces.push(`${plural(saved.decisions, "decisión", "decisiones")} del simulador`);
    return pieces;
};

const joinPieces = (pieces) =>
    pieces.length < 2
        ? pieces[0]
        : `${pieces.slice(0, -1).join(", ")} y ${pieces[pieces.length - 1]}`;

const hasSavedProgress = (saved) =>
    Boolean(
        saved.checklist ||
        saved.campaign ||
        saved.places ||
        saved.trophies ||
        saved.decisions ||
        saved.platform
    );

const consentMessage = () => {
    const status = consentStatus();
    const saved = countSavedProgress();

    if (status === "unavailable") {
        return "Este navegador bloquea el almacenamiento local: el progreso no se puede guardar.";
    }
    if (status === "granted") {
        return `Guardado activo: ${joinPieces(savedPieces(saved))}.`;
    }
    if (status === "denied") {
        return "Guardado desactivado y datos eliminados. Las marcas de esta visita no se guardarán.";
    }
    if (hasSavedProgress(saved)) {
        return `Quedan guardados de una visita anterior: ${joinPieces(savedPieces(saved))}. Acepta para seguir guardando.`;
    }
    return "Todavía no has aceptado el guardado. Puedes seguir marcando casillas, trofeos y lugares, pero se perderán al cerrar.";
};

const updateStorageBanner = (message = consentMessage()) => {
    if (!storageBanner) return;

    const status = consentStatus();
    if (storageStatus) storageStatus.textContent = message;

    if (storageAccept) {
        storageAccept.hidden = status === "granted" || status === "unavailable";
        storageAccept.textContent = status === "denied" ? "Activar guardado" : "Aceptar y guardar";
    }

    if (storageDelete) storageDelete.hidden = status === "unavailable";

    if (storageOpen) {
        const labels = {
            granted: "Datos y privacidad: guardado activo",
            denied: "Datos y privacidad: guardado desactivado",
            pending: "Datos y privacidad: pendiente de aceptar",
            unavailable: "Datos y privacidad: sin almacenamiento",
        };
        storageOpen.setAttribute("aria-label", labels[status]);
    }
};

const resetStorageConfirm = () => {
    if (storageConfirm) storageConfirm.hidden = true;
    if (storageActions) storageActions.hidden = false;
};

function openStorageBanner(focus = true) {
    if (!storageBanner) return;

    resetStorageConfirm();
    storageBanner.hidden = false;
    storageOpen?.setAttribute("aria-expanded", "true");
    updateStorageBanner();

    if (focus) {
        const first = storageAccept && !storageAccept.hidden ? storageAccept : storageClose;
        first?.focus();
    }
}

function closeStorageBanner() {
    if (!storageBanner) return;

    storageBanner.hidden = true;
    storageOpen?.setAttribute("aria-expanded", "false");
    resetStorageConfirm();
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && storageBanner && !storageBanner.hidden) {
        closeStorageBanner();
        storageOpen?.focus();
    }
});

storageOpen?.addEventListener("click", () => {
    if (!storageBanner) return;
    if (storageBanner.hidden) openStorageBanner();
    else closeStorageBanner();
});

storageClose?.addEventListener("click", closeStorageBanner);

storageAccept?.addEventListener("click", () => {
    const store = getStore();
    if (!store) return;

    try {
        store.setItem(CONSENT_KEY, "granted");
    } catch {
        return;
    }

    progressPersisters.forEach((persist) => persist());
    resetStorageConfirm();
    updateStorageBanner(
        "Guardado activado. A partir de ahora tus marcas se conservan en este navegador."
    );
});

storageDelete?.addEventListener("click", () => {
    const saved = countSavedProgress();

    if (storageConfirmText) {
        storageConfirmText.textContent = hasSavedProgress(saved)
            ? `Se borrarán ${joinPieces(savedPieces(saved))}. No se puede deshacer.`
            : "Todavía no hay datos guardados. Al continuar, el guardado queda desactivado y no se guardará nada en este navegador.";
    }

    if (storageActions) storageActions.hidden = true;
    if (storageConfirm) storageConfirm.hidden = false;
    storageConfirmDelete?.focus();
});

storageCancel?.addEventListener("click", () => {
    resetStorageConfirm();
    const first = storageDelete && !storageDelete.hidden ? storageDelete : storageClose;
    first?.focus();
});

storageConfirmDelete?.addEventListener("click", () => {
    const store = getStore();

    if (store) {
        try {
            store.removeItem(STORAGE_KEY);
            store.removeItem(DETAIL_STORAGE_KEY);
            store.removeItem(CAMPAIGN_STORAGE_KEY);
            store.removeItem(MAP_VISITED_KEY);
            store.removeItem(TROPHIES_STORAGE_KEY);
            store.removeItem(PLATFORM_STORAGE_KEY);
            store.removeItem(DECISIONS_STORAGE_KEY);
            store.removeItem(CONSENT_KEY);
            store.setItem(CONSENT_KEY, "denied");
        } catch {
            /* sin almacenamiento que borrar */
        }
    }

    progressResetters.forEach((reset) => reset());
    window.dispatchEvent(new Event("gta:datos-borrados"));
    resetStorageConfirm();
    updateStorageBanner(
        "Datos borrados. El guardado queda desactivado y las marcas empiezan de cero."
    );
});

if (storageBanner) {
    $$("a", storageBanner).forEach((link) => link.addEventListener("click", closeStorageBanner));
    updateStorageBanner();

    if (consentStatus() === "pending") {
        window.setTimeout(() => {
            if (storageBanner.hidden) openStorageBanner(false);
        }, 900);
    }
}

/* ---------- Arranque de la vista ---------- */

// Se resuelve al final, cuando Misiones y Progreso ya han creado sus anclas.
if (views.length) route(window.location.hash, { focus: false });
