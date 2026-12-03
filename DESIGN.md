# DESIGN.md — CCAR-F v1.1 Study Suite

## Direction: Developer Study Console (Dark-First OLED)
Approved via `ui-ux-pro-max` (`FAQ/Documentation Landing` · `Dark Mode (OLED)`).
Dark theme is the default when no `localStorage` preference (`ccarf_theme_preference`) is saved; light theme remains supported via `#themeToggleBtn`.

## Color Tokens
### Dark Theme (Default: `:root`, `[data-theme="dark"]`)
- `--color-background` / `--bg-canvas`: `#0F172A`
- `--color-card` / `--bg-surface`: `#1B2336`
- `--color-muted` / `--bg-surface-alt`: `#272F42`
- `--color-primary` / `--bg-header`: `#1E293B`
- `--color-secondary` / `--bg-sidebar`: `#334155` (surface alt) / `#111A2E` (sidebar)
- `--color-accent` / `--green-500`: `#22C55E` (`--color-on-accent`: `#0F172A`)
- `--color-foreground` / `--text-primary`: `#F8FAFC`
- `--color-muted-foreground` / `--text-muted`: `#94A3B8`
- `--color-border` / `--border-subtle`: `#334155` (`--border-strong`: `#475569`)
- `--color-destructive` / `--danger-fg`: `#EF4444` (text `#FCA5A5` on dark surfaces for >=4.5:1)
- `--color-ring`: `#FFFFFF`

### Light Theme (`[data-theme="light"]`)
- `--bg-canvas`: `#F8FAFC` · `--bg-surface`: `#FFFFFF` · `--bg-surface-alt`: `#F1F5F9`
- `--bg-header`: `#1E293B` · `--bg-sidebar`: `#0F172A` · `--green-600`: `#16A34A`
- `--text-primary`: `#0F172A` · `--text-secondary`: `#334155` · `--text-muted`: `#475569`
- `--border-subtle`: `#CBD5E1` · `--border-strong`: `#94A3B8` · `--danger-fg`: `#B91C1C`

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
