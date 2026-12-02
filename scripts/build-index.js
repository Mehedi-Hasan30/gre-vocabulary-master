/**
 * Build the compact search index.
 *
 * Pages load this single file for lists, search and quizzes. Full entries stay
 * in data/vocabulary/<LETTER>.json and are fetched only when a word is opened.
 *
 * Usage:
 *   node scripts/build-index.js
 */

import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VOCAB = path.join(ROOT, "data", "vocabulary");
const OUT = path.join(ROOT, "data", "metadata", "index.json");

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

async function readJSON(file) {
  return JSON.parse((await readFile(file, "utf8")).replace(/^\uFEFF/, ""));
}

function compact(entry) {
  return {
    id: entry.id,
    w: entry.word,
    p: entry.pronunciation || "",
    m: entry.englishMeaning,
    b: entry.bengaliMeaning,
    s: entry.synonyms || [],
    a: entry.antonyms || [],
    d: entry.difficulty,
    g: entry.greRelevance,
    c: entry.category,
    l: String(entry.word).charAt(0).toUpperCase(),
    pos: entry.partOfSpeech || [],
    ex: entry.example || "",
    sx: entry.sentenceExplanation || "",
  };
}

async function main() {
  const all = [];
  const letters = {};
  const missing = [];
  const seen = new Set();

  for (const letter of LETTERS) {
    const file = path.join(VOCAB, `${letter}.json`);
    let list;
    try {
      list = await readJSON(file);
    } catch {
      missing.push(letter);
      continue;
    }
    if (!Array.isArray(list)) {
      console.warn(`! ${letter}.json is not an array — skipped`);
      continue;
    }
    const clean = [];
    for (const entry of list) {
      if (!entry?.id || !entry?.word) continue;
      const key = String(entry.word).toLowerCase();
      if (seen.has(key)) {
        console.warn(`! duplicate headword skipped: ${entry.word}`);
        continue;
      }
      seen.add(key);
      clean.push(entry);
    }
    clean.sort((a, b) => String(a.word).localeCompare(String(b.word)));
    all.push(...clean);
    letters[letter] = clean.length;
  }

  all.sort((a, b) => String(a.word).localeCompare(String(b.word)));

  const stats = {
    byDifficulty: { Beginner: 0, Intermediate: 0, Advanced: 0 },
    byRelevance: { High: 0, Medium: 0, Low: 0 },
    byVerification: { Verified: 0, "Partially Verified": 0, "Needs Review": 0 },
    byCategory: {},
    withIpa: 0,
    withBengali: 0,
    withExample: 0,
    withSources: 0,
  };

  for (const entry of all) {
    if (entry.difficulty in stats.byDifficulty) stats.byDifficulty[entry.difficulty] += 1;
    if (entry.greRelevance in stats.byRelevance) stats.byRelevance[entry.greRelevance] += 1;
    if (entry.verificationStatus in stats.byVerification) {
      stats.byVerification[entry.verificationStatus] += 1;
    }
    if (entry.category) {
      stats.byCategory[entry.category] = (stats.byCategory[entry.category] || 0) + 1;
    }
    if (entry.pronunciation) stats.withIpa += 1;
    if (entry.bengaliMeaning) stats.withBengali += 1;
    if (entry.example) stats.withExample += 1;
    if (Array.isArray(entry.sources) && entry.sources.length) stats.withSources += 1;
  }

  const payload = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    total: all.length,
    letters,
    stats,
    words: all.map(compact),
  };

  await writeFile(OUT, `${JSON.stringify(payload)}\n`, "utf8");

  console.log(`Built index with ${all.length} words.`);
  console.log(
    `Letters present: ${LETTERS.filter((letter) => letters[letter]).join(" ")}`
  );
  if (missing.length) {
    console.log(`No file yet for: ${missing.join(" ")}`);
  }
  console.log(`Index size: ${(JSON.stringify(payload).length / 1024).toFixed(1)} KB`);
  console.log(`Written to ${path.relative(ROOT, OUT)}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
