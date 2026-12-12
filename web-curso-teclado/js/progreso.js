export const CLAVE = "diez-dedos:progreso";

export const LIMITES = {
    oro: 100,
    plata: 125,
    bronce: 160,
};

export const ORDEN_MEDALLAS = ["bronce", "plata", "oro"];

export function porcentajeTiempo(ms, objetivoSegundos) {
    if (!Number.isFinite(ms) || !Number.isFinite(objetivoSegundos) || objetivoSegundos <= 0) {
        return null;
    }
    if (ms < 0) return null;
    return Math.round((ms / (objetivoSegundos * 1000)) * 100);
}

export function medallasGanadas(porcentaje) {
    if (porcentaje === null || !Number.isFinite(porcentaje)) return [];
    return ORDEN_MEDALLAS.filter((medalla) => porcentaje <= LIMITES[medalla]);
}

export function formatearTiempo(ms) {
    const decimas = Math.max(0, Math.round(ms / 100) / 10);
    const minutos = Math.floor(decimas / 60);
    const segundos = (decimas - minutos * 60).toFixed(1).replace(".", ",");
    if (minutos === 0) return `${segundos} s`;
    return `${minutos}:${segundos.padStart(4, "0")}`;
}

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

export function escribirProgreso(almacen, progreso) {
    if (!almacen) return false;
    try {
        almacen.setItem(CLAVE, JSON.stringify(progreso));
        return true;
    } catch {
        return false;
    }
}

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
