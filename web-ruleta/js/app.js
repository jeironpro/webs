import { Roulette } from "./modules/roulette.js";
import { SidebarManager } from "./modules/sidebar.js";
import { $ } from "./utils/dom.js";

const roulette = new Roulette("roulette-canvas");
const spinButton = $("#spin-button");
const resultValue = $("#result-value");
const removeAfter = $("#remove-after");

let currentSegments = [];

roulette.onComplete = (result, index) => {
    resultValue.textContent = String(result);
    if (removeAfter?.checked && index >= 0) {
        currentSegments = currentSegments.filter((_, position) => position !== index);
        sidebar.removeSegment(result);
        roulette.setSegments(currentSegments);
    }
    spinButton.disabled = currentSegments.length === 0;
    roulette.canvas.setAttribute(
        "aria-label",
        currentSegments.length === 0
            ? "Ruleta sin opciones"
            : `Ruleta con ${currentSegments.length} opciones. Resultado: ${result}`
    );
};

const sidebar = new SidebarManager((segments) => {
    currentSegments = segments;
    roulette.setSegments(segments);
    resultValue.textContent = "---";
    spinButton.disabled = false;
});

spinButton.addEventListener("click", () => {
    if (currentSegments.length === 0) {
        sidebar.open();
        return;
    }
    spinButton.disabled = true;
    resultValue.textContent = "...";
    roulette.spin();
});
