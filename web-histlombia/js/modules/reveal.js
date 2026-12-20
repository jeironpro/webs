import { prefersReducedMotion } from "./utils.js";

/** Selector de los elementos que aparecen al hacer scroll. */
const REVEAL_SELECTOR = ".reveal";
/** Clase que hace visible un elemento. */
const VISIBLE_CLASS = "is-visible";
/** Margen inferior para adelantar la aparición antes de que el elemento entre del todo. */
const ROOT_MARGIN = "0px 0px -8% 0px";
/** Porcentaje mínimo visible para disparar la animación. */
const THRESHOLD = 0.08;

/**
 * Añade la clase de visibilidad cuando cada bloque entra en pantalla.
 * Si no hay soporte de IntersectionObserver o se prefiere movimiento reducido,
 * todo se muestra de inmediato.
 */
export function initReveal() {
    const elements = Array.from(document.querySelectorAll(REVEAL_SELECTOR));
    if (elements.length === 0) {
        return;
    }

    const showAll = () => {
        elements.forEach((element) => element.classList.add(VISIBLE_CLASS));
    };

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
        showAll();
        return;
    }

    const observer = new IntersectionObserver(
        (entries, currentObserver) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }
                entry.target.classList.add(VISIBLE_CLASS);
                currentObserver.unobserve(entry.target);
            });
        },
        { rootMargin: ROOT_MARGIN, threshold: THRESHOLD }
    );

    elements.forEach((element) => observer.observe(element));
}
