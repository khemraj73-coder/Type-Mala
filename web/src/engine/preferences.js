// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai

export const DEFAULT_PREFERENCES = Object.freeze({
  fontScale: 1,
  highContrast: false,
  reducedMotion: false,
  soundEnabled: false,
  profile: "default",
  dailyGoal: 3
});

export function normalizePreferences(value = {}) {
  const scale = Number(value.fontScale);
  return {
    fontScale: Number.isFinite(scale) ? Math.min(1.6, Math.max(0.85, scale)) : 1,
    highContrast: value.highContrast === true,
    reducedMotion: value.reducedMotion === true,
    soundEnabled: value.soundEnabled === true,
    dailyGoal: Number.isFinite(Number(value.dailyGoal)) && value.dailyGoal !== null && value.dailyGoal !== "" ? Math.min(20, Math.max(1, Math.round(Number(value.dailyGoal)))) : 3,
    profile: typeof value.profile === "string" && value.profile.trim() ? value.profile.trim().slice(0, 40) : "default"
  };
}

export function loadPreferences(storage) {
  try {
    return normalizePreferences(JSON.parse(storage?.getItem("type-mala-preferences") || "{}"));
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(storage, preferences) {
  const normalized = normalizePreferences(preferences);
  try { storage?.setItem("type-mala-preferences", JSON.stringify(normalized)); } catch { /* storage may be disabled */ }
  return normalized;
}

export function playFeedbackTone(enabled, kind = "correct") {
  if (!enabled || typeof window === "undefined") return false;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return false;
  try {
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = kind === "error" ? 180 : kind === "complete" ? 740 : 520;
    gain.gain.setValueAtTime(0.045, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.09);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.09);
    oscillator.onended = () => context.close();
    return true;
  } catch {
    return false;
  }
}
