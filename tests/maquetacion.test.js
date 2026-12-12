import { describe, expect, it } from "vitest";
import { comparar } from "../scripts/lib/maquetacion.mjs";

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
