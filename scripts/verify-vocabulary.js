/**
 * Cross-check entries against a free dictionary API.
 *
 * What this script can prove:
 *   - the headword exists in a public dictionary
 *   - the recorded part of speech appears there
 *   - the recorded IPA is one of the API's transcriptions
 *   - the definition shares meaningful vocabulary with the API definition
 *
 * What it cannot prove: that the Bengali translation, explanation or example
 * is good. That is why the highest status this script assigns is
 * "Partially Verified", never "Verified". A human still has to review those
 * fields. Entries are only changed when evidence is actually found.
 *
 * Usage:
 *   node scripts/verify-vocabulary.js --limit 50
 *   node scripts/verify-vocabulary.js --letter C
 *   node scripts/verify-vocabulary.js --dry-run
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VOCAB = path.join(ROOT, "data", "vocabulary");
const LOG = path.join(ROOT, "data", "metadata", "verification-log.json");
const API = "https://api.dictionaryapi.dev/api/v2/entries/en";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");

function option(name) {
  const prefix = `--${name}=`;
  const withEquals = args.find((arg) => arg.startsWith(prefix));
  if (withEquals) return withEquals.slice(prefix.length);
  const index = args.indexOf(`--${name}`);
  if (index !== -1 && args[index + 1] && !args[index + 1].startsWith("--")) {
    return args[index + 1];
  }
  return null;
}

const onlyLetter = option("letter") ? option("letter").toUpperCase() : null;
const limitValue = option("limit");
const limit = limitValue ? Math.max(1, Number(limitValue) || 1) : Infinity;

const STOP = new Set([
  "the", "a", "an", "to", "of", "in", "on", "for", "and", "or", "is", "are",
  "be", "that", "this", "with", "as", "by", "it", "its", "from", "at", "into",
  "not", "no", "very", "more", "most", "someone", "something", "person",
  "state", "quality", "act", "make", "makes", "made", "who", "which", "when",
  "where", "something", "one", "ones",
]);

function contentWords(text) {
  return new Set(
    String(text || "")
      .toLowerCase()
      .replace(/[^a-z\s-]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 3 && !STOP.has(word))
  );
}

function normalizeIpa(value) {
  return String(value || "")
    .replace(/[/[\]]/g, "")
    .replace(/[ˈˌ.ʔ]/g, "")
    .replace(/:|ː/g, "")
    .trim()
    .toLowerCase();
}

function ipaMatches(recorded, candidates) {
  const mine = normalizeIpa(recorded);
  if (!mine) return false;
  return candidates.some((candidate) => {
    const theirs = normalizeIpa(candidate);
    return Boolean(theirs) && (theirs === mine || theirs.includes(mine) || mine.includes(theirs));
  });
}

function meaningOverlap(recorded, definitions) {
  const mine = contentWords(recorded);
  if (!mine.size) return false;
  for (const definition of definitions) {
    const theirs = contentWords(definition);
    for (const word of mine) {
      if (theirs.has(word)) return true;
    }
  }
  return false;
}

async function fetchWord(word) {
  const url = `${API}/${encodeURIComponent(word)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { "user-agent": "GRE-Vocabulary-Master/1.0 (local study project)" },
    });
    if (response.status === 404) return { url, found: false, status: 404 };
    if (!response.ok) return { url, found: false, status: response.status };
    const data = await response.json();
    if (!Array.isArray(data) || !data.length) return { url, found: false, status: 200 };

    const phonetics = [];
    const partsOfSpeech = new Set();
    const definitions = [];
    for (const entry of data) {
      for (const phonetic of entry.phonetics || []) {
        if (phonetic.text) phonetics.push(phonetic.text);
      }
      if (entry.phonetic) phonetics.push(entry.phonetic);
      for (const meaning of entry.meanings || []) {
        if (meaning.partOfSpeech) partsOfSpeech.add(meaning.partOfSpeech);
        for (const definition of meaning.definitions || []) {
          if (definition.definition) definitions.push(definition.definition);
        }
      }
    }
    return {
      url,
      found: true,
      status: 200,
      phonetics: [...new Set(phonetics)],
      partsOfSpeech: [...partsOfSpeech],
      definitions,
    };
  } catch (error) {
    return { url, found: false, error: error.name || "network error" };
  } finally {
    clearTimeout(timer);
  }
}

async function loadLog() {
  try {
    return JSON.parse(await readFile(LOG, "utf8"));
  } catch {
    return { generatedAt: null, checked: {}, notes: "API evidence only. Never a substitute for human review." };
  }
}

async function main() {
  const letters = onlyLetter
    ? [onlyLetter]
    : "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const log = await loadLog();
  let checked = 0;
  let promoted = 0;
  let notFound = 0;
  let failed = 0;

  for (const letter of letters) {
    if (checked >= limit) break;
    const file = path.join(VOCAB, `${letter}.json`);
    let list;
    try {
      list = JSON.parse((await readFile(file, "utf8")).replace(/^\uFEFF/, ""));
    } catch {
      continue;
    }
    if (!Array.isArray(list)) continue;

    let changed = false;
    for (const entry of list) {
      if (checked >= limit) break;
      const key = String(entry.word || "").toLowerCase();
      if (!key) continue;
      const previous = log.checked[key];
      if (!force && previous && previous.checkedAt) continue;

      checked += 1;
      process.stdout.write(`[${checked}] ${key} … `);
      const result = await fetchWord(key);

      if (!result.found) {
        notFound += result.status === 404 ? 1 : 0;
        if (result.error) failed += 1;
        log.checked[key] = {
          checkedAt: new Date().toISOString(),
          apiUrl: result.url,
          found: false,
          status: result.status || null,
          error: result.error || null,
        };
        console.log(result.error ? `error (${result.error})` : `not found (${result.status})`);
        await new Promise((resolve) => setTimeout(resolve, 140));
        continue;
      }

      const posMatch = (entry.partOfSpeech || []).some((pos) =>
        result.partsOfSpeech.includes(pos)
      );
      const ipaOk = ipaMatches(entry.pronunciation, result.phonetics);
      const meaningOk = meaningOverlap(entry.englishMeaning, result.definitions);

      const evidence = {
        checkedAt: new Date().toISOString(),
        apiUrl: result.url,
        found: true,
        ipaMatch: ipaOk,
        posMatch,
        meaningOverlap: meaningOk,
        apiPhonetics: result.phonetics.slice(0, 4),
        apiPartsOfSpeech: result.partsOfSpeech,
      };
      log.checked[key] = evidence;

      // Fill a missing IPA only when the API provides one. This is evidence,
      // not invention, and the source is recorded below.
      if (!entry.pronunciation && result.phonetics.length) {
        entry.pronunciation = result.phonetics[0].startsWith("/")
          ? result.phonetics[0]
          : `/${result.phonetics[0]}/`;
        changed = true;
      }

      const strong = posMatch && meaningOk && (ipaOk || !entry.pronunciation);
      if (strong && entry.verificationStatus === "Needs Review") {
        entry.verificationStatus = "Partially Verified";
        if (!Array.isArray(entry.sources)) entry.sources = [];
        if (!entry.sources.includes(result.url)) entry.sources.push(result.url);
        changed = true;
        promoted += 1;
      }

      console.log(
        `found · pos ${posMatch ? "✓" : "×"} · IPA ${ipaOk ? "✓" : "×"} · meaning ${
          meaningOk ? "✓" : "×"
        }`
      );
      await new Promise((resolve) => setTimeout(resolve, 140));
    }

    if (changed && !dryRun) {
      await writeFile(file, `${JSON.stringify(list, null, 2)}\n`, "utf8");
    }
  }

  log.generatedAt = new Date().toISOString();
  if (!dryRun) {
    await writeFile(LOG, `${JSON.stringify(log, null, 2)}\n`, "utf8");
  }

  console.log(
    `\nChecked ${checked} word(s): ${promoted} promoted to Partially Verified, ${notFound} not found, ${failed} network error(s).`
  );
  console.log(dryRun ? "Dry run: no files were changed." : `Log: ${path.relative(ROOT, LOG)}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
