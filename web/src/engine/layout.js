// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const en = Object.fromEntries(letters.split("").map((c) => ["Key" + c, c.toLowerCase()]));
Object.assign(en, {
  Space: " ", Comma: ",", Period: ".", Slash: "/", Semicolon: ";",
  Quote: "'", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]",
  Backslash: "\\", Backquote: "`"
});
const shifted = {
  Digit1: "!", Digit2: "@", Digit3: "#", Digit4: "$", Digit5: "%",
  Digit6: "^", Digit7: "&", Digit8: "*", Digit9: "(", Digit0: ")",
  Minus: "_", Equal: "+", BracketLeft: "{", BracketRight: "}",
  Backslash: "|", Semicolon: ":", Quote: '"', Comma: "<", Period: ">", Slash: "?"
};
const phonetic = Object.fromEntries(letters.split("").map((c) => ["Key" + c, c.toLowerCase()]));
Object.assign(phonetic, {
  Space: " ", Comma: ",", Period: ".", Slash: "/", Semicolon: ";",
  Quote: "'", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]",
  Backslash: "\\", Backquote: "`"
});

export const layouts = {
  "en-qwerty": { id: "en-qwerty", name: "English QWERTY (US)", verified: false, map: en, shifted },
  "ne-phonetic": { id: "ne-phonetic", name: "Nepali phonetic (Roman input)", verified: false, map: phonetic, shifted }
};

export function mapPhysicalKey(code, shift = false, layoutId = "en-qwerty") {
  const layout = layouts[layoutId];
  if (!layout) return null;
  if (shift && layout.shifted?.[code]) return layout.shifted[code];
  const value = layout.map[code];
  if (!value) return null;
  return shift && /^[a-z]$/.test(value) ? value.toUpperCase() : value;
}

export function layoutCoverage(layoutId) {
  const layout = layouts[layoutId];
  if (!layout) return { supported: 0, missing: 0, complete: false };
  const required = [...letters.split("").map((c) => "Key" + c), "Space", "Comma", "Period", "Slash", "Semicolon", "Quote", "Minus", "Equal", "BracketLeft", "BracketRight", "Backslash", "Backquote"];
  const supported = required.filter((key) => Object.hasOwn(layout.map, key)).length;
  return { supported, missing: required.length - supported, complete: supported === required.length };
}
