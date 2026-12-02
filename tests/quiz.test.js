import test from "node:test";
import assert from "node:assert/strict";
import {
  blankExample,
  generateQuiz,
  isConfusable,
  QUIZ_MODES,
} from "../assets/js/core/quiz.js";

const WORDS = [
  ["abate", "To become less intense.", "কমে যাওয়া", "The storm began to abate.", ["diminish", "subside"], ["intensify"]],
  ["bombastic", "Using long words to sound important.", "আড়ম্বরপূর্ণ", "His bombastic speech impressed nobody.", ["pompous", "grandiloquent"], ["plain"]],
  ["candid", "Honest and direct.", "সরল", "She gave a candid account of the failure.", ["frank", "blunt"], ["evasive"]],
  ["dearth", "A lack of something.", "অভাব", "There is a dearth of reliable data.", ["scarcity", "shortage"], ["abundance"]],
  ["ebullient", "Full of energy and enthusiasm.", "উদ্দীপনাপূর্ণ", "The ebullient crowd cheered for hours.", ["exuberant", "buoyant"], ["gloomy"]],
  ["fastidious", "Very careful about details.", "খুঁতখুঁতে", "He was fastidious about his handwriting.", ["meticulous", "finicky"], ["careless"]],
  ["garrulous", "Talking too much.", "বাচাল", "The garrulous guide never stopped talking.", ["talkative", "loquacious"], ["taciturn"]],
  ["hackneyed", "Overused and therefore dull.", "বহুল ব্যবহৃত", "The essay relied on hackneyed phrases.", ["trite", "banal"], ["original"]],
  ["impetuous", "Acting quickly without thought.", "উদ্বেগপ্রবণ", "His impetuous decision cost him dearly.", ["rash", "hasty"], ["cautious"]],
  ["jubilant", "Extremely happy.", "আনন্দিত", "The jubilant team lifted the trophy.", ["elated", "joyful"], ["despondent"]],
  ["laconic", "Using very few words.", "স্বল্পভাষী", "Her laconic reply ended the argument.", ["terse", "concise"], ["verbose"]],
  ["meticulous", "Showing great attention to detail.", "সূক্ষ্মদর্শী", "The meticulous editor checked every comma.", ["careful", "thorough"], ["sloppy"]],
  ["nefarious", "Wicked or criminal.", "দুষ্ট", "The nefarious scheme was uncovered.", ["villainous", "sinister"], ["virtuous"]],
  ["obstinate", "Stubbornly refusing to change.", "একগুঁয়ে", "He was obstinate despite the evidence.", ["stubborn", "unyielding"], ["flexible"]],
].map(([word, meaning, bengali, example, synonyms, antonyms], index) => ({
  id: `w-${word[0]}-${String(index + 1).padStart(4, "0")}`,
  word,
  pronunciation: "/test/",
  englishMeaning: meaning,
  bengaliMeaning: bengali,
  example,
  sentenceExplanation: "A simple explanation of the example sentence.",
  synonyms,
  antonyms,
  difficulty: index % 2 ? "Advanced" : "Intermediate",
  greRelevance: "High",
  category: "Communication",
  partOfSpeech: ["adjective"],
}));

test("every declared mode produces a complete quiz", () => {
  for (const mode of QUIZ_MODES) {
    const result = generateQuiz(WORDS, { mode: mode.id, count: 5, seed: 42 });
    assert.ok(result.questions.length >= 3, `${mode.id} produced too few questions`);
    for (const question of result.questions) {
      assert.equal(question.mode, mode.id === "mixed" ? question.mode : mode.id);
      assert.ok(question.options.length >= 3);
      assert.ok(question.correctIndex >= 0);
      assert.ok(question.correctIndex < question.options.length);
      assert.equal(new Set(question.options.map((o) => o.toLowerCase())).size, question.options.length);
      assert.ok(question.explanation.length > 10);
    }
  }
});

test("the same seed gives the same quiz", () => {
  const a = generateQuiz(WORDS, { mode: "word-meaning", count: 6, seed: 7 });
  const b = generateQuiz(WORDS, { mode: "word-meaning", count: 6, seed: 7 });
  assert.deepEqual(
    a.questions.map((q) => [q.wordId, q.options, q.correctIndex]),
    b.questions.map((q) => [q.wordId, q.options, q.correctIndex])
  );
});

test("word-meaning questions include the real meaning", () => {
  const result = generateQuiz(WORDS, { mode: "word-meaning", count: 5, seed: 3 });
  for (const question of result.questions) {
    const source = WORDS.find((word) => word.id === question.wordId);
    assert.equal(question.options[question.correctIndex], source.englishMeaning);
  }
});

test("synonym questions use a recorded synonym as the answer", () => {
  const result = generateQuiz(WORDS, { mode: "synonym", count: 5, seed: 11 });
  for (const question of result.questions) {
    const source = WORDS.find((word) => word.id === question.wordId);
    assert.ok(source.synonyms.includes(question.options[question.correctIndex]));
  }
});

test("blankExample replaces the headword and its regular inflections", () => {
  assert.equal(blankExample("The storm began to abate.", "abate"), "The storm began to _____.");
  assert.equal(blankExample("He abated the noise.", "abate"), "He _____ the noise.");
  assert.equal(blankExample("No match here.", "abate"), null);
});

test("confusable distractors are rejected", () => {
  const target = WORDS[0];
  const synonymEntry = { ...WORDS[1], word: "diminish", synonyms: [] };
  assert.equal(isConfusable(target, synonymEntry), true);
  assert.equal(isConfusable(target, target), true);
  assert.equal(isConfusable(target, WORDS[3]), false);
});

test("an impossible request returns fewer questions rather than bad ones", () => {
  const tiny = WORDS.slice(0, 2);
  const result = generateQuiz(tiny, { mode: "word-meaning", count: 10, seed: 1 });
  assert.ok(result.questions.length <= 2);
  assert.equal(result.requested, 10);
  assert.equal(result.skipped, 10 - result.questions.length);
});
