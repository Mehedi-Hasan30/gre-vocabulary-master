/**
 * Validate the vocabulary database.
 *
 * This is intentionally strict about structure and honest about content:
 * it can prove that every field is present and well-formed, but it cannot
 * prove that a definition or a Bengali translation is correct. The report
 * therefore separates "errors" (fix before shipping) from "warnings" (worth a
 * human look).
 *
 * Usage:
 *   node scripts/validate-vocabulary.js
 *   node scripts/validate-vocabulary.js --include-parts
 */

import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VOCAB = path.join(ROOT, "data", "vocabulary");
const REPORT = path.join(ROOT, "data", "metadata", "validation-report.json");
const INCLUDE_PARTS = process.argv.includes("--include-parts");

const POS = [
  "noun",
  "verb",
  "adjective",
  "adverb",
  "pronoun",
  "preposition",
  "conjunction",
  "interjection",
];
const DIFFICULTY = ["Beginner", "Intermediate", "Advanced"];
const RELEVANCE = ["High", "Medium", "Low"];
const CATEGORIES = [
  "Argument & Logic",
  "Attitude & Emotion",
  "Behavior & Character",
  "Change & Movement",
  "Communication",
  "Conflict & Power",
  "Criticism & Judgment",
  "Economy & Work",
  "Knowledge & Learning",
  "Language & Rhetoric",
  "Law & Justice",
  "Literature & Arts",
  "Mind & Thought",
  "Morality & Ethics",
  "Nature & Science",
  "Quantity & Degree",
  "Society & Politics",
  "Time & Order",
  "Appearance & Quality",
  "Health & Body",
];
const STATUSES = ["Verified", "Partially Verified", "Needs Review"];
const FIELDS = [
  "id",
  "word",
  "pronunciation",
  "partOfSpeech",
  "englishMeaning",
  "bengaliMeaning",
  "detailedExplanation",
  "example",
  "sentenceExplanation",
  "synonyms",
  "antonyms",
  "difficulty",
  "usageContext",
  "greRelevance",
  "category",
  "verificationStatus",
  "sources",
];

const BENGALI = /[\u0980-\u09FF]/;

function lengthBetween(value, min, max) {
  const length = String(value || "").length;
  return length >= min && length <= max;
}

function checkEntry(entry, file, errors, warnings) {
  const where = `${path.basename(file)}:${entry?.id || entry?.word || "?"}`;
  const fail = (message) => errors.push(`${where}: ${message}`);
  const warn = (message) => warnings.push(`${where}: ${message}`);

  if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
    fail("entry is not an object");
    return;
  }

  const keys = Object.keys(entry);
  for (const field of FIELDS) {
    if (!keys.includes(field)) fail(`missing field "${field}"`);
  }
  for (const key of keys) {
    if (!FIELDS.includes(key)) fail(`unexpected field "${key}"`);
  }

  if (!/^w-[a-z]-\d{4,5}$/.test(String(entry.id || ""))) {
    fail(`id "${entry.id}" does not match w-<letter>-<digits>`);
  }
  if (!/^[a-z][a-z'’-]*$/.test(String(entry.word || ""))) {
    fail(`headword "${entry.word}" must be lower-case, one word`);
  }
  if (entry.id && entry.word && entry.id[2] !== entry.word[0]) {
    fail(`id letter "${entry.id[2]}" does not match headword "${entry.word}"`);
  }

  if (typeof entry.pronunciation !== "string") {
    fail("pronunciation must be a string");
  } else if (entry.pronunciation && !/^\/.+\/$/.test(entry.pronunciation)) {
    fail(`pronunciation "${entry.pronunciation}" should be wrapped in /slashes/`);
  } else if (!entry.pronunciation) {
    warn("no IPA transcription recorded");
  }

  if (!Array.isArray(entry.partOfSpeech) || !entry.partOfSpeech.length) {
    fail("partOfSpeech must be a non-empty array");
  } else {
    for (const pos of entry.partOfSpeech) {
      if (!POS.includes(pos)) fail(`unknown part of speech "${pos}"`);
    }
  }

  if (!lengthBetween(entry.englishMeaning, 8, 180)) {
    fail("englishMeaning must be 8–180 characters");
  }
  if (!BENGALI.test(String(entry.bengaliMeaning || ""))) {
    fail("bengaliMeaning must contain Bengali script");
  }
  if (!lengthBetween(entry.detailedExplanation, 80, 420)) {
    fail("detailedExplanation must be 80–420 characters");
  }
  if (!lengthBetween(entry.example, 15, 240)) {
    fail("example must be 15–240 characters");
  } else if (entry.word && !String(entry.example).toLowerCase().includes(String(entry.word).toLowerCase().slice(0, Math.max(4, entry.word.length - 2)))) {
    warn("example does not appear to contain the headword");
  }
  if (!lengthBetween(entry.sentenceExplanation, 20, 240)) {
    fail("sentenceExplanation must be 20–240 characters");
  }

  if (!Array.isArray(entry.synonyms)) {
    fail("synonyms must be an array");
  } else {
    if (entry.synonyms.length > 6) fail("synonyms must contain at most 6 items");
    if (entry.synonyms.length < 3) warn("fewer than 3 synonyms");
    const seen = new Set();
    for (const synonym of entry.synonyms) {
      if (typeof synonym !== "string" || synonym.trim().length < 2) {
        fail("every synonym must be a word of at least 2 characters");
        continue;
      }
      const key = synonym.toLowerCase();
      if (seen.has(key)) fail(`duplicate synonym "${synonym}"`);
      seen.add(key);
      if (key === String(entry.word).toLowerCase()) {
        fail("a word cannot be its own synonym");
      }
    }
  }

  if (!Array.isArray(entry.antonyms)) {
    fail("antonyms must be an array");
  } else {
    if (entry.antonyms.length > 6) fail("antonyms must contain at most 6 items");
    const seen = new Set();
    for (const antonym of entry.antonyms) {
      if (typeof antonym !== "string" || antonym.trim().length < 2) {
        fail("every antonym must be a word of at least 2 characters");
        continue;
      }
      const key = antonym.toLowerCase();
      if (seen.has(key)) fail(`duplicate antonym "${antonym}"`);
      seen.add(key);
      if (key === String(entry.word).toLowerCase()) {
        fail("a word cannot be its own antonym");
      }
    }
  }

  if (!DIFFICULTY.includes(entry.difficulty)) {
    fail(`difficulty "${entry.difficulty}" is not allowed`);
  }
  if (!lengthBetween(entry.usageContext, 30, 220)) {
    fail("usageContext must be 30–220 characters");
  }
  if (!RELEVANCE.includes(entry.greRelevance)) {
    fail(`greRelevance "${entry.greRelevance}" is not allowed`);
  }
  if (!CATEGORIES.includes(entry.category)) {
    fail(`category "${entry.category}" is not allowed`);
  }
  if (!STATUSES.includes(entry.verificationStatus)) {
    fail(`verificationStatus "${entry.verificationStatus}" is not allowed`);
  }

  if (!Array.isArray(entry.sources)) {
    fail("sources must be an array");
  } else {
    if (entry.verificationStatus !== "Needs Review" && !entry.sources.length) {
      fail("a verified entry must record at least one source");
    }
    for (const source of entry.sources) {
      if (typeof source !== "string" || !source.trim()) {
        fail("sources must be non-empty strings");
        continue;
      }
      if (/^https?:\/\//i.test(source)) {
        try {
          new URL(source);
        } catch {
          fail(`invalid source URL "${source}"`);
        }
      }
    }
  }
}

async function readJSON(file) {
  return JSON.parse((await readFile(file, "utf8")).replace(/^\uFEFF/, ""));
}

async function main() {
  const files = [];
  for (const name of await readdir(VOCAB)) {
    if (/^[A-Z]\.json$/.test(name)) files.push(path.join(VOCAB, name));
  }
  if (INCLUDE_PARTS) {
    for (const name of await readdir(path.join(VOCAB, "parts"))) {
      if (name.endsWith(".json")) {
        files.push(path.join(VOCAB, "parts", name));
      }
    }
  }

  const errors = [];
  const warnings = [];
  const words = new Map();
  const ids = new Map();
  const byLetter = {};
  const byDifficulty = { Beginner: 0, Intermediate: 0, Advanced: 0 };
  const byRelevance = { High: 0, Medium: 0, Low: 0 };
  const byStatus = { Verified: 0, "Partially Verified": 0, "Needs Review": 0 };
  const byCategory = {};
  let entries = 0;

  for (const file of files.sort()) {
    let list;
    try {
      list = await readJSON(file);
    } catch (error) {
      errors.push(`${path.basename(file)}: invalid JSON — ${error.message}`);
      continue;
    }
    if (!Array.isArray(list)) {
      errors.push(`${path.basename(file)}: expected an array`);
      continue;
    }
    for (const entry of list) {
      entries += 1;
      checkEntry(entry, file, errors, warnings);
      if (!entry || typeof entry !== "object") continue;

      const word = String(entry.word || "").toLowerCase();
      if (word) {
        if (words.has(word)) {
          errors.push(
            `duplicate headword "${word}" in ${path.basename(
              words.get(word)
            )} and ${path.basename(file)}`
          );
        } else {
          words.set(word, file);
        }
        const letter = word[0].toUpperCase();
        byLetter[letter] = (byLetter[letter] || 0) + 1;
      }

      if (entry.id) {
        if (ids.has(entry.id)) {
          errors.push(
            `duplicate id "${entry.id}" in ${path.basename(
              ids.get(entry.id)
            )} and ${path.basename(file)}`
          );
        } else {
          ids.set(entry.id, file);
        }
      }

      if (DIFFICULTY.includes(entry.difficulty)) byDifficulty[entry.difficulty] += 1;
      if (RELEVANCE.includes(entry.greRelevance)) byRelevance[entry.greRelevance] += 1;
      if (STATUSES.includes(entry.verificationStatus)) byStatus[entry.verificationStatus] += 1;
      if (entry.category) byCategory[entry.category] = (byCategory[entry.category] || 0) + 1;
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    files: files.map((file) => path.relative(ROOT, file).replaceAll("\\", "/")),
    entries,
    uniqueWords: words.size,
    uniqueIds: ids.size,
    errors,
    warnings,
    summary: {
      byLetter,
      byDifficulty,
      byRelevance,
      byStatus,
      byCategory,
    },
  };

  await writeFile(REPORT, `${JSON.stringify(report, null, 2)}\n`, "utf8");

  console.log(`Checked ${entries} entries in ${files.length} file(s).`);
  console.log(`Unique headwords: ${words.size} · unique ids: ${ids.size}`);
  console.log(
    `Difficulty: ${byDifficulty.Beginner} beginner / ${byDifficulty.Intermediate} intermediate / ${byDifficulty.Advanced} advanced`
  );
  console.log(
    `Verification: ${byStatus.Verified} verified / ${byStatus["Partially Verified"]} partial / ${byStatus["Needs Review"]} needs review`
  );
  console.log(`Errors: ${errors.length} · warnings: ${warnings.length}`);

  if (errors.length) {
    console.log("\nErrors:");
    for (const error of errors.slice(0, 80)) console.log(`  ✗ ${error}`);
    if (errors.length > 80) console.log(`  … and ${errors.length - 80} more`);
  }
  if (warnings.length) {
    console.log("\nWarnings:");
    for (const warning of warnings.slice(0, 40)) console.log(`  ! ${warning}`);
    if (warnings.length > 40) console.log(`  … and ${warnings.length - 40} more`);
  }
  console.log(`\nReport written to ${path.relative(ROOT, REPORT)}`);

  if (errors.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
