import test from "node:test";
import assert from "node:assert/strict";
import {
  buildExport,
  createEmptyState,
  normalizeState,
  parseProgressFile,
  serializeProgress,
  validateImport,
} from "../assets/js/core/storage.js";

function sampleState() {
  const state = createEmptyState();
  state.words["w-a-0001"] = {
    learned: true,
    learnedAt: "2026-11-29T10:00:00.000Z",
    bookmarked: true,
    bookmarkedAt: "2026-11-29T10:00:00.000Z",
    viewedAt: "2026-11-29T09:00:00.000Z",
    viewCount: 3,
    srs: {
      status: "learning",
      step: 1,
      interval: 3,
      due: "2026-12-02",
      reps: 2,
      lapses: 0,
      lastRating: "good",
      lastReviewed: "2026-11-29",
    },
  };
  state.activity["2026-11-29"] = { learned: 1, reviewed: 2, quiz: 10 };
  state.quizHistory.push({
    id: "quiz-1",
    date: "2026-11-29T10:00:00.000Z",
    mode: "mixed",
    total: 10,
    correct: 8,
    durationMs: 60000,
    wrongIds: ["w-a-0001"],
  });
  return state;
}

test("normalizeState replaces junk with a safe empty state", () => {
  const state = normalizeState(null);
  assert.equal(state.settings.dailyTarget, 15);
  assert.deepEqual(state.words, {});
  assert.equal(normalizeState([]).schemaVersion, 1);
});

test("normalizeState keeps valid records and drops malformed ones", () => {
  const state = normalizeState({
    words: {
      "w-a-0001": { learned: true, srs: { status: "review", step: 2 } },
      "not-an-id": { learned: true },
      "w-b-0001": "nonsense",
    },
    activity: { "2026-11-29": { learned: 2 }, "bad-date": { learned: 1 } },
    settings: { dailyTarget: 99, theme: "neon" },
  });
  assert.deepEqual(Object.keys(state.words), ["w-a-0001"]);
  assert.equal(state.words["w-a-0001"].srs.status, "review");
  assert.deepEqual(Object.keys(state.activity), ["2026-11-29"]);
  assert.equal(state.settings.dailyTarget, 15);
  assert.equal(state.settings.theme, "system");
});

test("export has a stable wrapper and summary", () => {
  const payload = buildExport(sampleState());
  assert.equal(payload.app, "GRE Vocabulary Master");
  assert.equal(payload.schemaVersion, 1);
  assert.equal(payload.summary.learned, 1);
  assert.equal(payload.summary.bookmarked, 1);
  assert.equal(payload.summary.quizzes, 1);
  assert.ok(payload.data.words["w-a-0001"]);
});

test("a valid export can be imported back", () => {
  const text = serializeProgress(sampleState());
  const parsed = parseProgressFile(text);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.state.words["w-a-0001"].learned, true);
  assert.equal(parsed.state.quizHistory.length, 1);
});

test("invalid imports are rejected with a readable reason", () => {
  assert.equal(parseProgressFile("").ok, false);
  assert.equal(parseProgressFile("not json").ok, false);
  assert.equal(parseProgressFile("[]").ok, false);

  const noWords = validateImport({ app: "GRE Vocabulary Master", data: {} });
  assert.equal(noWords.ok, false);
  assert.match(noWords.errors[0], /words object/);

  const badRating = validateImport({
    data: {
      words: { "w-a-0001": { srs: { lastRating: "perfect" } } },
    },
  });
  assert.equal(badRating.ok, false);
  assert.match(badRating.errors.join(" "), /invalid review rating/);
});

test("a newer schema version is refused", () => {
  const result = validateImport({
    schemaVersion: 99,
    data: { words: {} },
  });
  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /newer storage version/);
});

test("an export from another app is refused", () => {
  const result = validateImport({
    app: "Some Other App",
    data: { words: {} },
  });
  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /different application/);
});
