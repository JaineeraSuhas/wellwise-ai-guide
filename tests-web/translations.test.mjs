import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const words = JSON.parse(readFileSync(new URL("../src/lib/translations.json", import.meta.url), "utf8"));
const holes = (s) => (s.match(/\{\d+\}/g) ?? []).sort().join();
const COMMON = "\\x20-\\x7e\\u00a0-\\u00ff\\u0964\\u0965\\u200c\\u200d\\u2010-\\u2027\\u20b9\\u2190-\\u21ff";
const STRAY = [new RegExp(`[^${COMMON}\\u0900-\\u097f]`), new RegExp(`[^${COMMON}\\u0c80-\\u0cff]`)];

test("numbers survive translation and no character is garbled", () => {
  assert.ok(Object.keys(words).length > 250);
  for (const [english, pair] of Object.entries(words)) {
    pair.forEach((translated, i) => {
      assert.equal(holes(translated), holes(english), english);
      assert.doesNotMatch(translated, STRAY[i], english);
    });
  }
});
