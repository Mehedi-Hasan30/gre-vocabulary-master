/**
 * Real-browser smoke test.
 *
 * Launches headless Chrome, drives it over the DevTools protocol, and checks
 * every page at several viewport widths. It fails on uncaught exceptions,
 * console errors, horizontal overflow, or a page that never finishes loading.
 *
 * Usage:
 *   node scripts/smoke-test.js
 *   node scripts/smoke-test.js --screenshots
 */

import { spawn } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE_URL || "http://localhost:4173";
const PORT = 9333;
const CHROME =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const SHOTS = process.argv.includes("--screenshots");
const WIDTHS = [375, 430, 768, 1024, 1440];

const errors = [];
const results = [];
let chrome = null;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class CDP {
  constructor(url) {
    this.url = url;
    this.id = 0;
    this.pending = new Map();
    this.handlers = new Map();
    this.ws = null;
  }

  async connect() {
    this.ws = new WebSocket(this.url);
    await new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = () => reject(new Error("WebSocket connection failed"));
    });
    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result);
        return;
      }
      for (const handler of this.handlers.get(message.method) || []) {
        handler(message.params);
      }
    };
  }

  on(method, handler) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(handler);
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`Timed out: ${method}`));
        }
      }, 20000);
    });
  }

  close() {
    this.ws?.close();
  }
}

async function evaluate(cdp, expression, awaitPromise = true) {
  const result = await cdp.send("Runtime.evaluate", {
    expression,
    awaitPromise,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(
      result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text ||
        "Evaluation failed"
    );
  }
  return result.result.value;
}

async function waitFor(cdp, expression, timeout = 8000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    try {
      if (await evaluate(cdp, expression)) return true;
    } catch {
      /* page may still be navigating */
    }
    await sleep(120);
  }
  return false;
}

async function checkPage(cdp, route, width, { screenshot = false, readyExpression } = {}) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width,
    height: 900,
    deviceScaleFactor: 1,
    mobile: width <= 430,
  });

  const before = errors.length;
  await cdp.send("Page.navigate", { url: `${BASE}${route}` });
  await sleep(400);
  await waitFor(cdp, `document.readyState === "complete"`, 10000);

  if (readyExpression) {
    await waitFor(cdp, readyExpression, 10000);
  } else {
    await waitFor(
      cdp,
      `document.querySelector('[aria-busy="true"]') === null`,
      10000
    );
  }
  await sleep(350);

  const info = await evaluate(
    cdp,
    `(() => {
      const root = document.documentElement;
      const busy = document.querySelector('[aria-busy="true"]');
      return {
        title: document.title,
        h1: document.querySelector("h1")?.textContent?.trim() || "",
        bodyLength: document.body.innerText.trim().length,
        overflow: root.scrollWidth - window.innerWidth,
        busy: Boolean(busy),
        errorText: document.body.innerText.includes("could not load"),
        navItems: document.querySelectorAll(".mobile-nav a").length,
        header: Boolean(document.querySelector(".site-header")),
      };
    })()`
  );

  const pageErrors = errors.slice(before);
  const ok =
    info.bodyLength > 80 &&
    !info.busy &&
    !info.errorText &&
    info.overflow <= 1 &&
    info.header &&
    info.navItems >= 5 &&
    pageErrors.length === 0;

  results.push({ route, width, ...info, errors: pageErrors, ok });

  if (!ok) {
    console.error(`✗ ${route} @ ${width}px`);
    console.error(
      `  title=${info.title} h1=${info.h1} text=${info.bodyLength} overflow=${info.overflow} busy=${info.busy} errors=${pageErrors.length}`
    );
    for (const error of pageErrors.slice(0, 3)) console.error(`  ! ${error}`);
  } else {
    console.log(`✓ ${route} @ ${width}px · ${info.h1 || info.title}`);
  }

  if (screenshot) {
    await mkdir(path.join(ROOT, "screenshots"), { recursive: true });
    const shot = await cdp.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false,
    });
    const name = `${route.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home"}-${width}.png`;
    await writeFile(
      path.join(ROOT, "screenshots", name),
      Buffer.from(shot.data, "base64")
    );
  }
}

async function main() {
  let profile;
  try {
    const health = await fetch(`${BASE}/index.html`);
    if (!health.ok) throw new Error(`Server returned ${health.status}`);
  } catch (error) {
    console.error(
      `The local server is not reachable at ${BASE}. Run "node scripts/serve.js" first.`
    );
    console.error(error.message);
    process.exitCode = 1;
    return;
  }

  profile = await mkdtemp(path.join(tmpdir(), "gvm-chrome-"));
  chrome = spawn(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--disable-background-networking",
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`,
      "--window-size=1440,900",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  let version = null;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (response.ok) {
        version = await response.json();
        break;
      }
    } catch {
      /* not ready */
    }
    await sleep(200);
  }
  if (!version) throw new Error("Chrome did not start its debugging port");

  const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const target = list.find((item) => item.type === "page");
  const cdp = new CDP(target.webSocketDebuggerUrl);
  await cdp.connect();

  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");
  await cdp.send("Network.enable");

  cdp.on("Runtime.exceptionThrown", (params) => {
    errors.push(
      `Uncaught: ${params.exceptionDetails?.exception?.description || params.exceptionDetails?.text}`
    );
  });
  cdp.on("Runtime.consoleAPICalled", (params) => {
    if (params.type === "error") {
      errors.push(
        `console.error: ${params.args
          .map((arg) => arg.value || arg.description || "")
          .join(" ")}`
      );
    }
  });
  cdp.on("Log.entryAdded", (params) => {
    if (params.entry.level === "error") {
      const text = params.entry.text || "";
      if (!text.includes("favicon")) errors.push(`Log: ${text}`);
    }
  });

  const pages = [
    { route: "/index.html", ready: `document.querySelector("#home-root")?.getAttribute("aria-busy") === "false"` },
    { route: "/pages/library.html", ready: `document.querySelectorAll(".word-card").length > 0` },
    { route: "/pages/word.html?id=w-a-0001", ready: `Boolean(document.querySelector(".word-title"))` },
    { route: "/pages/daily.html", ready: `Boolean(document.querySelector("#reveal-word, #mark-learned"))` },
    { route: "/pages/revision.html", ready: `Boolean(document.querySelector("#start-review"))` },
    { route: "/pages/practice.html", ready: `document.querySelectorAll("[data-mode]").length >= 5` },
    { route: "/pages/progress.html", ready: `document.querySelectorAll(".bar-col").length === 14` },
  ];

  for (const page of pages) {
    for (const width of WIDTHS) {
      const first = width === WIDTHS[0];
      await checkPage(cdp, page.route, width, {
        screenshot: SHOTS && first,
        readyExpression: page.ready,
      });
    }
  }

  // Interaction: library search narrows the results.
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 430,
    height: 900,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await cdp.send("Page.navigate", { url: `${BASE}/pages/library.html` });
  await waitFor(cdp, `document.querySelectorAll(".word-card").length > 0`);
  const search = await evaluate(
    cdp,
    `(() => {
      const input = document.querySelector("#search-input");
      input.value = "abate";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    })()`
  );
  await sleep(500);
  const searchResult = await evaluate(
    cdp,
    `({ count: document.querySelectorAll(".word-card").length, text: document.querySelector("#results-count")?.innerText || "" })`
  );
  results.push({ route: "library search", width: 430, ...searchResult, ok: search && searchResult.count >= 1 });
  console.log(
    `${searchResult.count >= 1 ? "✓" : "✗"} library search · ${searchResult.text}`
  );

  // Interaction: daily reveal, then mark learned.
  await cdp.send("Page.navigate", { url: `${BASE}/pages/daily.html` });
  await waitFor(cdp, `Boolean(document.querySelector("#reveal-word"))`);
  await evaluate(cdp, `document.querySelector("#reveal-word")?.click()`);
  await sleep(300);
  const revealed = await evaluate(
    cdp,
    `Boolean(document.querySelector("#mark-learned")) && document.body.innerText.includes("বাংলা অর্থ")`
  );
  results.push({ route: "daily reveal", width: 430, ok: revealed });
  console.log(`${revealed ? "✓" : "✗"} daily reveal shows meaning`);

  // Interaction: start a practice quiz, answer one question, see feedback.
  await cdp.send("Page.navigate", { url: `${BASE}/pages/practice.html` });
  await waitFor(cdp, `document.querySelectorAll("[data-mode]").length >= 5`);
  await evaluate(cdp, `document.querySelector('[data-mode="word-meaning"]')?.click()`);
  await waitFor(cdp, `Boolean(document.querySelector("[data-option]"))`);
  await evaluate(cdp, `document.querySelector("[data-option]")?.click()`);
  await evaluate(cdp, `document.querySelector("#check-answer")?.click()`);
  await sleep(300);
  const quiz = await evaluate(
    cdp,
    `({ feedback: Boolean(document.querySelector(".quiz-feedback")), options: document.querySelectorAll(".quiz-option").length, next: Boolean(document.querySelector("#next-question")) })`
  );
  const quizOk = quiz.feedback && quiz.options >= 3 && quiz.next;
  results.push({ route: "practice answer", width: 430, ...quiz, ok: quizOk });
  console.log(`${quizOk ? "✓" : "✗"} practice answer and feedback`);

  // Service worker + manifest.
  const sw = await evaluate(
    cdp,
    `navigator.serviceWorker.ready.then(r => Boolean(r.active)).catch(() => false)`
  );
  const manifest = await evaluate(
    cdp,
    `fetch("${BASE}/manifest.webmanifest").then(r => r.ok).catch(() => false)`
  );
  results.push({ route: "pwa", width: 430, sw, manifest, ok: sw && manifest });
  console.log(`${sw && manifest ? "✓" : "✗"} service worker active=${sw} manifest=${manifest}`);

  // Offline navigation should be served from the cache.
  await cdp.send("Network.emulateNetworkConditions", {
    offline: true,
    latency: 0,
    downloadThroughput: 0,
    uploadThroughput: 0,
  });
  await cdp.send("Page.navigate", { url: `${BASE}/pages/library.html` });
  await sleep(1200);
  const offline = await evaluate(
    cdp,
    `({ title: document.title, text: document.body.innerText.length, cards: document.querySelectorAll(".word-card").length })`
  );
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  });
  const offlineOk = offline.text > 80 && offline.cards > 0;
  results.push({ route: "offline library", width: 430, ...offline, ok: offlineOk });
  console.log(
    `${offlineOk ? "✓" : "✗"} offline library · ${offline.cards} cached cards`
  );

  cdp.close();

  const failed = results.filter((result) => !result.ok);
  console.log(
    `\n${results.length - failed.length}/${results.length} checks passed · ${errors.length} console error(s).`
  );
  if (failed.length) {
    console.error("Failures:");
    for (const failure of failed) {
      console.error(`  ✗ ${failure.route} @ ${failure.width}px`);
    }
    process.exitCode = 1;
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      await fetch(`http://127.0.0.1:${PORT}/json/close/${list[0]?.id}`).catch(() => null);
    } catch {
      /* ignore */
    }
    spawn("taskkill", ["/pid", String(chrome?.pid), "/f", "/t"], { stdio: "ignore" });
  });
