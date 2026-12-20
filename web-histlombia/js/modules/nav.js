/** Selector del botón de menú móvil. */
const TOGGLE_SELECTOR = "[data-nav-toggle]";
/** Selector de la lista de navegación. */
const LIST_SELECTOR = "[data-nav-list]";
/** Selector del icono del botón de menú. */
const ICON_SELECTOR = "[data-nav-icon]";
/** Selector de la cabecera fija. */
const HEADER_SELECTOR = "[data-header]";
/** Selector de la barra de progreso de lectura. */
const PROGRESS_SELECTOR = "[data-progress]";
/** Selector del botón flotante para volver arriba. */
const TO_TOP_SELECTOR = "[data-to-top]";
/** Selector del año que se muestra en el pie. */
const YEAR_SELECTOR = "[data-year]";

/** Desplazamiento mínimo (px) para marcar la cabecera como desplazada. */
const HEADER_SCROLL_THRESHOLD = 24;
/** Fracción de la altura del viewport a partir de la cual aparece el botón de subir. */
const TO_TOP_VIEWPORT_RATIO = 0.9;

/**
 * Inicializa la navegación móvil, el estado de la cabecera al hacer scroll,
 * la barra de progreso de lectura y el botón para volver arriba.
 */
export function initNav() {
    // Año actual en el pie de página.
    const yearElement = document.querySelector(YEAR_SELECTOR);
    if (yearElement) {
        yearElement.textContent = String(new Date().getFullYear());
    }

    // Menú móvil desplegable.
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

        // Al elegir un enlace del menú móvil, se cierra el panel.
        list.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => setMenuState(false));
        });

        // La tecla Escape también cierra el menú y devuelve el foco al botón.
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && list.classList.contains("is-open")) {
                setMenuState(false);
                toggle.focus();
            }
        });
    }

    // Estado de scroll: cabecera opaca, barra de progreso y botón de subir.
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
