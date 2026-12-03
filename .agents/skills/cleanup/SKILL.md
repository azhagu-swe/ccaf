---
name: cleanup
description: Audit and simplify code by removing dead code, unused CSS/JS helpers, duplicate logic, and over-engineered abstractions, then verify syntax and behavior.
---

# Cleanup Workflow

1. **Scope & Baseline:**
   - Read `LESSONS.md` and check `git status --short`.
   - Search for target symbols across `index.html`, `style.css`, `script.js`, and `sw.js` before reading (`<=150`-line slices only).
   - Never touch `legacy/` or `.agentignore`d files unless explicitly instructed.

2. **Identify Candidates:**
   - **Dead code & unused helpers:** Functions/variables in `script.js` or selectors/tokens in `style.css` with zero references in `index.html` or `script.js`.
   - **Unused imports / globals:** Unused globals, stale event listeners, or leftover debug `console.log` calls.
   - **Duplicate helpers & over-engineering:** Repeated DOM wiring, duplicate theme/modal/state handlers, or unnecessary wrapper layers.

3. **Simplify Safely:**
   - Update `PLAN.md` Blast Radius before multi-file refactors.
   - Consolidate duplicate helpers without altering public DOM IDs, `localStorage` keys, or `window.CCARF_QUESTION_BANK` schema.
   - Preserve comments/docstrings on untouched logic.

4. **Verify & Finalize:**
   - Run `node --check script.js; node --check sw.js; node --check questions-data.js`.
   - Smoke-test `#guide`, `#labs`, `#practice`, light/dark theme, and keyboard shortcuts via `python -m http.server 8080`.
   - Review `git diff` to confirm zero regressions, then update `HANDOFF.md`.
