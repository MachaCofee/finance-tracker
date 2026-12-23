(() => {
'use strict';
const FP = window.FP;
const { $, KEY, PALETTE, S, TABUNG_ICONS, balanceFor, catName, catOf, curYM, defaults, fm, normalize, now, num, pad, replaceState, rm, saveCat, spendCats, t, toast, todayStr, totals, ui, uid, valid, ymOf, ymShort } = FP;

const round2 = n => Math.round(n * 100) / 100;

/* ---------- actions ---------- */
/* Record an expense. It is refused (nothing is deducted) when the month's balance cannot cover it. */
function addExpense() {
  const err = $('formErr');
  const fail = msg => { err.textContent = msg; toast(msg, { type: 'error' }); };
  let entry = null;
  try {
    const a = num($('amountInput').value);
    if (!(a > 0)) { fail(t('err.amount')); $('amountInput').focus(); return; }
    if (!ui.selCat) { fail(t('err.nocat')); return; }
    const raw = $('dateInput').value;
    const date = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : todayStr, ym = ymOf(date), amt = round2(a);
    const bal = balanceFor(ym);
    if (amt > bal + 1e-9) { fail(t('err.insufficient', { month: ymShort(ym), bal: rm(bal), amt: rm(amt) })); return; }

    const c = catOf(ui.selCat), before = totals(ym).byCat[c.id] || 0;
    entry = { id: uid(), amt, cat: c.id, note: $('noteInput').value.trim(), date };
    S.exp.push(entry);
    ui.view = ym; ui.pickYear = +ym.slice(0, 4);
    err.textContent = '';
    $('amountInput').value = ''; $('noteInput').value = '';
    const saved = FP.commit();
    $('amountInput').focus();

    let msg = t('toast.okDeduct', { amt: rm(amt), bal: rm(balanceFor(ym)) }), type = 'success';
    if (S.settings.alert80 && c.budget > 0) {
      const after = before + amt;
      if (after > c.budget && before <= c.budget) { msg += ' ' + t('toast.alertOver', { cat: catName(c) }); type = 'warn'; }
      else if (after >= c.budget * 0.8 && before < c.budget * 0.8) { msg += ' ' + t('toast.alertPct', { cat: catName(c), p: Math.round(after / c.budget * 100) }); type = 'warn'; }
    }
    if (!saved) { msg = t('toast.saveFail'); type = 'warn'; }
    toast(msg, { type });
  } catch (e) {
    if (entry) { const i = S.exp.indexOf(entry); if (i >= 0) S.exp.splice(i, 1); }
    try { FP.renderAll(); } catch (e2) { /* ignore */ }
    toast(t('toast.error'), { type: 'error' });
  }
}
function deleteTx(id) {
  const i = S.exp.findIndex(e => e.id === id); if (i < 0) return;
  const [rem] = S.exp.splice(i, 1);
  FP.commit();
  toast(t('toast.txDeleted'), { label: t('toast.undo'), fn: () => { S.exp.splice(Math.min(i, S.exp.length), 0, rem); FP.commit(); } });
}
function addDeposit(id) {
  const a = num($('depAmt').value); if (!(a > 0)) { toast(t('err.amount'), { type: 'error' }); $('depAmt').focus(); return; }
  const tb = S.tabung.find(x => x.id === id), sc = saveCat(); if (!tb || !sc) return;
  const amt = round2(a), bal = balanceFor(curYM);
  if (amt > bal + 1e-9) { toast(t('err.insufficient', { month: ymShort(curYM), bal: rm(bal), amt: rm(amt) }), { type: 'error' }); return; }
  S.exp.push({ id: uid(), amt, cat: sc.id, tabung: id, note: '', date: todayStr });
  ui.depositFor = null; ui.view = curYM; ui.pickYear = +curYM.slice(0, 4);
  const saved = FP.commit();
  toast(saved ? t('toast.depositOk', { amt: rm(amt), name: tb.name, bal: rm(balanceFor(curYM)) }) : t('toast.saveFail'), { type: saved ? 'success' : 'warn' });
}
function addTabung() {
  const name = $('tbName').value.trim(), target = num($('tbTarget').value), base = num($('tbBase').value);
  if (!name) { $('tbErr').textContent = t('stat.errName'); return; }
  if (!(target > 0)) { $('tbErr').textContent = t('stat.errTarget'); return; }
  const n = S.tabung.length;
  S.tabung.push({ id: uid(), name, target, base: base > 0 ? base : 0, note: $('tbNote').value.trim(), icon: TABUNG_ICONS[n % TABUNG_ICONS.length], p: [0, 1, 3, 2, 4, 5][n % 6] });
  ui.addingTabung = false; FP.commit(); toast(t('toast.tabungAdded'));
}
function addCat() {
  const name = $('newCatName').value.trim(); if (!name) { $('newCatName').focus(); return; }
  S.cats.push({ id: uid(), name, budget: 0, icon: 'sell', p: (S.cats.length + 1) % PALETTE.length });
  ui.addingCat = false; FP.commit(); toast(t('toast.catAdded'));
}
/* Rename a category and/or change its icon. */
function saveCatEdit() {
  const c = S.cats.find(x => x.id === ui.editingCat); if (!c) return;
  const name = $('editCatName').value.trim();
  if (!name) { $('editCatErr').textContent = t('bud.errName'); $('editCatName').focus(); return; }
  if (name !== catName(c)) { c.name = name; delete c.k; }
  if (ui.editIcon) c.icon = ui.editIcon;
  ui.editingCat = null; ui.editIcon = null;
  FP.commit(); toast(t('toast.catUpdated'));
}
/* Same delete rule for every category: its transactions move to another category of the same kind. */
function delCat(id) {
  const c = S.cats.find(x => x.id === id); if (!c) return;
  const same = S.cats.filter(x => (x.kind === 'save') === (c.kind === 'save') && x.id !== id);
  if (!same.length) { toast(t('bud.lastOfKind', { kind: t(c.kind === 'save' ? 'bud.save' : 'bud.exp').toLowerCase() }), { type: 'warn' }); return; }
  const fallback = same.find(x => x.id === 'lain') || same[0];
  if (!confirm(t('confirm.delCat', { name: catName(fallback) }))) return;
  S.exp.forEach(e => { if (e.cat === id) e.cat = fallback.id; });
  S.cats = S.cats.filter(x => x.id !== id);
  if (ui.selCat === id) ui.selCat = null;
  if (ui.editingCat === id) { ui.editingCat = null; ui.editIcon = null; }
  FP.commit(); toast(t('toast.catDeleted', { name: catName(c) }));
}

function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'finance-planner-' + todayStr + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(t('toast.exported'));
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!valid(d)) throw new Error('bad');
      if (!confirm(t('confirm.import'))) return;
      const keepLang = S.settings.lang, keepTheme = S.settings.theme;
      replaceState(normalize(d));
      S.settings.lang = keepLang; S.settings.theme = keepTheme;
      FP.commit(); toast(t('toast.restored'));
    } catch (e) { toast(t('toast.badFile'), { type: 'error' }); }
  };
  r.readAsText(file);
}
function loadDemo() {
  if (S.exp.length || S.tabung.length) { toast(t('toast.demoHasData'), { type: 'warn' }); return; }
  const day = d => curYM + '-' + pad(Math.min(d, now.getDate()));
  S.exp.push(
    { id: uid(), amt: 46.3, cat: 'bil', note: 'Tenaga Nasional Berhad', date: day(2) },
    { id: uid(), amt: 99, cat: 'bil', note: 'Unifi Home Broadband', date: day(4) },
    { id: uid(), amt: 12.5, cat: 'makan', note: t('demo.rice'), date: day(6) },
    { id: uid(), amt: 50, cat: 'gerak', note: 'Petrol Ron95', date: day(7) });
  S.tabung.push(
    { id: uid(), name: t('demo.emergency'), target: 15000, base: 10000, note: t('demo.emergencyNote'), icon: 'shield', p: 0 },
    { id: uid(), name: t('demo.trip'), target: 3000, base: 2500, note: t('demo.tripNote'), icon: 'flight', p: 1 },
    { id: uid(), name: t('demo.asb'), target: 5000, base: 1750, note: t('demo.asbNote'), icon: 'account_balance', p: 3 });
  ui.view = curYM; ui.pickYear = +curYM.slice(0, 4); FP.commit(); toast(t('toast.demoLoaded'));
}
function resetAll() {
  if (!confirm(t('confirm.reset'))) return;
  const keep = { lang: S.settings.lang, theme: S.settings.theme };
  replaceState(defaults()); Object.assign(S.settings, keep);
  try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  ui.view = curYM; ui.pickYear = +curYM.slice(0, 4); FP.commit(); toast(t('toast.resetDone'));
}

Object.assign(FP, { addCat, addDeposit, addExpense, addTabung, delCat, saveCatEdit, deleteTx, exportData, importData, loadDemo, resetAll });
})();
