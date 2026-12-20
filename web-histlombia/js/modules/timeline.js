import { ALL_CATEGORY, CATEGORY_LABELS, filterItems } from "./filter.js";

/** Selector de la lista de la cronología. */
const TIMELINE_SELECTOR = "[data-timeline]";
/** Selector de los botones de filtro. */
const FILTER_SELECTOR = "[data-filter]";
/** Selector del texto de estado accesible. */
const STATUS_SELECTOR = "[data-timeline-status]";
/** Clase del chip activo. */
const ACTIVE_CHIP_CLASS = "is-active";

/**
 * Conecta los chips de filtro con los hitos de la cronología.
 * Oculta los hitos que no coinciden y actualiza el estado para lectores de pantalla.
 */
export function initTimeline() {
    const list = document.querySelector(TIMELINE_SELECTOR);
    const chips = Array.from(document.querySelectorAll(FILTER_SELECTOR));
    const status = document.querySelector(STATUS_SELECTOR);

    if (!list || chips.length === 0) {
        return;
    }

    // Cada hijo de la lista es un hito con sus categorías en data-categories.
    const items = Array.from(list.children).map((element) => ({
        element,
        categories: (element.dataset.categories ?? "").split(" ").filter(Boolean),
    }));

    /**
     * Aplica un filtro: muestra los hitos que coinciden y marca el chip activo.
     * @param {string} category Categoría elegida o ALL_CATEGORY.
     */
    const applyFilter = (category) => {
        const visibleItems = filterItems(items, category);
        const visibleElements = new Set(visibleItems.map((item) => item.element));

        items.forEach(({ element }) => {
            element.hidden = !visibleElements.has(element);
        });

        chips.forEach((chip) => {
            const isActive = chip.dataset.filter === category;
            chip.classList.toggle(ACTIVE_CHIP_CLASS, isActive);
            chip.setAttribute("aria-pressed", String(isActive));
        });

        if (status) {
            if (category === ALL_CATEGORY) {
                status.textContent = `Mostrando los ${items.length} hitos del archivo.`;
            } else {
                const label = CATEGORY_LABELS[category] ?? category;
                status.textContent = `Mostrando ${visibleItems.length} de ${items.length} hitos · ${label}.`;
            }
        }
    };

    chips.forEach((chip) => {
        chip.addEventListener("click", () => {
            applyFilter(chip.dataset.filter ?? ALL_CATEGORY);
        });
    });
}
