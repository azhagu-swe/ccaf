/* Master Guide Module: Scenarios, Debounced Search, IntersectionObserver Scroll-Spy, Flip-Cards, Trap Tabs */
import { UI_ICON, escapeHtml } from "./utils.js";
import { t } from "./i18n.js";

const SCENARIOS_DATA = [
  { num: 1, title: "Customer Support Resolution Agent", domains: "D1 (Agentic) · D2 (MCP) · D5 (Escalation)", tools: "get_customer, lookup_order, process_refund, escalate_to_human", desc: "Autonomous support agent targeting 80%+ first-contact resolution on returns, billing disputes, and account issues.", watchOut: "Use PreToolUse hooks (not prompts) to enforce ID verification before refunds and block refunds > $500." },
  { num: 2, title: "Code Generation with Claude Code", domains: "D3 (Claude Code) · D5 (Context)", tools: "CLAUDE.md, Slash Commands, Skills, Plan Mode", desc: "Team-wide Claude Code workflows for feature building, multi-file refactoring, debugging, and documentation.", watchOut: "Use Plan Mode first to map multi-file changes safely before switching to Direct Execution." },
  { num: 3, title: "Multi-Agent Research System", domains: "D1 (Orchestration) · D2 (MCP) · D5 (Context)", tools: "Coordinator, Task tool, WebSearch, DocAnalysis, Synthesis, ReportWriter", desc: "Hub-and-spoke Coordinator delegating parallel research and producing cited reports without context overflow.", watchOut: "Subagents have isolated context—include 'Task' in allowedTools and pass findings + source URLs explicitly." },
  { num: 4, title: "Developer Productivity with Claude", domains: "D2 (Built-in Tools) · D3 (Workflows) · D1 (Agents)", tools: "Read, Write, Edit, Grep, Glob, Bash + MCP Servers", desc: "Helping engineers explore unfamiliar legacy codebases, understand architecture, and automate repetitive tasks.", watchOut: "Prefer Grep & Glob over Bash for codebase searches; use Explore subagents to keep main context clean." },
  { num: 5, title: "Claude Code for Continuous Integration", domains: "D3 (CI/CD) · D4 (Prompt Precision)", tools: "claude -p, --output-format json, --json-schema", desc: "Automated GitHub PR code reviews, test generation, and merge gates with minimal false positives.", watchOut: "Always pass -p (--print) for headless runs and use a fresh Claude instance (not the code generator) for reviews." },
  { num: 6, title: "Structured Data Extraction", domains: "D4 (Structured Output) · D5 (Reliability)", tools: "tool_use + JSON Schema, Validation Loops, Message Batches API", desc: "Extracting validated JSON from messy invoices and PDFs at scale with graceful edge-case handling.", watchOut: "Make optional fields nullable (['string', 'null']) to prevent hallucinations; use Batches API only for async jobs." }
];

const MODULE_CROSS_LINKS = [
  { modId: "mod-1", domain: 1, labs: [{ id: 1, label: "Lab 1: Agentic Loop & Hooks" }, { id: 2, label: "Lab 2: Subagents" }] },
  { modId: "mod-2", domain: 2, labs: [{ id: 3, label: "Lab 3: MCP Tools & Errors" }] },
  { modId: "mod-3", domain: 3, labs: [{ id: 4, label: "Lab 4: Claude Code & CI -p" }] },
  { modId: "mod-4", domain: 4, labs: [{ id: 5, label: "Lab 5: JSON Schema & Retry" }] },
  { modId: "mod-5", domain: 5, labs: [{ id: 6, label: "Lab 6: Context & Escalation" }] }
];

export function injectModuleCrossLinks() {
  MODULE_CROSS_LINKS.forEach((cfg) => {
    const modEl = document.getElementById(cfg.modId);
    if (!modEl) return;
    const existing = modEl.querySelector(".module-links-bar");
    if (existing) existing.remove();
    const firstHeader = modEl.firstElementChild;
    if (!firstHeader) return;

    const bar = document.createElement("div");
    bar.className = "module-links-bar no-print";
    bar.innerHTML = cfg.labs.map((lab) => (
      `<button type="button" class="module-link-pill" data-jump-lab="${lab.id}">${escapeHtml(t("guide.watchLab", { label: lab.label }))}</button>`
    )).join("") + `<button type="button" class="module-link-pill" data-drill-domain="${cfg.domain}">${UI_ICON.target} ${escapeHtml(t("guide.drillDomain", { domain: cfg.domain }))}</button>`;

    firstHeader.insertAdjacentElement("afterend", bar);
  });
}

export function renderScenariosAccordion() {
  const container = document.getElementById("scenariosAccordionContainer");
  if (!container) return;
  container.innerHTML = SCENARIOS_DATA.map((s) => `
    <div class="rounded-2xl border border-emerald-200 bg-forest-50/50 overflow-hidden">
      <button type="button" data-scenario-toggle="${s.num}" aria-expanded="false" class="w-full text-left p-4 flex items-center justify-between gap-2 hover:bg-forest-100 transition">
        <div>
          <span class="text-[11px] font-extrabold text-forest-700 uppercase">Scenario ${s.num} · ${escapeHtml(s.domains)}</span>
          <h4 class="font-extrabold text-sm sm:text-base text-forest-950 mt-0.5">${escapeHtml(s.title)}</h4>
        </div>
        <span id="scen-chev-${s.num}" class="text-xs font-extrabold text-forest-800 bg-white px-2.5 py-1 rounded-lg border border-emerald-200 shrink-0">${escapeHtml(t("common.details"))}</span>
      </button>
      <div id="scen-body-${s.num}" class="accordion-body hidden px-4 pb-4 pt-1 text-xs sm:text-sm text-slate-700 space-y-2 border-t border-emerald-100 bg-white">
        <p class="leading-relaxed">${escapeHtml(s.desc)}</p>
        <div class="text-xs"><strong class="text-forest-900">${escapeHtml(t("guide.toolsInvolved"))}</strong> <code>${escapeHtml(s.tools)}</code></div>
        <div class="p-2.5 rounded-xl bg-forest-100 text-forest-950 text-xs font-semibold">
          <strong>${escapeHtml(t("guide.examWatchOut"))}</strong> ${escapeHtml(s.watchOut)}
        </div>
      </div>
    </div>
  `).join("");
}

function toggleScenarioCard(num, btnEl) {
  const body = document.getElementById("scen-body-" + num);
  const chev = document.getElementById("scen-chev-" + num);
  if (!body || !chev) return;
  const isHidden = body.classList.contains("hidden");
  body.classList.toggle("hidden", !isHidden);
  chev.textContent = isHidden ? t("common.hide") : t("common.details");
  if (btnEl) btnEl.setAttribute("aria-expanded", isHidden ? "true" : "false");
}

let guideSearchIndex = null;
let searchDebounceId = 0;
let pendingSearchRaf = 0;

function ensureGuideSearchIndex() {
  if (guideSearchIndex) return guideSearchIndex;
  const guideMain = document.getElementById("mainContentArea");
  if (!guideMain) return null;
  const blocks = Array.from(guideMain.querySelectorAll(".searchable-block"), (el) => ({ el, text: el.textContent.toLowerCase() }));
  const tasks = Array.from(guideMain.querySelectorAll(".searchable-task"), (el) => ({ el, text: el.textContent.toLowerCase() }));
  guideSearchIndex = { blocks, tasks };
  return guideSearchIndex;
}

function applyGuideSearch(rawQuery) {
  const query = rawQuery.trim().toLowerCase();
  const clearBtn = document.getElementById("clearSearchBtn");
  const statusEl = document.getElementById("searchMatchStatus");
  const idx = ensureGuideSearchIndex();
  if (!idx || !clearBtn || !statusEl) return;

  if (!query) {
    clearBtn.classList.add("hidden");
    statusEl.classList.add("hidden");
    idx.blocks.forEach((b) => b.el.classList.remove("search-hidden"));
    idx.tasks.forEach((tk) => tk.el.classList.remove("search-hidden", "is-search-match"));
    return;
  }

  clearBtn.classList.remove("hidden");
  statusEl.classList.remove("hidden");
  let visibleSections = 0;
  idx.blocks.forEach((item) => {
    const match = item.text.includes(query);
    item.el.classList.toggle("search-hidden", !match);
    if (match) visibleSections += 1;
  });
  let matchedTasks = 0;
  idx.tasks.forEach((taskItem) => {
    const match = taskItem.text.includes(query);
    taskItem.el.classList.toggle("search-hidden", !match);
    taskItem.el.classList.toggle("is-search-match", match);
    if (match) matchedTasks += 1;
  });
  statusEl.textContent = t("guide.searchFound", { sections: visibleSections, tasks: matchedTasks });
}

function filterGuideContent(rawQuery) {
  if (searchDebounceId) clearTimeout(searchDebounceId);
  searchDebounceId = setTimeout(() => {
    searchDebounceId = 0;
    if (pendingSearchRaf) cancelAnimationFrame(pendingSearchRaf);
    pendingSearchRaf = requestAnimationFrame(() => {
      pendingSearchRaf = 0;
      applyGuideSearch(rawQuery);
    });
  }, 80);
}

function switchTrapTab(modPrefix, mode) {
  const trapBtn = document.getElementById(modPrefix + "-trap-btn");
  const fixBtn = document.getElementById(modPrefix + "-fix-btn");
  const trapPanel = document.getElementById(modPrefix + "-trap-panel");
  const fixPanel = document.getElementById(modPrefix + "-fix-panel");
  if (!trapBtn || !fixBtn || !trapPanel || !fixPanel) return;
  const isTrap = mode === "trap";
  trapPanel.classList.toggle("hidden", !isTrap);
  fixPanel.classList.toggle("hidden", isTrap);
  trapBtn.className = isTrap
    ? "flex-1 py-3 px-4 text-xs sm:text-sm font-extrabold bg-coral-100 text-coral-700 border-b-2 border-coral-700 transition inline-flex items-center justify-center gap-2"
    : "flex-1 py-3 px-4 text-xs sm:text-sm font-extrabold text-slate-600 hover:bg-forest-50 transition inline-flex items-center justify-center gap-2";
  fixBtn.className = !isTrap
    ? "flex-1 py-3 px-4 text-xs sm:text-sm font-extrabold bg-forest-100 text-forest-800 border-b-2 border-forest-700 transition inline-flex items-center justify-center gap-2"
    : "flex-1 py-3 px-4 text-xs sm:text-sm font-extrabold text-slate-600 hover:bg-forest-50 transition inline-flex items-center justify-center gap-2";
}

function copyCodeSnippet(btnEl) {
  const codeEl = btnEl.closest(".code-block-wrapper")?.querySelector("pre code");
  if (!codeEl) return;
  const textToCopy = codeEl.innerText;
  const origLabel = btnEl.textContent;
  const markCopied = () => {
    btnEl.textContent = t("common.copied");
    btnEl.classList.add("is-copied");
    setTimeout(() => { btnEl.textContent = origLabel; btnEl.classList.remove("is-copied"); }, 1800);
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(textToCopy).then(markCopied).catch(() => {});
  }
}

let allFlippedGuide = false;
export function flipAllCardsInDoc() {
  allFlippedGuide = !allFlippedGuide;
  document.querySelectorAll("#view-guide .flip-card").forEach((c) => c.classList.toggle("flipped", allFlippedGuide));
}

function setupScrollSpy(isGuideActive) {
  if (!("IntersectionObserver" in window)) return;
  const sectionIds = ["sec-blueprint", "sec-roadmap", "sec-weights", "mod-1", "mod-2", "mod-3", "mod-4", "mod-5"];
  const linkById = new Map();
  document.querySelectorAll("#sidebarNav .nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    if (href?.startsWith("#")) linkById.set(href.slice(1), link);
  });
  let lastActiveId = sectionIds[0];
  const visibleSet = new Set();
  const observer = new IntersectionObserver((entries) => {
    if (!isGuideActive()) return;
    entries.forEach((entry) => {
      if (entry.isIntersecting) visibleSet.add(entry.target.id);
      else visibleSet.delete(entry.target.id);
    });
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (visibleSet.has(id) && el && !el.classList.contains("search-hidden")) {
        if (id !== lastActiveId) {
          linkById.get(lastActiveId)?.classList.remove("active");
          linkById.get(id)?.classList.add("active");
          lastActiveId = id;
        }
        return;
      }
    }
  }, { rootMargin: "-135px 0px -60% 0px", threshold: 0 });
  sectionIds.forEach((id) => { const el = document.getElementById(id); if (el) observer.observe(el); });
}

export function initGuideModule({ isGuideActive, onJumpLab, onDrillDomain, onCloseMobileDrawer }) {
  renderScenariosAccordion();
  injectModuleCrossLinks();
  setupScrollSpy(isGuideActive);

  const searchInput = document.getElementById("sidebarSearchInput");
  if (searchInput) {
    searchInput.addEventListener("focus", ensureGuideSearchIndex, { once: true });
    searchInput.addEventListener("input", (e) => filterGuideContent(e.target.value));
  }
  const clearBtn = document.getElementById("clearSearchBtn");
  if (clearBtn && searchInput) {
    clearBtn.addEventListener("click", () => { searchInput.value = ""; filterGuideContent(""); searchInput.focus(); });
  }
  document.querySelectorAll("#sidebarNav .nav-link").forEach((link) => {
    link.addEventListener("click", () => { if (window.innerWidth < 1024) onCloseMobileDrawer(); });
  });

  const guideView = document.getElementById("view-guide");
  if (!guideView) return;
  guideView.addEventListener("click", (e) => {
    const jumpLabBtn = e.target.closest("[data-jump-lab]");
    if (jumpLabBtn) return onJumpLab(Number(jumpLabBtn.getAttribute("data-jump-lab")));
    const drillBtn = e.target.closest("[data-drill-domain]");
    if (drillBtn) return onDrillDomain(Number(drillBtn.getAttribute("data-drill-domain")));
    const scenBtn = e.target.closest("[data-scenario-toggle]");
    if (scenBtn) return toggleScenarioCard(scenBtn.getAttribute("data-scenario-toggle"), scenBtn);
    const trapBtn = e.target.closest("[data-trap-mod]");
    if (trapBtn) return switchTrapTab(trapBtn.getAttribute("data-trap-mod"), trapBtn.getAttribute("data-trap-mode"));
    const copyBtn = e.target.closest('[data-action="copy-code"]');
    if (copyBtn) return copyCodeSnippet(copyBtn);
    const flipCard = e.target.closest("[data-flip-card]");
    if (flipCard) flipCard.classList.toggle("flipped");
  });
  guideView.addEventListener("keydown", (e) => {
    const flipCard = e.target.closest("[data-flip-card]");
    if (flipCard && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); flipCard.classList.toggle("flipped"); }
  });
}
