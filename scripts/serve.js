/**
 * Zero-dependency static server for local development.
 *
 * Service workers and fetch() do not work from file://, so the app must be
 * opened through http://localhost. This server exists for exactly that.
 *
 * Usage:
 *   node scripts/serve.js
 *   PORT=8080 node scripts/serve.js
 */

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

function resolveSafe(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const clean = decoded.replace(/\\/g, "/");
  const target = path.resolve(ROOT, `.${clean}`);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) return null;
  return target;
}

const server = createServer(async (request, response) => {
  const started = Date.now();
  let target = resolveSafe(request.url || "/");
  if (!target) {
    response.writeHead(403, { "content-type": "text/plain; charset=utf-8" });
    response.end("Forbidden");
    return;
  }

  try {
    let info = await stat(target);
    if (info.isDirectory()) {
      target = path.join(target, "index.html");
      info = await stat(target);
    }
    const body = await readFile(target);
    const ext = path.extname(target).toLowerCase();
    response.writeHead(200, {
      "content-type": MIME[ext] || "application/octet-stream",
      "content-length": body.length,
      "cache-control": "no-cache",
      "x-content-type-options": "nosniff",
    });
    response.end(body);
    console.log(
      `${request.method} ${request.url} → ${response.statusCode} (${Date.now() - started}ms)`
    );
  } catch {
    response.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    response.end(
      `<!doctype html><meta charset="utf-8"><title>Not found</title>
       <body style="font-family:system-ui;padding:40px">
       <h1>404 — Not found</h1>
       <p><code>${String(request.url).replace(/[<>&]/g, "")}</code> is not in this project.</p>
       <p><a href="/">Go to the dashboard</a></p>`
    );
    console.log(`${request.method} ${request.url} → 404`);
  }
});

server.listen(PORT, HOST, () => {
  console.log("GRE Vocabulary Master is running.");
  console.log(`  Local:   http://localhost:${PORT}`);
  console.log(`  Network: http://${HOST}:${PORT}`);
  console.log("Press Ctrl+C to stop.");
  console.log("Service workers require this http:// address (or HTTPS).");
});
