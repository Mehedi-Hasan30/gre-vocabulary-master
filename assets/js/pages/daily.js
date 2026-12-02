/**
 * Daily learning session.
 *
 * The plan is created once per day and stored, so closing the tab does not
 * lose the learner's place. Reveal-first keeps it an active recall exercise
 * instead of passive reading.
 */

import { addDays, formatLongDate, todayKey } from "../core/dates.js";
import { loadIndex } from "../core/data.js";
import {
  ensureDaily,
  getDaily,
  getSettings,
  getWordState,
  isBookmarked,
  isLearned,
  setLearned,
  setSetting,
  startDaily,
  startNewDailyPlan,
  updateDaily,
} from "../core/state.js";
import { mountShell } from "../shell.js";
import {
  confirmDialog,
  difficultyBadge,
  emptyState,
  errorView,
  greBadge,
  speakButton,
  toast,
} from "../ui/components.js";
import { esc, formatNumber } from "../ui/dom.js";
import { icon } from "../ui/icons.js";

mountShell({ active: "daily" });

const root = document.getElementById("daily-root");
const revealed = new Set();

let index = null;
let words = [];
let session = null;
let current = null;

function targetOptions(selected) {
  return [10, 15, 20, 30]
    .map(
      (value) =>
        `<option value="${value}" ${
          value === selected ? "selected" : ""
        }>${value} words</option>`
    )
    .join("");
}

function dotsHTML() {
  return session.ids
    .map((id, position) => {
      const classes = [
        "daily-dot",
        isLearned(id) ? "daily-dot--done" : "",
        position === session.index ? "daily-dot--current" : "",
      ]
        .filter(Boolean)
        .join(" ");
      return `<span class="${classes}"></span>`;
    })
    .join("");
}

function cardHTML(word) {
  const state = getWordState(word.id);
  const learned = isLearned(word.id);
  const bookmarked = isBookmarked(word.id);
  const isRevealed = revealed.has(word.id);
  const isLast = session.index >= session.ids.length - 1;
  const position = session.index + 1;

  return `<section class="daily-card" aria-labelledby="daily-word">
    <div class="daily-card__head">
      <span class="daily-index">Word ${position} of ${session.ids.length}</span>
      <div class="row row--tight">
        ${difficultyBadge(word.difficulty)}
        ${greBadge(word.greRelevance)}
        <button type="button" class="toggle-btn toggle-btn--gold" data-bookmark="${esc(
          word.id
        )}" aria-pressed="${bookmarked}" aria-label="${
          bookmarked ? "Remove bookmark" : "Bookmark"
        } ${esc(word.word)}">${icon("bookmark")}</button>
      </div>
    </div>

    <h2 class="daily-word" id="daily-word">${esc(word.word)}</h2>
    <div class="daily-pron">
      <span class="word-ipa">${esc(word.pronunciation || "IPA unavailable")}</span>
      <span class="word-pos">${esc((word.partOfSpeech || []).join(", "))}</span>
      ${speakButton(word.word)}
    </div>

    ${
      isRevealed
        ? `<div class="daily-body">
            <p class="daily-meaning">${esc(word.englishMeaning)}</p>
            <p class="daily-bengali"><span class="meaning-bengali__label">বাংলা অর্থ</span> ${esc(
              word.bengaliMeaning
            )}</p>
            <blockquote class="daily-example">
              ${esc(word.example)}
              <footer class="tiny muted" style="margin-top:6px">${esc(
                word.sentenceExplanation
              )}</footer>
            </blockquote>
            ${
              word.synonyms?.length
                ? `<div class="chip-row" style="margin-top:14px">${word.synonyms
                    .slice(0, 4)
                    .map(
                      (synonym) =>
                        `<span class="chip chip--static">${esc(synonym)}</span>`
                    )
                    .join("")}</div>`
                : ""
            }
          </div>
          <div class="daily-actions">
            <button type="button" class="btn btn--primary" id="mark-learned" ${
              learned ? "disabled" : ""
            }>
              ${icon("check")} ${
                learned
                  ? "Learned"
                  : isLast
                    ? "Mark learned"
                    : "Mark learned & next"
              }
            </button>
            ${
              !isLast
                ? `<button type="button" class="btn btn--secondary" id="next-word">Next word ${icon(
                    "arrowRight"
                  )}</button>`
                : `<button type="button" class="btn btn--secondary" id="finish-session">Finish session</button>`
            }
            <span class="daily-actions__spacer"></span>
            <a class="btn btn--ghost btn--sm" href="word.html?id=${encodeURIComponent(
              word.id
            )}">Full entry ${icon("external", 14)}</a>
          </div>`
        : `<div class="daily-reveal">
            <p>Try to recall the meaning before you reveal it. Retrieval is what makes the memory stick.</p>
            <button type="button" class="btn btn--primary btn--lg" id="reveal-word">
              ${icon("eye")} Show meaning
            </button>
            <button type="button" class="btn btn--ghost btn--sm" id="quick-learn">
              I already know this word
            </button>
          </div>`
    }
  </section>`;
}

function summaryHTML() {
  const planWords = session.ids
    .map((id) => index.byId.get(id))
    .filter(Boolean);
  const learnedCount = planWords.filter((word) => isLearned(word.id)).length;
  const bookmarkedCount = planWords.filter((word) => isBookmarked(word.id)).length;
  const remaining = planWords.length - learnedCount;
  const tomorrow = addDays(todayKey(), 1);
  const dueTomorrow = planWords.filter(
    (word) => getWordState(word.id).srs?.due === tomorrow
  ).length;

  return `<div class="daily-shell">
    <div class="daily-summary">
      <div class="empty__icon" style="width:56px;height:56px;background:var(--accent-soft);color:var(--accent)">
        ${icon(remaining ? "flag" : "award", 26)}
      </div>
      <h2>${remaining ? "Session paused" : "Today's plan is complete"}</h2>
      <p>${
        remaining
          ? `${remaining} ${remaining === 1 ? "word is" : "words are"} still waiting. Resume whenever you are ready — your place is saved.`
          : `You worked through ${planWords.length} words. ${
              dueTomorrow
                ? `${dueTomorrow} ${dueTomorrow === 1 ? "will" : "will"} come back for review tomorrow.`
                : "Your review schedule has been updated."
            }`
      }</p>

      <div class="summary-stats">
        <div class="summary-stat"><strong>${formatNumber(
          learnedCount
        )}</strong><span>Learned</span></div>
        <div class="summary-stat"><strong>${formatNumber(
          bookmarkedCount
        )}</strong><span>Bookmarked</span></div>
        <div class="summary-stat"><strong>${formatNumber(
          remaining
        )}</strong><span>Remaining</span></div>
      </div>

      <div class="btn-group" style="justify-content:center">
        ${
          remaining
            ? `<button type="button" class="btn btn--primary" id="resume-session">Resume plan</button>`
            : `<button type="button" class="btn btn--primary" id="resume-session">Review today's words</button>`
        }
        <a class="btn btn--secondary" href="practice.html">${icon(
          "target"
        )} Practice quiz</a>
        <a class="btn btn--ghost" href="../index.html">Dashboard</a>
      </div>
    </div>

    <section class="section" aria-labelledby="today-words-title">
      <div class="section-head">
        <div class="section-head__text">
          <h2 id="today-words-title">Today's words</h2>
          <p>Read through the list once more before you finish.</p>
        </div>
      </div>
      <div class="revision-list">
        ${planWords
          .map(
            (word) => `<a class="revision-row" href="word.html?id=${encodeURIComponent(
              word.id
            )}">
              <span class="revision-row__main">
                <span class="revision-row__word">${esc(word.word)}</span>
                <span class="revision-row__meta">${esc(
                  word.englishMeaning
                )}</span>
              </span>
              ${
                isLearned(word.id)
                  ? `<span class="word-card__state">${icon(
                      "checkCircle",
                      14
                    )} Learned</span>`
                  : '<span class="badge badge--neutral">Not yet</span>'
              }
            </a>`
          )
          .join("")}
      </div>
    </section>
  </div>`;
}

function render() {
  if (!index || !session) return;

  if (session.finished) {
    root.innerHTML = summaryHTML();
    root.setAttribute("aria-busy", "false");
    wireSummary();
    return;
  }

  const planWords = session.ids
    .map((id) => index.byId.get(id))
    .filter(Boolean);

  if (!planWords.length) {
    root.innerHTML = `<div class="daily-shell">${emptyState({
      iconName: "bookOpen",
      title: "No words available",
      text: "The vocabulary database is empty. Add words and rebuild the index.",
      action:
        '<a class="btn btn--primary btn--sm" href="../index.html">Back to dashboard</a>',
    })}</div>`;
    return;
  }

  const safeIndex = Math.min(Math.max(session.index, 0), planWords.length - 1);
  if (safeIndex !== session.index) {
    session.index = safeIndex;
    updateDaily({ index: safeIndex });
  }
  current = planWords[safeIndex];
  const learnedCount = planWords.filter((word) => isLearned(word.id)).length;
  const percent = planWords.length
    ? Math.round((learnedCount / planWords.length) * 100)
    : 0;
  const isLast = safeIndex >= planWords.length - 1;

  root.innerHTML = `<div class="daily-shell">
    <div class="daily-top">
      <div class="daily-top__title">
        <div>
          <span class="eyebrow">${esc(formatLongDate(todayKey()))}</span>
          <h1>Daily learning</h1>
          <p>${learnedCount} of ${planWords.length} marked learned · ${
            getSettings().dailyTarget
          } word target</p>
        </div>
      </div>
      <div class="row row--tight">
        <label class="target-select" for="daily-target">Target
          <select class="select" id="daily-target">${targetOptions(
            session.target
          )}</select>
        </label>
        <button type="button" class="btn btn--secondary btn--sm" id="finish-session">
          Finish
        </button>
      </div>
    </div>

    <div class="daily-progress">
      <div class="progress" aria-hidden="true"><div class="progress__bar" style="width:${percent}%"></div></div>
      <span>${safeIndex + 1} / ${planWords.length}</span>
    </div>

    ${cardHTML(current)}

    <div class="daily-foot">
      <div class="daily-dots" aria-hidden="true">${dotsHTML()}</div>
      <div class="row row--tight">
        <button type="button" class="btn btn--secondary btn--sm" id="prev-word" ${
          safeIndex === 0 ? "disabled" : ""
        }>${icon("arrowLeft")} Previous</button>
        <button type="button" class="btn btn--secondary btn--sm" id="next-word-foot" ${
          isLast ? "disabled" : ""
        }>Next ${icon("arrowRight")}</button>
      </div>
    </div>
  </div>`;

  wireCard(planWords);
  root.setAttribute("aria-busy", "false");
}

function goTo(delta) {
  if (!session) return;
  const next = session.index + delta;
  if (next < 0 || next >= session.ids.length) return;
  updateDaily({ index: next });
  session = getDaily();
  render();
}

function revealCurrent() {
  if (!current || revealed.has(current.id)) return;
  revealed.add(current.id);
  render();
}

function markCurrentLearned() {
  if (!current) return;
  const wasLearned = isLearned(current.id);
  if (!wasLearned) {
    setLearned(current.id, true);
    const completed = [...new Set([...(session.completed || []), current.id])];
    const isLast = session.index >= session.ids.length - 1;
    updateDaily({
      completed,
      index: isLast ? session.index : session.index + 1,
    });
    session = getDaily();
    toast(
      isLast ? "Word learned · session complete" : "Word learned · next word",
      "success"
    );
    render();
  } else {
    goTo(1);
  }
}

function finishSession(force = false) {
  if (!session) return;
  const remaining = session.ids.filter((id) => !isLearned(id)).length;
  if (!force && remaining > 0) {
    confirmDialog({
      title: "Finish this session?",
      message: `${remaining} ${
        remaining === 1 ? "word has" : "words have"
      } not been marked learned. You can resume later; your place is saved.`,
      confirmLabel: "Finish session",
    }).then((ok) => {
      if (!ok) return;
      updateDaily({ finished: true });
      session = getDaily();
      render();
    });
    return;
  }
  updateDaily({ finished: true });
  session = getDaily();
  render();
}

function wireCard() {
  document.getElementById("reveal-word")?.addEventListener("click", revealCurrent);

  document.getElementById("quick-learn")?.addEventListener("click", () => {
    if (!current) return;
    setLearned(current.id, true);
    const completed = [...new Set([...(session.completed || []), current.id])];
    const isLast = session.index >= session.ids.length - 1;
    updateDaily({
      completed,
      index: isLast ? session.index : session.index + 1,
    });
    session = getDaily();
    toast("Marked as learned", "success");
    render();
  });

  document.getElementById("mark-learned")?.addEventListener("click", markCurrentLearned);

  document.getElementById("next-word")?.addEventListener("click", () => goTo(1));
  document.getElementById("next-word-foot")?.addEventListener("click", () => goTo(1));
  document.getElementById("prev-word")?.addEventListener("click", () => goTo(-1));
  document
    .getElementById("finish-session")
    ?.addEventListener("click", () => finishSession(false));

  document.getElementById("daily-target")?.addEventListener("change", async (event) => {
    const target = Number(event.target.value);
    if (!target || target === session.target) return;
    const ok = await confirmDialog({
      title: "Start a new plan for today?",
      message: `This replaces the current ${session.ids.length}-word plan with ${target} words. Learned words keep their progress and review dates.`,
      confirmLabel: "Start new plan",
    });
    if (!ok) {
      event.target.value = String(session.target);
      return;
    }
    setSetting("dailyTarget", target);
    startNewDailyPlan(words, target);
    session = getDaily();
    revealed.clear();
    render();
  });
}

function wireSummary() {
  document.getElementById("resume-session")?.addEventListener("click", () => {
    updateDaily({ finished: false });
    session = getDaily();
    render();
  });
}

function wireKeyboard() {
  document.addEventListener("keydown", (event) => {
    if (!session || session.finished) return;
    const tag = event.target.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(-1);
    } else if (event.key === " ") {
      event.preventDefault();
      revealCurrent();
    } else if (event.key.toLowerCase() === "l") {
      event.preventDefault();
      markCurrentLearned();
    } else if (event.key.toLowerCase() === "b") {
      document.querySelector(".daily-card [data-bookmark]")?.click();
    }
  });
}

async function init() {
  try {
    index = await loadIndex();
    words = index.words;
    if (!words.length) {
      root.innerHTML = `<div class="daily-shell">${emptyState({
        iconName: "bookOpen",
        title: "The library is empty",
        text: "Add vocabulary data and rebuild the index before starting a daily plan.",
      })}</div>`;
      root.setAttribute("aria-busy", "false");
      return;
    }

    session = ensureDaily(words, getSettings().dailyTarget);
    if (!session.startedAt) startDaily();
    session = getDaily();
    render();
    wireKeyboard();
  } catch (error) {
    console.error(error);
    root.innerHTML = errorView(error);
    root.setAttribute("aria-busy", "false");
  }
}

init();
