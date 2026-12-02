/**
 * Application state.
 *
 * A tiny store: one object, a list of listeners, and small functions that
 * change one thing at a time. Pages subscribe to redraw when data changes.
 * The store is the only module that writes to localStorage.
 */

import { addDays, isoNow, todayKey } from "./dates.js";
import { buildDailyPlan } from "./planner.js";
import {
  isDifficult,
  isDue,
  newSrs,
  normalizeSrs,
  schedule,
} from "./srs.js";
import {
  buildExport,
  clearState,
  createEmptyState,
  loadState,
  normalizeState,
  saveState,
  serializeProgress,
  storageSize,
} from "./storage.js";

let state = loadState();
const listeners = new Set();

const EMPTY_WORD_STATE = Object.freeze({
  learned: false,
  learnedAt: null,
  bookmarked: false,
  bookmarkedAt: null,
  viewedAt: null,
  viewCount: 0,
  srs: Object.freeze(newSrs()),
});

/* --------------------------------------------------------------------------
   Core store
   -------------------------------------------------------------------------- */

export function getState() {
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit() {
  for (const listener of listeners) {
    try {
      listener(state);
    } catch (error) {
      console.error("State listener failed:", error);
    }
  }
}

function persist() {
  saveState(state);
}

function touch(options = {}) {
  state.updatedAt = isoNow();
  persist();
  if (!options.silent) emit();
}

export function getSettings() {
  return state.settings;
}

export function setSetting(key, value) {
  state.settings[key] = value;
  touch();
}

/* --------------------------------------------------------------------------
   Word progress
   -------------------------------------------------------------------------- */

export function getWordState(id) {
  return state.words[id] || EMPTY_WORD_STATE;
}

function ensureWord(id) {
  if (!state.words[id]) {
    state.words[id] = {
      learned: false,
      learnedAt: null,
      bookmarked: false,
      bookmarkedAt: null,
      viewedAt: null,
      viewCount: 0,
      srs: newSrs(),
    };
  }
  return state.words[id];
}

export function isLearned(id) {
  return Boolean(state.words[id]?.learned);
}

export function isBookmarked(id) {
  return Boolean(state.words[id]?.bookmarked);
}

export function setLearned(id, value) {
  const word = ensureWord(id);
  const next = Boolean(value);
  if (word.learned === next) return;

  word.learned = next;
  word.learnedAt = next ? isoNow() : null;

  if (next) {
    // A newly learned word enters the review queue tomorrow.
    if (word.srs.status === "new") {
      word.srs = {
        status: "learning",
        step: 0,
        interval: 1,
        due: addDays(todayKey(), 1),
        reps: 1,
        lapses: 0,
        lastRating: "good",
        lastReviewed: todayKey(),
      };
    }
    state.stats.totalLearned += 1;
    addActivityInternal("learned");
  }

  touch();
}

export function toggleBookmark(id) {
  const word = ensureWord(id);
  word.bookmarked = !word.bookmarked;
  word.bookmarkedAt = word.bookmarked ? isoNow() : null;
  touch();
  return word.bookmarked;
}

export function recordView(id) {
  const word = ensureWord(id);
  word.viewedAt = isoNow();
  word.viewCount += 1;
  state.recent = [id, ...state.recent.filter((item) => item !== id)].slice(
    0,
    16
  );
  touch({ silent: true });
}

export function recordReview(id, rating) {
  const word = ensureWord(id);
  const today = todayKey();
  word.srs = schedule(word.srs, rating, today);
  if (!word.learned) {
    word.learned = true;
    word.learnedAt = isoNow();
  }
  state.stats.totalReviews += 1;
  addActivityInternal("reviewed");
  state.recent = [id, ...state.recent.filter((item) => item !== id)].slice(
    0,
    16
  );
  touch();
}

/** Update the schedule without counting a review (used by import repair). */
export function setWordSchedule(id, srs) {
  const word = ensureWord(id);
  word.srs = normalizeSrs(srs);
  touch();
}

/* --------------------------------------------------------------------------
   Activity, streak and statistics
   -------------------------------------------------------------------------- */

function addActivityInternal(kind, amount = 1) {
  const key = todayKey();
  const entry = state.activity[key] || { learned: 0, reviewed: 0, quiz: 0 };
  entry[kind] = (entry[kind] || 0) + amount;
  state.activity[key] = entry;
}

export function addActivity(kind, amount = 1) {
  addActivityInternal(kind, amount);
  touch();
}

export function getActivity(key = todayKey()) {
  return state.activity[key] || { learned: 0, reviewed: 0, quiz: 0 };
}

export function hasActivityOn(key) {
  const entry = state.activity[key];
  return Boolean(entry && (entry.learned || entry.reviewed || entry.quiz));
}

export function getStreak() {
  const today = todayKey();
  let cursor = hasActivityOn(today) ? today : addDays(today, -1);
  let current = 0;
  // Stop after a year just in case the stored data is strange.
  for (let i = 0; i < 366; i += 1) {
    if (!hasActivityOn(cursor)) break;
    current += 1;
    cursor = addDays(cursor, -1);
  }
  return { current, todayActive: hasActivityOn(today) };
}

export function computeStats(words) {
  const today = todayKey();
  let learned = 0;
  let bookmarked = 0;
  let mastered = 0;
  let due = 0;
  let difficult = 0;
  let learning = 0;
  let review = 0;

  for (const word of words) {
    const item = state.words[word.id];
    if (!item) continue;
    if (item.learned) learned += 1;
    if (item.bookmarked) bookmarked += 1;
    const srs = normalizeSrs(item.srs);
    if (srs.status === "mastered") mastered += 1;
    if (srs.status === "learning") learning += 1;
    if (srs.status === "review") review += 1;
    if (srs.status !== "new" && isDue(srs, today)) due += 1;
    if (isDifficult(srs)) difficult += 1;
  }

  const total = words.length;
  return {
    total,
    learned,
    remaining: Math.max(0, total - learned),
    bookmarked,
    mastered,
    due,
    difficult,
    learning,
    review,
    newWords: Math.max(0, total - learned),
    percent: total ? Math.round((learned / total) * 100) : 0,
  };
}

export function getDueList(words, limit = Infinity) {
  const today = todayKey();
  return words
    .filter((word) => {
      const item = state.words[word.id];
      return item && item.srs.status !== "new" && isDue(item.srs, today);
    })
    .map((word) => ({ word, srs: state.words[word.id].srs }))
    .sort((a, b) => String(a.srs.due).localeCompare(String(b.srs.due)))
    .slice(0, limit);
}

export function getBucketList(words, bucket) {
  return words.filter((word) => {
    const item = state.words[word.id];
    const srs = normalizeSrs(item?.srs);
    if (bucket === "difficult") return Boolean(item) && isDifficult(srs);
    if (bucket === "new") return !item || (!item.learned && srs.status === "new");
    return srs.status === bucket;
  });
}

/* --------------------------------------------------------------------------
   Daily session
   -------------------------------------------------------------------------- */

export function getDaily() {
  return state.daily;
}

/**
 * Return today's plan, creating it if needed. Does not notify listeners:
 * callers run this before rendering, which avoids a render loop.
 */
export function ensureDaily(words, target = state.settings.dailyTarget) {
  const today = todayKey();
  const existing = state.daily;
  if (
    existing &&
    existing.date === today &&
    existing.target === target &&
    existing.ids?.length
  ) {
    return existing;
  }

  const ids = buildDailyPlan(words, getWordState, target, today);
  state.daily = {
    date: today,
    target,
    ids,
    index: 0,
    completed: [],
    finished: false,
    startedAt: null,
  };
  persist();
  return state.daily;
}

export function updateDaily(patch) {
  if (!state.daily) return;
  Object.assign(state.daily, patch);
  touch();
}

/**
 * Replace today's plan with a fresh one at a new target. Learned words keep
 * their progress and review dates; only the plan itself is rebuilt.
 */
export function startNewDailyPlan(words, target = state.settings.dailyTarget) {
  const ids = buildDailyPlan(words, getWordState, target, todayKey());
  state.daily = {
    date: todayKey(),
    target,
    ids,
    index: 0,
    completed: [],
    finished: false,
    startedAt: isoNow(),
  };
  persist();
  return state.daily;
}

export function startDaily() {
  if (state.daily && !state.daily.startedAt) {
    state.daily.startedAt = isoNow();
    touch();
  }
}

/* --------------------------------------------------------------------------
   Recent words
   -------------------------------------------------------------------------- */

export function getRecentIds(limit = 8) {
  return state.recent.slice(0, limit);
}

/* --------------------------------------------------------------------------
   Quizzes
   -------------------------------------------------------------------------- */

export function addQuizResult(result) {
  const entry = {
    id: `quiz-${Date.now()}`,
    date: isoNow(),
    mode: result.mode,
    total: result.total,
    correct: result.correct,
    durationMs: result.durationMs || 0,
    wrongIds: Array.isArray(result.wrongIds) ? result.wrongIds.slice(0, 50) : [],
  };
  state.quizHistory.push(entry);
  state.quizHistory = state.quizHistory.slice(-100);
  state.stats.totalQuizzes += 1;
  addActivityInternal("quiz", entry.total);
  touch();
  return entry;
}

export function getQuizHistory(limit = 10) {
  return [...state.quizHistory].reverse().slice(0, limit);
}

export function getQuizAverage() {
  if (!state.quizHistory.length) return null;
  const totals = state.quizHistory.reduce(
    (acc, quiz) => {
      acc.correct += quiz.correct;
      acc.total += quiz.total;
      return acc;
    },
    { correct: 0, total: 0 }
  );
  return totals.total ? Math.round((totals.correct / totals.total) * 100) : null;
}

/* --------------------------------------------------------------------------
   Portability and reset
   -------------------------------------------------------------------------- */

export function exportProgress() {
  return serializeProgress(state);
}

export function exportObject() {
  return buildExport(state);
}

export function replaceState(nextState) {
  state = normalizeState(nextState);
  persist();
  emit();
}

export function resetProgress() {
  clearState();
  state = createEmptyState();
  persist();
  emit();
}

export function getStorageInfo() {
  const bytes = storageSize(state);
  return {
    bytes,
    kilobytes: Math.round((bytes / 1024) * 10) / 10,
    percent: Math.min(100, Math.round((bytes / (5 * 1024 * 1024)) * 100)),
  };
}
