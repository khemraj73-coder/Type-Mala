import test from "node:test";
import assert from "node:assert/strict";
import { isNewer, pickAsset, detectPlatform, summarize, checkForUpdate } from "../../web/src/engine/updater.js";
const assets = ["Type-Mala-0.4.0-mac-arm64.zip","Type-Mala-0.4.0-mac-arm64.dmg","Type-Mala-0.4.0-android.apk","Type-Mala-Desktop-Setup-0.4.0-x64.exe","Type-Mala-0.4.0-linux-x86_64.AppImage","Type-Mala-0.4.0-ios-unsigned.ipa"].map(name => ({ name, browser_download_url: "https://github.com/x/" + name }));
test("version compare", () => { assert.ok(isNewer("v0.4.0", "0.3.9")); assert.ok(!isNewer("0.3.0", "0.3.0")); assert.ok(!isNewer("junk", "0.3.0")); });
test("platform assets are direct files, never zip", () => {
  assert.match(pickAsset(assets, "mac-arm64").name, /\.dmg$/); assert.match(pickAsset(assets, "android").name, /\.apk$/);
  assert.match(pickAsset(assets, "windows").name, /\.exe$/); assert.match(pickAsset(assets, "linux").name, /AppImage$/);
  assert.equal(detectPlatform("Mozilla/5.0 (Linux; Android 14)", ""), "android");
});
test("summarize falls back to release page", () => { const s = summarize({ tag_name: "v0.4.0", body: "# Hi\n- one", assets: [] }, "windows"); assert.equal(s.direct, false); assert.match(s.notes, /Hi/); });
test("offline or failing fetch is silent", async () => {
  assert.equal(await checkForUpdate({ current: "0.3.0", platform: "windows", fetchImpl: async () => { throw new Error("offline"); } }), null);
  const ok = await checkForUpdate({ current: "0.3.0", platform: "android", fetchImpl: async () => ({ ok: true, json: async () => ({ tag_name: "v0.4.0", assets }) }) });
  assert.equal(ok.version, "0.4.0"); assert.equal(ok.direct, true);
  assert.equal(await checkForUpdate({ current: "0.3.0", platform: "android", skipped: "0.4.0", fetchImpl: async () => ({ ok: true, json: async () => ({ tag_name: "v0.4.0", assets }) }) }), null);
});
