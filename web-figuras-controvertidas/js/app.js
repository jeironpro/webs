import { FIGURES, TOTAL_FIGURES } from "./data.js";

const ROUTE_PREFIX = "#/figura/";
const ROUTE_PATTERN = /^#\/figura\/(\d+)$/;
const DEFAULT_TITLE = "Figuras controvertidas · Archivo histórico";
const ICON_CLASS = "material-symbols-outlined";
const ARIA_HIDDEN = "aria-hidden";
const ARIA_LABEL = "aria-label";
const TRUE_ATTRIBUTE = "true";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const elements = {
    grid: document.getElementById("ranking-grid"),
    resultsCount: document.getElementById("results-count"),
    emptyResults: document.getElementById("empty-results"),
    searchInput: document.getElementById("search"),
    hero: document.getElementById("inicio"),
    notice: document.getElementById("notice"),
    method: document.getElementById("metodologia"),
    rankingView: document.getElementById("ranking"),
    rankingTitle: document.getElementById("ranking-title"),
    detailView: document.getElementById("detail-view"),
    detailPosition: document.getElementById("dossier-position"),
    detailEyebrow: document.getElementById("dossier-eyebrow"),
    detailName: document.getElementById("dossier-name"),
    detailFullName: document.getElementById("dossier-fullname"),
    detailRank: document.getElementById("dossier-rank"),
    detailWatermark: document.getElementById("dossier-watermark"),
    detailPortrait: document.getElementById("dossier-portrait"),
    detailFlag: document.getElementById("dossier-flag"),
    detailCountry: document.getElementById("dossier-country"),
    detailYears: document.getElementById("dossier-years"),
    detailBio: document.getElementById("dossier-bio"),
    detailDeeds: document.getElementById("dossier-deeds"),
    detailSource: document.getElementById("dossier-source"),
    detailPrev: document.getElementById("dossier-prev"),
    detailPrevName: document.getElementById("dossier-prev-name"),
    detailNext: document.getElementById("dossier-next"),
    detailNextName: document.getElementById("dossier-next-name"),
};

/*
 * Índice de búsqueda normalizado (sin tildes ni mayúsculas) para filtrar
 * por nombre, nombre completo o país sin recorrer el DOM.
 */
const searchIndex = FIGURES.map((figure) => ({
    figure,
    key: normalizeText(`${figure.name} ${figure.fullName} ${figure.country}`),
}));

let wasShowingDetail = false;

function normalizeText(value) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function formatRank(rank) {
    return String(rank).padStart(2, "0");
}

function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) {
        element.className = className;
    }
    if (text !== undefined) {
        element.textContent = text;
    }
    return element;
}

function createImage(source, altText, className) {
    const image = document.createElement("img");
    image.src = source;
    image.alt = altText;
    image.className = className;
    image.loading = "lazy";
    image.decoding = "async";
    return image;
}

function createIcon(name, className) {
    const icon = createElement("span", `${ICON_CLASS} ${className}`, name);
    icon.setAttribute(ARIA_HIDDEN, TRUE_ATTRIBUTE);
    return icon;
}

function buildCard(figure, index) {
    const item = createElement("li", "ranking__item");
    const link = createElement("a", "figure-card");
    link.href = `${ROUTE_PREFIX}${figure.rank}`;
    link.setAttribute(
        ARIA_LABEL,
        `Abrir expediente ${figure.rank}: ${figure.name}, ${figure.country}`
    );
    link.style.setProperty("--card-index", String(index));

    const media = createElement("span", "figure-card__media");
    const portrait = createImage(figure.image, `Retrato de ${figure.name}`, "figure-card__img");
    const flag = createImage(figure.flagImage, `Bandera de ${figure.country}`, "figure-card__flag");
    const rank = createElement("span", "figure-card__rank", formatRank(figure.rank));
    rank.setAttribute(ARIA_HIDDEN, TRUE_ATTRIBUTE);
    media.append(portrait, flag, rank);

    const body = createElement("span", "figure-card__body");
    const name = createElement("span", "figure-card__name", figure.name);
    const meta = createElement("span", "figure-card__meta", `${figure.country} · ${figure.years}`);
    const callToAction = createElement("span", "figure-card__cta");
    const callToActionText = createElement("span", "", "Abrir expediente");
    callToAction.append(callToActionText, createIcon("arrow_forward", "figure-card__cta-icon"));
    body.append(name, meta, callToAction);

    link.append(media, body);
    item.append(link);
    return item;
}

function renderCards(figures) {
    const fragment = document.createDocumentFragment();
    figures.forEach((figure, index) => {
        fragment.append(buildCard(figure, index));
    });
    elements.grid.replaceChildren(fragment);

    const isEmpty = figures.length === 0;
    elements.grid.hidden = isEmpty;
    elements.emptyResults.hidden = !isEmpty;
    elements.resultsCount.textContent =
        figures.length === TOTAL_FIGURES
            ? `${TOTAL_FIGURES} expedientes en el archivo`
            : `${figures.length} de ${TOTAL_FIGURES} expedientes`;
}

function filterFigures(rawQuery) {
    const tokens = normalizeText(rawQuery).split(/\s+/).filter(Boolean);
    if (tokens.length === 0) {
        return FIGURES;
    }
    return searchIndex
        .filter(({ key }) => tokens.every((token) => key.includes(token)))
        .map(({ figure }) => figure);
}

function handleSearch() {
    renderCards(filterFigures(elements.searchInput.value));
}

function parseFigureRank(hash) {
    const match = ROUTE_PATTERN.exec(hash);
    return match === null ? null : Number(match[1]);
}

function findFigure(rank) {
    return FIGURES.find((figure) => figure.rank === rank) ?? null;
}

function setPagerLink(link, nameElement, figure, directionLabel) {
    link.href = `${ROUTE_PREFIX}${figure.rank}`;
    link.setAttribute(ARIA_LABEL, `${directionLabel}: expediente ${figure.rank}, ${figure.name}`);
    nameElement.textContent = figure.name;
}

function populateDetail(figure) {
    const index = FIGURES.indexOf(figure);
    const previousFigure = FIGURES[(index - 1 + TOTAL_FIGURES) % TOTAL_FIGURES];
    const nextFigure = FIGURES[(index + 1) % TOTAL_FIGURES];
    const rankLabel = formatRank(figure.rank);

    elements.detailPosition.textContent = `Posición ${rankLabel} de ${TOTAL_FIGURES}`;
    elements.detailEyebrow.textContent = `Expediente Nº ${rankLabel} · Archivo histórico`;
    elements.detailName.textContent = figure.name;
    elements.detailFullName.textContent = figure.fullName === figure.name ? "" : figure.fullName;
    elements.detailRank.textContent = `Nº ${rankLabel}`;
    elements.detailWatermark.textContent = rankLabel;
    elements.detailPortrait.src = figure.image;
    elements.detailPortrait.alt = `Retrato de ${figure.name}`;
    elements.detailFlag.src = figure.flagImage;
    elements.detailFlag.alt = `Bandera de ${figure.country}`;
    elements.detailCountry.textContent = figure.country;
    elements.detailYears.textContent = figure.years;
    elements.detailBio.textContent = figure.bio;

    const deeds = figure.deeds.map((deed) => createElement("li", "", deed));
    elements.detailDeeds.replaceChildren(...deeds);

    if (figure.source) {
        elements.detailSource.href = figure.source;
        elements.detailSource.hidden = false;
    } else {
        elements.detailSource.hidden = true;
    }

    setPagerLink(elements.detailPrev, elements.detailPrevName, previousFigure, "Anterior");
    setPagerLink(elements.detailNext, elements.detailNextName, nextFigure, "Siguiente");

    elements.hero.hidden = true;
    elements.notice.hidden = true;
    elements.method.hidden = true;
    elements.rankingView.hidden = true;
    elements.detailView.hidden = false;
    document.title = `${figure.name} — Archivo histórico`;
    window.scrollTo({ top: 0, behavior: "auto" });
    elements.detailName.focus({ preventScroll: true });
}

function showRanking() {
    const shouldFocusTitle = wasShowingDetail;
    wasShowingDetail = false;
    elements.detailView.hidden = true;
    elements.hero.hidden = false;
    elements.notice.hidden = false;
    elements.method.hidden = false;
    elements.rankingView.hidden = false;
    document.title = DEFAULT_TITLE;
    if (shouldFocusTitle) {
        elements.rankingTitle.setAttribute("tabindex", "-1");
        elements.rankingTitle.focus({ preventScroll: true });
    }
}

function scrollToHashTarget() {
    const targetId = decodeURIComponent(window.location.hash.slice(1));
    if (!targetId) {
        return;
    }
    const target = document.getElementById(targetId);
    if (target === null) {
        return;
    }
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
    });
}

function handleRoute() {
    const rank = parseFigureRank(window.location.hash);
    const figure = rank === null ? null : findFigure(rank);

    if (figure !== null) {
        wasShowingDetail = true;
        populateDetail(figure);
        return;
    }

    showRanking();
    scrollToHashTarget();
}

elements.searchInput.addEventListener("input", handleSearch);
window.addEventListener("hashchange", handleRoute);

document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
});

renderCards(FIGURES);
handleRoute();
