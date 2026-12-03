---
name: new-feature
description: Implement a new feature safely in this static PWA using Contract First, PLAN.md Blast Radius, targeted edits, verification, and diff review.
---

# New Feature Workflow

1. **Schema / Contract Check (Read-Only):**
   - Read `LESSONS.md` and `AGENTS.md`.
   - Search symbols/IDs first; read targeted line ranges (`<=150` lines) only.
   - Verify contracts before editing: `window.CCARF_QUESTION_BANK` object shape (`questions-data.js`), DOM element IDs (`index.html`), CSS custom properties (`style.css`), `localStorage` keys (`script.js`), and `ASSETS` / `CACHE_NAME` (`sw.js`).
   - Confirm no dependencies, DB schema changes, or `.env*` access are involved without explicit user approval.

2. **Plan & Blast Radius:**
   - For multi-file tasks, update `PLAN.md` with Goal, Edge Cases, explicit **Blast Radius** (exact files allowed to touch), and Step-by-Step Checkboxes.
   - Ask 3 clarifying questions before coding if requirements, UI/UX behavior, or data contracts have ambiguity.

3. **Code:**
   - Edit only files listed in `PLAN.md` Blast Radius.
   - Keep code dependency-free, compatible with `file://` and GitHub Pages (`./` relative paths), and clean of dead code or `console.log` debug statements.
   - Bump `CACHE_NAME` in `sw.js` if cached static assets changed.

4. **Tests & Verification:**
   - Run `node --check script.js; node --check sw.js; node --check questions-data.js`.
   - Serve via `python -m http.server 8080` and verify affected views (`#guide`, `#labs`, `#practice`), theme toggle, and `localStorage` state.
   - **3-STRIKE RULE:** If verification fails 3 times consecutively, STOP, revert the broken edit, explain the failure, and ask for help.

5. **Diff Review & Handoff:**
   - Inspect `git status --short` and `git diff` to verify changes stay strictly inside Blast Radius with zero leftover debug logs.
   - Update `PLAN.md` checkboxes and `HANDOFF.md` (strict 10-line template).
