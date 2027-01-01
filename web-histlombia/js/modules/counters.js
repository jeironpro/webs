import { easeOutCubic, formatNumber, prefersReducedMotion } from "./utils.js";

const COUNTER_SELECTOR = "[data-counter]";

const DURATION_MS = 1600;

const THRESHOLD = 0.45;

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
