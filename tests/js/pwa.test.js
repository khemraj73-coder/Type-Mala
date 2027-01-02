// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { APP_VERSION } from "../../web/src/version.js";

const web = fileURLToPath(new URL("../../web/", import.meta.url));
const walk = dir => readdirSync(dir).flatMap(name => { const p = join(dir, name); return statSync(p).isDirectory() ? walk(p) : [p]; });

test("service worker precaches every shipped web file and is versioned", () => {
  const sw = readFileSync(join(web, "service-worker.js"), "utf8");
  for (const file of walk(web)) {
    const rel = "./" + relative(web, file).split("\\").join("/");
    if (rel === "./service-worker.js") continue;
    assert.ok(sw.includes(`"${rel}"`), `${rel} missing from PRECACHE`);
  }
  for (const [, path] of sw.matchAll(/"(\.\/[^"]+\.[a-z0-9]+)"/g)) assert.ok(existsSync(join(web, path)), `${path} does not exist`);
  assert.ok(sw.includes(`type-mala-v${APP_VERSION}`), "cache name must follow the app version");
});

test("manifest icons exist and include maskable sizes", () => {
  const manifest = JSON.parse(readFileSync(join(web, "manifest.webmanifest"), "utf8"));
  assert.equal(manifest.short_name, "Type-Mala");
  for (const icon of manifest.icons) assert.ok(existsSync(join(web, icon.src)), icon.src);
  assert.ok(manifest.icons.some(i => i.purpose === "maskable" && i.sizes === "512x512"));
});
