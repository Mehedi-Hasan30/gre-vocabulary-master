/**
 * Daily plan builder.
 *
 * The plan is deterministic for a given date and target: reloading the page
 * does not reshuffle today's words. New words come first, then words that are
 * due for revision, then older words as a last resort.
 */

import { isDue } from "./srs.js";

/** Small deterministic hash so the same date always gives the same plan. */
export function hashString(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle(items, seed) {
  const list = [...items];
  const random = mulberry32(
    typeof seed === "string" ? hashString(seed) : seed >>> 0
  );
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/**
 * @param {Array<{id:string}>} words - metadata records
 * @param {(id:string)=>object} getWordState - progress lookup
 * @param {number} target - 10, 15, 20 or 30
 * @param {string} dateKey - local date
 * @returns {string[]} word ids
 */
export function buildDailyPlan(words, getWordState, target, dateKey) {
  const limit = Math.max(1, Number(target) || 15);
  const chosen = [];
  const used = new Set();

  const unseen = [];
  const due = [];
  const older = [];

  for (const word of words) {
    const state = getWordState(word.id);
    if (used.has(word.id)) continue;
    if (state.learned) {
      if (isDue(state.srs, dateKey)) due.push(word.id);
      else if (state.srs?.status !== "mastered") older.push(word.id);
    } else if (state.srs?.status !== "mastered") {
      unseen.push(word.id);
    }
  }

  const add = (ids) => {
    for (const id of ids) {
      if (chosen.length >= limit) return;
      if (used.has(id)) continue;
      used.add(id);
      chosen.push(id);
    }
  };

  add(seededShuffle(unseen, `${dateKey}:new:${limit}`));
  add(seededShuffle(due, `${dateKey}:due:${limit}`));
  add(seededShuffle(older, `${dateKey}:old:${limit}`));

  // If the database is smaller than the target, fill with anything left.
  if (chosen.length < limit) {
    const rest = words
      .map((word) => word.id)
      .filter((id) => !used.has(id));
    add(seededShuffle(rest, `${dateKey}:rest:${limit}`));
  }

  return chosen;
}

/** Pick a random word id, optionally excluding the current one. */
export function randomWordId(words, seed = Date.now(), excludeId = null) {
  const pool = words.filter((word) => word.id !== excludeId);
  if (!pool.length) return null;
  return pool[Math.floor(mulberry32(seed)() * pool.length)]?.id || null;
}
