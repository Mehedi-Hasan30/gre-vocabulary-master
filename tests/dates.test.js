import test from "node:test";
import assert from "node:assert/strict";
import {
  addDays,
  diffDays,
  isValidDateKey,
  relativeDay,
  recentDayKeys,
  timeAgo,
} from "../assets/js/core/dates.js";

test("date keys round-trip and add days across month boundaries", () => {
  assert.equal(addDays("2026-11-29", 1), "2026-11-30");
  assert.equal(addDays("2026-11-30", 1), "2026-12-01");
  assert.equal(addDays("2026-01-01", -1), "2025-12-31");
  assert.equal(addDays("2024-02-28", 1), "2024-02-29");
});

test("diffDays is signed and ignores daylight-saving shifts", () => {
  assert.equal(diffDays("2026-11-29", "2026-12-02"), 3);
  assert.equal(diffDays("2026-12-02", "2026-11-29"), -3);
  assert.equal(diffDays("2026-03-28", "2026-03-30"), 2);
});

test("invalid date keys are rejected", () => {
  assert.equal(isValidDateKey("2026-11-29"), true);
  assert.equal(isValidDateKey("2026-02-30"), false);
  assert.equal(isValidDateKey("29-11-2026"), false);
  assert.equal(isValidDateKey(""), false);
});

test("relativeDay uses human labels", () => {
  assert.equal(relativeDay("2026-11-29", "2026-11-29"), "Today");
  assert.equal(relativeDay("2026-11-30", "2026-11-29"), "Tomorrow");
  assert.equal(relativeDay("2026-11-28", "2026-11-29"), "Yesterday");
  assert.equal(relativeDay("2026-11-25", "2026-11-29"), "4 days overdue");
  assert.equal(relativeDay("2026-12-04", "2026-11-29"), "in 5 days");
});

test("recentDayKeys returns oldest-first keys ending today", () => {
  const keys = recentDayKeys(3, "2026-11-29");
  assert.deepEqual(keys, ["2026-11-27", "2026-11-28", "2026-11-29"]);
});

test("timeAgo handles recent and older timestamps", () => {
  const now = Date.parse("2026-11-29T12:00:00Z");
  assert.equal(timeAgo("2026-11-29T11:59:50Z", now), "just now");
  assert.equal(timeAgo("2026-11-29T11:30:00Z", now), "30 min ago");
  assert.equal(timeAgo("2026-11-28T12:00:00Z", now), "yesterday");
});
