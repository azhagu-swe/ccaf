# AGENTS.md — CCAR-F Study Suite

## Stack & Folder Map
Zero-dependency static PWA (`HTML5`, `CSS3`, vanilla ES6+ JS) for the CCAR-F interactive guide, 6 visual labs, and 360-question exam simulator.
No bundler, backend, or package manager; deployed on GitHub Pages with offline Service Worker (`sw.js`) and `window.CCARF_QUESTION_BANK`.

- `./` (root): `index.html` (SPA shell), `style.css` (theme tokens/layout), `script.js` (IIFE app engine), `questions-data.js` (Sets 1–6 data), `sw.js`, `manifest.webmanifest`, `README.md`.
- `legacy/`: Archived standalone HTML backups (`CCAF.html`, guides/labs) — read-only reference; ignored by default via `.agentignore`.
- `.agents/skills/`: Reusable agent workflows (`new-feature`, `cleanup`).

## Exact Commands
- **Dev Server:** `python -m http.server 8080` (serves `./` at `http://localhost:8080`; Service Worker requires `http:`/`https:`).
- **Build:** None (`N/A` — static files; bump `CACHE_NAME` in `sw.js` after editing cached assets).
- **Lint:** None configured (`N/A` — keep valid HTML5/CSS3 and browser-safe ES6+ without modules/dependencies).
- **Typecheck / Syntax Check:** `node --check script.js; node --check sw.js; node --check questions-data.js` (silent exit `0` on pass).
- **Test:** None configured (`N/A` — run syntax check above plus targeted JS schema/DOM checks; verify `#guide`, `#labs`, `#practice` in browser).

## Memory & Token Rules
- Read `LESSONS.md` at the start of every task.
- Never read full files >150 lines (`index.html`, `style.css`, `script.js`, `questions-data.js` are 1,900–6,600+ lines); grep/search symbols first and read targeted line ranges.
- Ignore everything in `.agentignore`.

## Safety & Circuit Breakers
- NEVER read, print, or commit `.env*`, API keys, or credentials.
- NEVER install dependencies or alter DB schemas without asking first.
- **3-STRIKE RULE:** If a test or build fails 3 times in a row, STOP, revert the broken edit, explain what failed, and ask for help.

## Workflow & Self-Recheck
- **Multi-file tasks:** Update `PLAN.md` (including explicit **Blast Radius**: allowed files to edit) and ask 3 clarifying questions before coding.
- **Contract First:** Verify DB schema / API types (in this repo: `window.CCARF_QUESTION_BANK` item schema, DOM IDs in `index.html`, `localStorage` keys, and `sw.js` `ASSETS`) before writing frontend or backend logic.
- **Finish Loop:** Run lint/typecheck/tests (`node --check` + browser smoke check) -> review `git diff` -> delete dead code & debug logs -> update `HANDOFF.md`.
