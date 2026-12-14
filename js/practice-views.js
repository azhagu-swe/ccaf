/* Practice Engine Learning & Exam View Renderers */
import { escapeHtml, formatRich, arraysEqual } from "./utils.js";
import { DOMAINS, SCENARIOS, LETTERS } from "./data-meta.js";
import { t } from "./i18n.js";
import { appState, getActiveQuestions, getLoadedSet } from "./practice-store.js";

export function patchLearningSelection(q) {
  const main = document.getElementById("practiceMain");
  if (!main) return;
  const picks = appState.learning.answers[q.id] || [];
  main.querySelectorAll("[data-opt-idx]").forEach((btn) => {
    btn.classList.toggle("selected", picks.includes(Number(btn.getAttribute("data-opt-idx"))));
  });
  const checkBtn = document.getElementById("learnCheckBtn");
  if (checkBtn) {
    checkBtn.disabled = picks.length !== q.selectCount;
    checkBtn.textContent = t("practice.checkAnswer", { picked: picks.length, total: q.selectCount });
  }
}

export function renderLearning(onEmpty) {
  const main = document.getElementById("practiceMain");
  const questions = getActiveQuestions();
  if (!questions.length) return onEmpty();
  const q = questions[appState.currentIdx];
  const scenario = q.scenarioId ? SCENARIOS[q.scenarioId] : null;
  const domain = DOMAINS[q.domain];
  const userPicks = appState.learning.answers[q.id] || [];
  const isChecked = !!appState.learning.checked[q.id];
  const isCorrect = isChecked && arraysEqual(userPicks, q.correct);
  const hintOpen = !!appState.learning.hintOpen[q.id];
  const checkedCount = Object.keys(appState.learning.checked).length;

  const jumpOptions = questions.map((item, idx) => {
    const doneMark = appState.learning.checked[item.id]
      ? (arraysEqual(appState.learning.answers[item.id] || [], item.correct) ? " ✓" : " ✗") : "";
    const scPart = item.scenarioId ? item.scenarioId + " · " : "";
    const diffPart = item.difficulty ? " · " + item.difficulty : "";
    return `<option value="${idx}" ${idx === appState.currentIdx ? "selected" : ""}>Q${idx + 1} · ${scPart}D${item.domain}${diffPart}${doneMark}</option>`;
  }).join("");

  const optionsHtml = q.options.map((optText, idx) => {
    const picked = userPicks.includes(idx);
    const right = q.correct.includes(idx);
    const cls = isChecked ? (right ? " correct-pick" : (picked ? " wrong-pick" : "")) : (picked ? " selected" : "");
    return `<button type="button" class="option-btn${cls}" data-opt-idx="${idx}" ${isChecked ? "disabled" : ""}><span class="opt-letter">${LETTERS[idx]}</span><span>${formatRich(optText)}</span></button>`;
  }).join("");

  let feedbackHtml = "";
  if (isChecked) {
    if (isCorrect) {
      feedbackHtml = `<div class="learning-feedback ok" role="status"><strong>${escapeHtml(t("practice.correctBang"))}</strong> ${formatRich(q.memoryTakeaway || q.explanation || "")}</div>`;
    } else {
      const correctLines = q.correct.map((ci) => `<strong>${escapeHtml(t("practice.optionLabel", { letter: LETTERS[ci] }))}</strong> — ${formatRich(q.options[ci])}`).join("<br>");
      feedbackHtml = `<div class="learning-feedback bad" role="status"><strong>${escapeHtml(t("practice.correctAnswerLabel"))}</strong><br>${correctLines}</div>`;
    }
  }

  const scenarioHtml = scenario
    ? `<div class="scenario-pinned"><div class="scenario-pinned-head"><h3>${escapeHtml(t("practice.pinnedScenario", { title: scenario.title }))}</h3><span class="pill pill-green">${escapeHtml(scenario.domains)}</span></div><p>${formatRich(scenario.context)}</p><div class="scenario-meta"><strong>${escapeHtml(t("practice.keyTools"))}</strong> ${formatRich(scenario.tools)}</div></div>` : "";
  const diffCls = q.difficulty === "Hard" ? "pill-red" : (q.difficulty === "Medium" ? "pill-amber" : "pill-green");
  const diffPillHtml = q.difficulty ? `<span class="pill ${diffCls}">${escapeHtml(q.difficulty)}</span>` : "";
  const hintControlsHtml = q.hint
    ? `<div style="margin-bottom: 0.9rem;"><button type="button" class="btn btn-light" id="toggleHintBtn" style="padding: 0.42rem 0.85rem; font-size: 0.85rem;">${escapeHtml(hintOpen ? t("practice.hideMemoryHint") : t("practice.memoryHint"))}</button></div>${hintOpen ? `<div class="hint-box"><strong>${escapeHtml(t("practice.memoryHintPrefix"))}</strong> ${formatRich(q.hint)}</div>` : ""}` : "";

  main.innerHTML = `
    ${scenarioHtml}
    <section class="q-card">
      <div class="q-topbar">
        <div class="q-tags">
          <span class="pill pill-solid">${escapeHtml(t("practice.questionOf", { current: appState.currentIdx + 1, total: questions.length }))}</span>
          <span class="pill pill-green">${escapeHtml(domain.short)}${q.task ? " (Task " + escapeHtml(q.task) + ")" : ""}</span>
          ${diffPillHtml}
          <span class="pill ${q.selectCount > 1 ? "pill-amber" : "pill-green"}">${escapeHtml(q.selectCount > 1 ? t("practice.selectMultiple", { count: q.selectCount }) : t("practice.singleChoice"))}</span>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem;">
          <span style="font-size: 0.84rem; color: var(--text-muted);">${escapeHtml(t("practice.checkedCount", { done: checkedCount, total: questions.length }))}</span>
          <select id="learningJumpSelect" aria-label="Jump to question" style="padding: 0.35rem 0.55rem; border-radius: 6px; border: 1px solid var(--border-strong); background: var(--bg-surface); font-size: 0.84rem;">${jumpOptions}</select>
          ${appState.activeSetKey !== "__custom__" ? `<button type="button" class="btn btn-outline" id="learnResetSetBtn" style="padding: 0.32rem 0.65rem; font-size: 0.82rem;">${escapeHtml(t("practice.resetSet"))}</button>` : ""}
        </div>
      </div>
      <div class="q-stem">${formatRich(q.question)}</div>
      ${hintControlsHtml}
      <div class="options-list">${optionsHtml}</div>
      ${feedbackHtml}
      <div class="q-footer">
        <div style="display: flex; gap: 0.55rem;">
          <button type="button" class="btn btn-outline" id="learnPrevBtn" ${appState.currentIdx === 0 ? "disabled" : ""}>${escapeHtml(t("common.previous"))}</button>
          ${isChecked
            ? `<button type="button" class="btn btn-light" id="learnRetryBtn">${escapeHtml(t("practice.tryAgain"))}</button>`
            : `<button type="button" class="btn btn-primary" id="learnCheckBtn" ${userPicks.length !== q.selectCount ? "disabled" : ""}>${escapeHtml(t("practice.checkAnswer", { picked: userPicks.length, total: q.selectCount }))}</button>`}
        </div>
        <button type="button" class="btn btn-primary" id="learnNextBtn">${escapeHtml(appState.currentIdx === questions.length - 1 ? t("practice.finishLearning") : t("common.nextQuestion"))}</button>
      </div>
      <div class="shortcuts-strip">
        <span>${escapeHtml(t("practice.shortcutsShort"))}</span>
        <span><span class="kbd">1</span>–<span class="kbd">4</span> / <span class="kbd">A</span>–<span class="kbd">D</span> ${escapeHtml(t("practice.shortcutSelect"))}</span>
        <span><span class="kbd">Enter</span> ${escapeHtml(t("practice.shortcutCheck"))}</span>
        <span><span class="kbd">H</span> ${escapeHtml(t("practice.shortcutHint"))}</span>
        <span><span class="kbd">←</span> <span class="kbd">→</span> ${escapeHtml(t("practice.shortcutPrevNext"))}</span>
      </div>
    </section>`;
}

export function updateExamStatsDom(questions) {
  let answered = 0, flagged = 0;
  questions.forEach((item) => {
    if ((appState.exam.answers[item.id] || []).length === item.selectCount) answered++;
    if (appState.exam.flagged[item.id]) flagged++;
  });
  const statsEl = document.getElementById("examNavStats");
  if (statsEl) statsEl.innerHTML = t("practice.navigatorStats", { answered, flagged, left: questions.length - answered });
}

export function patchExamSelection(q) {
  const main = document.getElementById("practiceMain");
  if (!main) return;
  const questions = getLoadedSet(appState.activeSetKey);
  const picks = appState.exam.answers[q.id] || [];
  main.querySelectorAll("[data-exam-opt]").forEach((btn) => {
    btn.classList.toggle("selected", picks.includes(Number(btn.getAttribute("data-exam-opt"))));
  });
  const pill = document.getElementById("examSelectInstruction");
  if (pill && q.selectCount > 1) pill.textContent = t("practice.selectMultipleProgress", { count: q.selectCount, picked: picks.length });
  main.querySelector(`[data-grid-idx="${appState.currentIdx}"]`)?.classList.toggle("answered", picks.length === q.selectCount);
  updateExamStatsDom(questions);
}

export function renderExam() {
  const main = document.getElementById("practiceMain");
  const questions = getLoadedSet(appState.activeSetKey);
  const q = questions[appState.currentIdx];
  const scenario = q.scenarioId ? SCENARIOS[q.scenarioId] : null;
  const userPicks = appState.exam.answers[q.id] || [];
  const isFlagged = !!appState.exam.flagged[q.id];
  let answeredCount = 0, flaggedCount = 0;
  questions.forEach((item) => {
    if ((appState.exam.answers[item.id] || []).length === item.selectCount) answeredCount++;
    if (appState.exam.flagged[item.id]) flaggedCount++;
  });

  const optionsHtml = q.options.map((optText, idx) => (
    `<button type="button" class="option-btn${userPicks.includes(idx) ? " selected" : ""}" data-exam-opt="${idx}"><span class="opt-letter">${LETTERS[idx]}</span><span>${formatRich(optText)}</span></button>`
  )).join("");

  const gridHtml = questions.map((item, idx) => {
    const hasAns = (appState.exam.answers[item.id] || []).length === item.selectCount;
    const flag = !!appState.exam.flagged[item.id];
    const cur = idx === appState.currentIdx;
    return `<button type="button" class="grid-btn${hasAns ? " answered" : ""}${flag ? " flagged" : ""}${cur ? " current" : ""}" data-grid-idx="${idx}" aria-label="Question ${idx + 1}">${idx + 1}</button>`;
  }).join("");

  const selectInstruction = q.selectCount > 1 ? t("practice.selectMultipleProgress", { count: q.selectCount, picked: userPicks.length }) : t("practice.chooseOneAnswer");
  const examScenarioHtml = scenario
    ? `<div class="scenario-pinned"><div class="scenario-pinned-head"><h3>${escapeHtml(t("practice.scenarioHeading", { title: scenario.title }))}</h3></div><p>${formatRich(scenario.context)}</p><div class="scenario-meta"><strong>${escapeHtml(t("practice.toolsAndSystems"))}</strong> ${formatRich(scenario.tools)}</div></div>` : "";

  main.innerHTML = `
    <div class="exam-layout">
      <div>
        ${examScenarioHtml}
        <section class="q-card">
          <div class="q-topbar">
            <div class="q-tags"><span class="pill pill-solid">${escapeHtml(t("practice.questionOf", { current: appState.currentIdx + 1, total: questions.length }))}</span><span id="examSelectInstruction" class="pill ${q.selectCount > 1 ? "pill-amber" : "pill-green"}">${escapeHtml(selectInstruction)}</span></div>
            <button type="button" class="btn btn-amber ${isFlagged ? "active" : ""}" id="flagQuestionBtn" style="padding: 0.42rem 0.8rem; font-size: 0.84rem;">${escapeHtml(isFlagged ? t("practice.flaggedForReview") : t("practice.flagForReview"))}</button>
          </div>
          <div class="q-stem">${formatRich(q.question)}</div>
          <div class="options-list">${optionsHtml}</div>
          <div class="q-footer">
            <div style="display: flex; gap: 0.55rem;">
              <button type="button" class="btn btn-outline" id="examPrevBtn" ${appState.currentIdx === 0 ? "disabled" : ""}>${escapeHtml(t("common.previous"))}</button>
              <button type="button" class="btn btn-primary" id="examNextBtn" ${appState.currentIdx === questions.length - 1 ? "disabled" : ""}>${escapeHtml(t("common.nextQuestion"))}</button>
            </div>
            <button type="button" class="btn btn-primary" id="examSubmitBottomBtn">${escapeHtml(t("practice.submitFullExam"))}</button>
          </div>
          <div class="shortcuts-strip">
            <span>${escapeHtml(t("practice.shortcutsShort"))}</span>
            <span><span class="kbd">1</span>–<span class="kbd">4</span> / <span class="kbd">A</span>–<span class="kbd">D</span> ${escapeHtml(t("practice.shortcutSelect"))}</span>
            <span><span class="kbd">F</span> ${escapeHtml(t("practice.shortcutFlag"))}</span>
            <span><span class="kbd">←</span> <span class="kbd">→</span> ${escapeHtml(t("practice.shortcutPrevNext"))}</span>
            <span>${escapeHtml(t("common.autoSaved"))}</span>
          </div>
        </section>
      </div>
      <aside class="nav-panel" aria-label="60-Question Grid Navigator">
        <h3 style="font-size: 0.98rem; color: var(--green-700);">${escapeHtml(t("practice.navigatorTitle"))}</h3>
        <div id="examNavStats" style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.25rem;">${t("practice.navigatorStats", { answered: answeredCount, flagged: flaggedCount, left: questions.length - answeredCount })}</div>
        <div class="nav-legend">
          <span><span class="legend-dot" style="background: var(--bg-surface-muted);"></span>${escapeHtml(t("practice.legendUnanswered"))}</span>
          <span><span class="legend-dot" style="background: var(--success-bg); border-color: var(--success-border);"></span>${escapeHtml(t("practice.legendAnswered"))}</span>
          <span><span class="legend-dot" style="background: var(--warn-bg); border-color: var(--warn-border);"></span>${escapeHtml(t("practice.legendFlagged"))}</span>
        </div>
        <div class="grid-60">${gridHtml}</div>
        <button type="button" class="btn btn-primary" id="examSubmitSideBtn" style="width: 100%;">${escapeHtml(t("practice.submitFullExam"))}</button>
      </aside>
    </div>`;
}
