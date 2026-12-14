import { describe, expect, it } from "vitest";
import {
    comparar,
    declaracionVigente,
    desbordes,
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
    it("nombra el fichero con la web", () => {
        expect(nombreDeclaracion("web-csv")).toBe("web-csv.json");
    });

    it("solo vale para el commit base con el que se registró", () => {
        const declaracion = { base: "abc123", huella: "0123456789abcdef" };
        expect(declaracionVigente(declaracion, "abc123")).toBe(true);
        expect(declaracionVigente(declaracion, "def456")).toBe(false);
        expect(declaracionVigente(null, "abc123")).toBe(false);
        expect(declaracionVigente(declaracion, undefined)).toBe(false);
    });
});

describe("desbordes", () => {
    const fila = (tag, x, ancho, recortado = 0) => [tag, "", x, 0, ancho, 20, recortado];

    it("no encuentra nada cuando todo cabe", () => {
        const medido = { ancho: 320, scroll: 320, filas: [fila("MAIN", 0, 320)] };
        expect(desbordes(medido)).toMatchObject({ barra: false, barraPx: 0, fuera: [] });
    });

    it("detecta la barra horizontal", () => {
        const medido = { ancho: 320, scroll: 390, filas: [] };
        expect(desbordes(medido)).toMatchObject({ barra: true, barraPx: 70 });
    });

    it("tolera 1 px de barra", () => {
        expect(desbordes({ ancho: 320, scroll: 321, filas: [] }).barra).toBe(false);
    });

    it("detecta una caja que se sale por la derecha", () => {
        const medido = { ancho: 320, scroll: 320, filas: [fila("DIV", 300, 40)] };
        const problema = desbordes(medido);
        expect(problema.barra).toBe(false);
        expect(problema.fuera).toHaveLength(1);
    });

    it("no marca una caja que empieza fuera por la izquierda", () => {
        const medido = { ancho: 320, scroll: 320, filas: [fila("ASIDE", -400, 300)] };
        expect(desbordes(medido).fuera).toEqual([]);
    });

    it("no marca lo que vive dentro de un contenedor con scroll", () => {
        const medido = { ancho: 320, scroll: 320, filas: [fila("CODE", 300, 400, 1)] };
        expect(desbordes(medido).fuera).toEqual([]);
    });

    it("aguanta una medida sin filas", () => {
        expect(desbordes({}).fuera).toEqual([]);
        expect(desbordes({}).barra).toBe(false);
    });
});
