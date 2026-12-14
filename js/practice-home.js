/* Practice Dashboard Home & Header/Cheat-Drawer Renderers */
import { UI_ICON, escapeHtml, formatRich, formatSeconds } from "./utils.js";
import { DOMAINS, SCENARIOS, SET_META, CHEAT_SHEET } from "./data-meta.js";
import { t } from "./i18n.js";
import {
  appState, getSetTitle, getLoadedSet, getDomainCount,
  getSetProgress, getMissedQuestions, loadActiveExamSnapshot,
  saveActiveExamSnapshot, clearActiveExamSnapshot
} from "./practice-store.js";

let cachedCheatGridHtml = null;
export function resetCheatGridCache() { cachedCheatGridHtml = null; }

export function renderCheatDrawer() {
  const drawer = document.getElementById("cheatDrawer");
  const btn = document.getElementById("toggleCheatBtn");
  if (!drawer) return;
  drawer.className = "cheat-drawer" + (appState.cheatOpen ? " open" : "");
  if (btn) {
    const labelSpan = btn.querySelector(".sidebar-label");
    const labelText = appState.cheatOpen ? t("navigation.hideCheatSheet") : t("navigation.cheatSheet");
    if (labelSpan) labelSpan.textContent = labelText;
    else btn.textContent = labelText;
    btn.classList.toggle("is-active", appState.cheatOpen);
    btn.setAttribute("aria-expanded", appState.cheatOpen ? "true" : "false");
  }
  if (!appState.cheatOpen) { drawer.innerHTML = ""; return; }
  if (cachedCheatGridHtml === null) {
    const sheetItems = t("cheatSheet.items");
    const list = Array.isArray(sheetItems) ? sheetItems : CHEAT_SHEET;
    cachedCheatGridHtml = list.map((c) => `<div class="cheat-item"><span class="cheat-tag">${escapeHtml(c.tag)}</span><div>${formatRich(c.text)}</div></div>`).join("");
  }
  drawer.innerHTML = `<div class="cheat-inner"><div class="cheat-head"><h2>${escapeHtml(t("cheatSheet.heading"))}</h2><button class="btn btn-light" id="closeCheatBtn" type="button">${escapeHtml(t("cheatSheet.closeDrawer"))}</button></div><div class="cheat-grid">${cachedCheatGridHtml}</div></div>`;
  document.getElementById("closeCheatBtn")?.addEventListener("click", () => { appState.cheatOpen = false; renderCheatDrawer(); });
}

export function renderPracticeHeaderControls({ isPracticeActive, onBadgeUpdate, onHome, onStopTimer, onPromptSubmit, openModal }) {
  const container = document.getElementById("examHeaderControls");
  if (!container) return;
  if (!isPracticeActive() || appState.view === "home") {
    container.classList.add("hidden"); container.innerHTML = ""; onBadgeUpdate(); return;
  }
  container.classList.remove("hidden");
  if (appState.view === "learning" || appState.view === "report") {
    container.innerHTML = `<button class="btn-header" id="exitToHomeBtn" type="button">${escapeHtml(t("navigation.dashboardBtn"))}</button>`;
  } else if (appState.view === "exam") {
    const sec = appState.exam.remainingSec;
    const warnCls = sec <= 300 ? "warning-red" : (sec <= 900 ? "warning-amber" : "");
    container.innerHTML = `<div class="timer-pill ${warnCls}" id="examTimerPill" aria-live="polite">${escapeHtml(t("practice.timePrefix", { time: formatSeconds(sec) }))}</div><button class="btn-header-solid" id="headerSubmitExamBtn" type="button">${escapeHtml(t("navigation.submitExamBtn"))}</button><button class="btn-header" id="exitExamBtn" type="button">${escapeHtml(t("navigation.exitBtn"))}</button>`;
  }
  document.getElementById("exitToHomeBtn")?.addEventListener("click", onHome);
  document.getElementById("exitExamBtn")?.addEventListener("click", () => {
    openModal(t("modals.pauseExamTitle"), t("modals.pauseExamBody"), [
      { label: t("modals.keepTesting"), cls: "btn-light" },
      { label: t("modals.pauseAndDashboard"), cls: "btn-outline", onClick: () => { saveActiveExamSnapshot(); onStopTimer(); onHome(); } },
      { label: t("modals.discardAttempt"), cls: "btn-danger", onClick: () => { clearActiveExamSnapshot(); onStopTimer(); onHome(); } }
    ]);
  });
  document.getElementById("headerSubmitExamBtn")?.addEventListener("click", onPromptSubmit);
  onBadgeUpdate();
}

export function renderPracticeHome() {
  const main = document.getElementById("practiceMain");
  if (!main) return;

  const savedExam = loadActiveExamSnapshot();
  let resumeBannerHtml = "";
  if (savedExam?.setKey && getLoadedSet(savedExam.setKey).length > 0) {
    const answeredLen = Object.keys(savedExam.answers || {}).filter((k) => (savedExam.answers[k] || []).length > 0).length;
    const leftSec = Math.max(0, Math.ceil((savedExam.endTime - Date.now()) / 1000));
    const timerStatusText = leftSec > 0 ? t("practice.timerRemaining", { time: formatSeconds(leftSec) }) : t("practice.timerExpired");
    resumeBannerHtml = `
      <div class="resume-banner" role="region" aria-label="In-progress exam session">
        <div class="resume-banner-info">
          <strong>${escapeHtml(t("practice.resumeSavedTitle", { title: getSetTitle(savedExam.setKey) }))}</strong>
          <p>${escapeHtml(t("practice.resumeSavedMeta", { answered: answeredLen, timer: timerStatusText }))}</p>
        </div>
        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
          <button type="button" class="btn btn-outline" id="discardSavedExamBtn">${escapeHtml(t("practice.discard"))}</button>
          <button type="button" class="btn btn-primary" id="resumeSavedExamBtn">${escapeHtml(leftSec > 0 ? t("practice.resumeExam") : t("practice.gradeExam"))}</button>
        </div>
      </div>`;
  }

  const missedList = getMissedQuestions();
  const domainDrillsHtml = Object.values(DOMAINS).map((d) => {
    const count = getDomainCount(d.id);
    return `
      <button type="button" class="drill-chip" data-home-drill-domain="${d.id}" ${count === 0 ? "disabled" : ""}>
        <span class="drill-chip-title">${escapeHtml(t("practice.domainTitle", { id: d.id, name: d.name }))}</span>
        <span class="drill-chip-meta">${escapeHtml(t("practice.domainMeta", { count, weight: d.weight }))}</span>
      </button>`;
  }).join("");

  const domainCardsHtml = Object.values(DOMAINS).map((d) => {
    const key = "d" + d.id;
    const flipped = appState.flippedCards[key] ? " flipped" : "";
    return `
      <div class="flip-card practice-flip-card${flipped}" data-practice-flip="${key}" tabindex="0" role="button" aria-label="Domain ${d.id}: ${escapeHtml(d.name)}">
        <div class="flip-inner">
          <div class="flip-face flip-front">
            <div><div class="flip-weight">${d.weight}%</div><div class="flip-title">${escapeHtml(t("practice.domainTitle", { id: d.id, name: d.name }))}</div></div>
            <div class="flip-hint">${escapeHtml(t("practice.targetExamHint", { count: d.targetCount }))}</div>
          </div>
          <div class="flip-face flip-back">
            <div><strong style="color: var(--green-700);">${escapeHtml(t("practice.memoryHookDomain", { id: d.id }))}</strong><p style="margin-top: 0.35rem;">${formatRich(d.hook)}</p></div>
            <div class="flip-hint">${escapeHtml(t("practice.flipBackHint"))}</div>
          </div>
        </div>
      </div>`;
  }).join("");

  const scenarioCardsHtml = Object.values(SCENARIOS).map((s) => {
    const key = "s" + s.id;
    const flipped = appState.flippedCards[key] ? " flipped" : "";
    return `
      <div class="flip-card practice-flip-card${flipped}" data-practice-flip="${key}" tabindex="0" role="button" aria-label="Scenario: ${escapeHtml(s.title)}">
        <div class="flip-inner">
          <div class="flip-face flip-front">
            <div><span class="pill pill-green">${escapeHtml(s.domains)}</span><div class="flip-title" style="margin-top: 0.45rem;">${escapeHtml(s.title)}</div><p style="font-size: 0.84rem; color: var(--text-muted); margin-top: 0.35rem;">${formatRich(s.context)}</p></div>
            <div class="flip-hint">${escapeHtml(t("practice.flipRevealHint"))}</div>
          </div>
          <div class="flip-face flip-back">
            <div><strong style="color: var(--green-700);">${escapeHtml(t("practice.toolsLabel"))}</strong><div style="margin: 0.2rem 0 0.45rem;">${formatRich(s.tools)}</div><strong style="color: var(--green-700);">${escapeHtml(t("practice.memoryHookLabel"))}</strong><p style="margin-top: 0.2rem;">${formatRich(s.hook)}</p></div>
            <div class="flip-hint">${escapeHtml(t("practice.flipBackHint"))}</div>
          </div>
        </div>
      </div>`;
  }).join("");

  const setsHtml = SET_META.map((meta) => {
    const count = getLoadedSet(meta.key).length || 60;
    const prog = getSetProgress(meta.key);
    const learnedCount = Object.keys(prog.learningChecked || {}).length;
    const pct = prog.bestRawPct !== null ? Math.max(prog.bestRawPct, Math.round((learnedCount / count) * 100)) : Math.round((learnedCount / count) * 100);
    const bestText = prog.bestScaledScore !== null
      ? t("practice.bestExamValue", { score: prog.bestScaledScore, status: t(prog.lastPassed ? "common.pass" : "common.practice") })
      : t("practice.bestExamNone");
    return `
      <article class="set-card ready">
        <div class="set-head">
          <div><h3>${escapeHtml(meta.title)}</h3><div class="set-meta-row">${escapeHtml(meta.range)} · ${escapeHtml(meta.scenarios)}</div></div>
          <span class="pill pill-solid">${escapeHtml(t("common.ready", { count }))}</span>
        </div>
        <div>
          <div class="set-meta-row" style="justify-content: space-between; margin-bottom: 0.35rem;"><span><strong>${escapeHtml(bestText)}</strong></span><span>${escapeHtml(t("practice.learnedProgress", { done: learnedCount, total: count }))}</span></div>
          <div class="progress-track"><div class="progress-fill" style="width: ${pct}%;"></div></div>
        </div>
        <div class="set-meta-row"><span class="pill pill-green">D1:16 · D2:11 · D3:12 · D4:12 · D5:9</span></div>
        <div class="set-actions">
          <button class="btn btn-light" type="button" data-launch="learning" data-set="${meta.key}">${escapeHtml(t("practice.startLearning"))}</button>
          <button class="btn btn-primary" type="button" data-launch="exam" data-set="${meta.key}">${escapeHtml(t("practice.startExam"))}</button>
        </div>
      </article>`;
  }).join("");

  main.innerHTML = `
    ${resumeBannerHtml}
    <section class="hero">
      <div class="hero-top">
        <div><h1>${escapeHtml(t("practice.heroTitle"))}</h1><p>${escapeHtml(t("practice.heroSub"))}</p></div>
        <button class="btn btn-header-solid" id="heroCheatBtn" type="button">${escapeHtml(t("practice.openCheatSheet"))}</button>
      </div>
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-val">${escapeHtml(t("practice.statQuestionsVal"))}</div><div class="stat-lbl">${escapeHtml(t("practice.statQuestionsLbl"))}</div></div>
        <div class="stat-card"><div class="stat-val">${escapeHtml(t("practice.statScenariosVal"))}</div><div class="stat-lbl">${escapeHtml(t("practice.statScenariosLbl"))}</div></div>
        <div class="stat-card"><div class="stat-val">${escapeHtml(t("practice.statTimeVal"))}</div><div class="stat-lbl">${escapeHtml(t("practice.statTimeLbl"))}</div></div>
        <div class="stat-card"><div class="stat-val">${escapeHtml(t("practice.statPassVal"))}</div><div class="stat-lbl">${escapeHtml(t("practice.statPassLbl"))}</div></div>
        <div class="stat-card"><div class="stat-val">${escapeHtml(t("practice.statValidVal"))}</div><div class="stat-lbl">${escapeHtml(t("practice.statValidLbl"))}</div></div>
      </div>
    </section>
    <section class="card" style="margin-bottom: 1.5rem;">
      <h2 class="section-title">${escapeHtml(t("practice.drillsTitle"))}</h2>
      <p class="section-sub">${escapeHtml(t("practice.drillsSub"))}</p>
      <div class="drill-grid">
        <button type="button" class="drill-chip ${missedList.length > 0 ? "is-missed" : ""}" id="missedDrillBtn" ${missedList.length === 0 ? "disabled" : ""}>
          <span class="drill-chip-title inline-flex items-center gap-1.5">${UI_ICON.retry} ${escapeHtml(t("practice.retryMissedTitle"))}</span>
          <span class="drill-chip-meta">${escapeHtml(missedList.length > 0 ? t("practice.retryMissedQueued", { count: missedList.length }) : t("practice.retryMissedEmpty"))}</span>
        </button>
        ${domainDrillsHtml}
      </div>
    </section>
    <section class="card" style="margin-bottom: 1.5rem;">
      <h2 class="section-title">${escapeHtml(t("practice.modesTitle"))}</h2>
      <p class="section-sub">${escapeHtml(t("practice.modesSub"))}</p>
      <div class="modes-grid">
        <div class="mode-box learning"><h3>${escapeHtml(t("practice.learningModeTitle"))} <span class="pill pill-green">${escapeHtml(t("practice.learningModePill"))}</span></h3><ul class="clean-list"><li>${t("practice.learningBullet1")}</li><li>${t("practice.learningBullet2")}</li><li>${t("practice.learningBullet3")}</li></ul></div>
        <div class="mode-box exam"><h3>${escapeHtml(t("practice.examModeTitle"))} <span class="pill pill-solid">${escapeHtml(t("practice.examModePill"))}</span></h3><ul class="clean-list"><li>${t("practice.examBullet1")}</li><li>${t("practice.examBullet2")}</li><li>${t("practice.examBullet3")}</li></ul></div>
      </div>
      <div class="guide-tip"><strong>${escapeHtml(t("practice.shortcutsLabel"))}</strong> ${t("practice.shortcutsDesc")}</div>
    </section>
    <section class="card" style="margin-bottom: 1.5rem;">
      <div class="warmup-bar"><div><h2 class="section-title">${escapeHtml(t("practice.warmupTitle"))}</h2><p class="section-sub" style="margin-bottom: 0;">${escapeHtml(t("practice.warmupSub"))}</p></div><button class="btn btn-outline" id="resetFlipsBtn" type="button">${escapeHtml(t("practice.resetAllCards"))}</button></div>
      <h3 style="font-size: 0.98rem; color: var(--green-700); margin-bottom: 0.65rem;">${escapeHtml(t("practice.domainWeightsHeading"))}</h3>
      <div class="flip-grid-5">${domainCardsHtml}</div>
      <h3 style="font-size: 0.98rem; color: var(--green-700); margin: 1rem 0 0.65rem;">${escapeHtml(t("practice.scenariosHeading"))}</h3>
      <div class="flip-grid-6">${scenarioCardsHtml}</div>
    </section>
    <section class="card">
      <div class="warmup-bar"><div><h2 class="section-title">${escapeHtml(t("practice.setsTitle"))}</h2><p class="section-sub" style="margin-bottom: 0;">${escapeHtml(t("practice.setsSub"))}</p></div><button class="btn btn-outline" id="clearProgressBtn" type="button">${escapeHtml(t("practice.resetSavedProgress"))}</button></div>
      <div class="sets-grid">${setsHtml}</div>
    </section>`;
}
