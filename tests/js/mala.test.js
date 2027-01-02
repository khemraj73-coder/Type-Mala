// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { malaProgress } from "../../web/src/engine/mala.js";
import { APP_VERSION } from "../../web/src/version.js";

test("lights beads in proportion to correct aksharas", () => {
  const s = st => ({ unit: "क", status: st });
  assert.deepEqual(malaProgress([]), { percent: 0, lit: 0, complete: false });
  assert.deepEqual(malaProgress([s("correct"), s("pending"), s("pending"), s("pending")], 12), { percent: 25, lit: 3, complete: false });
  assert.equal(malaProgress([s("correct"), s("wrong")], 12).lit, 6);
  assert.deepEqual(malaProgress([s("correct"), s("correct")], 12), { percent: 100, lit: 12, complete: true });
  assert.equal(malaProgress([s("correct"), { unit: "x", status: "correct", extra: true }]).percent, 100);
});

test("app version matches package.json and pyproject", () => {
  const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url)));
  const py = readFileSync(new URL("../../pyproject.toml", import.meta.url), "utf8");
  assert.equal(pkg.version, APP_VERSION);
  assert.match(py, new RegExp(`version="${APP_VERSION.replaceAll(".", "\\.")}"`));
});
