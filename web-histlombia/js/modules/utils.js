export function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

export function easeOutCubic(progress) {
    const clamped = clamp(progress, 0, 1);
    return 1 - (1 - clamped) ** 3;
}

export function prefersReducedMotion() {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function formatNumber(value) {
    return new Intl.NumberFormat("es-CO").format(value);
}
