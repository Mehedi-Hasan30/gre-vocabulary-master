import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDailyPlan,
  hashString,
  mulberry32,
  randomWordId,
  seededShuffle,
} from "../assets/js/core/planner.js";

const WORDS = Array.from({ length: 40 }, (_, index) => ({
  id: `w-a-${String(index + 1).padStart(4, "0")}`,
}));

function makeState(overrides = {}) {
  return (id) =>
    overrides[id] || {
      learned: false,
      srs: { status: "new", due: null },
    };
}

test("a daily plan respects the target and has no duplicates", () => {
  const plan = buildDailyPlan(WORDS, makeState(), 15, "2026-11-29");
  assert.equal(plan.length, 15);
  assert.equal(new Set(plan).size, 15);
});

test("the same date and target always produce the same plan", () => {
  const a = buildDailyPlan(WORDS, makeState(), 10, "2026-11-29");
  const b = buildDailyPlan(WORDS, makeState(), 10, "2026-11-29");
  assert.deepEqual(a, b);
});

test("a different date reshuffles the plan", () => {
  const a = buildDailyPlan(WORDS, makeState(), 10, "2026-11-29");
  const b = buildDailyPlan(WORDS, makeState(), 10, "2026-11-30");
  assert.notDeepEqual(a, b);
});

test("new words come before due reviews and older words", () => {
  const state = makeState({
    "w-a-0001": {
      learned: true,
      srs: { status: "review", due: "2026-11-25" },
    },
    "w-a-0002": {
      learned: true,
      srs: { status: "review", due: "2026-12-10" },
    },
  });
  const plan = buildDailyPlan(WORDS, state, 5, "2026-11-29");
  // The five slots should be unseen words because there are 38 available.
  for (const id of plan) {
    assert.ok(!["w-a-0001", "w-a-0002"].includes(id));
  }
});

test("when unseen words run out, due reviews fill the plan", () => {
  const overrides = {};
  for (const word of WORDS.slice(0, 36)) {
    overrides[word.id] = {
      learned: true,
      srs: { status: "review", due: "2026-12-10" },
    };
  }
  for (const word of WORDS.slice(36)) {
    overrides[word.id] = {
      learned: true,
      srs: { status: "review", due: "2026-11-20" },
    };
  }
  const plan = buildDailyPlan(WORDS, makeState(overrides), 4, "2026-11-29");
  assert.deepEqual(plan.sort(), WORDS.slice(36).map((word) => word.id).sort());
});

test("a target larger than the database returns every word once", () => {
  const plan = buildDailyPlan(WORDS, makeState(), 30, "2026-11-29");
  assert.equal(plan.length, 30);
  const all = buildDailyPlan(WORDS, makeState(), 100, "2026-11-29");
  assert.equal(all.length, WORDS.length);
  assert.equal(new Set(all).size, WORDS.length);
});

test("seeded helpers are deterministic", () => {
  assert.equal(hashString("abc"), hashString("abc"));
  assert.notEqual(hashString("abc"), hashString("abd"));
  const a = seededShuffle([1, 2, 3, 4, 5], "seed");
  const b = seededShuffle([1, 2, 3, 4, 5], "seed");
  assert.deepEqual(a, b);
  assert.deepEqual([...a].sort(), [1, 2, 3, 4, 5]);
  assert.equal(typeof mulberry32(1)(), "number");
});

test("randomWordId can exclude the current word", () => {
  for (let i = 0; i < 20; i += 1) {
    const id = randomWordId(WORDS, i, "w-a-0001");
    assert.notEqual(id, "w-a-0001");
    assert.ok(id);
  }
  assert.equal(randomWordId([], 1), null);
});
