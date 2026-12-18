// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
import { countErrors, tokenizeAksharas } from "./akshara.js";

export function calculateMetrics({
  typed = "",
  expected = "",
  startedAt = 0,
  endedAt = globalThis.performance?.now?.() ?? Date.now(),
  errors
} = {}) {
  const typedUnits = tokenizeAksharas(typed);
  const expectedUnits = tokenizeAksharas(expected);
  const measuredElapsed = Number(endedAt) - Number(startedAt);
  const elapsedMs = Number.isFinite(measuredElapsed) ? Math.max(0, measuredElapsed) : 0;
  const minutes = Math.max(elapsedMs / 60000, 1 / 60000);
  const correct = typedUnits.reduce(
    (total, unit, index) => total + (unit === expectedUnits[index] ? 1 : 0),
    0
  );
  const suppliedErrors = Number(errors);
  const errorCount = errors == null
    ? countErrors(expected, typed)
    : Number.isFinite(suppliedErrors)
      ? Math.max(0, suppliedErrors)
      : countErrors(expected, typed);
  // A pasted lesson or a suspended clock must not create impossible history.
  // These sanity limits match the persistence layer's accepted WPM range.
  const grossWpm = Math.min(1000, typedUnits.length / 5 / minutes);
  const cpm = Math.min(5000, typedUnits.length / minutes);

  return {
    grossWpm,
    netWpm: Math.max(0, grossWpm - errorCount / minutes),
    cpm,
    accuracy: typedUnits.length ? correct / typedUnits.length * 100 : 100,
    errors: errorCount,
    correctUnits: correct,
    typedUnits: typedUnits.length,
    expectedUnits: expectedUnits.length,
    elapsedMs,
    completed: typedUnits.length === expectedUnits.length &&
      typedUnits.every((unit, index) => unit === expectedUnits[index])
  };
}
