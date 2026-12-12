import { describe, it, expect } from "vitest";
import {
    CLAVE,
    LIMITES,
    porcentajeTiempo,
    medallasGanadas,
    formatearTiempo,
    leerProgreso,
    guardarResultado,
    escribirProgreso,
    contarMedallas,
} from "../../web-curso-teclado/js/progreso.js";

/** Almacén en memoria con la misma interfaz que localStorage. */
function almacenFalso(inicial = null) {
    const datos = new Map();
    if (inicial !== null) datos.set(CLAVE, inicial);
    return {
        getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
        setItem: (clave, valor) => datos.set(clave, String(valor)),
        removeItem: (clave) => datos.delete(clave),
    };
}

describe("porcentajeTiempo", () => {
    it("calcula el porcentaje del objetivo", () => {
        expect(porcentajeTiempo(30_000, 30)).toBe(100);
        expect(porcentajeTiempo(15_000, 30)).toBe(50);
        expect(porcentajeTiempo(37_500, 30)).toBe(125);
    });

    it("devuelve null con datos imposibles", () => {
        expect(porcentajeTiempo(1000, 0)).toBeNull();
        expect(porcentajeTiempo(1000, -5)).toBeNull();
        expect(porcentajeTiempo(Number.NaN, 30)).toBeNull();
        expect(porcentajeTiempo(-1, 30)).toBeNull();
    });
});

describe("medallasGanadas", () => {
    it("no da medalla por encima del bronce", () => {
        expect(medallasGanadas(LIMITES.bronce + 1)).toEqual([]);
        expect(medallasGanadas(220)).toEqual([]);
    });

    it("da solo bronce en el margen del bronce", () => {
        expect(medallasGanadas(LIMITES.bronce)).toEqual(["bronce"]);
        expect(medallasGanadas(140)).toEqual(["bronce"]);
    });

    it("acumula bronce y plata", () => {
        expect(medallasGanadas(LIMITES.plata)).toEqual(["bronce", "plata"]);
        expect(medallasGanadas(110)).toEqual(["bronce", "plata"]);
    });

    it("acumula las tres con el oro", () => {
        expect(medallasGanadas(LIMITES.oro)).toEqual(["bronce", "plata", "oro"]);
        expect(medallasGanadas(80)).toEqual(["bronce", "plata", "oro"]);
    });

    it("sin porcentaje no hay medalla", () => {
        expect(medallasGanadas(null)).toEqual([]);
    });
});

describe("formatearTiempo", () => {
    it("usa coma decimal y segundos", () => {
        expect(formatearTiempo(0)).toBe("0,0 s");
        expect(formatearTiempo(8_420)).toBe("8,4 s");
        expect(formatearTiempo(59_400)).toBe("59,4 s");
    });

    it("pasa a minutos a partir de uno", () => {
        expect(formatearTiempo(60_000)).toBe("1:00,0");
        expect(formatearTiempo(64_250)).toBe("1:04,3");
    });

    it("no muestra tiempos negativos", () => {
        expect(formatearTiempo(-500)).toBe("0,0 s");
    });
});

describe("leerProgreso", () => {
    it("empieza vacío sin almacén", () => {
        expect(leerProgreso(null)).toEqual({ lecciones: {} });
        expect(leerProgreso(almacenFalso())).toEqual({ lecciones: {} });
    });

    it("ignora un contenido roto", () => {
        expect(leerProgreso(almacenFalso("{roto"))).toEqual({ lecciones: {} });
        expect(leerProgreso(almacenFalso('{"lecciones":3}'))).toEqual({ lecciones: {} });
        expect(leerProgreso(almacenFalso("[]"))).toEqual({ lecciones: {} });
    });

    it("lee lo guardado", () => {
        const almacen = almacenFalso(
            JSON.stringify({
                lecciones: { "fila-guia": { mejor: 30000, intentos: 2, medallas: ["bronce"] } },
            })
        );
        expect(leerProgreso(almacen).lecciones["fila-guia"].mejor).toBe(30000);
    });
});

describe("guardarResultado", () => {
    it("guarda el mejor tiempo y las medallas de ese tiempo", () => {
        const primera = guardarResultado({ lecciones: {} }, "fila-guia", 30_000, 30);
        expect(primera.porcentaje).toBe(100);
        expect(primera.medallas).toEqual(["bronce", "plata", "oro"]);
        expect(primera.leccion.mejor).toBe(30_000);
        expect(primera.leccion.intentos).toBe(1);
    });

    it("no empeora el mejor tiempo al repetir más despacio", () => {
        const primera = guardarResultado({ lecciones: {} }, "fila-guia", 30_000, 30);
        const segunda = guardarResultado(primera.progreso, "fila-guia", 60_000, 30);
        expect(segunda.progreso.lecciones["fila-guia"].mejor).toBe(30_000);
        expect(segunda.progreso.lecciones["fila-guia"].medallas).toEqual([
            "bronce",
            "plata",
            "oro",
        ]);
        expect(segunda.progreso.lecciones["fila-guia"].intentos).toBe(2);
        expect(segunda.medallas).toEqual([]);
    });

    it("mejora el tiempo y las medallas", () => {
        const lento = guardarResultado({ lecciones: {} }, "fila-guia", 45_000, 30);
        expect(lento.medallas).toEqual(["bronce"]);
        const rapido = guardarResultado(lento.progreso, "fila-guia", 20_000, 30);
        expect(rapido.progreso.lecciones["fila-guia"].mejor).toBe(20_000);
        expect(rapido.progreso.lecciones["fila-guia"].medallas).toEqual(["bronce", "plata", "oro"]);
    });
});

describe("escribirProgreso y contarMedallas", () => {
    it("escribe y recupera el progreso", () => {
        const almacen = almacenFalso();
        const { progreso } = guardarResultado({ lecciones: {} }, "fila-guia", 25_000, 30);
        expect(escribirProgreso(almacen, progreso)).toBe(true);
        expect(leerProgreso(almacen).lecciones["fila-guia"].mejor).toBe(25_000);
    });

    it("falla sin almacén sin lanzar", () => {
        expect(escribirProgreso(null, { lecciones: {} })).toBe(false);
    });

    it("cuenta medallas de todas las lecciones", () => {
        const una = guardarResultado({ lecciones: {} }, "a", 20_000, 30);
        const dos = guardarResultado(una.progreso, "b", 40_000, 30);
        expect(contarMedallas(dos.progreso)).toEqual({ bronce: 2, plata: 1, oro: 1 });
        expect(contarMedallas({ lecciones: {} })).toEqual({ bronce: 0, plata: 0, oro: 0 });
    });
});
