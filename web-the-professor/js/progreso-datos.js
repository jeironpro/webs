/** Clave de localStorage donde vive la lista de lecciones completadas. */
export const CLAVE_PROGRESO = "the-professor:progreso";

const esSlugValido = (valor) => typeof valor === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(valor);

/**
 * Convierte lo guardado en localStorage en una lista de slugs única y limpia.
 * Acepta JSON roto, null o valores que no son lista: en ese caso, lista vacía.
 */
export const leerProgreso = (texto) => {
    if (!texto) {
        return [];
    }
    let datos;
    try {
        datos = JSON.parse(texto);
    } catch {
        return [];
    }
    if (!Array.isArray(datos)) {
        return [];
    }
    return [...new Set(datos.filter(esSlugValido))];
};

/** Lista lista para guardar: slugs únicos y ordenados. */
export const serializarProgreso = (lista) =>
    JSON.stringify([...new Set((lista ?? []).filter(esSlugValido))].sort());

/** Añade la lección o la quita, sin mutar la lista original. */
export const alternarLeccion = (lista, slug) => {
    const actual = leerProgreso(JSON.stringify(lista ?? []));
    if (!esSlugValido(slug)) {
        return actual;
    }
    return actual.includes(slug)
        ? actual.filter((elemento) => elemento !== slug)
        : [...actual, slug];
};

/** Porcentaje entero de lecciones completadas sobre el total. */
export const calcularAvance = (completadas, total) => {
    const totalSeguro = Math.max(0, total);
    const hechas = Math.min(Math.max(0, completadas), totalSeguro);
    const porcentaje = totalSeguro > 0 ? Math.round((hechas / totalSeguro) * 100) : 0;
    return { hechas, total: totalSeguro, porcentaje };
};
