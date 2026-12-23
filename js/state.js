(() => {
'use strict';
const FP = window.FP;
const { KEY, PALETTE, curYM, shiftYM, ymOf } = FP;

/* ---------- state ---------- */
const DEFAULT_KEYS = { makan: 'cat.makan', bil: 'cat.bil', gerak: 'cat.gerak', simpan: 'cat.simpan', lain: 'cat.lain' };
const defaultSettings = () => ({ alert80: true, theme: 'light', lang: 'ms' });

function defaults() {
  return {
    income: 3000,
    incomes: {},
    cats: [
      { id: 'makan',  k: 'cat.makan',  name: 'Makanan',      budget: 800,  icon: 'restaurant',     p: 0 },
      { id: 'bil',    k: 'cat.bil',    name: 'Bil & Sewa',   budget: 1000, icon: 'home',           p: 2 },
      { id: 'gerak',  k: 'cat.gerak',  name: 'Pengangkutan', budget: 300,  icon: 'directions_car', p: 1 },
      { id: 'simpan', k: 'cat.simpan', name: 'Simpanan',     budget: 500,  icon: 'savings',        p: 5, kind: 'save' },
      { id: 'lain',   k: 'cat.lain',   name: 'Lain-lain',    budget: 200,  icon: 'more_horiz',     p: 3 }
    ],
    exp: [],
    tabung: [],
    settings: defaultSettings()
  };
}
const valid = d => d && Array.isArray(d.cats) && Array.isArray(d.exp) && typeof d.income === 'number';

/* Fill in anything an older save (or an imported file) may be missing. */
function normalize(d) {
  const s = Object.assign(defaults(), d);
  s.settings = Object.assign(defaultSettings(), d.settings || {});
  s.incomes = s.incomes || {};
  s.tabung = s.tabung || [];
  s.cats.forEach(c => { if (!c.k && DEFAULT_KEYS[c.id]) c.k = DEFAULT_KEYS[c.id]; });
  return s;
}
function load() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY));
    if (valid(r)) return normalize(r);
  } catch (e) { /* ignore */ }
  return defaults();
}
const S = load();
/* Returns true when the data reached localStorage. */
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } };

const ui = {
  view: curYM, page: 'planner', filter: 'all', statTab: 'exp', selCat: null, pickYear: +curYM.slice(0, 4),
  editingIncome: false, addingCat: false, addingTabung: false, depositFor: null, editingCat: null, editIcon: null, fwd: undefined, statSeries: 'both', ovRange: 6, statCat: null
};

/* ---------- selectors ---------- */
const spendCats = () => S.cats.filter(c => c.kind !== 'save');
const saveCat = () => S.cats.find(c => c.kind === 'save');
const catOf = id => S.cats.find(c => c.id === id) || { id, k: 'cat.lain', name: 'Lain-lain', icon: 'sell', p: 3 };
const pal = c => PALETTE[(c.p || 0) % PALETTE.length];
const isSave = e => !!e.tabung || catOf(e.cat).kind === 'save';

function incomeFor(ym) {
  const keys = Object.keys(S.incomes).filter(k => k <= ym).sort();
  return keys.length ? S.incomes[keys[keys.length - 1]] : S.income;
}
/* Set the income of one month. With forward=false the following month keeps the value it had before. */
function setIncome(ym, v, forward) {
  const next = shiftYM(ym, 1), nextBefore = incomeFor(next);
  S.incomes[ym] = v;
  if (!forward && S.incomes[next] === undefined) S.incomes[next] = nextBefore;
}
function totals(ym) {
  const t = { spent: 0, saved: 0, byCat: {} };
  for (const e of S.exp) {
    if (ymOf(e.date) !== ym) continue;
    if (isSave(e)) t.saved += e.amt; else t.spent += e.amt;
    t.byCat[e.cat] = (t.byCat[e.cat] || 0) + e.amt;
  }
  return t;
}
/* Budget left in a month after spending and savings. */
function balanceFor(ym) { const t = totals(ym); return incomeFor(ym) - t.spent - t.saved; }
function yearTotals(y) {
  const r = { spent: 0, saved: 0, months: new Set() };
  for (const e of S.exp) {
    if (e.date.slice(0, 4) !== String(y)) continue;
    r.months.add(ymOf(e.date));
    if (isSave(e)) r.saved += e.amt; else r.spent += e.amt;
  }
  return r;
}
const monthsWithData = () => new Set(S.exp.map(e => ymOf(e.date)));
const tabungTotal = t => (t.base || 0) + S.exp.filter(e => e.tabung === t.id).reduce((a, e) => a + e.amt, 0);
/* Replace the contents of S in place so every file keeps the same object. */
function replaceState(next) {
  Object.keys(S).forEach(k => delete S[k]);
  Object.assign(S, next);
}

Object.assign(FP, { S, balanceFor, catOf, defaults, incomeFor, isSave, load, monthsWithData, normalize, pal, persist, replaceState, saveCat, setIncome, spendCats, tabungTotal, totals, ui, valid, yearTotals });
})();
