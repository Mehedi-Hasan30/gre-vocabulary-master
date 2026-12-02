/**
 * Mechanical content lint for the vocabulary database.
 *
 * Read-only. It reports structural and copy-paste problems that are cheap to
 * detect, so human/LLM review can focus on meaning and nuance.
 *
 * Usage:
 *   node scripts/audit-lint.js
 *   node scripts/audit-lint.js --verbose
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data", "vocabulary");
const VERBOSE = process.argv.includes("--verbose");
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

let entries = [];
for (const letter of letters) {
  const file = path.join(DATA, `${letter}.json`);
  try {
    entries = entries.concat(JSON.parse(readFileSync(file, "utf8")));
  } catch {
    console.log(`MISSING letter file: ${letter}.json`);
  }
}

const issues = [];
function add(kind, severity, entry, detail) {
  issues.push({ kind, severity, id: entry.id, word: entry.word, detail });
}

function groupBy(field) {
  const map = new Map();
  for (const entry of entries) {
    const key = field(entry);
    if (!key) continue;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(entry);
  }
  return map;
}

const bengaliLatin = /[A-Za-z]{2,}/;
const bengaliScript = /[\u0980-\u09FF]/;

for (const entry of entries) {
  const word = entry.word.toLowerCase();
  const synonyms = entry.synonyms.map((value) => value.toLowerCase());
  const antonyms = entry.antonyms.map((value) => value.toLowerCase());

  if (!bengaliScript.test(entry.bengaliMeaning)) {
    add("bengali-missing-script", "critical", entry, entry.bengaliMeaning);
  }
  if (bengaliLatin.test(entry.bengaliMeaning)) {
    add("bengali-contains-latin", "major", entry, entry.bengaliMeaning);
  }
  if (!entry.example.toLowerCase().includes(word)) {
    add("example-missing-headword", "major", entry, entry.example);
  }
  if (new Set(synonyms).size !== synonyms.length) {
    add("duplicate-synonym", "minor", entry, entry.synonyms.join(", "));
  }
  if (synonyms.includes(word)) {
    add("self-synonym", "major", entry, entry.synonyms.join(", "));
  }
  if (antonyms.includes(word)) {
    add("self-antonym", "major", entry, entry.antonyms.join(", "));
  }
  const overlap = synonyms.filter((value) => antonyms.includes(value));
  if (overlap.length) {
    add("synonym-is-also-antonym", "major", entry, overlap.join(", "));
  }
  if (entry.englishMeaning.length > 180) {
    add("long-meaning", "minor", entry, `${entry.englishMeaning.length} chars`);
  }
  if (entry.detailedExplanation.length < 100) {
    add("short-explanation", "minor", entry, `${entry.detailedExplanation.length} chars`);
  }
}

const exampleGroups = groupBy((entry) => entry.example.trim().toLowerCase());
for (const [example, group] of exampleGroups) {
  if (group.length > 1) {
    add("shared-example", "major", group[0], `${group.map((entry) => entry.word).join(", ")} — ${example}`);
  }
}

const explanationGroups = groupBy((entry) => entry.detailedExplanation.trim().toLowerCase());
for (const [explanation, group] of explanationGroups) {
  if (group.length > 1) {
    add("shared-explanation", "major", group[0], `${group.map((entry) => entry.word).join(", ")} — ${explanation.slice(0, 90)}`);
  }
}

const meaningGroups = groupBy((entry) => entry.englishMeaning.trim().toLowerCase());
for (const [, group] of meaningGroups) {
  if (group.length > 1) {
    add("shared-english-meaning", "note", group[0], group.map((entry) => entry.word).join(", "));
  }
}

const bengaliGroups = groupBy((entry) => entry.bengaliMeaning.trim());
for (const [meaning, group] of bengaliGroups) {
  if (group.length > 1) {
    add("shared-bengali-meaning", "note", group[0], `${group.map((entry) => entry.word).join(", ")} — ${meaning}`);
  }
}

const synonymSetGroups = groupBy((entry) => entry.synonyms.map((value) => value.toLowerCase()).sort().join("|"));
for (const [set, group] of synonymSetGroups) {
  if (group.length > 1) {
    add("shared-synonym-set", "note", group[0], `${group.map((entry) => entry.word).join(", ")} — ${set}`);
  }
}

const byKind = new Map();
for (const issue of issues) {
  if (!byKind.has(issue.kind)) byKind.set(issue.kind, []);
  byKind.get(issue.kind).push(issue);
}

console.log(`Audited ${entries.length} entries.`);
console.log(`Findings: ${issues.length}`);
console.log("");
for (const [kind, list] of [...byKind.entries()].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`${kind}: ${list.length}`);
  const shown = VERBOSE ? list : list.slice(0, 5);
  for (const issue of shown) {
    console.log(`  [${issue.severity}] ${issue.id} ${issue.word} — ${issue.detail}`);
  }
  if (!VERBOSE && list.length > shown.length) {
    console.log(`  … and ${list.length - shown.length} more (use --verbose)`);
  }
}
