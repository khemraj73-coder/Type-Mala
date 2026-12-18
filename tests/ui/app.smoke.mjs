// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { JSDOM, VirtualConsole } from "jsdom";

const root = new URL("../../", import.meta.url);
const html = readFileSync(new URL("web/index.html", root), "utf8");
const virtualConsole = new VirtualConsole();
const runtimeErrors = [];
virtualConsole.on("jsdomError", (error) => runtimeErrors.push(error));
virtualConsole.on("error", (error) => runtimeErrors.push(error));
const dom = new JSDOM(html, {
  url: "https://type-mala.test/",
  pretendToBeVisual: true,
  virtualConsole
});
const { window } = dom;
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
window.confirm = () => true;
window.HTMLElement.prototype.scrollIntoView = () => {};

globalThis.window = window;
globalThis.document = window.document;
globalThis.localStorage = window.localStorage;
// Keep Node's monotonic clock; assigning jsdom's clock here makes it recurse.
globalThis.Event = window.Event;
globalThis.MouseEvent = window.MouseEvent;

const flush = async (turns = 6) => {
  for (let index = 0; index < turns; index += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
};
const click = (id) => document.getElementById(id).dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
const change = (id, value) => {
  const element = document.getElementById(id);
  if (value !== undefined) element.value = value;
  element.dispatchEvent(new window.Event("change", { bubbles: true }));
};
const input = (id, value) => {
  const element = document.getElementById(id);
  element.value = value;
  element.dispatchEvent(new window.Event("input", { bubbles: true }));
};
const storedSessions = () => JSON.parse(window.localStorage.getItem("type-mala-sessions-v1") || "[]");
const downloads = [];
const downloadBlobs = new Map();
let downloadId = 0;
URL.createObjectURL = (blob) => {
  const url = `blob:https://type-mala.test/${++downloadId}`;
  downloadBlobs.set(url, blob);
  return url;
};
URL.revokeObjectURL = () => {};
window.HTMLAnchorElement.prototype.click = function () {
  downloads.push({ filename: this.download, url: this.href });
};

await import(new URL(`web/src/ui/app.js?dom-smoke=${Date.now()}`, root).href);
const { lessons } = await import(new URL("web/src/content/lessons.js", root).href);
await flush();

assert.equal(document.documentElement.dataset.appReady, "true");
assert.equal(document.querySelectorAll("#lesson option").length, 5);
assert.ok(document.querySelectorAll("#target .unit").length > 0);
assert.match(document.getElementById("storage-badge").textContent, /local storage|स्थानीय भण्डारण/);
for (const element of document.querySelectorAll("input, select, textarea")) {
  if (element.type === "hidden" || element.hidden) continue;
  assert.ok(element.labels?.length || element.getAttribute("aria-label"), `Unlabelled field: ${element.id}`);
}
for (const button of document.querySelectorAll("button")) {
  assert.ok(button.textContent.trim() || button.getAttribute("aria-label"), `Unlabelled button: ${button.id}`);
}
for (const tab of document.querySelectorAll('[role="tab"]')) {
  const panel = document.getElementById(tab.getAttribute("aria-controls"));
  assert.ok(panel, `Missing tab panel for ${tab.id}`);
  assert.equal(panel.getAttribute("aria-labelledby"), tab.id);
}
assert.equal([...document.querySelectorAll("[tabindex]")].some((element) => Number(element.tabIndex) > 0), false);

// Language switch and exact lesson completion with automatic save.
change("language", "en");
input("typing", lessons.en[0].text);
await flush(10);
assert.equal(storedSessions().length, 1, "completed lesson should save once");
assert.equal(storedSessions()[0].lesson_id, "en-01");
assert.equal(document.getElementById("typing").readOnly, true);
assert.equal(document.getElementById("completion").textContent, "100%");

// Dashboard reflects the saved session.
click("progress-tab");
await flush();
assert.equal(document.getElementById("progress-view").hidden, false);
assert.equal(document.getElementById("total").textContent, "1");
assert.equal(document.querySelectorAll("#history-list .history-row").length, 1);
assert.equal(document.querySelectorAll("#progress-chart .chart-item").length, 1);

// Custom lessons survive an ordinary restart.
click("practice-tab");
document.getElementById("custom-text").value = "hello world";
click("load-custom");
assert.equal(document.getElementById("lesson").value, "custom");
assert.equal(document.getElementById("target").textContent, "hello world");
input("typing", "hello world");
await flush(10);
assert.equal(storedSessions().length, 2);
click("reset");
assert.equal(document.getElementById("lesson").value, "custom");
assert.equal(document.getElementById("typing").value, "");

// Stop-on-error rejects a wrong prefix; no-backspace restores deleted text.
change("lesson", "0");
change("mode", "stop");
input("typing", "x");
assert.equal(document.getElementById("typing").value, "");
assert.equal(document.getElementById("hint").dataset.state, "warning");
change("mode", "noBackspace");
input("typing", "a");
input("typing", "");
assert.equal(document.getElementById("typing").value, "a");
change("mode", "continue");
click("reset");

// Named profiles select isolated history without deleting the default data.
click("settings-tab");
document.getElementById("new-profile").value = "Khem";
click("save-profile");
await flush();
assert.equal(document.getElementById("active-profile").value, "Khem");
click("progress-tab");
await flush();
assert.equal(document.getElementById("total").textContent, "0");
change("active-profile", "default");
await flush();
assert.equal(document.getElementById("total").textContent, "2");
assert.equal(storedSessions().length, 2);

// Accuracy game ends on its first error and saves the attempt.
change("language", "en");
click("games-tab");
change("game-mode", "accuracy");
click("game-start");
assert.equal(document.getElementById("game-input").disabled, false);
input("game-input", "x");
await flush(10);
assert.equal(document.getElementById("game-input").disabled, true);
assert.equal(storedSessions().length, 3);
assert.match(document.getElementById("game-result").textContent, /Score|स्कोर/);

// Sprint loads another passage after an exact passage and stops cleanly.
change("game-mode", "sprint");
click("game-start");
const firstTarget = document.getElementById("game-target").textContent;
input("game-input", firstTarget);
assert.equal(document.getElementById("game-input").value, "");
assert.notEqual(document.getElementById("game-target").textContent, firstTarget);
assert.equal(document.getElementById("game-input").disabled, false);
click("game-stop");
await flush(10);
assert.equal(document.getElementById("game-input").disabled, true);
assert.equal(storedSessions().length, 4);

// CSV, JSON backup, restore and confirmed deletion work through the same UI.
click("progress-tab");
await flush();
click("export");
await flush();
const csvDownload = downloads.find((item) => item.filename === "type-mala-progress.csv");
assert.ok(csvDownload, "CSV download should start");
const csv = await downloadBlobs.get(csvDownload.url).text();
assert.match(csv, /lesson_id,language,typed,wpm,accuracy,errors,profile/);
click("backup");
await flush();
const backupDownload = downloads.find((item) => item.filename === "type-mala-backup.json");
assert.ok(backupDownload, "JSON backup download should start");
const backup = JSON.parse(await downloadBlobs.get(backupDownload.url).text());
assert.equal(backup.app, "Type-Mala");
assert.equal(backup.sessions.length, 4);
const serializedBackup = JSON.stringify(backup);
Object.defineProperty(document.getElementById("backup-file"), "files", {
  configurable: true,
  value: [{ size: serializedBackup.length, text: async () => serializedBackup }]
});
document.getElementById("backup-file").dispatchEvent(new window.Event("change", { bubbles: true }));
await flush(10);
assert.equal(storedSessions().length, 8);
assert.equal(document.getElementById("total").textContent, "8");
click("clear-history");
await flush(10);
assert.equal(storedSessions().length, 0);
assert.equal(document.getElementById("total").textContent, "0");

// Appearance and interface language controls apply immediately.
click("settings-tab");
change("theme", "dark");
assert.equal(document.documentElement.dataset.theme, "dark");
change("font-scale", "1.2");
assert.equal(document.documentElement.style.getPropertyValue("--font-scale"), "1.2");
document.getElementById("high-contrast").checked = true;
document.getElementById("high-contrast").dispatchEvent(new window.Event("change", { bubbles: true }));
assert.equal(document.body.classList.contains("high-contrast"), true);
document.querySelector('[data-ui-language="en"]').dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
assert.equal(document.documentElement.lang, "en");
assert.equal(document.querySelector("#practice-tab span").textContent, "Practice");
assert.match(document.getElementById("level").options[0].textContent, /Level/);

await flush();
assert.deepEqual(runtimeErrors.map(String), []);
console.log("DOM smoke passed: practice, auto-save, custom text, modes, profiles, dashboard, games, CSV/backup/restore/delete, themes and i18n");
process.exit(0);
