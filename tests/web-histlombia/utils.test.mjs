import assert from "node:assert/strict";
import { test } from "vitest";

import { clamp, easeOutCubic, formatNumber } from "../../web-histlombia/js/modules/utils.js";

test("clamp acota por debajo y por arriba", () => {
    assert.equal(clamp(-5, 0, 10), 0);
    assert.equal(clamp(5, 0, 10), 5);
    assert.equal(clamp(25, 0, 10), 10);
});

test("easeOutCubic empieza en 0, termina en 1 y no se sale del rango", () => {
    assert.equal(easeOutCubic(0), 0);
    assert.equal(easeOutCubic(1), 1);
    assert.ok(easeOutCubic(0.5) > 0.5);
    assert.equal(easeOutCubic(-2), 0);
    assert.equal(easeOutCubic(3), 1);
});

test("formatNumber usa el separador de miles colombiano", () => {
    assert.equal(formatNumber(0), "0");
    assert.equal(formatNumber(44), "44");
    assert.equal(formatNumber(3000), "3.000");
    assert.equal(formatNumber(46612), "46.612");
});
