// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
import { normalizeProfileName } from "./profiles.js";

export const DEFAULT_PREFERENCES = Object.freeze({
  fontScale: 1,
  highContrast: false,
  reducedMotion: false,
  soundEnabled: false,
  profile: "default",
  theme: "light",
  uiLanguage: "ne"
});

export function normalizePreferences(value = {}) {
  const source = value && typeof value === "object" ? value : {};
  const scale = Number(source.fontScale);
  let profile = "default";
  try {
    profile = normalizeProfileName(source.profile ?? "default");
  } catch {
    // Malformed or overlong persisted names fall back without blocking startup.
  }
  return {
    fontScale: Number.isFinite(scale) ? Math.min(1.6, Math.max(0.85, scale)) : 1,
    highContrast: source.highContrast === true,
    reducedMotion: source.reducedMotion === true,
    soundEnabled: source.soundEnabled === true,
    profile,
    theme: ["light", "dark", "system"].includes(source.theme) ? source.theme : "light",
    uiLanguage: ["en", "ne"].includes(source.uiLanguage) ? source.uiLanguage : "ne"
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
  try {
    storage?.setItem("type-mala-preferences", JSON.stringify(normalized));
  } catch {
    // The in-memory value still works when storage is disabled or full.
  }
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
