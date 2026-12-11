import { describe, expect, test } from "vitest";
import {
    alternarLeccion,
    calcularAvance,
    leerProgreso,
    serializarProgreso,
} from "../../web-the-professor/js/progreso-datos.js";

describe("leerProgreso", () => {
    test("devuelve la lista guardada sin repetidos", () => {
        expect(leerProgreso('["00-entorno","01-http","00-entorno"]')).toEqual([
            "00-entorno",
            "01-http",
        ]);
    });

    test("tolera datos rotos o que no son lista", () => {
        expect(leerProgreso(null)).toEqual([]);
        expect(leerProgreso("{roto")).toEqual([]);
        expect(leerProgreso('"texto"')).toEqual([]);
        expect(leerProgreso('["Con Mayusculas", 3, null]')).toEqual([]);
    });
});

describe("serializarProgreso", () => {
    test("guarda slugs únicos y ordenados", () => {
        expect(serializarProgreso(["b-dos", "a-uno", "b-dos"])).toBe('["a-uno","b-dos"]');
    });

    test("ignora valores que no son slugs", () => {
        expect(serializarProgreso(["ok-uno", "no vale", null])).toBe('["ok-uno"]');
    });
});

describe("alternarLeccion", () => {
    test("añade la lección si no estaba", () => {
        expect(alternarLeccion([], "03-concurrencia")).toEqual(["03-concurrencia"]);
    });

    test("la quita si ya estaba, sin mutar la lista original", () => {
        const lista = ["03-concurrencia", "04-estructuras"];
        expect(alternarLeccion(lista, "03-concurrencia")).toEqual(["04-estructuras"]);
        expect(lista).toEqual(["03-concurrencia", "04-estructuras"]);
    });

    test("descarta slugs no válidos", () => {
        expect(alternarLeccion(["ok-uno"], "no vale")).toEqual(["ok-uno"]);
    });
});

describe("calcularAvance", () => {
    test("calcula el porcentaje entero", () => {
        expect(calcularAvance(2, 59)).toEqual({
            hechas: 2,
            total: 59,
            porcentaje: 3,
        });
    });

    test("no pasa del total ni divide entre cero", () => {
        expect(calcularAvance(3, 2)).toEqual({
            hechas: 2,
            total: 2,
            porcentaje: 100,
        });
        expect(calcularAvance(0, 0)).toEqual({ hechas: 0, total: 0, porcentaje: 0 });
        expect(calcularAvance(-2, 59)).toEqual({ hechas: 0, total: 59, porcentaje: 0 });
    });
});
