import { prefersReducedMotion } from "./utils.js";

const PARALLAX_SELECTOR = "[data-parallax]";

const TILT_SELECTOR = "[data-tilt]";

const MAX_TILT_DEG = 2.5;

const NO_TRANSFORM = "";

export function initParallax() {
    const elements = Array.from(document.querySelectorAll(PARALLAX_SELECTOR));
    if (elements.length === 0 || prefersReducedMotion()) {
        return;
    }

    const layers = elements.map((element) => ({
        element,
        speed: Number.parseFloat(element.dataset.speed ?? "0.1"),
        anchor: element.dataset.anchor === "parent" ? element.parentElement : null,
        baseTop: 0,
        height: 0,
    }));

    let ticking = false;

    const measure = () => {
        layers.forEach((layer) => {
            if (layer.anchor) {
                return;
            }
            const previous = layer.element.style.transform;
            layer.element.style.transform = NO_TRANSFORM;
            const rect = layer.element.getBoundingClientRect();
            layer.baseTop = rect.top + window.scrollY;
            layer.height = rect.height;
            layer.element.style.transform = previous;
        });
    };

    const render = () => {
        const viewportHeight = window.innerHeight;
        layers.forEach((layer) => {
            const rect = layer.anchor
                ? layer.anchor.getBoundingClientRect()
                : {
                      top: layer.baseTop - window.scrollY,
                      height: layer.height,
                  };

            if (rect.top > viewportHeight * 1.6 || rect.top + rect.height < -viewportHeight * 0.6) {
                return;
            }

            const center = rect.top + rect.height / 2;
            const distanceFromCenter = center - viewportHeight / 2;
            const offset = -distanceFromCenter * layer.speed;
            layer.element.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
        });
        ticking = false;
    };

    const requestRender = () => {
        if (ticking) {
            return;
        }
        ticking = true;
        window.requestAnimationFrame(render);
    };

    const handleResize = () => {
        measure();
        requestRender();
    };

    window.addEventListener("scroll", requestRender, { passive: true });
    window.addEventListener("resize", handleResize);
    window.addEventListener("load", handleResize, { once: true });
    measure();
    render();
}

export function initHeroTilt() {
    const content = document.querySelector(TILT_SELECTOR);
    if (!content || prefersReducedMotion()) {
        return;
    }
    const isCoarsePointer = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    if (isCoarsePointer) {
        return;
    }
    const hero = content.closest(".hero");
    if (!hero) {
        return;
    }

    hero.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") {
            return;
        }
        const rect = hero.getBoundingClientRect();
        const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
        const relativeY = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateY = relativeX * MAX_TILT_DEG;
        const rotateX = -relativeY * MAX_TILT_DEG;
        content.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });

    hero.addEventListener("pointerleave", () => {
        content.style.transform = NO_TRANSFORM;
    });
}
