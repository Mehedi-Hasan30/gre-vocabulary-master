/**
 * Theme controller.
 *
 * The saved preference can be "light", "dark" or "system". The inline
 * `theme-init.js` applies the theme before CSS paints (avoiding a flash); this
 * module keeps it in sync afterwards and listens for OS changes.
 */

import { getSettings, setSetting } from "../core/state.js";

const media = () =>
  window.matchMedia?.("(prefers-color-scheme: dark)") || null;

export function effectiveTheme(theme = getSettings().theme) {
  if (theme === "light" || theme === "dark") return theme;
  return media()?.matches ? "dark" : "light";
}

export function applyTheme(theme = getSettings().theme) {
  const resolved = effectiveTheme(theme);
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = resolved === "dark" ? "#121310" : "#f6f3ec";
  return resolved;
}

export function setTheme(theme) {
  setSetting("theme", theme);
  return applyTheme(theme);
}

export function toggleTheme() {
  const next = effectiveTheme() === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}

export function initTheme() {
  applyTheme();
  const query = media();
  if (!query) return;
  const onChange = () => {
    if (getSettings().theme === "system") applyTheme("system");
  };
  if (query.addEventListener) query.addEventListener("change", onChange);
  else query.addListener?.(onChange);
}

export function themeLabel(theme) {
  return theme === "system" ? "System" : theme === "dark" ? "Dark" : "Light";
}
