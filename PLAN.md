# PLAN.md

## Goal
Implement multi-language support (**English `en`** + **Tamil `ta` — தமிழ்**) across the CCAR-F v1.1 Study Suite (`window.CCARF_LOCALES`, `localStorage` persistence + `navigator.language` auto-detection, dynamic `<html lang>`, fallback safety, `{{var}}` interpolation, `"Language / மொழி"` switcher inside `#themePickerPopover` and quick pill toggle in `.topbar-right`, plus Tamil typography protection via `Noto Sans Tamil`).

## Edge Cases
- Static `file://` & GitHub Pages compatibility: zero `fetch()` CORS errors by loading `locales/en.js` and `locales/ta.js` cleanly via `<script defer>` before `script.js`.
- Graceful fallback to `en` when any translation key is missing in `ta`, preventing raw keys from ever displaying.
- Anti-FOUC `<head>` script sets initial `<html lang="en|ta">` from `ccarf_lang_preference` or `navigator.language` before first paint.
- Preserve all code snippets, CLI flags, technical IDs, the `360` English certification questions (`questions-data.js`), and Master Guide technical prose intact while translating all App Shell & UI Chrome.
- Tamil script typography protection (`Noto Sans Tamil`, `line-height: 1.72` on `[lang="ta"]`, `white-space: normal`, `44px` mobile touch targets).

## Blast Radius (Allowed Files)
- [x] `PLAN.md` *(updated blast radius & steps)*
- [x] `locales/en.js` *(English locale bundle registering `window.CCARF_LOCALES.en`)*
- [x] `locales/ta.js` *(Tamil `தமிழ்` locale bundle registering `window.CCARF_LOCALES.ta`)*
- [x] `index.html` *(`<head>` lang FOUC script, `Noto Sans Tamil` font link, deferred locale scripts, `data-i18n*` hooks, Language switchers in `#themePickerPopover` & `.topbar-right`)*
- [x] `style.css` *(`--font-body` `"Noto Sans Tamil"`, `.topbar-lang-group`, `.settings-lang-*`, `[lang="ta"]` line-height & button wrapping rules)*
- [x] `script.js` *(zero-dependency `t(key, vars)` engine, `initLanguage()`/`applyLanguage()`, full dynamic UI localization across Guide chrome, Cheat-Sheet, Practice Dashboard, Learning Mode, Exam Mode, Report, and Modals)*
- [x] `sw.js` *(added `./locales/en.js` & `./locales/ta.js` to `ASSETS`, bumped `CACHE_NAME` to `"ccarf-suite-v7"`)*
- [x] `HANDOFF.md` *(updated after final verification)*

## Steps
- [x] Audit repository stack, Settings UI, and UI strings; draft plan and obtain approval.
- [x] Create `locales/en.js` and `locales/ta.js` (`238` keys each, `14` cheat-sheet mnemonics).
- [x] Wire i18n hooks, language switchers, anti-FOUC `<html lang>`, and Tamil typography in `index.html`, `style.css`, `script.js`, and `sw.js`.
- [x] Verify syntax (`node --check`), 100% key/placeholder parity across `en` & `ta`, headless Chrome live switching + fallback + reload persistence + `0` overflow across `1440×900` & `375×812`.
- [x] Update `HANDOFF.md` and `walkthrough.md`.
