/**
 * Reusable UI pieces.
 *
 * Components return HTML strings so pages can compose them cheaply. All
 * database text passes through `esc()` before it reaches innerHTML.
 */

import { appBase } from "../core/data.js";
import { isBookmarked, isLearned } from "../core/state.js";
import { capitalize, esc, formatNumber } from "./dom.js";
import { icon } from "./icons.js";

export function wordHref(id) {
  return `${appBase()}/pages/word.html?id=${encodeURIComponent(id)}`;
}

export function difficultyBadge(level) {
  const key = String(level || "").toLowerCase();
  return `<span class="badge badge--${esc(key)}">${esc(level || "Unknown")}</span>`;
}

export function greBadge(level) {
  const key = String(level || "").toLowerCase();
  const short =
    level === "High" ? "GRE High" : level === "Medium" ? "GRE Med" : "GRE Low";
  return `<span class="badge badge--${esc(key)}" title="GRE relevance: ${esc(
    level || "unknown"
  )}">${short}</span>`;
}

export function statusBadge(status) {
  const labels = {
    new: "New",
    learning: "Learning",
    review: "In review",
    mastered: "Mastered",
    difficult: "Difficult",
  };
  const tones = {
    new: "neutral",
    learning: "intermediate",
    review: "high",
    mastered: "beginner",
    difficult: "danger",
  };
  return `<span class="badge badge--${tones[status] || "neutral"}">${esc(
    labels[status] || status
  )}</span>`;
}

export function statTile({ value, label, hint = "", accent = false }) {
  return `<div class="stat${accent ? " stat--accent" : ""}">
    <span class="stat__value">${esc(formatNumber(value))}</span>
    <span class="stat__label">${esc(label)}</span>
    ${hint ? `<span class="stat__hint">${esc(hint)}</span>` : ""}
  </div>`;
}

export function progressRing(value, { caption = "Complete", size = 104 } = {}) {
  const safe = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - safe / 100);
  return `<div class="ring" style="width:${size}px;height:${size}px" role="img" aria-label="${safe}% ${esc(
    caption
  )}">
    <svg viewBox="0 0 ${size} ${size}">
      <circle class="ring__track" cx="${size / 2}" cy="${size / 2}" r="${radius}"/>
      <circle class="ring__value" cx="${size / 2}" cy="${size / 2}" r="${radius}"
        stroke-dasharray="${circumference.toFixed(2)}"
        stroke-dashoffset="${offset.toFixed(2)}"/>
    </svg>
    <div class="ring__label">
      <span class="ring__num">${safe}%</span>
      <span class="ring__cap">${esc(caption)}</span>
    </div>
  </div>`;
}

export function wordCard(word, options = {}) {
  const id = word.id;
  const bookmarked = options.bookmarked ?? isBookmarked(id);
  const learned = options.learned ?? isLearned(id);
  return `<article class="word-card" data-id="${esc(id)}">
    <div class="word-card__top">
      <div class="word-card__heading">
        <a class="word-card__word" href="${wordHref(id)}">${esc(word.word)}</a>
        <span class="word-card__ipa">${esc(word.pronunciation || "IPA unavailable")}</span>
      </div>
      <div class="word-card__actions">
        <button type="button" class="toggle-btn toggle-btn--gold" data-bookmark="${esc(
          id
        )}" aria-pressed="${bookmarked}" aria-label="${
          bookmarked ? "Remove bookmark for" : "Bookmark"
        } ${esc(word.word)}" title="${
          bookmarked ? "Remove bookmark" : "Bookmark"
        }">${icon("bookmark")}</button>
        <button type="button" class="icon-btn" data-speak="${esc(
          word.word
        )}" aria-label="Pronounce ${esc(word.word)}" title="Pronounce">${icon(
    "volume"
  )}</button>
      </div>
    </div>
    <p class="word-card__meaning">${esc(word.englishMeaning)}</p>
    <div class="word-card__foot">
      <div class="word-card__meta">
        ${difficultyBadge(word.difficulty)}
        ${greBadge(word.greRelevance)}
      </div>
      <button type="button" class="state-btn${learned ? " is-on" : ""}" data-learned="${esc(
        id
      )}" aria-pressed="${learned}">
        ${icon("checkCircle")}<span data-learned-label>${
          learned ? "Learned" : "Mark learned"
        }</span>
      </button>
    </div>
  </article>`;
}

/** Update every bookmark/learned control for one word after a state change. */
export function syncWordControls(id) {
  const bookmarked = isBookmarked(id);
  document.querySelectorAll(`[data-bookmark="${CSS.escape(id)}"]`).forEach(
    (button) => {
      button.setAttribute("aria-pressed", String(bookmarked));
      button.setAttribute(
        "aria-label",
        `${bookmarked ? "Remove bookmark for" : "Bookmark"} ${id}`
      );
      button.title = bookmarked ? "Remove bookmark" : "Bookmark";
    }
  );

  const learned = isLearned(id);
  document.querySelectorAll(`[data-learned="${CSS.escape(id)}"]`).forEach(
    (button) => {
      button.setAttribute("aria-pressed", String(learned));
      button.classList.toggle("is-on", learned);
      const label = button.querySelector("[data-learned-label]");
      if (label) label.textContent = learned ? "Learned" : "Mark learned";
    }
  );
}

export function emptyState({
  iconName = "bookOpen",
  title = "Nothing here yet",
  text = "",
  action = "",
} = {}) {
  return `<div class="empty">
    <div class="empty__icon">${icon(iconName, 22)}</div>
    <h3>${esc(title)}</h3>
    ${text ? `<p>${esc(text)}</p>` : ""}
    ${action}
  </div>`;
}

export function skeletonCards(count = 6) {
  return Array.from(
    { length: count },
    () => '<div class="skeleton skeleton-card"></div>'
  ).join("");
}

export function errorView(error, { retry = true } = {}) {
  const message = error?.message || String(error || "Unknown error");
  return `<div class="empty" role="alert">
    <div class="empty__icon">${icon("alert", 22)}</div>
    <h3>The vocabulary data could not load</h3>
    <p>${esc(message)}</p>
    <div class="notice notice--warn" style="text-align:left;max-width:560px">
      ${icon("info")}
      <div>
        <strong>Run the app through the local server.</strong>
        <div class="small" style="margin-top:4px">
          Open a terminal in the project folder and run:
        </div>
        <pre class="code-block">node scripts/serve.js</pre>
        <div class="small">Then open <code>http://localhost:4173</code>.</div>
      </div>
    </div>
    ${retry ? '<button type="button" class="btn btn--primary" onclick="location.reload()">Reload</button>' : ""}
  </div>`;
}

export function toast(message, tone = "default") {
  let region = document.getElementById("toast-region");
  if (!region) {
    region = document.createElement("div");
    region.id = "toast-region";
    region.className = "toast-region";
    region.setAttribute("aria-live", "polite");
    region.setAttribute("aria-atomic", "true");
    document.body.append(region);
  }
  const iconName =
    tone === "success"
      ? "checkCircle"
      : tone === "error"
        ? "alert"
        : tone === "gold"
          ? "star"
          : "info";
  const node = document.createElement("div");
  node.className = `toast toast--${tone}`;
  node.setAttribute("role", "status");
  node.innerHTML = `${icon(iconName)}<span>${esc(message)}</span>`;
  region.append(node);
  window.setTimeout(() => {
    node.classList.add("is-leaving");
    window.setTimeout(() => node.remove(), 220);
  }, 2800);
}

/**
 * Accessible confirmation dialog. Returns a Promise<boolean>.
 * @returns {Promise<boolean>}
 */
export function confirmDialog({
  title = "Are you sure?",
  message = "",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
} = {}) {
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.innerHTML = `<div class="dialog-card">
      <div class="dialog-head">
        <div>
          <h2>${esc(title)}</h2>
          ${message ? `<p>${esc(message)}</p>` : ""}
        </div>
        <button type="button" class="dialog-close" data-cancel aria-label="Close">${icon(
          "x"
        )}</button>
      </div>
      <div class="dialog-foot">
        <button type="button" class="btn btn--secondary" data-cancel>${esc(
          cancelLabel
        )}</button>
        <button type="button" class="btn ${
          danger ? "btn--danger" : "btn--primary"
        }" data-confirm>${esc(confirmLabel)}</button>
      </div>
    </div>`;
    document.body.append(dialog);

    const finish = (value) => {
      dialog.close();
      dialog.remove();
      resolve(value);
    };

    dialog.querySelectorAll("[data-cancel]").forEach((button) => {
      button.addEventListener("click", () => finish(false));
    });
    dialog.querySelector("[data-confirm]").addEventListener("click", () => {
      finish(true);
    });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      finish(false);
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) finish(false);
    });

    dialog.showModal();
    dialog.querySelector("[data-confirm]").focus();
  });
}

/** Highlight the headword inside an example sentence, safely. */
export function highlightWord(text, word) {
  const escaped = esc(text);
  const safeWord = String(word || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!safeWord) return escaped;
  try {
    const pattern = new RegExp(`\\b(${safeWord}\\w*)\\b`, "gi");
    return escaped.replace(pattern, '<mark class="mark">$1</mark>');
  } catch {
    return escaped;
  }
}

export function speakButton(text, label = "Listen") {
  return `<button type="button" class="speak-btn" data-speak="${esc(
    text
  )}" aria-label="Pronounce ${esc(text)}">${icon("volume")}<span>${esc(
    label
  )}</span></button>`;
}

export function synonymChips(items) {
  if (!items?.length) return "";
  return `<div class="chip-row">${items
    .map(
      (item) =>
        `<a class="chip" href="${appBase()}/pages/library.html?q=${encodeURIComponent(
          item
        )}">${esc(item)}</a>`
    )
    .join("")}</div>`;
}

export function capitalizeWord(word) {
  return capitalize(word);
}
