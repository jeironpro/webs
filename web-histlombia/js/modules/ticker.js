/** Selector de la cinta de hitos. */
const TICKER_SELECTOR = "[data-ticker]";
/** Selector del grupo de elementos que se duplica. */
const GROUP_SELECTOR = ".ticker__group";

/**
 * Duplica el contenido de la cinta de hitos para que el bucle infinito no tenga saltos.
 * El contenedor es decorativo (aria-hidden), así que la copia no molesta a lectores de pantalla.
 */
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
