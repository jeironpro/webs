import { ALL_CATEGORY, CATEGORY_LABELS, filterItems } from "./filter.js";

const TIMELINE_SELECTOR = "[data-timeline]";

const FILTER_SELECTOR = "[data-filter]";

const STATUS_SELECTOR = "[data-timeline-status]";

const ACTIVE_CHIP_CLASS = "is-active";

export function initTimeline() {
    const list = document.querySelector(TIMELINE_SELECTOR);
    const chips = Array.from(document.querySelectorAll(FILTER_SELECTOR));
    const status = document.querySelector(STATUS_SELECTOR);

    if (!list || chips.length === 0) {
        return;
    }

    const items = Array.from(list.children).map((element) => ({
        element,
        categories: (element.dataset.categories ?? "").split(" ").filter(Boolean),
    }));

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
