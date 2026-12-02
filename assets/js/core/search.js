/**
 * Local search and filtering.
 *
 * The index is small enough (a few thousand short records) that a linear scan
 * is faster than building a complicated search structure, and it works
 * completely offline. Records are prepared once with lower-case lookup fields.
 */

const DIFFICULTY_ORDER = { Beginner: 0, Intermediate: 1, Advanced: 2 };
const RELEVANCE_ORDER = { High: 0, Medium: 1, Low: 2 };

export function prepareRecords(records) {
  return records.map((record) => {
    const synonyms = Array.isArray(record.synonyms) ? record.synonyms : [];
    const antonyms = Array.isArray(record.antonyms) ? record.antonyms : [];
    const word = String(record.word || "").toLowerCase();
    const meaning = String(record.englishMeaning || "").toLowerCase();
    const bengali = String(record.bengaliMeaning || "");
    const category = String(record.category || "").toLowerCase();
    const synText = synonyms.join(" ").toLowerCase();
    const antText = antonyms.join(" ").toLowerCase();
    return {
      ...record,
      _w: word,
      _m: meaning,
      _b: bengali,
      _s: synText,
      _a: antText,
      _c: category,
      _hay: [word, meaning, bengali, synText, antText, category].join(" "),
    };
  });
}

export function normalizeQuery(query) {
  return String(query || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function scoreRecord(record, tokens, phrase) {
  if (!tokens.length) return 0;
  for (const token of tokens) {
    if (!record._hay.includes(token)) return 0;
  }

  let score = 0;
  if (record._w === phrase) score += 120;
  else if (record._w.startsWith(phrase)) score += 70;
  else if (record._w.includes(phrase)) score += 40;

  if (phrase && record._s.includes(phrase)) score += 18;
  if (phrase && record._m.includes(phrase)) score += 14;
  if (phrase && record._b.includes(phrase)) score += 14;
  if (phrase && record._a.includes(phrase)) score += 6;
  if (phrase && record._c.includes(phrase)) score += 4;

  for (const token of tokens) {
    if (record._w === token) score += 12;
    else if (record._w.startsWith(token)) score += 6;
    if (record._s.includes(token)) score += 3;
    if (record._m.includes(token)) score += 2;
    if (record._b.includes(token)) score += 2;
  }

  return score;
}

function matchesFilter(value, filter) {
  if (!filter || filter === "All") return true;
  if (Array.isArray(filter)) return filter.includes(value);
  return value === filter;
}

function matchesStatus(record, status, getWordState) {
  if (!status || status === "all") return true;
  const state = getWordState ? getWordState(record.id) : null;
  if (!state) return true;
  const srs = state.srs || { status: "new", lapses: 0, lastRating: null };
  switch (status) {
    case "learned":
      return Boolean(state.learned);
    case "bookmarked":
      return Boolean(state.bookmarked);
    case "new":
      return !state.learned && srs.status === "new";
    case "learning":
      return srs.status === "learning";
    case "review":
      return srs.status === "review";
    case "mastered":
      return srs.status === "mastered";
    case "difficult":
      return (
        srs.lapses >= 2 ||
        srs.lastRating === "again" ||
        srs.lastRating === "difficult"
      );
    default:
      return true;
  }
}

function sortRecords(records, sort, seed) {
  const list = [...records];
  switch (sort) {
    case "za":
      return list.sort((a, b) => b._w.localeCompare(a._w));
    case "difficulty":
      return list.sort(
        (a, b) =>
          (DIFFICULTY_ORDER[a.difficulty] ?? 9) -
            (DIFFICULTY_ORDER[b.difficulty] ?? 9) ||
          a._w.localeCompare(b._w)
      );
    case "relevance":
      return list.sort(
        (a, b) =>
          (RELEVANCE_ORDER[a.greRelevance] ?? 9) -
            (RELEVANCE_ORDER[b.greRelevance] ?? 9) ||
          a._w.localeCompare(b._w)
      );
    case "random": {
      // A seeded shuffle keeps "load more" stable within one page visit.
      let state = (Number(seed) || 1) >>> 0;
      const random = () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
      };
      for (let i = list.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }
    case "az":
    default:
      return list.sort((a, b) => a._w.localeCompare(b._w));
  }
}

/**
 * @param {Array} records - prepared records
 * @param {object} options
 * @param {string} options.q
 * @param {string} [options.difficulty]
 * @param {string} [options.gre]
 * @param {string} [options.category]
 * @param {string} [options.letter]
 * @param {string} [options.status]
 * @param {string} [options.sort]
 * @param {(id:string)=>object} [options.getWordState]
 * @param {number} [options.offset]
 * @param {number} [options.limit]
 * @param {number} [options.seed]
 */
export function searchRecords(records, options = {}) {
  const {
    q = "",
    difficulty = "All",
    gre = "All",
    category = "All",
    letter = "All",
    status = "all",
    sort = "az",
    getWordState = null,
    offset = 0,
    limit = 24,
    seed = 1,
  } = options;

  const phrase = normalizeQuery(q);
  const tokens = phrase ? phrase.split(" ").filter(Boolean) : [];

  let filtered = records.filter((record) => {
    if (!matchesFilter(record.difficulty, difficulty)) return false;
    if (!matchesFilter(record.greRelevance, gre)) return false;
    if (!matchesFilter(record.category, category)) return false;
    if (letter && letter !== "All") {
      if (String(record.letter).toUpperCase() !== String(letter).toUpperCase())
        return false;
    }
    if (!matchesStatus(record, status, getWordState)) return false;
    if (tokens.length && scoreRecord(record, tokens, phrase) === 0) return false;
    return true;
  });

  if (tokens.length) {
    filtered = filtered
      .map((record) => ({ record, score: scoreRecord(record, tokens, phrase) }))
      .sort(
        (a, b) =>
          b.score - a.score || a.record._w.localeCompare(b.record._w)
      )
      .map((item) => item.record);
  } else {
    filtered = sortRecords(filtered, sort, seed);
  }

  return {
    total: filtered.length,
    items: filtered.slice(offset, offset + limit),
  };
}

/** Counts used by the filter sidebar. */
export function buildFacets(records, getWordState) {
  const facets = {
    difficulty: { All: records.length },
    gre: { All: records.length },
    category: { All: records.length },
    letter: { All: records.length },
    status: {},
  };
  const statusKeys = [
    "new",
    "learning",
    "review",
    "mastered",
    "difficult",
    "bookmarked",
    "learned",
  ];
  for (const key of statusKeys) facets.status[key] = 0;

  for (const record of records) {
    facets.difficulty[record.difficulty] =
      (facets.difficulty[record.difficulty] || 0) + 1;
    facets.gre[record.greRelevance] =
      (facets.gre[record.greRelevance] || 0) + 1;
    facets.category[record.category] = (facets.category[record.category] || 0) + 1;
    const letter = String(record.letter || "").toUpperCase();
    facets.letter[letter] = (facets.letter[letter] || 0) + 1;

    const state = getWordState ? getWordState(record.id) : null;
    if (!state) continue;
    if (state.learned) facets.status.learned += 1;
    if (state.bookmarked) facets.status.bookmarked += 1;
    const srs = state.srs || { status: "new", lapses: 0, lastRating: null };
    if (srs.status === "new" && !state.learned) facets.status.new += 1;
    if (srs.status === "learning") facets.status.learning += 1;
    if (srs.status === "review") facets.status.review += 1;
    if (srs.status === "mastered") facets.status.mastered += 1;
    if (
      srs.lapses >= 2 ||
      srs.lastRating === "again" ||
      srs.lastRating === "difficult"
    ) {
      facets.status.difficult += 1;
    }
  }

  return facets;
}
