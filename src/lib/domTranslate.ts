// Replaces the English text on screen with Hindi or Kannada, including placeholders and results.
// Numbers are taken out before the lookup and put back afterwards, so they are never altered.
import generated from "./translations.json";
import { Language, WORDS } from "./i18n";

const NUMBER = /\d+(?:\.\d+)?/g;
const ATTRIBUTES = ["placeholder", "aria-label", "title"];

function dictionary() {
  const all = new Map<string, [string, string]>();
  const add = (english: string, pair: [string, string]) => {
    let n = 0;
    const hole = () => `{${n++}}`;
    const key = english.replace(NUMBER, hole);
    // hand-written entries contain real numbers, so give their translations the same holes
    const values: string[] = english.match(NUMBER) ?? [];
    const mask = (text: string) => values.reduce((out, value, i) => out.replace(value, `{${i}}`), text);
    all.set(key, [mask(pair[0]), mask(pair[1])]);
  };
  Object.entries(generated as unknown as Record<string, [string, string]>).forEach(([k, v]) => all.set(k, v));
  Object.entries(WORDS).forEach(([k, v]) => add(k, v));
  return all;
}

export function translateText(words: Map<string, [string, string]>, language: Language, text: string) {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!/[A-Za-z]/.test(clean)) return text;
  const values: string[] = [];
  const key = clean.replace(NUMBER, (value) => `{${values.push(value) - 1}}`);
  const pair = words.get(key);
  if (!pair) return text;
  const translated = pair[language === "hi" ? 0 : 1].replace(/\{(\d+)\}/g, (_, i) => values[Number(i)] ?? "");
  return text.replace(text.trim(), () => translated);
}

export function startTranslation(language: Language) {
  if (language === "en") return;
  const words = dictionary();
  const skip = (element: Element | null) => !!element?.closest("[data-no-translate], script, style");

  const visit = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (skip(node.parentElement)) return;
      const next = translateText(words, language, node.nodeValue ?? "");
      if (next !== node.nodeValue) node.nodeValue = next;
    } else if (node instanceof Element) {
      if (skip(node)) return;
      for (const name of ATTRIBUTES) {
        const value = node.getAttribute(name);
        if (value) {
          const next = translateText(words, language, value);
          if (next !== value) node.setAttribute(name, next);
        }
      }
      node.childNodes.forEach(visit);
    }
  };

  new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === "childList") change.addedNodes.forEach(visit);
      else visit(change.target);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
  visit(document.body);
}
