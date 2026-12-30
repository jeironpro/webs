import { Roulette } from "./modules/roulette.js";
import { SidebarManager } from "./modules/sidebar.js";
import { $ } from "./utils/dom.js";

const roulette = new Roulette("roulette-canvas");
const spinButton = $("#spin-button");
const resultValue = $("#result-value");
const resultModal = $("#result-modal");
const resultModalValue = $("#result-modal-value");

let currentSegments = [];
let pendingRemoval = null;

const updateRouletteLabel = (result) => {
    roulette.canvas.setAttribute(
        "aria-label",
        `Ruleta con ${currentSegments.length} opciones. Resultado: ${result}`
    );
};

roulette.onComplete = (result, index) => {
    resultValue.textContent = String(result);

    if (sidebar.autoRemoveEnabled) {
        pendingRemoval = { result, index };
        resultModalValue.textContent = String(result);
        resultModal.showModal();
        return;
    }

    spinButton.disabled = false;
    updateRouletteLabel(result);
};

resultModal.addEventListener("close", () => {
    if (pendingRemoval) {
        const { result, index } = pendingRemoval;
        pendingRemoval = null;
        sidebar.removeActiveName(result);
        currentSegments = currentSegments.filter((_, position) => position !== index);
        roulette.setSegments(currentSegments, { resetAngle: false });
        updateRouletteLabel(result);
    }
    spinButton.disabled = false;
});

resultModal.addEventListener("click", (event) => {
    if (event.target === resultModal) resultModal.close();
});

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
