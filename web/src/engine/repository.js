// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
import { normalizeProfileName } from "./profiles.js";

export const SESSION_STORAGE_KEY = "type-mala-sessions-v1";
export const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
export const MAX_BACKUP_SESSIONS = 10000;
export const MAX_TYPED_LENGTH = 50000;

const characterLength = (value) => Array.from(value).length;

function profileName(value = "default") {
  return normalizeProfileName(value === undefined ? "default" : value);
}

function normalizeSession(session, fallbackProfile = "default") {
  if (!session || typeof session !== "object" || Array.isArray(session)) {
    throw new TypeError("Session must be an object");
  }
  const required = ["lesson_id", "language", "typed", "wpm", "accuracy", "errors"];
  if (required.some((key) => !Object.hasOwn(session, key))) {
    throw new TypeError("Session is missing required fields");
  }
  if (!['en', 'ne'].includes(session.language)) throw new RangeError("Unsupported language");
  if (typeof session.lesson_id !== "string" ||
      characterLength(session.lesson_id) < 1 || characterLength(session.lesson_id) > 100) {
    throw new RangeError("Invalid lesson identifier");
  }
  if (typeof session.typed !== "string" || characterLength(session.typed) > MAX_TYPED_LENGTH) {
    throw new RangeError("Invalid typed text");
  }
  const wpm = Number(session.wpm);
  const accuracy = Number(session.accuracy);
  if (!Number.isFinite(wpm) || wpm < 0 || wpm > 1000) throw new RangeError("Invalid WPM");
  if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100) {
    throw new RangeError("Invalid accuracy");
  }
  if (typeof session.errors !== "number" || !Number.isInteger(session.errors) || session.errors < 0) {
    throw new RangeError("Invalid error count");
  }
  const profile = profileName(session.profile === undefined ? fallbackProfile : session.profile);
  const createdAt = session.created_at;
  if (createdAt !== undefined && createdAt !== null &&
      (typeof createdAt !== "string" || characterLength(createdAt) > 100)) {
    throw new RangeError("Invalid session timestamp");
  }
  return {
    lesson_id: session.lesson_id,
    language: session.language,
    typed: session.typed,
    wpm,
    accuracy,
    errors: session.errors,
    profile,
    ...(createdAt ? { created_at: createdAt } : {})
  };
}

function validateBackup(backup) {
  if (!backup || typeof backup !== "object" || Array.isArray(backup) || backup.app !== "Type-Mala") {
    throw new TypeError("This is not a Type-Mala backup");
  }
  if (backup.version !== BACKUP_VERSION) throw new RangeError("Unsupported backup version");
  if (!Array.isArray(backup.sessions) || backup.sessions.length > MAX_BACKUP_SESSIONS) {
    throw new RangeError("Invalid backup session list");
  }
  const encoded = new TextEncoder().encode(JSON.stringify(backup));
  if (encoded.length > MAX_BACKUP_BYTES) throw new RangeError("Backup exceeds the maximum supported size");
  const fallbackProfile = profileName(backup.profile === undefined ? "default" : backup.profile);
  return backup.sessions.map((session) => normalizeSession(session, fallbackProfile));
}

function normalizeLimit(limit) {
  const value = Number(limit);
  if (!Number.isFinite(value)) throw new RangeError("Invalid session limit");
  return Math.max(1, Math.min(Math.trunc(value), MAX_BACKUP_SESSIONS));
}

/** Local browser counterpart of the Python SQLite repository. */
export class LocalSessionRepository {
  constructor(storage, { now = () => new Date() } = {}) {
    this.storage = storage || null;
    this.now = now;
    this.memory = [];
  }

  get mode() {
    return this.storage ? "browser" : "memory";
  }

  read() {
    if (!this.storage) return this.memory.map((row) => ({ ...row }));
    const raw = this.storage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return [];
    let rows;
    try {
      rows = JSON.parse(raw);
    } catch {
      throw new TypeError("Local history is not valid JSON");
    }
    if (!Array.isArray(rows)) throw new TypeError("Local history is invalid");
    return rows.map((row) => ({ ...normalizeSession(row), ...(row.id !== undefined ? { id: row.id } : {}) }));
  }

  write(rows) {
    if (!this.storage) {
      this.memory = rows.map((row) => ({ ...row }));
      return;
    }
    // setItem is atomic: a quota error leaves the previous value untouched.
    this.storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(rows));
  }

  saveSession(session) {
    const normalized = normalizeSession(session);
    const rows = this.read();
    const nextId = rows.reduce((maximum, row) => {
      const id = Number(row.id);
      return Number.isInteger(id) && id > maximum ? id : maximum;
    }, 0) + 1;
    const row = {
      id: nextId,
      created_at: normalized.created_at || this.now().toISOString(),
      ...normalized
    };
    rows.push(row);
    this.write(rows);
    return { ...row };
  }

  listSessions(limit = 500, profile = "default") {
    const count = normalizeLimit(limit);
    const selectedProfile = profileName(profile);
    return this.read()
      .filter((row) => row.profile === selectedProfile)
      .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
      .slice(0, count)
      .map((row) => ({ ...row }));
  }

  sessionCount(profile = "default") {
    const selectedProfile = profileName(profile);
    return this.read().filter((row) => row.profile === selectedProfile).length;
  }

  exportSessions(profile = "default") {
    return this.listSessions(MAX_BACKUP_SESSIONS, profile);
  }

  createBackup(profile = "default") {
    const selectedProfile = profileName(profile);
    const backup = {
      app: "Type-Mala",
      version: BACKUP_VERSION,
      profile: selectedProfile,
      sessions: this.exportSessions(selectedProfile)
    };
    const size = new TextEncoder().encode(JSON.stringify(backup)).length;
    if (size > MAX_BACKUP_BYTES) throw new RangeError("Backup exceeds the maximum supported size");
    return backup;
  }

  restoreBackup(backup) {
    const sessions = validateBackup(backup);
    const rows = this.read();
    let nextId = rows.reduce((maximum, row) => {
      const id = Number(row.id);
      return Number.isInteger(id) && id > maximum ? id : maximum;
    }, 0) + 1;
    const additions = sessions.map((session) => ({
      id: nextId++,
      created_at: session.created_at || this.now().toISOString(),
      ...session
    }));
    this.write([...rows, ...additions]);
    return additions.length;
  }

  deleteAll(profile = "default") {
    const selectedProfile = profileName(profile);
    this.write(this.read().filter((row) => row.profile !== selectedProfile));
  }
}

/**
 * Uses pywebview/SQLite whenever its API is ready. A normal browser uses the
 * local repository instead, so the exact same UI remains useful in preview.
 */
export function createSessionRepository({ getApi = () => null, storage = null, desktopPreferred = false } = {}) {
  const local = new LocalSessionRepository(storage);
  const apiOrNull = () => {
    const api = getApi();
    if (api) return api;
    if (desktopPreferred) throw new Error("Desktop storage is still starting; please try again");
    return null;
  };

  return {
    get mode() {
      if (getApi()) return "sqlite";
      return desktopPreferred ? "starting" : local.mode;
    },
    async saveSession(session) {
      const api = apiOrNull();
      if (api) {
        await api.save_session(session);
        return session;
      }
      return local.saveSession(session);
    },
    async listSessions(limit = 500, profile = "default") {
      const api = apiOrNull();
      return api ? api.list_sessions(limit, profile) : local.listSessions(limit, profile);
    },
    async sessionCount(profile = "default") {
      const api = apiOrNull();
      return api ? api.session_count(profile) : local.sessionCount(profile);
    },
    async exportSessions(profile = "default") {
      const api = apiOrNull();
      return api ? api.export_sessions(profile) : local.exportSessions(profile);
    },
    async createBackup(profile = "default") {
      const api = apiOrNull();
      return api ? api.create_backup(profile) : local.createBackup(profile);
    },
    async restoreBackup(backup) {
      const api = apiOrNull();
      if (api) {
        const result = await api.restore_backup(backup);
        return typeof result === "object" ? result.imported : result;
      }
      return local.restoreBackup(backup);
    },
    async deleteAll(profile = "default") {
      const api = apiOrNull();
      if (api) return api.delete_all_data(profile);
      return local.deleteAll(profile);
    }
  };
}
