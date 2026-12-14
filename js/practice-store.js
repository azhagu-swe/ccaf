/* Practice Engine Store: On-demand JSONL Loader, In-Memory Map Cache, Progress & Exam Snapshots */
import { EXAM_DURATION_SEC, SET_META } from "./data-meta.js";

const STORAGE_KEY = "ccar_f_v11_practice_progress_v1";
const ACTIVE_EXAM_KEY = "ccar_f_v11_active_exam_v1";

const setCache = new Map();
const setPromises = new Map();
let allSetsPromise = null;
let allQuestionsCache = [];
const questionSetById = new Map();
const questionsByDomain = new Map();
const domainCountMap = new Map();

export const appState = {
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

export function getSetTitle(setKey) {
  return SET_META.find((m) => m.key === setKey)?.title || "Practice Set";
}

function parseJsonl(text) {
  const lines = text.trim().split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line) out.push(JSON.parse(line));
  }
  return out;
}

export function loadSet(n) {
  const key = typeof n === "string" && n.startsWith("set") ? n : "set" + n;
  const num = Number(key.replace("set", ""));
  if (setCache.has(key)) return Promise.resolve(setCache.get(key));
  if (setPromises.has(key)) return setPromises.get(key);

  const p = fetch(`./data/set${num}.jsonl`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    })
    .then((text) => {
      const list = parseJsonl(text);
      setCache.set(key, list);
      list.forEach((q) => questionSetById.set(q.id, key));
      return list;
    })
    .catch(() => []);

  setPromises.set(key, p);
  return p;
}

function rebuildDomainIndex() {
  allQuestionsCache = [];
  questionSetById.clear();
  questionsByDomain.clear();
  domainCountMap.clear();
  SET_META.forEach((m) => {
    const list = setCache.get(m.key) || [];
    list.forEach((q) => {
      allQuestionsCache.push(q);
      questionSetById.set(q.id, m.key);
      let domList = questionsByDomain.get(q.domain);
      if (!domList) {
        domList = [];
        questionsByDomain.set(q.domain, domList);
      }
      domList.push(q);
      domainCountMap.set(q.domain, (domainCountMap.get(q.domain) || 0) + 1);
    });
  });
}

export function loadAllSets() {
  if (setCache.size === 6) {
    if (allQuestionsCache.length === 0) rebuildDomainIndex();
    return Promise.resolve(allQuestionsCache);
  }
  if (allSetsPromise) return allSetsPromise;
  allSetsPromise = Promise.all([1, 2, 3, 4, 5, 6].map((n) => loadSet(n))).then(() => {
    rebuildDomainIndex();
    return allQuestionsCache;
  });
  return allSetsPromise;
}

export function prefetchAllSets() {
  return loadAllSets();
}

export function getLoadedSet(setKey) {
  return setCache.get(setKey) || [];
}

export function getActiveQuestions() {
  if (appState.activeSetKey === "__custom__" && Array.isArray(appState.customQuestions)) {
    return appState.customQuestions;
  }
  return setCache.get(appState.activeSetKey) || [];
}

export function getQuestionsByDomain(domainId) {
  return questionsByDomain.get(domainId) || [];
}

export function getDomainCount(domainId) {
  return domainCountMap.get(domainId) || 0;
}

export function getQuestionSetKey(qid) {
  return questionSetById.get(qid);
}

let progressCache = null;

export function loadProgress() {
  if (progressCache !== null) return progressCache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    progressCache = raw ? JSON.parse(raw) : {};
  } catch {
    progressCache = {};
  }
  return progressCache;
}

export function saveProgress(data) {
  progressCache = data || {};
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progressCache));
  } catch { /* Safe no-op */ }
}

export function getSetProgress(setKey) {
  return loadProgress()[setKey] || {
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

export function updateSetProgress(setKey, updater) {
  const all = loadProgress();
  all[setKey] = updater(getSetProgress(setKey));
  saveProgress(all);
}

export function getMissedQuestions() {
  const allProg = loadProgress();
  const missedIds = new Set();
  Object.keys(allProg).forEach((k) => {
    const p = allProg[k] || {};
    const checked = p.learningChecked || {};
    const correct = p.learningCorrect || {};
    Object.keys(checked).forEach((qid) => { if (!correct[qid]) missedIds.add(Number(qid)); });
    const examMissed = p.examMissedIds || {};
    Object.keys(examMissed).forEach((qid) => { if (examMissed[qid]) missedIds.add(Number(qid)); });
  });
  if (missedIds.size === 0) return [];
  return allQuestionsCache.filter((q) => missedIds.has(q.id));
}

export function saveActiveExamSnapshot() {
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
  } catch { /* Ignore */ }
}

export function loadActiveExamSnapshot() {
  try {
    const raw = localStorage.getItem(ACTIVE_EXAM_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearActiveExamSnapshot() {
  try {
    localStorage.removeItem(ACTIVE_EXAM_KEY);
  } catch { /* Ignore */ }
}
