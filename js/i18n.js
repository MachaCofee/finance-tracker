(() => {
'use strict';
const FP = window.FP;
const { S, persist } = FP;

/* ---------- language: ms | en | zh | ta ---------- */
const LANGS = [
  { id: 'ms', label: 'Bahasa Melayu', locale: 'ms-MY', html: 'ms' },
  { id: 'en', label: 'English',       locale: 'en-GB', html: 'en' },
  { id: 'zh', label: '中文',           locale: 'zh-CN', html: 'zh-CN' },
  { id: 'ta', label: 'தமிழ்',          locale: 'ta-IN', html: 'ta' }
];
const langInfo = () => LANGS.find(l => l.id === S.settings.lang) || LANGS[0];

function t(key, vars) {
  const L = FP.locales;
  let s = (L[langInfo().id] || {})[key];
  if (s === undefined) s = L.ms[key];
  if (s === undefined) return key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return s;
}

const monthCache = {};
function monthName(m, style) {
  const loc = langInfo().locale, k = loc + style + m;
  if (!monthCache[k]) monthCache[k] = new Intl.DateTimeFormat(loc, { month: style }).format(new Date(2000, m - 1, 1));
  return monthCache[k];
}
const mShort = m => monthName(m, 'short');
const mFull = m => monthName(m, 'long');
const ymLabel = ym => { const [y, m] = ym.split('-').map(Number); return { full: mFull(m), short: mShort(m), y }; };
const ymShort = ym => { const l = ymLabel(ym); return l.short + ' ' + l.y; };
const catName = c => (c.k ? t(c.k) : c.name);

/* Fill every element marked data-i18n / data-i18n-ph / data-i18n-aria. */
function applyStatic() {
  document.documentElement.lang = langInfo().html;
  document.title = t('app.title');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.getAttribute('data-i18n-ph')); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
}
function setLang(id) {
  S.settings.lang = id;
  persist(); applyStatic(); FP.renderAll();
}

Object.assign(FP, { LANGS, applyStatic, catName, langInfo, mFull, mShort, setLang, t, ymLabel, ymShort });
})();
