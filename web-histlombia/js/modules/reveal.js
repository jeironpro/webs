import { prefersReducedMotion } from "./utils.js";

const REVEAL_SELECTOR = ".reveal";

const VISIBLE_CLASS = "is-visible";

const ROOT_MARGIN = "0px 0px -8% 0px";

const THRESHOLD = 0.08;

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
