/**
 * Word detail page.
 *
 * Loads the full record lazily from the letter file, shows every learning
 * field, and keeps the review status in sync after a bookmark or learned
 * toggle.
 */

import {
  appBase,
  getWord,
  loadIndex,
  loadLetter,
} from "../core/data.js";
import { relativeDay, todayKey } from "../core/dates.js";
import { seededShuffle } from "../core/planner.js";
import { isDue, normalizeSrs, previewSchedule, STATUS_LABELS } from "../core/srs.js";
import { getWordState, recordView } from "../core/state.js";
import { mountShell } from "../shell.js";
import {
  difficultyBadge,
  emptyState,
  errorView,
  greBadge,
  highlightWord,
  speakButton,
  statusBadge,
  synonymChips,
  wordHref,
} from "../ui/components.js";
import { capitalize, esc } from "../ui/dom.js";
import { icon } from "../ui/icons.js";

mountShell({ active: "library" });

const root = document.getElementById("word-root");
const breadcrumb = document.getElementById("breadcrumb");
const params = new URLSearchParams(window.location.search);
const requestedId = params.get("id");
const requestedSlug = params.get("word");

let currentWord = null;

function verificationBadge(status) {
  const tone =
    status === "Verified"
      ? "verified"
      : status === "Partially Verified"
        ? "partial"
        : "review";
  return `<span class="badge badge--${tone}">${esc(status || "Needs Review")}</span>`;
}

function sourceList(sources) {
  if (!Array.isArray(sources) || !sources.length) {
    return `<p class="tiny muted">No external source is recorded for this entry yet. The verification label reflects exactly that.</p>`;
  }
  return `<ul class="source-list">${sources
    .map((source) => {
      const safe = String(source);
      if (/^https?:\/\//i.test(safe)) {
        return `<li><a href="${esc(safe)}" target="_blank" rel="noopener noreferrer">${esc(
          safe.replace(/^https?:\/\//, "").slice(0, 70)
        )} ${icon("external", 12)}</a></li>`;
      }
      return `<li>${esc(safe)}</li>`;
    })
    .join("")}</ul>`;
}

function sidebarHTML(word) {
  const state = getWordState(word.id);
  const srs = normalizeSrs(state.srs);
  const dueText = srs.due
    ? relativeDay(srs.due)
    : srs.status === "new"
      ? "Not scheduled"
      : "—";
  const preview = previewSchedule(srs, todayKey());
  const dueNow = isDue(srs, todayKey());

  return `<section class="side-card" id="srs-panel" aria-labelledby="status-title">
    <h3 id="status-title">Learning status</h3>
    <div class="srs-status">
      <span class="srs-status__dot" style="background:${
        dueNow ? "var(--gold)" : "var(--accent)"
      }"></span>
      <div class="srs-status__text">
        <strong>${esc(STATUS_LABELS[srs.status] || srs.status)}</strong>
        ${
          srs.status === "new"
            ? "Not in the review schedule yet."
            : dueNow
              ? "Due for revision now."
              : `Next review ${esc(dueText.toLowerCase())}.`
        }
      </div>
    </div>
    <dl class="meta-list">
      <div><dt>Next review</dt><dd>${esc(dueText)}</dd></div>
      <div><dt>Reviews</dt><dd>${srs.reps}</dd></div>
      <div><dt>Lapses</dt><dd>${srs.lapses}</dd></div>
      <div><dt>Interval</dt><dd>${
        srs.interval ? `${srs.interval} days` : "—"
      }</dd></div>
    </dl>
    ${
      srs.status !== "new"
        ? `<p class="tiny muted" style="margin-top:12px">Next: again ${preview.again.label} · difficult ${preview.difficult.label} · good ${preview.good.label} · easy ${preview.easy.label}</p>`
        : ""
    }
    <a class="btn btn--secondary btn--block btn--sm" style="margin-top:14px" href="${appBase()}/pages/revision.html">
      ${icon("repeat", 15)} Go to revision
    </a>
  </section>

  <section class="side-card" aria-labelledby="details-title">
    <h3 id="details-title">Details</h3>
    <dl class="meta-list">
      <div><dt>Part of speech</dt><dd>${esc(
        (word.partOfSpeech || []).join(", ") || "—"
      )}</dd></div>
      <div><dt>Category</dt><dd><a href="${appBase()}/pages/library.html?category=${encodeURIComponent(
        word.category || ""
      )}">${esc(word.category || "—")}</a></dd></div>
      <div><dt>Difficulty</dt><dd>${difficultyBadge(word.difficulty)}</dd></div>
      <div><dt>GRE relevance</dt><dd>${greBadge(word.greRelevance)}</dd></div>
      <div><dt>Verification</dt><dd>${verificationBadge(
        word.verificationStatus
      )}</dd></div>
      <div><dt>Entry ID</dt><dd class="tiny">${esc(word.id)}</dd></div>
    </dl>
  </section>

  <section class="side-card" aria-labelledby="sources-title">
    <h3 id="sources-title">Sources</h3>
    ${sourceList(word.sources)}
  </section>`;
}

function articleHTML(word) {
  const state = getWordState(word.id);
  const learned = Boolean(state.learned);
  const bookmarked = Boolean(state.bookmarked);
  const ipa = word.pronunciation || "IPA unavailable";
  const pos = (word.partOfSpeech || [])
    .map((item) => `<span>${esc(item)}</span>`)
    .join(" · ");

  return `<header class="word-header">
    <h1 class="word-title">${esc(word.word)}</h1>
    <div class="word-pron">
      <span class="word-ipa">${esc(ipa)}</span>
      ${pos ? `<div class="word-pos">${pos}</div>` : ""}
      ${speakButton(word.word, "Listen")}
    </div>
    <div class="word-badges">
      ${difficultyBadge(word.difficulty)}
      ${greBadge(word.greRelevance)}
      ${statusBadge(state.srs?.status || "new")}
      ${state.bookmarked ? '<span class="badge badge--gold">Bookmarked</span>' : ""}
    </div>
    <div class="word-actions">
      <button type="button" class="btn ${
        learned ? "btn--soft" : "btn--primary"
      }" data-learned="${esc(word.id)}" aria-pressed="${learned}">
        ${icon("checkCircle")} <span data-learned-label>${
          learned ? "Learned" : "Mark learned"
        }</span>
      </button>
      <button type="button" class="btn btn--secondary" data-bookmark="${esc(
        word.id
      )}" aria-pressed="${bookmarked}">
        ${icon("bookmark")} <span data-bookmark-label>${
          bookmarked ? "Bookmarked" : "Bookmark"
        }</span>
      </button>
    </div>
  </header>

  <section class="reading-section" aria-labelledby="meaning-label">
    <span class="reading-label" id="meaning-label">Meaning</span>
    <p class="reading-text reading-text--lead">${esc(word.englishMeaning)}</p>
    <div class="meaning-bengali" style="margin-top:18px">
      <span class="meaning-bengali__label">বাংলা অর্থ</span>
      <span class="meaning-bengali__text">${esc(word.bengaliMeaning)}</span>
    </div>
  </section>

  <section class="reading-section" aria-labelledby="explanation-label">
    <span class="reading-label" id="explanation-label">In depth</span>
    <p class="reading-text">${esc(word.detailedExplanation)}</p>
  </section>

  <section class="reading-section" aria-labelledby="example-label">
    <span class="reading-label" id="example-label">Example</span>
    <blockquote class="example-block">
      <p>${highlightWord(word.example, word.word)}</p>
      <footer>${esc(word.sentenceExplanation)}</footer>
    </blockquote>
  </section>

  <section class="reading-section" aria-labelledby="synonyms-label">
    <span class="reading-label" id="synonyms-label">Synonyms</span>
    ${
      word.synonyms?.length
        ? synonymChips(word.synonyms)
        : '<p class="small muted">No synonyms are recorded for this sense.</p>'
    }
  </section>

  <section class="reading-section" aria-labelledby="antonyms-label">
    <span class="reading-label" id="antonyms-label">Antonyms</span>
    ${
      word.antonyms?.length
        ? synonymChips(word.antonyms)
        : '<p class="small muted">This word has no genuine direct antonym for the sense taught here.</p>'
    }
  </section>

  <section class="reading-section" aria-labelledby="usage-label">
    <span class="reading-label" id="usage-label">Usage context</span>
    <p class="reading-text">${esc(word.usageContext)}</p>
  </section>`;
}

function renderRelated(words, word) {
  if (!words.length) return "";
  return `<section class="section" aria-labelledby="related-title">
    <div class="section-head">
      <div class="section-head__text">
        <h2 id="related-title">Related words</h2>
        <p>More from ${esc(word.category)}.</p>
      </div>
      <a class="link-arrow" href="${appBase()}/pages/library.html?category=${encodeURIComponent(
        word.category || ""
      )}">Browse category ${icon("arrowRight", 15)}</a>
    </div>
    <div class="related-grid">
      ${words
        .map(
          (item) => `<a class="related-item" href="${wordHref(item.id)}">
            <strong>${esc(item.word)}</strong>
            <span>${esc(item.englishMeaning)}</span>
          </a>`
        )
        .join("")}
    </div>
  </section>`;
}

function pagerHTML(prev, next) {
  return `<nav class="word-pager" aria-label="Browse words in this letter">
    ${
      prev
        ? `<a class="btn btn--secondary" href="${wordHref(prev.id)}">${icon(
            "arrowLeft"
          )} ${esc(prev.word)}</a>`
        : "<span></span>"
    }
    ${
      next
        ? `<a class="btn btn--secondary" href="${wordHref(next.id)}">${esc(
            next.word
          )} ${icon("arrowRight")}</a>`
        : "<span></span>"
    }
  </nav>`;
}

function updateSidebar() {
  if (!currentWord) return;
  const host = document.getElementById("srs-panel");
  if (!host) return;
  const wrapper = document.createElement("div");
  wrapper.innerHTML = sidebarHTML(currentWord);
  const replacement = wrapper.querySelector("#srs-panel");
  host.replaceWith(replacement);
}

async function init() {
  try {
    const index = await loadIndex();
    let word = requestedId ? await getWord(requestedId) : null;

    if (!word && requestedSlug) {
      const meta = index.words.find(
        (item) => item.word === requestedSlug.toLowerCase()
      );
      if (meta) word = await getWord(meta.id);
    }

    if (!word) {
      breadcrumb.innerHTML = `<a href="${appBase()}/index.html">Home</a> ${icon(
        "chevronRight",
        12
      )} <a href="${appBase()}/pages/library.html">Library</a>`;
      root.innerHTML = emptyState({
        iconName: "search",
        title: "Word not found",
        text: "The link may be incomplete, or the word is not in the database yet.",
        action: `<a class="btn btn--primary btn--sm" href="${appBase()}/pages/library.html">Back to the library</a>`,
      });
      root.setAttribute("aria-busy", "false");
      return;
    }

    currentWord = word;
    document.title = `${capitalize(word.word)} · GRE Vocabulary Master`;
    recordView(word.id);

    const letter = word.word.charAt(0).toUpperCase();
    const letterWords = (await loadLetter(letter))
      .slice()
      .sort((a, b) => a.word.localeCompare(b.word));
    const position = letterWords.findIndex((item) => item.id === word.id);
    const prev = position > 0 ? letterWords[position - 1] : null;
    const next =
      position >= 0 && position < letterWords.length - 1
        ? letterWords[position + 1]
        : null;

    let related = index.words.filter(
      (item) => item.id !== word.id && item.category === word.category
    );
    related = seededShuffle(related, word.id).slice(0, 4);
    if (related.length < 4) {
      const extra = seededShuffle(
        index.words.filter(
          (item) =>
            item.id !== word.id &&
            !related.some((chosen) => chosen.id === item.id)
        ),
        `${word.id}:extra`
      ).slice(0, 4 - related.length);
      related = [...related, ...extra];
    }

    breadcrumb.innerHTML = `<a href="${appBase()}/index.html">Home</a>
      ${icon("chevronRight", 12)}
      <a href="${appBase()}/pages/library.html">Library</a>
      ${icon("chevronRight", 12)}
      <a href="${appBase()}/pages/library.html?letter=${letter}">${letter}</a>
      ${icon("chevronRight", 12)}
      <span aria-current="page">${esc(word.word)}</span>`;

    root.innerHTML = `<div class="word-layout">
        <article aria-labelledby="word-title">${articleHTML(word)}</article>
        <aside class="detail-side">${sidebarHTML(word)}</aside>
      </div>
      ${renderRelated(related, word)}
      ${pagerHTML(prev, next)}`;
    root.setAttribute("aria-busy", "false");

    document.addEventListener("gvm:wordchange", (event) => {
      if (event.detail?.id === word.id) updateSidebar();
    });
  } catch (error) {
    console.error(error);
    root.innerHTML = errorView(error);
    root.setAttribute("aria-busy", "false");
  }
}

init();
