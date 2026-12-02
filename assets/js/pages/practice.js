/**
 * Practice page.
 *
 * Seven quiz modes, all generated locally from the curated database. Answers
 * are checked immediately, explained, and the finished quiz is saved to the
 * local quiz history.
 */

import { loadIndex } from "../core/data.js";
import { generateQuiz, QUIZ_MODES, quizModeLabel } from "../core/quiz.js";
import {
  addQuizResult,
  getQuizAverage,
  getQuizHistory,
  getWordState,
} from "../core/state.js";
import { mountShell } from "../shell.js";
import {
  emptyState,
  errorView,
  toast,
} from "../ui/components.js";
import { esc, formatNumber } from "../ui/dom.js";
import { icon } from "../ui/icons.js";

mountShell({ active: "practice" });

const root = document.getElementById("practice-root");
const COUNTS = [5, 10, 15, 20];
const LETTERS = ["A", "B", "C", "D", "E"];

let index = null;
let mode = null;
let quiz = null;
let cursor = 0;
let answers = [];
let selected = null;
let checked = false;
let startedAt = 0;
let questionStartedAt = 0;
let activeCount = 10;

function modeCard(item) {
  const available = item.id === "mixed" || countForMode(item.id) > 0;
  return `<button type="button" class="mode-card" data-mode="${item.id}" ${
    available ? "" : "disabled"
  }>
    <span class="mode-card__icon">${icon(item.icon)}</span>
    <strong>${esc(item.label)}</strong>
    <span>${esc(item.description)}</span>
    <span class="mode-card__meta">${
      available ? `${formatNumber(countForMode(item.id))} questions possible` : "Needs more words"
    }</span>
  </button>`;
}

/** A rough, honest estimate: only modes with enough data can build a quiz. */
function countForMode(id) {
  if (!index) return 0;
  const words = index.words;
  if (id === "synonym") return words.filter((word) => word.synonyms.length).length;
  if (id === "antonym") return words.filter((word) => word.antonyms.length).length;
  if (id === "fill-blank" || id === "sentence-completion") {
    return words.filter(
      (word) =>
        word.example &&
        word.example.toLowerCase().includes(word.word.toLowerCase())
    ).length;
  }
  return words.length;
}

function renderHome() {
  const history = getQuizHistory(6);
  const average = getQuizAverage();
  const learned = index.words.filter((word) => getWordState(word.id).learned).length;

  root.innerHTML = `<div class="quiz-shell">
    <section class="card" aria-labelledby="practice-intro">
      <div class="card-head">
        <div>
          <h2 id="practice-intro">Choose a practice mode</h2>
          <p>Questions come from the ${formatNumber(
            index.total
          )}-word library. ${formatNumber(learned)} ${
            learned === 1 ? "word is" : "words are"
          } marked learned.</p>
        </div>
        <div class="segmented" role="group" aria-label="Number of questions">
          ${COUNTS.map(
            (count) =>
              `<button type="button" data-count="${count}" aria-pressed="${
                count === activeCount
              }">${count}</button>`
          ).join("")}
        </div>
      </div>

      <div class="mode-grid">
        ${QUIZ_MODES.map(modeCard).join("")}
      </div>
    </section>

    <div class="home-grid" style="margin-top:20px">
      <section class="chart-card" aria-labelledby="quiz-history-title">
        <div class="chart-head">
          <div>
            <h2 id="quiz-history-title">Recent quizzes</h2>
            <p>${
              average === null
                ? "No quizzes yet. Your scores will appear here."
                : `Lifetime accuracy: ${average}% across ${formatNumber(
                    getQuizHistory(100).length
                  )} quizzes.`
            }</p>
          </div>
        </div>
        ${
          history.length
            ? `<div class="history-list">${history
                .map((item) => {
                  const percent = item.total
                    ? Math.round((item.correct / item.total) * 100)
                    : 0;
                  return `<div class="history-row">
                    <span class="history-row__mode">${esc(
                      quizModeLabel(item.mode)
                    )}</span>
                    <span class="history-row__score ${
                      percent < 50 ? "history-row__score--low" : ""
                    }">${item.correct}/${item.total} · ${percent}%</span>
                    <time datetime="${esc(item.date)}">${esc(
                      new Date(item.date).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })
                    )}</time>
                  </div>`;
                })
                .join("")}</div>`
            : emptyState({
                iconName: "target",
                title: "No quiz history yet",
                text: "Pick a mode above. Each quiz takes one to three minutes.",
              })
        }
      </section>

      <section class="card" aria-labelledby="practice-tips">
        <div class="card-head">
          <div>
            <h2 id="practice-tips">How practice works</h2>
            <p>Small, honest tests beat re-reading.</p>
          </div>
        </div>
        <ul class="stack" style="list-style:none;padding:0;margin:0;gap:12px">
          <li class="small muted">Every answer is checked instantly and explained.</li>
          <li class="small muted">Distractors are real words from the database, never invented.</li>
          <li class="small muted">A word you answer wrongly is listed at the end so you can revisit it.</li>
          <li class="small muted">Quiz scores are stored in this browser with the rest of your progress.</li>
        </ul>
      </section>
    </div>
  </div>`;

  root.querySelectorAll("[data-count]").forEach((button) => {
    button.addEventListener("click", () => {
      activeCount = Number(button.dataset.count);
      root.querySelectorAll("[data-count]").forEach((item) => {
        item.setAttribute(
          "aria-pressed",
          String(Number(item.dataset.count) === activeCount)
        );
      });
    });
  });

  root.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => startQuiz(button.dataset.mode));
  });

  root.setAttribute("aria-busy", "false");
}

function startQuiz(nextMode) {
  const count = Math.min(activeCount, 20);
  const result = generateQuiz(index.words, {
    mode: nextMode,
    count,
    seed: (Date.now() ^ (count * 7919)) >>> 0,
  });

  if (!result.questions.length) {
    toast("Not enough complete entries for that mode yet", "error");
    return;
  }

  mode = nextMode;
  quiz = result;
  cursor = 0;
  answers = [];
  selected = null;
  checked = false;
  startedAt = Date.now();
  questionStartedAt = Date.now();
  renderQuestion();
}

function optionClass(position) {
  if (!checked) return "";
  const question = quiz.questions[cursor];
  if (position === question.correctIndex) return "is-correct";
  if (position === selected) return "is-wrong";
  return "is-dimmed";
}

function renderQuestion() {
  const question = quiz.questions[cursor];
  const total = quiz.questions.length;
  const percent = Math.round((cursor / total) * 100);
  const promptIsWord = question.promptKind === "word";
  const promptIsSentence = question.promptKind === "sentence";
  const correct = checked && selected === question.correctIndex;

  root.innerHTML = `<div class="quiz-shell">
    <div class="quiz-top">
      <button type="button" class="btn btn--ghost btn--sm" id="quit-quiz">
        ${icon("arrowLeft")} Leave quiz
      </button>
      <span>${esc(quizModeLabel(mode))} · ${cursor + 1} of ${total}</span>
    </div>
    <div class="quiz-progress">
      <div class="progress" aria-hidden="true"><div class="progress__bar" style="width:${percent}%"></div></div>
      <span class="tiny muted">${percent}%</span>
    </div>

    <section class="quiz-card" aria-labelledby="quiz-question">
      <div class="quiz-kicker">${esc(question.instruction)}</div>
      <h2
        class="quiz-question ${promptIsWord ? "quiz-question--word" : ""}"
        id="quiz-question"
      >${esc(question.prompt)}</h2>
      ${
        promptIsSentence
          ? '<p class="quiz-context">The missing word is a real headword from the library.</p>'
          : question.mode === "meaning-word"
            ? '<p class="quiz-context">Choose the word that matches this definition.</p>'
            : ""
      }

      <div class="quiz-options" role="group" aria-label="Answer choices">
        ${question.options
          .map(
            (option, position) => `<button
              type="button"
              class="quiz-option ${optionClass(position)}"
              data-option="${position}"
              aria-pressed="${selected === position}"
              ${checked ? "disabled" : ""}
            >
              <span class="quiz-option__key">${LETTERS[position]}</span>
              <span>${esc(option)}</span>
            </button>`
          )
          .join("")}
      </div>

      ${
        checked
          ? `<div class="quiz-feedback ${
              correct ? "quiz-feedback--correct" : "quiz-feedback--wrong"
            }" role="status">
              <h3>${icon(correct ? "checkCircle" : "alert")} ${
                correct ? "Correct" : "Not quite"
              }</h3>
              <p>${esc(question.explanation)}</p>
              <p style="margin-top:8px"><strong>${esc(
                question.word
              )}</strong> · ${esc(question.bengali)}</p>
            </div>`
          : ""
      }

      <div class="quiz-actions">
        <a class="btn btn--ghost btn--sm" href="word.html?id=${encodeURIComponent(
          question.wordId
        )}">Open full entry ${icon("external", 13)}</a>
        ${
          checked
            ? `<button type="button" class="btn btn--primary" id="next-question">${
                cursor >= total - 1 ? "See results" : "Next question"
              } ${icon("arrowRight")}</button>`
            : `<button type="button" class="btn btn--primary" id="check-answer" ${
                selected === null ? "disabled" : ""
              }>Check answer</button>`
        }
      </div>
    </section>
  </div>`;

  root.querySelectorAll("[data-option]").forEach((button) => {
    button.addEventListener("click", () => {
      if (checked) return;
      selected = Number(button.dataset.option);
      root.querySelectorAll("[data-option]").forEach((item) => {
        item.setAttribute(
          "aria-pressed",
          String(Number(item.dataset.option) === selected)
        );
      });
      const check = document.getElementById("check-answer");
      if (check) check.disabled = false;
    });
  });

  document.getElementById("check-answer")?.addEventListener("click", checkAnswer);
  document.getElementById("next-question")?.addEventListener("click", nextQuestion);
  document.getElementById("quit-quiz")?.addEventListener("click", () => {
    renderHome();
  });

  root.setAttribute("aria-busy", "false");
}

function checkAnswer() {
  if (selected === null || checked) return;
  const question = quiz.questions[cursor];
  const correct = selected === question.correctIndex;
  answers.push({
    question,
    selected,
    correct,
    durationMs: Date.now() - questionStartedAt,
  });
  checked = true;
  renderQuestion();
  document.getElementById("next-question")?.focus();
}

function nextQuestion() {
  if (cursor >= quiz.questions.length - 1) {
    renderResult();
    return;
  }
  cursor += 1;
  selected = null;
  checked = false;
  questionStartedAt = Date.now();
  renderQuestion();
}

function renderResult() {
  const correct = answers.filter((answer) => answer.correct).length;
  const total = answers.length;
  const percent = total ? Math.round((correct / total) * 100) : 0;
  const wrong = answers.filter((answer) => !answer.correct);
  const durationMs = Date.now() - startedAt;

  addQuizResult({
    mode,
    total,
    correct,
    durationMs,
    wrongIds: wrong.map((answer) => answer.question.wordId),
  });

  const tone =
    percent >= 80
      ? "Excellent. That is exam-ready recall."
      : percent >= 60
        ? "Solid. Revisit the missed words and try again."
        : "Keep going. Review the missed words before your next attempt.";

  root.innerHTML = `<div class="quiz-shell">
    <section class="quiz-result" aria-labelledby="result-title">
      <div class="empty__icon" style="width:60px;height:60px;background:var(--accent-soft);color:var(--accent)">
        ${icon(percent >= 80 ? "trophy" : percent >= 60 ? "target" : "bulb", 28)}
      </div>
      <h2 id="result-title">${percent}%</h2>
      <p>${esc(tone)} ${esc(quizModeLabel(mode))} · ${Math.max(
        1,
        Math.round(durationMs / 1000)
      )} seconds.</p>
      <div class="result-stats">
        <div class="result-stat"><strong>${correct}</strong><span>Correct</span></div>
        <div class="result-stat"><strong>${total - correct}</strong><span>Missed</span></div>
        <div class="result-stat"><strong>${total}</strong><span>Questions</span></div>
      </div>
      <div class="btn-group" style="justify-content:center">
        <button type="button" class="btn btn--primary" id="retry-quiz">Try again</button>
        <button type="button" class="btn btn--secondary" id="other-mode">Choose another mode</button>
        <a class="btn btn--ghost" href="revision.html">Review words</a>
      </div>

      ${
        wrong.length
          ? `<div class="quiz-review">
              <h3 style="font-size:var(--text-sm);margin-bottom:4px">Words to revisit</h3>
              ${wrong
                .map(
                  (answer) => `<div class="quiz-review__row quiz-review__row--bad">
                    ${icon("x")}
                    <span class="quiz-review__body">
                      <strong>${esc(answer.question.word)}</strong>
                      <span> — ${esc(answer.question.meaning)}</span>
                    </span>
                  </div>`
                )
                .join("")}
            </div>`
          : ""
      }
    </section>
  </div>`;

  document.getElementById("retry-quiz")?.addEventListener("click", () => {
    startQuiz(mode);
  });
  document.getElementById("other-mode")?.addEventListener("click", renderHome);
  root.setAttribute("aria-busy", "false");
}

function wireKeyboard() {
  document.addEventListener("keydown", (event) => {
    if (!quiz || cursor >= quiz.questions.length) return;
    const tag = event.target.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

    if (!checked && /^[1-5]$/.test(event.key)) {
      const position = Number(event.key) - 1;
      const button = root.querySelector(`[data-option="${position}"]`);
      button?.click();
    } else if (event.key === "Enter" && !checked && selected !== null) {
      event.preventDefault();
      checkAnswer();
    } else if (event.key === "Enter" && checked) {
      event.preventDefault();
      nextQuestion();
    }
  });
}

async function init() {
  try {
    index = await loadIndex();

    if (!index.words.length) {
      root.innerHTML = emptyState({
        iconName: "target",
        title: "The library is empty",
        text: "Add vocabulary data before starting a quiz.",
      });
      root.setAttribute("aria-busy", "false");
      return;
    }

    renderHome();
    wireKeyboard();
  } catch (error) {
    console.error(error);
    root.innerHTML = errorView(error);
    root.setAttribute("aria-busy", "false");
  }
}

init();
