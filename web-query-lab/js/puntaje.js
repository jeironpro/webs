/* Utilidades puras del test: letras de opción, porcentaje y mensaje final. */

export const LETRAS = ["A", "B", "C", "D", "E", "F"];

export function letraDe(indice) {
    return LETRAS[indice] ?? String(indice + 1);
}

export function calcularPorcentaje(aciertos, total) {
    if (!Number.isFinite(total) || total <= 0) {
        return 0;
    }
    return Math.round((aciertos / total) * 100);
}

export function mensajeFinal(porcentaje) {
    if (porcentaje >= 90) {
        return "Dominio de bases de datos. Repasa solo los detalles que fallaste.";
    }
    if (porcentaje >= 75) {
        return "Buen nivel. Vuelve sobre las preguntas falladas y repite el test.";
    }
    if (porcentaje >= 50) {
        return "Vas por buen camino. Repasa las consultas y los tipos de datos.";
    }
    return "Conviene repasar los temas. Repite el test tras estudiar las bases.";
}
