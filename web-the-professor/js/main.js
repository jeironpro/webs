/**
 * The Professor — JS mínimo del sitio.
 * Reglas dicresoft: ES Modules, const por defecto, === estricto, async/await con try/catch.
 * El sitio funciona sin JS: las animaciones .reveal y el scrollspy son mejoras progresivas.
 */

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const THEME_KEY = "professor-theme";

/**
 * Bootstrap del tema: se ejecuta primero, ANTES de renderizar nada, para que
 * no haya destello blanco (FOUC). Orden: preferencia guardada → sistema.
 * El conmutador vive en el header (setTheme/persistente).
 */
const initTheme = () => {
    const root = document.documentElement;
    let stored = null;
    try {
        stored = window.localStorage.getItem(THEME_KEY);
    } catch {
        stored = null; // sin almacenamiento: sigue el sistema
    }
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const dark = stored === "dark" || (stored === null && systemDark);
    root.dataset.theme = dark ? "dark" : "light";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute("content", dark ? "#17141a" : "#252228");
    }
};

/**
 * Conmutador de tema del header: alterna claro/oscuro, persiste la elección
 * (independiente del sistema a partir del primer clic) y actualiza el meta
 * theme-color para que la barra del móvil acompañe.
 */
const initThemeToggle = () => {
    const toggle = document.querySelector("[data-theme-toggle]");
    if (!toggle) {
        return;
    }
    // Etiquetas por idioma viajan en data-attrs (el shell las emite según lang):
    // el mismo JS sirve a /es/ y /en/ sin hardcodear textos.
    const label = () => {
        const dark = document.documentElement.dataset.theme === "dark";
        return dark
            ? toggle.dataset.labelToLight || "Cambiar a modo claro"
            : toggle.dataset.labelToDark || "Cambiar a modo oscuro";
    };
    const title = () => {
        const dark = document.documentElement.dataset.theme === "dark";
        return dark
            ? toggle.dataset.titleToLight || "Modo claro"
            : toggle.dataset.titleToDark || "Modo oscuro";
    };
    const sync = () => {
        toggle.setAttribute("aria-label", label());
        toggle.setAttribute("title", title());
        const icon = toggle.querySelector(".material-symbols-outlined");
        if (icon) {
            icon.textContent =
                document.documentElement.dataset.theme === "dark" ? "light_mode" : "dark_mode";
        }
    };
    toggle.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        try {
            window.localStorage.setItem(THEME_KEY, next);
        } catch {
            /* sin almacenamiento: el tema dura lo que la página */
        }
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.setAttribute("content", next === "dark" ? "#17141a" : "#252228");
        }
        sync();
    });
    sync();
};

/**
 * Filtro del catálogo por estado (Publicada / En curso / Dominada).
 * Progresivo: sin JS, el botón "Todas" no existe y el catálogo se ve completo.
 * Las tarjetas llevan data-state que el generador escribe según su chip.
 */
const initCatalogFilter = () => {
    const buttons = document.querySelectorAll(".catalog-filter__btn");
    const cards = document.querySelectorAll(".modules__item[data-state]");
    const modules = document.querySelectorAll(".catalog__module");
    if (buttons.length === 0 || cards.length === 0) {
        return;
    }

    const announce = (message) => {
        let live = document.getElementById("filter-live");
        if (!live) {
            live = document.createElement("p");
            live.id = "filter-live";
            live.className = "visually-hidden";
            live.setAttribute("role", "status");
            document.querySelector(".catalog-filter")?.after(live);
        }
        live.textContent = message;
    };

    const apply = (filter) => {
        let visible = 0;
        cards.forEach((item) => {
            const show = filter === "all" || item.dataset.state === filter;
            item.hidden = !show;
            if (show) visible += 1;
        });
        // Módulos sin tarjetas visibles se plegan para no dejar cabeceras huérfanas.
        modules.forEach((module) => {
            const anyVisible = module.querySelector(".modules__item:not([hidden])");
            module.hidden = !anyVisible;
        });
        announce(visible + " lecciones visibles.");
    };

    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            buttons.forEach((other) => {
                const active = other === button;
                other.classList.toggle("is-active", active);
                other.setAttribute("aria-pressed", String(active));
            });
            apply(button.dataset.filter);
        });
    });
};

/**/
const initReveals = () => {
    const sections = document.querySelectorAll(".reveal");
    const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;

    // Con movimiento reducido, el CSS ya colapsa la animación: no hace falta observer.
    if (prefersReduced || sections.length === 0) {
        return;
    }

    const showSection = (section) => {
        section.style.animationPlayState = "running";
    };

    // Solo se pausan las secciones que aún están bajo el viewport al cargar:
    // lo visible anima de inmediato y, si JS no llega a ejecutarse, nada
    // queda oculto (el sitio funciona sin JavaScript por diseño).
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    showSection(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );

    sections.forEach((section, index) => {
        section.style.setProperty("--i", String(index));
        if (section.getBoundingClientRect().top > window.innerHeight) {
            section.style.animationPlayState = "paused";
            observer.observe(section);
        }
    });
};

/**
 * Scrollspy del índice de la lección: marca con .is-current el apartado visible.
 * Cálculo determinista en scroll (último encabezado por encima del 30% del
 * viewport): funciona también con saltos instantáneos de ancla. Sin JS no pasa
 * nada (el TOC ya es usable); con movimiento reducido, se desactiva.
 */
const initScrollspy = () => {
    const tocLinks = document.querySelectorAll('.toc__list a[href^="#"]');
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches || tocLinks.length === 0) {
        return;
    }

    const entries = [];
    tocLinks.forEach((link) => {
        const anchor = decodeURIComponent(link.getAttribute("href").slice(1));
        const target = document.getElementById(anchor);
        if (target) {
            entries.push({ target, link });
        }
    });
    if (entries.length === 0) {
        return;
    }

    const setCurrent = (link) => {
        tocLinks.forEach((other) => {
            other.classList.toggle("is-current", other === link);
        });
        // aria-activedescendant exige rol listbox/combobox en el contenedor: el TOC
        // es una lista de enlaces, así que el estado se comunica solo con la clase.
    };

    let ticking = false;
    const update = () => {
        ticking = false;
        const line = window.innerHeight * 0.3;
        let active = entries[0].link;
        for (const { target, link } of entries) {
            if (target.getBoundingClientRect().top <= line) {
                active = link;
            }
        }
        setCurrent(active);
    };

    window.addEventListener(
        "scroll",
        () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        },
        { passive: true }
    );
    update();
};

const run = (fn) => {
    try {
        fn();
    } catch (error) {
        // El sitio debe ser usable sin JS: registramos y continuamos.
        console.error(`${fn.name} no disponible:`, error);
    }
};

run(initTheme);
run(initReveals);
run(initScrollspy);
run(initThemeToggle);

run(initCatalogFilter);

/**
 * Regiones desplazables accesibles: las tablas y bloques de código scrollean
 * en horizontal en pantallas estrechas; sin foco de teclado, un usuario de
 * teclado no puede llegar al contenido recortado (axe scrollable-region-
 * focusable). Se añade tabindex="0" solo cuando de verdad scrollean, para no
 * inundar el orden de tabulación en escritorio. Sin JS no hay tabstops, pero
 * el contenido sigue legible con scroll de rueda/gesto.
 */
const initScrollableFocus = () => {
    const regions = document.querySelectorAll(".prose__table-wrap, .prose__code");
    if (regions.length === 0) {
        return;
    }
    const sync = () => {
        regions.forEach((region) => {
            if (region.scrollWidth > region.clientWidth) {
                region.setAttribute("tabindex", "0");
            } else {
                region.removeAttribute("tabindex");
            }
        });
    };
    window.addEventListener("resize", sync, { passive: true });
    sync();
};

run(initScrollableFocus);

/**
 * Atajo de teclado del buscador de la portada: "/" o Ctrl/Cmd+K enfocan el
 * input desde cualquier punto de la página. Se ignora si el foco ya está en un
 * campo de texto (no se roba la tecla a quien está escribiendo) y en páginas
 * sin buscador no se registra nada. Si el índice aún carga (input disabled) se
 * hace scroll hasta el cuadro y se espera: se habilitará solo.
 */
const initKeyboardShortcuts = () => {
    const input = document.getElementById("search-input");
    if (!input) {
        return; // lecciones y docs no tienen buscador
    }
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    window.addEventListener("keydown", (event) => {
        const isCombo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
        const isSlash = event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey;
        if (!isCombo && !isSlash) {
            return;
        }
        const target = event.target;
        const typing =
            target instanceof HTMLElement &&
            (target.tagName === "INPUT" ||
                target.tagName === "TEXTAREA" ||
                target.tagName === "SELECT" ||
                target.isContentEditable);
        if (typing) {
            return;
        }
        event.preventDefault();
        input.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
        if (input.disabled) {
            // Índice aún en vuelo: se hace scroll y se avisa; el input se habilitará solo.
            const hint = document.getElementById("search-hint");
            if (hint) {
                hint.hidden = false; // durante la carga el hint nace oculto (skeleton)
                hint.textContent = location.pathname.startsWith("/en")
                    ? "The search engine is loading: try again in a moment."
                    : "El buscador está cargando: inténtalo en un instante.";
            }
            return;
        }
        input.focus({ preventScroll: true }); // el scroll suave ya lo ha colocado
    });
};

run(initKeyboardShortcuts);

/**
 * Buscador client-side de la portada: descarga el índice (de la misma carpeta
 * que la página) y filtra por título y contenido. Sin JS no existe: el input
 * nace disabled y solo se activa con el índice en mano.
 */
run(async () => {
    const input = document.getElementById("search-input");
    const results = document.getElementById("search-results");
    const hint = document.getElementById("search-hint");
    if (!input || !results || !hint) {
        return;
    }
    const isEn = document.documentElement.lang === "en";
    const INDEX_URL = input.dataset.indice || "search-index.json";
    const MESSAGES = isEn
        ? {
              tooShort: "Type at least two letters: search theory, exercises and solutions.",
              ready: "Search the 59 lessons: theory, exercises and solutions. Also with / or Ctrl+K.",
              loading: "The search engine is loading: try again in a moment.",
              unavailable: "The search engine is not available right now.",
              none: "No results. Try another term.",
              noneAnnounce: "No results for the search.",
              first8: "First 8 results of the search.",
              one: " result.",
              many: " results.",
              found: " results found.",
          }
        : {
              tooShort: "Escribe al menos dos letras: busca en teoría, ejercicios y soluciones.",
              ready: "Busca en las 59 lecciones: teoría, ejercicios y soluciones. También con / o Ctrl+K.",
              loading: "El buscador está cargando: inténtalo en un instante.",
              unavailable: "El buscador no está disponible ahora mismo.",
              none: "Sin resultados. Prueba con otro término.",
              noneAnnounce: "Sin resultados para la búsqueda.",
              first8: "Primeros 8 resultados de la búsqueda.",
              one: " resultado.",
              many: " resultados.",
              found: " resultados encontrados.",
          };

    const normalize = (value) =>
        value
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    const nodo = (tag, clase, texto) => {
        const elemento = document.createElement(tag);
        if (clase) elemento.className = clase;
        if (texto) elemento.textContent = texto;
        return elemento;
    };

    /** Fragmento del texto con la coincidencia resaltada, sin inyectar HTML. */
    const fragmento = (texto, consulta) => {
        const indice = normalize(texto).indexOf(normalize(consulta));
        const inicio = Math.max(0, (indice === -1 ? 0 : indice) - 40);
        const trozo = (inicio > 0 ? "…" : "") + texto.slice(inicio, inicio + 130);
        const posicion = normalize(trozo).indexOf(normalize(consulta));
        const contenedor = document.createDocumentFragment();
        if (posicion === -1) {
            contenedor.append(document.createTextNode(trozo));
            return contenedor;
        }
        contenedor.append(
            document.createTextNode(trozo.slice(0, posicion)),
            nodo("mark", "", trozo.slice(posicion, posicion + consulta.length)),
            document.createTextNode(trozo.slice(posicion + consulta.length))
        );
        return contenedor;
    };

    let index = null;

    const announce = (message) => {
        let live = document.getElementById("search-live");
        if (!live) {
            live = document.createElement("p");
            live.id = "search-live";
            live.className = "visually-hidden";
            live.setAttribute("role", "status");
            input.after(live);
        }
        live.textContent = message;
    };

    const render = (query) => {
        const q = normalize(query.trim());
        if (q.length < 2) {
            results.hidden = true;
            results.replaceChildren();
            hint.textContent = MESSAGES.tooShort;
            announce("");
            return;
        }
        const words = q.split(/\s+/);
        const hits = index
            .filter((entry) => {
                const haystack = normalize(entry.title + " " + entry.text);
                return words.every((word) => haystack.includes(word));
            })
            .slice(0, 8);

        results.hidden = false;
        if (hits.length === 0) {
            results.replaceChildren(nodo("li", "search__empty", MESSAGES.none));
            announce(MESSAGES.noneAnnounce);
            return;
        }
        announce(hits.length + MESSAGES.found);
        results.replaceChildren(
            ...hits.map((entry) => {
                const item = nodo("li", "search__result");
                const enlace = nodo("a");
                enlace.href = entry.url;
                const titulo = nodo("span", "search__result-title", entry.title);
                titulo.append(nodo("span", "search__result-doc", entry.doc));
                enlace.append(titulo);
                const primera = q.split(/\s+/)[0];
                if (normalize(entry.text).includes(primera)) {
                    const contexto = nodo("span", "search__result-context");
                    contexto.append(fragmento(entry.text, primera));
                    enlace.append(contexto);
                }
                enlace.append(nodo("span", "search__result-module", entry.module));
                item.append(enlace);
                return item;
            })
        );
        hint.textContent =
            hits.length === 8
                ? MESSAGES.first8
                : hits.length + (hits.length === 1 ? MESSAGES.one : MESSAGES.many);
    };

    const skeleton = document.getElementById("search-skeleton");
    const hideSkeleton = () => {
        if (skeleton) skeleton.hidden = true;
    };

    try {
        const respuesta = await fetch(INDEX_URL);
        if (!respuesta.ok) {
            throw new Error("indice " + respuesta.status);
        }
        index = await respuesta.json();
        input.disabled = false;
        hideSkeleton();
        hint.hidden = false;
        hint.textContent = MESSAGES.ready;
        input.addEventListener("input", () => render(input.value));
    } catch {
        hideSkeleton();
        hint.hidden = false;
        hint.textContent = MESSAGES.unavailable;
    }
});
