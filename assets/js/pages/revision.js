/**
 * Revision page.
 *
 * Shows the real due queue and implements the four-rating review flow.
 * Ratings are saved immediately, so leaving the page never loses a review.
 */

import {
  formatDate,
  diffDays,
  relativeDay,
  todayKey,
} from "../core/dates.js";
import { loadIndex } from "../core/data.js";
import {
  RATINGS,
  RATING_LABELS,
  isDue,
  normalizeSrs,
  previewSchedule,
  STATUS_LABELS,
} from "../core/srs.js";
import {
  computeStats,
  getBucketList,
  getDueList,
  getWordState,
  recordReview,
} from "../core/state.js";
import { mountShell } from "../shell.js";
import {
  confirmDialog,
  difficultyBadge,
  emptyState,
  errorView,
  speakButton,
  statusBadge,
  toast,
} from "../ui/components.js";
import { esc, formatNumber } from "../ui/dom.js";
import { icon } from "../ui/icons.js";

mountShell({ active: "revision" });

const root = document.getElementById("revision-root");
const TABS = [
  { id: "due", label: "Due" },
  { id: "new", label: "New" },
  { id: "learning", label: "Learning" },
  { id: "review", label: "In review" },
  { id: "difficult", label: "Difficult" },
  { id: "mastered", label: "Mastered" },
];
const SESSION_CAP = 30;

let index = null;
let words = [];
let activeTab = "due";
let queue = [];
let queueIndex = 0;
let revealed = false;
let requeued = new Set();
let sessionStats = { again: 0, difficult: 0, good: 0, easy: 0 };
let sessionStart = 0;
let inReview = false;

function tabCounts() {
  const stats = computeStats(words);
  return {
    due: stats.due,
    new: getBucketList(words, "new").length,
    learning: getBucketList(words, "learning").length,
    review: getBucketList(words, "review").length,
    difficult: getBucketList(words, "difficult").length,
    mastered: getBucketList(words, "mastered").length,
  };
}

function listForTab(tab) {
  if (tab === "due") {
    return getDueList(words, 50).map(({ word, srs }) => ({ word, srs }));
  }
  return getBucketList(words, tab).map((word) => ({
    word,
    srs: normalizeSrs(getWordState(word.id).srs),
  }));
}

function rowHTML({ word, srs }, tab) {
  const late =
    srs.due && diffDays(todayKey(), srs.due) < 0 && tab === "due"
      ? "revision-row__due--late"
      : "";
  const dueLabel =
    tab === "new"
      ? "Not started"
      : tab === "mastered"
        ? "Mastered"
        : srs.due
          ? relativeDay(srs.due)
          : "—";
  return `<a class="revision-row" href="word.html?id=${encodeURIComponent(
    word.id
  )}">
    <span class="revision-row__main">
      <span class="revision-row__word">${esc(word.word)}</span>
      <span class="revision-row__meta">${esc(word.englishMeaning)}</span>
    </span>
    ${statusBadge(srs.status)}
    <span class="revision-row__due ${late}">${esc(dueLabel)}</span>
  </a>`;
}

function listHTML(tab, counts) {
  const items = listForTab(tab);
  if (!items.length) {
    if (tab === "due") {
      return emptyState({
        iconName: "checkCircle",
        title: "Nothing is due",
        text: "Your review queue is clear. Learn a few new words and they will enter the schedule tomorrow.",
        action:
          '<a class="btn btn--primary btn--sm" href="daily.html">Learn new words</a>',
      });
    }
    return emptyState({
      iconName: "layers",
      title: `No ${TABS.find((item) => item.id === tab)?.label.toLowerCase()} words yet`,
      text: "Words appear here as you learn and review them.",
    });
  }

  return `<div class="revision-list">
    ${items.map((item) => rowHTML(item, tab)).join("")}
  </div>
  ${
    items.length >= 50
      ? '<p class="tiny muted" style="margin-top:10px">Showing the first 50. Use the library filters to see every word.</p>'
      : ""
  }
  <p class="tiny muted" style="margin-top:10px">Reviews: ${formatNumber(
    counts[tab]
  )} ${counts[tab] === 1 ? "word" : "words"} in this group.</p>`;
}

function renderMain() {
  inReview = false;
  const counts = tabCounts();
  const due = counts.due;
  const future = words
    .map((word) => getWordState(word.id).srs?.due)
    .filter((date) => date && date > todayKey())
    .sort()[0];

  root.innerHTML = `<div class="due-hero">
    <div class="due-hero__num">${formatNumber(due)}</div>
    <div class="due-hero__copy">
      <h2>${due ? "words ready for revision" : "No reviews waiting"}</h2>
      <p>${
        due
          ? "Reviews are ordered by the date they became due. Rate honestly to keep the schedule useful."
          : future
            ? `Next review: ${esc(relativeDay(future))} (${esc(formatDate(future))}).`
            : "Learn words to start building your review schedule."
      }</p>
    </div>
    <button type="button" class="btn btn--primary" id="start-review" ${
      due ? "" : "disabled"
    }>
      ${icon("play")} Start review${due ? ` (${Math.min(due, SESSION_CAP)})` : ""}
    </button>
  </div>

  <div class="tabs" role="tablist" aria-label="Review groups">
    ${TABS.map(
      (tab) => `<button
        type="button"
        class="tab"
        role="tab"
        id="tab-${tab.id}"
        data-tab="${tab.id}"
        aria-selected="${activeTab === tab.id}"
        aria-controls="tab-panel"
      >${tab.label}<span class="tab__count">${formatNumber(
        counts[tab.id]
      )}</span></button>`
    ).join("")}
  </div>
  <div id="tab-panel" role="tabpanel" aria-labelledby="tab-${activeTab}" style="margin-top:16px">
    ${listHTML(activeTab, counts)}
  </div>

  <p class="tiny muted" style="margin-top:24px">
    Review intervals: 1, 3, 7, 14, 30 and 60 days. “Again” moves a word back a step,
    “Difficult” repeats the current interval, “Good” moves forward one step and
    “Easy” moves forward two.
  </p>`;

  document.getElementById("start-review")?.addEventListener("click", startSession);

  root.querySelectorAll("[data-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      activeTab = button.dataset.tab;
      const currentCounts = tabCounts();
      root.querySelectorAll("[data-tab]").forEach((tab) => {
        tab.setAttribute("aria-selected", String(tab.dataset.tab === activeTab));
      });
      const panel = document.getElementById("tab-panel");
      panel.setAttribute("aria-labelledby", `tab-${activeTab}`);
      panel.innerHTML = listHTML(activeTab, currentCounts);
    });
  });
}

function startSession() {
  const due = getDueList(words, SESSION_CAP);
  if (!due.length) {
    toast("No reviews are due right now");
    return;
  }
  queue = due.map((item) => item.word.id);
  queueIndex = 0;
  revealed = false;
  requeued = new Set();
  sessionStats = { again: 0, difficult: 0, good: 0, easy: 0 };
  sessionStart = Date.now();
  inReview = true;
  renderReview();
}

function renderReview() {
  if (queueIndex >= queue.length) {
    renderSummary();
    return;
  }
  const word = index.byId.get(queue[queueIndex]);
  if (!word) {
    queueIndex += 1;
    renderReview();
    return;
  }
  const state = getWordState(word.id);
  const srs = normalizeSrs(state.srs);
  const preview = previewSchedule(srs, todayKey());
  const percent = Math.round((queueIndex / queue.length) * 100);

  root.innerHTML = `<div class="review-stage">
    <div class="review-top">
      <div class="review-top__left">
        <button type="button" class="btn btn--ghost btn--sm" id="exit-review">
          ${icon("arrowLeft")} Exit
        </button>
        <span>${queueIndex + 1} of ${queue.length}</span>
      </div>
      <span>${esc(STATUS_LABELS[srs.status] || "Review")}</span>
    </div>
    <div class="progress" aria-hidden="true" style="margin-bottom:16px">
      <div class="progress__bar" style="width:${percent}%"></div>
    </div>

    <section class="flashcard" aria-labelledby="flashcard-word">
      <div class="flashcard__word" id="flashcard-word">${esc(word.word)}</div>
      <div class="flashcard__ipa">${esc(
        word.pronunciation || "IPA unavailable"
      )}</div>
      <div class="row row--tight" style="justify-content:center;margin-top:10px">
        <span class="word-pos">${esc((word.partOfSpeech || []).join(", "))}</span>
        ${difficultyBadge(word.difficulty)}
      </div>
      <div style="margin-top:14px">${speakButton(word.word)}</div>

      ${
        revealed
          ? `<div class="flashcard__answer" aria-live="polite">
              <p class="flashcard__meaning">${esc(word.englishMeaning)}</p>
              <p class="flashcard__bengali">${esc(word.bengaliMeaning)}</p>
              <p class="flashcard__example">“${esc(word.example)}”</p>
              <div class="chip-row" style="justify-content:center;margin-top:14px">
                ${(word.synonyms || [])
                  .slice(0, 4)
                  .map(
                    (synonym) =>
                      `<span class="chip chip--static">${esc(synonym)}</span>`
                  )
                  .join("")}
              </div>
            </div>`
          : `<p class="flashcard__hint">Recall the meaning, then reveal the answer. Press <span class="kbd">Space</span>.</p>`
      }
    </section>

    ${
      revealed
        ? `<div style="margin-top:16px">
            <p class="tiny muted" style="text-align:center;margin-bottom:8px">How well did you remember?</p>
            <div class="rating-grid">
              ${RATINGS.map(
                (rating, position) => `<button
                  type="button"
                  class="rating rating--${rating}"
                  data-rating="${rating}"
                  aria-label="${RATING_LABELS[rating]} — next review in ${preview[rating].interval} days"
                >
                  <strong>${RATING_LABELS[rating]}</strong>
                  <span>${preview[rating].label}</span>
                  <kbd class="kbd">${position + 1}</kbd>
                </button>`
              ).join("")}
            </div>
          </div>`
        : `<div style="display:flex;justify-content:center;margin-top:16px">
            <button type="button" class="btn btn--primary btn--lg" id="reveal-answer">
              ${icon("eye")} Show answer
            </button>
          </div>`
    }
  </div>`;

  document.getElementById("reveal-answer")?.addEventListener("click", () => {
    revealed = true;
    renderReview();
  });

  document.getElementById("exit-review")?.addEventListener("click", async () => {
    if (queueIndex > 0) {
      const ok = await confirmDialog({
        title: "Leave this review?",
        message:
          "Ratings you have already given are saved. The remaining words stay due.",
        confirmLabel: "Leave review",
      });
      if (!ok) return;
    }
    renderMain();
  });

  root.querySelectorAll("[data-rating]").forEach((button) => {
    button.addEventListener("click", () => rate(button.dataset.rating));
  });
}

function rate(rating) {
  if (!revealed) return;
  const id = queue[queueIndex];
  if (!id) return;
  recordReview(id, rating);
  sessionStats[rating] += 1;

  if (rating === "again" && !requeued.has(id) && queue.length < 40) {
    requeued.add(id);
    queue.push(id);
  }

  queueIndex += 1;
  revealed = false;
  renderReview();
}

function renderSummary() {
  inReview = false;
  const total = queueIndex;
  const duration = Math.max(1, Math.round((Date.now() - sessionStart) / 1000));
  const nextDue = words
    .map((word) => getWordState(word.id).srs?.due)
    .filter((date) => date && date > todayKey())
    .sort()[0];

  root.innerHTML = `<div class="review-stage">
    <div class="daily-summary">
      <div class="empty__icon" style="width:56px;height:56px;background:var(--accent-soft);color:var(--accent)">
        ${icon("checkCircle", 26)}
      </div>
      <h2>Review complete</h2>
      <p>
        You reviewed ${formatNumber(total)} ${
          total === 1 ? "card" : "cards"
        } in ${duration} seconds. ${
          nextDue
            ? `The next review is ${esc(relativeDay(nextDue).toLowerCase())}.`
            : "Your schedule is up to date."
        }
      </p>
      <div class="summary-stats">
        <div class="summary-stat"><strong>${sessionStats.again}</strong><span>Again</span></div>
        <div class="summary-stat"><strong>${sessionStats.difficult}</strong><span>Difficult</span></div>
        <div class="summary-stat"><strong>${sessionStats.good}</strong><span>Good</span></div>
      </div>
      <div class="btn-group" style="justify-content:center">
        <button type="button" class="btn btn--primary" id="back-to-revision">Back to revision</button>
        <a class="btn btn--secondary" href="practice.html">Practice quiz</a>
        <a class="btn btn--ghost" href="../index.html">Dashboard</a>
      </div>
      <p class="tiny muted">Easy ratings: ${sessionStats.easy}</p>
    </div>
  </div>`;

  document
    .getElementById("back-to-revision")
    ?.addEventListener("click", renderMain);
}

function wireKeyboard() {
  document.addEventListener("keydown", (event) => {
    if (!inReview) return;
    const tag = event.target.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

    if (event.key === " " && !revealed) {
      event.preventDefault();
      revealed = true;
      renderReview();
      return;
    }
    if (revealed && ["1", "2", "3", "4"].includes(event.key)) {
      event.preventDefault();
      rate(RATINGS[Number(event.key) - 1]);
    }
  });
}

async function init() {
  try {
    index = await loadIndex();
    words = index.words;
    if (!words.length) {
      root.innerHTML = emptyState({
        iconName: "repeat",
        title: "The library is empty",
        text: "Add vocabulary data before starting reviews.",
      });
      root.setAttribute("aria-busy", "false");
      return;
    }
    renderMain();
    root.setAttribute("aria-busy", "false");
    wireKeyboard();
  } catch (error) {
    console.error(error);
    root.innerHTML = errorView(error);
    root.setAttribute("aria-busy", "false");
  }
}

init();
