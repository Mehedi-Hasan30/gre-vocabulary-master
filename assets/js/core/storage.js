/**
 * Local progress storage.
 *
 * Everything the learner creates is stored in one versioned object under a
 * single localStorage key. Keeping it in one place makes export/import and
 * schema migration much easier.
 *
 * The functions here never assume localStorage exists, so the validation and
 * import logic can be unit-tested in Node.
 */

import { todayKey, isValidDateKey } from "./dates.js";
import { normalizeSrs, RATINGS } from "./srs.js";

export const STORAGE_KEY = "gvm.progress.v1";
export const SCHEMA_VERSION = 1;
export const APP_NAME = "GRE Vocabulary Master";
export const DAILY_TARGETS = [10, 15, 20, 30];
export const THEMES = ["light", "dark", "system"];

const MAX_IMPORT_BYTES = 4 * 1024 * 1024;
const ID_PATTERN = /^w-[a-z]-\d{4,5}$/;

export function createEmptyState() {
  const now = new Date().toISOString();
  return {
    schemaVersion: SCHEMA_VERSION,
    createdAt: now,
    updatedAt: now,
    settings: {
      theme: "system",
      dailyTarget: 15,
      speechRate: 0.9,
      showBengaliFirst: false,
    },
    words: {},
    activity: {},
    daily: null,
    recent: [],
    quizHistory: [],
    stats: {
      totalReviews: 0,
      totalQuizzes: 0,
      totalLearned: 0,
    },
  };
}

function safeNumber(value, fallback = 0) {
  return Number.isFinite(value) ? value : fallback;
}

/** Make any partially-broken object safe to use. Never throws. */
export function normalizeState(input) {
  const empty = createEmptyState();
  if (!input || typeof input !== "object" || Array.isArray(input)) return empty;

  const settings = input.settings && typeof input.settings === "object"
    ? input.settings
    : {};
  const state = {
    ...empty,
    schemaVersion: SCHEMA_VERSION,
    createdAt:
      typeof input.createdAt === "string" ? input.createdAt : empty.createdAt,
    updatedAt:
      typeof input.updatedAt === "string" ? input.updatedAt : empty.updatedAt,
    settings: {
      theme: THEMES.includes(settings.theme) ? settings.theme : "system",
      dailyTarget: DAILY_TARGETS.includes(settings.dailyTarget)
        ? settings.dailyTarget
        : 15,
      speechRate: clampRate(settings.speechRate),
      showBengaliFirst: Boolean(settings.showBengaliFirst),
    },
    words: {},
    activity: {},
    daily: null,
    recent: [],
    quizHistory: [],
    stats: {
      totalReviews: safeNumber(input.stats?.totalReviews),
      totalQuizzes: safeNumber(input.stats?.totalQuizzes),
      totalLearned: safeNumber(input.stats?.totalLearned),
    },
  };

  if (input.words && typeof input.words === "object") {
    for (const [id, value] of Object.entries(input.words)) {
      if (!ID_PATTERN.test(id) || !value || typeof value !== "object") continue;
      state.words[id] = {
        learned: Boolean(value.learned),
        learnedAt: typeof value.learnedAt === "string" ? value.learnedAt : null,
        bookmarked: Boolean(value.bookmarked),
        bookmarkedAt:
          typeof value.bookmarkedAt === "string" ? value.bookmarkedAt : null,
        viewedAt: typeof value.viewedAt === "string" ? value.viewedAt : null,
        viewCount: Math.max(0, safeNumber(value.viewCount)),
        srs: normalizeSrs(value.srs),
      };
    }
  }

  if (input.activity && typeof input.activity === "object") {
    for (const [key, value] of Object.entries(input.activity)) {
      if (!isValidDateKey(key) || !value || typeof value !== "object") continue;
      state.activity[key] = {
        learned: Math.max(0, safeNumber(value.learned)),
        reviewed: Math.max(0, safeNumber(value.reviewed)),
        quiz: Math.max(0, safeNumber(value.quiz)),
      };
    }
  }

  if (input.daily && typeof input.daily === "object") {
    const daily = input.daily;
    if (
      isValidDateKey(daily.date) &&
      Array.isArray(daily.ids) &&
      daily.ids.length > 0
    ) {
      state.daily = {
        date: daily.date,
        target: DAILY_TARGETS.includes(daily.target) ? daily.target : 15,
        ids: [...new Set(daily.ids.filter((id) => ID_PATTERN.test(id)))],
        index: Math.max(
          0,
          Math.min(safeNumber(daily.index), daily.ids.length - 1)
        ),
        completed: Array.isArray(daily.completed)
          ? [...new Set(daily.completed.filter((id) => ID_PATTERN.test(id)))]
          : [],
        finished: Boolean(daily.finished),
        startedAt:
          typeof daily.startedAt === "string" ? daily.startedAt : null,
      };
    }
  }

  if (Array.isArray(input.recent)) {
    state.recent = [
      ...new Set(input.recent.filter((id) => ID_PATTERN.test(id))),
    ].slice(0, 20);
  }

  if (Array.isArray(input.quizHistory)) {
    state.quizHistory = input.quizHistory
      .filter((item) => item && typeof item === "object")
      .slice(-100)
      .map((item) => ({
        id: typeof item.id === "string" ? item.id : `q-${Math.random()}`,
        date:
          typeof item.date === "string" && item.date
            ? item.date
            : new Date().toISOString(),
        mode: typeof item.mode === "string" ? item.mode : "mixed",
        total: Math.max(0, safeNumber(item.total)),
        correct: Math.max(0, safeNumber(item.correct)),
        durationMs: Math.max(0, safeNumber(item.durationMs)),
        wrongIds: Array.isArray(item.wrongIds)
          ? item.wrongIds.filter((id) => ID_PATTERN.test(id)).slice(0, 50)
          : [],
      }));
  }

  return state;
}

function clampRate(value) {
  const rate = Number(value);
  if (!Number.isFinite(rate)) return 0.9;
  return Math.min(1.4, Math.max(0.5, Math.round(rate * 10) / 10));
}

/** Shape of the downloadable export file. */
export function buildExport(state) {
  const words = Object.values(state.words || {});
  return {
    app: APP_NAME,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    summary: {
      tracked: words.length,
      learned: words.filter((w) => w.learned).length,
      bookmarked: words.filter((w) => w.bookmarked).length,
      mastered: words.filter((w) => w.srs?.status === "mastered").length,
      quizzes: state.quizHistory?.length || 0,
    },
    data: state,
  };
}

export function serializeProgress(state) {
  return JSON.stringify(buildExport(state), null, 2);
}

/**
 * Validate a parsed import object. Returns a list of human-readable errors.
 * The import is accepted only when there are no errors.
 */
export function validateImport(payload) {
  const errors = [];
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, errors: ["The file does not contain a progress object."] };
  }

  let data = payload;
  if (payload.data && typeof payload.data === "object") {
    if (payload.app && payload.app !== APP_NAME) {
      errors.push("This file was exported by a different application.");
    }
    if (
      Number.isFinite(payload.schemaVersion) &&
      payload.schemaVersion > SCHEMA_VERSION
    ) {
      errors.push(
        "This file uses a newer storage version. Update the app before importing."
      );
    }
    data = payload.data;
  }

  if (data.schemaVersion != null && !Number.isFinite(data.schemaVersion)) {
    errors.push("The schema version is not a number.");
  }

  if (!data.words || typeof data.words !== "object" || Array.isArray(data.words)) {
    errors.push("The file has no valid words object.");
  } else {
    const entries = Object.entries(data.words);
    if (entries.length > 12_000) {
      errors.push("The file contains an implausible number of word records.");
    }
    for (const [id, value] of entries.slice(0, 12_000)) {
      if (!ID_PATTERN.test(id)) {
        errors.push(`Invalid word id: ${id}`);
        break;
      }
      if (!value || typeof value !== "object") {
        errors.push(`Word record ${id} is not an object.`);
        break;
      }
      if (value.learned != null && typeof value.learned !== "boolean") {
        errors.push(`Word ${id} has a non-boolean learned flag.`);
        break;
      }
      if (value.bookmarked != null && typeof value.bookmarked !== "boolean") {
        errors.push(`Word ${id} has a non-boolean bookmark flag.`);
        break;
      }
      if (value.srs && typeof value.srs === "object") {
        if (
          value.srs.lastRating != null &&
          !RATINGS.includes(value.srs.lastRating)
        ) {
          errors.push(`Word ${id} has an invalid review rating.`);
          break;
        }
        if (value.srs.due != null && !isValidDateKey(value.srs.due)) {
          errors.push(`Word ${id} has an invalid review date.`);
          break;
        }
      }
    }
  }

  if (data.activity != null) {
    if (typeof data.activity !== "object" || Array.isArray(data.activity)) {
      errors.push("The activity log is not an object.");
    } else {
      for (const key of Object.keys(data.activity)) {
        if (!isValidDateKey(key)) {
          errors.push(`Invalid activity date: ${key}`);
          break;
        }
      }
    }
  }

  if (data.settings != null) {
    if (typeof data.settings !== "object" || Array.isArray(data.settings)) {
      errors.push("Settings are not an object.");
    } else {
      if (
        data.settings.dailyTarget != null &&
        !DAILY_TARGETS.includes(data.settings.dailyTarget)
      ) {
        errors.push("Daily target must be 10, 15, 20 or 30.");
      }
      if (
        data.settings.theme != null &&
        !THEMES.includes(data.settings.theme)
      ) {
        errors.push("Unknown theme value.");
      }
    }
  }

  if (data.quizHistory != null && !Array.isArray(data.quizHistory)) {
    errors.push("Quiz history must be an array.");
  }

  if (data.daily != null) {
    if (typeof data.daily !== "object" || Array.isArray(data.daily)) {
      errors.push("Daily session is not an object.");
    } else if (data.daily.date != null && !isValidDateKey(data.daily.date)) {
      errors.push("Daily session has an invalid date.");
    }
  }

  return { ok: errors.length === 0, errors };
}

/** Parse and validate text from an uploaded file. */
export function parseProgressFile(text) {
  if (typeof text !== "string" || !text.trim()) {
    return { ok: false, errors: ["The file is empty."], state: null };
  }
  if (text.length > MAX_IMPORT_BYTES) {
    return {
      ok: false,
      errors: ["The file is too large to be a progress export."],
      state: null,
    };
  }
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    return {
      ok: false,
      errors: ["The file is not valid JSON."],
      state: null,
    };
  }
  const result = validateImport(payload);
  if (!result.ok) {
    return { ok: false, errors: result.errors, state: null };
  }
  const data = payload.data && typeof payload.data === "object"
    ? payload.data
    : payload;
  return { ok: true, errors: [], state: normalizeState(data) };
}

/** localStorage with an in-memory fallback (private mode, tests, etc.). */
export function getStorageBackend() {
  try {
    const probe = "__gvm_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    const map = new Map();
    return {
      getItem: (key) => (map.has(key) ? map.get(key) : null),
      setItem: (key, value) => map.set(key, String(value)),
      removeItem: (key) => map.delete(key),
    };
  }
}

export function loadState(backend = getStorageBackend()) {
  let raw = null;
  try {
    raw = backend.getItem(STORAGE_KEY);
  } catch {
    return createEmptyState();
  }
  if (!raw) return createEmptyState();

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") throw new Error("bad state");
    return normalizeState(parsed);
  } catch {
    // Keep the broken value for debugging instead of silently deleting it.
    try {
      backend.setItem(`${STORAGE_KEY}.corrupt.${Date.now()}`, raw);
      backend.removeItem(STORAGE_KEY);
    } catch {
      /* storage may be full; nothing else we can do */
    }
    return createEmptyState();
  }
}

export function saveState(state, backend = getStorageBackend()) {
  try {
    backend.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error("Could not save progress:", error);
    return false;
  }
}

export function clearState(backend = getStorageBackend()) {
  try {
    backend.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function storageSize(state) {
  try {
    return new Blob([JSON.stringify(state)]).size;
  } catch {
    return JSON.stringify(state).length;
  }
}

export function todayActivity(state, key = todayKey()) {
  return state.activity?.[key] || { learned: 0, reviewed: 0, quiz: 0 };
}
