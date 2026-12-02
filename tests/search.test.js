import test from "node:test";
import assert from "node:assert/strict";
import {
  buildFacets,
  normalizeQuery,
  prepareRecords,
  searchRecords,
} from "../assets/js/core/search.js";

const RAW = [
  {
    id: "w-a-0001",
    word: "abate",
    pronunciation: "/əˈbeɪt/",
    englishMeaning: "To become less intense or widespread.",
    bengaliMeaning: "কমে যাওয়া",
    synonyms: ["diminish", "subside"],
    antonyms: ["intensify"],
    difficulty: "Intermediate",
    greRelevance: "High",
    category: "Change & Movement",
    letter: "A",
  },
  {
    id: "w-a-0002",
    word: "aberration",
    pronunciation: "/ˌæbəˈreɪʃn/",
    englishMeaning: "A departure from what is normal or expected.",
    bengaliMeaning: "স্বাভাবিকতার বিচ্যুতি",
    synonyms: ["anomaly", "deviation"],
    antonyms: ["norm"],
    difficulty: "Advanced",
    greRelevance: "High",
    category: "Mind & Thought",
    letter: "A",
  },
  {
    id: "w-c-0001",
    word: "candour",
    pronunciation: "/ˈkændə/",
    englishMeaning: "The quality of being open and honest.",
    bengaliMeaning: "সরলতা",
    synonyms: ["frankness", "honesty"],
    antonyms: ["deceit"],
    difficulty: "Intermediate",
    greRelevance: "Medium",
    category: "Communication",
    letter: "C",
  },
  {
    id: "w-p-0001",
    word: "placate",
    pronunciation: "/pləˈkeɪt/",
    englishMeaning: "To make someone less angry.",
    bengaliMeaning: "শান্ত করা",
    synonyms: ["appease", "pacify"],
    antonyms: ["provoke"],
    difficulty: "Beginner",
    greRelevance: "Low",
    category: "Conflict & Power",
    letter: "P",
  },
];

const records = prepareRecords(RAW);
const state = {
  "w-a-0001": { learned: true, bookmarked: true, srs: { status: "review", lapses: 0 } },
  "w-a-0002": { learned: false, bookmarked: false, srs: { status: "new", lapses: 0 } },
  "w-c-0001": { learned: false, bookmarked: true, srs: { status: "new", lapses: 0 } },
  "w-p-0001": { learned: true, bookmarked: false, srs: { status: "mastered", lapses: 2, lastRating: "again" } },
};
const getWordState = (id) => state[id] || { learned: false, bookmarked: false, srs: { status: "new", lapses: 0 } };

test("search matches a word prefix first", () => {
  const result = searchRecords(records, { q: "ab" });
  assert.equal(result.total, 2);
  assert.equal(result.items[0].word, "abate");
});

test("search matches Bengali script", () => {
  const result = searchRecords(records, { q: "শান্ত" });
  assert.equal(result.total, 1);
  assert.equal(result.items[0].word, "placate");
});

test("search matches synonyms and antonyms", () => {
  assert.equal(searchRecords(records, { q: "frankness" }).items[0].word, "candour");
  assert.equal(searchRecords(records, { q: "provoke" }).items[0].word, "placate");
});

test("filters combine difficulty, relevance and letter", () => {
  const result = searchRecords(records, {
    difficulty: "Advanced",
    gre: "High",
    letter: "A",
  });
  assert.equal(result.total, 1);
  assert.equal(result.items[0].word, "aberration");
});

test("status filters use local learning state", () => {
  const learned = searchRecords(records, { status: "learned", getWordState });
  assert.deepEqual(learned.items.map((item) => item.word).sort(), ["abate", "placate"]);

  const bookmarked = searchRecords(records, { status: "bookmarked", getWordState });
  assert.deepEqual(bookmarked.items.map((item) => item.word).sort(), ["abate", "candour"]);

  const difficult = searchRecords(records, { status: "difficult", getWordState });
  assert.deepEqual(difficult.items.map((item) => item.word), ["placate"]);
});

test("pagination is stable and reports the full total", () => {
  const first = searchRecords(records, { limit: 2, offset: 0, sort: "az" });
  const second = searchRecords(records, { limit: 2, offset: 2, sort: "az" });
  assert.equal(first.total, 4);
  assert.equal(first.items.length, 2);
  assert.equal(second.items.length, 2);
  assert.notEqual(first.items[0].id, second.items[0].id);
});

test("facets count every group", () => {
  const facets = buildFacets(records, getWordState);
  assert.equal(facets.difficulty.All, 4);
  assert.equal(facets.difficulty.Advanced, 1);
  assert.equal(facets.letter.C, 1);
  assert.equal(facets.status.learned, 2);
  assert.equal(facets.status.bookmarked, 2);
  assert.equal(facets.status.mastered, 1);
  assert.equal(facets.status.difficult, 1);
});

test("normalizeQuery trims and collapses whitespace", () => {
  assert.equal(normalizeQuery("  Abate   now "), "abate now");
});
