const TRIGGER_SELECTOR = "[data-lightbox-src]";

const DIALOG_SELECTOR = "[data-lightbox]";

const IMAGE_SELECTOR = "[data-lightbox-img]";

const CAPTION_SELECTOR = "[data-lightbox-caption]";

const CLOSE_SELECTOR = "[data-lightbox-close]";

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

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
}
