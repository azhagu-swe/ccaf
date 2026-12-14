/* Practice Engine Coordinator: Header Controls, Drills, Exam Lifecycle, Events */
import { escapeHtml, formatSeconds, arraysEqual, openModal } from "./utils.js";
import { DOMAINS, EXAM_DURATION_SEC } from "./data-meta.js";
import { t } from "./i18n.js";
import {
  appState, loadSet, loadAllSets, prefetchAllSets, getSetTitle, getActiveQuestions,
  getQuestionsByDomain, getQuestionSetKey, saveProgress, getSetProgress,
  updateSetProgress, getMissedQuestions, saveActiveExamSnapshot,
  loadActiveExamSnapshot, clearActiveExamSnapshot
} from "./practice-store.js";
import { renderPracticeHome, renderCheatDrawer, resetCheatGridCache, renderPracticeHeaderControls as renderHeaderControlsDom } from "./practice-home.js";
import { renderLearning, patchLearningSelection, renderExam, patchExamSelection } from "./practice-views.js";
import { renderReport, exportStudyReport, buildExamReportData } from "./practice-report.js";

let suiteCtx = { isPracticeActive: () => false, onBadgeUpdate: () => {} };

export { prefetchAllSets, renderCheatDrawer, resetCheatGridCache };

export function renderPracticeHeaderControls() {
  renderHeaderControlsDom({
    isPracticeActive: suiteCtx.isPracticeActive,
    onBadgeUpdate: suiteCtx.onBadgeUpdate,
    onHome: () => { appState.view = "home"; renderPracticeAll(); },
    onStopTimer: stopExamTimer,
    onPromptSubmit: promptSubmitExam,
    openModal
  });
}

function stopExamTimer() {
  if (appState.exam.timerId) { clearInterval(appState.exam.timerId); appState.exam.timerId = null; }
}

function startExamTimerLoop() {
  stopExamTimer();
  appState.exam.timerId = setInterval(() => {
    if (appState.view !== "exam") return stopExamTimer();
    const left = Math.max(0, Math.ceil((appState.exam.endTime - Date.now()) / 1000));
    appState.exam.remainingSec = left;
    const pill = document.getElementById("examTimerPill");
    if (pill) {
      pill.textContent = t("practice.timePrefix", { time: formatSeconds(left) });
      pill.className = "timer-pill" + (left <= 300 ? " warning-red" : (left <= 900 ? " warning-amber" : ""));
    }
    if (left <= 0) submitExam(true);
  }, 500);
}

function startExamSession(setKey) {
  stopExamTimer();
  const now = Date.now();
  appState.customQuestions = null; appState.customLabel = ""; appState.activeSetKey = setKey;
  appState.currentIdx = 0; appState.cheatOpen = false; appState.view = "exam";
  appState.exam = { answers: {}, flagged: {}, startTime: now, endTime: now + EXAM_DURATION_SEC * 1000, remainingSec: EXAM_DURATION_SEC, timerId: null };
  saveActiveExamSnapshot(); startExamTimerLoop(); renderPracticeAll();
}

function resumeSavedExam(snapshot) {
  stopExamTimer();
  const left = Math.max(0, Math.ceil((snapshot.endTime - Date.now()) / 1000));
  appState.customQuestions = null; appState.customLabel = ""; appState.activeSetKey = snapshot.setKey;
  appState.currentIdx = Number(snapshot.currentIdx) || 0; appState.cheatOpen = false; appState.view = "exam";
  appState.exam = { answers: snapshot.answers || {}, flagged: snapshot.flagged || {}, startTime: snapshot.startTime || Date.now(), endTime: snapshot.endTime || Date.now(), remainingSec: left, timerId: null };
  if (left <= 0) return submitExam(true);
  startExamTimerLoop(); renderPracticeAll();
}

function promptSubmitExam() {
  const questions = getActiveQuestions();
  let answered = 0, flagged = 0;
  questions.forEach((item) => {
    if ((appState.exam.answers[item.id] || []).length === item.selectCount) answered++;
    if (appState.exam.flagged[item.id]) flagged++;
  });
  openModal(t("modals.submitExamTitle"), t("modals.submitExamBody", { answered, total: questions.length, left: questions.length - answered, flagged }), [
    { label: t("modals.keepReviewing"), cls: "btn-light" },
    { label: t("modals.submitExamConfirm"), cls: "btn-primary", onClick: () => submitExam(false) }
  ]);
}

function submitExam(autoSubmitted) {
  stopExamTimer(); clearActiveExamSnapshot();
  const { missedMap, report } = buildExamReportData(getActiveQuestions(), appState.exam.answers, appState.exam.startTime, EXAM_DURATION_SEC, autoSubmitted, appState.activeSetKey);
  updateSetProgress(appState.activeSetKey, (prog) => {
    prog.examAttempts = (prog.examAttempts || 0) + 1; prog.examMissedIds = missedMap;
    if (prog.bestScaledScore === null || report.scaledScore > prog.bestScaledScore) {
      prog.bestScaledScore = report.scaledScore; prog.bestRawPct = report.rawPct; prog.lastPassed = report.passed;
    }
    return prog;
  });
  appState.lastReport = report;
  appState.view = "report"; renderPracticeAll(); window.scrollTo({ top: 0, behavior: "smooth" });
}

export function launchCustomDrill(title, questions) {
  if (!questions?.length) return;
  appState.activeSetKey = "__custom__"; appState.customQuestions = questions; appState.customLabel = title;
  appState.currentIdx = 0; appState.view = "learning"; appState.learning = { answers: {}, checked: {}, hintOpen: {} };
  renderPracticeAll(); window.scrollTo({ top: 0, behavior: "smooth" });
}

export function launchDomainDrill(domainId) {
  loadAllSets().then(() => {
    const dom = DOMAINS[domainId];
    launchCustomDrill(t("practice.domainDrillTitle", { id: domainId, weight: dom.weight }), getQuestionsByDomain(domainId).slice());
  });
}

function launchSet(setKey, mode) {
  loadSet(setKey).then((questions) => {
    if (!questions.length) return;
    appState.customQuestions = null; appState.customLabel = ""; appState.activeSetKey = setKey; appState.currentIdx = 0;
    if (mode === "learning") {
      const prog = getSetProgress(setKey);
      appState.view = "learning";
      appState.learning = { answers: Object.assign({}, prog.learningAnswers || {}), checked: Object.assign({}, prog.learningChecked || {}), hintOpen: {} };
      renderPracticeAll();
    } else {
      startExamSession(setKey);
    }
  });
}

function togglePick(cur, idx, selectCount) {
  const next = (cur || []).slice();
  if (selectCount === 1) return [idx];
  const pos = next.indexOf(idx);
  if (pos !== -1) next.splice(pos, 1);
  else if (next.length < selectCount) next.push(idx);
  else { next.shift(); next.push(idx); }
  return next;
}

export function selectLearningOption(q, idx) {
  if (appState.learning.checked[q.id]) return;
  appState.learning.answers[q.id] = togglePick(appState.learning.answers[q.id], idx, q.selectCount);
  patchLearningSelection(q);
}

export function checkLearningAnswer(q) {
  const picks = (appState.learning.answers[q.id] || []).slice();
  if (picks.length !== q.selectCount) return;
  appState.learning.checked[q.id] = true;
  const ok = arraysEqual(picks, q.correct);
  if (appState.activeSetKey !== "__custom__") {
    updateSetProgress(appState.activeSetKey, (prog) => {
      prog.learningAnswers = prog.learningAnswers || {}; prog.learningChecked = prog.learningChecked || {}; prog.learningCorrect = prog.learningCorrect || {};
      prog.learningAnswers[q.id] = picks; prog.learningChecked[q.id] = true;
      if (ok) { prog.learningCorrect[q.id] = true; if (prog.examMissedIds) delete prog.examMissedIds[q.id]; }
      else delete prog.learningCorrect[q.id];
      return prog;
    });
  } else if (ok) {
    const ownerSetKey = getQuestionSetKey(q.id);
    if (ownerSetKey) updateSetProgress(ownerSetKey, (prog) => {
      if (prog.learningChecked?.[q.id]) { prog.learningCorrect = prog.learningCorrect || {}; prog.learningCorrect[q.id] = true; }
      if (prog.examMissedIds) delete prog.examMissedIds[q.id];
      return prog;
    });
  }
  renderLearning(() => { appState.view = "home"; renderPracticeAll(); });
}

export function selectExamOption(q, idx) {
  appState.exam.answers[q.id] = togglePick(appState.exam.answers[q.id], idx, q.selectCount);
  saveActiveExamSnapshot();
  patchExamSelection(q);
}

export function toggleExamFlag() {
  const q = getActiveQuestions()[appState.currentIdx];
  if (!q) return;
  const isFlagged = !appState.exam.flagged[q.id];
  appState.exam.flagged[q.id] = isFlagged; saveActiveExamSnapshot();
  const flagBtn = document.getElementById("flagQuestionBtn");
  if (flagBtn) { flagBtn.classList.toggle("active", isFlagged); flagBtn.textContent = isFlagged ? t("practice.flaggedForReview") : t("practice.flagForReview"); }
  document.getElementById("practiceMain")?.querySelector(`[data-grid-idx="${appState.currentIdx}"]`)?.classList.toggle("flagged", isFlagged);
}

export function renderPracticeAll() {
  renderPracticeHeaderControls(); renderCheatDrawer();
  const goHome = () => { appState.view = "home"; renderPracticeAll(); };
  if (appState.view === "home") {
    loadAllSets().then(() => { if (appState.view === "home") renderPracticeHome(); });
  } else if (appState.view === "learning") renderLearning(goHome);
  else if (appState.view === "exam") renderExam();
  else if (appState.view === "report") renderReport(() => suiteCtx.isPracticeActive() && appState.view === "report", goHome);
}

export function initPracticeModule(ctx) {
  suiteCtx = ctx;
  const main = document.getElementById("practiceMain");
  if (!main) return;
  main.addEventListener("change", (e) => {
    const jump = e.target.closest("#learningJumpSelect");
    if (jump) { appState.currentIdx = Number(jump.value); renderLearning(() => { appState.view = "home"; renderPracticeAll(); }); }
  });
  main.addEventListener("keydown", (e) => {
    const flipCard = e.target.closest("[data-practice-flip]");
    if (flipCard && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      const key = flipCard.getAttribute("data-practice-flip");
      appState.flippedCards[key] = !appState.flippedCards[key];
      flipCard.classList.toggle("flipped", !!appState.flippedCards[key]);
    }
  });
  main.addEventListener("click", (e) => {
    const target = e.target;
    const flipCard = target.closest("[data-practice-flip]");
    if (flipCard) { const k = flipCard.getAttribute("data-practice-flip"); appState.flippedCards[k] = !appState.flippedCards[k]; flipCard.classList.toggle("flipped", !!appState.flippedCards[k]); return; }
    const launchBtn = target.closest("[data-launch]");
    if (launchBtn) return launchSet(launchBtn.getAttribute("data-set"), launchBtn.getAttribute("data-launch"));
    const drillDomBtn = target.closest("[data-home-drill-domain]");
    if (drillDomBtn) return launchDomainDrill(Number(drillDomBtn.getAttribute("data-home-drill-domain")));
    if (target.closest("#resumeSavedExamBtn")) { const s = loadActiveExamSnapshot(); if (s) resumeSavedExam(s); return; }
    if (target.closest("#discardSavedExamBtn")) { clearActiveExamSnapshot(); renderPracticeHome(); return; }
    if (target.closest("#missedDrillBtn")) { const m = getMissedQuestions(); launchCustomDrill(t("practice.missedDrillTitle", { count: m.length }), m); return; }
    if (target.closest("#heroCheatBtn")) { appState.cheatOpen = true; renderCheatDrawer(); window.scrollTo({ top: 0, behavior: "auto" }); return; }
    if (target.closest("#resetFlipsBtn")) { appState.flippedCards = {}; renderPracticeHome(); return; }
    if (target.closest("#clearProgressBtn")) return openModal(t("modals.resetAllTitle"), t("modals.resetAllBody"), [{ label: t("common.cancel"), cls: "btn-light" }, { label: t("modals.resetAllConfirm"), cls: "btn-danger", onClick: () => { saveProgress({}); renderPracticeHome(); } }]);
    const learnOptBtn = target.closest("[data-opt-idx]");
    if (learnOptBtn) { const q = getActiveQuestions()[appState.currentIdx]; if (q) selectLearningOption(q, Number(learnOptBtn.getAttribute("data-opt-idx"))); return; }
    if (target.closest("#toggleHintBtn")) { const q = getActiveQuestions()[appState.currentIdx]; if (q) { appState.learning.hintOpen[q.id] = !appState.learning.hintOpen[q.id]; renderPracticeAll(); } return; }
    if (target.closest("#learnCheckBtn")) { const q = getActiveQuestions()[appState.currentIdx]; if (q) checkLearningAnswer(q); return; }
    if (target.closest("#learnRetryBtn")) { const q = getActiveQuestions()[appState.currentIdx]; if (q) { delete appState.learning.checked[q.id]; delete appState.learning.answers[q.id]; renderPracticeAll(); } return; }
    if (target.closest("#learnResetSetBtn")) return openModal(t("modals.resetSetTitle"), t("modals.resetSetBody"), [{ label: t("common.cancel"), cls: "btn-light" }, { label: t("modals.resetSetConfirm"), cls: "btn-danger", onClick: () => { appState.learning = { answers: {}, checked: {}, hintOpen: {} }; appState.currentIdx = 0; updateSetProgress(appState.activeSetKey, (p) => Object.assign(p, { learningAnswers: {}, learningChecked: {}, learningCorrect: {} })); renderPracticeAll(); } }]);
    if (target.closest("#learnPrevBtn")) { if (appState.currentIdx > 0) { appState.currentIdx--; renderPracticeAll(); } return; }
    if (target.closest("#learnNextBtn")) { const qs = getActiveQuestions(); if (appState.currentIdx < qs.length - 1) { appState.currentIdx++; renderPracticeAll(); } else openModal(t("modals.learnDoneTitle"), t("modals.learnDoneBody", { checked: Object.keys(appState.learning.checked).length, total: qs.length }), [{ label: t("practice.backToDashboard"), cls: "btn-outline", onClick: () => { appState.view = "home"; renderPracticeAll(); } }, { label: t("modals.startSetExam", { title: getSetTitle(appState.activeSetKey === "__custom__" ? "set1" : appState.activeSetKey) }), cls: "btn-primary", onClick: () => startExamSession(appState.activeSetKey === "__custom__" ? "set1" : appState.activeSetKey) }]); return; }
    const examOptBtn = target.closest("[data-exam-opt]");
    if (examOptBtn) { const q = getActiveQuestions()[appState.currentIdx]; if (q) selectExamOption(q, Number(examOptBtn.getAttribute("data-exam-opt"))); return; }
    if (target.closest("#flagQuestionBtn")) return toggleExamFlag();
    if (target.closest("#examPrevBtn")) { if (appState.currentIdx > 0) { appState.currentIdx--; saveActiveExamSnapshot(); renderExam(); } return; }
    if (target.closest("#examNextBtn")) { if (appState.currentIdx < getActiveQuestions().length - 1) { appState.currentIdx++; saveActiveExamSnapshot(); renderExam(); } return; }
    const gridBtn = target.closest("[data-grid-idx]");
    if (gridBtn) { appState.currentIdx = Number(gridBtn.getAttribute("data-grid-idx")); saveActiveExamSnapshot(); renderExam(); return; }
    if (target.closest("#examSubmitBottomBtn") || target.closest("#examSubmitSideBtn")) return promptSubmitExam();
    const rep = appState.lastReport;
    if (!rep) return;
    if (target.closest("#filterAllBtn")) { rep.filterMode = "all"; renderPracticeAll(); }
    else if (target.closest("#filterWrongBtn")) { rep.filterMode = "wrong"; renderPracticeAll(); }
    else if (target.closest("#drillWrongBtn")) launchCustomDrill(t("practice.missedFromExamTitle", { count: rep.details.filter((d) => !d.isCorrect).length }), rep.details.filter((d) => !d.isCorrect).map((d) => d.question));
    else if (target.closest("#exportReportBtn")) exportStudyReport();
    else if (target.closest("#retakeExamBtn")) startExamSession(rep.setKey);
    else if (target.closest("#reportHomeBtn")) { appState.view = "home"; renderPracticeAll(); }
  });
}
