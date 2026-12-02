/**
 * Generate the static application shell.
 *
 * The header, mobile navigation and footer are real HTML in every page so they
 * are painted with the document instead of being inserted by JavaScript after
 * hydration. This script keeps that markup in sync with the page's
 * data-page/data-base attributes.
 *
 * Usage:
 *   node scripts/build-shell.js          rewrite the seven pages
 *   node scripts/build-shell.js --check  fail if any page is out of date
 *
 * The runtime templates in assets/js/shell.js remain as a fallback for pages
 * without static markup; keep the two in sync when the navigation changes.
 */

import { readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { icon } from "../assets/js/ui/icons.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");

const NAV_ITEMS = [
  { id: "home", label: "Dashboard", short: "Home", href: "/index.html", icon: "home" },
  { id: "library", label: "Library", short: "Library", href: "/pages/library.html", icon: "library" },
  { id: "daily", label: "Daily", short: "Daily", href: "/pages/daily.html", icon: "bookOpen" },
  { id: "revision", label: "Review", short: "Review", href: "/pages/revision.html", icon: "repeat" },
  { id: "practice", label: "Practice", short: "Practice", href: "/pages/practice.html", icon: "target" },
  { id: "progress", label: "Progress", short: "Progress", href: "/pages/progress.html", icon: "chart" },
];

const HEADER_START = "<!-- shell:header -->";
const HEADER_END = "<!-- /shell:header -->";
const MOBILE_START = "<!-- shell:mobile-nav -->";
const MOBILE_END = "<!-- /shell:mobile-nav -->";
const FOOTER_START = "<!-- shell:footer -->";
const FOOTER_END = "<!-- /shell:footer -->";

function navLink(item, active, base, { mobile = false } = {}) {
  const current = item.id === active ? ' aria-current="page"' : "";
  return `<a href="${base}${item.href}"${current}>
${mobile ? icon(item.icon, 20) : ""}
<span>${mobile ? item.short : item.label}</span>
</a>`;
}

function headerMarkup(active, base) {
  return `<header class="site-header">
  <div class="shell header-inner">
    <a class="brand" href="${base}/index.html" aria-label="GRE Vocabulary Master home">
      <span class="brand-mark" aria-hidden="true">G</span>
      <span class="brand-text"><strong>GRE</strong><span class="brand-long"> Vocabulary Master</span></span>
    </a>
    <nav class="main-nav" aria-label="Primary">
${NAV_ITEMS.map((item) => navLink(item, active, base)).join("\n")}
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

function mobileNavMarkup(active, base) {
  const items = NAV_ITEMS.filter((item) => item.id !== "progress");
  return `<nav class="mobile-nav" aria-label="Primary mobile">
  <ul>${items
    .map((item) => navLink(item, active, base, { mobile: true }))
    .join("\n")}</ul>
</nav>`;
}

function footerMarkup(base) {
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

function indent(text, spaces) {
  const pad = " ".repeat(spaces);
  return text
    .split("\n")
    .map((line) => (line ? pad + line : line))
    .join("\n");
}

function escapeRe(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function region(start, end, markup, lead) {
  return `${lead}${start}\n${indent(markup, lead.length + 2)}\n${lead}${end}`;
}

function replaceRegion(html, start, end, markup, lead) {
  const pattern = new RegExp(
    `[ \\t]*${escapeRe(start)}[\\s\\S]*?${escapeRe(end)}`
  );
  return html.replace(pattern, region(start, end, markup, lead));
}

function assetBase(base) {
  return base === "." ? "assets" : `${base}/assets`;
}

function ensureShell(html, active, base, warnings) {
  const header = headerMarkup(active, base);
  const mobile = mobileNavMarkup(active, base);
  const footer = footerMarkup(base);

  if (html.includes(HEADER_START)) {
    html = replaceRegion(html, HEADER_START, HEADER_END, header, "      ");
  } else if (html.includes('<div id="app-header"></div>')) {
    html = html.replace(
      '<div id="app-header"></div>',
      `<div id="app-header">\n${region(HEADER_START, HEADER_END, header, "      ")}\n    </div>`
    );
  } else {
    warnings.push("could not place the header");
  }

  if (html.includes(MOBILE_START)) {
    html = replaceRegion(html, MOBILE_START, MOBILE_END, mobile, "    ");
  } else if (/<nav class="mobile-nav"/.test(html)) {
    html = html.replace(
      /<nav class="mobile-nav"[\s\S]*?<\/nav>/,
      region(MOBILE_START, MOBILE_END, mobile, "    ")
    );
  } else if (/^([ \t]*)<div id="app-footer"><\/div>/m.test(html)) {
    html = html.replace(
      /^([ \t]*)<div id="app-footer"><\/div>/m,
      (match, lead) =>
        `${region(MOBILE_START, MOBILE_END, mobile, lead)}\n\n${lead}<div id="app-footer"></div>`
    );
  } else {
    warnings.push("could not place the mobile navigation");
  }

  if (html.includes(FOOTER_START)) {
    html = replaceRegion(html, FOOTER_START, FOOTER_END, footer, "      ");
  } else if (html.includes('<div id="app-footer"></div>')) {
    html = html.replace(
      '<div id="app-footer"></div>',
      `<div id="app-footer">\n${region(FOOTER_START, FOOTER_END, footer, "      ")}\n    </div>`
    );
  } else {
    warnings.push("could not place the footer");
  }

  const assets = assetBase(base);
  if (!html.includes(`${assets}/css/navigation.css`)) {
    const pagesCss = /^([ \t]*)(<link rel="stylesheet" href="[^"]*pages\.css" \/>)/m;
    if (pagesCss.test(html)) {
      html = html.replace(
        pagesCss,
        `$1$2\n$1<link rel="stylesheet" href="${assets}/css/navigation.css" />`
      );
    } else {
      warnings.push("could not place navigation.css");
    }
  }

  if (!html.includes(`${assets}/js/nav-transition.js`)) {
    const themeScript = /^([ \t]*)(<script src="[^"]*theme-init\.js"><\/script>)/m;
    if (themeScript.test(html)) {
      html = html.replace(
        themeScript,
        `$1$2\n$1<script src="${assets}/js/nav-transition.js"></script>`
      );
    } else {
      warnings.push("could not place nav-transition.js");
    }
  }

  return html;
}

const pages = [path.join(ROOT, "index.html")];
for (const entry of await readdir(path.join(ROOT, "pages"))) {
  if (entry.endsWith(".html")) pages.push(path.join(ROOT, "pages", entry));
}

let stale = 0;
for (const file of pages) {
  const relative = path.relative(ROOT, file);
  const original = await readFile(file, "utf8");
  const body = /<body\s+data-page="([^"]+)"\s+data-base="([^"]*)"/.exec(original);
  if (!body) {
    throw new Error(`No data-page/data-base attributes in ${relative}`);
  }
  const warnings = [];
  // A word page belongs to the Library section, matching word.js's
  // mountShell({ active: "library" }) call.
  const active = body[1] === "word" ? "library" : body[1];
  const updated = ensureShell(original, active, body[2], warnings);
  for (const warning of warnings) console.warn(`warning: ${relative}: ${warning}`);

  if (updated === original) {
    console.log(`ok       ${relative}`);
    continue;
  }
  stale += 1;
  if (CHECK) {
    console.error(`stale    ${relative}`);
  } else {
    await writeFile(file, updated, "utf8");
    console.log(`updated  ${relative}`);
  }
}

if (CHECK && stale > 0) {
  console.error(`\n${stale} page(s) out of date. Run: npm run shell`);
  process.exitCode = 1;
} else {
  console.log(
    `\n${pages.length} page(s) checked${CHECK ? "" : `, ${stale} updated`}.`
  );
}
