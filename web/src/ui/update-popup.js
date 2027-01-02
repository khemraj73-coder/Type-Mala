// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai
import { checkForUpdate, detectPlatform } from "../engine/updater.js";
const SKIP_KEY = "type-mala-skip-version";
const HOURS = 6 * 3600 * 1000;

export function startUpdateChecks({ doc, current, storage, nav = navigator, openExternal }) {
  let shown = false, timer = null;
  const platform = detectPlatform(nav.userAgent, nav.platform);
  const note = doc.getElementById("net-note");
  const setNote = offline => { if (note) { note.hidden = !offline; } };
  async function run() {
    clearTimeout(timer);
    if (nav.onLine === false) { setNote(true); return; }
    const skipped = (() => { try { return storage?.getItem(SKIP_KEY) || ""; } catch { return ""; } })();
    const info = shown ? null : await checkForUpdate({ current, platform, skipped });
    if (info) { shown = true; show(info); }
    timer = setTimeout(run, HOURS);
  }
  function show(info) {
    const wrap = doc.createElement("div");
    wrap.className = "update-backdrop";
    wrap.innerHTML = '<div class="update-dialog" role="dialog" aria-modal="true" aria-labelledby="upd-h"><h2 id="upd-h"></h2><p class="upd-ver"></p><p class="upd-notes"></p><div class="upd-actions"><button class="upd-go"></button><button class="upd-later">पछि · Later</button><button class="upd-skip">यो संस्करण छोड्नुहोस् · Skip</button></div></div>';
    wrap.querySelector("h2").textContent = "नयाँ संस्करण तयार छ · Update available";
    wrap.querySelector(".upd-ver").textContent = "Type-Mala v" + info.version + " (अहिले v" + current + ")";
    wrap.querySelector(".upd-notes").textContent = info.notes || "";
    const go = wrap.querySelector(".upd-go");
    go.textContent = info.direct ? "अहिले अपडेट गर्नुहोस् · Update now" : "Release पेज खोल्नुहोस् · Open release";
    const close = () => wrap.remove();
    go.addEventListener("click", () => { openExternal(info.url); close(); });
    wrap.querySelector(".upd-later").addEventListener("click", close);
    wrap.querySelector(".upd-skip").addEventListener("click", () => { try { storage?.setItem(SKIP_KEY, info.version); } catch { /* ignore */ } close(); });
    doc.body.append(wrap);
    go.focus();
  }
  async function checkNow() {
    if (nav.onLine === false) return "offline";
    const info = await checkForUpdate({ current, platform, skipped: "" });
    if (!info) return "current";
    shown = true; show(info); return "available";
  }
  const view = doc.defaultView;
  view.addEventListener("online", () => { setNote(false); setTimeout(run, 1500); });
  view.addEventListener("offline", () => setNote(true));
  setNote(nav.onLine === false);
  // Never block startup: first check runs well after the UI is interactive.
  setTimeout(run, 2500);
  return { checkNow };
}
