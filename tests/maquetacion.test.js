import { describe, expect, it } from "vitest";
import {
    comparar,
    compararDeclaracion,
    declaracionVigente,
    nombreDeclaracion,
} from "../scripts/lib/maquetacion.mjs";

const caja = (tag, x, y, ancho, alto) => [tag, "", x, y, ancho, alto];

describe("comparar cajas", () => {
    it("no encuentra diferencias con la misma lista", () => {
        const filas = [caja("MAIN", 0, 0, 390, 1200), caja("H1", 16, 32, 358, 40)];
        expect(comparar(filas, filas)).toEqual([]);
    });

    it("tolera un movimiento de 1 px", () => {
        const antes = [caja("H1", 16, 32, 358, 40)];
        const ahora = [caja("H1", 16, 33, 359, 40)];
        expect(comparar(antes, ahora)).toEqual([]);
    });

    it("detecta un movimiento de 2 px", () => {
        const antes = [caja("H1", 16, 32, 358, 40)];
        const ahora = [caja("H1", 16, 34, 358, 40)];
        const diferencias = comparar(antes, ahora);
        expect(diferencias).toHaveLength(1);
        expect(diferencias[0]).toMatchObject({ motivo: "caja", delta: 2 });
    });

    it("detecta un cambio de etiqueta", () => {
        const antes = [caja("H1", 16, 32, 358, 40)];
        const ahora = [caja("H2", 16, 32, 358, 40)];
        expect(comparar(antes, ahora)[0].motivo).toBe("etiqueta");
    });

    it("detecta elementos que faltan o sobran", () => {
        const antes = [caja("P", 0, 0, 100, 20), caja("P", 0, 20, 100, 20)];
        const ahora = [caja("P", 0, 0, 100, 20)];
        expect(comparar(antes, ahora)[0].motivo).toBe("falta");
        expect(comparar(ahora, antes)[0].motivo).toBe("anade");
    });
});

describe("maqueta declarada", () => {
    const medido = {
        alto: 1200,
        filas: [caja("MAIN", 0, 0, 390, 1200), caja("H1", 16, 32, 358, 40)],
    };

    it("nombra el fichero con la web y el ancho", () => {
        expect(nombreDeclaracion("web-csv", 390)).toBe("web-csv@390.json");
    });

    it("solo vale para el commit base con el que se registró", () => {
        const declaracion = { base: "abc123", ...medido };
        expect(declaracionVigente(declaracion, "abc123")).toBe(true);
        expect(declaracionVigente(declaracion, "def456")).toBe(false);
        expect(declaracionVigente(null, "abc123")).toBe(false);
    });

    it("acepta la medida que coincide caja por caja", () => {
        const declaracion = { base: "abc123", ...medido };
        expect(compararDeclaracion(declaracion, medido)).toEqual([]);
    });

    it("detecta una caja que se mueve más de 1 px", () => {
        const declaracion = { base: "abc123", ...medido };
        const otro = {
            alto: 1200,
            filas: [caja("MAIN", 0, 0, 390, 1200), caja("H1", 16, 36, 358, 40)],
        };
        expect(compararDeclaracion(declaracion, otro)).toHaveLength(1);
    });

    it("detecta un cambio de alto del documento", () => {
        const declaracion = { base: "abc123", ...medido };
        const otro = { alto: 1300, filas: medido.filas };
        expect(compararDeclaracion(declaracion, otro)[0].motivo).toBe("alto del documento");
    });
});
