(() => {
'use strict';
const FP = window.FP;
const { $, MIN_YEAR, PAGES, S, curYM, num, persist, runToastAction, setIncome, t, toast, todayStr, ui, ymShort } = FP;

/* ---------- events ---------- */
document.addEventListener('click', ev => {
  const menu = $('monthMenu');
  if (ev.target.closest('#monthBtn')) {
    ui.pickYear = +ui.view.slice(0, 4); FP.renderMonthMenu(); menu.classList.toggle('hidden'); return;
  }
  const inMenu = !!ev.target.closest('#monthMenu');
  if (!inMenu) menu.classList.add('hidden');

  if (ev.target.closest('#toastAction')) { runToastAction(); return; }
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const id = el.getAttribute('data-id');
  switch (el.getAttribute('data-act')) {
    case 'month': menu.classList.add('hidden'); FP.setView(el.getAttribute('data-ym')); break;
    case 'thisMonth': menu.classList.add('hidden'); FP.setView(curYM); break;
    case 'pyear': ui.pickYear = Math.max(MIN_YEAR, ui.pickYear + Number(el.getAttribute('data-d'))); FP.renderMonthMenu(); break;
    case 'nav': ev.preventDefault(); if (el.getAttribute('data-tab')) ui.statTab = el.getAttribute('data-tab'); location.hash = el.getAttribute('data-page'); break;
    case 'pick': ui.selCat = id; FP.renderPills(); break;
    case 'delTx': FP.deleteTx(id); break;
    case 'editIncome': ui.editingIncome = true; FP.renderBalance(); break;
    case 'filter': ui.filter = el.getAttribute('data-f'); FP.renderBudget(); break;
    case 'catAdd': ui.addingCat = true; ui.editingCat = null; FP.renderBudget(); break;
    case 'catCancel': ui.addingCat = false; FP.renderBudget(); break;
    case 'catEdit': { const c = S.cats.find(x => x.id === id); ui.editingCat = id; ui.editIcon = c ? c.icon : null; ui.addingCat = false; FP.renderBudget(); break; }
    case 'catIcon': ui.editIcon = el.getAttribute('data-v'); { const n = $('editCatName').value; FP.renderBudget(); $('editCatName').value = n; } break;
    case 'catEditOk': FP.saveCatEdit(); break;
    case 'catEditCancel': ui.editingCat = null; ui.editIcon = null; FP.renderBudget(); break;
    case 'catOk': FP.addCat(); break;
    case 'delCat': FP.delCat(id); break;
    case 'stat': ui.statTab = el.getAttribute('data-tab'); ui.addingTabung = false; ui.depositFor = null; FP.renderStats(); break;
    case 'ovRange': ui.ovRange = +el.getAttribute('data-v'); FP.renderOverview(); break;
    case 'series': ui.statSeries = el.getAttribute('data-v'); FP.renderStats(); break;
    case 'statMonth': FP.setView(el.getAttribute('data-ym')); break;
    case 'statCat': ui.statCat = ui.statCat === id ? null : id; FP.renderStats(); break;
    case 'tbAdd': ui.addingTabung = true; ui.depositFor = null; FP.renderStats(); break;
    case 'tbCancel': ui.addingTabung = false; FP.renderStats(); break;
    case 'tbOk': FP.addTabung(); break;
    case 'dep': ui.depositFor = id; ui.addingTabung = false; FP.renderStats(); break;
    case 'depCancel': ui.depositFor = null; FP.renderStats(); break;
    case 'depOk': FP.addDeposit(id); break;
    case 'theme': FP.setTheme(el.getAttribute('data-v')); break;
    case 'lang': FP.setLang(el.getAttribute('data-v')); break;
    case 'delTabung': { const tb = S.tabung.find(x => x.id === id); if (tb && confirm(t('confirm.delTabung', { name: tb.name }))) { S.tabung = S.tabung.filter(x => x.id !== id); FP.commit(); toast(t('toast.tabungDeleted')); } break; }
  }
});

document.addEventListener('keydown', ev => {
  const el = ev.target;
  if (ev.key === 'Escape') { $('monthMenu').classList.add('hidden'); if (el.id === 'incomeEdit') { ui.editingIncome = false; FP.renderBalance(); } }
  if (ev.key !== 'Enter') return;
  if (el.id === 'amountInput' || el.id === 'noteInput') { ev.preventDefault(); FP.addExpense(); }
  else if (el.id === 'incomeEdit') { el.blur(); }
  else if (el.id === 'editCatName') { ev.preventDefault(); FP.saveCatEdit(); }
  else if (el.id === 'newCatName') { ev.preventDefault(); FP.addCat(); }
  else if (el.id === 'depAmt') { ev.preventDefault(); FP.addDeposit(ui.depositFor); }
  else if (el.id === 'tbName' || el.id === 'tbTarget' || el.id === 'tbBase' || el.id === 'tbNote') { ev.preventDefault(); FP.addTabung(); }
});

document.addEventListener('focusout', ev => {
  if (ev.target.id !== 'incomeEdit' || !ui.editingIncome) return;
  const v = num(ev.target.value);
  ui.editingIncome = false;
  if (v >= 0) { setIncome(ui.view, v, ui.view >= curYM); FP.commit(); toast(t('toast.incomeUpdated', { month: ymShort(ui.view) })); } else FP.renderBalance();
});

document.addEventListener('input', ev => {
  const el = ev.target;
  if (el.hasAttribute && el.hasAttribute('data-budget')) FP.onBudgetInput(el);
  else if (el.id === 'cfgIncome') FP.onIncomeInput(el);
});
document.addEventListener('change', ev => { if (ev.target.id === 'cfgFwd') { FP.ui.fwd = ev.target.checked; FP.onIncomeInput($('cfgIncome')); } });

$('btnDeduct').addEventListener('click', FP.addExpense);
$('toggleAlert').addEventListener('click', () => { S.settings.alert80 = !S.settings.alert80; persist(); FP.renderSettings(); });
$('btnExport').addEventListener('click', FP.exportData);
$('btnImport').addEventListener('click', () => $('importFile').click());
$('importFile').addEventListener('change', e => { const f = e.target.files[0]; if (f) FP.importData(f); e.target.value = ''; });
$('btnDemo').addEventListener('click', FP.loadDemo);
$('btnReset').addEventListener('click', FP.resetAll);

const desk = window.matchMedia('(min-width: 1024px)');
const isDesktop = () => desk.matches;
function route() {
  let h = location.hash.replace('#', '');
  if (!PAGES.some(p => p.id === h)) h = isDesktop() ? 'overview' : 'planner';
  if (h === 'overview' && !isDesktop()) h = 'planner';
  ui.page = h;
  if (h === 'statistik') FP.renderStats();
  FP.renderNav(); FP.renderSidebar(); FP.showPage(); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
if (desk.addEventListener) desk.addEventListener('change', route);

/* ---------- boot ---------- */
FP.applyTheme();
FP.applyStatic();
$('dateInput').value = todayStr;
FP.renderAll();
route();
})();
