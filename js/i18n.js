/* Bilingual i18n Engine (English & Tamil) */
const LANG_KEY = "ccarf_lang_preference";
let currentLang = "en";
const langListeners = [];

function getLocalePack(code) {
  const locales = window.CCARF_LOCALES || {};
  return locales[code] || locales.en || {};
}

function resolveLocalePath(obj, key) {
  if (!obj || !key) return undefined;
  const parts = key.split(".");
  let cur = obj;
  for (let i = 0; i < parts.length; i++) {
    if (cur && Object.prototype.hasOwnProperty.call(cur, parts[i])) {
      cur = cur[parts[i]];
    } else {
      return undefined;
    }
  }
  return cur;
}

export function t(key, vars) {
  const activePack = getLocalePack(currentLang);
  const enPack = getLocalePack("en");
  let val = resolveLocalePath(activePack, key);
  if (val === undefined) val = resolveLocalePath(enPack, key);
  if (val === undefined) return key;
  if (typeof val !== "string" || !vars) return val;
  return val.replace(/\{(\w+)\}/g, (_, k) => (
    Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : `{${k}}`
  ));
}

export function onLanguageChange(fn) {
  langListeners.push(fn);
}

function getSavedLanguage() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === "en" || saved === "ta" ? saved : null;
  } catch {
    return null;
  }
}

function detectInitialLanguage() {
  const saved = getSavedLanguage();
  if (saved) return saved;
  const nav = (navigator.language || navigator.userLanguage || "").toLowerCase();
  return nav.indexOf("ta") === 0 ? "ta" : "en";
}

function applyI18nToDom() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const val = t(key);
    if (typeof val === "string") el.textContent = val;
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.getAttribute("data-i18n-html");
    const val = t(key);
    if (typeof val === "string") el.innerHTML = val;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
  });
}

export function applyLanguage(lang, skipListeners) {
  currentLang = lang === "ta" ? "ta" : "en";
  document.documentElement.setAttribute("lang", currentLang);
  applyI18nToDom();

  document.querySelectorAll("[data-lang-choice]").forEach((btn) => {
    const isMatch = btn.getAttribute("data-lang-choice") === currentLang;
    btn.classList.toggle("is-active", isMatch);
    btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
  });

  if (!skipListeners) {
    langListeners.forEach((fn) => fn(currentLang));
  }
}

export function initLanguage() {
  currentLang = detectInitialLanguage();
  applyLanguage(currentLang, true);

  document.addEventListener("click", (e) => {
    const langBtn = e.target.closest("[data-lang-choice]");
    if (!langBtn) return;
    const next = langBtn.getAttribute("data-lang-choice");
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch { /* Safe no-op */ }
    applyLanguage(next, false);
  });
}
