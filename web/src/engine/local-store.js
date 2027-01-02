// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai
// Browser-side progress store with the same API and validation rules as the
// Python/SQLite bridge (src/type_mala/storage.py). Used by the Web/PWA,
// Electron (Windows/macOS/Linux) and Capacitor (Android/iOS) builds, where no
// Python host exists. All data stays on the device in localStorage.

export const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
export const MAX_BACKUP_SESSIONS = 10_000;
export const MAX_TYPED_LENGTH = 50_000;
export const STORE_KEY = "type-mala-sessions-v1";

export function validateSession(session) {
  const required = ["lesson_id", "language", "typed", "wpm", "accuracy", "errors"];
  if (!session || typeof session !== "object" || Array.isArray(session) || required.some(key => !(key in session))) {
    throw new Error("Session is missing required fields");
  }
  if (!["en", "ne"].includes(session.language)) throw new Error("Unsupported language");
  if (typeof session.lesson_id !== "string" || session.lesson_id.length < 1 || session.lesson_id.length > 100) {
    throw new Error("Invalid lesson identifier");
  }
  if (typeof session.typed !== "string" || session.typed.length > MAX_TYPED_LENGTH) throw new Error("Invalid typed text");
  const profile = session.profile ?? "default";
  if (typeof profile !== "string" || profile.trim().length < 1 || profile.trim().length > 40) throw new Error("Invalid profile");
  const wpm = Number(session.wpm), accuracy = Number(session.accuracy), errors = session.errors;
  if (typeof session.wpm === "boolean" || !Number.isFinite(wpm) || wpm < 0 || wpm > 1000) throw new Error("WPM is outside allowed bounds");
  if (typeof session.accuracy === "boolean" || !Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100) {
    throw new Error("Accuracy is outside allowed bounds");
  }
  if (typeof errors !== "number" || !Number.isInteger(errors) || errors < 0) throw new Error("Error count is outside allowed bounds");
  const createdAt = session.created_at;
  if (createdAt != null && (typeof createdAt !== "string" || createdAt.length > 100)) throw new Error("Invalid session timestamp");
  return { wpm, accuracy, errors, profile: profile.trim() };
}

function sqliteTimestamp(date = new Date()) {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

export class LocalStore {
  constructor(storage, now = () => new Date()) {
    this.storage = storage;
    this.now = now;
  }

  read() {
    try {
      const data = JSON.parse(this.storage?.getItem(STORE_KEY) || "null");
      if (data && Array.isArray(data.sessions) && Number.isInteger(data.nextId)) return data;
    } catch { /* corrupt data falls back to an empty store */ }
    return { nextId: 1, sessions: [] };
  }

  write(data) {
    if (!this.storage) throw new Error("Local storage is not available");
    this.storage.setItem(STORE_KEY, JSON.stringify(data));
  }

  insert(data, session) {
    const { wpm, accuracy, errors, profile } = validateSession(session);
    data.sessions.push({
      id: data.nextId++,
      created_at: session.created_at || sqliteTimestamp(this.now()),
      lesson_id: session.lesson_id,
      language: session.language,
      typed: session.typed,
      wpm, accuracy, errors, profile
    });
  }

  async save_session(session) {
    const data = this.read();
    this.insert(data, session);
    this.write(data);
    return { ok: true };
  }

  async session_count(profile = "default") {
    return this.read().sessions.filter(row => row.profile === profile).length;
  }

  async list_sessions(limit = 500, profile = "default") {
    const max = Math.max(1, Math.min(Math.trunc(Number(limit)) || 1, MAX_BACKUP_SESSIONS));
    return this.read().sessions.filter(row => row.profile === profile).sort((a, b) => b.id - a.id).slice(0, max)
      .map(row => ({ ...row }));
  }

  async export_sessions(profile = "default") {
    return this.list_sessions(MAX_BACKUP_SESSIONS, profile);
  }

  async create_backup(profile = "default") {
    const backup = { app: "Type-Mala", version: BACKUP_VERSION, profile, sessions: await this.export_sessions(profile) };
    if (new TextEncoder().encode(JSON.stringify(backup)).length > MAX_BACKUP_BYTES) {
      throw new Error("Backup exceeds the maximum supported size");
    }
    return backup;
  }

  async restore_backup(backup) {
    if (!backup || typeof backup !== "object" || backup.app !== "Type-Mala") throw new Error("This is not a Type-Mala backup");
    if (backup.version !== BACKUP_VERSION) throw new Error("Unsupported backup version");
    const sessions = backup.sessions;
    if (!Array.isArray(sessions) || sessions.length > MAX_BACKUP_SESSIONS) throw new Error("Invalid backup session list");
    if (new TextEncoder().encode(JSON.stringify(backup)).length > MAX_BACKUP_BYTES) {
      throw new Error("Backup exceeds the maximum supported size");
    }
    const data = this.read();
    // Validate every row first so a bad backup imports nothing (same as the SQLite transaction).
    const staged = { nextId: data.nextId, sessions: [...data.sessions] };
    for (const session of sessions) this.insert(staged, session);
    this.write(staged);
    return { imported: sessions.length };
  }

  async delete_all_data(profile = "default") {
    const data = this.read();
    data.sessions = data.sessions.filter(row => row.profile !== profile);
    this.write(data);
    return { ok: true };
  }
}
