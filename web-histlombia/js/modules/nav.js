const TOGGLE_SELECTOR = "[data-nav-toggle]";

const LIST_SELECTOR = "[data-nav-list]";

const ICON_SELECTOR = "[data-nav-icon]";

const HEADER_SELECTOR = "[data-header]";

const PROGRESS_SELECTOR = "[data-progress]";

const TO_TOP_SELECTOR = "[data-to-top]";

const YEAR_SELECTOR = "[data-year]";

const HEADER_SCROLL_THRESHOLD = 24;

const TO_TOP_VIEWPORT_RATIO = 0.9;

export function initNav() {
    const yearElement = document.querySelector(YEAR_SELECTOR);
    if (yearElement) {
        yearElement.textContent = String(new Date().getFullYear());
    }

    const toggle = document.querySelector(TOGGLE_SELECTOR);
    const list = document.querySelector(LIST_SELECTOR);
    const icon = document.querySelector(ICON_SELECTOR);

    if (toggle && list) {
        const setMenuState = (open) => {
            list.classList.toggle("is-open", open);
            toggle.setAttribute("aria-expanded", String(open));
            toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
            if (icon) {
                icon.textContent = open ? "close" : "menu";
            }
        };

        toggle.addEventListener("click", () => {
            const isOpen = list.classList.contains("is-open");
            setMenuState(!isOpen);
        });

        list.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => setMenuState(false));
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && list.classList.contains("is-open")) {
                setMenuState(false);
                toggle.focus();
            }
        });
    }

    const header = document.querySelector(HEADER_SELECTOR);
    const progressBar = document.querySelector(PROGRESS_SELECTOR);
    const toTop = document.querySelector(TO_TOP_SELECTOR);
    let ticking = false;

    const update = () => {
        const scrollY = window.scrollY;
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0 ? Math.min(scrollY / scrollableHeight, 1) : 0;

        if (header) {
            header.classList.toggle("is-scrolled", scrollY > HEADER_SCROLL_THRESHOLD);
        }
        if (progressBar) {
            progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
        }
        if (toTop) {
            toTop.classList.toggle(
                "is-visible",
                scrollY > window.innerHeight * TO_TOP_VIEWPORT_RATIO
            );
        }
        ticking = false;
    };

    const requestUpdate = () => {
        if (ticking) {
            return;
        }
        ticking = true;
        window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    update();
}
