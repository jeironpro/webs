/**
 * Aviso de almacenamiento: el progreso y el tema usan localStorage, así que el
 * usuario decide antes. Sigue el mismo patrón que el resto del catálogo
 * (aceptar, ahora no, retirar consentimiento y borrar datos).
 */
(() => {
    const CLAVE_CONSENTIMIENTO = "the-professor:storage-consent";
    const CLAVES_APP = ["the-professor:progreso", "professor-theme"];

    const idioma = () => (document.documentElement.lang === "en" ? "en" : "es");

    const TEXTOS = {
        es: {
            etiqueta: "Consentimiento de almacenamiento",
            titulo: "Guardar tu progreso",
            texto: "Las lecciones completadas y el tema se guardan solo en este navegador (localStorage). Nada se envía a ningún servidor.",
            aceptar: "Aceptar",
            ahoraNo: "Ahora no",
            entendido: "Entendido",
            cerrar: "Cerrar",
            cancelar: "Cancelar",
            retirar: "Retirar consentimiento y borrar datos",
            confirmar: "Sí, borrar todo",
            declineTitulo: "Sin almacenamiento",
            declineTexto:
                "Puedes seguir leyendo el curso. No se guarda el progreso ni el tema entre visitas.",
            activoTitulo: "Almacenamiento activo",
            activoTexto:
                "El progreso de las lecciones y el tema elegido se guardan en este navegador.",
            confirmTitulo: "¿Borrar los datos guardados?",
            confirmTexto: "Se eliminarán tu progreso y tu preferencia de tema.",
            error: "El navegador no permite guardar datos ahora mismo.",
            reabrir: "Preferencias de almacenamiento",
            mas: "Ver privacidad",
        },
        en: {
            etiqueta: "Storage consent",
            titulo: "Save your progress",
            texto: "Completed lessons and the theme are saved in this browser only (localStorage). Nothing is sent to a server.",
            aceptar: "Accept",
            ahoraNo: "Not now",
            entendido: "Got it",
            cerrar: "Close",
            cancelar: "Cancel",
            retirar: "Withdraw consent and delete data",
            confirmar: "Yes, delete all",
            declineTitulo: "No storage",
            declineTexto:
                "You can keep reading the course. Progress and theme are not kept between visits.",
            activoTitulo: "Storage active",
            activoTexto: "Lesson progress and your theme are saved in this browser.",
            confirmTitulo: "Delete the saved data?",
            confirmTexto: "Your progress and theme preference will be removed.",
            error: "The browser does not allow saving data right now.",
            reabrir: "Storage preferences",
            mas: "See privacy",
        },
    };

    const t = () => TEXTOS[idioma()];

    /** Carpeta del sitio, deducida del src de este mismo script ("../../../js/consent.js"). */
    const base = () => {
        const script = document.querySelector('script[src$="js/consent.js"]');
        const src = script?.getAttribute("src") ?? "js/consent.js";
        return src.endsWith("js/consent.js") ? src.slice(0, -"js/consent.js".length) : "";
    };

    /** "granted", "denied" o null si aún no ha decidido (o no se puede leer). */
    const leerDecision = () => {
        try {
            return window.localStorage.getItem(CLAVE_CONSENTIMIENTO);
        } catch {
            return null;
        }
    };

    const tieneConsentimiento = () => leerDecision() === "granted";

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

    const construir = () => {
        const contenedor = crear("div", "consentimiento");
        const panel = crear("div", "consentimiento__panel");
        panel.setAttribute("role", "region");
        panel.setAttribute("aria-label", t().etiqueta);

        const copia = crear("div", "consentimiento__copia");
        const titulo = crear("h2", "consentimiento__titulo");
        const texto = crear("p", "consentimiento__texto");
        const enlace = crear("a", "consentimiento__enlace", t().mas);
        enlace.href = `${base()}docs/privacidad/`;
        copia.append(titulo, texto, enlace);

        const acciones = crear("div", "consentimiento__acciones");
        const aceptar = crear("button", "btn consentimiento__boton");
        aceptar.type = "button";
        const rechazar = crear("button", "btn btn--soft consentimiento__boton");
        rechazar.type = "button";
        const retirar = crear("button", "consentimiento__retirar", t().retirar);
        retirar.type = "button";
        acciones.append(rechazar, aceptar, retirar);

        const error = crear("p", "consentimiento__error", t().error);
        error.hidden = true;

        panel.append(copia, acciones, error);
        contenedor.append(panel);
        document.body.append(contenedor);
        return { contenedor, titulo, texto, aceptar, rechazar, retirar, error };
    };

    const iniciar = () => {
        const piezas = construir();
        let fase = "inicial";

        const pintar = (siguiente) => {
            fase = siguiente;
            piezas.contenedor.dataset.fase = fase;
            const copias = {
                inicial: [t().titulo, t().texto],
                rechazado: [t().declineTitulo, t().declineTexto],
                activo: [t().activoTitulo, t().activoTexto],
                confirmar: [t().confirmTitulo, t().confirmTexto],
            };
            const [titulo, texto] = copias[fase];
            piezas.titulo.textContent = titulo;
            piezas.texto.textContent = texto;
            piezas.aceptar.hidden = fase !== "inicial" && fase !== "rechazado";
            piezas.retirar.hidden = fase === "inicial" || fase === "rechazado";
            piezas.aceptar.textContent = t().aceptar;
            piezas.rechazar.textContent =
                fase === "inicial"
                    ? t().ahoraNo
                    : fase === "rechazado"
                      ? t().entendido
                      : fase === "activo"
                        ? t().cerrar
                        : t().cancelar;
            piezas.retirar.textContent = fase === "confirmar" ? t().confirmar : t().retirar;
            piezas.error.hidden = true;
            piezas.contenedor.hidden = false;
        };

        const cerrar = () => {
            piezas.contenedor.hidden = true;
        };

        piezas.aceptar.addEventListener("click", () => {
            try {
                window.localStorage.setItem(CLAVE_CONSENTIMIENTO, "granted");
            } catch {
                piezas.error.hidden = false;
                return;
            }
            cerrar();
            document.dispatchEvent(new Event("storage-consent:cambio"));
        });

        piezas.rechazar.addEventListener("click", () => {
            if (fase === "inicial") {
                // La negativa también se recuerda: el aviso no vuelve en cada página.
                try {
                    window.localStorage.setItem(CLAVE_CONSENTIMIENTO, "denied");
                } catch {
                    piezas.error.hidden = false;
                }
                pintar("rechazado");
                piezas.aceptar.focus();
                return;
            }
            if (fase === "confirmar") {
                pintar("activo");
                piezas.retirar.focus();
                return;
            }
            cerrar();
        });

        piezas.retirar.addEventListener("click", () => {
            if (fase === "activo") {
                pintar("confirmar");
                piezas.retirar.focus();
                return;
            }
            try {
                CLAVES_APP.forEach((clave) => window.localStorage.removeItem(clave));
                window.localStorage.removeItem(CLAVE_CONSENTIMIENTO);
            } catch {
                piezas.error.hidden = false;
                return;
            }
            cerrar();
            document.dispatchEvent(new Event("storage-consent:cambio"));
        });

        document.addEventListener("click", (evento) => {
            if (!evento.target.closest("[data-consent-configure]")) {
                return;
            }
            evento.preventDefault();
            pintar(tieneConsentimiento() ? "activo" : "rechazado");
        });

        if (leerDecision() !== null) {
            piezas.contenedor.hidden = true;
            return;
        }
        pintar("inicial");
    };

    window.StorageConsent = { hasConsent: tieneConsentimiento };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciar);
    } else {
        iniciar();
    }
})();
