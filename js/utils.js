(() => {
'use strict';
const FP = window.FP = { locales: {} };

/* ---------- constants & helpers ---------- */
const KEY = 'finance-planner-v1';
const PALETTE = [
  { tc: 'text-emerald-400', bg: 'bg-emerald-400' },
  { tc: 'text-sky-400',     bg: 'bg-sky-400' },
  { tc: 'text-amber-400',   bg: 'bg-amber-400' },
  { tc: 'text-violet-400',  bg: 'bg-violet-400' },
  { tc: 'text-rose-400',    bg: 'bg-rose-400' },
  { tc: 'text-teal-300',    bg: 'bg-teal-300' }
];
const TABUNG_ICONS = ['shield', 'flight', 'account_balance', 'savings', 'home', 'directions_car'];
const PAGES = [
  { id: 'overview',   key: 'nav.overview', icon: 'dashboard', desktopOnly: true },
  { id: 'planner',    key: 'nav.planner',  icon: 'calendar_today' },
  { id: 'belanjawan', key: 'nav.budget',   icon: 'account_balance_wallet' },
  { id: 'statistik',  key: 'nav.stats',    icon: 'bar_chart' },
  { id: 'tetapan',    key: 'nav.settings', icon: 'tune' }
];
const MIN_YEAR = 1990;

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fm = n => n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rm = n => 'RM ' + fm(n);
const pad = n => String(n).padStart(2, '0');
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const num = v => { const n = parseFloat(String(v).replace(/,/g, '.').replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : NaN; };
const ymOf = d => d.slice(0, 7);
const daysIn = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const shiftYM = (ym, n) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };

const now = new Date();
const todayStr = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
const curYM = ymOf(todayStr);

Object.assign(FP, { $, KEY, MIN_YEAR, PAGES, PALETTE, TABUNG_ICONS, curYM, daysIn, esc, fm, now, num, pad, rm, shiftYM, todayStr, uid, ymOf });
})();
