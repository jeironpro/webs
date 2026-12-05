/* Guía GTA VI · carga de catálogos JSON */

const DATA_BASE = "./data/gta-vi/";

export async function loadJSON(name, fallback) {
    try {
        const response = await fetch(`${DATA_BASE}${name}`);
        if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
        return await response.json();
    } catch (error) {
        console.error(`No se pudo cargar ${name}`, error);
        return fallback;
    }
}

/* Aplaza el trabajo pesado de una sección hasta que se muestra por primera vez:
   la guía pagina las secciones ocultándolas con el atributo hidden. */
export function whenVisible(element, callback) {
    if (!element) return;

    let done = false;
    const run = () => {
        if (done) return;
        done = true;
        callback();
    };

    const decide = () => {
        if (!element.hasAttribute("hidden")) {
            run();
            return;
        }
        observe();
    };

    const observe = () => {
        if (!("IntersectionObserver" in window)) {
            const onHashChange = () => {
                if (element.hasAttribute("hidden")) return;
                window.removeEventListener("hashchange", onHashChange);
                run();
            };
            window.addEventListener("hashchange", onHashChange);
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                observer.disconnect();
                run();
            }
        });
        observer.observe(element);
    };

    if (document.documentElement.dataset.guideRoute === "1") decide();
    else document.addEventListener("guide:route", decide, { once: true });
}
