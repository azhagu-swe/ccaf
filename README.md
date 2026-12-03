# CCAR-F v1.1 Interactive Study Suite

A zero-dependency static web application for preparing for the **Claude Certified Architect – Foundations (`CCAR-F`)** exam—combining the **Master Practical Exam Guide**, **6 Interactive Visual Architecture Labs**, and a **6-Set (360-Question) Practice & Exam Simulator** in one responsive GitHub Pages site.

**Live Site:** https://azhagu-swe.github.io/ccaf/  
- Direct views: [`#guide`](https://azhagu-swe.github.io/ccaf/#guide) · [`#labs`](https://azhagu-swe.github.io/ccaf/#labs) · [`#practice`](https://azhagu-swe.github.io/ccaf/#practice)

---

## Features

### 1. Master Practical Exam Guide (`#guide`)
- Full coverage of **all 5 CCAR-F domains** and **30 task statements (`1.1`–`5.6`)**
- Interactive **6 Official Exam Scenarios** explorer
- **Architectural Decision Matrices** and **Exam Trap vs. Winning Fix** comparison tabs
- Syntax-highlighted walkthroughs with one-click **Copy** buttons
- **15 Interactive 3D Memory Flip-Cards** (+ Flip/Unflip All toggle)
- Live sidebar keyword search filter, scroll-spy navigation, mobile slide-over drawer, and print/PDF stylesheet
- Direct module cross-links (**Watch Lab →** and **Drill Domain Questions →**)

### 2. Visual Architecture Labs (`#labs`)
Six step-by-step animated simulators with **Slow (Study)** and **Normal** playback speeds:
1. **Lab 1 (D1):** Agentic Loop (`stop_reason`) & `PreToolUse` Hook Gatekeeper
2. **Lab 2 (D1):** Parallel Subagents (`Task`) & Context Isolation ("Amnesia")
3. **Lab 3 (D2):** MCP Tool Count (4 vs. 18 Tools) & Structured `isError` Recovery
4. **Lab 4 (D3):** Claude Code Config (`paths:` globs, `context: fork`, and CI/CD `-p`)
5. **Lab 5 (D4):** Nullable JSON Schema & Error-Guided Validation Retries
6. **Lab 6 (D5):** Context Attention ("Lost in the Middle") & Escalation Router

### 3. Practice & Exam Engine (`#practice`)
- **6 Complete Practice Sets (`360 / 360` Questions):** Set 1 (`1–60`, 4 official scenarios with hints & trap breakdowns) + Sets 2–6 (`61–360`, domain-weighted questions across Easy, Medium, and Hard difficulties)
- **Learning Mode:** Untimed practice with pinned scenario context, optional 1-sentence Memory Hints, and instant feedback
- **Exam Mode (`120:00` Timer):** Auto-saved in `localStorage` across refreshes with a **Resume Exam** banner, 60-cell question navigator, flagging, and zero mid-test spoilers
- **Targeted Drills:** **Retry Missed Questions** queue and **Domain 1–5 Quick Drills**
- **Score Report & Export:** Scaled score (`100–1,000`, `720` passing), domain performance bars, wrong-only filter, and standalone `.html` study report export

### 4. UI, Accessibility & Offline PWA
- **Light & Dark Theme:** Smooth green palette built with CSS custom properties, persisted in `localStorage`, and aligned to OS `prefers-color-scheme` without load flash
- **Keyboard Shortcuts:**
  - Guide: `/` focuses search
  - Learning / Exam: `1`–`4` or `A`–`D` select options, `←`/`→` navigate, `Enter` checks/advances in Learning Mode, `H` toggles hints, `F` flags questions in Exam Mode, `Esc` closes modals/drawers
- **PWA / Offline Support:** Includes `manifest.webmanifest` and `sw.js` (active on `http:`/`https:`)

---

## Project Structure

```text
CCAF/
├── index.html             # Semantic HTML5 shell (#guide, #labs, #practice)
├── style.css              # Pure CSS3, CSS variables, light/dark themes, responsive & print styles
├── script.js              # Modular vanilla JS engine (theme, router, guide, labs, practice, shortcuts)
├── questions-data.js      # CCAR-F question bank (Sets 1-6 complete; 360 questions total)
├── manifest.webmanifest   # PWA manifest (relative paths)
├── sw.js                  # Lightweight offline Service Worker
├── legacy/                # Original standalone HTML backups
└── README.md
```

---

## CCAR-F Exam Blueprint & Study Roadmap

| Domain | Exam Weight | Approx. Questions | Core Focus |
| :--- | :---: | :---: | :--- |
| **1. Agentic Architecture & Orchestration** | **27%** | ~16 | `stop_reason` loops, Hub-and-Spoke `Task` handoffs, `PreToolUse`/`PostToolUse` hooks |
| **3. Claude Code Configuration & Workflows** | **20%** | ~12 | `CLAUDE.md`, `.claude/rules/` `paths:`, `SKILL.md` `context: fork`, Plan Mode, `claude -p` |
| **4. Prompt Engineering & Structured Output** | **20%** | ~12 | Nullable JSON Schemas, `strict: true`, error-guided retries, Message Batches, `cache_control` |
| **2. Tool Design & MCP Integration** | **18%** | ~11 | 4–5 scoped tools per agent, `.mcp.json`, structured `isError` / `errorCategory`, empty `[]` vs. errors |
| **5. Context Management & Reliability** | **15%** | ~9 | Un-summarized case facts block, trimming tool outputs, escalation rules & ambiguity handling |

- **Format:** `60` scenario-based questions (`120` minutes) · **Passing Score:** `720 / 1,000`
- **Official Research Sources:**
  - **Anthropic Partner Academy (Skilljar):** *Building with the Claude API*, *Claude Code in Action*, *Introduction to Agent Skills*, *Introduction to Model Context Protocol (MCP)* (registration linked to **Pearson VUE** via Claude Partner Network)
  - **Primary Docs:** Claude Messages API & Tool Use, Claude Agent SDK, Claude Code docs, and the MCP Specification

---

## Local Usage & Customization

No build tools or backend are required:
1. Open `index.html` directly in a browser, or serve locally:
   ```powershell
   python -m http.server 8080
   ```
2. **Customizing Questions (`set1`–`set6`):** Edit or add question objects inside `window.CCARF_QUESTION_BANK` in `questions-data.js` (keeping unique numeric `id`s).
3. **Updating GitHub Pages:** After editing files, bump `CACHE_NAME` in `sw.js` (e.g. `ccarf-suite-v2`) so returning browsers pick up fresh assets, then commit and push to `main`.
