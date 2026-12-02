/**
 * Date helpers.
 *
 * Learning data uses plain local calendar dates ("2026-11-29"), not timestamps.
 * That keeps spaced repetition simple: a word is due when its date is today or
 * earlier. Parsing at 12:00 local time avoids daylight-saving edge cases.
 */

const DAY_MS = 86_400_000;

export function pad2(value) {
  return String(value).padStart(2, "0");
}

/** Local date key for a Date object. */
export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
    date.getDate()
  )}`;
}

/** Parse a date key into a local Date at midday. */
export function dateFromKey(key) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ""));
  if (!match) return null;
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    12,
    0,
    0,
    0
  );
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isValidDateKey(key) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(key || ""))) return false;
  return todayKey(dateFromKey(key)) === key;
}

export function addDays(key, days) {
  const date = dateFromKey(key);
  if (!date) return key;
  date.setDate(date.getDate() + Number(days || 0));
  return todayKey(date);
}

/** Whole days from `from` to `to`. Positive means `to` is later. */
export function diffDays(from, to) {
  const a = dateFromKey(from);
  const b = dateFromKey(to);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / DAY_MS);
}

export function formatDate(key, options = {}) {
  const date = dateFromKey(key);
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
}

export function formatLongDate(key) {
  return formatDate(key, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function weekdayShort(key) {
  const date = dateFromKey(key);
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(date);
}

/** "Today", "Tomorrow", "3 days ago" — used in review lists. */
export function relativeDay(key, today = todayKey()) {
  if (!key) return "Not scheduled";
  const delta = diffDays(today, key);
  if (delta === 0) return "Today";
  if (delta === 1) return "Tomorrow";
  if (delta === -1) return "Yesterday";
  if (delta < 0) return `${Math.abs(delta)} days overdue`;
  return `in ${delta} days`;
}

export function isoNow() {
  return new Date().toISOString();
}

/** Last `count` date keys, oldest first, ending today. */
export function recentDayKeys(count, today = todayKey()) {
  const keys = [];
  for (let i = count - 1; i >= 0; i -= 1) keys.push(addDays(today, -i));
  return keys;
}

/** Short label such as "9 Nov" for chart axes. */
export function shortDayLabel(key) {
  const date = dateFromKey(key);
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(date);
}

/** "just now", "12 min ago", "3 days ago" from an ISO timestamp. */
export function timeAgo(iso, now = Date.now()) {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";
  const seconds = Math.max(0, Math.round((now - then) / 1000));
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} mo ago`;
  return `${Math.round(months / 12)} yr ago`;
}
