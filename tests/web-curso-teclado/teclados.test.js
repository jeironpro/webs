import { describe, it, expect } from "vitest";
import {
    TECLADOS,
    FISICOS,
    ANCHO_FILA,
    caracteresDe,
    faltaEnTeclado,
    filasDe,
    tecladoPorId,
} from "../../web-curso-teclado/js/teclados.js";

const FILAS_ESPERADAS = 5;

describe("catálogo de teclados", () => {
    it("tiene trece distribuciones con id único", () => {
        expect(TECLADOS.length).toBe(13);
        expect(new Set(TECLADOS.map((teclado) => teclado.id)).size).toBe(13);
    });

    it("cada teclado usa una forma física conocida", () => {
        TECLADOS.forEach((teclado) => {
            expect(Object.keys(FISICOS), teclado.id).toContain(teclado.fisico);
            expect(teclado.nombre.length, teclado.id).toBeGreaterThan(2);
            expect(teclado.distribucion.length, teclado.id).toBeGreaterThan(2);
        });
    });

    it("cada teclado tiene cinco filas y no pasa del ancho de la fila", () => {
        TECLADOS.forEach((teclado) => {
            const filas = filasDe(teclado);
            expect(filas, teclado.id).toHaveLength(FILAS_ESPERADAS);
            filas.forEach((fila, indice) => {
                const ancho = fila.reduce((suma, tecla) => suma + tecla.ancho, 0);
                expect(ancho, `${teclado.id} fila ${indice}`).toBeLessThanOrEqual(ANCHO_FILA);
            });
        });
    });

    it("todas las teclas de letras tienen dedo asignado", () => {
        TECLADOS.forEach((teclado) => {
            filasDe(teclado).forEach((fila) => {
                fila.forEach((tecla) => {
                    if (tecla.base === undefined) return;
                    expect(tecla.dedo, `${teclado.id}: ${tecla.base}`).toMatch(/^[id]-/);
                });
            });
        });
    });

    it("la fila guía tiene diez u once letras y la espaciadora existe", () => {
        TECLADOS.forEach((teclado) => {
            const filas = filasDe(teclado);
            const guia = filas[2].filter((tecla) => tecla.base !== undefined);
            expect(guia.length, teclado.id).toBeGreaterThanOrEqual(10);
            const espacio = filas[4].find((tecla) => tecla.base === " ");
            expect(espacio, teclado.id).toBeTruthy();
            expect(espacio.ancho, teclado.id).toBeGreaterThan(3);
        });
    });

    it("el espacio y las letras están en el conjunto de caracteres", () => {
        TECLADOS.forEach((teclado) => {
            const caracteres = caracteresDe(teclado);
            expect(caracteres.has(" "), teclado.id).toBe(true);
            expect(caracteres.has("a"), teclado.id).toBe(true);
            expect(caracteres.has("1"), teclado.id).toBe(true);
        });
    });

    it("conoce qué caracteres le faltan a cada teclado", () => {
        expect(faltaEnTeclado("niño", tecladoPorId("es"))).toEqual([]);
        expect(faltaEnTeclado("niño", tecladoPorId("us"))).toEqual(["ñ"]);
        expect(faltaEnTeclado("ç", tecladoPorId("br"))).toEqual([]);
        expect(faltaEnTeclado("ç", tecladoPorId("es"))).toEqual(["ç"]);
    });

    it("distingue las formas físicas por sus teclas", () => {
        const ansi = filasDe(tecladoPorId("us"));
        const iso = filasDe(tecladoPorId("es"));
        // ANSI no tiene la tecla extra junto al Shift izquierdo; ISO sí.
        expect(ansi[3][1].base).toBe("z");
        expect(iso[3][1].base).toBe("<");
        expect(iso[3][2].base).toBe("z");
    });

    it("reparte la fila de números entre los dedos correctos", () => {
        const filas = filasDe(tecladoPorId("es"));
        const dedo = (base) => filas[0].find((tecla) => tecla.base === base)?.dedo;
        expect(dedo("1")).toBe("i-menique");
        expect(dedo("2")).toBe("i-anular");
        expect(dedo("3")).toBe("i-medio");
        expect(dedo("4")).toBe("i-indice");
        expect(dedo("5")).toBe("i-indice");
        expect(dedo("6")).toBe("d-indice");
        expect(dedo("7")).toBe("d-indice");
        expect(dedo("8")).toBe("d-medio");
        expect(dedo("9")).toBe("d-anular");
        expect(dedo("0")).toBe("d-menique");
    });

    it("las teclas guía caen en los dedos que les tocan", () => {
        const filas = filasDe(tecladoPorId("es"));
        const dedo = (base) => filas[2].find((tecla) => tecla.base === base)?.dedo;
        expect(dedo("a")).toBe("i-menique");
        expect(dedo("s")).toBe("i-anular");
        expect(dedo("d")).toBe("i-medio");
        expect(dedo("f")).toBe("i-indice");
        expect(dedo("g")).toBe("i-indice");
        expect(dedo("h")).toBe("d-indice");
        expect(dedo("j")).toBe("d-indice");
        expect(dedo("k")).toBe("d-medio");
        expect(dedo("l")).toBe("d-anular");
        expect(dedo("ñ")).toBe("d-menique");
    });

    it("el teclado desconocido cae en el español", () => {
        expect(tecladoPorId("no-existe").id).toBe("es");
    });
});
