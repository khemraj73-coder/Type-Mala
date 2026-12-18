// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
import { tokenizeAksharas, compareUnits, countErrors } from "../engine/akshara.js";
import { calculateMetrics } from "../engine/metrics.js";
import { lessons } from "../content/lessons.js";
import { translate } from "../content/locales.js";
import { createCustomLesson } from "../engine/practice.js";
import { analyzePerformance, scoreSprint, buildDashboard } from "../engine/adaptive.js";
import { loadPreferences, savePreferences, playFeedbackTone } from "../engine/preferences.js";
import { layouts, layoutCoverage } from "../engine/layout.js";
import {
  addProfile,
  loadProfiles,
  removeProfile,
  saveProfiles
} from "../engine/profiles.js";
import {
  createSessionRepository,
  MAX_BACKUP_BYTES,
  MAX_BACKUP_SESSIONS
} from "../engine/repository.js";

const $ = (id) => document.getElementById(id);
const packs = lessons;
const viewNames = new Set(["practice", "progress", "games", "settings"]);
const t = (key, variables = {}) => translate(preferences.uiLanguage, key, variables);
const api = () => window.pywebview?.api;

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key)
  };
}

const browserStorage = (() => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
})();
const preferenceStorage = browserStorage || memoryStorage();
const repository = createSessionRepository({
  getApi: api,
  storage: browserStorage,
  desktopPreferred: Boolean(window.pywebview)
});

let preferences = loadPreferences(preferenceStorage);
let profiles = loadProfiles(preferenceStorage);
if (!profiles.includes(preferences.profile)) {
  profiles = saveProfiles(preferenceStorage, [...profiles, preferences.profile]);
  if (!profiles.includes(preferences.profile)) {
    preferences = savePreferences(preferenceStorage, { ...preferences, profile: "default" });
  }
}

let currentView = "practice";
let visibleLessons = [];
let customLesson = null;
let sessions = [];
let adaptiveLevel = 1;
let historyRequest = 0;
let toastTimer = null;

const practice = {
  startedAt: null,
  endedAt: null,
  previousTyped: "",
  finished: false,
  errors: 0,
  revision: 0,
  generation: 0,
  timer: null,
  saveInFlight: false,
  lastSavedRevision: -1,
  lastSavedLesson: ""
};

const game = {
  timer: null,
  running: false,
  mode: "sprint",
  language: "ne",
  profile: "default",
  target: "",
  startedAt: 0,
  endAt: 0,
  duration: 60,
  elapsedSeconds: 0,
  completedCorrect: 0,
  result: null,
  saved: false,
  saveFailed: false
};

const lesson = () => {
  if ($("lesson").value === "custom" && customLesson) return customLesson;
  return visibleLessons[Number($("lesson").value)] || visibleLessons[0];
};

const displayProfile = (name) => name === "default" ? t("defaultProfile") : name;
const formatDecimal = (value) => String(Number(Number(value || 0).toFixed(1)));

function showToast(message, type = "success") {
  if (toastTimer) clearTimeout(toastTimer);
  $("toast").textContent = message;
  $("toast").classList.toggle("error", type === "error");
  $("toast").hidden = false;
  toastTimer = setTimeout(() => {
    $("toast").hidden = true;
    toastTimer = null;
  }, 4200);
  // Do not keep Node-based DOM smoke tests alive just for a toast.
  toastTimer?.unref?.();
}

function showError(error, fallback = "actionFailed") {
  const message = error instanceof Error && error.message ? error.message : t(fallback);
  showToast(message, "error");
}

function setHint(message, state = "default") {
  if ($("hint").textContent === message && $("hint").dataset.state === state) return;
  $("hint").textContent = message;
  $("hint").dataset.state = state;
}

function resolvedTheme() {
  if (preferences.theme !== "system") return preferences.theme;
  return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
}

function renderProfileOptions() {
  const select = $("active-profile");
  select.replaceChildren();
  for (const name of profiles) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = displayProfile(name);
    select.append(option);
  }
  select.value = preferences.profile;
  $("header-profile").textContent = displayProfile(preferences.profile);
  $("delete-profile").disabled = preferences.profile === "default";
}

function updateStorageBadge() {
  const keys = {
    sqlite: "storageSqlite",
    browser: "storageBrowser",
    memory: "storageMemory",
    starting: "storageStarting"
  };
  const badge = $("storage-badge");
  badge.lastElementChild.textContent = t(keys[repository.mode] || "storageBrowser");
}

function applyPreferences() {
  const root = document.documentElement;
  root.style.setProperty("--font-scale", String(preferences.fontScale));
  root.dataset.theme = resolvedTheme();
  document.body.classList.toggle("high-contrast", preferences.highContrast);
  document.body.classList.toggle("reduced-motion", preferences.reducedMotion);
  $("font-scale").value = String(preferences.fontScale);
  $("high-contrast").checked = preferences.highContrast;
  $("reduced-motion").checked = preferences.reducedMotion;
  $("sound-enabled").checked = preferences.soundEnabled;
  $("theme").value = preferences.theme;
  renderProfileOptions();
  updateStorageBadge();
}

function updatePreferences(patch) {
  preferences = savePreferences(preferenceStorage, { ...preferences, ...patch });
  applyPreferences();
}

function updateTypingPlaceholder() {
  const key = $("language").value === "ne" ? "typingPlaceholderNe" : "typingPlaceholderEn";
  $("typing").placeholder = t(key);
}

function applyTranslations() {
  document.documentElement.lang = preferences.uiLanguage;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
  });
  document.querySelectorAll("[data-ui-language]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.uiLanguage === preferences.uiLanguage));
  });
  renderProfileOptions();
  [...$("level").options].forEach((option) => {
    option.textContent = `${t("level")} ${option.value}`;
  });
  updateTypingPlaceholder();
  renderPractice();
  setHint(t(practice.finished
    ? "lessonComplete"
    : $("mode").value === "blind" ? "hintBlind" : "hintDefault"), practice.finished ? "complete" : "default");
  renderPlan();
  renderDashboard();
  renderGame();
  updateLayoutInfo();
  updateStorageBadge();
}

function populateLevels(selected = 1) {
  const language = $("language").value;
  const levels = [...new Set(packs[language].map((item) => item.level))];
  const select = $("level");
  select.replaceChildren();
  for (const level of levels) {
    const option = document.createElement("option");
    option.value = String(level);
    option.textContent = `${t("level")} ${level}`;
    select.append(option);
  }
  select.value = String(levels.includes(Number(selected)) ? Number(selected) : levels[0]);
}

function populateLessons() {
  const language = $("language").value;
  const level = Number($("level").value) || 1;
  visibleLessons = packs[language].filter((item) => item.level === level);
  const select = $("lesson");
  select.replaceChildren();
  visibleLessons.forEach((item, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = item.title;
    select.append(option);
  });
  if (customLesson?.language === language && customLesson.level === level) {
    const option = document.createElement("option");
    option.value = "custom";
    option.textContent = customLesson.title;
    select.append(option);
  }
}

function paintTarget(host, expected, actual, blind = false) {
  const states = compareUnits(expected, actual);
  const typedLength = tokenizeAksharas(actual).length;
  const fragment = document.createDocumentFragment();
  states.forEach((state, index) => {
    const span = document.createElement("span");
    span.className = "unit";
    span.setAttribute("aria-hidden", "true");
    if (!blind) {
      if (state.status === "correct") span.classList.add("done");
      if (state.status === "wrong") span.classList.add("wrong");
      if (index === typedLength) span.classList.add("current");
    }
    span.textContent = blind ? "•" : state.unit;
    fragment.append(span);
  });
  host.replaceChildren(fragment);
  host.classList.toggle("blind", blind);
  host.setAttribute("aria-label", blind
    ? `${t("practiceText")}: ${t("modeBlind")}`
    : `${t("practiceText")}: ${expected}`);
}

function formatTime(milliseconds) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updatePracticeMetrics() {
  const currentLesson = lesson();
  if (!currentLesson) return;
  const typed = $("typing").value;
  const metrics = practice.startedAt === null
    ? calculateMetrics({ typed: "", expected: currentLesson.text, startedAt: 0, endedAt: 0 })
    : calculateMetrics({
      typed,
      expected: currentLesson.text,
      startedAt: practice.startedAt,
      endedAt: practice.endedAt ?? performance.now(),
      errors: practice.errors
    });
  $("wpm").textContent = String(Math.round(metrics.grossWpm));
  $("accuracy").textContent = `${Math.round(metrics.accuracy)}%`;
  $("practice-time").textContent = formatTime(metrics.elapsedMs);
  $("errors").textContent = String(metrics.errors);
  $("net-wpm").textContent = metrics.netWpm.toFixed(1);
  $("cpm").textContent = String(Math.round(metrics.cpm));
  const completion = metrics.expectedUnits
    ? Math.min(100, Math.round(metrics.correctUnits / metrics.expectedUnits * 100))
    : 0;
  $("completion").textContent = `${completion}%`;
  $("practice-progress").setAttribute("aria-valuenow", String(completion));
  $("practice-progress-bar").style.width = `${completion}%`;
}

function renderPractice() {
  const currentLesson = lesson();
  if (!currentLesson) return;
  const blind = $("mode").value === "blind";
  paintTarget($("target"), currentLesson.text, $("typing").value, blind);
  $("title").textContent = currentLesson.title;
  $("badge").textContent = currentLesson.verified
    ? t("verified")
    : `${t("preview")} · ${t("unverified")}`;
  $("lesson-kicker").textContent = `${t(currentLesson.language === "ne" ? "nepali" : "english")} · ${t("level")} ${currentLesson.level}`;
  $("typing").readOnly = practice.finished;
  $("input-mode-note").textContent = blind ? t("modeBlind") : "";
  const level = Number($("level").value);
  const index = Number($("lesson").value);
  const maxLevel = Math.max(...packs[$("language").value].map((item) => item.level));
  $("next-lesson").disabled = $("lesson").value !== "custom" &&
    level === maxLevel && index === visibleLessons.length - 1;
  $("finish").disabled = practice.saveInFlight;
  updatePracticeMetrics();
}

function stopPracticeTimer() {
  if (practice.timer) clearInterval(practice.timer);
  practice.timer = null;
}

function startPracticeTimer() {
  stopPracticeTimer();
  practice.timer = setInterval(updatePracticeMetrics, 250);
}

function resetPractice() {
  stopPracticeTimer();
  practice.generation += 1;
  practice.startedAt = null;
  practice.endedAt = null;
  practice.previousTyped = "";
  practice.finished = false;
  practice.errors = 0;
  practice.revision = 0;
  practice.saveInFlight = false;
  practice.lastSavedRevision = -1;
  practice.lastSavedLesson = "";
  $("typing").value = "";
  $("typing").readOnly = false;
  $("saved").textContent = "";
  setHint(t($("mode").value === "blind" ? "hintBlind" : "hintDefault"));
  renderPractice();
}

function loadPractice(level = 1) {
  customLesson = null;
  populateLevels(level);
  populateLessons();
  resetPractice();
  updateTypingPlaceholder();
}

async function savePractice({ automatic = false } = {}) {
  const currentLesson = lesson();
  if (!currentLesson || practice.startedAt === null) {
    setHint(t("typeFirst"), "warning");
    return;
  }
  if (practice.saveInFlight) return;
  const revision = practice.revision;
  const generation = practice.generation;
  const profile = preferences.profile;
  if (practice.lastSavedRevision === revision && practice.lastSavedLesson === currentLesson.id) {
    showToast(t("alreadySaved"));
    return;
  }

  const typed = $("typing").value;
  const metrics = calculateMetrics({
    typed,
    expected: currentLesson.text,
    startedAt: practice.startedAt,
    endedAt: practice.endedAt ?? performance.now(),
    errors: practice.errors
  });
  practice.saveInFlight = true;
  $("finish").disabled = true;
  $("typing").readOnly = true;
  try {
    await repository.saveSession({
      lesson_id: currentLesson.id,
      language: currentLesson.language,
      typed,
      wpm: metrics.grossWpm,
      accuracy: metrics.accuracy,
      errors: metrics.errors,
      profile
    });
    if (generation === practice.generation) {
      practice.lastSavedRevision = revision;
      practice.lastSavedLesson = currentLesson.id;
      $("saved").textContent = t(automatic ? "autoSaved" : "sessionSaved");
    }
    showToast(t(automatic ? "autoSaved" : "sessionSaved"));
    await refreshHistory();
  } catch (error) {
    if (generation === practice.generation) $("saved").textContent = t("saveFailed");
    showError(error, "saveFailed");
  } finally {
    if (generation === practice.generation) {
      practice.saveInFlight = false;
      $("finish").disabled = false;
      $("typing").readOnly = practice.finished;
    }
  }
}

function handleTypingInput(event) {
  if (event.isComposing) return;
  if (practice.saveInFlight) {
    $("typing").value = practice.previousTyped;
    return;
  }
  const currentLesson = lesson();
  if (!currentLesson) return;
  if (practice.finished) {
    $("typing").value = practice.previousTyped;
    return;
  }

  let current = $("typing").value;
  let reverted = false;
  if ($("mode").value === "noBackspace" && !current.startsWith(practice.previousTyped)) {
    $("typing").value = practice.previousTyped;
    current = practice.previousTyped;
    reverted = true;
    setHint(t("noBackspaceWarning"), "warning");
    playFeedbackTone(preferences.soundEnabled, "error");
  }

  if (!reverted && $("mode").value === "stop") {
    const typedUnits = tokenizeAksharas(current);
    const expectedUnits = tokenizeAksharas(currentLesson.text);
    const validPrefix = typedUnits.every((unit, index) => unit === expectedUnits[index]);
    if (!validPrefix) {
      $("typing").value = practice.previousTyped;
      current = practice.previousTyped;
      reverted = true;
      setHint(t("stopErrorWarning"), "warning");
      playFeedbackTone(preferences.soundEnabled, "error");
    }
  }

  if (reverted) {
    renderPractice();
    return;
  }
  if (current === practice.previousTyped) return;

  const now = performance.now();
  if (practice.startedAt === null && current.length) {
    practice.startedAt = now;
    startPracticeTimer();
  }
  const previousErrors = practice.errors;
  practice.previousTyped = current;
  practice.revision += 1;
  practice.errors = countErrors(currentLesson.text, current);
  $("saved").textContent = "";
  if (practice.errors > previousErrors) playFeedbackTone(preferences.soundEnabled, "error");
  if ($("hint").dataset.state === "warning") {
    setHint(t($("mode").value === "blind" ? "hintBlind" : "hintDefault"));
  }

  const metrics = calculateMetrics({
    typed: current,
    expected: currentLesson.text,
    startedAt: practice.startedAt ?? now,
    endedAt: now,
    errors: practice.errors
  });
  const justFinished = metrics.completed && !practice.finished;
  if (justFinished) {
    practice.finished = true;
    practice.endedAt = now;
    stopPracticeTimer();
    setHint(t("lessonComplete"), "complete");
    playFeedbackTone(preferences.soundEnabled, "complete");
  }
  renderPractice();
  if (justFinished) void savePractice({ automatic: true });
}

function goToNextLesson() {
  const currentLesson = lesson();
  if (!currentLesson) return;
  if ($("lesson").value === "custom") {
    $("lesson").value = "0";
  } else {
    const index = Number($("lesson").value);
    if (index < visibleLessons.length - 1) {
      $("lesson").value = String(index + 1);
    } else {
      const nextLevel = Number($("level").value) + 1;
      const maxLevel = Math.max(...packs[$("language").value].map((item) => item.level));
      if (nextLevel > maxLevel) {
        showToast(t("lastLesson"));
        return;
      }
      customLesson = null;
      populateLevels(nextLevel);
      populateLessons();
      $("lesson").value = "0";
    }
  }
  resetPractice();
  $("typing").focus();
}

function sessionTitle(row) {
  if (row.lesson_id === "game-sprint") return t("gameSprintLesson");
  if (row.lesson_id === "game-accuracy") return t("gameAccuracyLesson");
  if (row.lesson_id.startsWith("custom-")) return t("customLesson");
  const found = [...packs.en, ...packs.ne].find((item) => item.id === row.lesson_id);
  return found?.title || row.lesson_id;
}

function formatDate(value) {
  if (!value) return "";
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
    ? `${value.replace(" ", "T")}Z`
    : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return String(value);
  try {
    return new Intl.DateTimeFormat(preferences.uiLanguage === "ne" ? "ne-NP" : "en", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

function renderChart() {
  const host = $("progress-chart");
  host.replaceChildren();
  const recent = sessions.slice(0, 7).reverse();
  if (!recent.length) {
    const empty = document.createElement("div");
    empty.className = "chart-empty";
    empty.textContent = t("chartEmpty");
    host.append(empty);
    return;
  }
  const maximum = Math.max(1, ...recent.map((row) => Number(row.wpm) || 0));
  recent.forEach((row, index) => {
    const item = document.createElement("div");
    item.className = "chart-item";
    const value = document.createElement("span");
    value.className = "chart-value";
    value.textContent = formatDecimal(row.wpm);
    const track = document.createElement("div");
    track.className = "chart-bar-track";
    const bar = document.createElement("span");
    bar.className = "chart-bar";
    bar.style.height = `${Math.max(2, (Number(row.wpm) || 0) / maximum * 100)}%`;
    track.append(bar);
    const label = document.createElement("span");
    label.className = "chart-label";
    label.textContent = String(index + 1);
    item.append(value, track, label);
    item.title = `${formatDecimal(row.wpm)} WPM · ${formatDecimal(row.accuracy)}%`;
    host.append(item);
  });
}

function renderHistory() {
  const host = $("history-list");
  host.replaceChildren();
  if (!sessions.length) {
    host.textContent = t("noHistory");
    return;
  }
  for (const row of sessions.slice(0, 15)) {
    const item = document.createElement("div");
    item.className = "history-row";
    const left = document.createElement("div");
    left.className = "history-lesson";
    const title = document.createElement("strong");
    title.textContent = sessionTitle(row);
    const meta = document.createElement("small");
    meta.textContent = `${formatDate(row.created_at)} · ${t(row.language === "ne" ? "nepali" : "english")}`;
    left.append(title, meta);
    const numbers = document.createElement("div");
    numbers.className = "history-numbers";
    const wpm = document.createElement("span");
    const wpmValue = document.createElement("b");
    wpmValue.textContent = formatDecimal(row.wpm);
    wpm.append(wpmValue, document.createTextNode(" WPM"));
    const accuracy = document.createElement("span");
    const accuracyValue = document.createElement("b");
    accuracyValue.textContent = `${formatDecimal(row.accuracy)}%`;
    accuracy.append(accuracyValue, document.createTextNode(` ${t("accuracy")}`));
    const errors = document.createElement("span");
    const errorValue = document.createElement("b");
    errorValue.textContent = String(row.errors);
    errors.append(errorValue, document.createTextNode(` ${t("errors")}`));
    numbers.append(wpm, accuracy, errors);
    item.append(left, numbers);
    host.append(item);
  }
}

function renderDashboard() {
  const dashboard = buildDashboard(sessions);
  $("total").textContent = String(dashboard.total);
  $("best").textContent = formatDecimal(dashboard.bestWpm);
  $("average-wpm").textContent = formatDecimal(dashboard.averageWpm);
  $("average-accuracy").textContent = `${formatDecimal(dashboard.averageAccuracy)}%`;
  $("nepali-count").textContent = String(dashboard.languages.ne);
  $("english-count").textContent = String(dashboard.languages.en);
  renderChart();
  renderHistory();
}

function renderPlan() {
  const languageSessions = sessions.filter((row) => row.language === $("language").value);
  const plan = analyzePerformance(languageSessions);
  adaptiveLevel = plan.recommendedLevel;
  $("plan-message").textContent = t(!plan.sessions
    ? "planEmpty"
    : plan.focus === "accuracy" ? "planAccuracy" : "planSpeed");
  $("plan-level").textContent = plan.sessions
    ? t("recommendedLevel", { level: plan.recommendedLevel })
    : "";
  $("use-adaptive-level").disabled = plan.sessions === 0;
}

async function refreshHistory() {
  const request = ++historyRequest;
  const profile = preferences.profile;
  updateStorageBadge();
  try {
    const rows = await repository.listSessions(MAX_BACKUP_SESSIONS, profile);
    if (request !== historyRequest || profile !== preferences.profile) return;
    sessions = Array.isArray(rows) ? rows : [];
    renderDashboard();
    renderPlan();
    updateStorageBadge();
  } catch (error) {
    if (request !== historyRequest || profile !== preferences.profile) return;
    sessions = [];
    renderDashboard();
    renderPlan();
    $("history-list").textContent = t(repository.mode === "starting"
      ? "storageStartingMessage"
      : "historyError");
    $("data-status").textContent = error instanceof Error ? error.message : t("historyError");
    updateStorageBadge();
  }
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function quoteCsv(value) {
  let text = String(value ?? "");
  if (/^\s*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

async function exportCsv() {
  try {
    const rows = await repository.exportSessions(preferences.profile);
    if (!rows.length) {
      showToast(t("noData"), "error");
      return;
    }
    const header = ["id", "created_at", "lesson_id", "language", "typed", "wpm", "accuracy", "errors", "profile"];
    const csv = [header.join(","), ...rows.map((row) => header.map((key) => quoteCsv(row[key])).join(","))].join("\r\n");
    downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }), "type-mala-progress.csv");
    $("data-status").textContent = t("exportReady");
    showToast(t("exportReady"));
  } catch (error) {
    showError(error);
  }
}

async function createBackup() {
  try {
    const backup = await repository.createBackup(preferences.profile);
    downloadBlob(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }), "type-mala-backup.json");
    $("data-status").textContent = t("backupDownloaded");
    showToast(t("backupDownloaded"));
  } catch (error) {
    showError(error, "backupFailed");
  }
}

async function restoreBackup(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    if (file.size > MAX_BACKUP_BYTES) throw new RangeError("Backup exceeds the maximum supported size");
    const backup = JSON.parse(await file.text());
    if (!window.confirm(t("restoreConfirm"))) return;
    const imported = await repository.restoreBackup(backup);
    $("data-status").textContent = t("restored", { count: imported });
    showToast(t("restored", { count: imported }));
    await refreshHistory();
  } catch (error) {
    $("data-status").textContent = t("restoreFailed");
    showError(error, "restoreFailed");
  } finally {
    event.target.value = "";
  }
}

async function clearHistory() {
  const name = preferences.profile;
  if (!window.confirm(t("confirmDeleteHistory", { name: displayProfile(name) }))) return;
  try {
    await repository.deleteAll(name);
    sessions = [];
    $("data-status").textContent = t("historyDeleted");
    showToast(t("historyDeleted"));
    await refreshHistory();
  } catch (error) {
    showError(error);
  }
}

function gameCounts() {
  const target = tokenizeAksharas(game.target);
  const typed = tokenizeAksharas($("game-input").value);
  const currentCorrect = typed.reduce(
    (total, unit, index) => total + (unit === target[index] ? 1 : 0),
    0
  );
  return {
    correct: game.completedCorrect + currentCorrect,
    incorrect: typed.length - currentCorrect,
    currentCorrect,
    typedLength: typed.length,
    targetLength: target.length
  };
}

function updateGameLive() {
  const counts = gameCounts();
  const elapsed = game.running
    ? Math.max(1, (performance.now() - game.startedAt) / 1000)
    : Math.max(1, game.elapsedSeconds);
  const result = scoreSprint({ ...counts, elapsedSeconds: elapsed });
  $("game-score").textContent = String(result.score);
  $("game-accuracy").textContent = `${result.accuracy}%`;
}

function renderGameResult() {
  if (!game.result) {
    $("game-result").textContent = game.running ? t("gameRunning") : "";
    return;
  }
  let message = t("gameResult", game.result);
  if (game.saved) message += ` · ${t("gameSaved")}`;
  if (game.saveFailed) message += ` · ${t("gameSaveFailed")}`;
  $("game-result").textContent = message;
}

function renderGame() {
  $("game-language").textContent = t(game.language === "ne" ? "nepali" : "english");
  if (game.target) paintTarget($("game-target"), game.target, $("game-input").value);
  else $("game-target").textContent = t("gameReady");
  renderGameResult();
  updateGameLive();
}

function nextGamePassage() {
  const source = packs[game.language].map((item) => item.text);
  if (source.length < 2) return source[0];
  let next = game.target;
  while (next === game.target) next = source[Math.floor(Math.random() * source.length)];
  return next;
}

function stopGameTimer() {
  if (game.timer) clearInterval(game.timer);
  game.timer = null;
}

function startGame() {
  if (game.running) return;
  stopGameTimer();
  game.mode = $("game-mode").value;
  game.language = $("language").value;
  game.profile = preferences.profile;
  game.duration = game.mode === "accuracy" ? 30 : 60;
  game.target = nextGamePassage();
  game.startedAt = performance.now();
  game.endAt = game.startedAt + game.duration * 1000;
  game.elapsedSeconds = 0;
  game.completedCorrect = 0;
  game.result = null;
  game.saved = false;
  game.saveFailed = false;
  game.running = true;
  $("game-input").value = "";
  $("game-input").disabled = false;
  $("game-input").readOnly = false;
  $("game-mode").disabled = true;
  $("game-start").disabled = true;
  $("game-stop").disabled = false;
  $("game-time").textContent = String(game.duration);
  renderGame();
  $("game-input").focus();
  game.timer = setInterval(() => {
    const remaining = Math.max(0, Math.ceil((game.endAt - performance.now()) / 1000));
    $("game-time").textContent = String(remaining);
    updateGameLive();
    if (remaining <= 0) void finishGame();
  }, 200);
}

async function finishGame({ save = true } = {}) {
  if (!game.running) return;
  game.running = false;
  stopGameTimer();
  const now = performance.now();
  game.elapsedSeconds = Math.min(game.duration, Math.max(0, (now - game.startedAt) / 1000));
  const counts = gameCounts();
  game.result = scoreSprint({
    correct: counts.correct,
    incorrect: counts.incorrect,
    elapsedSeconds: Math.max(1, game.elapsedSeconds)
  });
  game.saved = false;
  game.saveFailed = false;
  $("game-input").disabled = true;
  $("game-mode").disabled = false;
  $("game-start").disabled = false;
  $("game-stop").disabled = true;
  $("game-time").textContent = String(Math.max(0, Math.ceil((game.endAt - now) / 1000)));
  renderGame();

  if (save && counts.correct + counts.incorrect > 0) {
    try {
      await repository.saveSession({
        lesson_id: `game-${game.mode}`,
        language: game.language,
        typed: $("game-input").value,
        wpm: game.result.wpm,
        accuracy: game.result.accuracy,
        errors: counts.incorrect,
        profile: game.profile
      });
      game.saved = true;
      renderGameResult();
      await refreshHistory();
    } catch (error) {
      game.saveFailed = true;
      renderGameResult();
      showError(error, "gameSaveFailed");
    }
  }
}

function handleGameInput(event) {
  if (event.isComposing || !game.running) return;
  const expected = tokenizeAksharas(game.target);
  const typed = tokenizeAksharas($("game-input").value);
  const correct = typed.reduce(
    (total, unit, index) => total + (unit === expected[index] ? 1 : 0),
    0
  );
  const incorrect = typed.length - correct;
  const complete = typed.length === expected.length && incorrect === 0;

  if (game.mode === "accuracy" && incorrect > 0) {
    renderGame();
    void finishGame();
    return;
  }
  if (complete) {
    if (game.mode === "accuracy") {
      void finishGame();
      return;
    }
    game.completedCorrect += expected.length;
    game.target = nextGamePassage();
    $("game-input").value = "";
    $("game-result").textContent = t("passageComplete");
    paintTarget($("game-target"), game.target, "");
    updateGameLive();
    return;
  }
  paintTarget($("game-target"), game.target, $("game-input").value);
  updateGameLive();
}

function resetGameSelection() {
  if (game.running) return;
  stopGameTimer();
  game.target = "";
  game.result = null;
  game.saved = false;
  game.saveFailed = false;
  game.completedCorrect = 0;
  game.elapsedSeconds = 0;
  game.duration = $("game-mode").value === "accuracy" ? 30 : 60;
  $("game-input").value = "";
  $("game-input").disabled = true;
  $("game-time").textContent = String(game.duration);
  $("game-score").textContent = "0";
  $("game-accuracy").textContent = "100%";
  renderGame();
}

const keyboardRows = [
  ["Backquote", "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus", "Equal"],
  ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft", "BracketRight", "Backslash"],
  ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote"],
  ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash"]
];

function keyboardKeyLabel(code) {
  const labels = {
    Backquote: "`", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]",
    Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/",
    Space: t("spaceKey")
  };
  if (labels[code]) return labels[code];
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  return code;
}

function keyboardOutput(value) {
  if (value === "\u200D") return "ZWJ";
  if (value === "\u200C") return "ZWNJ";
  if (value === " ") return "␣";
  return value ?? "—";
}

function appendKeyboardKey(row, code, output) {
  const key = document.createElement("span");
  key.className = `keyboard-key${code === "Space" ? " space-key" : ""}`;
  key.dataset.code = code;
  const value = document.createElement("span");
  value.textContent = keyboardOutput(output);
  const label = document.createElement("small");
  label.textContent = keyboardKeyLabel(code);
  key.append(value, label);
  key.setAttribute("aria-label", `${code} outputs ${keyboardOutput(output)}`);
  row.append(key);
}

function updateLayoutInfo() {
  const id = $("keyboard-layout").value;
  const layout = layouts[id];
  const coverage = layoutCoverage(id);
  const shift = $("keyboard-shift").checked;
  $("layout-status").textContent = `${t("keysMapped", {
    supported: coverage.supported,
    total: coverage.supported + coverage.missing
  })} · ${t(layout.verified ? "verifiedMap" : "referenceMap")}`;
  const host = $("keyboard-visual");
  host.replaceChildren();
  for (const codes of keyboardRows) {
    const row = document.createElement("div");
    row.className = "keyboard-row";
    for (const code of codes) {
      const output = shift ? (layout.shifted[code] ?? layout.map[code]) : layout.map[code];
      appendKeyboardKey(row, code, output);
    }
    host.append(row);
  }
  const spaceRow = document.createElement("div");
  spaceRow.className = "keyboard-row";
  appendKeyboardKey(spaceRow, "Space", " ");
  host.append(spaceRow);
}

function clearActiveKeys() {
  document.querySelectorAll(".keyboard-key.active").forEach((key) => key.classList.remove("active"));
}

function switchView(view, focusHeading = false) {
  if (!viewNames.has(view)) view = "practice";
  if (currentView === "games" && view !== "games" && game.running) void finishGame();
  currentView = view;
  for (const name of viewNames) {
    $(`${name}-view`).hidden = name !== view;
    const tab = $(`${name}-tab`);
    const selected = name === view;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  try {
    if (window.location.hash !== `#${view}`) window.history.replaceState(null, "", `#${view}`);
  } catch {
    // file:// previews may restrict history updates; navigation still works.
  }
  if (view === "progress") void refreshHistory();
  if (view === "settings") {
    renderProfileOptions();
    updateLayoutInfo();
  }
  if (focusHeading) {
    const heading = $(`${view}-view`).querySelector("h1");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
  }
}

// Practice events
$("language").addEventListener("change", () => {
  loadPractice(1);
});
$("level").addEventListener("change", () => {
  customLesson = null;
  populateLessons();
  resetPractice();
});
$("lesson").addEventListener("change", resetPractice);
$("mode").addEventListener("change", () => {
  practice.previousTyped = $("typing").value;
  setHint(t($("mode").value === "blind" ? "hintBlind" : "hintDefault"));
  renderPractice();
});
$("typing").addEventListener("keydown", (event) => {
  if ($("mode").value === "noBackspace" && ["Backspace", "Delete"].includes(event.key)) {
    event.preventDefault();
  }
});
$("typing").addEventListener("beforeinput", (event) => {
  if ($("mode").value === "noBackspace" && event.inputType.startsWith("delete")) {
    event.preventDefault();
  }
});
$("typing").addEventListener("input", handleTypingInput);
$("typing").addEventListener("compositionend", () => {
  $("typing").dispatchEvent(new window.Event("input", { bubbles: true }));
});
$("reset").addEventListener("click", () => {
  resetPractice();
  $("typing").focus();
});
$("finish").addEventListener("click", () => void savePractice());
$("next-lesson").addEventListener("click", goToNextLesson);
$("load-custom").addEventListener("click", () => {
  try {
    const item = createCustomLesson({
      text: $("custom-text").value,
      language: $("language").value,
      level: Number($("level").value) || 1
    });
    customLesson = item;
    populateLessons();
    $("lesson").value = "custom";
    resetPractice();
    setHint(t("customReady"), "complete");
    $("typing").focus();
  } catch (error) {
    setHint(error.message, "warning");
  }
});
$("use-adaptive-level").addEventListener("click", () => {
  customLesson = null;
  populateLevels(adaptiveLevel);
  populateLessons();
  resetPractice();
  switchView("practice");
  setHint(t("planApplied", { level: adaptiveLevel }), "complete");
  $("typing").focus();
});

// History and data events
$("export").addEventListener("click", () => void exportCsv());
$("backup").addEventListener("click", () => void createBackup());
$("restore").addEventListener("click", () => $("backup-file").click());
$("backup-file").addEventListener("change", restoreBackup);
$("clear-history").addEventListener("click", () => void clearHistory());

// Preference and profile events
$("font-scale").addEventListener("change", (event) => updatePreferences({ fontScale: Number(event.target.value) }));
$("high-contrast").addEventListener("change", (event) => updatePreferences({ highContrast: event.target.checked }));
$("reduced-motion").addEventListener("change", (event) => updatePreferences({ reducedMotion: event.target.checked }));
$("sound-enabled").addEventListener("change", (event) => {
  updatePreferences({ soundEnabled: event.target.checked });
  if (event.target.checked) playFeedbackTone(true, "correct");
});
$("theme").addEventListener("change", (event) => updatePreferences({ theme: event.target.value }));
document.querySelectorAll("[data-ui-language]").forEach((button) => {
  button.addEventListener("click", () => {
    updatePreferences({ uiLanguage: button.dataset.uiLanguage });
    applyTranslations();
  });
});
$("active-profile").addEventListener("change", async (event) => {
  const nextProfile = event.target.value;
  if (nextProfile === preferences.profile) return;
  if (game.running) await finishGame();
  updatePreferences({ profile: nextProfile });
  resetPractice();
  await refreshHistory();
  showToast(t("profileSwitched"));
});
$("save-profile").addEventListener("click", async () => {
  try {
    const previousProfile = preferences.profile;
    const result = addProfile(profiles, $("new-profile").value);
    profiles = saveProfiles(preferenceStorage, result.profiles);
    $("new-profile").value = "";
    updatePreferences({ profile: result.name });
    if (previousProfile !== result.name) resetPractice();
    await refreshHistory();
    showToast(t(result.added ? "profileAdded" : "profileExists"));
  } catch (error) {
    showError(error);
  }
});
$("delete-profile").addEventListener("click", async () => {
  const name = preferences.profile;
  if (name === "default") {
    showToast(t("cannotDeleteDefault"), "error");
    return;
  }
  if (!window.confirm(t("profileDeleteConfirm", { name: displayProfile(name) }))) return;
  try {
    if (game.running && game.profile === name) await finishGame({ save: false });
    await repository.deleteAll(name);
    profiles = saveProfiles(preferenceStorage, removeProfile(profiles, name));
    updatePreferences({ profile: "default" });
    resetPractice();
    await refreshHistory();
    showToast(t("profileDeleted"));
  } catch (error) {
    showError(error);
  }
});
$("keyboard-layout").addEventListener("change", updateLayoutInfo);
$("keyboard-shift").addEventListener("change", updateLayoutInfo);

// Game events
$("game-start").addEventListener("click", startGame);
$("game-stop").addEventListener("click", () => void finishGame());
$("game-mode").addEventListener("change", resetGameSelection);
$("game-input").addEventListener("input", handleGameInput);
$("game-input").addEventListener("compositionend", () => {
  $("game-input").dispatchEvent(new window.Event("input", { bubbles: true }));
});

// Navigation events
document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.view, true));
  button.addEventListener("keydown", (event) => {
    const tabs = [...document.querySelectorAll("[data-view]")];
    const index = tabs.indexOf(button);
    let next = null;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    tabs[next].focus();
    switchView(tabs[next].dataset.view, true);
  });
});
document.querySelectorAll("[data-view-target]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    switchView(button.dataset.viewTarget, true);
  });
});
window.addEventListener("hashchange", () => {
  switchView(window.location.hash.slice(1), false);
});
document.addEventListener("keydown", (event) => {
  if (currentView !== "settings") return;
  clearActiveKeys();
  const key = [...document.querySelectorAll(".keyboard-key")].find((item) => item.dataset.code === event.code);
  key?.classList.add("active");
});
document.addEventListener("keyup", clearActiveKeys);
window.addEventListener("blur", clearActiveKeys);
window.addEventListener("pywebviewready", () => {
  updateStorageBadge();
  void refreshHistory();
});
window.matchMedia?.("(prefers-color-scheme: dark)")?.addEventListener?.("change", () => {
  if (preferences.theme === "system") document.documentElement.dataset.theme = resolvedTheme();
});

// Initial render
applyPreferences();
loadPractice(1);
resetGameSelection();
applyTranslations();
const initialView = window.location.hash.slice(1);
switchView(viewNames.has(initialView) ? initialView : "practice");
document.documentElement.dataset.appReady = "true";
void refreshHistory();
