# AGENTS.md — CCAR-F Study Suite

Zero-build static PWA (`HTML5`, `CSS3`, native ES6+ modules) for GitHub Pages (`./` relative paths).

## File-to-Feature Routing Table

| Feature / Area | Primary Files |
| :--- | :--- |
| App shell, hash router, 4-theme switcher, shortcuts, idle prefetch | `js/main.js`, `js/i18n.js`, `js/utils.js` |
| Master Guide (search, scroll-spy, flip-cards, scenarios, trap tabs) | `js/guide.js`, `index.html` |
| Visual Architecture Labs (Labs 1–6) | `js/labs.js`, `js/labs-data.js`, `css/labs.css` |
| Practice Engine (sets, drills, Learning/Exam, reports, storage) | `js/practice.js`, `js/practice-store.js`, `js/practice-home.js`, `js/practice-views.js`, `js/practice-report.js`, `js/data-meta.js` |
| Styling (tokens, layout, components, print) | `css/tokens.css`, `css/layout.css`, `css/components.css`, `css/print.css` |
| Bilingual UI strings (English / Tamil) | `locales/en.js`, `locales/ta.js` |
| 360-Question Bank (60 lines/file) | `data/set1.jsonl` .. `data/set6.jsonl` |
| Offline Service Worker & CI Deploy | `sw.js`, `.github/workflows/deploy.yml` |
| Question CLI & Line-Index Map | `scripts/q-tool.mjs`, `scripts/build-map.mjs`, `REPO_MAP.json` |

## Mandatory Rules

1. **NEVER open, read, or grep `data/*.jsonl` directly.** Always use `node scripts/q-tool.mjs get <id>` or `sed -n '<line>p' data/setX.jsonl`.
2. **Always check `REPO_MAP.json` first** and read only the targeted `startLine`–`endLine` range instead of whole files.
3. **After any code or question change**, run:
   - `node scripts/q-tool.mjs validate`
   - `node scripts/build-map.mjs`
   - `node --check` on modified `js/*.js` files.

## Commands
- Dev Server: `python -m http.server 8080`
- Question Stats: `node scripts/q-tool.mjs stats`
- Question Lookup: `node scripts/q-tool.mjs get <id>`
