import { easeOutCubic, formatNumber, prefersReducedMotion } from "./utils.js";

/** Selector de los números animados. */
const COUNTER_SELECTOR = "[data-counter]";
/** Duración de la animación de conteo en milisegundos. */
const DURATION_MS = 1600;
/** Porcentaje visible del número para empezar a contar. */
const THRESHOLD = 0.45;

/**
 * Anima un contador desde 0 hasta su valor objetivo.
 * @param {HTMLElement} element Elemento cuyo textContent se actualiza.
 * @param {number} target Valor final.
 */
function animateCounter(element, target) {
    const startTime = performance.now();

    const step = (now) => {
        const progress = Math.min((now - startTime) / DURATION_MS, 1);
        const currentValue = Math.round(target * easeOutCubic(progress));
        element.textContent = formatNumber(currentValue);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };

    window.requestAnimationFrame(step);
}

/**
 * Inicializa los contadores de cifras: cuentan una sola vez al entrar en pantalla.
 */
export function initCounters() {
    const elements = Array.from(document.querySelectorAll(COUNTER_SELECTOR));
    if (elements.length === 0) {
        return;
    }

    const readTarget = (element) => Number.parseInt(element.dataset.counter ?? "0", 10) || 0;

    const showFinalValues = () => {
        elements.forEach((element) => {
            element.textContent = formatNumber(readTarget(element));
        });
    };

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
        showFinalValues();
        return;
    }

    const observer = new IntersectionObserver(
        (entries, currentObserver) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }
                const element = entry.target;
                animateCounter(element, readTarget(element));
                currentObserver.unobserve(element);
            });
        },
        { threshold: THRESHOLD }
    );

    elements.forEach((element) => {
        element.textContent = formatNumber(0);
        observer.observe(element);
    });
}
