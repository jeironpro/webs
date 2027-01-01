import { initCounters } from "./modules/counters.js";
import { initLightbox } from "./modules/lightbox.js";
import { initNav } from "./modules/nav.js";
import { initHeroTilt, initParallax } from "./modules/parallax.js";
import { initReveal } from "./modules/reveal.js";
import { initTicker } from "./modules/ticker.js";
import { initTimeline } from "./modules/timeline.js";

document.documentElement.classList.add("js");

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
