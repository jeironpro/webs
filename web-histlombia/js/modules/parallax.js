import { prefersReducedMotion } from "./utils.js";

/** Selector de los elementos con parallax. */
const PARALLAX_SELECTOR = "[data-parallax]";
/** Selector del contenido con inclinación suave en la portada. */
const TILT_SELECTOR = "[data-tilt]";
/** Inclinación máxima en grados al mover el puntero. */
const MAX_TILT_DEG = 2.5;
/** Considerado movimiento nulo a efectos de medición. */
const NO_TRANSFORM = "";

/**
 * Aplica un desplazamiento parallax a las capas de la portada, las imágenes enmarcadas
 * y el resplandor decorativo. Solo se anima lo que está cerca del viewport.
 */
export function initParallax() {
    const elements = Array.from(document.querySelectorAll(PARALLAX_SELECTOR));
    if (elements.length === 0 || prefersReducedMotion()) {
        return;
    }

    /**
     * Cada capa guarda su velocidad. Las capas con data-anchor="parent" se miden con el
     * rectángulo de su contenedor (útil dentro de elementos sticky, donde el propio
     * elemento cambia de posición sin que la página se desplace).
     */
    const layers = elements.map((element) => ({
        element,
        speed: Number.parseFloat(element.dataset.speed ?? "0.1"),
        anchor: element.dataset.anchor === "parent" ? element.parentElement : null,
        baseTop: 0,
        height: 0,
    }));

    let ticking = false;

    /** Mide la posición base (sin transform) de las capas que dependen del documento. */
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

    /** Calcula y aplica el desplazamiento de cada capa en el fotograma actual. */
    const render = () => {
        const viewportHeight = window.innerHeight;
        layers.forEach((layer) => {
            const rect = layer.anchor
                ? layer.anchor.getBoundingClientRect()
                : {
                      top: layer.baseTop - window.scrollY,
                      height: layer.height,
                  };

            // No gastamos recursos en capas que están lejos de la pantalla.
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

/**
 * Inclina levemente el contenido de la portada siguiendo el puntero.
 * Se desactiva en pantallas táctiles y con movimiento reducido.
 */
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
