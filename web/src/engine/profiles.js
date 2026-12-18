// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai

export const PROFILE_STORAGE_KEY = "type-mala-profiles";
export const MAX_PROFILES = 50;

export function normalizeProfileName(value) {
  if (typeof value !== "string") throw new TypeError("Profile name must be text");
  if (/[\u0000-\u001F\u007F]/.test(value)) throw new TypeError("Profile name contains control characters");
  const name = value.trim();
  if (!name) throw new RangeError("Profile name cannot be empty");
  if (Array.from(name).length > 40) throw new RangeError("Profile name is too long");
  // Preserve internal spacing so existing local profile history remains addressable.
  return name;
}

function normalizeList(value) {
  const source = Array.isArray(value) ? value : [];
  const profiles = [];
  for (const item of source) {
    try {
      const name = normalizeProfileName(item);
      if (!profiles.includes(name)) profiles.push(name);
    } catch {
      // Ignore malformed entries without discarding other valid profiles.
    }
    if (profiles.length >= MAX_PROFILES) break;
  }
  if (!profiles.includes("default")) profiles.unshift("default");
  return profiles.slice(0, MAX_PROFILES);
}

export function loadProfiles(storage) {
  try {
    return normalizeList(JSON.parse(storage?.getItem(PROFILE_STORAGE_KEY) || '["default"]'));
  } catch {
    return ["default"];
  }
}

export function saveProfiles(storage, profiles) {
  const normalized = normalizeList(profiles);
  try {
    storage?.setItem(PROFILE_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Keep the normalized in-memory list when persistent storage is unavailable.
  }
  return normalized;
}

export function addProfile(profiles, value) {
  const name = normalizeProfileName(value);
  const normalized = normalizeList(profiles);
  if (normalized.includes(name)) return { profiles: normalized, name, added: false };
  if (normalized.length >= MAX_PROFILES) throw new RangeError("Profile limit reached");
  return { profiles: [...normalized, name], name, added: true };
}

export function removeProfile(profiles, value) {
  const name = normalizeProfileName(value);
  if (name === "default") throw new RangeError("The default profile cannot be removed");
  const normalized = normalizeList(profiles);
  if (!normalized.includes(name)) throw new RangeError("Profile not found");
  return normalized.filter((profile) => profile !== name);
}
