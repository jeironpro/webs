import { initCounters } from "./modules/counters.js";
import { initLightbox } from "./modules/lightbox.js";
import { initNav } from "./modules/nav.js";
import { initHeroTilt, initParallax } from "./modules/parallax.js";
import { initReveal } from "./modules/reveal.js";
import { initTicker } from "./modules/ticker.js";
import { initTimeline } from "./modules/timeline.js";

// La clase "js" activa las animaciones de aparición; sin JavaScript todo el contenido queda visible.
document.documentElement.classList.add("js");

/** Arranca todos los módulos de la página cuando el DOM está listo. */
function start() {
    initNav();
    initTicker();
    initParallax();
    initHeroTilt();
    initReveal();
    initCounters();
    initTimeline();
    initLightbox();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
} else {
    start();
}
