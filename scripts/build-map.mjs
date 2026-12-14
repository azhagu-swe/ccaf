#!/usr/bin/env node
/**
 * Zero-dependency AST/Line-Index generator for index.html, css/*.css, and js/*.js.
 * Outputs compact REPO_MAP.json with file:startLine-endLine coordinates.
 */
import fs from "node:fs";
import path from "node:path";

function indexJsFile(relPath) {
  const lines = fs.readFileSync(relPath, "utf8").split(/\r?\n/);
  const functions = [];
  const events = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fnMatch = line.match(/^(?:export\s+)?function\s+([A-Za-z0-9_$]+)\s*\(/);
    if (fnMatch) {
      let depth = 0;
      let started = false;
      let endLine = i + 1;
      for (let j = i; j < lines.length; j++) {
        for (const ch of lines[j]) {
          if (ch === "{") { depth++; started = true; }
          else if (ch === "}") depth--;
        }
        if (started && depth <= 0) { endLine = j + 1; break; }
      }
      functions.push({ name: fnMatch[1], range: `${relPath}:${i + 1}-${endLine}` });
    }
    const evMatch = line.match(/\.addEventListener\(\s*["']([^"']+)["']/);
    if (evMatch) {
      events.push({ event: evMatch[1], line: `${relPath}:${i + 1}` });
    }
  }
  return { lines: lines.length, functions, events };
}

function indexCssFile(relPath) {
  const lines = fs.readFileSync(relPath, "utf8").split(/\r?\n/);
  const sections = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (/^\/\*\s*[0-9]+\.\s+/.test(l) || /^\/\*\s*[A-Z][A-Za-z0-9\s\-&()/:]+\*\/$/.test(l) || /^\[data-theme=/.test(l) || /^@media\s+/.test(l)) {
      sections.push({ label: l.replace(/^\/\*\s*|\s*\*\/$/g, "").slice(0, 70), line: `${relPath}:${i + 1}` });
    }
  }
  return { lines: lines.length, sections };
}

function indexHtmlFile(relPath) {
  const lines = fs.readFileSync(relPath, "utf8").split(/\r?\n/);
  const ids = [];
  for (let i = 0; i < lines.length; i++) {
    const matches = lines[i].matchAll(/\bid=["']([^"']+)["']/g);
    for (const m of matches) {
      ids.push({ id: m[1], line: `${relPath}:${i + 1}` });
    }
  }
  return { lines: lines.length, domIds: ids };
}

const map = {
  generatedAt: new Date().toISOString(),
  html: indexHtmlFile("index.html"),
  css: {},
  js: {}
};

for (const f of fs.readdirSync("css").filter((x) => x.endsWith(".css")).sort()) {
  map.css[`css/${f}`] = indexCssFile(path.posix.join("css", f));
}
for (const f of fs.readdirSync("js").filter((x) => x.endsWith(".js")).sort()) {
  map.js[`js/${f}`] = indexJsFile(path.posix.join("js", f));
}

fs.writeFileSync("REPO_MAP.json", JSON.stringify(map, null, 2) + "\n", "utf8");
console.log(`Generated REPO_MAP.json (${Object.keys(map.js).length} JS, ${Object.keys(map.css).length} CSS, ${map.html.domIds.length} DOM IDs).`);
