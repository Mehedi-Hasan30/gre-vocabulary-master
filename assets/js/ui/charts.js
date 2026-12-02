/**
 * Tiny, dependency-free chart helpers.
 * The activity chart is a stacked bar chart made of divs, so it stays crisp on
 * every screen and needs no canvas or chart library.
 */

import { shortDayLabel, weekdayShort } from "../core/dates.js";
import { esc, formatNumber } from "./dom.js";

export function activityChart(days, activity) {
  const rows = days.map((key) => {
    const entry = activity[key] || { learned: 0, reviewed: 0, quiz: 0 };
    return {
      key,
      learned: Number(entry.learned) || 0,
      reviewed: Number(entry.reviewed) || 0,
      quiz: Number(entry.quiz) || 0,
    };
  });

  const totals = rows.map((row) => row.learned + row.reviewed + row.quiz);
  const max = Math.max(1, ...totals);
  const sum = totals.reduce((acc, value) => acc + value, 0);

  const columns = rows
    .map((row) => {
      const height = (value) => (value / max) * 100;
      const title = `${shortDayLabel(row.key)}: ${row.learned} learned, ${
        row.reviewed
      } reviews, ${row.quiz} quiz answers`;
      return `<div class="bar-col" title="${esc(title)}">
        ${
          row.quiz
            ? `<div class="bar-seg bar-seg--quiz" style="height:${height(
                row.quiz
              ).toFixed(2)}%"></div>`
            : ""
        }
        ${
          row.reviewed
            ? `<div class="bar-seg bar-seg--review" style="height:${height(
                row.reviewed
              ).toFixed(2)}%"></div>`
            : ""
        }
        ${
          row.learned
            ? `<div class="bar-seg" style="height:${height(
                row.learned
              ).toFixed(2)}%"></div>`
            : ""
        }
      </div>`;
    })
    .join("");

  const labels = rows
    .map((row) => {
      const date = new Date(`${row.key}T12:00:00`);
      return `<span title="${esc(weekdayShort(row.key))}">${date.getDate()}</span>`;
    })
    .join("");

  const table = `<table class="sr-only">
    <caption>Daily learning activity for the last ${rows.length} days</caption>
    <thead><tr><th>Date</th><th>Learned</th><th>Reviewed</th><th>Quiz answers</th></tr></thead>
    <tbody>${rows
      .map(
        (row) =>
          `<tr><td>${esc(row.key)}</td><td>${row.learned}</td><td>${row.reviewed}</td><td>${row.quiz}</td></tr>`
      )
      .join("")}</tbody>
  </table>`;

  return `<div class="bars" role="img" aria-label="Activity chart: ${formatNumber(
    sum
  )} total actions across the last ${rows.length} days. Details are available in the data table below.">
      ${columns}
    </div>
    <div class="bar-labels" aria-hidden="true">${labels}</div>
    ${table}`;
}

/** Horizontal completion bar for one mastery bucket. */
export function masteryBar(label, count, total, tone = "") {
  const width = total ? Math.min(100, Math.round((count / total) * 100)) : 0;
  return `<div class="mastery-row">
    <div class="mastery-row__top"><span>${esc(label)}</span><strong>${formatNumber(
    count
  )}</strong></div>
    <div class="mastery-row__bar"><i class="${tone}" style="width:${width}%"></i></div>
  </div>`;
}
