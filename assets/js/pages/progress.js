/**
 * Progress page.
 *
 * Every figure is derived from the learner's local state and the vocabulary
 * database. Nothing is estimated or padded: if a number is zero, it says zero.
 */

import { recentDayKeys, timeAgo, todayKey } from "../core/dates.js";
import { loadIndex } from "../core/data.js";
import { quizModeLabel } from "../core/quiz.js";
import {
  computeStats,
  getActivity,
  getBucketList,
  getDueList,
  getQuizAverage,
  getQuizHistory,
  getState,
  getStorageInfo,
  getStreak,
  getWordState,
} from "../core/state.js";
import { mountShell } from "../shell.js";
import { activityChart, masteryBar } from "../ui/charts.js";
import {
  difficultyBadge,
  emptyState,
  errorView,
  statTile,
  wordHref,
} from "../ui/components.js";
import { esc, formatNumber, percent } from "../ui/dom.js";
import { icon } from "../ui/icons.js";

mountShell({ active: "progress" });

const root = document.getElementById("progress-root");

function qualityReport(words) {
  const withIpa = words.filter((word) => word.pronunciation).length;
  const withBengali = words.filter((word) => word.bengaliMeaning).length;
  const withExample = words.filter((word) => word.example).length;
  const verified = words.filter(
    (word) => word.verificationStatus === "Verified"
  ).length;
  const partial = words.filter(
    (word) => word.verificationStatus === "Partially Verified"
  ).length;

  const rows = [
    ["IPA transcription", withIpa],
    ["Bengali meaning", withBengali],
    ["Example sentence", withExample],
    ["Sources recorded", verified + partial],
  ];

  return `<div class="mastery-list">
    ${rows
      .map(
        ([label, count]) =>
          masteryBar(label, count, words.length, "mastery--review")
      )
      .join("")}
    <p class="tiny muted" style="margin-top:4px">
      ${formatNumber(verified)} verified · ${formatNumber(
        partial
      )} partially verified · ${formatNumber(
        words.length - verified - partial
      )} awaiting external verification.
    </p>
  </div>`;
}

function categoryBreakdown(words, state) {
  const buckets = new Map();
  for (const word of words) {
    const key = word.category || "Uncategorised";
    const entry = buckets.get(key) || { total: 0, learned: 0 };
    entry.total += 1;
    if (state.words[word.id]?.learned) entry.learned += 1;
    buckets.set(key, entry);
  }
  const rows = [...buckets.entries()]
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 8);

  if (!rows.length) return emptyState({ title: "No categories yet" });

  return `<div class="mastery-list">
    ${rows
      .map(([label, entry]) =>
        masteryBar(
          `${label} · ${entry.learned}/${entry.total}`,
          entry.learned,
          entry.total
        )
      )
      .join("")}
  </div>`;
}

function difficultList(words) {
  const difficult = words
    .filter((word) => {
      const srs = getWordState(word.id).srs;
      return srs && (srs.lapses >= 2 || srs.lastRating === "again");
    })
    .slice(0, 6);

  if (!difficult.length) {
    return emptyState({
      iconName: "checkCircle",
      title: "No difficult words",
      text: "Words rated “Again” or forgotten twice will be collected here.",
    });
  }

  return `<div class="recent-list">
    ${difficult
      .map(
        (word) => `<a class="recent-row" href="${wordHref(word.id)}">
          <span class="recent-row__icon">${icon("alert", 15)}</span>
          <span class="recent-row__body">
            <span class="recent-row__word">${esc(word.word)}</span>
            <span class="recent-row__action">${esc(word.englishMeaning)}</span>
          </span>
          ${difficultyBadge(word.difficulty)}
        </a>`
      )
      .join("")}
  </div>`;
}

function dueList(words) {
  const due = getDueList(words, 6);
  if (!due.length) {
    return emptyState({
      iconName: "repeat",
      title: "Nothing due",
      text: "Your review queue is clear. New reviews appear on their scheduled day.",
    });
  }
  return `<div class="recent-list">
    ${due
      .map(
        ({ word }) => `<a class="recent-row" href="${wordHref(word.id)}">
          <span class="recent-row__icon">${icon("clock", 15)}</span>
          <span class="recent-row__body">
            <span class="recent-row__word">${esc(word.word)}</span>
            <span class="recent-row__action">${esc(word.englishMeaning)}</span>
          </span>
          <span class="badge badge--gold">Due</span>
        </a>`
      )
      .join("")}
  </div>`;
}

function quizHistoryHTML() {
  const history = getQuizHistory(8);
  const average = getQuizAverage();
  if (!history.length) {
    return emptyState({
      iconName: "target",
      title: "No quizzes yet",
      text: "Practice results are stored here after your first quiz.",
      action:
        '<a class="btn btn--primary btn--sm" href="practice.html">Start practising</a>',
    });
  }

  return `<div class="history-list">
    ${history
      .map((item) => {
        const score = item.total
          ? Math.round((item.correct / item.total) * 100)
          : 0;
        return `<div class="history-row">
          <span class="history-row__mode">${esc(quizModeLabel(item.mode))}</span>
          <span class="history-row__score ${
            score < 50 ? "history-row__score--low" : ""
          }">${item.correct}/${item.total} · ${score}%</span>
          <time datetime="${esc(item.date)}">${esc(timeAgo(item.date))}</time>
        </div>`;
      })
      .join("")}
  </div>
  <p class="tiny muted" style="margin-top:10px">Lifetime accuracy: ${
    average === null ? "—" : `${average}%`
  }.</p>`;
}

function render() {
  const state = getState();
  const words = index.words;
  const stats = computeStats(words);
  const streak = getStreak();
  const storage = getStorageInfo();
  const days = recentDayKeys(14);
  const activity = days.reduce((acc, key) => {
    acc[key] = getActivity(key);
    return acc;
  }, {});
  const activeDays = days.filter((key) => {
    const entry = activity[key];
    return entry.learned + entry.reviewed + entry.quiz > 0;
  }).length;
  const newCount = getBucketList(words, "new").length;

  root.innerHTML = `
    <div class="progress-stats">
      ${statTile({
        value: stats.learned,
        label: "Words learned",
        hint: `${stats.percent}% of the library`,
        accent: true,
      })}
      ${statTile({
        value: stats.mastered,
        label: "Mastered",
        hint: "60-day interval",
      })}
      ${statTile({
        value: stats.due,
        label: "Due now",
        hint: stats.due ? "ready for review" : "queue clear",
      })}
      ${statTile({
        value: streak.current,
        label: "Day streak",
        hint: streak.todayActive ? "active today" : "not yet today",
      })}
    </div>

    <div class="progress-grid">
      <div class="stack">
        <section class="chart-card" aria-labelledby="activity-title">
          <div class="chart-head">
            <div>
              <h2 id="activity-title">Learning activity</h2>
              <p>The last 14 days · ${activeDays} active ${
                activeDays === 1 ? "day" : "days"
              }</p>
            </div>
            <div class="legend" aria-hidden="true">
              <span><i></i> Learned</span>
              <span><i class="legend--review"></i> Reviewed</span>
              <span><i class="legend--quiz"></i> Quiz answers</span>
            </div>
          </div>
          ${activityChart(days, activity)}
        </section>

        <section class="chart-card" aria-labelledby="mastery-title">
          <div class="chart-head">
            <div>
              <h2 id="mastery-title">Review schedule</h2>
              <p>Where every word currently sits.</p>
            </div>
          </div>
          <div class="mastery-list">
            ${masteryBar("Not started", newCount, stats.total)}
            ${masteryBar(
              "Learning · 1–3 days",
              stats.learning,
              stats.total,
              "mastery--learning"
            )}
            ${masteryBar(
              "In review · 7–30 days",
              stats.review,
              stats.total,
              "mastery--review"
            )}
            ${masteryBar(
              "Mastered · 60 days",
              stats.mastered,
              stats.total,
              "mastery--mastered"
            )}
          </div>
          <p class="tiny muted" style="margin-top:14px">
            ${formatNumber(stats.difficult)} ${
              stats.difficult === 1 ? "word is" : "words are"
            } marked difficult. ${formatNumber(stats.bookmarked)} bookmarked.
          </p>
        </section>

        <section class="chart-card" aria-labelledby="coverage-title">
          <div class="chart-head">
            <div>
              <h2 id="coverage-title">Coverage by category</h2>
              <p>Learned words against the whole category.</p>
            </div>
          </div>
          ${categoryBreakdown(words, state)}
        </section>

        <section class="chart-card" aria-labelledby="quiz-title">
          <div class="chart-head">
            <div>
              <h2 id="quiz-title">Quiz history</h2>
              <p>Saved locally after every completed quiz.</p>
            </div>
            <a class="link-arrow" href="practice.html">Practice ${icon(
              "arrowRight",
              14
            )}</a>
          </div>
          ${quizHistoryHTML()}
        </section>
      </div>

      <div class="home-side">
        <section class="chart-card" aria-labelledby="due-title">
          <div class="chart-head">
            <div>
              <h2 id="due-title">Due now</h2>
              <p>${formatNumber(stats.due)} waiting.</p>
            </div>
          </div>
          ${dueList(words)}
          <a class="btn btn--primary btn--block btn--sm" style="margin-top:14px" href="revision.html">
            ${icon("repeat", 15)} Open revision
          </a>
        </section>

        <section class="chart-card" aria-labelledby="difficult-title">
          <div class="chart-head">
            <div>
              <h2 id="difficult-title">Difficult words</h2>
              <p>Words that need another pass.</p>
            </div>
          </div>
          ${difficultList(words)}
        </section>

        <section class="chart-card" aria-labelledby="quality-title">
          <div class="chart-head">
            <div>
              <h2 id="quality-title">Data quality</h2>
              <p>An honest view of the database.</p>
            </div>
          </div>
          ${qualityReport(words)}
        </section>

        <section class="chart-card" aria-labelledby="storage-title">
          <div class="chart-head">
            <div>
              <h2 id="storage-title">Your data</h2>
              <p>Stored in this browser only.</p>
            </div>
          </div>
          <div class="progress-label">
            <span>${formatNumber(storage.kilobytes)} KB used</span>
            <span>${storage.percent}% of 5 MB</span>
          </div>
          <div class="storage-bar"><i style="width:${Math.max(
            1,
            storage.percent
          )}%"></i></div>
          <div class="btn-group" style="margin-top:14px">
            <button type="button" class="btn btn--secondary btn--sm" data-action="settings">
              ${icon("download", 14)} Export or import
            </button>
          </div>
          <p class="tiny muted" style="margin-top:10px">
            ${formatNumber(state.quizHistory.length)} quizzes · ${formatNumber(
              Object.keys(state.words).length
            )} tracked words · ${esc(todayKey())}
          </p>
        </section>
      </div>
    </div>

    <p class="tiny muted" style="margin-top:24px;text-align:center">
      Library coverage: ${formatNumber(stats.total)} words ·
      ${percent(stats.learned, stats.total)}% learned ·
      ${formatNumber(stats.remaining)} still to meet.
    </p>
  `;

  root.setAttribute("aria-busy", "false");
}

let index = null;

async function init() {
  try {
    index = await loadIndex();
    if (!index.words.length) {
      root.innerHTML = emptyState({
        iconName: "chart",
        title: "No vocabulary data",
        text: "Build the vocabulary index before tracking progress.",
      });
      root.setAttribute("aria-busy", "false");
      return;
    }
    render();
  } catch (error) {
    console.error(error);
    root.innerHTML = errorView(error);
    root.setAttribute("aria-busy", "false");
  }
}

init();
