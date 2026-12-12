// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
/**
 * Split text into user-perceived typing units. Intl.Segmenter follows Unicode
 * grapheme boundaries (including combining marks and virama conjuncts) on
 * supported runtimes. The fallback keeps combining marks and virama-linked
 * consonants attached rather than splitting a visible akshara.
 */
const markRE = /\p{M}/u;
const whitespaceRE = /^\s+$/u;
const punctuationOrSymbolRE = /^[\p{P}\p{S}]$/u;
const viramaRE = /[\u094D\u09CD\u0D4D\u0B4D\u0C4D\u0ACD\u0A4D\u0BCD\u0CCD\u0DCA]$/u;
let segmenter;
try {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    segmenter = new Intl.Segmenter("ne", { granularity: "grapheme" });
  }
} catch { /* use deterministic fallback */ }

function fallbackSegments(value) {
  const points = Array.from(value.normalize("NFC"));
  const units = [];
  for (const point of points) {
    if (!units.length) { units.push(point); continue; }
    if (markRE.test(point) || units[units.length - 1].endsWith("\u200D")) {
      units[units.length - 1] += point;
    } else if (viramaRE.test(units[units.length - 1])) {
      units[units.length - 1] += point;
    } else {
      units.push(point);
    }
  }
  return units;
}

export function tokenizeAksharas(input = "") {
  const value = String(input).normalize("NFC");
  if (segmenter) return Array.from(segmenter.segment(value), part => part.segment);
  return fallbackSegments(value);
}

export function compareUnits(expected, actual) {
  const target = tokenizeAksharas(expected);
  const typed = tokenizeAksharas(actual);
  return target.map((unit, index) => ({
    unit,
    status: index >= typed.length ? "pending" : typed[index] === unit ? "correct" : "wrong"
  }));
}

export function countErrors(expected, actual) {
  const target = tokenizeAksharas(expected);
  const typed = tokenizeAksharas(actual);
  return typed.reduce((total, unit, index) => total + (target[index] === unit ? 0 : 1), 0)
    + Math.max(0, typed.length - target.length);
}
