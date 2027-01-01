// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai
// Akshar Mala progress: how many garland beads light up for the typed lesson.
export function malaProgress(states, beadCount = 12) {
  const expected = states.filter(state => !state.extra);
  const total = expected.length;
  if (!total) return { percent: 0, lit: 0, complete: false };
  const correct = expected.filter(state => state.status === "correct").length;
  const percent = Math.round((Math.min(correct, total) / total) * 100);
  return { percent, lit: Math.floor((percent / 100) * beadCount), complete: correct >= total };
}
