/**
 * Vocabulary library: search, filters, sorting and incremental rendering.
 *
 * Only 24 cards are added to the DOM at a time. "Load more" appends the next
 * batch, so a 3,000-word database never creates 3,000 elements at once.
 */

import { loadIndex } from "../core/data.js";
import { randomWordId } from "../core/planner.js";
import {
  buildFacets,
  prepareRecords,
  searchRecords,
} from "../core/search.js";
import { getWordState } from "../core/state.js";
import { mountShell } from "../shell.js";
import {
  emptyState,
  errorView,
  toast,
  wordCard,
} from "../ui/components.js";
import { debounce, esc, formatNumber, replaceQuery } from "../ui/dom.js";
import { icon } from "../ui/icons.js";

mountShell({ active: "library" });

const PAGE_SIZE = 24;
const DEFAULTS = {
  q: "",
  difficulty: "All",
  gre: "All",
  category: "All",
  letter: "All",
  status: "all",
  sort: "az",
};
const DIFFICULTIES = ["All", "Beginner", "Intermediate", "Advanced"];
const GRE_LEVELS = ["All", "High", "Medium", "Low"];
const SORTS = ["az", "za", "difficulty", "relevance", "random"];
const STATUSES = [
  "all",
  "new",
  "learning",
  "review",
  "mastered",
  "difficult",
  "bookmarked",
  "learned",
];
const STATUS_LABELS = {
  all: "All words",
  new: "New",
  learning: "Learning",
  review: "In review",
  mastered: "Mastered",
  difficult: "Difficult",
  bookmarked: "Bookmarked",
  learned: "Learned",
};

const root = document.getElementById("library-root");

let index = null;
let prepared = [];
let facets = null;
let params = { ...DEFAULTS };
let renderedCount = 0;
let totalMatches = 0;
let seed = Date.now() % 100000;

function readParams() {
  const url = new URL(window.location.href);
  const next = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS)) {
    const value = url.searchParams.get(key);
    if (value) next[key] = value;
  }
  next.letter = next.letter === "All" ? "All" : next.letter.toUpperCase();
  next.status = next.status.toLowerCase();
  return next;
}

function sanitize() {
  const clean = {
    ...params,
    q: String(params.q || "").replace(/\s+/g, " ").trim(),
    letter: String(params.letter || "All").toUpperCase(),
    status: String(params.status || "all").toLowerCase(),
  };
  if (!DIFFICULTIES.includes(clean.difficulty)) clean.difficulty = "All";
  if (!GRE_LEVELS.includes(clean.gre)) clean.gre = "All";
  if (!SORTS.includes(clean.sort)) clean.sort = "az";
  if (!STATUSES.includes(clean.status)) clean.status = "all";
  if (!/^[A-Z]$/.test(clean.letter)) clean.letter = "All";
  if (
    clean.category !== "All" &&
    facets &&
    !Object.prototype.hasOwnProperty.call(facets.category, clean.category)
  ) {
    clean.category = "All";
  }
  return clean;
}

function urlState() {
  return {
    q: params.q,
    difficulty: params.difficulty,
    gre: params.gre,
    category: params.category,
    letter: params.letter,
    status: params.status === "all" ? "" : params.status,
    sort: params.sort === "az" ? "" : params.sort,
  };
}

function shellHTML() {
  return `
    <div class="library-toolbar">
      <div class="search">
        ${icon("search")}
        <input
          class="input"
          id="search-input"
          type="search"
          placeholder="Search word, meaning, Bengali…"
          value="${esc(params.q)}"
          autocomplete="off"
          spellcheck="false"
          aria-label="Search vocabulary"
        />
        <button type="button" class="search__clear" id="search-clear" aria-label="Clear search">
          ${icon("x")}
        </button>
      </div>
      <button
        type="button"
        class="btn btn--secondary filter-toggle"
        id="filter-toggle"
        aria-expanded="false"
        aria-controls="filters"
      >
        ${icon("filter")} Filters
      </button>
      <select class="select" id="sort-select" aria-label="Sort results">
        <option value="az">A → Z</option>
        <option value="za">Z → A</option>
        <option value="difficulty">Easiest first</option>
        <option value="relevance">GRE relevance</option>
        <option value="random">Random order</option>
      </select>
    </div>

    <div class="letter-bar" id="letter-bar" role="group" aria-label="Filter by first letter"></div>

    <div class="library-layout">
      <aside class="filters" id="filters" aria-label="Filters">
        <div class="filter-group">
          <span class="filter-group__title">Difficulty</span>
          <div class="chip-row" id="difficulty-filters"></div>
        </div>
        <div class="filter-group">
          <span class="filter-group__title">GRE relevance</span>
          <div class="chip-row" id="gre-filters"></div>
        </div>
        <div class="filter-group">
          <label class="filter-group__title" for="category-select">Category</label>
          <select class="select" id="category-select"></select>
        </div>
        <div class="filter-group">
          <label class="filter-group__title" for="status-select">Learning status</label>
          <select class="select" id="status-select"></select>
        </div>
        <button type="button" class="filter-clear" id="clear-filters">
          Clear all filters
        </button>
      </aside>

      <section aria-labelledby="results-heading">
        <h2 id="results-heading" class="sr-only">Vocabulary results</h2>
        <div class="results-head">
          <p class="results-count" id="results-count"></p>
          <span class="tiny muted" id="results-note"></span>
        </div>
        <div class="active-filters" id="active-filters"></div>
        <div class="word-grid" id="word-grid" aria-live="polite"></div>
        <div class="load-more" id="load-more"></div>
      </section>
    </div>
  `;
}

function renderFilterChips() {
  const difficultyHost = document.getElementById("difficulty-filters");
  difficultyHost.innerHTML = DIFFICULTIES.map((level) => {
    const count = facets.difficulty[level] ?? 0;
    return `<button type="button" class="chip" data-difficulty="${level}"
      aria-pressed="${params.difficulty === level}" title="${formatNumber(
        count
      )} words">${level}</button>`;
  }).join("");

  const greHost = document.getElementById("gre-filters");
  greHost.innerHTML = GRE_LEVELS.map((level) => {
    const count = facets.gre[level] ?? 0;
    return `<button type="button" class="chip" data-gre="${level}"
      aria-pressed="${params.gre === level}" title="${formatNumber(
        count
      )} words">${
        level === "All" ? "All" : `GRE ${level}`
      }</button>`;
  }).join("");

  const categories = Object.keys(facets.category)
    .filter((name) => name !== "All")
    .sort((a, b) => a.localeCompare(b));
  document.getElementById("category-select").innerHTML = [
    `<option value="All">All categories</option>`,
    ...categories.map(
      (name) =>
        `<option value="${esc(name)}">${esc(name)} (${formatNumber(
          facets.category[name]
        )})</option>`
    ),
  ].join("");

  document.getElementById("status-select").innerHTML = STATUSES.map(
    (status) =>
      `<option value="${status}">${STATUS_LABELS[status]} (${formatNumber(
        facets.status[status] || 0
      )})</option>`
  ).join("");
}

function renderLetterBar() {
  const letters = ["All", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  document.getElementById("letter-bar").innerHTML = letters
    .map((letter) => {
      const count = letter === "All" ? index.total : index.letters[letter] || 0;
      return `<button type="button" data-letter="${letter}" aria-pressed="${
        params.letter === letter
      }" title="${letter === "All" ? "All words" : `${letter}: ${formatNumber(
        count
      )} words`}">${letter}</button>`;
    })
    .join("");
}

function syncFilterUI() {
  document.querySelectorAll("[data-difficulty]").forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.difficulty === params.difficulty)
    );
  });
  document.querySelectorAll("[data-gre]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.gre === params.gre));
  });
  document.querySelectorAll("[data-letter]").forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.letter === params.letter)
    );
  });

  const category = document.getElementById("category-select");
  const status = document.getElementById("status-select");
  const sort = document.getElementById("sort-select");
  if (category) category.value = params.category;
  if (status) status.value = params.status;
  if (sort) sort.value = params.sort;

  const clear = document.getElementById("search-clear");
  if (clear) clear.hidden = !params.q;

  const chips = [];
  if (params.q) chips.push(["q", `Search: “${params.q}”`]);
  if (params.difficulty !== "All") chips.push(["difficulty", params.difficulty]);
  if (params.gre !== "All") chips.push(["gre", `GRE ${params.gre}`]);
  if (params.category !== "All") chips.push(["category", params.category]);
  if (params.letter !== "All") chips.push(["letter", `Letter ${params.letter}`]);
  if (params.status !== "all") {
    chips.push(["status", STATUS_LABELS[params.status]]);
  }

  document.getElementById("active-filters").innerHTML = chips
    .map(
      ([key, label]) =>
        `<button type="button" class="chip" data-remove="${key}" aria-label="Remove filter: ${esc(
          label
        )}">${esc(label)} ${icon("x", 12)}</button>`
    )
    .join("");

  const toggle = document.getElementById("filter-toggle");
  if (toggle) {
    const open = document.getElementById("filters")?.classList.contains("is-open");
    toggle.setAttribute("aria-expanded", String(Boolean(open)));
  }
}

function renderResults({ append = false } = {}) {
  const grid = document.getElementById("word-grid");
  const loadMore = document.getElementById("load-more");
  const countHost = document.getElementById("results-count");
  const noteHost = document.getElementById("results-note");
  if (!grid) return;

  const result = searchRecords(prepared, {
    ...params,
    getWordState,
    offset: append ? renderedCount : 0,
    limit: PAGE_SIZE,
    seed,
  });
  totalMatches = result.total;

  if (!append) {
    grid.innerHTML = "";
    renderedCount = 0;
  }

  if (!result.items.length && !append) {
    grid.innerHTML = emptyState({
      iconName: "search",
      title: "No words match these filters",
      text: "Try a shorter search, a different letter, or clear the filters to see the whole library.",
      action:
        '<button type="button" class="btn btn--secondary btn--sm" id="empty-clear">Clear all filters</button>',
    });
  } else {
    grid.insertAdjacentHTML(
      "beforeend",
      result.items.map((word) => wordCard(word)).join("")
    );
    renderedCount += result.items.length;
  }

  if (countHost) {
    countHost.innerHTML = totalMatches
      ? `Showing <strong>${formatNumber(
          renderedCount
        )}</strong> of <strong>${formatNumber(totalMatches)}</strong> ${
          totalMatches === 1 ? "word" : "words"
        }`
      : "No words found";
  }
  if (noteHost) {
    noteHost.textContent = params.q ? "Ranked by relevance" : "";
  }

  if (loadMore) {
    if (renderedCount < totalMatches) {
      loadMore.innerHTML = `<button type="button" class="btn btn--secondary" id="load-more-btn">Load ${Math.min(
        PAGE_SIZE,
        totalMatches - renderedCount
      )} more</button>
        <span class="tiny muted">${formatNumber(
          renderedCount
        )} of ${formatNumber(totalMatches)} shown</span>`;
    } else if (totalMatches) {
      loadMore.innerHTML = `<span class="tiny muted">End of results · ${formatNumber(
        totalMatches
      )} ${totalMatches === 1 ? "word" : "words"}</span>`;
    } else {
      loadMore.innerHTML = "";
    }
  }

  syncFilterUI();
}

function applyFilters() {
  params = sanitize();
  replaceQuery(urlState());
  renderResults({ append: false });
}

function resetFilters() {
  params = { ...DEFAULTS };
  const input = document.getElementById("search-input");
  if (input) input.value = "";
  applyFilters();
}

function wireEvents() {
  const search = document.getElementById("search-input");
  search?.addEventListener(
    "input",
    debounce((event) => {
      params.q = event.target.value;
      params.letter = "All";
      applyFilters();
    }, 160)
  );

  document.getElementById("search-clear")?.addEventListener("click", () => {
    params.q = "";
    if (search) {
      search.value = "";
      search.focus();
    }
    applyFilters();
  });

  document.getElementById("sort-select")?.addEventListener("change", (event) => {
    params.sort = event.target.value;
    seed = Date.now() % 100000;
    applyFilters();
  });

  document.getElementById("letter-bar")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-letter]");
    if (!button) return;
    params.letter = button.dataset.letter;
    applyFilters();
  });

  document.getElementById("filters")?.addEventListener("click", (event) => {
    const difficulty = event.target.closest("[data-difficulty]");
    if (difficulty) {
      params.difficulty = difficulty.dataset.difficulty;
      applyFilters();
      return;
    }
    const gre = event.target.closest("[data-gre]");
    if (gre) {
      params.gre = gre.dataset.gre;
      applyFilters();
    }
  });

  document.getElementById("category-select")?.addEventListener("change", (event) => {
    params.category = event.target.value;
    applyFilters();
  });

  document.getElementById("status-select")?.addEventListener("change", (event) => {
    params.status = event.target.value;
    applyFilters();
  });

  document.getElementById("clear-filters")?.addEventListener("click", resetFilters);

  document.getElementById("active-filters")?.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-remove]");
    if (!chip) return;
    const key = chip.dataset.remove;
    if (key === "q") {
      params.q = "";
      const input = document.getElementById("search-input");
      if (input) input.value = "";
    } else if (key === "difficulty") params.difficulty = "All";
    else if (key === "gre") params.gre = "All";
    else if (key === "category") params.category = "All";
    else if (key === "letter") params.letter = "All";
    else if (key === "status") params.status = "all";
    applyFilters();
  });

  document.getElementById("load-more")?.addEventListener("click", (event) => {
    if (event.target.closest("#load-more-btn")) {
      renderResults({ append: true });
    }
  });

  document.getElementById("word-grid")?.addEventListener("click", (event) => {
    if (event.target.closest("#empty-clear")) resetFilters();
  });

  document.getElementById("filter-toggle")?.addEventListener("click", () => {
    const filters = document.getElementById("filters");
    if (!filters) return;
    const open = filters.classList.toggle("is-open");
    document
      .getElementById("filter-toggle")
      ?.setAttribute("aria-expanded", String(open));
  });

  document.getElementById("random-word")?.addEventListener("click", () => {
    const id = randomWordId(index.words, Date.now());
    if (id) window.location.href = `word.html?id=${encodeURIComponent(id)}`;
    else toast("The library is empty", "error");
  });
}

async function init() {
  try {
    params = readParams();
    index = await loadIndex();
    prepared = prepareRecords(index.words);
    facets = buildFacets(prepared, getWordState);
    params = sanitize();

    root.innerHTML = shellHTML();
    renderFilterChips();
    renderLetterBar();
    wireEvents();
    renderResults({ append: false });
    root.setAttribute("aria-busy", "false");
  } catch (error) {
    console.error(error);
    root.innerHTML = errorView(error);
    root.setAttribute("aria-busy", "false");
  }
}

init();
