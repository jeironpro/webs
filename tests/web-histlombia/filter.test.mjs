import assert from "node:assert/strict";
import { test } from "vitest";

import {
    ALL_CATEGORY,
    CATEGORY_LABELS,
    filterItems,
} from "../../web-histlombia/js/modules/filter.js";

const ITEMS = [
    { id: 1, categories: ["escobar"] },
    { id: 2, categories: ["popeye", "memoria"] },
    { id: 3, categories: ["violencia", "escobar", "estado"] },
    { id: 4, categories: ["popeye", "estado"] },
];

test('la categoría "todos" devuelve una copia con todos los elementos', () => {
    const result = filterItems(ITEMS, ALL_CATEGORY);
    assert.equal(result.length, 4);
    assert.notEqual(result, ITEMS);
    assert.deepEqual(
        result.map((item) => item.id),
        [1, 2, 3, 4]
    );
});

test("filtra por cada categoría presente en los elementos", () => {
    assert.deepEqual(
        filterItems(ITEMS, "escobar").map((item) => item.id),
        [1, 3]
    );
    assert.deepEqual(
        filterItems(ITEMS, "popeye").map((item) => item.id),
        [2, 4]
    );
    assert.deepEqual(
        filterItems(ITEMS, "estado").map((item) => item.id),
        [3, 4]
    );
    assert.deepEqual(
        filterItems(ITEMS, "memoria").map((item) => item.id),
        [2]
    );
    assert.deepEqual(
        filterItems(ITEMS, "violencia").map((item) => item.id),
        [3]
    );
});

test("una categoría desconocida no devuelve elementos", () => {
    assert.deepEqual(filterItems(ITEMS, "inexistente"), []);
});

test("las etiquetas cubren todas las categorías del archivo", () => {
    assert.deepEqual(Object.keys(CATEGORY_LABELS).sort(), [
        "contexto",
        "escobar",
        "estado",
        "memoria",
        "organizaciones",
        "popeye",
        "todos",
        "violencia",
    ]);
});

test("filtra la categoría de contexto histórico", () => {
    const items = [
        { id: 1, categories: ["contexto", "estado"] },
        { id: 2, categories: ["escobar"] },
    ];
    assert.deepEqual(
        filterItems(items, "contexto").map((item) => item.id),
        [1]
    );
});
