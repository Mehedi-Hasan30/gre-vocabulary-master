/**
 * Expand a compact authoring batch into a part file.
 *
 * Usage:
 *   node scripts/expand-batch.js scripts/batches/R2.json
 *
 * The compact file is for authoring only; it is never read by the app.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const MAP = {
  w: "word",
  p: "pronunciation",
  pos: "partOfSpeech",
  m: "englishMeaning",
  b: "bengaliMeaning",
  d: "detailedExplanation",
  e: "example",
  se: "sentenceExplanation",
  syn: "synonyms",
  ant: "antonyms",
  diff: "difficulty",
  u: "usageContext",
  g: "greRelevance",
  c: "category",
};

const ORDER = [
  "id", "word", "pronunciation", "partOfSpeech", "englishMeaning",
  "bengaliMeaning", "detailedExplanation", "example", "sentenceExplanation",
  "synonyms", "antonyms", "difficulty", "usageContext", "greRelevance",
  "category", "verificationStatus", "sources",
];

async function main() {
  const input = process.argv[2];
  if (!input) throw new Error("Pass a compact batch JSON file");
  const batch = JSON.parse(await readFile(input, "utf8"));
  const letter = String(batch.letter || "").toLowerCase();
  if (!/^[a-z]$/.test(letter)) throw new Error("letter must be a-z");

  const entries = batch.entries.map((compact, index) => {
    const entry = {};
    for (const [short, long] of Object.entries(MAP)) {
      if (compact[short] !== undefined) entry[long] = compact[short];
    }
    entry.id = `w-${letter}-${String(batch.start + index).padStart(4, "0")}`;
    entry.verificationStatus = "Needs Review";
    entry.sources = [];
    const ordered = {};
    for (const key of ORDER) ordered[key] = entry[key];
    return ordered;
  });

  const out = path.join(ROOT, "data", "vocabulary", "parts", batch.out);
  await writeFile(out, `${JSON.stringify(entries, null, 2)}\n`, "utf8");
  console.log(`Wrote ${entries.length} entries to ${path.relative(ROOT, out)}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
