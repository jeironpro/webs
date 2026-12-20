/**
 * Utilidades numéricas y de preferencias compartidas por los módulos de la página.
 */

/**
 * Acota un número al rango [min, max].
 * @param {number} value Valor original.
 * @param {number} min Límite inferior.
 * @param {number} max Límite superior.
 * @returns {number} Valor acotado.
 */
export function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * Curva de aceleración suave para los contadores animados.
 * @param {number} progress Avance normalizado entre 0 y 1.
 * @returns {number} Valor suavizado.
 */
export function easeOutCubic(progress) {
    const clamped = clamp(progress, 0, 1);
    return 1 - (1 - clamped) ** 3;
}

/**
 * Indica si el usuario pidió reducir el movimiento en su sistema operativo.
 * @returns {boolean} Verdadero si debe reducirse el movimiento.
 */
export function prefersReducedMotion() {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Formatea un número con separadores de miles en español de Colombia.
 * Ejemplo: 46612 -> "46.612".
 * @param {number} value Número a formatear.
 * @returns {string} Texto formateado.
 */
export function formatNumber(value) {
    return new Intl.NumberFormat("es-CO").format(value);
}
