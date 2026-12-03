/* ============================================================================
   CCAR-F v1.1 Study Suite — Unified Application Engine
   Modules: ThemeManager · SuiteRouter · CheatDrawer · Modal · Guide · Labs · Practice
   Zero dependencies · Relative paths · GitHub Pages & file:// compatible
   ============================================================================ */
(function () {
  "use strict";

  const QUESTION_BANK = window.CCARF_QUESTION_BANK || {
    set1: [],
    set2: [],
    set3: [],
    set4: [],
    set5: [],
    set6: []
  };

  /* --------------------------------------------------------------------------
     1. THEME MANAGER (Light & Dark Mode with localStorage + System Default)
     -------------------------------------------------------------------------- */
  const THEME_KEY = "ccarf_theme_preference";
  const SUN_SVG = '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>';
  const MOON_SVG = '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>';

  function getSavedTheme() {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      return stored === "dark" || stored === "light" ? stored : null;
    } catch (e) {
      return null;
    }
  }

  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);

    const btn = document.getElementById("themeToggleBtn");
    const icon = document.getElementById("themeToggleIcon");
    const lbl = document.getElementById("themeToggleLabel");
    if (btn && icon && lbl) {
      if (resolved === "dark") {
        icon.innerHTML = SUN_SVG;
        lbl.textContent = "Light";
        btn.setAttribute("aria-label", "Switch to light mode");
      } else {
        icon.innerHTML = MOON_SVG;
        lbl.textContent = "Dark";
        btn.setAttribute("aria-label", "Switch to dark mode");
      }
    }
  }

  function initTheme() {
    applyTheme(getSavedTheme() || "dark");

    const btn = document.getElementById("themeToggleBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme") || "dark";
        const next = current === "dark" ? "light" : "dark";
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {
          /* Safe no-op if storage is restricted */
        }
        applyTheme(next);
      });
    }
  }

  const UI_ICON = {
    ok: '<svg class="ui-ico" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
    bad: '<svg class="ui-ico" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
    warn: '<svg class="ui-ico" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>',
    help: '<svg class="ui-ico" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
    target: '<svg class="ui-ico" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>',
    retry: '<svg class="ui-ico" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>'
  };

  /* --------------------------------------------------------------------------
     2. SHARED HELPERS & MODAL
     -------------------------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRich(str) {
    const parts = String(str || "").split(/(`[^`]+`)/g);
    return parts.map(function (part) {
      if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
        return "<code>" + escapeHtml(part.slice(1, -1)) + "</code>";
      }
      return escapeHtml(part)
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\n/g, "<br>");
    }).join("");
  }

  function formatSeconds(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return String(mins).padStart(2, "0") + ":" + String(rem).padStart(2, "0");
  }

  function arraysEqual(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    const sa = a.slice().sort(function (x, y) { return x - y; });
    const sb = b.slice().sort(function (x, y) { return x - y; });
    for (let i = 0; i < sa.length; i++) {
      if (sa[i] !== sb[i]) return false;
    }
    return true;
  }

  function isModalOpen() {
    const backdrop = document.getElementById("modalBackdrop");
    return !!(backdrop && backdrop.classList.contains("open"));
  }

  function openModal(title, bodyHtml, buttons) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = bodyHtml;
    const actionsEl = document.getElementById("modalActions");
    actionsEl.innerHTML = "";
    buttons.forEach(function (cfg) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn " + (cfg.cls || "btn-outline");
      btn.textContent = cfg.label;
      btn.addEventListener("click", function () {
        closeModal();
        if (cfg.onClick) cfg.onClick();
      });
      actionsEl.appendChild(btn);
    });
    document.getElementById("modalBackdrop").classList.add("open");
  }

  function closeModal() {
    const backdrop = document.getElementById("modalBackdrop");
    if (backdrop) backdrop.classList.remove("open");
  }

  /* --------------------------------------------------------------------------
     3. GLOBAL SUITE ROUTER (Master Guide | Visual Labs | Practice Engine)
     -------------------------------------------------------------------------- */
  let activeSuite = "guide";

  function updateHeaderBadge() {
    const badge = document.getElementById("headerContextBadge");
    if (!badge) return;
    if (activeSuite === "guide") {
      badge.textContent = "v1.1 · Master Guide";
    } else if (activeSuite === "labs") {
      badge.textContent = "v1.1 · Visual Labs";
    } else {
      if (appState.view === "learning") {
        badge.textContent = (appState.customLabel || getSetTitle(appState.activeSetKey)) + " · Learning";
      } else if (appState.view === "exam") {
        badge.textContent = getSetTitle(appState.activeSetKey) + " · Exam";
      } else if (appState.view === "report") {
        badge.textContent = getSetTitle(appState.activeSetKey) + " · Report";
      } else {
        badge.textContent = "v1.1 · Practice Engine";
      }
    }
  }

  function setSuite(suiteName, options) {
    const opts = options || {};
    const valid = suiteName === "labs" || suiteName === "practice" ? suiteName : "guide";
    activeSuite = valid;

    if (valid !== "labs") {
      clearAllTimers();
    }

    ["guide", "labs", "practice"].forEach(function (name) {
      const view = document.getElementById("view-" + name);
      const tab = document.querySelector('[data-suite-tab="' + name + '"]');
      const isMatch = name === valid;
      if (view) view.classList.toggle("hidden", !isMatch);
      if (tab) {
        tab.classList.toggle("is-active", isMatch);
        tab.setAttribute("aria-selected", isMatch ? "true" : "false");
      }
    });

    if (valid === "practice") {
      renderPracticeAll();
    } else {
      renderPracticeHeaderControls();
    }

    updateHeaderBadge();

    if (!opts.skipHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", "#" + valid);
    }
    if (!opts.skipScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  /* --------------------------------------------------------------------------
     4. MASTER GUIDE MODULE (Scenarios, Search, Trap Tabs, Cross-Links)
     -------------------------------------------------------------------------- */
  const SCENARIOS_DATA = [
    {
      num: 1,
      title: "Customer Support Resolution Agent",
      domains: "D1 (Agentic) · D2 (MCP) · D5 (Escalation)",
      tools: "get_customer, lookup_order, process_refund, escalate_to_human",
      desc: "Autonomous support agent targeting 80%+ first-contact resolution on returns, billing disputes, and account issues.",
      watchOut: "Use PreToolUse hooks (not prompts) to enforce ID verification before refunds and block refunds > $500."
    },
    {
      num: 2,
      title: "Code Generation with Claude Code",
      domains: "D3 (Claude Code) · D5 (Context)",
      tools: "CLAUDE.md, Slash Commands, Skills, Plan Mode",
      desc: "Team-wide Claude Code workflows for feature building, multi-file refactoring, debugging, and documentation.",
      watchOut: "Use Plan Mode first to map multi-file changes safely before switching to Direct Execution."
    },
    {
      num: 3,
      title: "Multi-Agent Research System",
      domains: "D1 (Orchestration) · D2 (MCP) · D5 (Context)",
      tools: "Coordinator, Task tool, WebSearch, DocAnalysis, Synthesis, ReportWriter",
      desc: "Hub-and-spoke Coordinator delegating parallel research and producing cited reports without context overflow.",
      watchOut: "Subagents have isolated context—include 'Task' in allowedTools and pass findings + source URLs explicitly."
    },
    {
      num: 4,
      title: "Developer Productivity with Claude",
      domains: "D2 (Built-in Tools) · D3 (Workflows) · D1 (Agents)",
      tools: "Read, Write, Edit, Grep, Glob, Bash + MCP Servers",
      desc: "Helping engineers explore unfamiliar legacy codebases, understand architecture, and automate repetitive tasks.",
      watchOut: "Prefer Grep & Glob over Bash for codebase searches; use Explore subagents to keep main context clean."
    },
    {
      num: 5,
      title: "Claude Code for Continuous Integration",
      domains: "D3 (CI/CD) · D4 (Prompt Precision)",
      tools: "claude -p, --output-format json, --json-schema",
      desc: "Automated GitHub PR code reviews, test generation, and merge gates with minimal false positives.",
      watchOut: "Always pass -p (--print) for headless runs and use a fresh Claude instance (not the code generator) for reviews."
    },
    {
      num: 6,
      title: "Structured Data Extraction",
      domains: "D4 (Structured Output) · D5 (Reliability)",
      tools: "tool_use + JSON Schema, Validation Loops, Message Batches API",
      desc: "Extracting validated JSON from messy invoices and PDFs at scale with graceful edge-case handling.",
      watchOut: "Make optional fields nullable (['string', 'null']) to prevent hallucinations; use Batches API only for async jobs."
    }
  ];

  const MODULE_CROSS_LINKS = [
    { modId: "mod-1", domain: 1, labs: [{ id: 1, label: "Lab 1: Agentic Loop & Hooks" }, { id: 2, label: "Lab 2: Subagents" }] },
    { modId: "mod-2", domain: 2, labs: [{ id: 3, label: "Lab 3: MCP Tools & Errors" }] },
    { modId: "mod-3", domain: 3, labs: [{ id: 4, label: "Lab 4: Claude Code & CI -p" }] },
    { modId: "mod-4", domain: 4, labs: [{ id: 5, label: "Lab 5: JSON Schema & Retry" }] },
    { modId: "mod-5", domain: 5, labs: [{ id: 6, label: "Lab 6: Context & Escalation" }] }
  ];

  function injectModuleCrossLinks() {
    MODULE_CROSS_LINKS.forEach(function (cfg) {
      const modEl = document.getElementById(cfg.modId);
      if (!modEl || modEl.querySelector(".module-links-bar")) return;
      const firstHeader = modEl.firstElementChild;
      if (!firstHeader) return;

      const bar = document.createElement("div");
      bar.className = "module-links-bar no-print";
      bar.innerHTML = cfg.labs.map(function (lab) {
        return `<button type="button" class="module-link-pill" data-jump-lab="${lab.id}">▶ Watch ${escapeHtml(lab.label)}</button>`;
      }).join("") + `<button type="button" class="module-link-pill" data-drill-domain="${cfg.domain}">${UI_ICON.target} Drill Domain ${cfg.domain} Questions →</button>`;

      firstHeader.insertAdjacentElement("afterend", bar);
    });
  }

  function renderScenariosAccordion() {
    const container = document.getElementById("scenariosAccordionContainer");
    if (!container) return;
    container.innerHTML = SCENARIOS_DATA.map(function (s) {
      return `
        <div class="rounded-2xl border border-emerald-200 bg-forest-50/50 overflow-hidden">
          <button type="button" data-scenario-toggle="${s.num}" aria-expanded="false" class="w-full text-left p-4 flex items-center justify-between gap-2 hover:bg-forest-100 transition">
            <div>
              <span class="text-[11px] font-extrabold text-forest-700 uppercase">Scenario ${s.num} · ${escapeHtml(s.domains)}</span>
              <h4 class="font-extrabold text-sm sm:text-base text-forest-950 mt-0.5">${escapeHtml(s.title)}</h4>
            </div>
            <span id="scen-chev-${s.num}" class="text-xs font-extrabold text-forest-800 bg-white px-2.5 py-1 rounded-lg border border-emerald-200 shrink-0">
              Details ▼
            </span>
          </button>
          <div id="scen-body-${s.num}" class="accordion-body hidden px-4 pb-4 pt-1 text-xs sm:text-sm text-slate-700 space-y-2 border-t border-emerald-100 bg-white">
            <p class="leading-relaxed">${escapeHtml(s.desc)}</p>
            <div class="text-xs"><strong class="text-forest-900">Key Tools:</strong> <code>${escapeHtml(s.tools)}</code></div>
            <div class="p-2.5 rounded-xl bg-forest-100 text-forest-950 text-xs font-semibold">
              <strong>#1 Exam Watch-Out:</strong> ${escapeHtml(s.watchOut)}
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  function toggleScenarioCard(num, btnEl) {
    const body = document.getElementById("scen-body-" + num);
    const chev = document.getElementById("scen-chev-" + num);
    if (!body || !chev) return;
    const isHidden = body.classList.contains("hidden");
    body.classList.toggle("hidden", !isHidden);
    chev.textContent = isHidden ? "Hide ▲" : "Details ▼";
    if (btnEl) btnEl.setAttribute("aria-expanded", isHidden ? "true" : "false");
  }

  function filterGuideContent(rawQuery) {
    const query = rawQuery.trim().toLowerCase();
    const clearBtn = document.getElementById("clearSearchBtn");
    const statusEl = document.getElementById("searchMatchStatus");
    const guideMain = document.getElementById("mainContentArea");
    if (!guideMain || !clearBtn || !statusEl) return;

    const blocks = guideMain.querySelectorAll(".searchable-block");
    const tasks = guideMain.querySelectorAll(".searchable-task");

    if (!query) {
      clearBtn.classList.add("hidden");
      statusEl.classList.add("hidden");
      blocks.forEach(function (b) { b.classList.remove("search-hidden"); });
      tasks.forEach(function (t) { t.classList.remove("search-hidden", "is-search-match"); });
      return;
    }

    clearBtn.classList.remove("hidden");
    statusEl.classList.remove("hidden");

    let visibleSections = 0;
    blocks.forEach(function (block) {
      const match = block.textContent.toLowerCase().includes(query);
      block.classList.toggle("search-hidden", !match);
      if (match) visibleSections += 1;
    });

    let matchedTasks = 0;
    tasks.forEach(function (task) {
      const match = task.textContent.toLowerCase().includes(query);
      task.classList.toggle("search-hidden", !match);
      task.classList.toggle("is-search-match", match);
      if (match) matchedTasks += 1;
    });

    statusEl.textContent = "Found " + visibleSections + " section(s) & " + matchedTasks + " task statement(s)";
  }

  function switchTrapTab(modPrefix, mode) {
    const trapBtn = document.getElementById(modPrefix + "-trap-btn");
    const fixBtn = document.getElementById(modPrefix + "-fix-btn");
    const trapPanel = document.getElementById(modPrefix + "-trap-panel");
    const fixPanel = document.getElementById(modPrefix + "-fix-panel");
    if (!trapBtn || !fixBtn || !trapPanel || !fixPanel) return;

    if (mode === "trap") {
      trapPanel.classList.remove("hidden");
      fixPanel.classList.add("hidden");
      trapBtn.className = "flex-1 py-3 px-4 text-xs sm:text-sm font-extrabold bg-coral-100 text-coral-700 border-b-2 border-coral-700 transition inline-flex items-center justify-center gap-2";
      fixBtn.className = "flex-1 py-3 px-4 text-xs sm:text-sm font-extrabold text-slate-600 hover:bg-forest-50 transition inline-flex items-center justify-center gap-2";
    } else {
      fixPanel.classList.remove("hidden");
      trapPanel.classList.add("hidden");
      fixBtn.className = "flex-1 py-3 px-4 text-xs sm:text-sm font-extrabold bg-forest-100 text-forest-800 border-b-2 border-forest-700 transition inline-flex items-center justify-center gap-2";
      trapBtn.className = "flex-1 py-3 px-4 text-xs sm:text-sm font-extrabold text-slate-600 hover:bg-forest-50 transition inline-flex items-center justify-center gap-2";
    }
  }

  function copyCodeSnippet(btnEl) {
    const wrapper = btnEl.closest(".code-block-wrapper");
    const codeEl = wrapper ? wrapper.querySelector("pre code") : null;
    if (!codeEl) return;

    const textToCopy = codeEl.innerText;
    const origLabel = btnEl.textContent;
    const markCopied = function () {
      btnEl.textContent = "Copied ✓";
      btnEl.classList.add("is-copied");
      setTimeout(function () {
        btnEl.textContent = origLabel;
        btnEl.classList.remove("is-copied");
      }, 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy).then(markCopied).catch(function () {
        fallbackCopy(textToCopy, markCopied, btnEl);
      });
    } else {
      fallbackCopy(textToCopy, markCopied, btnEl);
    }
  }

  function fallbackCopy(text, onSuccess, btnEl) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      onSuccess();
    } catch (err) {
      btnEl.textContent = "Select & Ctrl+C";
    } finally {
      document.body.removeChild(textarea);
    }
  }

  let allFlippedGuide = false;
  function flipAllCardsInDoc() {
    allFlippedGuide = !allFlippedGuide;
    document.querySelectorAll("#view-guide .flip-card").forEach(function (card) {
      card.classList.toggle("flipped", allFlippedGuide);
    });
  }

  function setGuideSidebarOpen(open) {
    const sidebar = document.getElementById("leftSidebar");
    const backdrop = document.getElementById("mobileDrawerBackdrop");
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle("is-open", open);
    backdrop.classList.toggle("hidden", !open);
  }

  function setupScrollSpy() {
    const sectionIds = ["sec-blueprint", "sec-roadmap", "sec-weights", "mod-1", "mod-2", "mod-3", "mod-4", "mod-5"];
    const navLinks = document.querySelectorAll("#sidebarNav .nav-link");

    window.addEventListener("scroll", function () {
      if (activeSuite !== "guide") return;
      let currentId = sectionIds[0];
      const scrollPos = window.scrollY + 150;

      sectionIds.forEach(function (id) {
        const el = document.getElementById(id);
        if (el && !el.classList.contains("search-hidden") && el.offsetTop <= scrollPos) {
          currentId = id;
        }
      });

      navLinks.forEach(function (link) {
        link.classList.toggle("active", link.getAttribute("href") === "#" + currentId);
      });
    }, { passive: true });
  }

  function initGuideModule() {
    renderScenariosAccordion();
    injectModuleCrossLinks();
    setupScrollSpy();

    const searchInput = document.getElementById("sidebarSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", function (e) {
        filterGuideContent(e.target.value);
      });
    }

    const clearBtn = document.getElementById("clearSearchBtn");
    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", function () {
        searchInput.value = "";
        filterGuideContent("");
        searchInput.focus();
      });
    }

    const openSidebarBtn = document.getElementById("openGuideSidebarBtn");
    const closeSidebarBtn = document.getElementById("closeGuideSidebarBtn");
    const backdrop = document.getElementById("mobileDrawerBackdrop");
    if (openSidebarBtn) openSidebarBtn.addEventListener("click", function () { setGuideSidebarOpen(true); });
    if (closeSidebarBtn) closeSidebarBtn.addEventListener("click", function () { setGuideSidebarOpen(false); });
    if (backdrop) backdrop.addEventListener("click", function () { setGuideSidebarOpen(false); });

    document.querySelectorAll("#sidebarNav .nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.innerWidth < 1024) setGuideSidebarOpen(false);
      });
    });

    const guideView = document.getElementById("view-guide");
    if (guideView) {
      guideView.addEventListener("click", function (e) {
        const jumpLabBtn = e.target.closest("[data-jump-lab]");
        if (jumpLabBtn) {
          const labNum = Number(jumpLabBtn.getAttribute("data-jump-lab"));
          setSuite("labs");
          selectLab(labNum);
          return;
        }
        const drillDomBtn = e.target.closest("[data-drill-domain]");
        if (drillDomBtn) {
          const domId = Number(drillDomBtn.getAttribute("data-drill-domain"));
          setSuite("practice");
          launchDomainDrill(domId);
          return;
        }
        const scenBtn = e.target.closest("[data-scenario-toggle]");
        if (scenBtn) {
          toggleScenarioCard(scenBtn.getAttribute("data-scenario-toggle"), scenBtn);
          return;
        }
        const trapBtn = e.target.closest("[data-trap-mod]");
        if (trapBtn) {
          switchTrapTab(trapBtn.getAttribute("data-trap-mod"), trapBtn.getAttribute("data-trap-mode"));
          return;
        }
        const copyBtn = e.target.closest('[data-action="copy-code"]');
        if (copyBtn) {
          copyCodeSnippet(copyBtn);
          return;
        }
        const flipCard = e.target.closest("[data-flip-card]");
        if (flipCard) {
          flipCard.classList.toggle("flipped");
        }
      });

      guideView.addEventListener("keydown", function (e) {
        const flipCard = e.target.closest("[data-flip-card]");
        if (flipCard && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          flipCard.classList.toggle("flipped");
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
     5. VISUAL ARCHITECTURE LABS MODULE (6 Interactive Labs)
     -------------------------------------------------------------------------- */
  let animSpeedMs = 1100;
  let activeTimers = [];

  function clearAllTimers() {
    activeTimers.forEach(function (id) { clearTimeout(id); });
    activeTimers = [];
  }

  function setAnimSpeed(ms) {
    animSpeedMs = ms;
    const slowBtn = document.getElementById("speedSlowBtn");
    const normBtn = document.getElementById("speedNormalBtn");
    if (!slowBtn || !normBtn) return;
    slowBtn.classList.toggle("is-active", ms > 1200);
    normBtn.classList.toggle("is-active", ms <= 1200);
  }

  function selectLab(num) {
    clearAllTimers();
    for (let i = 1; i <= 6; i++) {
      const panel = document.getElementById("lab-" + i);
      const tab = document.getElementById("tab-" + i);
      if (panel) panel.classList.toggle("hidden", i !== num);
      if (tab) tab.classList.toggle("active", i === num);
    }
  }

  /* Lab 1: Agentic Loop & PreToolUse Hook */
  let l1Scenario = "valid";
  let l1Step = 0;

  function setLab1Scenario(scen) {
    l1Scenario = scen;
    ["valid", "unverified", "over500"].forEach(function (key) {
      const btn = document.getElementById("l1-scen-" + key);
      if (!btn) return;
      btn.className = key === scen ? "chip-btn is-active" : "chip-btn";
    });
    resetLab1();
  }

  function resetLab1() {
    clearAllTimers();
    l1Step = 0;
    ["l1-node-user", "l1-node-claude", "l1-node-hook", "l1-node-tools"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.classList.remove("active-green", "active-amber", "active-red");
    });
    ["l1-tool-verify", "l1-tool-refund", "l1-tool-escalate"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.className = "tool-chip";
    });

    const msgs = {
      valid: '"Hi, I\'m Maya (ID: C-88). Please refund $120 for Order #501."',
      unverified: '"Refund $90 to my card right now!" (No ID verified yet)',
      over500: '"My laptop arrived smashed. I\'m verified ID C-88—refund $650!"'
    };
    document.getElementById("l1-user-msg").textContent = msgs[l1Scenario];
    document.getElementById("l1-stop-reason").textContent = "waiting...";
    document.getElementById("l1-claude-thought").textContent = "Waiting to receive message...";
    const hookBadge = document.getElementById("l1-hook-status");
    hookBadge.className = "status-badge";
    hookBadge.textContent = "Idle";
    document.getElementById("l1-tool-result").textContent = "No tool executed yet";
    document.getElementById("l1-step-badge").textContent = "STEP 0 / 5";
    document.getElementById("l1-narrator").innerHTML = "Click <strong>Auto-Play</strong> or <strong>Next Step</strong> to watch the agentic loop execute!";
  }

  function stepLab1() {
    l1Step += 1;
    if (l1Step > 5) {
      resetLab1();
      return;
    }

    document.getElementById("l1-step-badge").textContent = "STEP " + l1Step + " / 5";
    ["l1-node-user", "l1-node-claude", "l1-node-hook", "l1-node-tools"].forEach(function (id) {
      document.getElementById(id).classList.remove("active-green", "active-amber", "active-red");
    });

    if (l1Step === 1) {
      document.getElementById("l1-node-user").classList.add("active-green");
      document.getElementById("l1-narrator").innerHTML = "<strong>Step 1:</strong> User message enters the Claude Agent SDK conversation history.";
    } else if (l1Step === 2) {
      document.getElementById("l1-node-claude").classList.add("active-green");
      document.getElementById("l1-stop-reason").textContent = '"tool_use"';
      if (l1Scenario === "valid") {
        document.getElementById("l1-claude-thought").textContent = "Claude verifies ID C-88 first, then requests process_refund($120).";
      } else if (l1Scenario === "unverified") {
        document.getElementById("l1-claude-thought").textContent = "Claude mistakenly tries to call process_refund($90) BEFORE get_customer!";
      } else {
        document.getElementById("l1-claude-thought").textContent = "Claude tries to call process_refund($650) for the broken laptop.";
      }
      document.getElementById("l1-narrator").innerHTML = '<strong>Step 2:</strong> Claude responds with <code>stop_reason === "tool_use"</code>, keeping the agentic loop active.';
    } else if (l1Step === 3) {
      const hookNode = document.getElementById("l1-node-hook");
      const hookBadge = document.getElementById("l1-hook-status");
      if (l1Scenario === "valid") {
        hookNode.classList.add("active-green");
        hookBadge.className = "status-badge is-ok";
        hookBadge.textContent = "✓ ALLOWED (Verified & <= $500)";
        document.getElementById("l1-narrator").innerHTML = "<strong>Step 3:</strong> <code>PreToolUse</code> hook confirms ID is verified and $120 &le; $500. Tool call passes!";
      } else if (l1Scenario === "unverified") {
        hookNode.classList.add("active-red");
        hookBadge.className = "status-badge is-bad";
        hookBadge.textContent = "✕ BLOCKED: Verify ID First!";
        document.getElementById("l1-narrator").innerHTML = "<strong>Step 3 (Deterministic Gate):</strong> Hook blocks <code>process_refund</code> because <code>customer_verified</code> is false!";
      } else {
        hookNode.classList.add("active-red");
        hookBadge.className = "status-badge is-bad";
        hookBadge.textContent = "✕ BLOCKED: $650 > $500 Cap!";
        document.getElementById("l1-narrator").innerHTML = "<strong>Step 3 (Deterministic Gate):</strong> Hook intercepts <code>amount: 650</code> (&gt; $500 limit) and redirects to human escalation!";
      }
    } else if (l1Step === 4) {
      document.getElementById("l1-node-tools").classList.add("active-green");
      if (l1Scenario === "valid") {
        document.getElementById("l1-tool-verify").className = "tool-chip is-ok";
        document.getElementById("l1-tool-refund").className = "tool-chip is-ok";
        document.getElementById("l1-tool-result").textContent = "Refund #RF-99 ($120) completed!";
        document.getElementById("l1-narrator").innerHTML = "<strong>Step 4:</strong> MCP backend executes <code>process_refund</code> and appends <code>tool_result</code> to context.";
      } else if (l1Scenario === "unverified") {
        document.getElementById("l1-tool-verify").className = "tool-chip is-warn";
        document.getElementById("l1-tool-result").textContent = "Claude redirected to call get_customer() first!";
        document.getElementById("l1-narrator").innerHTML = "<strong>Step 4:</strong> Hook error message tells Claude to call <code>get_customer</code> first. Zero unauthorized access!";
      } else {
        document.getElementById("l1-tool-escalate").className = "tool-chip is-warn";
        document.getElementById("l1-tool-result").textContent = "Escalated to Human with structured summary!";
        document.getElementById("l1-narrator").innerHTML = "<strong>Step 4:</strong> Claude calls <code>escalate_to_human</code> with Customer ID, $650 amount, and root cause.";
      }
    } else if (l1Step === 5) {
      document.getElementById("l1-node-claude").classList.add("active-green");
      document.getElementById("l1-stop-reason").textContent = '"end_turn"';
      document.getElementById("l1-claude-thought").textContent = "Final reply sent to customer. Loop exits cleanly!";
      document.getElementById("l1-narrator").innerHTML = '<strong>Step 5 (Complete):</strong> Claude sets <code>stop_reason === "end_turn"</code> and your code exits the loop cleanly.';
    }
  }

  function playLab1() {
    resetLab1();
    for (let s = 1; s <= 5; s++) {
      activeTimers.push(setTimeout(stepLab1, s * animSpeedMs));
    }
  }

  /* Lab 2: Parallel Subagents & Amnesia */
  let l2Mode = "fix";
  let l2Step = 0;

  function setLab2Mode(mode) {
    l2Mode = mode;
    const fixBtn = document.getElementById("l2-mode-fix");
    const trapBtn = document.getElementById("l2-mode-trap");
    if (fixBtn && trapBtn) {
      fixBtn.className = mode === "fix" ? "chip-btn is-active" : "chip-btn";
      trapBtn.className = mode === "trap" ? "chip-btn is-trap-active" : "chip-btn";
    }
    resetLab2();
  }

  function resetLab2() {
    clearAllTimers();
    l2Step = 0;
    ["l2-node-coord", "l2-sub-1", "l2-sub-2", "l2-sub-3"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.classList.remove("active-green", "active-amber", "active-red");
    });
    document.getElementById("l2-sub1-mem").textContent = "Memory: Empty (Starts with blank slate)";
    document.getElementById("l2-sub2-mem").textContent = "Memory: Empty (Starts with blank slate)";
    document.getElementById("l2-sub3-mem").textContent = "Memory: Empty (Cannot see Subagent 1 or 2!)";
    document.getElementById("l2-step-badge").textContent = "STEP 0 / 4";
    document.getElementById("l2-latency-pill").textContent = "Latency: 0s";
    document.getElementById("l2-narrator").innerHTML = "Click <strong>Auto-Play</strong> or <strong>Next Step</strong> to compare parallel spawning &amp; explicit context handoff.";
  }

  function stepLab2() {
    l2Step += 1;
    if (l2Step > 4) {
      resetLab2();
      return;
    }
    document.getElementById("l2-step-badge").textContent = "STEP " + l2Step + " / 4";
    ["l2-node-coord", "l2-sub-1", "l2-sub-2", "l2-sub-3"].forEach(function (id) {
      document.getElementById(id).classList.remove("active-green", "active-amber", "active-red");
    });

    if (l2Step === 1) {
      document.getElementById("l2-node-coord").classList.add("active-green");
      if (l2Mode === "fix") {
        document.getElementById("l2-narrator").innerHTML = "<strong>Step 1:</strong> Coordinator emits <strong>2 parallel <code>Task</code> tool calls in ONE turn</strong> (AWS + GCP) so both run simultaneously!";
      } else {
        document.getElementById("l2-narrator").innerHTML = "<strong>Step 1 (Slow):</strong> Coordinator spawns Subagent 1 alone first, waiting sequentially before spawning Subagent 2.";
      }
    } else if (l2Step === 2) {
      document.getElementById("l2-sub-1").classList.add("active-green");
      document.getElementById("l2-sub-2").classList.add("active-green");
      document.getElementById("l2-sub1-mem").innerHTML = "<strong>Found:</strong> AWS H100 = $3.90/hr<br/><code>source: aws.amazon.com/ec2</code>";
      document.getElementById("l2-sub2-mem").innerHTML = "<strong>Found:</strong> GCP H100 = $3.65/hr<br/><code>source: cloud.google.com/gpu</code>";
      document.getElementById("l2-latency-pill").textContent = l2Mode === "fix" ? "Latency: 4s (Parallel!)" : "Latency: 8s (2x Slower)";
      document.getElementById("l2-narrator").innerHTML = "<strong>Step 2:</strong> Both subagents return structured findings + source URLs back to the Coordinator hub.";
    } else if (l2Step === 3) {
      document.getElementById("l2-node-coord").classList.add("active-green");
      if (l2Mode === "fix") {
        document.getElementById("l2-narrator").innerHTML = "<strong>Step 3:</strong> Coordinator bundles <strong>all findings + URLs</strong> directly into ReportWriterAgent's Task prompt.";
      } else {
        document.getElementById("l2-narrator").innerHTML = '<strong>Step 3 (Trap):</strong> Coordinator says <em>"Write the report based on earlier research"</em> without pasting findings!';
      }
    } else if (l2Step === 4) {
      const sub3 = document.getElementById("l2-sub-3");
      if (l2Mode === "fix") {
        sub3.classList.add("active-green");
        document.getElementById("l2-sub3-mem").innerHTML = "<strong class='text-forest-800'>✓ Complete Cited Report:</strong><br/>AWS ($3.90) vs GCP ($3.65) with verified URLs!";
        document.getElementById("l2-latency-pill").textContent = "Total Latency: 6s · 100% Cited";
        document.getElementById("l2-narrator").innerHTML = "<strong>Step 4 (Success):</strong> ReportWriterAgent receives explicit context and delivers a verified, cited report!";
      } else {
        sub3.classList.add("active-red");
        document.getElementById("l2-sub3-mem").innerHTML = "<strong class='text-coral-700'>✕ Hallucination / Missing Data:</strong><br/>Subagent has amnesia—cannot see Subagent 1 or 2!";
        document.getElementById("l2-latency-pill").textContent = "Total Latency: 11s · Broken";
        document.getElementById("l2-narrator").innerHTML = "<strong>Step 4 (Failed):</strong> Because subagents do NOT share memory, ReportWriterAgent had zero research facts!";
      }
    }
  }

  function playLab2() {
    resetLab2();
    for (let s = 1; s <= 4; s++) {
      activeTimers.push(setTimeout(stepLab2, s * animSpeedMs));
    }
  }

  /* Lab 3: MCP Tool Count & Error Recovery */
  function simulateToolCount(count) {
    const bar = document.getElementById("l3-conf-bar");
    const confLabel = document.getElementById("l3-conf-label");
    const tokLabel = document.getElementById("l3-token-label");
    const msg = document.getElementById("l3-tool-msg");
    if (!bar || !confLabel || !tokLabel || !msg) return;

    if (count === 4) {
      bar.style.width = "98%";
      bar.className = "lab-progress-bar";
      confLabel.textContent = "98% (Sharp Focus)";
      confLabel.className = "text-forest-800 font-extrabold";
      tokLabel.textContent = "~650 tokens";
      msg.className = "lab-callout is-ok";
      msg.innerHTML = `${UI_ICON.ok} With 4 cohesive tools, Claude picks <code>lookup_order</code> cleanly on Turn 1 with low token overhead.`;
    } else {
      bar.style.width = "54%";
      bar.className = "lab-progress-bar is-bad";
      confLabel.textContent = "54% (High Tool Confusion!)";
      confLabel.className = "text-coral-700 font-extrabold";
      tokLabel.textContent = "~3,800 tokens / turn";
      msg.className = "lab-callout is-bad";
      msg.innerHTML = `${UI_ICON.bad} With 18 overlapping micro-tools (<code>get_order_date</code>, <code>get_ship_status</code>, <code>check_tracking</code>...), Claude confuses parameters and wastes 6x tokens.`;
    }
  }

  function simulateMcpError(type) {
    const stage = document.getElementById("l3-error-stage");
    if (!stage) return;

    if (type === "transient") {
      stage.innerHTML = `
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="pill pill-amber">isError: true · errorCategory: "transient"</span>
          <span class="font-mono text-[11px] font-bold text-forest-800">isRetryable: true</span>
        </div>
        <p class="text-xs text-slate-800 font-semibold mt-1">MCP Response: <code>{"errorCategory":"transient","isRetryable":true,"message":"Upstream 503 timeout"}</code></p>
        <div class="lab-callout is-ok">
          <strong>Claude Action:</strong> Waits with exponential backoff (1s → 2s) and retries <code>lookup_order</code> automatically!
        </div>
      `;
    } else if (type === "validation") {
      stage.innerHTML = `
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="pill pill-red">isError: true · errorCategory: "validation"</span>
          <span class="font-mono text-[11px] font-bold text-coral-700">isRetryable: false</span>
        </div>
        <p class="text-xs text-slate-800 font-semibold mt-1">MCP Response: <code>{"errorCategory":"validation","isRetryable":false,"message":"Use ORD-XXXXX format"}</code></p>
        <div class="lab-callout is-ok">
          <strong>Claude Action:</strong> Does NOT retry blindly! Politely asks the customer for their <code>ORD-XXXXX</code> order number.
        </div>
      `;
    } else {
      stage.innerHTML = `
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="pill pill-green">isError: false · Valid Empty Result</span>
          <span class="font-mono text-[11px] font-bold text-forest-800">results: []</span>
        </div>
        <p class="text-xs text-slate-800 font-semibold mt-1">MCP Response: <code>{"isError":false,"results":[],"message":"0 orders found in last 30 days"}</code></p>
        <div class="lab-callout is-ok">
          <strong>Claude Action:</strong> Knows the query succeeded cleanly (not a server crash) and informs the user no recent orders exist.
        </div>
      `;
    }
  }

  /* Lab 4: Claude Code Config & CI/CD */
  function triggerClaudeCodeAction(action) {
    const slot = document.getElementById("l4-dynamic-slot");
    const usage = document.getElementById("l4-context-usage");
    const takeaway = document.getElementById("l4-takeaway");
    if (!slot || !usage || !takeaway) return;

    if (action === "app") {
      usage.textContent = "16% Full (Lean)";
      slot.className = "lab-callout";
      slot.innerHTML = "<strong>Editing <code>src/payments/refund.ts</code>:</strong> Test rules in <code>.claude/rules/testing.md</code> stay <strong>UNLOADED</strong> because file does not match <code>**/*.test.tsx</code>.";
      takeaway.innerHTML = "<strong>Memory Rule:</strong> Path-scoped rules stay out of context until matching files are touched, keeping token usage lean.";
    } else if (action === "test") {
      usage.textContent = "22% Full (Rule Auto-Loaded!)";
      slot.className = "lab-callout is-ok";
      slot.innerHTML = '<strong>✓ Matched <code>paths: ["**/*.test.tsx"]</code>!</strong> Automatically injected <code>.claude/rules/testing.md</code> (mock HTTP calls &amp; assert edge cases).';
      takeaway.innerHTML = "<strong>Memory Rule:</strong> Use <code>.claude/rules/</code> with YAML <code>paths:</code> globs for file-type conventions across directories.";
    } else if (action === "skill") {
      usage.textContent = "18% Full (Isolated Fork!)";
      slot.className = "lab-callout is-warn";
      slot.innerHTML = "<strong>Spawned Forked Subagent (<code>context: fork</code>):</strong> Scanned 80 files (45,000 tokens) inside isolated fork → returned ONLY a 3-line summary to main chat!";
      takeaway.innerHTML = "<strong>Memory Rule:</strong> Set <code>context: fork</code> in <code>SKILL.md</code> so heavy audits never pollute your main coding conversation.";
    } else if (action === "cicd") {
      usage.textContent = "Headless CI Exit Code 0";
      slot.className = "lab-callout is-ok";
      slot.innerHTML = "<strong>CI/CD Print Mode (<code>-p</code>):</strong> Ran non-interactively in fresh session, emitted valid JSON matching <code>--json-schema</code>, and exited cleanly.";
      takeaway.innerHTML = "<strong>Memory Rule:</strong> Always pass <code>-p</code> (<code>--print</code>) + <code>--output-format json</code> in CI/CD pipelines.";
    }
  }

  /* Lab 5: JSON Schema & Validation Retry */
  function runLab5(mode) {
    const jsonCard = document.getElementById("l5-json-card");
    const valCard = document.getElementById("l5-val-card");
    const jsonOut = document.getElementById("l5-json-output");
    const valOut = document.getElementById("l5-val-output");
    if (!jsonCard || !valCard || !jsonOut || !valOut) return;

    jsonCard.classList.remove("active-green", "active-red");
    valCard.classList.remove("active-green", "active-red");

    if (mode === "trap") {
      jsonCard.classList.add("active-red");
      valCard.classList.add("active-red");
      jsonOut.textContent = '{\n  "po_number": "PO-0000", // HALLUCINATED!\n  "calculated_subtotal": 1200,\n  "stated_total": 1250\n}';
      valOut.innerHTML = '<strong class="text-coral-700">✕ Failed &amp; Corrupt:</strong><br/>1. Non-nullable schema forced fake <code>"PO-0000"</code>.<br/>2. Blind retry without error feedback repeated <code>1200 != 1250</code>.';
    } else {
      jsonCard.classList.add("active-green");
      valCard.classList.add("active-green");
      jsonOut.textContent = '{\n  "po_number": null, // HONEST NULL!\n  "calculated_subtotal": 1200,\n  "port_tax": 50,\n  "stated_total": 1250\n}';
      valOut.innerHTML = '<strong class="text-forest-800">✓ Passed on Error-Guided Retry:</strong><br/>1. Nullable <code>["string","null"]</code> output clean <code>null</code>.<br/>2. Validator fed back <em>"1200 != 1250; check tax"</em> → Claude found $50 Port Tax!';
    }
  }

  /* Lab 6: Context Attention & Escalation Router */
  function setLab6Context(mode) {
    const mid = document.getElementById("l6-middle-box");
    if (!mid) return;
    if (mode === "bloated") {
      mid.className = "lab-callout is-bad flex justify-between gap-2";
      mid.innerHTML = "<span>MIDDLE (Lost in the Middle): Turn 2 Customer ID buried under 40-field raw JSON</span><span>52% Recall (Risk!)</span>";
    } else {
      mid.className = "lab-callout is-ok flex justify-between gap-2 font-bold";
      mid.innerHTML = "<span>PINNED CASE FACTS AT TOP + 5-Field Trimmed JSON</span><span>99% Recall!</span>";
    }
  }

  function testEscalation(type) {
    const box = document.getElementById("l6-esc-result");
    if (!box) return;
    if (type === "angry") {
      box.innerHTML = `
        <div class="font-extrabold text-forest-800 inline-flex items-center gap-1.5">${UI_ICON.ok} Decision: Resolve Autonomously (Do NOT Escalate on Tone Alone)</div>
        <p class="text-slate-700 mt-1">Customer sentiment/anger is an unreliable escalation proxy. Acknowledge frustration politely, call <code>lookup_order</code>, and give the tracking link.</p>
      `;
    } else if (type === "human") {
      box.innerHTML = `
        <div class="font-extrabold text-amberflag-700 inline-flex items-center gap-1.5">${UI_ICON.warn} Decision: Escalate Immediately + Structured Handoff</div>
        <p class="text-slate-700 mt-1">Explicit human requests must be honored immediately. Call <code>escalate_to_human</code> with Customer ID, root cause, and next action (human agents lack the chat transcript).</p>
      `;
    } else {
      box.innerHTML = `
        <div class="font-extrabold text-forest-800 inline-flex items-center gap-1.5">${UI_ICON.help} Decision: Ask Clarifying Question (Never Guess)</div>
        <p class="text-slate-700 mt-1">When <code>get_customer</code> returns 3 matches for "Alex Rivera", ask for their email or order ID before sharing any account info.</p>
      `;
    }
  }

  function initLabsModule() {
    const labsView = document.getElementById("view-labs");
    if (!labsView) return;

    labsView.addEventListener("click", function (e) {
      const speedBtn = e.target.closest("[data-anim-speed]");
      if (speedBtn) {
        setAnimSpeed(Number(speedBtn.getAttribute("data-anim-speed")));
        return;
      }
      const tabBtn = e.target.closest("[data-select-lab]");
      if (tabBtn) {
        selectLab(Number(tabBtn.getAttribute("data-select-lab")));
        return;
      }
      const actionBtn = e.target.closest("[data-lab-action]");
      if (actionBtn) {
        const act = actionBtn.getAttribute("data-lab-action");
        if (act === "play-l1") playLab1();
        else if (act === "step-l1") stepLab1();
        else if (act === "reset-l1") resetLab1();
        else if (act === "play-l2") playLab2();
        else if (act === "step-l2") stepLab2();
        else if (act === "reset-l2") resetLab2();
        return;
      }
      const l1Btn = e.target.closest("[data-l1-scenario]");
      if (l1Btn) {
        setLab1Scenario(l1Btn.getAttribute("data-l1-scenario"));
        return;
      }
      const l2Btn = e.target.closest("[data-l2-mode]");
      if (l2Btn) {
        setLab2Mode(l2Btn.getAttribute("data-l2-mode"));
        return;
      }
      const l3ToolBtn = e.target.closest("[data-l3-tools]");
      if (l3ToolBtn) {
        simulateToolCount(Number(l3ToolBtn.getAttribute("data-l3-tools")));
        return;
      }
      const l3ErrBtn = e.target.closest("[data-l3-error]");
      if (l3ErrBtn) {
        simulateMcpError(l3ErrBtn.getAttribute("data-l3-error"));
        return;
      }
      const l4Btn = e.target.closest("[data-l4-action]");
      if (l4Btn) {
        triggerClaudeCodeAction(l4Btn.getAttribute("data-l4-action"));
        return;
      }
      const l5Btn = e.target.closest("[data-l5-mode]");
      if (l5Btn) {
        runLab5(l5Btn.getAttribute("data-l5-mode"));
        return;
      }
      const l6CtxBtn = e.target.closest("[data-l6-ctx]");
      if (l6CtxBtn) {
        setLab6Context(l6CtxBtn.getAttribute("data-l6-ctx"));
        return;
      }
      const l6EscBtn = e.target.closest("[data-l6-esc]");
      if (l6EscBtn) {
        testEscalation(l6EscBtn.getAttribute("data-l6-esc"));
      }
    });
  }

  /* --------------------------------------------------------------------------
     6. PRACTICE ENGINE METADATA, STATE & STORAGE
     -------------------------------------------------------------------------- */
  const STORAGE_KEY = "ccar_f_v11_practice_progress_v1";
  const ACTIVE_EXAM_KEY = "ccar_f_v11_active_exam_v1";
  const LETTERS = ["A", "B", "C", "D"];
  const EXAM_DURATION_SEC = 120 * 60;

  const DOMAINS = {
    1: {
      id: 1,
      name: "Agentic Architecture & Orchestration",
      short: "D1: Agentic Architecture",
      weight: 27,
      targetCount: 16,
      hook: "Drive loops via `stop_reason`, keep Hub-and-Spoke routing, pass subagent context explicitly via `Task`, and use **Hooks** for 100% rules."
    },
    2: {
      id: 2,
      name: "Tool Design & MCP Integration",
      short: "D2: Tool Design & MCP",
      weight: 18,
      targetCount: 11,
      hook: "Keep **4–5 tools** per agent (18 = confusion), write clear descriptions, use structured `isError` flags, and distinguish `[]` from server crashes."
    },
    3: {
      id: 3,
      name: "Claude Code Configuration & Workflows",
      short: "D3: Claude Code & CI/CD",
      weight: 20,
      targetCount: 12,
      hook: "`CLAUDE.md` (repo) vs `~/.claude/` (personal), `.claude/rules/` `paths:` globs, `SKILL.md` `context: fork`, Plan Mode vs Direct, `-p` for CI/CD."
    },
    4: {
      id: 4,
      name: "Prompt Engineering & Structured Output",
      short: "D4: Prompts & JSON Schema",
      weight: 20,
      targetCount: 12,
      hook: "Nullable JSON fields stop fake IDs, `strict: true` / `json_schema` guarantee structure, few-shot beats rules, Batches for overnight jobs."
    },
    5: {
      id: 5,
      name: "Context Management & Reliability",
      short: "D5: Context & Reliability",
      weight: 15,
      targetCount: 9,
      hook: "Keep exact IDs in an un-summarized **case facts block**, trim 40+ field outputs, beat lost-in-the-middle (key facts first), escalate gaps."
    }
  };

  const SCENARIOS = {
    S1: {
      id: "S1",
      title: "Customer Support Resolution Agent",
      context: "Claude Agent SDK support agent resolving returns, billing disputes, and account issues with an 80%+ first-contact target while escalating policy exceptions safely.",
      tools: "`get_customer`, `lookup_order`, `process_refund`, `escalate_to_human`",
      domains: "Domains 1, 2, 5",
      hook: "Verify ID before refund via `PreToolUse` hook; normalize dates in `PostToolUse`; hand off structured summaries; keep persistent case facts."
    },
    S2: {
      id: "S2",
      title: "Code Generation with Claude Code",
      context: "Accelerating team coding, refactoring, debugging, and documentation using `CLAUDE.md`, custom slash commands, skills, and Plan Mode vs Direct Execution.",
      tools: "`CLAUDE.md`, `.claude/commands/`, `.claude/rules/`, Plan Mode",
      domains: "Domains 3, 5",
      hook: "Project configs live in Git (`.claude/`); Plan Mode for big multi-file refactors; Direct Execution for small bug fixes; `--resume` + changed files."
    },
    S3: {
      id: "S3",
      title: "Multi-Agent Research System",
      context: "Hub-and-spoke Coordinator delegating to 4 specialized subagents (Web Search, Document Analysis, Findings Synthesis, Report Generation) for cited reports.",
      tools: "`Task` tool, `AgentDefinition`, scoped `verify_fact`, `load_document`",
      domains: "Domains 1, 2, 5",
      hook: "Subagents have NO shared memory—pass findings + provenance explicitly; emit parallel `Task` calls in 1 turn; give Synthesis scoped `verify_fact`."
    },
    S4: {
      id: "S4",
      title: "Developer Productivity with Claude",
      context: "Agent SDK tools helping engineers explore unfamiliar legacy codebases, generate boilerplate, and automate engineering workflows.",
      tools: "`Read`, `Write`, `Bash`, `Grep`, `Glob`, project `.mcp.json`",
      domains: "Domains 1, 2, 3",
      hook: "Search before loading (`Grep`/`Glob`); keep 4–5 focused tools per agent; isolate noisy exploration with `context: fork`; scope `.mcp.json` via `${ENV}`."
    },
    S5: {
      id: "S5",
      title: "Claude Code for Continuous Integration",
      context: "Integrating Claude Code into CI/CD pipelines for automated PR code reviews, test generation, and team rule enforcement while minimizing false positives.",
      tools: "`claude -p` (`--print`), `.claude/rules/`, `PreToolUse` hooks, multi-pass PR prompts",
      domains: "Domains 3, 4",
      hook: "`-p` = Print & Exit (`--batch` is fake); define severity with CODE examples; split large 14-file PRs into per-file + cross-file passes."
    },
    S6: {
      id: "S6",
      title: "Structured Data Extraction",
      context: "Extracting clean, validated structured JSON from messy PDFs and invoices with schema enforcement, retry loops, batching, and citations.",
      tools: "`strict: true`, `json_schema`, Pydantic retry loop, Message Batches, `cache_control`",
      domains: "Domains 4, 5",
      hook: "Nullable fields prevent fake numbers; feed exact Pydantic math errors on retry; `cache_control` prefix order = `tools -> system -> messages`."
    }
  };

  const CHEAT_SHEET = [
    { tag: "D1 · Loops", text: "**Hooks = 100% Guarantee, Prompts = Maybe.** Never rely on bold text alone for compliance gates." },
    { tag: "D1 · Control", text: "Always check `stop_reason === \"tool_use\"` vs `\"end_turn\"`. Never parse text like `\"I'm done\"`." },
    { tag: "D1 · Subagents", text: "Subagents start **blind** (isolated context). Pass prior findings + metadata explicitly via `Task`." },
    { tag: "D1 · Speed", text: "Emit **multiple `Task` calls in 1 response** to run independent subagents in parallel." },
    { tag: "D2 · Tool Count", text: "**4–5 Tools = Sharp Focus, 18 Tools = Confusion.** Keep each subagent strictly scoped to its role." },
    { tag: "D2 · Errors", text: "Distinguish **valid empty `[]`** (stop retrying) from `isError: true` access timeouts (retry locally)." },
    { tag: "D2 · 85% Rule", text: "Give Synthesis a narrow `verify_fact` tool for common checks; route deep 15% work via Coordinator." },
    { tag: "D3 · CI/CD", text: "**`-p` (`--print`) = Print & Exit for CI/CD.** (`CLAUDE_HEADLESS` and `--batch` do NOT exist!)" },
    { tag: "D3 · Scoping", text: "`.claude/rules/` + YAML `paths:` globs load rules **only** for matching files (`src/api/**`, `**/*.test.tsx`)." },
    { tag: "D3 · Skills", text: "Use `SKILL.md` `context: fork` to keep noisy scans out of main chat + `allowed-tools` for safety." },
    { tag: "D4 · Nullables", text: "Missing invoice field? Make it **nullable** (`[\"string\", \"null\"]`) in JSON Schema so Claude returns `null`." },
    { tag: "D4 · Reviews", text: "Big PR? Split into **per-file pass + cross-file pass** + fresh instance review (never self-review)." },
    { tag: "D4 · Caching", text: "`cache_control` hashes prefix in strict order: **`tools` -> `system` -> `messages`**. Static first, changing last!" },
    { tag: "D5 · Context", text: "Keep IDs/amounts in an un-summarized **case facts block** & trim 40+ field tool JSON before appending." }
  ];

  const SET_META = [
    { key: "set1", title: "Practice Set 1", range: "Questions 1–60", scenarios: "S1 · S3 · S5 · S6" },
    { key: "set2", title: "Practice Set 2", range: "Questions 61–120", scenarios: "All 5 Domains · 12 Easy · 30 Med · 18 Hard" },
    { key: "set3", title: "Practice Set 3", range: "Questions 121–180", scenarios: "All 5 Domains · 15 Easy · 27 Med · 18 Hard" },
    { key: "set4", title: "Practice Set 4", range: "Questions 181–240", scenarios: "All 5 Domains · 15 Easy · 27 Med · 18 Hard" },
    { key: "set5", title: "Practice Set 5", range: "Questions 241–300", scenarios: "All 5 Domains · 15 Easy · 27 Med · 18 Hard" },
    { key: "set6", title: "Practice Set 6", range: "Questions 301–360", scenarios: "All 5 Domains · 15 Easy · 27 Med · 18 Hard" }
  ];

  const appState = {
    view: "home",
    cheatOpen: false,
    flippedCards: {},
    activeSetKey: "set1",
    customQuestions: null,
    customLabel: "",
    currentIdx: 0,
    learning: { answers: {}, checked: {}, hintOpen: {} },
    exam: { answers: {}, flagged: {}, startTime: 0, endTime: 0, remainingSec: EXAM_DURATION_SEC, timerId: null },
    lastReport: null
  };

  function getSetTitle(setKey) {
    const meta = SET_META.find(function (m) { return m.key === setKey; });
    return meta ? meta.title : "Practice Set";
  }

  function getActiveQuestions() {
    if (appState.activeSetKey === "__custom__" && Array.isArray(appState.customQuestions)) {
      return appState.customQuestions;
    }
    return QUESTION_BANK[appState.activeSetKey] || [];
  }

  function getAllLoadedQuestions() {
    let all = [];
    SET_META.forEach(function (meta) {
      const list = QUESTION_BANK[meta.key] || [];
      if (list.length) all = all.concat(list);
    });
    return all;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      /* Safe no-op */
    }
  }

  function getSetProgress(setKey) {
    const all = loadProgress();
    return all[setKey] || {
      bestScaledScore: null,
      bestRawPct: null,
      lastPassed: null,
      examAttempts: 0,
      learningAnswers: {},
      learningChecked: {},
      learningCorrect: {},
      examMissedIds: {}
    };
  }

  function updateSetProgress(setKey, updater) {
    const all = loadProgress();
    const cur = getSetProgress(setKey);
    all[setKey] = updater(cur);
    saveProgress(all);
  }

  function getMissedQuestions() {
    const allProg = loadProgress();
    const missedIdSet = {};
    Object.keys(allProg).forEach(function (k) {
      const p = allProg[k] || {};
      const checked = p.learningChecked || {};
      const correct = p.learningCorrect || {};
      Object.keys(checked).forEach(function (qid) {
        if (!correct[qid]) missedIdSet[Number(qid)] = true;
      });
      const examMissed = p.examMissedIds || {};
      Object.keys(examMissed).forEach(function (qid) {
        if (examMissed[qid]) missedIdSet[Number(qid)] = true;
      });
    });
    return getAllLoadedQuestions().filter(function (q) {
      return !!missedIdSet[q.id];
    });
  }

  /* Active Exam Auto-Save Helpers */
  function saveActiveExamSnapshot() {
    if (appState.view !== "exam") return;
    try {
      localStorage.setItem(ACTIVE_EXAM_KEY, JSON.stringify({
        setKey: appState.activeSetKey,
        currentIdx: appState.currentIdx,
        answers: appState.exam.answers,
        flagged: appState.exam.flagged,
        startTime: appState.exam.startTime,
        endTime: appState.exam.endTime
      }));
    } catch (e) {
      /* Ignore storage restrictions */
    }
  }

  function loadActiveExamSnapshot() {
    try {
      const raw = localStorage.getItem(ACTIVE_EXAM_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function clearActiveExamSnapshot() {
    try {
      localStorage.removeItem(ACTIVE_EXAM_KEY);
    } catch (e) {
      /* Ignore */
    }
  }

  /* --------------------------------------------------------------------------
     7. GLOBAL CHEAT-SHEET DRAWER
     -------------------------------------------------------------------------- */
  function renderCheatDrawer() {
    const drawer = document.getElementById("cheatDrawer");
    const btn = document.getElementById("toggleCheatBtn");
    if (!drawer) return;

    drawer.className = "cheat-drawer" + (appState.cheatOpen ? " open" : "");
    if (btn) {
      btn.textContent = appState.cheatOpen ? "Hide Cheat-Sheet" : "Cheat-Sheet";
      btn.classList.toggle("is-active", appState.cheatOpen);
      btn.setAttribute("aria-expanded", appState.cheatOpen ? "true" : "false");
    }

    if (!appState.cheatOpen) {
      drawer.innerHTML = "";
      return;
    }

    drawer.innerHTML = `
      <div class="cheat-inner">
        <div class="cheat-head">
          <h2>Quick Memory Cheat-Sheet &amp; 1-Line Exam Mnemonics</h2>
          <button class="btn btn-light" id="closeCheatBtn" type="button">Close Drawer</button>
        </div>
        <div class="cheat-grid">
          ${CHEAT_SHEET.map(function (c) {
            return `<div class="cheat-item"><span class="cheat-tag">${escapeHtml(c.tag)}</span><div>${formatRich(c.text)}</div></div>`;
          }).join("")}
        </div>
      </div>
    `;

    const closeBtn = document.getElementById("closeCheatBtn");
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        appState.cheatOpen = false;
        renderCheatDrawer();
      });
    }
  }

  /* --------------------------------------------------------------------------
     8. PRACTICE ENGINE RENDERERS & DRILLS
     -------------------------------------------------------------------------- */
  function renderPracticeHeaderControls() {
    const container = document.getElementById("examHeaderControls");
    if (!container) return;

    if (activeSuite !== "practice" || appState.view === "home") {
      container.classList.add("hidden");
      container.innerHTML = "";
      updateHeaderBadge();
      return;
    }

    container.classList.remove("hidden");

    if (appState.view === "learning" || appState.view === "report") {
      container.innerHTML = `<button class="btn-header" id="exitToHomeBtn" type="button">Dashboard</button>`;
    } else if (appState.view === "exam") {
      const sec = appState.exam.remainingSec;
      const warnCls = sec <= 300 ? "warning-red" : (sec <= 900 ? "warning-amber" : "");
      container.innerHTML = `
        <div class="timer-pill ${warnCls}" id="examTimerPill" aria-live="polite">Time: ${formatSeconds(sec)}</div>
        <button class="btn-header-solid" id="headerSubmitExamBtn" type="button">Submit Exam</button>
        <button class="btn-header" id="exitExamBtn" type="button">Exit</button>
      `;
    }

    const homeBtn = document.getElementById("exitToHomeBtn");
    if (homeBtn) {
      homeBtn.addEventListener("click", function () {
        appState.view = "home";
        renderPracticeAll();
      });
    }

    const exitExamBtn = document.getElementById("exitExamBtn");
    if (exitExamBtn) {
      exitExamBtn.addEventListener("click", function () {
        openModal(
          "Pause or Discard Exam?",
          "<p>Your answers are auto-saved in this browser. Return to Dashboard to pause (and resume later) or discard this attempt.</p>",
          [
            { label: "Keep Testing", cls: "btn-light" },
            {
              label: "Pause & Dashboard",
              cls: "btn-outline",
              onClick: function () {
                saveActiveExamSnapshot();
                stopExamTimer();
                appState.view = "home";
                renderPracticeAll();
              }
            },
            {
              label: "Discard Attempt",
              cls: "btn-danger",
              onClick: function () {
                clearActiveExamSnapshot();
                stopExamTimer();
                appState.view = "home";
                renderPracticeAll();
              }
            }
          ]
        );
      });
    }

    const hdrSubmitBtn = document.getElementById("headerSubmitExamBtn");
    if (hdrSubmitBtn) {
      hdrSubmitBtn.addEventListener("click", promptSubmitExam);
    }

    updateHeaderBadge();
  }

  function launchCustomDrill(title, questions) {
    if (!questions || questions.length === 0) return;
    appState.activeSetKey = "__custom__";
    appState.customQuestions = questions;
    appState.customLabel = title;
    appState.currentIdx = 0;
    appState.view = "learning";
    appState.learning = { answers: {}, checked: {}, hintOpen: {} };
    renderPracticeAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function launchDomainDrill(domainId) {
    const dom = DOMAINS[domainId];
    const items = getAllLoadedQuestions().filter(function (q) { return q.domain === domainId; });
    launchCustomDrill("Domain " + domainId + " Drill (" + dom.weight + "%)", items);
  }

  function launchMissedDrill() {
    const missed = getMissedQuestions();
    launchCustomDrill("Missed Questions Review (" + missed.length + ")", missed);
  }

  function renderPracticeHome() {
    const main = document.getElementById("practiceMain");
    if (!main) return;

    const savedExam = loadActiveExamSnapshot();
    let resumeBannerHtml = "";
    if (savedExam && savedExam.setKey && (QUESTION_BANK[savedExam.setKey] || []).length > 0) {
      const answeredLen = Object.keys(savedExam.answers || {}).filter(function (k) {
        return (savedExam.answers[k] || []).length > 0;
      }).length;
      const leftSec = Math.max(0, Math.ceil((savedExam.endTime - Date.now()) / 1000));
      const setTitle = getSetTitle(savedExam.setKey);
      resumeBannerHtml = `
        <div class="resume-banner" role="region" aria-label="In-progress exam session">
          <div class="resume-banner-info">
            <strong>In-Progress Exam Saved: ${escapeHtml(setTitle)}</strong>
            <p>${answeredLen} question(s) answered · ${leftSec > 0 ? formatSeconds(leftSec) + " remaining on timer" : "Timer expired — ready to grade"}</p>
          </div>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
            <button type="button" class="btn btn-outline" id="discardSavedExamBtn">Discard</button>
            <button type="button" class="btn btn-primary" id="resumeSavedExamBtn">${leftSec > 0 ? "Resume Exam" : "Grade Exam"}</button>
          </div>
        </div>
      `;
    }

    const allLoaded = getAllLoadedQuestions();
    const missedList = getMissedQuestions();

    const domainDrillsHtml = Object.values(DOMAINS).map(function (d) {
      const count = allLoaded.filter(function (q) { return q.domain === d.id; }).length;
      return `
        <button type="button" class="drill-chip" data-home-drill-domain="${d.id}" ${count === 0 ? "disabled" : ""}>
          <span class="drill-chip-title">Domain ${d.id}: ${escapeHtml(d.name)}</span>
          <span class="drill-chip-meta">${count} Questions · ${d.weight}% Exam Weight</span>
        </button>
      `;
    }).join("");

    const domainCardsHtml = Object.values(DOMAINS).map(function (d) {
      const key = "d" + d.id;
      const flipped = appState.flippedCards[key] ? " flipped" : "";
      return `
        <div class="flip-card practice-flip-card${flipped}" data-practice-flip="${key}" tabindex="0" role="button" aria-label="Domain ${d.id}: ${escapeHtml(d.name)}">
          <div class="flip-inner">
            <div class="flip-face flip-front">
              <div>
                <div class="flip-weight">${d.weight}%</div>
                <div class="flip-title">Domain ${d.id}: ${escapeHtml(d.name)}</div>
              </div>
              <div class="flip-hint">~${d.targetCount} Questions per Exam · Click to flip</div>
            </div>
            <div class="flip-face flip-back">
              <div>
                <strong style="color: var(--green-700);">Memory Hook (Domain ${d.id}):</strong>
                <p style="margin-top: 0.35rem;">${formatRich(d.hook)}</p>
              </div>
              <div class="flip-hint">Click to flip back</div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    const scenarioCardsHtml = Object.values(SCENARIOS).map(function (s) {
      const key = "s" + s.id;
      const flipped = appState.flippedCards[key] ? " flipped" : "";
      return `
        <div class="flip-card practice-flip-card${flipped}" data-practice-flip="${key}" tabindex="0" role="button" aria-label="Scenario: ${escapeHtml(s.title)}">
          <div class="flip-inner">
            <div class="flip-face flip-front">
              <div>
                <span class="pill pill-green">${escapeHtml(s.domains)}</span>
                <div class="flip-title" style="margin-top: 0.45rem;">${escapeHtml(s.title)}</div>
                <p style="font-size: 0.84rem; color: var(--text-muted); margin-top: 0.35rem;">${formatRich(s.context)}</p>
              </div>
              <div class="flip-hint">Click to reveal key tools &amp; memory hook</div>
            </div>
            <div class="flip-face flip-back">
              <div>
                <strong style="color: var(--green-700);">Tools:</strong>
                <div style="margin: 0.2rem 0 0.45rem;">${formatRich(s.tools)}</div>
                <strong style="color: var(--green-700);">Memory Hook:</strong>
                <p style="margin-top: 0.2rem;">${formatRich(s.hook)}</p>
              </div>
              <div class="flip-hint">Click to flip back</div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    const setsHtml = SET_META.map(function (meta) {
      const list = QUESTION_BANK[meta.key] || [];
      const count = list.length;
      const prog = getSetProgress(meta.key);
      const learnedCount = Object.keys(prog.learningChecked || {}).length;
      const pct = count > 0
        ? (prog.bestRawPct !== null ? Math.max(prog.bestRawPct, Math.round((learnedCount / count) * 100)) : Math.round((learnedCount / count) * 100))
        : 0;
      const bestText = prog.bestScaledScore !== null
        ? "Best Exam: " + prog.bestScaledScore + " / 1,000 (" + (prog.lastPassed ? "PASS" : "PRACTICE") + ")"
        : "Best Exam: Not taken yet";

      const statusPill = count > 0
        ? `<span class="pill pill-solid">${count} / 60 Ready</span>`
        : `<span class="pill pill-amber">Placeholder (0 / 60)</span>`;

      return `
        <article class="set-card ${count > 0 ? "ready" : ""}">
          <div class="set-head">
            <div>
              <h3>${escapeHtml(meta.title)}</h3>
              <div class="set-meta-row">${escapeHtml(meta.range)} · ${escapeHtml(meta.scenarios)}</div>
            </div>
            ${statusPill}
          </div>
          <div>
            <div class="set-meta-row" style="justify-content: space-between; margin-bottom: 0.35rem;">
              <span><strong>${escapeHtml(bestText)}</strong></span>
              <span>Learned: ${learnedCount}/${count || 60}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${pct}%;"></div>
            </div>
          </div>
          <div class="set-meta-row">
            <span class="pill pill-green">D1:16 · D2:11 · D3:12 · D4:12 · D5:9</span>
          </div>
          <div class="set-actions">
            <button class="btn btn-light" type="button" data-launch="learning" data-set="${meta.key}">Start Learning Mode</button>
            <button class="btn btn-primary" type="button" data-launch="exam" data-set="${meta.key}">Start Exam Mode</button>
          </div>
        </article>
      `;
    }).join("");

    main.innerHTML = `
      ${resumeBannerHtml}

      <section class="hero">
        <div class="hero-top">
          <div>
            <h1>CCAR-F Interactive Practice &amp; Exam Engine</h1>
            <p>Drill Claude Agent SDK, MCP tool design, Claude Code workflows, JSON structured outputs, and context engineering across Learning Mode, Domain Drills, and 120-minute Exam Simulations.</p>
          </div>
          <button class="btn btn-header-solid" id="heroCheatBtn" type="button">Open Cheat-Sheet</button>
        </div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val">60 Questions</div><div class="stat-lbl">Multiple-choice &amp; multi-response</div></div>
          <div class="stat-card"><div class="stat-val">4 Scenarios</div><div class="stat-lbl">Drawn from an official bank of 6</div></div>
          <div class="stat-card"><div class="stat-val">120 Minutes</div><div class="stat-lbl">Avg. 2 mins per question</div></div>
          <div class="stat-card"><div class="stat-val">720 / 1,000 (72%)</div><div class="stat-lbl">Passing Scaled Score (100–1,000)</div></div>
          <div class="stat-card"><div class="stat-val">12 Months</div><div class="stat-lbl">Validity · $125 USD Fee · v1.1</div></div>
        </div>
      </section>

      <section class="card" style="margin-bottom: 1.5rem;">
        <h2 class="section-title">Targeted Drills (Weakest Areas &amp; Missed Questions)</h2>
        <p class="section-sub">Drill a single CCAR-F domain or replay questions you missed across Learning and Exam runs.</p>
        <div class="drill-grid">
          <button type="button" class="drill-chip ${missedList.length > 0 ? "is-missed" : ""}" id="missedDrillBtn" ${missedList.length === 0 ? "disabled" : ""}>
            <span class="drill-chip-title inline-flex items-center gap-1.5">${UI_ICON.retry} Retry Missed Questions</span>
            <span class="drill-chip-meta">${missedList.length > 0 ? missedList.length + " missed question(s) queued" : "No missed questions yet — check answers first!"}</span>
          </button>
          ${domainDrillsHtml}
        </div>
      </section>

      <section class="card" style="margin-bottom: 1.5rem;">
        <h2 class="section-title">How the 2 Study Modes Work</h2>
        <p class="section-sub">Use Learning Mode first for fast pattern memory, then test your readiness under strict clock rules in Exam Mode.</p>
        <div class="modes-grid">
          <div class="mode-box learning">
            <h3>Learning Mode <span class="pill pill-green">Fast Pattern Practice</span></h3>
            <ul class="clean-list">
              <li><strong>Untimed &amp; calm:</strong> Scenario box stays pinned at the top of every question.</li>
              <li><strong>Optional Clue:</strong> Toggle a 1-sentence <strong>Memory Hint</strong> before checking.</li>
              <li><strong>Fast Correction:</strong> If right, see <strong>"Correct!"</strong> + a 1-line takeaway. If wrong, you see <strong>ONLY the correct answer</strong> so your brain locks in the right pattern fast.</li>
            </ul>
          </div>
          <div class="mode-box exam">
            <h3>Exam Mode <span class="pill pill-solid">Strict Real Simulation</span></h3>
            <ul class="clean-list">
              <li><strong>Live 120:00 Timer (Auto-Saved):</strong> Turns amber at 15m left, red at 5m left, auto-submits at 00:00, and survives page refresh.</li>
              <li><strong>60-Cell Navigator:</strong> Track Unanswered, Answered (green), and Flagged (amber).</li>
              <li><strong>Zero Spoilers Mid-Test:</strong> Full <strong>Error Explanations &amp; Trap Breakdowns</strong> unlock at the end.</li>
            </ul>
          </div>
        </div>
        <div class="guide-tip">
          <strong>Keyboard Shortcuts:</strong> Press <span class="kbd">1</span>–<span class="kbd">4</span> (or <span class="kbd">A</span>–<span class="kbd">D</span>) to pick answers, <span class="kbd">←</span>/<span class="kbd">→</span> to navigate, <span class="kbd">Enter</span> to check in Learning Mode, <span class="kbd">H</span> for hint, and <span class="kbd">F</span> to flag in Exam Mode.
        </div>
      </section>

      <section class="card" style="margin-bottom: 1.5rem;">
        <div class="warmup-bar">
          <div>
            <h2 class="section-title">Interactive Memory Warm-Up (Click Any Card to Flip)</h2>
            <p class="section-sub" style="margin-bottom: 0;">Test your recall of the 5 Domain Weights and all 6 Official Scenarios before starting a practice set.</p>
          </div>
          <button class="btn btn-outline" id="resetFlipsBtn" type="button">Reset All Cards</button>
        </div>
        <h3 style="font-size: 0.98rem; color: var(--green-700); margin-bottom: 0.65rem;">5 Official Domain Weights</h3>
        <div class="flip-grid-5">${domainCardsHtml}</div>
        <h3 style="font-size: 0.98rem; color: var(--green-700); margin: 1rem 0 0.65rem;">6 Official Exam Scenarios</h3>
        <div class="flip-grid-6">${scenarioCardsHtml}</div>
      </section>

      <section class="card">
        <div class="warmup-bar">
          <div>
            <h2 class="section-title">6 Practice Sets Dashboard (360-Question Engine)</h2>
            <p class="section-sub" style="margin-bottom: 0;">Set 1 covers 4 official scenarios with hints &amp; trap breakdowns; Sets 2–6 add 300 domain-weighted questions across Easy, Medium, and Hard difficulties.</p>
          </div>
          <button class="btn btn-outline" id="clearProgressBtn" type="button">Reset Saved Progress</button>
        </div>
        <div class="sets-grid">${setsHtml}</div>
      </section>
    `;

    const resumeBtn = document.getElementById("resumeSavedExamBtn");
    if (resumeBtn) {
      resumeBtn.addEventListener("click", function () {
        resumeSavedExam(savedExam);
      });
    }
    const discardBtn = document.getElementById("discardSavedExamBtn");
    if (discardBtn) {
      discardBtn.addEventListener("click", function () {
        clearActiveExamSnapshot();
        renderPracticeHome();
      });
    }

    const missedBtn = document.getElementById("missedDrillBtn");
    if (missedBtn) {
      missedBtn.addEventListener("click", launchMissedDrill);
    }
    main.querySelectorAll("[data-home-drill-domain]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        launchDomainDrill(Number(btn.getAttribute("data-home-drill-domain")));
      });
    });

    document.getElementById("heroCheatBtn").addEventListener("click", function () {
      appState.cheatOpen = true;
      renderCheatDrawer();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.getElementById("resetFlipsBtn").addEventListener("click", function () {
      appState.flippedCards = {};
      renderPracticeHome();
    });

    document.getElementById("clearProgressBtn").addEventListener("click", function () {
      openModal(
        "Reset All Saved Progress?",
        "<p>This clears your saved Best Scores, Missed Questions queue, and Learning Mode completion bars stored in this browser.</p>",
        [
          { label: "Cancel", cls: "btn-light" },
          {
            label: "Yes, Reset All",
            cls: "btn-danger",
            onClick: function () {
              saveProgress({});
              renderPracticeHome();
            }
          }
        ]
      );
    });

    main.querySelectorAll("[data-practice-flip]").forEach(function (card) {
      const toggleFlip = function () {
        const key = card.getAttribute("data-practice-flip");
        appState.flippedCards[key] = !appState.flippedCards[key];
        card.classList.toggle("flipped", !!appState.flippedCards[key]);
      };
      card.addEventListener("click", toggleFlip);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleFlip();
        }
      });
    });

    main.querySelectorAll("[data-launch]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        launchSet(btn.getAttribute("data-set"), btn.getAttribute("data-launch"));
      });
    });
  }

  function launchSet(setKey, mode) {
    const questions = QUESTION_BANK[setKey] || [];
    if (questions.length === 0) {
      const meta = SET_META.find(function (m) { return m.key === setKey; });
      openModal(
        (meta ? meta.title : setKey) + " Placeholder Ready",
        `<p style="margin-bottom: 0.65rem;">This practice set array is currently empty (<code>0 / 60</code> questions loaded).</p>
         <p style="margin-bottom: 0.65rem;">To activate <strong>${escapeHtml(meta ? meta.range : "Questions")}</strong>, paste your 60 question objects inside <code>window.CCARF_QUESTION_BANK.${escapeHtml(setKey)}</code> in <code>questions-data.js</code>.</p>
         <p>Meanwhile, <strong>Practice Set 1</strong> is 100% loaded with all 60 detailed questions!</p>`,
        [
          { label: "Close", cls: "btn-outline" },
          {
            label: "Launch Set 1 Instead",
            cls: "btn-primary",
            onClick: function () { launchSet("set1", mode); }
          }
        ]
      );
      return;
    }

    appState.customQuestions = null;
    appState.customLabel = "";
    appState.activeSetKey = setKey;
    appState.currentIdx = 0;

    if (mode === "learning") {
      const prog = getSetProgress(setKey);
      appState.view = "learning";
      appState.learning = {
        answers: Object.assign({}, prog.learningAnswers || {}),
        checked: Object.assign({}, prog.learningChecked || {}),
        hintOpen: {}
      };
      renderPracticeAll();
    } else {
      startExamSession(setKey);
    }
  }

  function selectLearningOption(q, idx) {
    if (appState.learning.checked[q.id]) return;
    let cur = (appState.learning.answers[q.id] || []).slice();
    if (q.selectCount === 1) {
      cur = [idx];
    } else {
      const pos = cur.indexOf(idx);
      if (pos !== -1) cur.splice(pos, 1);
      else if (cur.length < q.selectCount) cur.push(idx);
      else {
        cur.shift();
        cur.push(idx);
      }
    }
    appState.learning.answers[q.id] = cur;
    renderLearning();
  }

  function checkLearningAnswer(q) {
    const picks = (appState.learning.answers[q.id] || []).slice();
    if (picks.length !== q.selectCount) return;
    appState.learning.checked[q.id] = true;
    const ok = arraysEqual(picks, q.correct);
    if (appState.activeSetKey !== "__custom__") {
      updateSetProgress(appState.activeSetKey, function (prog) {
        prog.learningAnswers = prog.learningAnswers || {};
        prog.learningChecked = prog.learningChecked || {};
        prog.learningCorrect = prog.learningCorrect || {};
        prog.learningAnswers[q.id] = picks;
        prog.learningChecked[q.id] = true;
        if (ok) {
          prog.learningCorrect[q.id] = true;
          if (prog.examMissedIds) delete prog.examMissedIds[q.id];
        } else {
          delete prog.learningCorrect[q.id];
        }
        return prog;
      });
    } else if (ok) {
      /* Clear missed flag in Set 1..6 if fixed during Missed Drill */
      SET_META.forEach(function (meta) {
        const list = QUESTION_BANK[meta.key] || [];
        if (list.some(function (item) { return item.id === q.id; })) {
          updateSetProgress(meta.key, function (prog) {
            if (prog.learningChecked && prog.learningChecked[q.id]) {
              prog.learningCorrect = prog.learningCorrect || {};
              prog.learningCorrect[q.id] = true;
            }
            if (prog.examMissedIds) delete prog.examMissedIds[q.id];
            return prog;
          });
        }
      });
    }
    renderLearning();
  }

  function renderLearning() {
    const main = document.getElementById("practiceMain");
    const questions = getActiveQuestions();
    if (!questions.length) {
      appState.view = "home";
      renderPracticeAll();
      return;
    }
    const q = questions[appState.currentIdx];
    const scenario = q.scenarioId ? SCENARIOS[q.scenarioId] : null;
    const domain = DOMAINS[q.domain];
    const userPicks = appState.learning.answers[q.id] || [];
    const isChecked = !!appState.learning.checked[q.id];
    const isCorrect = isChecked && arraysEqual(userPicks, q.correct);
    const hintOpen = !!appState.learning.hintOpen[q.id];
    const checkedCount = Object.keys(appState.learning.checked).length;

    const jumpOptions = questions.map(function (item, idx) {
      const doneMark = appState.learning.checked[item.id]
        ? (arraysEqual(appState.learning.answers[item.id] || [], item.correct) ? " ✓" : " ✗")
        : "";
      const scPart = item.scenarioId ? item.scenarioId + " · " : "";
      const diffPart = item.difficulty ? " · " + item.difficulty : "";
      return `<option value="${idx}" ${idx === appState.currentIdx ? "selected" : ""}>Q${idx + 1} · ${scPart}D${item.domain}${diffPart}${doneMark}</option>`;
    }).join("");

    const optionsHtml = q.options.map(function (optText, idx) {
      const picked = userPicks.indexOf(idx) !== -1;
      const right = q.correct.indexOf(idx) !== -1;
      let cls = "";
      if (isChecked) {
        if (right) cls = " correct-pick";
        else if (picked && !right) cls = " wrong-pick";
      } else if (picked) {
        cls = " selected";
      }
      return `
        <button type="button" class="option-btn${cls}" data-opt-idx="${idx}" ${isChecked ? "disabled" : ""}>
          <span class="opt-letter">${LETTERS[idx]}</span>
          <span>${formatRich(optText)}</span>
        </button>
      `;
    }).join("");

    let feedbackHtml = "";
    if (isChecked) {
      if (isCorrect) {
        const okDetail = q.memoryTakeaway || q.explanation || "";
        feedbackHtml = `
          <div class="learning-feedback ok" role="status">
            <strong>Correct!</strong> ${formatRich(okDetail)}
          </div>
        `;
      } else {
        const correctLines = q.correct.map(function (ci) {
          return "<strong>Option " + LETTERS[ci] + "</strong> — " + formatRich(q.options[ci]);
        }).join("<br>");
        feedbackHtml = `
          <div class="learning-feedback bad" role="status">
            <strong>Correct Answer:</strong><br>${correctLines}
          </div>
        `;
      }
    }

    const scenarioHtml = scenario
      ? `<div class="scenario-pinned">
           <div class="scenario-pinned-head">
             <h3>Pinned Scenario: ${escapeHtml(scenario.title)}</h3>
             <span class="pill pill-green">${escapeHtml(scenario.domains)}</span>
           </div>
           <p>${formatRich(scenario.context)}</p>
           <div class="scenario-meta"><strong>Key Tools:</strong> ${formatRich(scenario.tools)}</div>
         </div>`
      : "";

    const diffCls = q.difficulty === "Hard" ? "pill-red" : (q.difficulty === "Medium" ? "pill-amber" : "pill-green");
    const diffPillHtml = q.difficulty
      ? `<span class="pill ${diffCls}">${escapeHtml(q.difficulty)}</span>`
      : "";

    const hintControlsHtml = q.hint
      ? `<div style="margin-bottom: 0.9rem;">
           <button type="button" class="btn btn-light" id="toggleHintBtn" style="padding: 0.42rem 0.85rem; font-size: 0.85rem;">
             ${hintOpen ? "Hide Memory Hint" : "Memory Hint"}
           </button>
         </div>
         ${hintOpen ? `<div class="hint-box"><strong>Memory Hint:</strong> ${formatRich(q.hint)}</div>` : ""}`
      : "";

    main.innerHTML = `
      ${scenarioHtml}

      <section class="q-card">
        <div class="q-topbar">
          <div class="q-tags">
            <span class="pill pill-solid">Question ${appState.currentIdx + 1} of ${questions.length}</span>
            <span class="pill pill-green">${escapeHtml(domain.short)}${q.task ? " (Task " + escapeHtml(q.task) + ")" : ""}</span>
            ${diffPillHtml}
            <span class="pill ${q.selectCount > 1 ? "pill-amber" : "pill-green"}">${q.selectCount > 1 ? "Select " + q.selectCount + " Answers" : "Single Choice"}</span>
          </div>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem;">
            <span style="font-size: 0.84rem; color: var(--text-muted);">Checked: ${checkedCount}/${questions.length}</span>
            <select id="learningJumpSelect" aria-label="Jump to question" style="padding: 0.35rem 0.55rem; border-radius: 6px; border: 1px solid var(--border-strong); background: var(--bg-surface); font-size: 0.84rem;">
              ${jumpOptions}
            </select>
            ${appState.activeSetKey !== "__custom__"
              ? '<button type="button" class="btn btn-outline" id="learnResetSetBtn" style="padding: 0.32rem 0.65rem; font-size: 0.82rem;">Reset Set</button>'
              : ""}
          </div>
        </div>

        <div class="q-stem">${formatRich(q.question)}</div>

        ${hintControlsHtml}

        <div class="options-list">${optionsHtml}</div>

        ${feedbackHtml}

        <div class="q-footer">
          <div style="display: flex; gap: 0.55rem;">
            <button type="button" class="btn btn-outline" id="learnPrevBtn" ${appState.currentIdx === 0 ? "disabled" : ""}>Previous</button>
            ${isChecked
              ? `<button type="button" class="btn btn-light" id="learnRetryBtn">Try Again</button>`
              : `<button type="button" class="btn btn-primary" id="learnCheckBtn" ${userPicks.length !== q.selectCount ? "disabled" : ""}>Check Answer (${userPicks.length}/${q.selectCount})</button>`}
          </div>
          <button type="button" class="btn btn-primary" id="learnNextBtn">
            ${appState.currentIdx === questions.length - 1 ? "Finish Learning Session" : "Next Question"}
          </button>
        </div>

        <div class="shortcuts-strip">
          <span>Shortcuts:</span>
          <span><span class="kbd">1</span>–<span class="kbd">4</span> / <span class="kbd">A</span>–<span class="kbd">D</span> Select</span>
          <span><span class="kbd">Enter</span> Check</span>
          <span><span class="kbd">H</span> Hint</span>
          <span><span class="kbd">←</span> <span class="kbd">→</span> Prev / Next</span>
        </div>
      </section>
    `;

    document.getElementById("learningJumpSelect").addEventListener("change", function (e) {
      appState.currentIdx = Number(e.target.value);
      renderLearning();
    });

    const resetBtn = document.getElementById("learnResetSetBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        openModal(
          "Reset Learning Progress for This Set?",
          "<p>This clears your saved Learning Mode checkmarks for this set so you can practice all 60 questions again from scratch.</p>",
          [
            { label: "Cancel", cls: "btn-light" },
            {
              label: "Reset Set",
              cls: "btn-danger",
              onClick: function () {
                appState.learning = { answers: {}, checked: {}, hintOpen: {} };
                appState.currentIdx = 0;
                updateSetProgress(appState.activeSetKey, function (prog) {
                  prog.learningAnswers = {};
                  prog.learningChecked = {};
                  prog.learningCorrect = {};
                  return prog;
                });
                renderLearning();
              }
            }
          ]
        );
      });
    }

    const toggleHintBtn = document.getElementById("toggleHintBtn");
    if (toggleHintBtn) {
      toggleHintBtn.addEventListener("click", function () {
        appState.learning.hintOpen[q.id] = !appState.learning.hintOpen[q.id];
        renderLearning();
      });
    }

    main.querySelectorAll("[data-opt-idx]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectLearningOption(q, Number(btn.getAttribute("data-opt-idx")));
      });
    });

    const checkBtn = document.getElementById("learnCheckBtn");
    if (checkBtn) {
      checkBtn.addEventListener("click", function () {
        checkLearningAnswer(q);
      });
    }

    const retryBtn = document.getElementById("learnRetryBtn");
    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        delete appState.learning.checked[q.id];
        delete appState.learning.answers[q.id];
        if (appState.activeSetKey !== "__custom__") {
          updateSetProgress(appState.activeSetKey, function (prog) {
            if (prog.learningAnswers) delete prog.learningAnswers[q.id];
            if (prog.learningChecked) delete prog.learningChecked[q.id];
            if (prog.learningCorrect) delete prog.learningCorrect[q.id];
            return prog;
          });
        }
        renderLearning();
      });
    }

    document.getElementById("learnPrevBtn").addEventListener("click", function () {
      if (appState.currentIdx > 0) {
        appState.currentIdx--;
        renderLearning();
      }
    });

    document.getElementById("learnNextBtn").addEventListener("click", function () {
      if (appState.currentIdx < questions.length - 1) {
        appState.currentIdx++;
        renderLearning();
      } else {
        openModal(
          "Learning Session Complete!",
          `<p>You reviewed <strong>${checkedCount} of ${questions.length}</strong> questions in this drill. Ready for the 120-minute exam clock?</p>`,
          [
            {
              label: "Back to Dashboard",
              cls: "btn-outline",
              onClick: function () {
                appState.view = "home";
                renderPracticeAll();
              }
            },
            {
              label: "Start " + getSetTitle(appState.activeSetKey === "__custom__" ? "set1" : appState.activeSetKey) + " Exam",
              cls: "btn-primary",
              onClick: function () {
                const targetKey = appState.activeSetKey === "__custom__" ? "set1" : appState.activeSetKey;
                startExamSession(targetKey);
              }
            }
          ]
        );
      }
    });
  }

  function stopExamTimer() {
    if (appState.exam.timerId) {
      clearInterval(appState.exam.timerId);
      appState.exam.timerId = null;
    }
  }

  function startExamTimerLoop() {
    stopExamTimer();
    appState.exam.timerId = setInterval(function () {
      if (appState.view !== "exam") {
        stopExamTimer();
        return;
      }
      const left = Math.max(0, Math.ceil((appState.exam.endTime - Date.now()) / 1000));
      appState.exam.remainingSec = left;
      const pill = document.getElementById("examTimerPill");
      if (pill) {
        pill.textContent = "Time: " + formatSeconds(left);
        pill.className = "timer-pill" + (left <= 300 ? " warning-red" : (left <= 900 ? " warning-amber" : ""));
      }
      if (left <= 0) {
        submitExam(true);
      }
    }, 500);
  }

  function startExamSession(setKey) {
    stopExamTimer();
    const now = Date.now();
    appState.customQuestions = null;
    appState.customLabel = "";
    appState.activeSetKey = setKey;
    appState.currentIdx = 0;
    appState.cheatOpen = false;
    appState.view = "exam";
    appState.exam = {
      answers: {},
      flagged: {},
      startTime: now,
      endTime: now + EXAM_DURATION_SEC * 1000,
      remainingSec: EXAM_DURATION_SEC,
      timerId: null
    };
    saveActiveExamSnapshot();
    startExamTimerLoop();
    renderPracticeAll();
  }

  function resumeSavedExam(snapshot) {
    stopExamTimer();
    const left = Math.max(0, Math.ceil((snapshot.endTime - Date.now()) / 1000));
    appState.customQuestions = null;
    appState.customLabel = "";
    appState.activeSetKey = snapshot.setKey;
    appState.currentIdx = Number(snapshot.currentIdx) || 0;
    appState.cheatOpen = false;
    appState.view = "exam";
    appState.exam = {
      answers: snapshot.answers || {},
      flagged: snapshot.flagged || {},
      startTime: snapshot.startTime || Date.now(),
      endTime: snapshot.endTime || Date.now(),
      remainingSec: left,
      timerId: null
    };
    if (left <= 0) {
      submitExam(true);
      return;
    }
    startExamTimerLoop();
    renderPracticeAll();
  }

  function selectExamOption(q, idx) {
    let cur = (appState.exam.answers[q.id] || []).slice();
    if (q.selectCount === 1) {
      cur = [idx];
    } else {
      const pos = cur.indexOf(idx);
      if (pos !== -1) cur.splice(pos, 1);
      else if (cur.length < q.selectCount) cur.push(idx);
      else {
        cur.shift();
        cur.push(idx);
      }
    }
    appState.exam.answers[q.id] = cur;
    saveActiveExamSnapshot();
    renderExam();
  }

  function renderExam() {
    const main = document.getElementById("practiceMain");
    const questions = QUESTION_BANK[appState.activeSetKey] || [];
    const q = questions[appState.currentIdx];
    const scenario = q.scenarioId ? SCENARIOS[q.scenarioId] : null;
    const userPicks = appState.exam.answers[q.id] || [];
    const isFlagged = !!appState.exam.flagged[q.id];

    let answeredCount = 0;
    let flaggedCount = 0;
    questions.forEach(function (item) {
      const ans = appState.exam.answers[item.id] || [];
      if (ans.length === item.selectCount) answeredCount++;
      if (appState.exam.flagged[item.id]) flaggedCount++;
    });
    const unansweredCount = questions.length - answeredCount;

    const optionsHtml = q.options.map(function (optText, idx) {
      const selected = userPicks.indexOf(idx) !== -1;
      return `
        <button type="button" class="option-btn${selected ? " selected" : ""}" data-exam-opt="${idx}">
          <span class="opt-letter">${LETTERS[idx]}</span>
          <span>${formatRich(optText)}</span>
        </button>
      `;
    }).join("");

    const gridHtml = questions.map(function (item, idx) {
      const ans = appState.exam.answers[item.id] || [];
      const hasAns = ans.length === item.selectCount;
      const flag = !!appState.exam.flagged[item.id];
      const cur = idx === appState.currentIdx;
      const cls = "grid-btn" + (hasAns ? " answered" : "") + (flag ? " flagged" : "") + (cur ? " current" : "");
      return `<button type="button" class="${cls}" data-grid-idx="${idx}" aria-label="Question ${idx + 1}">${idx + 1}</button>`;
    }).join("");

    const selectInstruction = q.selectCount > 1
      ? `Select ${q.selectCount} Answers (${userPicks.length}/${q.selectCount})`
      : "Choose 1 Answer";

    const examScenarioHtml = scenario
      ? `<div class="scenario-pinned">
           <div class="scenario-pinned-head">
             <h3>Scenario: ${escapeHtml(scenario.title)}</h3>
           </div>
           <p>${formatRich(scenario.context)}</p>
           <div class="scenario-meta"><strong>Tools &amp; Systems:</strong> ${formatRich(scenario.tools)}</div>
         </div>`
      : "";

    main.innerHTML = `
      <div class="exam-layout">
        <div>
          ${examScenarioHtml}

          <section class="q-card">
            <div class="q-topbar">
              <div class="q-tags">
                <span class="pill pill-solid">Question ${appState.currentIdx + 1} of ${questions.length}</span>
                <span class="pill ${q.selectCount > 1 ? "pill-amber" : "pill-green"}">${selectInstruction}</span>
              </div>
              <button type="button" class="btn btn-amber ${isFlagged ? "active" : ""}" id="flagQuestionBtn" style="padding: 0.42rem 0.8rem; font-size: 0.84rem;">
                ${isFlagged ? "Flagged for Review" : "Flag for Review"}
              </button>
            </div>

            <div class="q-stem">${formatRich(q.question)}</div>

            <div class="options-list">${optionsHtml}</div>

            <div class="q-footer">
              <div style="display: flex; gap: 0.55rem;">
                <button type="button" class="btn btn-outline" id="examPrevBtn" ${appState.currentIdx === 0 ? "disabled" : ""}>Previous</button>
                <button type="button" class="btn btn-primary" id="examNextBtn" ${appState.currentIdx === questions.length - 1 ? "disabled" : ""}>Next Question</button>
              </div>
              <button type="button" class="btn btn-primary" id="examSubmitBottomBtn">Submit Full Exam</button>
            </div>

            <div class="shortcuts-strip">
              <span>Shortcuts:</span>
              <span><span class="kbd">1</span>–<span class="kbd">4</span> / <span class="kbd">A</span>–<span class="kbd">D</span> Select</span>
              <span><span class="kbd">F</span> Flag</span>
              <span><span class="kbd">←</span> <span class="kbd">→</span> Prev / Next</span>
              <span>Auto-saved</span>
            </div>
          </section>
        </div>

        <aside class="nav-panel" aria-label="60-Question Grid Navigator">
          <h3 style="font-size: 0.98rem; color: var(--green-700);">60-Question Navigator</h3>
          <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.25rem;">
            Answered: <strong>${answeredCount}</strong> · Flagged: <strong>${flaggedCount}</strong> · Left: <strong>${unansweredCount}</strong>
          </div>
          <div class="nav-legend">
            <span><span class="legend-dot" style="background: var(--bg-surface-muted);"></span>Unanswered</span>
            <span><span class="legend-dot" style="background: var(--success-bg); border-color: var(--success-border);"></span>Answered</span>
            <span><span class="legend-dot" style="background: var(--warn-bg); border-color: var(--warn-border);"></span>Flagged</span>
          </div>
          <div class="grid-60">${gridHtml}</div>
          <button type="button" class="btn btn-primary" id="examSubmitSideBtn" style="width: 100%;">Submit Full Exam</button>
        </aside>
      </div>
    `;

    main.querySelectorAll("[data-exam-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectExamOption(q, Number(btn.getAttribute("data-exam-opt")));
      });
    });

    document.getElementById("flagQuestionBtn").addEventListener("click", function () {
      appState.exam.flagged[q.id] = !appState.exam.flagged[q.id];
      saveActiveExamSnapshot();
      renderExam();
    });

    document.getElementById("examPrevBtn").addEventListener("click", function () {
      if (appState.currentIdx > 0) {
        appState.currentIdx--;
        saveActiveExamSnapshot();
        renderExam();
      }
    });

    document.getElementById("examNextBtn").addEventListener("click", function () {
      if (appState.currentIdx < questions.length - 1) {
        appState.currentIdx++;
        saveActiveExamSnapshot();
        renderExam();
      }
    });

    main.querySelectorAll("[data-grid-idx]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.currentIdx = Number(btn.getAttribute("data-grid-idx"));
        saveActiveExamSnapshot();
        renderExam();
      });
    });

    document.getElementById("examSubmitBottomBtn").addEventListener("click", promptSubmitExam);
    document.getElementById("examSubmitSideBtn").addEventListener("click", promptSubmitExam);
  }

  function promptSubmitExam() {
    const questions = QUESTION_BANK[appState.activeSetKey] || [];
    let answered = 0;
    let flagged = 0;
    questions.forEach(function (item) {
      if ((appState.exam.answers[item.id] || []).length === item.selectCount) answered++;
      if (appState.exam.flagged[item.id]) flagged++;
    });
    const left = questions.length - answered;
    openModal(
      "Submit Full Exam?",
      `<p style="margin-bottom: 0.65rem;">Once submitted, your answers are locked and you will receive your full Score Report &amp; Error Explanation Sheet.</p>
       <p><strong>Answered:</strong> ${answered} / ${questions.length}<br><strong>Unanswered:</strong> ${left}<br><strong>Flagged for Review:</strong> ${flagged}</p>`,
      [
        { label: "Keep Reviewing", cls: "btn-light" },
        {
          label: "Yes, Grade My Exam",
          cls: "btn-primary",
          onClick: function () { submitExam(false); }
        }
      ]
    );
  }

  function submitExam(autoSubmitted) {
    stopExamTimer();
    clearActiveExamSnapshot();
    const questions = QUESTION_BANK[appState.activeSetKey] || [];
    const durationUsedSec = Math.min(EXAM_DURATION_SEC, Math.max(1, Math.round((Date.now() - appState.exam.startTime) / 1000)));

    const domainStats = {
      1: { id: 1, correct: 0, total: 0 },
      2: { id: 2, correct: 0, total: 0 },
      3: { id: 3, correct: 0, total: 0 },
      4: { id: 4, correct: 0, total: 0 },
      5: { id: 5, correct: 0, total: 0 }
    };

    let rawCorrect = 0;
    const missedMap = {};
    const details = questions.map(function (q, index) {
      const picked = (appState.exam.answers[q.id] || []).slice().sort(function (a, b) { return a - b; });
      const ok = arraysEqual(picked, q.correct);
      domainStats[q.domain].total++;
      if (ok) {
        rawCorrect++;
        domainStats[q.domain].correct++;
      } else {
        missedMap[q.id] = true;
      }
      return {
        index: index + 1,
        question: q,
        picked: picked,
        isCorrect: ok
      };
    });

    const total = questions.length || 60;
    const rawPct = Math.round((rawCorrect / total) * 100);
    const scaledScore = Math.round(100 + (rawCorrect / total) * 900);
    const passed = scaledScore >= 720;

    updateSetProgress(appState.activeSetKey, function (prog) {
      prog.examAttempts = (prog.examAttempts || 0) + 1;
      prog.examMissedIds = missedMap;
      if (prog.bestScaledScore === null || scaledScore > prog.bestScaledScore) {
        prog.bestScaledScore = scaledScore;
        prog.bestRawPct = rawPct;
        prog.lastPassed = passed;
      }
      return prog;
    });

    appState.lastReport = {
      setKey: appState.activeSetKey,
      autoSubmitted: !!autoSubmitted,
      durationUsedSec: durationUsedSec,
      total: total,
      rawCorrect: rawCorrect,
      rawPct: rawPct,
      scaledScore: scaledScore,
      passed: passed,
      domainStats: domainStats,
      details: details,
      filterMode: "all"
    };

    appState.view = "report";
    renderPracticeAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function buildReportHtmlCards(items) {
    if (items.length === 0) {
      return '<div class="card"><p>Great job! Zero wrong answers match this filter.</p></div>';
    }
    return items.map(function (item) {
      const q = item.question;
      const sc = q.scenarioId ? SCENARIOS[q.scenarioId] : null;
      const dom = DOMAINS[q.domain];

      const yourText = item.picked.length > 0
        ? item.picked.map(function (i) { return "Option " + LETTERS[i] + " — " + formatRich(q.options[i]); }).join("<br>")
        : "<em>Not Answered</em>";

      const rightText = q.correct.map(function (i) {
        return "Option " + LETTERS[i] + " — " + formatRich(q.options[i]);
      }).join("<br>");

      const hasTraps = q.traps && Object.keys(q.traps).length > 0;
      const trapBullets = hasTraps
        ? q.options.map(function (_, i) {
            if (q.correct.indexOf(i) !== -1) return "";
            const reason = q.traps[i] ? q.traps[i] : "Does not solve the architectural root cause.";
            return `<li><strong>Option ${LETTERS[i]}:</strong> ${formatRich(reason)}</li>`;
          }).join("")
        : "";

      const diffCls = q.difficulty === "Hard" ? "pill-red" : (q.difficulty === "Medium" ? "pill-amber" : "pill-green");
      const diffPill = q.difficulty ? `<span class="pill ${diffCls}">${escapeHtml(q.difficulty)}</span>` : "";

      return `
        <article class="review-card ${item.isCorrect ? "is-right" : "is-wrong"}">
          <div class="q-topbar">
            <div class="q-tags">
              <span class="pill ${item.isCorrect ? "pill-solid" : "pill-red"}">Q${item.index} · ${item.isCorrect ? "CORRECT" : "INCORRECT"}</span>
              ${sc ? `<span class="pill pill-green">${escapeHtml(sc.title)}</span>` : ""}
              <span class="pill pill-green">${escapeHtml(dom.short)}${q.task ? " (Task " + escapeHtml(q.task) + ")" : ""}</span>
              ${diffPill}
            </div>
          </div>
          ${sc ? `<p style="font-size: 0.84rem; color: var(--text-muted); margin-bottom: 0.45rem;"><strong>Scenario Context:</strong> ${formatRich(sc.context)}</p>` : ""}
          <div style="font-weight: 600; margin-bottom: 0.55rem;">${formatRich(q.question)}</div>

          <div class="answer-compare">
            <div class="ans-box ${item.isCorrect ? "yours-ok" : "yours-bad"}">
              <strong>Your Answer:</strong><br>${yourText}
            </div>
            <div class="ans-box correct-ans">
              <strong>Correct Answer:</strong><br>${rightText}
            </div>
          </div>

          <div class="explain-box">
            <p><strong>Simple Explanation (Why It Works):</strong> ${formatRich(q.explanation)}</p>
            ${hasTraps ? `<p style="margin-top: 0.65rem;"><strong>Why Other Options Are Traps (Error Breakdown):</strong></p><ul class="trap-list">${trapBullets}</ul>` : ""}
          </div>

          ${q.memoryTakeaway ? `<div class="memory-sticky">1-Line Memory Rule: ${formatRich(q.memoryTakeaway)}</div>` : ""}
        </article>
      `;
    }).join("");
  }

  function exportStudyReport() {
    const rep = appState.lastReport;
    if (!rep) return;
    const filtered = rep.filterMode === "wrong"
      ? rep.details.filter(function (d) { return !d.isCorrect; })
      : rep.details;
    const cardsHtml = buildReportHtmlCards(filtered);
    const domainBarsHtml = Object.values(rep.domainStats).map(function (st) {
      const dom = DOMAINS[st.id];
      const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
      return `<div style="margin-bottom: 8px;"><strong>Domain ${st.id}: ${escapeHtml(dom.name)} (${dom.weight}%)</strong> — ${st.correct}/${st.total} (${pct}%)</div>`;
    }).join("");

    const docHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>CCAR-F Study Report</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #F4F8F5; color: #1A2B1E; max-width: 980px; margin: 0 auto; padding: 24px; line-height: 1.55; }
  code { background: #E4EFE6; padding: 2px 5px; border-radius: 4px; font-family: monospace; }
  .banner { background: ${rep.passed ? "#1B5E20" : "#C62828"}; color: #FFFFFF; padding: 20px; border-radius: 12px; margin-bottom: 20px; }
  .box { background: #FFFFFF; border: 1px solid #D7E5DA; border-radius: 10px; padding: 16px; margin-bottom: 16px; }
  .review-card { background: #FFFFFF; border: 1px solid #D7E5DA; border-radius: 10px; padding: 16px; margin-bottom: 14px; }
  .is-wrong { border-left: 5px solid #C62828; }
  .is-right { border-left: 5px solid #2E7D32; }
  .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 700; margin-right: 6px; background: #E8F5E9; color: #1B5E20; }
  .pill-red { background: #FFEBEE; color: #C62828; }
  .answer-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 10px 0; }
  .ans-box { padding: 10px; border-radius: 6px; font-size: 14px; }
  .yours-ok { background: #E8F5E9; border: 1px solid #C8E6C9; }
  .yours-bad { background: #FFEBEE; border: 1px solid #FFCDD2; }
  .correct-ans { background: #F1F8E9; border: 1px solid #AED581; }
  .explain-box { background: #FAFCFA; border: 1px solid #D7E5DA; padding: 10px 14px; border-radius: 6px; margin-bottom: 10px; }
  .memory-sticky { background: #E8F5E9; border-left: 4px solid #2E7D32; padding: 8px 12px; font-weight: 600; color: #1B5E20; }
</style>
</head>
<body>
  <div class="banner">
    <h1 style="margin:0 0 6px;">CCAR-F v1.1 Exam Study Report (${rep.passed ? "PASS" : "NEEDS REVIEW"})</h1>
    <div>Estimated Scaled Score: <strong>${rep.scaledScore} / 1,000</strong> (Pass: 720+) · Raw: <strong>${rep.rawCorrect}/${rep.total} (${rep.rawPct}%)</strong> · Filter: ${rep.filterMode === "wrong" ? "Wrong Answers Only" : "All " + rep.total + " Questions"}</div>
  </div>
  <div class="box">
    <h2 style="margin-top:0; color:#1B5E20;">Domain Performance</h2>
    ${domainBarsHtml}
  </div>
  ${cardsHtml}
</body>
</html>`;

    const blob = new Blob([docHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "CCAR_F_Study_Report_" + rep.setKey + ".html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function renderReport() {
    const rep = appState.lastReport;
    if (!rep) {
      appState.view = "home";
      renderPracticeAll();
      return;
    }
    const main = document.getElementById("practiceMain");
    const wrongCount = rep.details.filter(function (d) { return !d.isCorrect; }).length;
    const filtered = rep.filterMode === "wrong"
      ? rep.details.filter(function (d) { return !d.isCorrect; })
      : rep.details;

    let weakest = null;
    let worstGap = -1;
    const barsHtml = Object.values(rep.domainStats).map(function (st) {
      const dom = DOMAINS[st.id];
      const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
      const weightedGap = (100 - pct) * dom.weight;
      if (weightedGap > worstGap) {
        worstGap = weightedGap;
        weakest = { dom: dom, pct: pct, st: st };
      }
      const barColor = pct >= 72
        ? "linear-gradient(90deg, #25732b, #3aa745)"
        : (pct >= 55 ? "linear-gradient(90deg, #d97706, #f59e0b)" : "linear-gradient(90deg, #b91c1c, #ef4444)");
      return `
        <div class="domain-bar-row">
          <div class="domain-bar-top">
            <span>Domain ${dom.id}: ${escapeHtml(dom.name)} (${dom.weight}% Exam Weight)</span>
            <span>${st.correct} / ${st.total} (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${pct}%; background: ${barColor};"></div>
          </div>
        </div>
      `;
    }).join("");

    const studyNextMsg = (weakest && weakest.pct < 100)
      ? `<strong>Study Next Module:</strong> Focus on <strong>Domain ${weakest.dom.id}: ${escapeHtml(weakest.dom.name)}</strong> (${weakest.pct}% correct, ${weakest.dom.weight}% exam weight). Fixing missed items here gives the fastest score boost toward 720+.`
      : "<strong>Outstanding Mastery:</strong> You scored 100% across all five domains! Review any flagged items below to keep patterns fresh.";

    main.innerHTML = `
      <section class="report-banner ${rep.passed ? "pass" : "fail"}">
        <div>
          <span class="pill" style="background: rgba(255,255,255,0.2); color: #FFFFFF; margin-bottom: 0.45rem;">
            ${rep.autoSubmitted ? "Time Expired · Auto-Submitted" : "Exam Completed"} · Time Used: ${formatSeconds(rep.durationUsedSec)}
          </span>
          <h1 style="font-size: 1.5rem; margin-bottom: 0.25rem;">
            ${rep.passed ? "PASSED — Above 720 Passing Standard!" : "NOT PASSED YET — Keep Building Pattern Mastery"}
          </h1>
          <p style="opacity: 0.94;">Raw Score: <strong>${rep.rawCorrect} / ${rep.total} (${rep.rawPct}%)</strong> · Official Passing Mark: <strong>720 / 1,000</strong></p>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 0.84rem; opacity: 0.9;">Estimated Scaled Score (100–1,000)</div>
          <div class="score-big">${rep.scaledScore}</div>
        </div>
      </section>

      <section class="card">
        <h2 class="section-title">Domain Performance Breakdown</h2>
        <p class="section-sub" style="margin-bottom: 0.6rem;">Compare your percentage correct across the 5 official CCAR-F domains.</p>
        <div class="domain-bars">${barsHtml}</div>
        <div class="study-next-box">${studyNextMsg}</div>
      </section>

      <div class="filter-bar">
        <div class="filter-group">
          <button type="button" class="btn ${rep.filterMode === "all" ? "btn-primary" : "btn-outline"}" id="filterAllBtn">Show All ${rep.total}</button>
          <button type="button" class="btn ${rep.filterMode === "wrong" ? "btn-primary" : "btn-outline"}" id="filterWrongBtn">Show Wrong Answers Only (${wrongCount})</button>
          ${wrongCount > 0 ? '<button type="button" class="btn btn-light" id="drillWrongBtn">Drill Wrong Answers</button>' : ""}
          <button type="button" class="btn btn-light" id="exportReportBtn">Export Study Report (.html)</button>
        </div>
        <div class="filter-group">
          <button type="button" class="btn btn-outline" id="retakeExamBtn">Retake Exam Mode</button>
          <button type="button" class="btn btn-outline" id="reportHomeBtn">Back to Dashboard</button>
        </div>
      </div>

      <section aria-label="Question-by-Question Review Sheet">
        ${buildReportHtmlCards(filtered)}
      </section>
    `;

    document.getElementById("filterAllBtn").addEventListener("click", function () {
      rep.filterMode = "all";
      renderReport();
    });
    document.getElementById("filterWrongBtn").addEventListener("click", function () {
      rep.filterMode = "wrong";
      renderReport();
    });
    const drillWrongBtn = document.getElementById("drillWrongBtn");
    if (drillWrongBtn) {
      drillWrongBtn.addEventListener("click", function () {
        const missed = rep.details.filter(function (d) { return !d.isCorrect; }).map(function (d) { return d.question; });
        launchCustomDrill("Missed From Exam (" + missed.length + ")", missed);
      });
    }
    document.getElementById("exportReportBtn").addEventListener("click", exportStudyReport);
    document.getElementById("retakeExamBtn").addEventListener("click", function () {
      startExamSession(rep.setKey);
    });
    document.getElementById("reportHomeBtn").addEventListener("click", function () {
      appState.view = "home";
      renderPracticeAll();
    });
  }

  function renderPracticeAll() {
    renderPracticeHeaderControls();
    renderCheatDrawer();
    if (appState.view === "home") renderPracticeHome();
    else if (appState.view === "learning") renderLearning();
    else if (appState.view === "exam") renderExam();
    else if (appState.view === "report") renderReport();
  }

  /* --------------------------------------------------------------------------
     9. KEYBOARD SHORTCUTS & GLOBAL EVENT WIRING
     -------------------------------------------------------------------------- */
  function handleGlobalShortcuts(e) {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    const isTyping = tag === "input" || tag === "textarea" || tag === "select";

    if (e.key === "Escape") {
      closeModal();
      setGuideSidebarOpen(false);
      return;
    }

    if (isTyping || e.ctrlKey || e.metaKey || e.altKey || isModalOpen()) return;

    if (activeSuite === "guide" && e.key === "/") {
      e.preventDefault();
      const input = document.getElementById("sidebarSearchInput");
      if (input) {
        if (window.innerWidth < 1024) setGuideSidebarOpen(true);
        input.focus();
      }
      return;
    }

    if (activeSuite !== "practice" || (appState.view !== "learning" && appState.view !== "exam")) return;

    const questions = getActiveQuestions();
    const q = questions[appState.currentIdx];
    if (!q) return;

    const keyLower = e.key.toLowerCase();
    let optIdx = -1;
    if (keyLower === "1" || keyLower === "a") optIdx = 0;
    else if (keyLower === "2" || keyLower === "b") optIdx = 1;
    else if (keyLower === "3" || keyLower === "c") optIdx = 2;
    else if (keyLower === "4" || keyLower === "d") optIdx = 3;

    if (optIdx !== -1 && optIdx < q.options.length) {
      e.preventDefault();
      if (appState.view === "learning") selectLearningOption(q, optIdx);
      else selectExamOption(q, optIdx);
      return;
    }

    if (e.key === "ArrowLeft" && appState.currentIdx > 0) {
      e.preventDefault();
      appState.currentIdx--;
      if (appState.view === "exam") {
        saveActiveExamSnapshot();
        renderExam();
      } else {
        renderLearning();
      }
      return;
    }

    if (e.key === "ArrowRight" && appState.currentIdx < questions.length - 1) {
      e.preventDefault();
      appState.currentIdx++;
      if (appState.view === "exam") {
        saveActiveExamSnapshot();
        renderExam();
      } else {
        renderLearning();
      }
      return;
    }

    if (appState.view === "learning") {
      if (keyLower === "h" && q.hint) {
        e.preventDefault();
        appState.learning.hintOpen[q.id] = !appState.learning.hintOpen[q.id];
        renderLearning();
      } else if (e.key === "Enter" && tag !== "button") {
        e.preventDefault();
        if (!appState.learning.checked[q.id]) {
          checkLearningAnswer(q);
        } else if (appState.currentIdx < questions.length - 1) {
          appState.currentIdx++;
          renderLearning();
        }
      }
    } else if (appState.view === "exam" && keyLower === "f") {
      e.preventDefault();
      appState.exam.flagged[q.id] = !appState.exam.flagged[q.id];
      saveActiveExamSnapshot();
      renderExam();
    }
  }

  function registerServiceWorker() {
    if (
      "serviceWorker" in navigator &&
      (window.location.protocol === "http:" || window.location.protocol === "https:")
    ) {
      navigator.serviceWorker.register("./sw.js").catch(function () {
        /* Non-blocking SW registration */
      });
    }
  }

  function initSuite() {
    initTheme();
    initGuideModule();
    initLabsModule();
    renderCheatDrawer();
    registerServiceWorker();

    /* Suite navigation tabs */
    document.querySelectorAll("[data-suite-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        setSuite(tab.getAttribute("data-suite-tab"));
      });
    });

    /* Cross-view CTA buttons */
    document.addEventListener("click", function (e) {
      const navBtn = e.target.closest("[data-suite-nav]");
      if (navBtn) {
        setSuite(navBtn.getAttribute("data-suite-nav"));
        return;
      }
      const printBtn = e.target.closest('[data-action="print"]');
      if (printBtn) {
        window.print();
        return;
      }
      const flipAllBtn = e.target.closest('[data-action="flip-all-guide"]');
      if (flipAllBtn) {
        flipAllCardsInDoc();
      }
    });

    /* Global Cheat-Sheet button */
    const cheatBtn = document.getElementById("toggleCheatBtn");
    if (cheatBtn) {
      cheatBtn.addEventListener("click", function () {
        appState.cheatOpen = !appState.cheatOpen;
        renderCheatDrawer();
      });
    }

    /* Modal dismissal */
    const modalBackdrop = document.getElementById("modalBackdrop");
    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", function (e) {
        if (e.target.id === "modalBackdrop") closeModal();
      });
    }

    document.addEventListener("keydown", handleGlobalShortcuts);

    /* Route from URL hash if provided (#guide | #labs | #practice) */
    const initialHash = (window.location.hash || "").replace("#", "").toLowerCase();
    if (initialHash === "labs" || initialHash === "practice" || initialHash === "guide") {
      setSuite(initialHash, { skipHash: true, skipScroll: true });
    } else {
      setSuite("guide", { skipHash: true, skipScroll: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSuite);
  } else {
    initSuite();
  }
})();
