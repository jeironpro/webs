/** Selector de los botones que abren una lámina. */
const TRIGGER_SELECTOR = "[data-lightbox-src]";
/** Selector del diálogo visor. */
const DIALOG_SELECTOR = "[data-lightbox]";
/** Selector de la imagen dentro del visor. */
const IMAGE_SELECTOR = "[data-lightbox-img]";
/** Selector del pie de foto dentro del visor. */
const CAPTION_SELECTOR = "[data-lightbox-caption]";
/** Selector del botón de cierre. */
const CLOSE_SELECTOR = "[data-lightbox-close]";

/**
 * Abre las láminas de la galería en un <dialog> modal (lightbox nativo y accesible).
 * El contenido se asigna con textContent y atributos, nunca con HTML sin sanitizar.
 */
export function initLightbox() {
    const dialog = document.querySelector(DIALOG_SELECTOR);
    const triggers = Array.from(document.querySelectorAll(TRIGGER_SELECTOR));

    if (!dialog || typeof dialog.showModal !== "function" || triggers.length === 0) {
        return;
    }

    const image = dialog.querySelector(IMAGE_SELECTOR);
    const caption = dialog.querySelector(CAPTION_SELECTOR);
    const closeButton = dialog.querySelector(CLOSE_SELECTOR);

    if (!image || !caption || !closeButton) {
        return;
    }

    triggers.forEach((trigger) => {
        trigger.addEventListener("click", () => {
            const source = trigger.dataset.lightboxSrc;
            if (!source) {
                return;
            }
            const text = trigger.dataset.lightboxCaption ?? "";
            image.setAttribute("src", source);
            image.setAttribute("alt", text);
            caption.textContent = text;
            if (!dialog.open) {
                dialog.showModal();
            }
        });
    });

    closeButton.addEventListener("click", () => {
        dialog.close();
    });

    // Un clic sobre el fondo oscuro (el propio diálogo, fuera de la figura) cierra el visor.
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
}
