// Collect the website's English text from the source and translate what is missing into Hindi and Kannada.
// Needs GEMINI_API_KEY in ml/.env. Run: node scripts/translate.mjs
import { readFileSync, writeFileSync } from "node:fs";
import ts from "typescript";

const FILES = [
  ...["Index", "Checkup", "Bmi", "HealthCheck", "Chat", "Scan", "Tracker", "Hospitals", "FirstAid", "About", "NotFound"].map((n) => `src/pages/${n}.tsx`),
  ...["Page", "SiteFooter", "ProfileBar"].map((n) => `src/components/${n}.tsx`),
  "src/lib/checks.ts",
];
// messages that come from the Python server
const SERVER = [
  "An educational estimate from a 2015 US survey, not a diagnosis. Ask a doctor about your results.",
  "Too many requests. Wait a minute and try again.", "The upload is too large.", "Photo scanning is not set up on this server.",
  "Choose a JPG, PNG or WebP photo.", "An AI description can be wrong. It is not a diagnosis.",
  "Being physically active", "Eating vegetables daily", "Eating fruit daily", "Reaching a BMI of 24",
  "The AI service is busy. Try again shortly.", "The AI service failed.", "Could not reach the health service.", "Something went wrong.",
];
const OUT = "src/lib/translations.json";

// numbers become {0}, {1}... so one entry covers every value, and numbers can never be changed by translation
export const keyOf = (text) => {
  let n = 0;
  return text.trim().replace(/\s+/g, " ").replace(/\d+(?:\.\d+)?/g, () => `{${n++}}`);
};

const found = new Set();
const add = (text) => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!/[A-Za-z]{2}/.test(clean) || /^[A-Z-]+[:;]|^https?:|^\/|^@|^M[\d ]|^[a-z0-9_.:/#-]+$/.test(clean)) return;
  if (/(^| )(flex|grid|text-|rounded|border|px-|py-|h-|w-|bg-|gap-|space-y|font-)/.test(clean)) return;
  found.add(keyOf(clean));
};
for (const file of FILES) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const walk = (node) => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isJsxAttribute(node) && !/^(placeholder|aria-label|title|intro|alt)$/.test(node.name.getText())) {
      if (node.initializer && ts.isJsxExpression(node.initializer)) ts.forEachChild(node.initializer, walk);
      return;
    }
    if (ts.isJsxText(node) || ts.isStringLiteralLike(node)) add(node.text);
    else if (ts.isTemplateExpression(node)) {
      add(node.head.text + node.templateSpans.map((s) => "0" + s.literal.text).join(""));
    }
    ts.forEachChild(node, walk);
  };
  walk(source);
}
SERVER.forEach(add);
// drop entries that no longer match any text on the site
// words already translated by hand in i18n.ts
const manual = new Set([...readFileSync("src/lib/i18n.ts", "utf8").matchAll(/^ {2}"(.+)": \[/gm)].map((m) => keyOf(m[1])));

let done = {};
try {
  done = JSON.parse(readFileSync(OUT, "utf8"));
} catch {
  // first run
}
done = Object.fromEntries(Object.entries(done).filter(([k]) => found.has(k)));
const todo = [...found].filter((k) => !done[k] && !manual.has(k));
console.log(`strings: ${found.size}, to translate: ${todo.length}`);

const env = Object.fromEntries(readFileSync("ml/.env", "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => l.split(/=(.*)/s).slice(0, 2)));
// only Latin, punctuation and the target script: a model can slip other alphabets into a sentence
const COMMON = "\\x20-\\x7e\\u00a0-\\u00ff\\u0964\\u0965\\u200c\\u200d\\u2010-\\u2027\\u20b9\\u2190-\\u21ff";
const STRAY = { hi: new RegExp(`[^${COMMON}\\u0900-\\u097f]`), kn: new RegExp(`[^${COMMON}\\u0c80-\\u0cff]`) };
const places = (s) => (s.match(/\{\d+\}/g) ?? []).sort().join();
const valid = (english, hi, kn) =>
  typeof hi === "string" && typeof kn === "string" && places(hi) === places(english) && places(kn) === places(english) &&
  !STRAY.hi.test(hi) && !STRAY.kn.test(kn);

async function batch(items) {
  const prompt = "Translate these strings from a health website into simple, everyday Hindi and Kannada that a villager understands. " +
    "Keep placeholders like {0} exactly. Keep brand names (HealthFit AI, WHO, Google Gemini, GitHub), units (mmHg, mg/dL, kg, cm) and file formats. " +
    "Keep the medical meaning exact, especially 'not', 'do not' and urgency. " +
    'Reply with a JSON array, same order: [{"hi":"...","kn":"..."}].\n' + JSON.stringify(items);
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.TRANSLATE_MODEL ?? "gemini-3.6-flash"}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY.trim() },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }),
    signal: AbortSignal.timeout(100000),
  });
  if (!res.ok) return console.log("Gemini said", res.status);
  const out = JSON.parse((await res.json()).candidates[0].content.parts[0].text);
  if (out.length !== items.length) return console.log("length mismatch");
  items.forEach((english, i) => {
    if (valid(english, out[i].hi, out[i].kn)) done[english] = [out[i].hi, out[i].kn];
  });
  writeFileSync(OUT, JSON.stringify(done, null, 1) + "\n");
}

for (let round = 0; round < 3; round++) {
  const left = todo.filter((k) => !done[k]);
  if (!left.length) break;
  const size = round === 2 ? 5 : 25;
  const chunks = Array.from({ length: Math.ceil(left.length / size) }, (_, i) => left.slice(i * size, (i + 1) * size));
  for (let i = 0; i < chunks.length; i += 4) await Promise.all(chunks.slice(i, i + 4).map((c) => batch(c).catch((e) => console.log(e.message))));
}
writeFileSync(OUT, JSON.stringify(done, null, 1) + "\n");
console.log(`translated: ${Object.keys(done).length}, still missing: ${todo.filter((k) => !done[k]).length}`);
todo.filter((k) => !done[k]).slice(0, 15).forEach((k) => console.log("  missing:", k));
