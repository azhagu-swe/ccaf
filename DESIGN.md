# DESIGN.md — CCAR-F v1.1 Study Suite

## Direction: 4-Theme Semantic Study System (`Dark` · `Light` · `Paper` · `Abyss`)
Token-driven theming via CSS custom properties (`--bg-primary`, `--bg-secondary`, `--bg-elevated`, `--text-primary`, `--text-secondary`, `--text-muted`, `--border-subtle`, `--border-strong`, `--accent-primary`, `--accent-hover`, `--accent-subtle`, `--accent-text`, `--on-accent`, `--shadow-card`).
Persisted via `ccarf_theme_preference` (`"light" | "dark" | "paper" | "abyss" | "system"`), defaulting to `"dark"` with a zero-FOUC inline `<head>` bootstrap.

## 4-Theme Palette Summary
1. **`dark` (Balanced Studio Dark, Default):** `#111318` / `#161920` / `#1E222B` · Text `#F1F5F9` / `#CBD5E1` / `#94A3B8` · Accent `#22C55E` (`--on-accent`: `#0B1117`).
2. **`light` (Crisp Daylight):** `#F8FAFC` / `#F1F5F9` / `#FFFFFF` · Text `#0F172A` / `#334155` / `#475569` · Accent `#16A34A` (`--accent-btn-bg`: `#15803D`, `--on-accent`: `#FFFFFF`).
3. **`paper` (Warm E-Ink Reading):** `#F7F3E8` / `#EFE9D8` / `#FBF8F1` · Text `#292524` / `#44403C` / `#57534E` · Accent `#2F6B3B` (`--on-accent`: `#FBF8F1`).
4. **`abyss` (Ultra-Deep OLED Midnight):** `#04070D` / `#070B14` / `#0C1220` · Text `#E2E8F0` / `#CBD5E1` / `#8B9BB4` · Accent `#22D3EE` (`--on-accent`: `#04070D`).

## Typography
- `--font-sans` (`--font-body`): `"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` (300–700)
- `--font-mono` (`--font-heading` for code/badges/timers): `"JetBrains Mono", ui-monospace, monospace` (400–700)
- Base `16px`, body line-height `1.6`, tabular numerals for timers/metrics.

## Top 5 UX Rules (`ui-ux-pro-max`)
1. **WCAG Contrast & Focus:** Maintain >=4.5:1 text contrast in both themes and clear `2.5px` `:focus-visible` outlines (`--color-ring` / `--green-500`, `2px` offset).
2. **Touch & Interaction Targets:** Ensure interactive controls meet `44px` minimum tap height on mobile (`<=640px`), `>=8px` gaps, `cursor: pointer`, and `150–250ms` transitions.
3. **Responsive 375px–1440px:** Mobile-first single-column stacking, `overflow-x: hidden` on page shell, and `overflow-x: auto` wrappers for wide tables/code blocks.
4. **SVG Icon Discipline:** Use inline SVGs (`aria-hidden="true"`) instead of raw UI emojis (`❌`, `✅`, `🚨`) in tabs, buttons, and status headers.
5. **Motion Restraint:** Honor `@media (prefers-reduced-motion: reduce)` and keep animations subtle (1–2 active elements, no layout-thrashing width/height transitions).
