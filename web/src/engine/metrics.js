// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
import { tokenizeAksharas } from "./akshara.js";

/** Calculate transparent typing metrics; timestamps are monotonic milliseconds. */
export function calculateMetrics({ typed = "", expected = "", startedAt = 0,
  endedAt = globalThis.performance?.now?.() ?? Date.now(), errors } = {}) {
  const typedUnits = tokenizeAksharas(typed);
  const expectedUnits = tokenizeAksharas(expected);
  const elapsedMs = Math.max(0, Number(endedAt) - Number(startedAt));
  const minutes = Math.max(elapsedMs / 60000, 1 / 60000);
  const correct = typedUnits.reduce((n, unit, i) => n + (unit === expectedUnits[i] ? 1 : 0), 0);
  const errorCount = errors == null
    ? typedUnits.reduce((n, unit, i) => n + (unit === expectedUnits[i] ? 0 : 1), 0)
      + Math.max(0, typedUnits.length - expectedUnits.length)
    : Math.max(0, Number(errors));
  const accuracy = typedUnits.length ? correct / typedUnits.length * 100 : 100;
  const grossWpm = typedUnits.length / 5 / minutes;
  return {
    grossWpm, netWpm: Math.max(0, grossWpm - errorCount / minutes),
    cpm: typedUnits.length / minutes, accuracy, errors: errorCount,
    typedUnits: typedUnits.length, expectedUnits: expectedUnits.length,
    elapsedMs, completed: typedUnits.length >= expectedUnits.length
  };
}
