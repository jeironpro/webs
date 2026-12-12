/**
 * Progreso del curso: tiempo, porcentaje sobre el objetivo y medallas.
 *
 * Funciones puras para poder probarlas sin navegador; el almacenamiento se
 * recibe como argumento, así que también sirve con un mapa en memoria.
 */

/** Clave de localStorage del curso. */
export const CLAVE = "diez-dedos:progreso";

/** Porcentaje máximo del objetivo que permite cada medalla. */
export const LIMITES = {
    oro: 100,
    plata: 125,
    bronce: 160,
};

/** Orden de las medallas de menor a mayor. */
export const ORDEN_MEDALLAS = ["bronce", "plata", "oro"];

/** Porcentaje del objetivo que supone un tiempo. `null` si no se puede medir. */
export function porcentajeTiempo(ms, objetivoSegundos) {
    if (!Number.isFinite(ms) || !Number.isFinite(objetivoSegundos) || objetivoSegundos <= 0) {
        return null;
    }
    if (ms < 0) return null;
    return Math.round((ms / (objetivoSegundos * 1000)) * 100);
}

/** Medallas ganadas, de bronce a oro, según el porcentaje del objetivo. */
export function medallasGanadas(porcentaje) {
    if (porcentaje === null || !Number.isFinite(porcentaje)) return [];
    return ORDEN_MEDALLAS.filter((medalla) => porcentaje <= LIMITES[medalla]);
}

/** Tiempo legible: «8,4 s» o «1:04,2». */
export function formatearTiempo(ms) {
    const decimas = Math.max(0, Math.round(ms / 100) / 10);
    const minutos = Math.floor(decimas / 60);
    const segundos = (decimas - minutos * 60).toFixed(1).replace(".", ",");
    if (minutos === 0) return `${segundos} s`;
    return `${minutos}:${segundos.padStart(4, "0")}`;
}

/** Progreso limpio; nunca lanza si el contenido guardado está roto. */
export function leerProgreso(almacen) {
    const vacio = { lecciones: {} };
    if (!almacen) return vacio;
    try {
        const crudo = almacen.getItem(CLAVE);
        if (!crudo) return vacio;
        const datos = JSON.parse(crudo);
        if (!datos || typeof datos !== "object") return vacio;
        if (!datos.lecciones || typeof datos.lecciones !== "object") return vacio;
        return { lecciones: datos.lecciones };
    } catch {
        return vacio;
    }
}

/** Guarda un intento y devuelve el progreso nuevo y lo que se ganó. */
export function guardarResultado(progreso, id, ms, objetivoSegundos) {
    const porcentaje = porcentajeTiempo(ms, objetivoSegundos);
    const medallas = medallasGanadas(porcentaje);
    const anterior = progreso.lecciones[id] ?? { mejor: null, medallas: [], intentos: 0 };
    const mejor = typeof anterior.mejor === "number" && anterior.mejor <= ms ? anterior.mejor : ms;
    const intentos = (Number(anterior.intentos) || 0) + 1;
    const leccion = {
        mejor,
        intentos,
        medallas: medallasGanadas(porcentajeTiempo(mejor, objetivoSegundos)),
    };

    return {
        progreso: { lecciones: { ...progreso.lecciones, [id]: leccion } },
        porcentaje,
        medallas,
        leccion,
    };
}

/** Escribe el progreso; devuelve true si el almacén lo aceptó. */
export function escribirProgreso(almacen, progreso) {
    if (!almacen) return false;
    try {
        almacen.setItem(CLAVE, JSON.stringify(progreso));
        return true;
    } catch {
        return false;
    }
}

/** Medallas totales sumando todas las lecciones. */
export function contarMedallas(progreso) {
    const cuenta = { bronce: 0, plata: 0, oro: 0 };
    Object.values(progreso.lecciones).forEach((leccion) => {
        const medallas = Array.isArray(leccion?.medallas) ? leccion.medallas : [];
        medallas.forEach((medalla) => {
            if (medalla in cuenta) cuenta[medalla] += 1;
        });
    });
    return cuenta;
}
