/**
 * DSH // NEON GRID — web-profile plugin.
 *
 * A Host plugin that:
 *   1. serves the theme assets from its own package directory under /theme-neon;
 *   2. taps every authenticated index response and injects the stylesheet +
 *      HUD script before </head>;
 *   3. removes the older dist-patch tags if they are still present, so the
 *      plugin takes over cleanly after a restart without double-loading.
 *
 * The profile only needs this package plus one insert row:
 *
 *   - insert:
 *       - id: theme-cyberpunk
 *         name: "dsh-theme-cyberpunk"
 *
 * This survives a DSH package upgrade because the profile and its node_modules
 * live under $DSH_HOME, not inside the DSH package.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROUTE = "/theme-neon";
const THEME_PREFIX = "./theme-neon/";

const MIME = {
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2"
};

const assets = new Map();

function loadAsset(relative, type) {
  const file = join(HERE, relative);
  try {
    const body = readFileSync(file);
    assets.set(`/${relative}`, { body, type });
  } catch (error) {
    console.warn(`[theme-cyberpunk] missing asset ${file}: ${error.message}`);
  }
}

loadAsset("cyberpunk.css", MIME[".css"]);
loadAsset("cyberpunk.js", MIME[".js"]);
loadAsset("favicon.svg", MIME[".svg"]);

const fontsDir = join(HERE, "fonts");
if (existsSync(fontsDir)) {
  for (const name of readdirSync(fontsDir)) {
    if (name.endsWith(".woff2")) loadAsset(`fonts/${name}`, MIME[".woff2"]);
  }
}

/** Stable Cordis plugin name. */
export const name = "theme-cyberpunk";

/** The webserver must exist before the tap/route can be registered. */
export const inject = ["webServer"];

function injectTags(html) {
  // The old dist patch used these ids. Remove those tags; this plugin owns the
  // index injection from now on, so a stale assets/cyber copy cannot double-load.
  let out = html
    .replace(/<link\b[^>]*id="dsh-cyber-theme"[^>]*>\s*/gi, "")
    .replace(/<script\b[^>]*id="dsh-cyber-script"[^>]*><\/script>\s*/gi, "");

  if (out.includes('id="dsh-neon-theme"')) return out;

  const tags =
    `    <link rel="stylesheet" href="${THEME_PREFIX}cyberpunk.css" id="dsh-neon-theme" />\n` +
    `    <script src="${THEME_PREFIX}cyberpunk.js" id="dsh-neon-script"></script>\n`;

  const at = out.search(/<\/head\s*>/i);
  if (at === -1) return out;
  return out.slice(0, at) + tags + out.slice(at);
}

function serveAsset(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { allow: "GET, HEAD" });
    res.end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  } catch {
    res.writeHead(400);
    res.end();
    return;
  }

  if (!pathname.startsWith(ROUTE)) {
    res.writeHead(404);
    res.end();
    return;
  }

  const key = pathname.slice(ROUTE.length);
  const asset = assets.get(key);
  if (!asset) {
    res.writeHead(404, { "cache-control": "no-cache" });
    res.end();
    return;
  }

  res.writeHead(200, {
    "content-type": asset.type,
    "content-length": String(asset.body.length),
    "cache-control": "no-cache",
    "x-content-type-options": "nosniff"
  });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end(asset.body);
}

/**
 * Register the index tap and the public theme-asset route.
 * @param {import("@deepseek-ai/cordis").Context} ctx
 */
export function apply(ctx) {
  ctx.effect(
    () =>
      ctx.webServer.tapIndex((html) => injectTags(html)),
    "theme-cyberpunk: index injection"
  );

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: "prefix",
        path: ROUTE,
        handler: serveAsset
      }),
    "theme-cyberpunk: asset route"
  );
}
