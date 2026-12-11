import { describe, expect, test } from "vitest";
import { calcularPorcentaje, letraDe, mensajeFinal } from "../../web-query-lab/js/puntaje.js";

describe("letraDe", () => {
    test("devuelve la letra de cada opción", () => {
        expect(letraDe(0)).toBe("A");
        expect(letraDe(3)).toBe("D");
    });

    test("cae al número cuando no hay letra", () => {
        expect(letraDe(6)).toBe("7");
    });
});

describe("calcularPorcentaje", () => {
    test("redondea el porcentaje de aciertos", () => {
        expect(calcularPorcentaje(40, 50)).toBe(80);
        expect(calcularPorcentaje(1, 3)).toBe(33);
    });

    test("devuelve 0 sin preguntas", () => {
        expect(calcularPorcentaje(0, 0)).toBe(0);
    });
});

describe("mensajeFinal", () => {
    test("cambia el mensaje según el tramo", () => {
        expect(mensajeFinal(95)).toContain("Dominio");
        expect(mensajeFinal(80)).toContain("Buen nivel");
        expect(mensajeFinal(60)).toContain("buen camino");
        expect(mensajeFinal(20)).toContain("repasar");
    });
});
