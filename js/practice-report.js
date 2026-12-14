/* Practice Engine Score Report Renderer & HTML Export */
import { escapeHtml, formatRich, formatSeconds } from "./utils.js";
import { DOMAINS, SCENARIOS, LETTERS } from "./data-meta.js";
import { t } from "./i18n.js";
import { appState } from "./practice-store.js";

function buildReportHtmlCards(items) {
  if (items.length === 0) return `<div class="card"><p>${escapeHtml(t("practice.zeroWrongFilter"))}</p></div>`;
  return items.map((item) => {
    const q = item.question;
    const sc = q.scenarioId ? SCENARIOS[q.scenarioId] : null;
    const dom = DOMAINS[q.domain];
    const yourText = item.picked.length > 0
      ? item.picked.map((i) => `${escapeHtml(t("practice.optionLabel", { letter: LETTERS[i] }))} — ${formatRich(q.options[i])}`).join("<br>")
      : `<em>${escapeHtml(t("practice.notAnswered"))}</em>`;
    const rightText = q.correct.map((i) => `${escapeHtml(t("practice.optionLabel", { letter: LETTERS[i] }))} — ${formatRich(q.options[i])}`).join("<br>");
    const hasTraps = q.traps && Object.keys(q.traps).length > 0;
    const trapBullets = hasTraps ? q.options.map((_, i) => {
      if (q.correct.includes(i)) return "";
      const reason = q.traps[i] || t("practice.fallbackTrap");
      return `<li><strong>${escapeHtml(t("practice.optionLabel", { letter: LETTERS[i] }))}:</strong> ${formatRich(reason)}</li>`;
    }).join("") : "";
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
        ${sc ? `<p style="font-size: 0.84rem; color: var(--text-muted); margin-bottom: 0.45rem;"><strong>${escapeHtml(t("practice.scenarioHeading", { title: sc.title }))}</strong> ${formatRich(sc.context)}</p>` : ""}
        <div style="font-weight: 600; margin-bottom: 0.55rem;">${formatRich(q.question)}</div>
        <div class="answer-compare">
          <div class="ans-box ${item.isCorrect ? "yours-ok" : "yours-bad"}"><strong>${escapeHtml(t("practice.yourAnswer"))}</strong><br>${yourText}</div>
          <div class="ans-box correct-ans"><strong>${escapeHtml(t("practice.correctAnswerLabel"))}</strong><br>${rightText}</div>
        </div>
        <div class="explain-box">
          <p><strong>${escapeHtml(t("practice.whyItWorks"))}</strong> ${formatRich(q.explanation)}</p>
          ${hasTraps ? `<p style="margin-top: 0.65rem;"><strong>${escapeHtml(t("practice.whyTraps"))}</strong></p><ul class="trap-list">${trapBullets}</ul>` : ""}
        </div>
        ${q.memoryTakeaway ? `<div class="memory-sticky">${t("practice.memoryRuleLine", { text: formatRich(q.memoryTakeaway) })}</div>` : ""}
      </article>`;
  }).join("");
}

export function exportStudyReport() {
  const rep = appState.lastReport;
  if (!rep) return;
  const filtered = rep.filterMode === "wrong" ? rep.details.filter((d) => !d.isCorrect) : rep.details;
  const cardsHtml = buildReportHtmlCards(filtered);
  const domainBarsHtml = Object.values(rep.domainStats).map((st) => {
    const dom = DOMAINS[st.id];
    const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
    return `<div style="margin-bottom: 8px;"><strong>Domain ${st.id}: ${escapeHtml(dom.name)} (${dom.weight}%)</strong> — ${st.correct}/${st.total} (${pct}%)</div>`;
  }).join("");

  const docHtml = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>CCAR-F Study Report</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #F4F8F5; color: #1A2B1E; max-width: 980px; margin: 0 auto; padding: 24px; line-height: 1.55; }
  code { background: #E4EFE6; padding: 2px 5px; border-radius: 4px; font-family: monospace; }
  .banner { background: ${rep.passed ? "#1B5E20" : "#C62828"}; color: #FFFFFF; padding: 20px; border-radius: 12px; margin-bottom: 20px; }
  .box, .review-card { background: #FFFFFF; border: 1px solid #D7E5DA; border-radius: 10px; padding: 16px; margin-bottom: 14px; }
  .is-wrong { border-left: 5px solid #C62828; } .is-right { border-left: 5px solid #2E7D32; }
  .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 700; margin-right: 6px; background: #E8F5E9; color: #1B5E20; }
  .pill-red { background: #FFEBEE; color: #C62828; }
  .answer-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 10px 0; }
  .ans-box { padding: 10px; border-radius: 6px; font-size: 14px; }
  .yours-ok { background: #E8F5E9; border: 1px solid #C8E6C9; } .yours-bad { background: #FFEBEE; border: 1px solid #FFCDD2; }
  .correct-ans { background: #F1F8E9; border: 1px solid #AED581; }
  .explain-box { background: #FAFCFA; border: 1px solid #D7E5DA; padding: 10px 14px; border-radius: 6px; margin-bottom: 10px; }
  .memory-sticky { background: #E8F5E9; border-left: 4px solid #2E7D32; padding: 8px 12px; font-weight: 600; color: #1B5E20; }
</style></head>
<body>
  <div class="banner">
    <h1 style="margin:0 0 6px;">CCAR-F v1.1 Exam Study Report (${rep.passed ? "PASS" : "NEEDS REVIEW"})</h1>
    <div>Estimated Scaled Score: <strong>${rep.scaledScore} / 1,000</strong> (Pass: 720+) · Raw: <strong>${rep.rawCorrect}/${rep.total} (${rep.rawPct}%)</strong> · Filter: ${rep.filterMode === "wrong" ? "Wrong Answers Only" : "All " + rep.total + " Questions"}</div>
  </div>
  <div class="box"><h2 style="margin-top:0; color:#1B5E20;">Domain Performance</h2>${domainBarsHtml}</div>
  ${cardsHtml}
</body></html>`;

  const blob = new Blob([docHtml], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "CCAR_F_Study_Report_" + rep.setKey + ".html";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function buildExamReportData(questions, answers, startTime, durationSec, autoSubmitted, setKey) {
  const durationUsedSec = Math.min(durationSec, Math.max(1, Math.round((Date.now() - startTime) / 1000)));
  const domainStats = { 1: { id: 1, correct: 0, total: 0 }, 2: { id: 2, correct: 0, total: 0 }, 3: { id: 3, correct: 0, total: 0 }, 4: { id: 4, correct: 0, total: 0 }, 5: { id: 5, correct: 0, total: 0 } };
  let rawCorrect = 0;
  const missedMap = {};
  const details = questions.map((q, index) => {
    const picked = (answers[q.id] || []).slice().sort((a, b) => a - b);
    const ok = picked.length === q.correct.length && picked.every((v, i) => v === q.correct.slice().sort((a, b) => a - b)[i]);
    domainStats[q.domain].total++;
    if (ok) { rawCorrect++; domainStats[q.domain].correct++; } else { missedMap[q.id] = true; }
    return { index: index + 1, question: q, picked, isCorrect: ok };
  });
  const total = questions.length || 60;
  const rawPct = Math.round((rawCorrect / total) * 100);
  const scaledScore = Math.round(100 + (rawCorrect / total) * 900);
  return {
    missedMap,
    report: { setKey, autoSubmitted: !!autoSubmitted, durationUsedSec, total, rawCorrect, rawPct, scaledScore, passed: scaledScore >= 720, domainStats, details, filterMode: "all" }
  };
}

let reportRenderToken = 0;

export function renderReport(isReportActive, onEmpty) {
  const rep = appState.lastReport;
  if (!rep) return onEmpty();
  const main = document.getElementById("practiceMain");
  const wrongCount = rep.details.filter((d) => !d.isCorrect).length;
  const filtered = rep.filterMode === "wrong" ? rep.details.filter((d) => !d.isCorrect) : rep.details;

  let weakest = null, worstGap = -1;
  const barsHtml = Object.values(rep.domainStats).map((st) => {
    const dom = DOMAINS[st.id];
    const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
    const weightedGap = (100 - pct) * dom.weight;
    if (weightedGap > worstGap) { worstGap = weightedGap; weakest = { dom, pct, st }; }
    const barCls = pct >= 72 ? "is-pass" : (pct >= 55 ? "is-mid" : "is-fail");
    return `
      <div class="domain-bar-row">
        <div class="domain-bar-top"><span>${escapeHtml(t("practice.domainBarLabel", { id: dom.id, name: dom.name, weight: dom.weight }))}</span><span>${st.correct} / ${st.total} (${pct}%)</span></div>
        <div class="progress-track"><div class="progress-fill ${barCls}" style="width: ${pct}%;"></div></div>
      </div>`;
  }).join("");

  const studyNextMsg = weakest && weakest.pct < 100
    ? t("practice.studyNextFocus", { id: weakest.dom.id, name: escapeHtml(weakest.dom.name), pct: weakest.pct, weight: weakest.dom.weight })
    : t("practice.studyNextPerfect");
  const firstBatch = filtered.slice(0, 12);
  const remaining = filtered.slice(12);
  const token = ++reportRenderToken;

  main.innerHTML = `
    <section class="report-banner ${rep.passed ? "pass" : "fail"}">
      <div>
        <span class="pill report-banner-pill">${escapeHtml(rep.autoSubmitted ? t("practice.reportTimeExpired") : t("practice.reportCompleted"))} · ${escapeHtml(t("practice.reportTimeUsed", { time: formatSeconds(rep.durationUsedSec) }))}</span>
        <h1 style="font-size: 1.5rem; margin-bottom: 0.25rem;">${escapeHtml(rep.passed ? t("practice.reportPassed") : t("practice.reportNotPassed"))}</h1>
        <p style="opacity: 0.94;">${t("practice.reportRawScore", { correct: rep.rawCorrect, total: rep.total, pct: rep.rawPct })}</p>
      </div>
      <div style="text-align: right;"><div style="font-size: 0.84rem; opacity: 0.9;">${escapeHtml(t("practice.reportScaledLabel"))}</div><div class="score-big">${rep.scaledScore}</div></div>
    </section>
    <section class="card">
      <h2 class="section-title">${escapeHtml(t("practice.domainBreakdownTitle"))}</h2>
      <p class="section-sub" style="margin-bottom: 0.6rem;">${escapeHtml(t("practice.domainBreakdownSub"))}</p>
      <div class="domain-bars">${barsHtml}</div>
      <div class="study-next-box">${studyNextMsg}</div>
    </section>
    <div class="filter-bar">
      <div class="filter-group">
        <button type="button" class="btn ${rep.filterMode === "all" ? "btn-primary" : "btn-outline"}" id="filterAllBtn">${escapeHtml(t("practice.showAllCount", { total: rep.total }))}</button>
        <button type="button" class="btn ${rep.filterMode === "wrong" ? "btn-primary" : "btn-outline"}" id="filterWrongBtn">${escapeHtml(t("practice.showWrongOnly", { wrong: wrongCount }))}</button>
        ${wrongCount > 0 ? `<button type="button" class="btn btn-light" id="drillWrongBtn">${escapeHtml(t("practice.drillWrongBtn"))}</button>` : ""}
        <button type="button" class="btn btn-light" id="exportReportBtn">${escapeHtml(t("practice.exportReportBtn"))}</button>
      </div>
      <div class="filter-group">
        <button type="button" class="btn btn-outline" id="retakeExamBtn">${escapeHtml(t("practice.retakeExamBtn"))}</button>
        <button type="button" class="btn btn-outline" id="reportHomeBtn">${escapeHtml(t("practice.backToDashboard"))}</button>
      </div>
    </div>
    <section id="reportReviewList" aria-label="Question-by-Question Review Sheet">${buildReportHtmlCards(firstBatch)}</section>`;

  if (remaining.length > 0) {
    let offset = 0;
    const appendChunk = () => {
      if (token !== reportRenderToken || !isReportActive()) return;
      const container = document.getElementById("reportReviewList");
      if (!container) return;
      const slice = remaining.slice(offset, offset + 16);
      if (slice.length > 0) { container.insertAdjacentHTML("beforeend", buildReportHtmlCards(slice)); offset += slice.length; }
      if (offset < remaining.length) requestAnimationFrame(appendChunk);
    };
    requestAnimationFrame(appendChunk);
  }
}
