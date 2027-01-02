// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
import test from "node:test";
import assert from "node:assert/strict";
import { createTargetRenderer } from "../../web/src/ui/target-renderer.js";

class FakeElement {
  constructor(tagName) { this.tagName = tagName; this.children = []; this.className = ""; this.textContent = ""; }
  append(child) { this.children.push(child); }
  replaceChildren(...children) { this.children = [...children]; }
  removeChild(child) { const i = this.children.indexOf(child); if (i >= 0) this.children.splice(i, 1); return child; }
}
const fakeDocument = { createElement: tag => new FakeElement(tag) };

test("reuses existing passage nodes across keystrokes", () => {
  const target = new FakeElement("div");
  const render = createTargetRenderer(fakeDocument, target);
  render("कखग", [{unit:"क",status:"pending"},{unit:"ख",status:"pending"},{unit:"ग",status:"pending"}], 0, false);
  const nodes = [...target.children];
  assert.equal(nodes[0].className, "unit current");
  render("कखग", [{unit:"क",status:"correct"},{unit:"ख",status:"pending"},{unit:"ग",status:"pending"}], 1, false);
  assert.deepEqual(target.children, nodes);
  assert.equal(target.children[0].className, "unit done");
  assert.equal(target.children[1].className, "unit current");
});

test("adds and removes only overflow nodes", () => {
  const target = new FakeElement("div");
  const render = createTargetRenderer(fakeDocument, target);
  render("कख", [{unit:"क",status:"pending"},{unit:"ख",status:"pending"}], 0, false);
  const first = target.children[0];
  render("कख", [{unit:"क",status:"correct"},{unit:"ख",status:"correct"},{unit:"ग",status:"wrong",extra:true}], 3, false);
  assert.equal(target.children.length, 3);
  assert.equal(target.children[0], first);
  assert.equal(target.children[2].className, "unit wrong");
  render("कख", [{unit:"क",status:"pending"},{unit:"ख",status:"pending"}], 0, false);
  assert.equal(target.children.length, 2);
  assert.equal(target.children[0], first);
});

test("rebuilds nodes when lesson text or blind mode changes", () => {
  const target = new FakeElement("div");
  const render = createTargetRenderer(fakeDocument, target);
  render("कख", [{unit:"क",status:"pending"},{unit:"ख",status:"pending"}], 0, false);
  const first = target.children[0];
  render("कख", [{unit:"क",status:"pending"},{unit:"ख",status:"pending"}], 0, true);
  assert.notEqual(target.children[0], first);
  assert.equal(target.children[0].textContent, "•");
  assert.equal(target.children[0].className, "unit");
  render("नयाँ", [{unit:"नयाँ",status:"pending"}], 0, true);
  assert.equal(target.children.length, 1);
});
