/**
 * Vocabulary data access.
 *
 * Two levels:
 *   data/metadata/index.json     - compact records for lists, search and quizzes
 *   data/vocabulary/<LETTER>.json - full records with long explanations
 *
 * The index is loaded once per page. Letter files are loaded only when a word
 * detail page needs them, and are cached in memory afterwards.
 */

export class DataError extends Error {
  constructor(message, options = {}) {
    super(message, options);
    this.name = "DataError";
  }
}

let indexPromise = null;
const letterCache = new Map();

export function appBase() {
  const base = document.body?.dataset.base;
  if (base) return base.replace(/\/$/, "");
  // Fallback: pages/ is one level below the project root.
  return window.location.pathname.includes("/pages/") ? ".." : ".";
}

export function assetUrl(path) {
  return `${appBase()}/${String(path).replace(/^\//, "")}`;
}

async function fetchJSON(path) {
  if (window.location.protocol === "file:") {
    throw new DataError(
      "This page is open as a local file (file://). Browsers block data loading that way. Start the included server with `node scripts/serve.js`, then open http://localhost:4173."
    );
  }
  let response;
  try {
    response = await fetch(assetUrl(path), { cache: "no-cache" });
  } catch (error) {
    throw new DataError(
      "The vocabulary data could not be reached. Check that the local server is running and reload the page.",
      { cause: error }
    );
  }
  if (!response.ok) {
    throw new DataError(
      `Could not load ${path} (HTTP ${response.status}). Run the data build script if the file is missing.`
    );
  }
  try {
    return await response.json();
  } catch (error) {
    throw new DataError(`${path} is not valid JSON.`, { cause: error });
  }
}

function normalizeMeta(record) {
  return {
    id: record.id,
    word: record.w,
    pronunciation: record.p || "",
    englishMeaning: record.m || "",
    bengaliMeaning: record.b || "",
    synonyms: Array.isArray(record.s) ? record.s : [],
    antonyms: Array.isArray(record.a) ? record.a : [],
    difficulty: record.d,
    greRelevance: record.g,
    category: record.c,
    letter: String(record.l || record.id?.[2] || "").toUpperCase(),
    partOfSpeech: Array.isArray(record.pos) ? record.pos : [],
    example: record.ex || "",
    sentenceExplanation: record.sx || "",
  };
}

export function loadIndex(options = {}) {
  if (!indexPromise || options.force) {
    indexPromise = fetchJSON("data/metadata/index.json")
      .then((payload) => {
        if (!payload || !Array.isArray(payload.words)) {
          throw new DataError("The vocabulary index has an unexpected shape.");
        }
        const words = payload.words.map(normalizeMeta);
        const byId = new Map(words.map((word) => [word.id, word]));
        return {
          words,
          byId,
          total: payload.total ?? words.length,
          letters: payload.letters || {},
          stats: payload.stats || {},
          generatedAt: payload.generatedAt || null,
          schemaVersion: payload.schemaVersion || 1,
        };
      })
      .catch((error) => {
        indexPromise = null;
        throw error;
      });
  }
  return indexPromise;
}

export async function loadLetter(letter) {
  const key = String(letter || "").toUpperCase();
  if (!/^[A-Z]$/.test(key)) return [];
  if (!letterCache.has(key)) {
    const promise = fetchJSON(`data/vocabulary/${key}.json`)
      .then((payload) => (Array.isArray(payload) ? payload : []))
      .catch((error) => {
        letterCache.delete(key);
        throw error;
      });
    letterCache.set(key, promise);
  }
  return letterCache.get(key);
}

export async function getWord(id) {
  const match = /^w-([a-z])-\d{4,5}$/.exec(String(id || ""));
  if (!match) return null;
  const list = await loadLetter(match[1]);
  return list.find((entry) => entry.id === id) || null;
}

export async function getWordBySlug(slug) {
  const wanted = String(slug || "").toLowerCase();
  if (!wanted) return null;
  const index = await loadIndex();
  const meta = index.words.find((word) => word.word === wanted);
  if (!meta) return null;
  return getWord(meta.id);
}

export function clearDataCache() {
  indexPromise = null;
  letterCache.clear();
}

export function formatLetterCount(letter, index) {
  return index?.letters?.[String(letter).toUpperCase()] || 0;
}
