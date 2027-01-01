export const ALL_CATEGORY = "todos";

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

export function filterItems(items, category) {
    if (category === ALL_CATEGORY) {
        return [...items];
    }
    return items.filter((item) => item.categories.includes(category));
}
