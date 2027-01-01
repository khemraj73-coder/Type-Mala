// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai
// Release check for every platform. Optional, anonymous GET to the public GitHub
// Releases API (no account, no telemetry, nothing sent). Offline => silently skipped.
export const RELEASES_API = "https://api.github.com/repos/khemraj73-coder/Type-Mala/releases/latest";
export const RELEASES_PAGE = "https://github.com/khemraj73-coder/Type-Mala/releases/latest";

export function parseVersion(text) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(text || "").trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

export function isNewer(candidate, current) {
  const a = parseVersion(candidate), b = parseVersion(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

// Which Release file suits this device (direct app files, never zips).
export function detectPlatform(ua = "", platform = "") {
  const s = `${ua} ${platform}`;
  if (/Android/i.test(s)) return "android";
  if (/iPhone|iPad|iPod/i.test(s)) return "ios";
  if (/Win/i.test(s)) return "windows";
  if (/Mac/i.test(s)) return /arm|Apple/i.test(s) ? "mac-arm64" : "mac";
  if (/Linux|X11/i.test(s)) return "linux";
  return "other";
}

export function pickAsset(assets, platform) {
  const list = (assets || []).filter(a => a && a.browser_download_url && !/\.(zip|yml|txt|blockmap)$/i.test(a.name));
  const find = re => list.find(a => re.test(a.name));
  const order = {
    android: [/\.apk$/i],
    ios: [/\.ipa$/i],
    windows: [/Desktop-Setup.*\.exe$/i, /Setup.*\.exe$/i, /\.exe$/i],
    "mac-arm64": [/mac-arm64\.dmg$/i, /\.dmg$/i],
    mac: [/mac-x64\.dmg$/i, /\.dmg$/i],
    linux: [/\.AppImage$/i, /\.deb$/i]
  }[platform] || [];
  for (const re of order) { const hit = find(re); if (hit) return hit; }
  return null;
}

export function summarize(release, platform) {
  if (!release || typeof release !== "object") return null;
  const version = String(release.tag_name || "").replace(/^v/, "");
  if (!parseVersion(version)) return null;
  const asset = pickAsset(release.assets, platform);
  const notes = String(release.body || "").replace(/[#*`>_]/g, "").split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 4).join(" · ").slice(0, 280);
  return { version, notes, url: asset ? asset.browser_download_url : RELEASES_PAGE, direct: Boolean(asset), page: release.html_url || RELEASES_PAGE };
}

export async function checkForUpdate({ current, platform, fetchImpl = globalThis.fetch, timeoutMs = 6000, skipped = "" }) {
  if (typeof fetchImpl !== "function") return null;
  const ctl = typeof AbortController === "function" ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), timeoutMs) : null;
  try {
    const res = await fetchImpl(RELEASES_API, { headers: { Accept: "application/vnd.github+json" }, signal: ctl?.signal, cache: "no-store", credentials: "omit" });
    if (!res.ok) return null;
    const info = summarize(await res.json(), platform);
    if (!info || !isNewer(info.version, current) || info.version === skipped) return null;
    return info;
  } catch { return null; } finally { if (timer) clearTimeout(timer); }
}
