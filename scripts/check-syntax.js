/**
 * Static checks that catch the mistakes a browser would only reveal at runtime.
 *
 *   1. Every JavaScript file parses as an ES module.
 *   2. Every relative import points at a real file.
 *   3. Every local <script>, stylesheet, icon and manifest in the HTML exists.
 *
 * Usage:
 *   node scripts/check-syntax.js
 */

import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const checked = { js: 0, imports: 0, html: 0, assets: 0 };

async function walk(dir, filter, out = []) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".git", "parts"].includes(entry.name)) continue;
      await walk(full, filter, out);
    } else if (filter(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function exists(file) {
  return stat(file).then(
    () => true,
    () => false
  );
}

async function checkImports(file) {
  const text = await readFile(file, "utf8");
  const patterns = [
    /(?:^|\n)\s*import\s+[^"'`]*?from\s+["']([^"']+)["']/g,
    /(?:^|\n)\s*import\s+["']([^"']+)["']/g,
    /\bimport\(\s*["']([^"']+)["']\s*\)/g,
  ];
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text))) {
      const specifier = match[1];
      if (!specifier.startsWith(".")) continue;
      checked.imports += 1;
      const target = path.resolve(path.dirname(file), specifier);
      if (!(await exists(target))) {
        errors.push(
          `${path.relative(ROOT, file)}: import "${specifier}" does not exist`
        );
      }
    }
  }
}

async function checkHtml(file) {
  checked.html += 1;
  const text = await readFile(file, "utf8");
  const pattern = /(?:src|href)="([^"]+)"/g;
  let match;
  while ((match = pattern.exec(text))) {
    const value = match[1];
    if (
      !value ||
      value.startsWith("#") ||
      /^(https?:|mailto:|tel:|data:|javascript:)/i.test(value)
    ) {
      continue;
    }
    const clean = value.split("?")[0].split("#")[0];
    checked.assets += 1;
    const target = path.resolve(path.dirname(file), clean);
    if (!(await exists(target))) {
      errors.push(
        `${path.relative(ROOT, file)}: linked asset "${value}" does not exist`
      );
    }
  }
}

async function main() {
  const jsFiles = [
    ...(await walk(path.join(ROOT, "assets", "js"), (name) => name.endsWith(".js"))),
    ...(await walk(path.join(ROOT, "scripts"), (name) => name.endsWith(".js"))),
    ...(await walk(path.join(ROOT, "tests"), (name) => name.endsWith(".js"))),
  ];
  const serviceWorker = path.join(ROOT, "service-worker.js");
  if (await exists(serviceWorker)) jsFiles.push(serviceWorker);

  for (const file of jsFiles) {
    checked.js += 1;
    const result = spawnSync(process.execPath, ["--check", file], {
      encoding: "utf8",
    });
    if (result.status !== 0) {
      errors.push(
        `${path.relative(ROOT, file)}: syntax error\n${(result.stderr || "").trim()}`
      );
      continue;
    }
    await checkImports(file);
  }

  const htmlFiles = [
    path.join(ROOT, "index.html"),
    ...(await walk(path.join(ROOT, "pages"), (name) => name.endsWith(".html"))),
  ];
  for (const file of htmlFiles) await checkHtml(file);

  console.log(
    `Checked ${checked.js} JavaScript files, ${checked.imports} relative imports, ${checked.html} HTML pages and ${checked.assets} linked assets.`
  );
  if (errors.length) {
    console.error(`\n${errors.length} problem(s):`);
    for (const error of errors) console.error(`  ✗ ${error}`);
    process.exitCode = 1;
  } else {
    console.log("No syntax or missing-file problems found.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
