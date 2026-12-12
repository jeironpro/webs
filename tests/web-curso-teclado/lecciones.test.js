import { describe, it, expect } from "vitest";
import { ETAPAS, LECCIONES, leccionesDeEtapa } from "../../web-curso-teclado/js/lecciones.js";
import { TECLADOS, faltaEnTeclado, tecladoPorId } from "../../web-curso-teclado/js/teclados.js";

const ALFABETO = "abcdefghijklmnopqrstuvwxyz";

describe("lecciones", () => {
    it("son cien, en diez etapas de diez", () => {
        expect(LECCIONES).toHaveLength(100);
        expect(ETAPAS).toHaveLength(10);
        for (let etapa = 0; etapa < 10; etapa += 1) {
            expect(leccionesDeEtapa(etapa)).toHaveLength(10);
        }
    });

    it("tienen id único y numeración por etapa", () => {
        const ids = new Set(LECCIONES.map((leccion) => leccion.id));
        expect(ids.size).toBe(100);
        LECCIONES.forEach((leccion) => {
            expect(leccion.numero).toBeGreaterThanOrEqual(1);
            expect(leccion.numero).toBeLessThanOrEqual(10);
            expect(leccion.id).toBe(
                `${leccion.etapaId}-${String(leccion.numero).padStart(2, "0")}`
            );
        });
    });

    it("todas tienen título, pista, texto y objetivo", () => {
        LECCIONES.forEach((leccion) => {
            expect(leccion.titulo.length, leccion.id).toBeGreaterThan(2);
            expect(leccion.teclas.length, leccion.id).toBeGreaterThan(0);
            expect(leccion.texto.length, leccion.id).toBeGreaterThan(15);
            expect(leccion.objetivo, leccion.id).toBeGreaterThan(10);
        });
    });

    it("no tienen espacios dobles, ni al principio, ni al final", () => {
        LECCIONES.forEach((leccion) => {
            expect(leccion.texto, leccion.id).toBe(leccion.texto.trim());
            expect(leccion.texto.includes("  "), leccion.id).toBe(false);
        });
    });

    it("la primera etapa solo usa la fila guía", () => {
        const permitidas = new Set([..."asdfghjkl; "]);
        leccionesDeEtapa(0).forEach((leccion) => {
            [...leccion.texto].forEach((caracter) => {
                expect(permitidas.has(caracter), `${leccion.id}: «${caracter}»`).toBe(true);
            });
        });
    });

    it("las lecciones de números solo usan cifras", () => {
        leccionesDeEtapa(4).forEach((leccion) => {
            [...leccion.texto].forEach((caracter) => {
                expect(/[0-9a-h ]/.test(caracter), `${leccion.id}: «${caracter}»`).toBe(true);
            });
        });
    });

    it("la lección de acentos trae eñe y tildes", () => {
        const acentos = LECCIONES.find((leccion) => leccion.titulo === "Acentos y eñe");
        expect(acentos).toBeTruthy();
        expect(acentos.texto).toMatch(/[ñáéíóú]/);
    });

    it("cada teclado escribe todas las letras y los números", () => {
        TECLADOS.forEach((teclado) => {
            const faltanLetras = faltaEnTeclado(ALFABETO + "0123456789", teclado);
            expect(faltanLetras, teclado.id).toEqual([]);
        });
    });

    it("en español se pueden hacer las cien lecciones", () => {
        const es = tecladoPorId("es");
        const imposibles = LECCIONES.filter(
            (leccion) => faltaEnTeclado(leccion.texto, es).length > 0
        );
        expect(imposibles.map((leccion) => leccion.id)).toEqual([]);
    });

    it("en un teclado sin eñe solo falla la lección de acentos", () => {
        const us = tecladoPorId("us");
        const imposibles = LECCIONES.filter(
            (leccion) => faltaEnTeclado(leccion.texto, us).length > 0
        );
        expect(imposibles.map((leccion) => leccion.titulo)).toEqual(["Acentos y eñe"]);
    });
});
