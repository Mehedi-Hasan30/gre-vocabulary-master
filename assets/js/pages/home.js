/**
 * Dashboard.
 *
 * Shows real numbers only: words in the database, words learned, words due,
 * today's plan, the current streak and genuinely recent activity.
 */

import { addDays, formatLongDate, timeAgo, todayKey, weekdayShort } from "../core/dates.js";
import { loadIndex } from "../core/data.js";
import {
  computeStats,
  ensureDaily,
  getActivity,
  getDueList,
  getRecentIds,
  getSettings,
  getStreak,
  getWordState,
} from "../core/state.js";
import { mountShell } from "../shell.js";
import {
  emptyState,
  errorView,
  progressRing,
  statTile,
  wordHref,
} from "../ui/components.js";
import { esc, formatNumber } from "../ui/dom.js";
import { icon } from "../ui/icons.js";

mountShell({ active: "home" });

const root = document.getElementById("home-root");

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function planRow(word, position, completed, current) {
  const stateClass = completed
    ? "plan-row__state--done"
    : current
      ? "plan-row__state--now"
      : "";
  const iconName = completed ? "check" : "chevronRight";
  return `<a class="plan-row" href="${wordHref(word.id)}">
    <span class="plan-row__num">${String(position).padStart(2, "0")}</span>
    <span class="plan-row__body">
      <span class="plan-row__word">${esc(word.word)}</span>
      <span class="plan-row__meta">${esc(word.englishMeaning)}</span>
    </span>
    <span class="plan-row__state ${stateClass}">${icon(iconName, 16)}</span>
  </a>`;
}

function recentRow(word, state) {
  const action = state.learned
    ? "Marked learned"
    : state.bookmarked
      ? "Bookmarked"
      : "Viewed";
  const iconName = state.learned ? "checkCircle" : state.bookmarked ? "bookmark" : "eye";
  const stamp = state.learnedAt || state.viewedAt;
  return `<a class="recent-row" href="${wordHref(word.id)}">
    <span class="recent-row__icon">${icon(iconName, 15)}</span>
    <span class="recent-row__body">
      <span class="recent-row__word">${esc(word.word)}</span>
      <span class="recent-row__action">${action}</span>
    </span>
    <time datetime="${esc(stamp || "")}">${esc(timeAgo(stamp))}</time>
  </a>`;
}

async function render() {
  try {
    const index = await loadIndex();
    const words = index.words;
    const stats = computeStats(words);
    const settings = getSettings();
    const daily = ensureDaily(words, settings.dailyTarget);
    const streak = getStreak();
    const due = getDueList(words, 5);

    const planWords = daily.ids
      .map((id) => index.byId.get(id))
      .filter(Boolean);
    const completed = new Set(daily.completed);
    const doneCount = planWords.filter((word) => completed.has(word.id)).length;
    const planPercent = planWords.length
      ? Math.round((doneCount / planWords.length) * 100)
      : 0;
    const currentId = daily.ids[daily.index];
    const remainingToday = Math.max(0, planWords.length - doneCount);

    let lead;
    if (!words.length) {
      lead =
        "The vocabulary library is empty. Add word files, then run the data build script.";
    } else if (daily.finished) {
      lead = `Today's plan is complete. ${
        stats.due
          ? `${stats.due} ${stats.due === 1 ? "word is" : "words are"} ready for revision.`
          : "Nothing is due for revision yet — your next reviews will arrive on schedule."
      }`;
    } else if (!stats.learned) {
      lead = `A calm place to build a GRE vocabulary. Today's plan has ${planWords.length} words, chosen from ${formatNumber(
        stats.total
      )} in the library.`;
    } else {
      lead = `You have ${remainingToday} ${
        remainingToday === 1 ? "word" : "words"
      } left in today's plan${
        stats.due
          ? ` and ${stats.due} ${stats.due === 1 ? "word" : "words"} due for revision`
          : ""
      }.`;
    }

    const recent = getRecentIds(5)
      .map((id) => ({ word: index.byId.get(id), state: getWordState(id) }))
      .filter((item) => item.word);

    const streakDays = Array.from({ length: 7 }, (_, offset) => ({
      key: addDays(todayKey(), offset - 6),
    }));

    const activity = (key) => {
      const entry = getActivity(key);
      return entry.learned + entry.reviewed + entry.quiz;
    };

    root.innerHTML = `
      <section class="hero">
        <div class="hero__copy">
          <span class="eyebrow">${esc(formatLongDate(todayKey()))}</span>
          <h1>${greeting()}.</h1>
          <p class="hero__lead">${esc(lead)}</p>
          <div class="btn-group">
            <a class="btn btn--primary btn--lg" href="pages/daily.html">
              ${daily.finished ? "Open today's plan" : "Continue learning"}
              ${icon("arrowRight")}
            </a>
            <a class="btn btn--secondary btn--lg" href="pages/revision.html">
              ${icon("repeat")} Review due${
                stats.due ? ` (${formatNumber(stats.due)})` : ""
              }
            </a>
          </div>
        </div>
        <aside class="hero__panel" aria-label="Overall progress">
          <div class="hero__ring-row">
            ${progressRing(stats.percent, { caption: "of library" })}
            <div class="hero__ring-copy">
              <h2>${formatNumber(stats.learned)} of ${formatNumber(
                stats.total
              )} words</h2>
              <p>${formatNumber(stats.remaining)} still to meet · ${formatNumber(
                stats.mastered
              )} mastered</p>
            </div>
          </div>
          <div class="hero__panel-foot">
            <span>Daily target</span>
            <strong>${settings.dailyTarget} words</strong>
          </div>
        </aside>
      </section>

      <div class="stats-row">
        ${statTile({
          value: stats.total,
          label: "Total words",
          hint: "in the library",
        })}
        ${statTile({
          value: stats.learned,
          label: "Learned",
          hint: `${stats.percent}% complete`,
          accent: true,
        })}
        ${statTile({
          value: stats.due,
          label: "Due today",
          hint: due.length ? "ready for revision" : "nothing overdue",
        })}
        ${statTile({
          value: streak.current,
          label: "Day streak",
          hint: streak.todayActive ? "active today" : "study today to extend",
        })}
      </div>

      <div class="home-grid">
        <div class="stack">
          <section class="card" aria-labelledby="today-title">
            <div class="card-head">
              <div>
                <h2 id="today-title">Today's plan</h2>
                <p>${doneCount} of ${planWords.length} complete · ${
                  settings.dailyTarget
                } word target</p>
              </div>
              <a class="link-arrow" href="pages/daily.html">Open plan ${icon(
                "arrowRight",
                15
              )}</a>
            </div>
            <div class="progress" aria-hidden="true">
              <div class="progress__bar" style="width:${planPercent}%"></div>
            </div>
            ${
              planWords.length
                ? `<div class="plan-list" style="margin-top:12px">
                    ${planWords
                      .slice(0, 6)
                      .map((word, position) =>
                        planRow(
                          word,
                          position + 1,
                          completed.has(word.id),
                          word.id === currentId
                        )
                      )
                      .join("")}
                  </div>
                  <div class="card-foot row row--between">
                    <span class="tiny muted">${
                      remainingToday
                        ? `${remainingToday} ${
                            remainingToday === 1 ? "word" : "words"
                          } remaining`
                        : "All words marked learned"
                    }</span>
                    <a class="btn btn--primary btn--sm" href="pages/daily.html">${
                      daily.finished ? "Review plan" : "Continue"
                    }</a>
                  </div>`
                : emptyState({
                    iconName: "library",
                    title: "No words available",
                    text: "Run the data build script to create the vocabulary index.",
                  })
            }
          </section>

          <section class="card" aria-labelledby="recent-title">
            <div class="card-head">
              <div>
                <h2 id="recent-title">Recent activity</h2>
                <p>Words you viewed or studied most recently.</p>
              </div>
              <a class="link-arrow" href="pages/library.html">Library ${icon(
                "arrowRight",
                15
              )}</a>
            </div>
            ${
              recent.length
                ? `<div class="recent-list">${recent
                    .map((item) => recentRow(item.word, item.state))
                    .join("")}</div>`
                : emptyState({
                    iconName: "eye",
                    title: "Nothing viewed yet",
                    text: "Open a word from the library or start today's plan. Your recent words will appear here.",
                    action:
                      '<a class="btn btn--primary btn--sm" href="pages/library.html">Browse the library</a>',
                  })
            }
          </section>
        </div>

        <div class="home-side">
          <section class="card due-card" aria-labelledby="due-title">
            <div class="card-head">
              <div>
                <h2 id="due-title">Revision</h2>
                <p>Spaced repetition keeps words alive.</p>
              </div>
              ${icon("repeat", 18)}
            </div>
            <div class="due-card__num">${formatNumber(stats.due)}</div>
            <div class="due-card__label">${
              stats.due === 1 ? "word due today" : "words due today"
            }</div>
            <p class="small muted" style="margin-top:10px">
              ${
                stats.due
                  ? `Oldest due: ${esc(due[0]?.word.word || "")}. Review before the memory fades.`
                  : "No reviews waiting. New words enter the schedule one day after you learn them."
              }
            </p>
            <a class="btn ${
              stats.due ? "btn--primary" : "btn--secondary"
            } btn--block" style="margin-top:16px" href="pages/revision.html">
              ${stats.due ? "Start review" : "View schedule"}
            </a>
          </section>

          <section class="card" aria-labelledby="streak-title">
            <div class="card-head">
              <div>
                <h2 id="streak-title">Consistency</h2>
                <p>${streak.current} day${
                  streak.current === 1 ? "" : "s"
                } in a row.</p>
              </div>
              ${icon("flame", 18)}
            </div>
            <div class="streak-dots" aria-hidden="true">
              ${streakDays
                .map(({ key }) => {
                  const active = activity(key) > 0;
                  const isToday = key === todayKey();
                  return `<span class="streak-dot ${active ? "streak-dot--on" : ""} ${
                    isToday ? "streak-dot--today" : ""
                  }" title="${esc(key)}">${esc(
                    weekdayShort(key).charAt(0)
                  )}</span>`;
                })
                .join("")}
            </div>
            <p class="tiny muted" style="margin-top:10px">
              ${
                streak.todayActive
                  ? "Today counts. Keep the chain going tomorrow."
                  : "Learn or review one word today to keep your streak."
              }
            </p>
          </section>

          <section class="card" aria-labelledby="quick-title">
            <div class="card-head">
              <div>
                <h2 id="quick-title">Quick actions</h2>
              </div>
            </div>
            <div class="quick-grid">
              <a class="quick-link" href="pages/practice.html">
                ${icon("target")}<strong>Practice</strong><span>Seven quiz modes</span>
              </a>
              <a class="quick-link" href="pages/library.html">
                ${icon("library")}<strong>Library</strong><span>Search ${formatNumber(
                  stats.total
                )} words</span>
              </a>
              <a class="quick-link" href="pages/revision.html">
                ${icon("repeat")}<strong>Revision</strong><span>Due and difficult</span>
              </a>
              <a class="quick-link" href="pages/progress.html">
                ${icon("chart")}<strong>Progress</strong><span>Your history</span>
              </a>
            </div>
          </section>
        </div>
      </div>
    `;
    root.setAttribute("aria-busy", "false");
  } catch (error) {
    console.error(error);
    root.innerHTML = errorView(error);
    root.setAttribute("aria-busy", "false");
  }
}

render();
