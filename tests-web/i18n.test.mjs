import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/lib/i18n.ts", import.meta.url), "utf8");

test("every translation has Hindi and Kannada", () => {
  const rows = [...source.matchAll(/^ {2}"(.+)": \["(.+)", "(.+)"\],$/gm)];
  assert.ok(rows.length > 60, `only ${rows.length} rows`);
  for (const [, english, hindi, kannada] of rows) {
    assert.match(hindi, /[\u0900-\u097F]/, english);
    assert.match(kannada, /[\u0C80-\u0CFF]/, english);
  }
});

test("menu and home page words are all translated", () => {
  const used = ["src/components/Page.tsx", "src/pages/Index.tsx"].map((p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8")).join("");
  const words = [...used.matchAll(/\["\/[a-z-]+", "([^"]+)"(?:, "([^"]+)", "([^"]+)")?\]/g)].flatMap((m) => m.slice(1).filter(Boolean));
  assert.ok(words.length > 30);
  for (const word of words) assert.ok(source.includes(`"${word}":`), word);
});
