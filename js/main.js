/* CCAR-F v1.1 Main Entry: Hash Router, Theme Switcher, Keyboard Shortcuts, Idle Prefetch, SW */
import { isModalOpen, closeModal } from "./utils.js";
import { t, initLanguage, onLanguageChange } from "./i18n.js";
import { initGuideModule, renderScenariosAccordion, injectModuleCrossLinks, flipAllCardsInDoc } from "./guide.js";
import { initLabsModule, clearAllTimers, selectLab } from "./labs.js";
import {
  initPracticeModule, renderPracticeAll, renderPracticeHeaderControls, renderCheatDrawer,
  resetCheatGridCache, launchDomainDrill, prefetchAllSets,
  selectLearningOption, selectExamOption, checkLearningAnswer, toggleExamFlag
} from "./practice.js";
import { appState, getSetTitle, getActiveQuestions, saveActiveExamSnapshot } from "./practice-store.js";
import { renderLearning, renderExam } from "./practice-views.js";

const THEME_KEY = "ccarf_theme_preference";
const SIDEBAR_COLLAPSE_KEY = "ccarf_sidebar_collapsed";
const CONTRAST_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18V3z" fill="currentColor" stroke="none"/></svg>';
const THEME_META = {
  light: { labelKey: "settings.themeLight", themeColor: "#F8FAFC" },
  dark: { labelKey: "settings.themeDark", themeColor: "#111318" },
  paper: { labelKey: "settings.themePaper", themeColor: "#F7F3E8" },
  abyss: { labelKey: "settings.themeAbyss", themeColor: "#04070D" }
};

let activeSuite = "guide";

function getSavedTheme() {
  try {
    const s = localStorage.getItem(THEME_KEY);
    return (s === "light" || s === "dark" || s === "paper" || s === "abyss" || s === "system") ? s : null;
  } catch { return null; }
}

function applyTheme(choice) {
  const selected = choice || "dark";
  const resolved = selected === "system"
    ? (window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark")
    : (Object.prototype.hasOwnProperty.call(THEME_META, selected) ? selected : "dark");
  const meta = THEME_META[resolved] || THEME_META.dark;
  document.documentElement.setAttribute("data-theme", resolved);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", meta.themeColor);

  const btn = document.getElementById("themeToggleBtn");
  const icon = document.getElementById("themeToggleIcon");
  const lbl = document.getElementById("themeToggleLabel");
  const resolvedLabel = t(meta.labelKey);
  if (btn && icon && lbl) {
    icon.innerHTML = CONTRAST_SVG;
    lbl.textContent = selected === "system" ? t("settings.themeAuto") : t("settings.themeModeSuffix", { name: resolvedLabel });
    btn.setAttribute("aria-label", resolvedLabel);
  }
  document.querySelectorAll("[data-theme-choice]").forEach((opt) => {
    const m = opt.getAttribute("data-theme-choice") === selected;
    opt.classList.toggle("is-selected", m);
    opt.setAttribute("aria-checked", m ? "true" : "false");
  });
}

function setThemePopoverOpen(open) {
  const btn = document.getElementById("themeToggleBtn");
  const popover = document.getElementById("themePickerPopover");
  if (!btn || !popover) return;
  popover.hidden = !open;
  btn.setAttribute("aria-expanded", open ? "true" : "false");
}

function initTheme() {
  applyTheme(getSavedTheme() || "dark");
  const btn = document.getElementById("themeToggleBtn");
  const popover = document.getElementById("themePickerPopover");
  const switcher = document.getElementById("themeSwitcher");
  if (btn && popover) {
    btn.addEventListener("click", (e) => { e.stopPropagation(); setThemePopoverOpen(popover.hidden); });
    popover.addEventListener("click", (e) => {
      const choiceBtn = e.target.closest("[data-theme-choice]");
      if (!choiceBtn) return;
      const next = choiceBtn.getAttribute("data-theme-choice");
      try { localStorage.setItem(THEME_KEY, next); } catch {}
      applyTheme(next); setThemePopoverOpen(false); btn.focus();
    });
    document.addEventListener("click", (e) => {
      if (!popover.hidden && switcher && !switcher.contains(e.target)) setThemePopoverOpen(false);
    });
  }
  const mq = window.matchMedia?.("(prefers-color-scheme: light)");
  mq?.addEventListener?.("change", () => { if (getSavedTheme() === "system") applyTheme("system"); });
}

function setSidebarCollapsed(collapsed) {
  const sidebar = document.getElementById("leftSidebar");
  const btn = document.getElementById("sidebarCollapseBtn");
  if (collapsed) document.documentElement.setAttribute("data-sidebar-collapsed", "true");
  else document.documentElement.removeAttribute("data-sidebar-collapsed");
  sidebar?.classList.toggle("is-collapsed", !!collapsed);
  if (btn) {
    btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
    btn.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
  }
  try { localStorage.setItem(SIDEBAR_COLLAPSE_KEY, collapsed ? "1" : "0"); } catch {}
}

function setGuideSidebarOpen(open) {
  document.getElementById("leftSidebar")?.classList.toggle("is-open", open);
  document.getElementById("mobileDrawerBackdrop")?.classList.toggle("hidden", !open);
}

function updateHeaderBadge() {
  const badge = document.getElementById("headerContextBadge");
  if (!badge) return;
  if (activeSuite === "guide") badge.textContent = t("navigation.badgeGuide");
  else if (activeSuite === "labs") badge.textContent = t("navigation.badgeLabs");
  else if (appState.view === "learning") badge.textContent = t("navigation.badgeLearning", { label: appState.customLabel || getSetTitle(appState.activeSetKey) });
  else if (appState.view === "exam") badge.textContent = t("navigation.badgeExam", { label: getSetTitle(appState.activeSetKey) });
  else if (appState.view === "report") badge.textContent = t("navigation.badgeReport", { label: getSetTitle(appState.activeSetKey) });
  else badge.textContent = t("navigation.badgePractice");
}

function setSuite(suiteName, options = {}) {
  const valid = (suiteName === "labs" || suiteName === "practice") ? suiteName : "guide";
  activeSuite = valid;
  if (valid !== "labs") clearAllTimers();

  ["guide", "labs", "practice"].forEach((name) => {
    document.getElementById("view-" + name)?.classList.toggle("hidden", name !== valid);
    const tab = document.querySelector(`[data-suite-tab="${name}"]`);
    if (tab) { tab.classList.toggle("is-active", name === valid); tab.setAttribute("aria-selected", name === valid ? "true" : "false"); }
  });

  if (valid === "practice" && !options.skipPracticeRender) renderPracticeAll();
  else renderPracticeHeaderControls();

  updateHeaderBadge();
  if (!options.skipHash && window.history?.replaceState) window.history.replaceState(null, "", "#" + valid);
  if (!options.skipScroll) window.scrollTo({ top: 0, behavior: "auto" });
}

function focusGuideSearch() {
  if (activeSuite !== "guide") setSuite("guide", { skipScroll: true });
  if (window.innerWidth < 1024) setGuideSidebarOpen(true);
  else setSidebarCollapsed(false);
  document.getElementById("sidebarSearchInput")?.focus();
}

function handleGlobalShortcuts(e) {
  const tag = e.target?.tagName?.toLowerCase() || "";
  if (e.key === "Escape") { closeModal(); setGuideSidebarOpen(false); setThemePopoverOpen(false); return; }
  if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "k") { e.preventDefault(); focusGuideSearch(); return; }
  if (tag === "input" || tag === "textarea" || tag === "select" || e.ctrlKey || e.metaKey || e.altKey || isModalOpen()) return;
  if (activeSuite === "guide" && e.key === "/") { e.preventDefault(); focusGuideSearch(); return; }
  if (activeSuite !== "practice" || (appState.view !== "learning" && appState.view !== "exam")) return;

  const questions = getActiveQuestions();
  const q = questions[appState.currentIdx];
  if (!q) return;
  const k = e.key.toLowerCase();
  const optMap = { "1": 0, a: 0, "2": 1, b: 1, "3": 2, c: 2, "4": 3, d: 3 };
  if (Object.prototype.hasOwnProperty.call(optMap, k) && optMap[k] < q.options.length) {
    e.preventDefault();
    if (appState.view === "learning") selectLearningOption(q, optMap[k]); else selectExamOption(q, optMap[k]);
    return;
  }
  const goHome = () => { appState.view = "home"; renderPracticeAll(); };
  if (e.key === "ArrowLeft" && appState.currentIdx > 0) {
    e.preventDefault(); appState.currentIdx--;
    if (appState.view === "exam") { saveActiveExamSnapshot(); renderExam(); } else renderLearning(goHome);
  } else if (e.key === "ArrowRight" && appState.currentIdx < questions.length - 1) {
    e.preventDefault(); appState.currentIdx++;
    if (appState.view === "exam") { saveActiveExamSnapshot(); renderExam(); } else renderLearning(goHome);
  } else if (appState.view === "learning") {
    if (k === "h" && q.hint) { e.preventDefault(); appState.learning.hintOpen[q.id] = !appState.learning.hintOpen[q.id]; renderLearning(goHome); }
    else if (e.key === "Enter" && tag !== "button") {
      e.preventDefault();
      if (!appState.learning.checked[q.id]) checkLearningAnswer(q);
      else if (appState.currentIdx < questions.length - 1) { appState.currentIdx++; renderLearning(goHome); }
    }
  } else if (appState.view === "exam" && k === "f") { e.preventDefault(); toggleExamFlag(); }
}

function initSuite() {
  initLanguage();
  initTheme();
  try { setSidebarCollapsed(localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === "1"); } catch {}
  document.getElementById("sidebarCollapseBtn")?.addEventListener("click", () => {
    setSidebarCollapsed(document.documentElement.getAttribute("data-sidebar-collapsed") !== "true");
  });
  document.getElementById("openGuideSidebarBtn")?.addEventListener("click", () => setGuideSidebarOpen(true));
  document.getElementById("closeGuideSidebarBtn")?.addEventListener("click", () => setGuideSidebarOpen(false));
  document.getElementById("mobileDrawerBackdrop")?.addEventListener("click", () => setGuideSidebarOpen(false));
  document.getElementById("topSearchTriggerBtn")?.addEventListener("click", focusGuideSearch);

  initGuideModule({
    isGuideActive: () => activeSuite === "guide",
    onJumpLab: (labNum) => { setSuite("labs"); selectLab(labNum); },
    onDrillDomain: (domId) => { setSuite("practice", { skipPracticeRender: true }); launchDomainDrill(domId); },
    onCloseMobileDrawer: () => setGuideSidebarOpen(false)
  });
  initLabsModule();
  initPracticeModule({ isPracticeActive: () => activeSuite === "practice", onBadgeUpdate: updateHeaderBadge });
  renderCheatDrawer();

  onLanguageChange(() => {
    resetCheatGridCache(); renderCheatDrawer(); applyTheme(getSavedTheme() || "dark");
    renderScenariosAccordion(); injectModuleCrossLinks();
    if (activeSuite === "practice") renderPracticeAll(); else updateHeaderBadge();
  });

  if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
    const reg = () => navigator.serviceWorker.register("./sw.js").catch(() => {});
    if (document.readyState === "complete") reg(); else window.addEventListener("load", reg, { once: true });
  }

  document.querySelectorAll("[data-suite-tab]").forEach((tab) => tab.addEventListener("click", () => setSuite(tab.getAttribute("data-suite-tab"))));
  if ("requestIdleCallback" in window) window.requestIdleCallback(prefetchAllSets, { timeout: 1500 });
  else setTimeout(prefetchAllSets, 1200);

  document.addEventListener("click", (e) => {
    const navBtn = e.target.closest("[data-suite-nav]");
    if (navBtn) return setSuite(navBtn.getAttribute("data-suite-nav"));
    if (e.target.closest('[data-action="print"]')) return window.print();
    if (e.target.closest('[data-action="flip-all-guide"]')) flipAllCardsInDoc();
  });
  document.getElementById("toggleCheatBtn")?.addEventListener("click", () => { appState.cheatOpen = !appState.cheatOpen; renderCheatDrawer(); });
  document.getElementById("modalBackdrop")?.addEventListener("click", (e) => { if (e.target.id === "modalBackdrop") closeModal(); });
  document.addEventListener("keydown", handleGlobalShortcuts);
  window.addEventListener("hashchange", () => {
    const h = (location.hash || "").replace("#", "").toLowerCase();
    if (h === "labs" || h === "practice" || h === "guide") setSuite(h, { skipHash: true, skipScroll: true });
  });

  const initialHash = (location.hash || "").replace("#", "").toLowerCase();
  setSuite((initialHash === "labs" || initialHash === "practice") ? initialHash : "guide", { skipHash: true, skipScroll: true });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initSuite);
else initSuite();
