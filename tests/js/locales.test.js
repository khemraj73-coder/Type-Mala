import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { locales, translate } from "../../web/src/content/locales.js";

const html = readFileSync(new URL("../../web/index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../../web/src/ui/app.js", import.meta.url), "utf8");

test("English and Nepali locale key sets match", () => {
  assert.deepEqual(Object.keys(locales.ne).sort(), Object.keys(locales.en).sort());
});

test("all static HTML and literal app translation keys exist", () => {
  const keys = new Set();
  for (const match of html.matchAll(/data-i18n(?:-placeholder|-aria-label)?="([^"]+)"/g)) keys.add(match[1]);
  for (const match of app.matchAll(/\bt\("([^"]+)"/g)) keys.add(match[1]);
  for (const language of ["en", "ne"]) {
    const missing = [...keys].filter((key) => !Object.hasOwn(locales[language], key));
    assert.deepEqual(missing, [], `${language} missing translations`);
  }
});

test("translation interpolates variables and falls back safely", () => {
  assert.equal(translate("en", "recommendedLevel", { level: 3 }), "Recommended level: 3");
  assert.equal(translate("unknown", "navPractice"), "Practice");
  assert.equal(translate("en", "missing-key"), "missing-key");
});

test("HTML ids are unique and literal app id references exist", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  const references = new Set([...app.matchAll(/\$\("([^"]+)"\)/g)].map((match) => match[1]));
  assert.deepEqual([...references].filter((id) => !ids.includes(id)), []);
});

test("preview HTML does not depend on remote assets", () => {
  assert.doesNotMatch(html, /(?:src|href)="https?:\/\//i);
});
