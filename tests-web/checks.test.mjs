import assert from "node:assert/strict";
import test from "node:test";
import { bloodPressure, bloodSugar, bmi, oxygen, pulse, temperature, waistToHeight, worst } from "../src/lib/checks.ts";

const levels = (check, values) => values.map((v) => check(...[v].flat()).level);

test("blood pressure boundaries", () => {
  assert.deepEqual(levels(bloodPressure, [[110, 70], [120, 70], [134, 84], [135, 70], [110, 85], [89, 70], [110, 59], [180, 90], [150, 120]]),
    ["ok", "watch", "watch", "doctor", "doctor", "watch", "watch", "emergency", "emergency"]);
});

test("blood sugar boundaries", () => {
  assert.deepEqual(levels(bloodSugar, [53, 54, 71, 72, 99, 100, 125, 126, 300].map((v) => [v, true])),
    ["emergency", "doctor", "doctor", "ok", "ok", "watch", "watch", "doctor", "doctor"]);
  assert.deepEqual(levels(bloodSugar, [139, 140, 199, 200].map((v) => [v, false])), ["ok", "watch", "watch", "doctor"]);
});

test("oxygen, pulse and temperature boundaries", () => {
  assert.deepEqual(levels(oxygen, [92, 93, 94, 95]), ["emergency", "doctor", "doctor", "ok"]);
  assert.deepEqual(levels(pulse, [49, 50, 60, 100, 101, 121]), ["doctor", "watch", "ok", "ok", "watch", "doctor"]);
  assert.deepEqual(levels(temperature, [[98.6, "F"], [100.4, "F"], [104, "F"], [34.9, "C"], [37.9, "C"]]),
    ["ok", "watch", "doctor", "emergency", "ok"]);
});

test("body measures", () => {
  assert.equal(bmi(70, 170).value, 24.2);
  assert.equal(bmi(70, 170).asian, "Overweight");
  assert.equal(bmi(70, 170).who, "Healthy");
  assert.equal(waistToHeight(85, 170).band, "Increased health risk");
});

test("the most serious result wins", () => {
  assert.equal(worst([oxygen(99), oxygen(90), pulse(105)]), "emergency");
  assert.equal(worst([]), "ok");
});
