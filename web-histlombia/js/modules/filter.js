/**
 * Lógica pura de filtrado de la cronología (sin dependencias del DOM, fácil de probar).
 */

/** Categoría comodín que muestra todos los hitos. */
export const ALL_CATEGORY = "todos";

/** Etiquetas legibles de cada categoría, usadas en el texto de estado. */
export const CATEGORY_LABELS = {
    [ALL_CATEGORY]: "Todos",
    escobar: "Escobar",
    popeye: "Popeye",
    violencia: "Violencia",
    estado: "Estado",
    contexto: "Contexto",
    organizaciones: "Organizaciones",
    memoria: "Memoria",
};

/**
 * Filtra una lista de elementos por categoría.
 * @template {{ categories: string[] }} T
 * @param {T[]} items Elementos con su lista de categorías.
 * @param {string} category Categoría seleccionada o ALL_CATEGORY.
 * @returns {T[]} Nueva lista con los elementos que coinciden.
 */
export function filterItems(items, category) {
    if (category === ALL_CATEGORY) {
        return [...items];
    }
    return items.filter((item) => item.categories.includes(category));
}
