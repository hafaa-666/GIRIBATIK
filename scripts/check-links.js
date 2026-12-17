#!/usr/bin/env node
/**
 * GIRI BATIK — Pemeriksa Tautan & Aset Internal (scripts/check-links.js)
 * Tanpa dependensi eksternal. Memeriksa semua href, src, og:image, dan
 * referensi aset internal di HTML, CSS, dan JS.
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT_DIR = path.resolve(__dirname, "..");
const IGNORE_PREFIXES = [
  "http://",
  "https://",
  "//",
  "mailto:",
  "tel:",
  "data:",
  "javascript:",
  "about:",
  "#"
];

function isExternalOrIgnored(target) {
  if (!target) return true;
  const trimmed = target.trim();
  if (!trimmed) return true;
  return IGNORE_PREFIXES.some((prefix) => trimmed.startsWith(prefix));
}

function normalizePathTarget(raw) {
  return raw.split("#")[0].split("?")[0].trim();
}

function walkFiles(dir, extFilter, result = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, extFilter, result);
    } else if (extFilter.includes(path.extname(entry.name).toLowerCase())) {
      result.push(fullPath);
    }
  }
  return result;
}

function stripScriptsAndComments(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
}

function collectHtmlTargets(content) {
  const cleanHtml = stripScriptsAndComments(content);
  const targets = [];
  const attrRegex = /\b(?:href|src)\s*=\s*["']([^"']+)["']/gi;
  let match;
  while ((match = attrRegex.exec(cleanHtml)) !== null) {
    targets.push(match[1]);
  }
  const ogImgRegex = /property=["']og:image["'][^>]*content=["']([^"']+)["']/gi;
  while ((match = ogImgRegex.exec(cleanHtml)) !== null) {
    targets.push(match[1]);
  }
  return targets;
}

function collectJsTargets(content) {
  const targets = [];
  const strRegex = /["'`]((?:assets\/[^"'`$]+\.(?:jpg|jpeg|png|webp|svg|mp4|webm|ogg|css|js))|(?:[a-z0-9_-]+\.html(?:\?[^"'`]*)?))["'`]/gi;
  let match;
  while ((match = strRegex.exec(content)) !== null) {
    const candidate = match[1];
    if (candidate.includes("${")) continue;
    targets.push(candidate);
  }
  return targets;
}

function loadFeatureFlags() {
  const configPath = path.join(ROOT_DIR, "assets", "js", "config.js");
  if (!fs.existsSync(configPath)) return {};
  try {
    const sandbox = { window: {} };
    vm.runInNewContext(fs.readFileSync(configPath, "utf8"), sandbox);
    return sandbox.window.GIRIBATIK_CONFIG || {};
  } catch {
    return {};
  }
}

function collectInlineScriptTargets(html) {
  const targets = [];
  const scriptRegex = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    targets.push(...collectJsTargets(match[1]));
  }
  return targets;
}

function collectCssTargets(content) {
  const targets = [];
  const urlRegex = /url\(\s*["']?([^"')]+)["']?\s*\)/gi;
  let match;
  while ((match = urlRegex.exec(content)) !== null) {
    targets.push(match[1]);
  }
  return targets;
}

function run() {
  const htmlFiles = walkFiles(ROOT_DIR, [".html"]);
  const jsFiles = walkFiles(path.join(ROOT_DIR, "assets", "js"), [".js"]);
  const cssFiles = walkFiles(path.join(ROOT_DIR, "assets", "css"), [".css"]);
  const cfg = loadFeatureFlags();
  const media = cfg.media || {};
  const heroVideo = media.heroVideo || {};
  const showVideo = media.showVideo || {};
  const tryOn = media.tryOn || {};

  const requiredVideoPaths = new Set();
  if (heroVideo.enabled === true) {
    if (heroVideo.src) requiredVideoPaths.add(normalizePathTarget(heroVideo.src));
    if (heroVideo.poster) requiredVideoPaths.add(normalizePathTarget(heroVideo.poster));
  }
  if (showVideo.enabled === true) {
    if (showVideo.src) requiredVideoPaths.add(normalizePathTarget(showVideo.src));
    if (showVideo.poster) requiredVideoPaths.add(normalizePathTarget(showVideo.poster));
  }
  const checkTryOnFiles = tryOn.enabled === true;

  const errors = [];
  let checkedCount = 0;

  function verify(sourceFile, baseDir, rawTarget) {
    if (isExternalOrIgnored(rawTarget)) return;
    const cleanTarget = normalizePathTarget(rawTarget);
    if (!cleanTarget) return;

    if (cleanTarget.startsWith("assets/video/tryon/")) {
      if (!checkTryOnFiles) return;
    } else if (cleanTarget.startsWith("assets/video/")) {
      if (!requiredVideoPaths.has(cleanTarget)) return;
    }

    const resolved = cleanTarget.startsWith("/")
      ? path.join(ROOT_DIR, cleanTarget.slice(1))
      : path.resolve(baseDir, cleanTarget);

    checkedCount++;
    if (!fs.existsSync(resolved)) {
      errors.push({
        source: path.relative(ROOT_DIR, sourceFile),
        target: rawTarget,
        resolved: path.relative(ROOT_DIR, resolved)
      });
    }
  }

  for (const file of htmlFiles) {
    const content = fs.readFileSync(file, "utf8");
    for (const target of collectHtmlTargets(content)) {
      verify(file, path.dirname(file), target);
    }
    for (const target of collectInlineScriptTargets(content)) {
      verify(file, ROOT_DIR, target);
    }
  }

  for (const file of jsFiles) {
    const content = fs.readFileSync(file, "utf8");
    for (const target of collectJsTargets(content)) {
      verify(file, ROOT_DIR, target);
    }
  }

  for (const file of cssFiles) {
    const content = fs.readFileSync(file, "utf8");
    for (const target of collectCssTargets(content)) {
      verify(file, path.dirname(file), target);
    }
  }

  console.log(`Berkas diperiksa: ${htmlFiles.length} HTML, ${jsFiles.length} JS, ${cssFiles.length} CSS`);
  console.log(`Total tautan/aset internal diperiksa: ${checkedCount}`);

  if (errors.length > 0) {
    console.error(`\nDitemukan ${errors.length} tautan/aset rusak:`);
    for (const err of errors) {
      console.error(`- [${err.source}] "${err.target}" -> tidak ditemukan (${err.resolved})`);
    }
    process.exit(1);
  }

  console.log("OK: Semua tautan dan aset internal valid.");
  process.exit(0);
}

run();
