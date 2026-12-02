/**
 * Read-only audit export.
 *
 * Prints a review-friendly view of vocabulary entries so a batch can be read
 * without opening the full JSON files.
 *
 * Usage:
 *   node scripts/audit-export.js --status="Partially Verified" --limit=25
 *   node scripts/audit-export.js --letter=C --offset=25 --limit=25
 *   node scripts/audit-export.js --word=abate
 */

import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data", "vocabulary");

function arg(name, fallback = "") {
  const hit = process.argv.find((value) => value.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
}

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
let entries = [];
for (const letter of letters) {
  const file = path.join(DATA, `${letter}.json`);
  try {
    entries = entries.concat(JSON.parse(readFileSync(file, "utf8")));
  } catch {
    // A missing letter file is a validation problem, not an audit problem.
  }
}

const status = arg("status");
const letter = arg("letter").toUpperCase();
const word = arg("word").toLowerCase();
const offset = Number(arg("offset", "0")) || 0;
const limit = Number(arg("limit", "25")) || 25;

let selected = entries;
if (status) selected = selected.filter((entry) => entry.verificationStatus === status);
if (letter) selected = selected.filter((entry) => entry.word[0].toUpperCase() === letter);
if (word) selected = selected.filter((entry) => entry.word === word);
selected.sort((a, b) => a.id.localeCompare(b.id));

const batch = selected.slice(offset, offset + limit);
console.log(`# Audit export — ${batch.length} of ${selected.length} matching entries`);
console.log(`# filters: status=${status || "*"} letter=${letter || "*"} word=${word || "*"} offset=${offset} limit=${limit}`);

for (const entry of batch) {
  console.log("");
  console.log(`## ${entry.id} · ${entry.word}`);
  console.log(`pos: ${entry.partOfSpeech.join(", ")} | ipa: ${entry.pronunciation || "(empty)"}`);
  console.log(`difficulty: ${entry.difficulty} | gre: ${entry.greRelevance} | category: ${entry.category}`);
  console.log(`status: ${entry.verificationStatus} | sources: ${entry.sources.length}`);
  console.log(`EN: ${entry.englishMeaning}`);
  console.log(`BN: ${entry.bengaliMeaning}`);
  console.log(`EXPL: ${entry.detailedExplanation}`);
  console.log(`EX: ${entry.example}`);
  console.log(`SEX: ${entry.sentenceExplanation}`);
  console.log(`SYN: ${entry.synonyms.join(", ") || "(none)"}`);
  console.log(`ANT: ${entry.antonyms.join(", ") || "(none)"}`);
  console.log(`CTX: ${entry.usageContext}`);
  if (entry.sources.length) {
    for (const source of entry.sources) console.log(`SRC: ${source.url || source}`);
  }
}

console.log("");
console.log(`# end of batch (${batch.length} entries)`);
