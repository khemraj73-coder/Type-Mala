// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai

export function analyzePerformance(sessions = []) {
  const valid = sessions.filter((s) => Number.isFinite(Number(s.wpm)) && Number.isFinite(Number(s.accuracy)));
  const recent = valid.slice(0, 10);
  if (!recent.length) return { sessions: 0, averageWpm: 0, averageAccuracy: 0, recommendedLevel: 1, focus: "accuracy", message: "सुरुमा सजिलो पाठबाट अभ्यास सुरु गर्नुहोस्।" };
  const averageWpm = recent.reduce((n, s) => n + Number(s.wpm), 0) / recent.length;
  const averageAccuracy = recent.reduce((n, s) => n + Number(s.accuracy), 0) / recent.length;
  const recommendedLevel = averageAccuracy < 85 ? 1 : averageAccuracy < 92 ? 2 : averageAccuracy < 97 ? 3 : Math.min(8, 1 + Math.floor(averageWpm / 12));
  const focus = averageAccuracy < 95 ? "accuracy" : "speed";
  return {
    sessions: recent.length,
    averageWpm: Number(averageWpm.toFixed(1)),
    averageAccuracy: Number(averageAccuracy.toFixed(1)),
    recommendedLevel,
    focus,
    message: focus === "accuracy"
      ? "पहिले शुद्धता बढाउनुहोस्। गति पछि आफैँ सुधारिन्छ।"
      : "शुद्धता राम्रो छ। अब बिस्तारै गति बढाउने अभ्यास गर्नुहोस्।"
  };
}

export function scoreSprint({ correct = 0, incorrect = 0, elapsedSeconds = 60 } = {}) {
  const total = Math.max(0, correct) + Math.max(0, incorrect);
  const minutes = Math.max(1, elapsedSeconds) / 60;
  return {
    correct,
    incorrect,
    accuracy: total ? Number((correct / total * 100).toFixed(1)) : 100,
    wpm: Number((Math.max(0, correct) / 5 / minutes).toFixed(1)),
    score: Math.max(0, correct) * 10 - Math.max(0, incorrect) * 5
  };
}

export function buildDashboard(sessions = []) {
  const valid = sessions.filter((s) => Number.isFinite(Number(s.wpm)) && Number.isFinite(Number(s.accuracy)));
  if (!valid.length) return { total: 0, averageWpm: 0, bestWpm: 0, averageAccuracy: 0, languages: { en: 0, ne: 0 }, recent: [] };
  return {
    total: valid.length,
    averageWpm: Number((valid.reduce((n, s) => n + Number(s.wpm), 0) / valid.length).toFixed(1)),
    bestWpm: Number(Math.max(...valid.map((s) => Number(s.wpm))).toFixed(1)),
    averageAccuracy: Number((valid.reduce((n, s) => n + Number(s.accuracy), 0) / valid.length).toFixed(1)),
    languages: { en: valid.filter((s) => s.language === "en").length, ne: valid.filter((s) => s.language === "ne").length },
    recent: valid.slice(0, 7).map((s) => ({ wpm: Number(s.wpm), accuracy: Number(s.accuracy), language: s.language }))
  };
}
