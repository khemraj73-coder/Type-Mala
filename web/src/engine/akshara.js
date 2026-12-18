// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
const markRE = /\p{M}/u;
const viramaRE = /[\u094D\u09CD\u0D4D\u0B4D\u0C4D\u0ACD\u0A4D\u0BCD\u0CCD\u0DCA]$/u;
let segmenter;

try {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    segmenter = new Intl.Segmenter("ne", { granularity: "grapheme" });
  }
} catch {
  // Older WebView2 versions use the grapheme fallback below.
}

function fallback(value) {
  const points = Array.from(value.normalize("NFC"));
  const out = [];
  for (const point of points) {
    if (!out.length) {
      out.push(point);
      continue;
    }
    if (
      markRE.test(point) ||
      out[out.length - 1].endsWith("\u200D") ||
      viramaRE.test(out[out.length - 1]) ||
      (out[out.length - 1].endsWith("\r") && point === "\n")
    ) {
      out[out.length - 1] += point;
    } else {
      out.push(point);
    }
  }
  return out;
}

export function tokenizeAksharas(input = "") {
  const value = String(input).normalize("NFC");
  return segmenter
    ? Array.from(segmenter.segment(value), (item) => item.segment)
    : fallback(value);
}

export function compareUnits(expected, actual) {
  const a = tokenizeAksharas(expected);
  const b = tokenizeAksharas(actual);
  return [
    ...a.map((unit, index) => ({
      unit,
      status: index >= b.length ? "pending" : b[index] === unit ? "correct" : "wrong"
    })),
    ...b.slice(a.length).map((unit) => ({ unit, status: "wrong", extra: true }))
  ];
}

export function countErrors(expected, actual) {
  const a = tokenizeAksharas(expected);
  const b = tokenizeAksharas(actual);
  // The positional comparison already includes inserted/extra graphemes. Adding
  // the overflow a second time inflated both error counts and net-WPM penalties.
  return b.reduce((total, unit, index) => total + (a[index] === unit ? 0 : 1), 0);
}
