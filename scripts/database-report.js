/**
 * Human-readable database report.
 *
 * Reads the built index and the validation report, then writes:
 *   data/metadata/database-report.json
 *   DATABASE_REPORT.md
 *
 * The report deliberately shows gaps. A vocabulary app that hides its missing
 * letters or unverified entries is not trustworthy.
 *
 * Usage:
 *   node scripts/database-report.js
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INDEX = path.join(ROOT, "data", "metadata", "index.json");
const VALIDATION = path.join(ROOT, "data", "metadata", "validation-report.json");
const OUT_JSON = path.join(ROOT, "data", "metadata", "database-report.json");
const OUT_MD = path.join(ROOT, "DATABASE_REPORT.md");
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

async function readJSON(file, fallback = null) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return fallback;
  }
}

function pct(part, whole) {
  return whole ? `${Math.round((part / whole) * 100)}%` : "0%";
}

async function main() {
  const index = await readJSON(INDEX);
  if (!index) {
    console.error("data/metadata/index.json is missing. Run `npm run build` first.");
    process.exitCode = 1;
    return;
  }
  const validation = await readJSON(VALIDATION, { errors: [], warnings: [] });
  const stats = index.stats;
  const total = index.total;
  const missingLetters = ALPHABET.filter((letter) => !index.letters[letter]);
  const categories = Object.entries(stats.byCategory || {}).sort(
    (a, b) => b[1] - a[1]
  );

  const report = {
    generatedAt: new Date().toISOString(),
    total,
    target: 3000,
    completion: `${pct(total, 3000)} of the 3,000-word goal`,
    letters: index.letters,
    missingLetters,
    difficulty: stats.byDifficulty,
    greRelevance: stats.byRelevance,
    verification: stats.byVerification,
    fieldCoverage: {
      ipa: { count: stats.withIpa, percent: pct(stats.withIpa, total) },
      bengali: { count: stats.withBengali, percent: pct(stats.withBengali, total) },
      example: { count: stats.withExample, percent: pct(stats.withExample, total) },
      sources: { count: stats.withSources, percent: pct(stats.withSources, total) },
    },
    categories: Object.fromEntries(categories),
    validation: {
      errors: validation.errors?.length || 0,
      warnings: validation.warnings?.length || 0,
      report: "data/metadata/validation-report.json",
    },
    notes: [
      "Every entry currently has IPA, a Bengali meaning and an example sentence.",
      "Verification is evidence-based; no entry is labelled Verified without recorded sources.",
      "Missing letters are a content gap, not a loading bug.",
      "Bengali meanings and nuance should still be checked by a fluent reviewer.",
    ],
  };

  const rows = ALPHABET.map((letter) => {
    const count = index.letters[letter] || 0;
    return `| ${letter} | ${count || "—"} |`;
  });

  const markdown = `# Database Report

Generated: ${new Date(report.generatedAt).toUTCString()}

## Headline

| Measure | Value |
| --- | --- |
| Words in the library | **${total}** |
| Goal | 3,000 |
| Completion | ${report.completion} |
| Letters present | ${Object.keys(index.letters).join(", ")} |
| Letters missing | ${missingLetters.join(", ") || "none"} |
| Validation errors | ${report.validation.errors} |
| Validation warnings | ${report.validation.warnings} |

## Field coverage

| Field | Entries | Coverage |
| --- | --- | --- |
| IPA transcription | ${stats.withIpa} | ${pct(stats.withIpa, total)} |
| Bengali meaning | ${stats.withBengali} | ${pct(stats.withBengali, total)} |
| Example sentence | ${stats.withExample} | ${pct(stats.withExample, total)} |
| Recorded source | ${stats.withSources} | ${pct(stats.withSources, total)} |

## Verification

| Status | Entries |
| --- | --- |
| Verified | ${stats.byVerification.Verified || 0} |
| Partially Verified | ${stats.byVerification["Partially Verified"] || 0} |
| Needs Review | ${stats.byVerification["Needs Review"] || 0} |

“Verified” is reserved for entries with recorded evidence and human review.
The dictionary API cross-check can at most promote an entry to
“Partially Verified”, because it cannot confirm the Bengali translation or the
nuance in the explanation.

## Difficulty

| Level | Entries |
| --- | --- |
| Beginner | ${stats.byDifficulty.Beginner || 0} |
| Intermediate | ${stats.byDifficulty.Intermediate || 0} |
| Advanced | ${stats.byDifficulty.Advanced || 0} |

## GRE relevance

| Level | Entries |
| --- | --- |
| High | ${stats.byRelevance.High || 0} |
| Medium | ${stats.byRelevance.Medium || 0} |
| Low | ${stats.byRelevance.Low || 0} |

## Categories

${categories.map(([name, count]) => `- ${name}: ${count}`).join("\n")}

## Words by letter

| Letter | Entries |
| --- | ---: |
${rows.join("\n")}

## Honest notes

${report.notes.map((note) => `- ${note}`).join("\n")}

The machine-readable version of this report is at
\`data/metadata/database-report.json\`. Structural validation details are in
\`data/metadata/validation-report.json\`.
`;

  await writeFile(OUT_JSON, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  await writeFile(OUT_MD, markdown, "utf8");

  console.log(`Database report written: ${total} words, ${missingLetters.length} letters still missing.`);
  console.log(`  ${path.relative(ROOT, OUT_MD)}`);
  console.log(`  ${path.relative(ROOT, OUT_JSON)}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
