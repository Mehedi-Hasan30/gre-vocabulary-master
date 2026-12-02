/**
 * Shared application shell: header, navigation, footer, settings dialog,
 * global word controls and service-worker registration.
 *
 * Every page calls mountShell() once. Pages stay focused on their own content.
 */

import { appBase } from "./core/data.js";
import {
  exportProgress,
  getSettings,
  getStorageInfo,
  isLearned,
  replaceState,
  resetProgress,
  setLearned,
  setSetting,
  toggleBookmark,
} from "./core/state.js";
import { parseProgressFile } from "./core/storage.js";
import { speak, speechStatusMessage } from "./core/speech.js";
import {
  effectiveTheme,
  initTheme,
  setTheme,
  themeLabel,
  toggleTheme,
} from "./core/theme.js";
import { confirmDialog, syncWordControls, toast } from "./ui/components.js";
import { delegate, downloadFile, esc, formatNumber, todayStamp } from "./ui/dom.js";
import { icon } from "./ui/icons.js";

const NAV_ITEMS = [
  { id: "home", label: "Dashboard", short: "Home", href: "/index.html", icon: "home" },
  { id: "library", label: "Library", short: "Library", href: "/pages/library.html", icon: "library" },
  { id: "daily", label: "Daily", short: "Daily", href: "/pages/daily.html", icon: "bookOpen" },
  { id: "revision", label: "Review", short: "Review", href: "/pages/revision.html", icon: "repeat" },
  { id: "practice", label: "Practice", short: "Practice", href: "/pages/practice.html", icon: "target" },
  { id: "progress", label: "Progress", short: "Progress", href: "/pages/progress.html", icon: "chart" },
];

let mounted = false;
let deferredInstallPrompt = null;

function navLink(item, active, base, { mobile = false } = {}) {
  const current = item.id === active ? ' aria-current="page"' : "";
  return `<a href="${base}${item.href}"${current}>
    ${mobile ? icon(item.icon, 20) : ""}
    <span>${mobile ? item.short : item.label}</span>
  </a>`;
}

function headerHTML(active, base) {
  return `<header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="${base}/index.html" aria-label="GRE Vocabulary Master home">
        <span class="brand-mark" aria-hidden="true">G</span>
        <span class="brand-text"><strong>GRE</strong><span class="brand-long"> Vocabulary Master</span></span>
      </a>
      <nav class="main-nav" aria-label="Primary">
        ${NAV_ITEMS.map((item) => navLink(item, active, base)).join("")}
      </nav>
      <div class="header-actions">
        <a class="icon-btn header-progress" href="${base}/pages/progress.html" aria-label="Progress" title="Progress"${
          active === "progress" ? ' aria-current="page"' : ""
        }>${icon("chart")}</a>
        <button type="button" class="icon-btn" data-action="theme" aria-label="Switch theme" title="Switch theme">${icon(
    "moon"
  )}</button>
        <button type="button" class="icon-btn" data-action="settings" aria-label="Settings" title="Settings">${icon(
    "settings"
  )}</button>
      </div>
    </div>
  </header>`;
}

function mobileNavHTML(active, base) {
  const items = NAV_ITEMS.filter((item) => item.id !== "progress");
  return `<nav class="mobile-nav" aria-label="Primary mobile">
    <ul>${items.map((item) =>
      navLink(item, active, base, { mobile: true })
    ).join("")}</ul>
  </nav>`;
}

function footerHTML(base) {
  return `<footer class="site-footer">
    <div class="shell footer-inner">
      <p>GRE Vocabulary Master · a personal learning project</p>
      <nav class="footer-links" aria-label="Footer">
        <a href="${base}/pages/progress.html">Progress</a>
        <a href="${base}/pages/revision.html">Revision</a>
        <a href="${base}/pages/practice.html">Practice</a>
        <button type="button" class="footer-link-button" data-action="settings">Settings</button>
      </nav>
    </div>
  </footer>`;
}

function settingsHTML() {
  return `<dialog id="settings-dialog" aria-labelledby="settings-title">
    <div class="dialog-card">
      <div class="dialog-head">
        <div>
          <h2 id="settings-title">Settings</h2>
          <p>Appearance, learning pace and your data.</p>
        </div>
        <button type="button" class="dialog-close" data-close-settings aria-label="Close settings">${icon(
          "x"
        )}</button>
      </div>
      <div class="dialog-body">
        <section class="settings-section">
          <h3>Appearance</h3>
          <div class="settings-row">
            <div class="settings-row__label">
              <strong>Theme</strong>
              <span>Light, dark, or follow your device.</span>
            </div>
            <div class="segmented" role="group" aria-label="Theme">
              <button type="button" data-theme-choice="light">Light</button>
              <button type="button" data-theme-choice="dark">Dark</button>
              <button type="button" data-theme-choice="system">System</button>
            </div>
          </div>
        </section>

        <section class="settings-section">
          <h3>Learning</h3>
          <div class="settings-row">
            <div class="settings-row__label">
              <strong>Daily target</strong>
              <span>Applies the next time a daily plan is created.</span>
            </div>
            <select class="select" id="setting-target" aria-label="Daily target">
              <option value="10">10 words</option>
              <option value="15">15 words</option>
              <option value="20">20 words</option>
              <option value="30">30 words</option>
            </select>
          </div>
          <div class="settings-row">
            <div class="settings-row__label">
              <strong>Speech speed</strong>
              <span>Used by the pronunciation buttons.</span>
            </div>
            <div class="row row--tight" style="flex:none">
              <input type="range" id="setting-rate" min="0.5" max="1.4" step="0.1" style="width:110px" aria-label="Speech speed" />
              <output id="rate-output" class="tiny muted" for="setting-rate">0.9×</output>
            </div>
          </div>
        </section>

        <section class="settings-section">
          <h3>Your data</h3>
          <p class="tiny muted" style="margin-bottom:12px">
            Progress is stored in this browser only. Export a JSON file to move it
            to another device or keep a backup.
          </p>
          <div class="settings-actions">
            <button type="button" class="btn btn--secondary btn--sm" id="setting-export">${icon(
              "download"
            )} Export progress</button>
            <button type="button" class="btn btn--secondary btn--sm" id="setting-import">${icon(
              "upload"
            )} Import progress</button>
            <button type="button" class="btn btn--danger-soft btn--sm" id="setting-reset">${icon(
              "trash"
            )} Reset</button>
            <input type="file" id="import-file" accept="application/json,.json" hidden />
          </div>
          <div style="margin-top:16px">
            <div class="progress-label">
              <span>Local storage used</span>
              <span id="storage-text">—</span>
            </div>
            <div class="storage-bar"><i id="storage-fill" style="width:0%"></i></div>
          </div>
        </section>

        <section class="settings-section" id="install-row" hidden>
          <h3>Install</h3>
          <div class="settings-row">
            <div class="settings-row__label">
              <strong>Install as an app</strong>
              <span>Add GRE Vocabulary Master to your home screen.</span>
            </div>
            <button type="button" class="btn btn--soft btn--sm" id="setting-install">Install</button>
          </div>
        </section>

        <section class="settings-section">
          <h3>About</h3>
          <p class="tiny muted">
            GRE Vocabulary Master · version 1.0 · runs entirely in your browser.
            Speech uses the voices installed on your device. Vocabulary data is
            stored separately in <code>data/</code>.
          </p>
        </section>
      </div>
      <div class="dialog-foot">
        <button type="button" class="btn btn--primary" data-close-settings>Done</button>
      </div>
    </div>
  </dialog>`;
}

function ensureToastRegion() {
  if (document.getElementById("toast-region")) return;
  const region = document.createElement("div");
  region.id = "toast-region";
  region.className = "toast-region";
  region.setAttribute("aria-live", "polite");
  region.setAttribute("aria-atomic", "true");
  document.body.append(region);
}

function syncThemeUI() {
  const theme = getSettings().theme;
  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.themeChoice === theme)
    );
  });
  const button = document.querySelector('[data-action="theme"]');
  if (button) {
    const dark = effectiveTheme() === "dark";
    button.innerHTML = icon(dark ? "sun" : "moon");
    button.setAttribute(
      "aria-label",
      dark ? "Switch to light mode" : "Switch to dark mode"
    );
    button.title = dark ? "Switch to light mode" : "Switch to dark mode";
  }
}

function syncSettingsValues() {
  const settings = getSettings();
  const target = document.getElementById("setting-target");
  if (target) target.value = String(settings.dailyTarget);
  const rate = document.getElementById("setting-rate");
  const output = document.getElementById("rate-output");
  if (rate) rate.value = String(settings.speechRate);
  if (output) output.textContent = `${settings.speechRate.toFixed(1)}×`;
  const info = getStorageInfo();
  const text = document.getElementById("storage-text");
  const fill = document.getElementById("storage-fill");
  if (text) text.textContent = `${info.kilobytes} KB of about 5 MB`;
  if (fill) fill.style.width = `${Math.max(1, info.percent)}%`;
}

function openSettings() {
  const dialog = document.getElementById("settings-dialog");
  if (!dialog) return;
  syncThemeUI();
  syncSettingsValues();
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeSettings() {
  const dialog = document.getElementById("settings-dialog");
  if (!dialog) return;
  dialog.close?.();
  dialog.removeAttribute("open");
}

function wireSettings() {
  document.addEventListener("click", (event) => {
    if (event.target.closest('[data-action="settings"]')) openSettings();
    if (event.target.closest("[data-close-settings]")) closeSettings();
  });

  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      setTheme(button.dataset.themeChoice);
      syncThemeUI();
    });
  });

  document.getElementById("setting-target")?.addEventListener("change", (event) => {
    setSetting("dailyTarget", Number(event.target.value));
    toast("Daily target saved");
  });

  document.getElementById("setting-rate")?.addEventListener("input", (event) => {
    const value = Number(event.target.value);
    setSetting("speechRate", value);
    const output = document.getElementById("rate-output");
    if (output) output.textContent = `${value.toFixed(1)}×`;
  });

  document.getElementById("setting-export")?.addEventListener("click", () => {
    downloadFile(
      `gre-vocabulary-progress-${todayStamp()}.json`,
      exportProgress()
    );
    toast("Progress exported", "success");
  });

  const fileInput = document.getElementById("import-file");
  document.getElementById("setting-import")?.addEventListener("click", () => {
    fileInput?.click();
  });

  fileInput?.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    let text = "";
    try {
      text = await file.text();
    } catch {
      toast("The file could not be read", "error");
      return;
    }
    const parsed = parseProgressFile(text);
    fileInput.value = "";
    if (!parsed.ok) {
      toast(`Import failed: ${parsed.errors[0]}`, "error");
      return;
    }
    const words = Object.values(parsed.state.words);
    const summary = `${words.filter((w) => w.learned).length} learned, ${
      words.filter((w) => w.bookmarked).length
    } bookmarked, ${parsed.state.quizHistory.length} quizzes.`;
    const confirmed = await confirmDialog({
      title: "Replace your current progress?",
      message: `This import contains ${summary} The progress currently in this browser will be replaced. Export a backup first if you need it.`,
      confirmLabel: "Replace progress",
      danger: true,
    });
    if (!confirmed) return;
    replaceState(parsed.state);
    toast("Progress imported", "success");
    window.setTimeout(() => window.location.reload(), 600);
  });

  document.getElementById("setting-reset")?.addEventListener("click", async () => {
    const confirmed = await confirmDialog({
      title: "Reset all progress?",
      message:
        "This removes your bookmarks, learned words, review schedule, quiz history and settings from this browser. It cannot be undone unless you exported a backup.",
      confirmLabel: "Reset everything",
      danger: true,
    });
    if (!confirmed) return;
    resetProgress();
    toast("Progress reset");
    window.setTimeout(() => window.location.reload(), 500);
  });

  document.getElementById("setting-install")?.addEventListener("click", async () => {
    if (!deferredInstallPrompt) {
      toast("Use your browser menu and choose “Install app”.");
      return;
    }
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    document.getElementById("install-row")?.setAttribute("hidden", "");
  });
}

function wireGlobalControls() {
  // Pronunciation works anywhere a [data-speak] button appears.
  delegate(document, "click", "[data-speak]", (event, button) => {
    event.preventDefault();
    event.stopPropagation();
    const text = button.dataset.speak || "";
    const started = speak(text, {
      rate: getSettings().speechRate,
      onStart: () => button.classList.add("is-speaking"),
      onEnd: () => button.classList.remove("is-speaking"),
    });
    if (!started) {
      toast(speechStatusMessage(), "error");
      button.classList.remove("is-speaking");
    }
  });

  delegate(document, "click", "[data-bookmark]", (event, button) => {
    event.preventDefault();
    event.stopPropagation();
    const id = button.dataset.bookmark;
    if (!id) return;
    const active = toggleBookmark(id);
    syncWordControls(id);
    toast(active ? "Bookmark added" : "Bookmark removed", active ? "gold" : "default");
    document.dispatchEvent(
      new CustomEvent("gvm:wordchange", { detail: { id, type: "bookmark" } })
    );
  });

  delegate(document, "click", "[data-learned]", (event, button) => {
    event.preventDefault();
    event.stopPropagation();
    const id = button.dataset.learned;
    if (!id) return;
    const next = !isLearned(id);
    setLearned(id, next);
    syncWordControls(id);
    toast(
      next ? "Marked as learned · review scheduled" : "Marked as not learned",
      next ? "success" : "default"
    );
    document.dispatchEvent(
      new CustomEvent("gvm:wordchange", { detail: { id, type: "learned" } })
    );
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest('[data-action="theme"]')) {
      const theme = toggleTheme();
      syncThemeUI();
      toast(`${theme === "dark" ? "Dark" : "Light"} mode`);
    }
  });
}

function wireInstallPrompt() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    const row = document.getElementById("install-row");
    if (row) row.hidden = false;
  });

  if (window.matchMedia?.("(display-mode: standalone)").matches) {
    document.getElementById("install-row")?.remove();
  }
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (window.location.protocol === "file:") return;
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${appBase()}/service-worker.js`)
      .catch((error) => console.warn("Service worker registration failed:", error));
  });
}

function wireNetworkStatus() {
  window.addEventListener("offline", () => {
    toast("You are offline. Cached vocabulary still works.", "error");
  });
  window.addEventListener("online", () => {
    toast("Back online", "success");
  });
}

/**
 * Render the shared chrome and wire global behaviour.
 * @param {{active?: string}} options
 */
export function mountShell({ active = "home" } = {}) {
  initTheme();
  ensureToastRegion();

  if (mounted) {
    syncThemeUI();
    return;
  }
  mounted = true;

  const base = appBase();
  // Pages ship with a static shell (see scripts/build-shell.js) so the header
  // can paint before this module runs. Only render it when it is missing.
  const headerHost = document.getElementById("app-header");
  if (headerHost && !headerHost.querySelector(".site-header")) {
    headerHost.innerHTML = headerHTML(active, base);
  }

  if (!document.querySelector(".mobile-nav")) {
    document.body.insertAdjacentHTML("beforeend", mobileNavHTML(active, base));
  }

  const footerHost = document.getElementById("app-footer");
  if (footerHost && !footerHost.querySelector(".site-footer")) {
    footerHost.innerHTML = footerHTML(base);
  }

  if (!document.getElementById("settings-dialog")) {
    document.body.insertAdjacentHTML("beforeend", settingsHTML());
  }

  wireSettings();
  wireGlobalControls();
  wireInstallPrompt();
  wireNetworkStatus();
  syncThemeUI();
  registerServiceWorker();
}

/** Show the current theme name in a page (optional). */
export function currentThemeLabel() {
  return themeLabel(getSettings().theme);
}
