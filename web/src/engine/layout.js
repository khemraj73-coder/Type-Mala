// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
export const layouts = {
  "en-qwerty": {
    id: "en-qwerty", name: "English QWERTY", verified: true,
    map: Object.fromEntries("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")
      .map(letter => ["Key" + letter, letter.toLowerCase()])
      .concat([["Space", " "], ["Comma", ","], ["Period", "."], ["Slash", "/"],
        ["Semicolon", ";"], ["Quote", "'"], ["Minus", "-"], ["Equal", "="]]))
  },
  "ne-romanized": {
    id: "ne-romanized", name: "Nepali Romanized starter", verified: false,
    map: { KeyA:"अ",KeyB:"ब",KeyC:"च",KeyD:"द",KeyE:"ए",KeyG:"ग",KeyH:"ह",
      KeyI:"इ",KeyK:"क",KeyL:"ल",KeyM:"म",KeyN:"न",KeyO:"ओ",KeyP:"प",
      KeyR:"र",KeyS:"स",KeyT:"त",KeyU:"उ",KeyW:"व",KeyY:"य",Space:" " }
  }
};
export function mapPhysicalKey(code, shift = false, layoutId = "en-qwerty") {
  const value = layouts[layoutId]?.map?.[code];
  if (!value) return null;
  return shift && /^[a-z]$/.test(value) ? value.toUpperCase() : value;
}
