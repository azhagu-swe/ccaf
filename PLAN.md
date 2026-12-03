# PLAN.md

## Goal
_Define the specific feature, fix, or refactor objective before multi-file edits._

## Edge Cases
- `file://` direct open vs. `http://localhost:8080` / GitHub Pages subpath (`sw.js` Service Worker registration & relative `./` paths).
- Light/dark theme (`[data-theme]` + `prefers-color-scheme`) and `localStorage` persistence (`ccarf_theme_preference`, saved exam state).
- `window.CCARF_QUESTION_BANK` backward compatibility across `set1`–`set6` (unique numeric `id`s, `correct` indices, `traps` keys).

## Blast Radius (Allowed Files)
- [ ] `index.html` *(only if DOM/view markup changes)*
- [ ] `style.css` *(only if styling/tokens change)*
- [ ] `script.js` *(only if app logic changes)*
- [ ] `questions-data.js` *(only if question bank changes)*
- [ ] `sw.js` *(bump `CACHE_NAME` when cached assets change)*

## Steps
- [ ] Read `LESSONS.md` and verify target contracts/IDs via symbol search + targeted line reads.
- [ ] Confirm requirements and Blast Radius (ask 3 clarifying questions if multi-file scope is ambiguous).
- [ ] Implement changes within Blast Radius only.
- [ ] Run `node --check script.js; node --check sw.js; node --check questions-data.js` and smoke-test in browser.
- [ ] Review `git diff`, remove dead code/debug logs, and update `HANDOFF.md`.
