/**
 * Quiz generation.
 *
 * Every question is built from the curated database, never from a live API.
 * Words with missing synonyms/antonyms are simply skipped for those modes, so
 * a question can never be generated from incomplete data.
 */

import { mulberry32, seededShuffle } from "./planner.js";

export const QUIZ_MODES = [
  {
    id: "word-meaning",
    label: "Word to Meaning",
    description: "See a word and choose the correct definition.",
    icon: "book",
    options: 4,
  },
  {
    id: "meaning-word",
    label: "Meaning to Word",
    description: "Read a definition and find the word that matches.",
    icon: "search",
    options: 4,
  },
  {
    id: "synonym",
    label: "Synonym Selection",
    description: "Choose the word closest in meaning to the prompt.",
    icon: "link",
    options: 4,
  },
  {
    id: "antonym",
    label: "Antonym Selection",
    description: "Choose the word most nearly opposite in meaning.",
    icon: "swap",
    options: 4,
  },
  {
    id: "fill-blank",
    label: "Fill in the Blank",
    description: "Complete a real example sentence with the right word.",
    icon: "edit",
    options: 4,
  },
  {
    id: "sentence-completion",
    label: "Sentence Completion",
    description: "A harder GRE-style blank with five answer choices.",
    icon: "check",
    options: 5,
  },
  {
    id: "mixed",
    label: "Mixed Vocabulary Quiz",
    description: "A balanced mix of every question type.",
    icon: "shuffle",
    options: 4,
  },
];

const MODE_IDS = QUIZ_MODES.map((mode) => mode.id);
const STOP_WORDS = new Set([
  "the", "a", "an", "to", "of", "in", "on", "for", "and", "or", "is", "are",
  "be", "being", "been", "that", "this", "with", "as", "by", "it", "its",
  "from", "at", "into", "not", "no", "very", "more", "most", "someone",
  "something", "person", "state", "quality", "act", "make", "makes", "made",
]);

function contentWords(text) {
  return new Set(
    String(text || "")
      .toLowerCase()
      .replace(/[^a-z\s-]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 3 && !STOP_WORDS.has(word))
  );
}

function overlapCount(a, b) {
  let count = 0;
  for (const word of a) if (b.has(word)) count += 1;
  return count;
}

/** Avoid using a distractor that could also be a correct answer. */
export function isConfusable(target, candidate) {
  if (!candidate || target.id === candidate.id) return true;
  const targetSyn = new Set(
    (target.synonyms || []).map((item) => item.toLowerCase())
  );
  const candidateSyn = new Set(
    (candidate.synonyms || []).map((item) => item.toLowerCase())
  );
  const targetWord = String(target.word).toLowerCase();
  const candidateWord = String(candidate.word).toLowerCase();

  if (targetSyn.has(candidateWord) || candidateSyn.has(targetWord)) return true;
  for (const synonym of targetSyn) {
    if (candidateSyn.has(synonym)) return true;
  }
  if ((target.antonyms || []).some((a) => a.toLowerCase() === candidateWord)) {
    return true;
  }
  if ((candidate.antonyms || []).some((a) => a.toLowerCase() === targetWord)) {
    return true;
  }
  if (target.englishMeaning === candidate.englishMeaning) return true;

  const a = contentWords(target.englishMeaning);
  const b = contentWords(candidate.englishMeaning);
  if (overlapCount(a, b) >= 2) return true;

  return false;
}

function pickDistractors(pool, target, count, seed, options = {}) {
  let candidates = pool.filter((word) => !isConfusable(target, word));

  if (options.sameCategory) {
    const same = candidates.filter((word) => word.category === target.category);
    if (same.length >= count) candidates = same;
  }
  if (options.samePos) {
    const same = candidates.filter((word) =>
      (word.partOfSpeech || []).some((pos) =>
        (target.partOfSpeech || []).includes(pos)
      )
    );
    if (same.length >= count) candidates = same;
  }
  if (options.advancedOnly) {
    const hard = candidates.filter(
      (word) => word.difficulty === "Advanced" || word.greRelevance === "High"
    );
    if (hard.length >= count) candidates = hard;
  }

  return seededShuffle(candidates, seed).slice(0, count);
}

function uniqueOptions(correct, distractors) {
  const seen = new Set([correct.toLowerCase()]);
  const result = [correct];
  for (const item of distractors) {
    const text = String(item || "").trim();
    if (!text || seen.has(text.toLowerCase())) continue;
    seen.add(text.toLowerCase());
    result.push(text);
  }
  return result;
}

function buildOptions(correct, distractors, seed) {
  const options = uniqueOptions(correct, distractors);
  const shuffled = seededShuffle(
    options.map((text) => ({
      text,
      correct: text.toLowerCase() === correct.toLowerCase(),
    })),
    seed
  );
  return {
    options: shuffled.map((item) => item.text),
    correctIndex: shuffled.findIndex((item) => item.correct),
  };
}

/** Replace the headword (or a regular inflection) with a blank. */
export function blankExample(example, word) {
  const escaped = String(word).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`\\b${escaped}(s|es|ed|d|ing|ly|ies|ied)?\\b`, "i");
  if (!pattern.test(String(example || ""))) return null;
  return String(example).replace(pattern, "_____");
}

function explanationFor(question, target) {
  const meaning = String(target.englishMeaning || "").replace(/\.$/, "");
  switch (question.mode) {
    case "word-meaning":
      return `${capitalize(target.word)} means ${lowercaseFirst(meaning)}. ${
        target.sentenceExplanation || ""
      }`.trim();
    case "meaning-word":
      return `"${target.englishMeaning}" is the meaning of "${target.word}". ${
        target.sentenceExplanation || ""
      }`.trim();
    case "synonym":
      return `"${question.answerText}" is closest in meaning to "${target.word}", which means ${lowercaseFirst(
        meaning
      )}.`;
    case "antonym":
      return `"${question.answerText}" is an opposite of "${target.word}", which means ${lowercaseFirst(
        meaning
      )}.`;
    case "fill-blank":
    case "sentence-completion":
      return `"${target.word}" fits because it means ${lowercaseFirst(meaning)}. ${
        target.sentenceExplanation || ""
      }`.trim();
    default:
      return `${target.word}: ${target.englishMeaning}`;
  }
}

function capitalize(text) {
  const value = String(text || "");
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function lowercaseFirst(text) {
  const value = String(text || "").trim();
  if (!value) return value;
  if (value.startsWith("To ")) return `to ${value.slice(3)}`;
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function eligibleModesFor(target, pool) {
  const modes = ["word-meaning", "meaning-word"];
  if ((target.synonyms || []).length > 0) modes.push("synonym");
  if ((target.antonyms || []).length > 0) modes.push("antonym");
  if (blankExample(target.example, target.word) && pool.length >= 5) {
    modes.push("fill-blank", "sentence-completion");
  }
  return modes;
}

function makeQuestion(target, pool, mode, seed) {
  const base = {
    mode,
    wordId: target.id,
    word: target.word,
    meaning: target.englishMeaning,
    bengali: target.bengaliMeaning,
  };

  if (mode === "word-meaning") {
    const distractors = pickDistractors(pool, target, 3, seed, {
      sameCategory: true,
      samePos: true,
    });
    if (distractors.length < 3) return null;
    const { options, correctIndex } = buildOptions(
      target.englishMeaning,
      distractors.map((word) => word.englishMeaning),
      seed
    );
    const question = {
      ...base,
      instruction: "Choose the meaning that matches this word.",
      promptKind: "word",
      prompt: target.word,
      options,
      correctIndex,
    };
    return { ...question, explanation: explanationFor(question, target) };
  }

  if (mode === "meaning-word") {
    const distractors = pickDistractors(pool, target, 3, seed, {
      sameCategory: true,
      samePos: true,
    });
    if (distractors.length < 3) return null;
    const { options, correctIndex } = buildOptions(
      target.word,
      distractors.map((word) => word.word),
      seed
    );
    const question = {
      ...base,
      instruction: "Which word has this meaning?",
      promptKind: "text",
      prompt: target.englishMeaning,
      options,
      correctIndex,
    };
    return { ...question, explanation: explanationFor(question, target) };
  }

  if (mode === "synonym") {
    const correct = seededShuffle(target.synonyms, seed)[0];
    const distractors = pickDistractors(pool, target, 3, seed, {
      samePos: true,
    });
    if (distractors.length < 3) return null;
    const { options, correctIndex } = buildOptions(
      correct,
      distractors.map((word) => word.word),
      seed
    );
    const question = {
      ...base,
      instruction: "Which word is closest in meaning to the word below?",
      promptKind: "word",
      prompt: target.word,
      options,
      correctIndex,
      answerText: correct,
    };
    return { ...question, explanation: explanationFor(question, target) };
  }

  if (mode === "antonym") {
    const correct = seededShuffle(target.antonyms, seed)[0];
    const distractors = pickDistractors(pool, target, 3, seed, {
      samePos: true,
    });
    if (distractors.length < 3) return null;
    const { options, correctIndex } = buildOptions(
      correct,
      distractors.map((word) => word.word),
      seed
    );
    const question = {
      ...base,
      instruction: "Which word is most nearly opposite in meaning?",
      promptKind: "word",
      prompt: target.word,
      options,
      correctIndex,
      answerText: correct,
    };
    return { ...question, explanation: explanationFor(question, target) };
  }

  if (mode === "fill-blank" || mode === "sentence-completion") {
    const sentence = blankExample(target.example, target.word);
    if (!sentence) return null;
    const optionCount = mode === "sentence-completion" ? 5 : 4;
    const distractors = pickDistractors(pool, target, optionCount - 1, seed, {
      samePos: true,
      advancedOnly: mode === "sentence-completion",
    });
    if (distractors.length < optionCount - 1) return null;
    const { options, correctIndex } = buildOptions(
      target.word,
      distractors.map((word) => word.word),
      seed
    );
    const question = {
      ...base,
      instruction: "Choose the word that best completes the sentence.",
      promptKind: "sentence",
      prompt: sentence,
      options,
      correctIndex,
    };
    return { ...question, explanation: explanationFor(question, target) };
  }

  return null;
}

/**
 * Generate a quiz. Pure function: same seed gives the same quiz.
 *
 * @param {Array} words - prepared vocabulary records
 * @param {object} options
 * @param {string} options.mode
 * @param {number} options.count
 * @param {number} options.seed
 * @returns {{questions: Array, requested: number, skipped: number}}
 */
export function generateQuiz(words, options = {}) {
  const mode = MODE_IDS.includes(options.mode) ? options.mode : "mixed";
  const count = Math.max(1, Math.min(Number(options.count) || 10, 30));
  const seed = Number(options.seed) || 1;
  const pool = Array.isArray(words) ? words : [];
  const random = mulberry32(seed);

  const shuffledPool = seededShuffle(
    pool.filter((word) => word.englishMeaning && word.word),
    seed
  );

  const questions = [];
  const used = new Set();

  for (const target of shuffledPool) {
    if (questions.length >= count) break;
    if (used.has(target.id)) continue;

    let chosenMode = mode;
    if (mode === "mixed") {
      const eligible = eligibleModesFor(target, pool);
      chosenMode = eligible[Math.floor(random() * eligible.length)];
    } else if (!eligibleModesFor(target, pool).includes(mode)) {
      continue;
    }

    const question = makeQuestion(
      target,
      pool,
      chosenMode,
      (seed + questions.length * 7919) >>> 0
    );
    if (!question) continue;
    if (question.correctIndex < 0) continue;
    if (question.options.length < 3) continue;

    used.add(target.id);
    questions.push({
      ...question,
      id: `q-${target.id}-${questions.length + 1}`,
    });
  }

  return {
    questions,
    requested: count,
    skipped: Math.max(0, count - questions.length),
    mode,
  };
}

export function quizModeLabel(mode) {
  return QUIZ_MODES.find((item) => item.id === mode)?.label || "Quiz";
}
