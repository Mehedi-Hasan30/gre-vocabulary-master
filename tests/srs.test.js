import test from "node:test";
import assert from "node:assert/strict";
import {
  INTERVALS,
  RATINGS,
  isDifficult,
  isDue,
  newSrs,
  normalizeSrs,
  previewSchedule,
  schedule,
} from "../assets/js/core/srs.js";

const TODAY = "2026-11-29";

test("a new word starts at the one-day step", () => {
  const next = schedule(newSrs(), "good", TODAY);
  assert.equal(next.interval, 1);
  assert.equal(next.due, "2026-11-30");
  assert.equal(next.status, "learning");
  assert.equal(next.reps, 1);
});

test("easy skips to the three-day step on a first review", () => {
  const next = schedule(newSrs(), "easy", TODAY);
  assert.equal(next.interval, 3);
  assert.equal(next.due, "2026-12-02");
});

test("good walks forward through every interval", () => {
  let srs = newSrs();
  const seen = [];
  for (let i = 0; i < 7; i += 1) {
    srs = schedule(srs, "good", TODAY);
    seen.push(srs.interval);
  }
  assert.deepEqual(seen, [1, 3, 7, 14, 30, 60, 60]);
  assert.equal(srs.status, "mastered");
});

test("easy moves two steps forward and caps at 60 days", () => {
  let srs = schedule(newSrs(), "easy", TODAY); // step 1, 3 days
  srs = schedule(srs, "easy", TODAY); // step 3, 14 days
  assert.equal(srs.interval, 14);
  srs = schedule(srs, "easy", TODAY);
  assert.equal(srs.interval, 60);
  srs = schedule(srs, "easy", TODAY);
  assert.equal(srs.interval, 60);
  assert.equal(srs.status, "mastered");
});

test("again moves back a step and records a lapse", () => {
  let srs = schedule(newSrs(), "good", TODAY);
  srs = schedule(srs, "good", TODAY); // 3 days
  srs = schedule(srs, "good", TODAY); // 7 days
  assert.equal(srs.step, 2);
  const lapsed = schedule(srs, "again", TODAY);
  assert.equal(lapsed.step, 1);
  assert.equal(lapsed.interval, 3);
  assert.equal(lapsed.lapses, 1);
  assert.equal(lapsed.status, "learning");
});

test("difficult repeats the current interval", () => {
  let srs = schedule(newSrs(), "good", TODAY);
  srs = schedule(srs, "good", TODAY);
  srs = schedule(srs, "good", TODAY);
  const repeated = schedule(srs, "difficult", TODAY);
  assert.equal(repeated.interval, srs.interval);
  assert.equal(repeated.step, srs.step);
});

test("previewSchedule returns all four ratings without mutating", () => {
  const srs = schedule(newSrs(), "good", TODAY);
  const before = JSON.stringify(srs);
  const preview = previewSchedule(srs, TODAY);
  assert.deepEqual(Object.keys(preview), RATINGS);
  for (const rating of RATINGS) {
    assert.ok(INTERVALS.includes(preview[rating].interval));
  }
  assert.equal(JSON.stringify(srs), before);
});

test("isDue compares date keys, not timestamps", () => {
  const srs = schedule(newSrs(), "good", TODAY);
  assert.equal(isDue(srs, TODAY), false);
  assert.equal(isDue(srs, "2026-11-30"), true);
  assert.equal(isDue(srs, "2026-12-05"), true);
});

test("normalizeSrs repairs malformed input", () => {
  const fixed = normalizeSrs({ step: 99, status: "nonsense", interval: -4, reps: "x" });
  assert.equal(fixed.step, INTERVALS.length - 1);
  assert.equal(fixed.status, "new");
  assert.equal(fixed.interval, 0);
  assert.equal(fixed.reps, 0);
});

test("difficult is true after repeated lapses or an again rating", () => {
  assert.equal(isDifficult({ lapses: 2 }), true);
  assert.equal(isDifficult({ lapses: 0, lastRating: "again" }), true);
  assert.equal(isDifficult({ lapses: 0, lastRating: "good" }), false);
});

test("an unknown rating throws", () => {
  assert.throws(() => schedule(newSrs(), "perfect", TODAY), /Unknown rating/);
});
