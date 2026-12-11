import {
    alternarLeccion,
    calcularAvance,
    CLAVE_PROGRESO,
    leerProgreso,
    serializarProgreso,
} from "./progreso-datos.js";

const idioma = () => (document.documentElement.lang === "en" ? "en" : "es");

const TEXTOS = {
    es: {
        titulo: "Tu progreso",
        resumen: (hechas, total) => `${hechas} de ${total} lecciones completadas`,
        marcar: "Marcar como completada",
        desmarcar: "Quitar de completadas",
        hecho: "Completada",
        pendiente: "Aún pendiente",
        sinConsentimiento:
            "Acepta el almacenamiento en el aviso de la parte inferior para guardar tu progreso en este navegador.",
        nota: "El progreso se guarda en este navegador con localStorage.",
        etiqueta: "Progreso del curso",
        anuncio: (hechas, total) => `Progreso guardado: ${hechas} de ${total} lecciones.`,
        insignia: "Hecha",
    },
    en: {
        titulo: "Your progress",
        resumen: (hechas, total) => `${hechas} of ${total} lessons completed`,
        marcar: "Mark as completed",
        desmarcar: "Remove from completed",
        hecho: "Completed",
        pendiente: "Still pending",
        sinConsentimiento:
            "Accept storage in the banner at the bottom to save your progress in this browser.",
        nota: "Progress is saved in this browser with localStorage.",
        etiqueta: "Course progress",
        anuncio: (hechas, total) => `Progress saved: ${hechas} of ${total} lessons.`,
        insignia: "Done",
    },
};

const texto = () => TEXTOS[idioma()];

const conConsentimiento = () => window.StorageConsent?.hasConsent() === true;

let completadas = [];

const totalLecciones = () => document.querySelectorAll(".modules__item[data-slug]").length;

const guardar = () => {
    if (!conConsentimiento()) {
        return false;
    }
    try {
        window.localStorage.setItem(CLAVE_PROGRESO, serializarProgreso(completadas));
        return true;
    } catch {
        return false;
    }
};

const crear = (etiqueta, clase, texto) => {
    const elemento = document.createElement(etiqueta);
    if (clase) {
        elemento.className = clase;
    }
    if (texto) {
        elemento.textContent = texto;
    }
    return elemento;
};

const pintarBarra = (barra, porcentaje) => {
    barra.style.setProperty("--avance", `${porcentaje}%`);
    barra.setAttribute("aria-valuenow", String(porcentaje));
};

const crearPanel = () => {
    const panel = crear("section", "progreso");
    panel.setAttribute("aria-label", texto().etiqueta);

    const cabeza = crear("div", "progreso__cabeza");
    cabeza.append(crear("p", "progreso__eyebrow", texto().titulo), crear("p", "progreso__resumen"));

    const barra = crear("div", "progreso__barra");
    barra.setAttribute("role", "progressbar");
    barra.setAttribute("aria-valuemin", "0");
    barra.setAttribute("aria-valuemax", "100");
    barra.append(crear("span", "progreso__relleno"));

    const acciones = crear("div", "progreso__acciones");
    const boton = crear("button", "btn btn--soft progreso__boton");
    boton.type = "button";
    const estado = crear("p", "progreso__estado");

    acciones.append(boton, estado);
    panel.append(cabeza, barra, acciones, crear("p", "progreso__nota", texto().nota));
    return { panel, boton, estado, barra, resumen: cabeza.querySelector(".progreso__resumen") };
};

const pintarPanel = (piezas, hechas, total) => {
    const avance = calcularAvance(hechas, total);
    piezas.resumen.textContent = texto().resumen(avance.hechas, avance.total);
    pintarBarra(piezas.barra, avance.porcentaje);
};

const marcarTarjetas = () => {
    document.querySelectorAll(".modules__item[data-slug]").forEach((item) => {
        const hecha = completadas.includes(item.dataset.slug);
        item.dataset.completada = hecha ? "si" : "no";
        const chip = item.querySelector(".chip--progreso");
        if (hecha && !chip) {
            const nuevo = crear("span", "chip chip--done chip--progreso", texto().insignia);
            item.querySelector(".card-lesson__top")?.append(nuevo);
        } else if (!hecha && chip) {
            chip.remove();
        }
    });
};

/** Total de lecciones que publica el índice del sitio (la raíz, junto a este módulo). */
const contarLeccionesDelSitio = async () => {
    try {
        const respuesta = await fetch(new URL("../", import.meta.url));
        if (!respuesta.ok) {
            return 0;
        }
        const documento = new DOMParser().parseFromString(await respuesta.text(), "text/html");
        return documento.querySelectorAll(".modules__item[data-slug]").length;
    } catch {
        return 0;
    }
};

const montarCatalogo = () => {
    const ancla = document.querySelector(".catalog__module");
    if (!ancla) {
        return;
    }
    const piezas = crearPanel();
    ancla.before(piezas.panel);
    piezas.boton.hidden = true;
    const total = totalLecciones();
    const pintar = () => {
        const hechas = completadas.filter((slug) =>
            document.querySelector(`.modules__item[data-slug="${slug}"]`)
        ).length;
        pintarPanel(piezas, hechas, total);
        piezas.estado.textContent = conConsentimiento() ? "" : texto().sinConsentimiento;
        marcarTarjetas();
    };
    pintar();
    document.addEventListener("progreso:cambio", pintar);
};

const montarLeccion = () => {
    const slug = document.body.dataset.leccion;
    const contenedor = document.querySelector(".lesson-pager") ?? document.querySelector(".doc");
    if (!slug || !contenedor) {
        return;
    }
    const piezas = crearPanel();
    let total = 0;
    piezas.panel.hidden = true;
    contenedor.before(piezas.panel);

    const pintar = () => {
        if (total === 0) {
            return;
        }
        piezas.panel.hidden = false;
        const hecha = completadas.includes(slug);
        piezas.boton.disabled = !conConsentimiento();
        piezas.boton.textContent = hecha ? texto().desmarcar : texto().marcar;
        piezas.estado.textContent = conConsentimiento()
            ? hecha
                ? texto().hecho
                : texto().pendiente
            : texto().sinConsentimiento;
        const hechas = completadas.length;
        pintarPanel(piezas, hechas, total);
    };

    piezas.boton.addEventListener("click", () => {
        completadas = alternarLeccion(completadas, slug);
        guardar();
        pintar();
        document.getElementById("progreso-anuncio").textContent = texto().anuncio(
            completadas.length,
            total
        );
        document.dispatchEvent(new Event("progreso:cambio"));
    });

    const anuncio = crear("p", "visually-hidden");
    anuncio.id = "progreso-anuncio";
    anuncio.setAttribute("role", "status");
    anuncio.setAttribute("aria-live", "polite");
    piezas.panel.append(anuncio);
    document.addEventListener("progreso:cambio", pintar);
    const cargarTotal = async () => {
        total = await contarLeccionesDelSitio();
        pintar();
    };
    cargarTotal();
    document.addEventListener("storage-consent:cambio", pintar);
};

const iniciar = () => {
    if (conConsentimiento()) {
        try {
            completadas = leerProgreso(window.localStorage.getItem(CLAVE_PROGRESO));
        } catch {
            completadas = [];
        }
    }
    if (document.body.dataset.vista === "catalogo") {
        montarCatalogo();
    }
    montarLeccion();
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
} else {
    iniciar();
}
