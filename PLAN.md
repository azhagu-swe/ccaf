# PLAN.md

## Goal
Apply the approved `ui-ux-pro-max` **Developer Study Console (`Dark Mode OLED` + `IBM Plex Sans` / `JetBrains Mono`)** design system (`DESIGN.md`), default to dark mode when no preference is saved, replace UI emojis with crisp inline SVGs, prune unused CSS, and verify mobile responsiveness (`375px–1440px`) and WCAG contrast.

## Edge Cases
- `file://` direct open vs. `http://localhost:8080` / GitHub Pages subpath (`sw.js` Service Worker registration & relative `./` paths).
- Default dark mode when `localStorage` `ccarf_theme_preference` is unset, while preserving light/dark toggle persistence.
- Preserving all `116` HTML `id`s, `94` JS `getElementById` hooks, and `17` `data-*` attributes across Guide, Visual Labs, and Practice Engine.
- `window.CCARF_QUESTION_BANK` backward compatibility across `set1`–`set6`.

## Blast Radius (Allowed Files)
- [x] `DESIGN.md` *(new: approved tokens & top 5 UX rules, <=50 lines)*
- [x] `index.html` *(IBM Plex Sans font link, dark theme-color meta, `data-theme="dark"` default, inline SVG icons replacing UI emojis)*
- [x] `style.css` *(DESIGN.md CSS variables at top, dark-first `:root` + crisp `[data-theme="light"]`, responsive & touch-target polish, remove unused CSS)*
- [x] `script.js` *(default `"dark"` when no saved theme, inline SVG icons in dynamic lab/guide UI, removed dead `getSystemTheme`)*
- [x] `sw.js` *(bump `CACHE_NAME` to `"ccarf-suite-v3"`)*
- [x] `HANDOFF.md` *(update after final verification)*

## Steps
- [x] Read `LESSONS.md`, inspect DOM IDs/hooks, query `ui-ux-pro-max` for Top 2 Design Directions, and obtain approval.
- [x] Create `DESIGN.md` (max 50 lines) and update `PLAN.md` Blast Radius.
- [x] Update `style.css` tokens, `index.html` fonts/icons, `script.js` dark default/SVGs, and `sw.js` cache version.
- [x] Run `ui-ux-pro-max` UX audit, prune dead CSS, verify `375px–1440px` responsiveness + WCAG contrast + `node --check`.
- [x] Review `git diff` and update `HANDOFF.md`.
