const TICKER_SELECTOR = "[data-ticker]";

const GROUP_SELECTOR = ".ticker__group";

export function initTicker() {
    document.querySelectorAll(TICKER_SELECTOR).forEach((track) => {
        const group = track.querySelector(GROUP_SELECTOR);
        if (!group) {
            return;
        }
        const clone = group.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.append(clone);
    });
}
