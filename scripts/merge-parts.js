/**
 * Merge part files into one file per letter.
 *
 * Part files let several authors work in parallel without touching the same
 * file. This script is idempotent: it de-duplicates by headword, keeps existing
 * stable ids, and only assigns a new id when one is missing or conflicting.
 *
 * Usage:
 *   node scripts/merge-parts.js            # merge everything
 *   node scripts/merge-parts.js --dry-run  # report without writing
 */

import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VOCAB = path.join(ROOT, "data", "vocabulary");
const PARTS = path.join(VOCAB, "parts");
const DRY = process.argv.includes("--dry-run");

const LETTER_ORDER = "abcdefghijklmnopqrstuvwxyz".split("");

function letterOf(entry) {
  const idMatch = /^w-([a-z])-/.exec(String(entry.id || ""));
  if (idMatch) return idMatch[1];
  const first = String(entry.word || "").charAt(0).toLowerCase();
  return /[a-z]/.test(first) ? first : null;
}

/** Part files are the authoring source; letter files are build output. */
function fromPart(file) {
  return path.dirname(file) === PARTS;
}

/**
 * Parts win for content, but a part entry has no verification evidence. Carry
 * the evidence (and its status) over from the built letter file so re-merging
 * never silently discards the dictionary cross-check.
 */
function withEvidence(entry, other) {
  const hasSources = Array.isArray(entry.sources) && entry.sources.length > 0;
  const otherHasSources = Array.isArray(other.sources) && other.sources.length > 0;
  if (hasSources || !otherHasSources) return entry;
  return {
    ...entry,
    verificationStatus: other.verificationStatus || entry.verificationStatus,
    sources: other.sources,
  };
}

function completeness(entry) {
  let score = 0;
  if (entry.pronunciation) score += 2;
  if (entry.bengaliMeaning) score += 2;
  if (entry.detailedExplanation) score += 2;
  if (entry.example) score += 1;
  if (Array.isArray(entry.sources) && entry.sources.length) score += 2;
  if (entry.verificationStatus === "Verified") score += 3;
  else if (entry.verificationStatus === "Partially Verified") score += 1;
  return score;
}

async function readJSON(file) {
  const text = await readFile(file, "utf8");
  const clean = text.replace(/^\uFEFF/, "");
  return JSON.parse(clean);
}

async function main() {
  const entries = [];
  const files = [];

  for (const name of await readdir(VOCAB)) {
    if (!/^[A-Z]\.json$/.test(name)) continue;
    files.push(path.join(VOCAB, name));
  }
  for (const name of await readdir(PARTS)) {
    if (!name.endsWith(".json")) continue;
    files.push(path.join(PARTS, name));
  }

  for (const file of files) {
    let list;
    try {
      list = await readJSON(file);
    } catch (error) {
      console.error(`✗ ${path.relative(ROOT, file)} is not valid JSON: ${error.message}`);
      process.exitCode = 1;
      continue;
    }
    if (!Array.isArray(list)) {
      console.error(`✗ ${path.relative(ROOT, file)} does not contain an array`);
      process.exitCode = 1;
      continue;
    }
    for (const entry of list) entries.push({ entry, file });
  }

  const byWord = new Map();
  const kept = [];
  const duplicates = [];

  for (const item of entries) {
    const word = String(item.entry?.word || "").toLowerCase();
    if (!word) continue;
    const existing = byWord.get(word);
    if (!existing) {
      byWord.set(word, item);
      kept.push(item);
      continue;
    }
    duplicates.push(word);

    const sameKind = fromPart(item.file) === fromPart(existing.file);
    const preferIncoming = fromPart(item.file)
      ? !fromPart(existing.file) ||
        (sameKind && completeness(item.entry) > completeness(existing.entry))
      : false;

    const winner = preferIncoming ? item : existing;
    const loser = preferIncoming ? existing : item;
    const record = {
      entry: withEvidence(winner.entry, loser.entry),
      file: winner.file,
    };

    byWord.set(word, record);
    kept[kept.indexOf(existing)] = record;
  }

  const byLetter = new Map();
  for (const item of kept) {
    const letter = letterOf(item.entry);
    if (!letter) {
      console.warn(`! Skipping ${item.entry.word || "(no word)"} — cannot determine a letter`);
      continue;
    }
    if (!byLetter.has(letter)) byLetter.set(letter, []);
    byLetter.get(letter).push(item.entry);
  }

  const summary = [];
  for (const letter of LETTER_ORDER) {
    const list = byLetter.get(letter);
    if (!list || !list.length) continue;

    list.sort((a, b) => String(a.word).localeCompare(String(b.word)));

    const usedIds = new Set();
    let max = 0;
    for (const entry of list) {
      const match = new RegExp(`^w-${letter}-(\\d{4,5})$`).exec(
        String(entry.id || "")
      );
      if (match && !usedIds.has(entry.id)) {
        usedIds.add(entry.id);
        max = Math.max(max, Number(match[1]));
      }
    }

    for (const entry of list) {
      const valid = new RegExp(`^w-${letter}-\\d{4,5}$`).test(
        String(entry.id || "")
      );
      if (!valid || usedIds.has(entry.id) === false) {
        max += 1;
        entry.id = `w-${letter}-${String(max).padStart(4, "0")}`;
        usedIds.add(entry.id);
      }
    }

    // Defensive second pass: any duplicate id left behind gets a new number.
    const seen = new Set();
    for (const entry of list) {
      if (seen.has(entry.id)) {
        max += 1;
        entry.id = `w-${letter}-${String(max).padStart(4, "0")}`;
      }
      seen.add(entry.id);
    }

    summary.push({ letter: letter.toUpperCase(), count: list.length });

    if (!DRY) {
      await writeFile(
        path.join(VOCAB, `${letter.toUpperCase()}.json`),
        `${JSON.stringify(list, null, 2)}\n`,
        "utf8"
      );
    }
  }

  console.log(
    `${DRY ? "Would merge" : "Merged"} ${kept.length} unique entries across ${summary.length} letters.`
  );
  console.log(summary.map((row) => `${row.letter}:${row.count}`).join("  "));
  if (duplicates.length) {
    console.log(
      `\nResolved ${duplicates.length} duplicate headword(s); part files supply content, letter files keep verification evidence.`
    );
    console.log(`  ${duplicates.slice(0, 12).join(", ")}${
      duplicates.length > 12 ? `, … and ${duplicates.length - 12} more` : ""
    }`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
