/**
 * Spaced repetition scheduling.
 *
 * This is a deliberately small, understandable algorithm inspired by SM-2.
 * Every word has a "step" (index into INTERVALS). A successful review moves
 * one step forward, so the gaps become 1, 3, 7, 14, 30, then 60 days.
 *
 * Ratings:
 *   again     -> move back one step, due tomorrow, count a lapse
 *   difficult -> stay on the same step (repeat the interval)
 *   good      -> move forward one step
 *   easy      -> move forward two steps
 *
 * "Mastered" means the word reached the final 60-day interval. Mastered words
 * can still come back for maintenance reviews.
 */

import { addDays } from "./dates.js";

export const INTERVALS = [1, 3, 7, 14, 30, 60];
export const RATINGS = ["again", "difficult", "good", "easy"];
export const RATING_LABELS = {
  again: "Again",
  difficult: "Difficult",
  good: "Good",
  easy: "Easy",
};
export const STATUS_LABELS = {
  new: "New",
  learning: "Learning",
  review: "In review",
  mastered: "Mastered",
};

export function newSrs() {
  return {
    status: "new",
    step: 0,
    interval: 0,
    due: null,
    reps: 0,
    lapses: 0,
    lastRating: null,
    lastReviewed: null,
  };
}

export function normalizeSrs(input) {
  const base = newSrs();
  if (!input || typeof input !== "object") return base;
  const step = Number.isInteger(input.step)
    ? Math.min(Math.max(input.step, 0), INTERVALS.length - 1)
    : 0;
  const status = ["new", "learning", "review", "mastered"].includes(
    input.status
  )
    ? input.status
    : "new";
  return {
    status,
    step,
    interval: Number.isFinite(input.interval) ? Math.max(0, input.interval) : 0,
    due: typeof input.due === "string" ? input.due : null,
    reps: Number.isFinite(input.reps) ? Math.max(0, input.reps) : 0,
    lapses: Number.isFinite(input.lapses) ? Math.max(0, input.lapses) : 0,
    lastRating: RATINGS.includes(input.lastRating) ? input.lastRating : null,
    lastReviewed:
      typeof input.lastReviewed === "string" ? input.lastReviewed : null,
  };
}

function statusForStep(step) {
  if (step >= INTERVALS.length - 1) return "mastered";
  if (step >= 2) return "review";
  return "learning";
}

/**
 * Return the next scheduling state. Pure: it does not touch storage.
 * @param {object} current - existing srs object (or a new one)
 * @param {"again"|"difficult"|"good"|"easy"} rating
 * @param {string} today - local date key
 */
export function schedule(current, rating, today) {
  const srs = normalizeSrs(current);
  if (!RATINGS.includes(rating)) {
    throw new Error(`Unknown rating: ${rating}`);
  }

  const firstReview = srs.status === "new" || srs.reps === 0;
  let step = srs.step;
  let due;
  let interval;
  let status;
  let lapses = srs.lapses;

  if (firstReview) {
    // A brand-new word always starts gently: 1 day, except "easy" which
    // jumps to the 3-day step.
    if (rating === "easy") {
      step = 1;
      interval = INTERVALS[step];
      due = addDays(today, interval);
      status = "learning";
    } else {
      step = 0;
      interval = 1;
      due = addDays(today, 1);
      status = "learning";
      if (rating === "again") lapses += 1;
    }
  } else if (rating === "again") {
    step = Math.max(0, step - 1);
    interval = INTERVALS[step];
    due = addDays(today, interval);
    status = "learning";
    lapses += 1;
  } else if (rating === "difficult") {
    interval = INTERVALS[step];
    due = addDays(today, interval);
    status = statusForStep(step);
  } else if (rating === "good") {
    step = Math.min(step + 1, INTERVALS.length - 1);
    interval = INTERVALS[step];
    due = addDays(today, interval);
    status = statusForStep(step);
  } else {
    step = Math.min(step + 2, INTERVALS.length - 1);
    interval = INTERVALS[step];
    due = addDays(today, interval);
    status = statusForStep(step);
  }

  return {
    status,
    step,
    interval,
    due,
    reps: srs.reps + 1,
    lapses,
    lastRating: rating,
    lastReviewed: today,
  };
}

/** Preview all four outcomes without changing anything. */
export function previewSchedule(current, today) {
  return RATINGS.reduce((acc, rating) => {
    const next = schedule(current, rating, today);
    acc[rating] = {
      due: next.due,
      interval: next.interval,
      label: `${next.interval}d`,
    };
    return acc;
  }, {});
}

export function isDue(srs, today) {
  const value = normalizeSrs(srs);
  return Boolean(value.due && value.due <= today);
}

/** A word is "difficult" when it has been forgotten or rated hard twice. */
export function isDifficult(srs) {
  const value = normalizeSrs(srs);
  return value.lapses >= 2 || value.lastRating === "again";
}

export function bucketOf(srs) {
  const value = normalizeSrs(srs);
  if (value.status === "mastered") return "mastered";
  if (value.status === "review") return "review";
  if (value.status === "learning") return "learning";
  return "new";
}

export function nextIntervalText(srs) {
  const value = normalizeSrs(srs);
  if (value.status === "new") return "Not started";
  if (value.status === "mastered") return "Mastered · 60 day interval";
  return `Next in ${value.interval} day${value.interval === 1 ? "" : "s"}`;
}
