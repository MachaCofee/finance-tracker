(() => {
'use strict';
const FP = window.FP;
const { $, PALETTE, S, catName, catOf, curYM, daysIn, esc, incomeFor, isSave, mShort, now, pad, pal, rm, shiftYM, spendCats, t, tabungTotal, totals, ui, yearTotals, ymLabel, ymOf } = FP;

/* ---------- render: statistik ---------- */
function renderStats() {
  const tt = totals(ui.view), inc = incomeFor(ui.view), l = ymLabel(ui.view);
  const dim = daysIn(ui.view);
  const elapsed = ui.view === curYM ? now.getDate() : (ui.view < curYM ? dim : 1);
  const avg = tt.spent / elapsed;
  const seg = (on, label, icon) => `<button type="button" data-act="stat" data-tab="${on}" class="py-2 px-3 rounded-lg text-center transition-all duration-200 font-headline text-xs tracking-wide flex items-center justify-center gap-1.5 ${ui.statTab === on ? 'font-semibold bg-surface-container-high text-primary shadow-sm border border-primary/20' : 'font-medium text-on-surface-variant hover:text-on-surface'}"><span class="material-symbols-outlined text-[15px]">${icon}</span>${label}</button>`;
  let body = '';

  if (ui.statTab === 'exp') {
    const cats = spendCats().map(c => ({ c, v: tt.byCat[c.id] || 0 })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
    const sumC = cats.reduce((a, x) => a + x.v, 0);
    const monthTx = S.exp.filter(e => ymOf(e.date) === ui.view && !isSave(e));
    const top = monthTx.slice().sort((a, b) => b.amt - a.amt).slice(0, 3);
    const topCat = cats[0];
    const arch = [...new Set(S.exp.map(e => ymOf(e.date)))].filter(m => m < curYM && m.slice(0, 4) === ui.view.slice(0, 4)).sort().reverse();
    const yy = ui.view.slice(0, 4), yr = yearTotals(yy), nm = yr.months.size;
    const yearCard = `<div class="bg-surface-container border border-outline-variant/50 rounded-2xl p-4 shadow-md flex flex-col gap-3">
        <div class="flex items-center gap-2"><span class="w-1.5 h-4 bg-secondary rounded-full"></span><h2 class="font-headline text-sm font-bold tracking-wide">${t('yr.title', { year: yy })}</h2></div>
        <div class="grid grid-cols-2 gap-2.5">${[['yr.spent', rm(yr.spent)], ['yr.saved', rm(yr.saved)], ['yr.months', nm], ['yr.avg', rm(nm ? yr.spent / nm : 0)]].map(([k, v]) => `<div class="bg-surface-container-low/70 p-2.5 rounded-xl border border-outline-variant/20"><span class="font-headline text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant block mb-1">${t(k)}</span><span class="font-mono text-sm font-semibold">${v}</span></div>`).join('')}</div></div>`;

    /* ---- 12-month comparison chart: tap a month to switch the whole page to it ---- */
    const months = Array.from({ length: 12 }, (_, i) => yy + '-' + pad(i + 1));
    const data = months.map(m => { const x = totals(m); return { m, spent: x.spent, saved: x.saved }; });
    const ser = ui.statSeries, showSp = ser !== 'saved', showSv = ser !== 'spent';
    const peak = Math.max(1, ...data.map(d => Math.max(showSp ? d.spent : 0, showSv ? d.saved : 0)));
    const pw = Math.pow(10, Math.floor(Math.log10(peak)));
    const top$ = [1, 2, 2.5, 5, 10].map(f => f * pw).find(v => v >= peak);
    const short = v => v >= 1000 ? (v / 1000).toFixed(v % 1000 ? 1 : 0) + 'k' : String(Math.round(v));
    const hh = v => v > 0 ? Math.max(2, v / top$ * 100) : 0;
    const seg2 = (id, label) => `<button type="button" data-act="series" data-v="${id}" aria-pressed="${ser === id}" class="px-2.5 py-1 rounded-md font-mono text-[10px] uppercase tracking-wide whitespace-nowrap transition-colors ${ser === id ? 'bg-surface-container-high text-primary border border-primary/30 font-semibold' : 'text-on-surface-variant border border-transparent'}">${label}</button>`;
    const grid = [1, 0.5, 0].map(f => `<div class="absolute left-0 right-0 border-t ${f === 0 ? 'border-outline-variant/60' : 'border-dashed border-outline-variant/30'}" style="bottom:${f * 100}%"><span class="absolute -left-9 w-8 text-right -translate-y-1/2 font-mono text-[9px] text-on-surface-variant">${short(top$ * f)}</span></div>`).join('');
    const cols = data.map(d => { const sel = d.m === ui.view, mm = +d.m.slice(5);
      return `<button type="button" data-act="statMonth" data-ym="${d.m}" aria-pressed="${sel}" aria-label="${esc(ymLabel(d.m).full)}: ${t('stat.legendSpent')} ${rm(d.spent)}, ${t('stat.legendSaved')} ${rm(d.saved)}" class="relative flex-1 min-w-0 h-full flex items-end justify-center gap-px rounded-t ${sel ? 'bg-primary/10' : 'hover:bg-surface-container-high/50'} transition-colors">${showSp ? `<span class="w-2 rounded-t-sm bg-coral ${sel ? '' : 'opacity-70'} transition-all duration-300" style="height:${hh(d.spent)}%"></span>` : ''}${showSv ? `<span class="w-2 rounded-t-sm bg-secondary ${sel ? '' : 'opacity-70'} transition-all duration-300" style="height:${hh(d.saved)}%"></span>` : ''}</button>`; }).join('');
    const labels = data.map(d => `<span class="flex-1 min-w-0 text-center font-mono text-[9px] ${d.m === ui.view ? 'text-primary font-bold' : 'text-on-surface-variant'}">${mShort(+d.m.slice(5))}</span>`).join('');

    const prev = totals(shiftYM(ui.view, -1));
    const dPct = prev.spent > 0 ? (tt.spent - prev.spent) / prev.spent * 100 : null;
    const out = tt.spent + tt.saved, left = inc - out, base = Math.max(inc, out, 1);
    const w = v => Math.max(0, v) / base * 100, pc = v => (Math.max(0, v) / base * 100).toFixed(1);
    const allSaved = S.tabung.reduce((a, x) => a + tabungTotal(x), 0) + S.exp.filter(e => isSave(e) && !e.tabung).reduce((a, e) => a + e.amt, 0);
    const tile = (label, val, cls) => `<div class="bg-surface-container-low/70 p-2.5 rounded-xl border border-outline-variant/20 min-w-0"><span class="font-headline text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant block mb-1">${label}</span><span class="font-mono text-sm font-semibold block truncate ${cls || ''}">${val}</span></div>`;
    const chart = `<div class="bg-surface-container border border-outline-variant/50 rounded-2xl p-4 shadow-md flex flex-col gap-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><span class="w-1.5 h-4 bg-primary rounded-full"></span><h2 class="font-headline text-sm font-bold tracking-wide">${t('stat.chartTitle')}</h2></div>
          <div class="flex items-center gap-0.5 p-0.5 rounded-lg bg-surface-container-low border border-outline-variant/40">${seg2('both', t('stat.both'))}${seg2('spent', t('stat.legendSpent'))}${seg2('saved', t('stat.legendSaved'))}</div></div>
        <div class="flex items-center justify-between text-[10px] font-mono text-on-surface-variant"><span>${t('stat.range', { year: yy })}</span>
          <span class="flex items-center gap-3"><span class="flex items-center gap-1"><span class="w-2 h-2 rounded-sm bg-coral"></span>${t('stat.legendSpent')}</span><span class="flex items-center gap-1"><span class="w-2 h-2 rounded-sm bg-secondary"></span>${t('stat.legendSaved')}</span></span></div>
        <div class="bg-surface-container-low/70 rounded-xl border border-outline-variant/20 pt-4 pb-2 pr-2 pl-12">
          <div class="relative h-28">${grid}<div class="absolute inset-0 flex items-end gap-0.5">${cols}</div></div>
          <div class="flex gap-0.5 mt-1.5">${labels}</div></div>
        <p class="font-mono text-[10px] text-on-surface-variant text-center -mt-1">${t('stat.tapHint')}</p>

        <div class="flex flex-col gap-2.5 pt-3 border-t border-outline-variant/40">
          <div class="flex items-center justify-between gap-2"><span class="font-headline text-xs font-bold">${t('stat.selMonth', { month: l.full + ' ' + l.y })}</span>
            <span class="font-mono text-[10px] flex items-center gap-1 ${dPct === null ? 'text-on-surface-variant' : dPct > 0 ? 'text-red-400' : 'text-primary'}">${dPct === null ? t('stat.noPrev') : `<span class="material-symbols-outlined text-[13px]">${dPct > 0 ? 'trending_up' : 'trending_down'}</span>${dPct > 0 ? '+' : ''}${dPct.toFixed(1)}% ${t('stat.vsPrev')}`}</span></div>
          <div class="grid grid-cols-2 gap-2.5">${tile(t('stat.income'), rm(inc))}${tile(t('stat.balance'), (left < 0 ? '−' : '') + rm(Math.abs(left)), left < 0 ? 'text-red-400' : 'text-primary')}${tile(t('stat.legendSpent'), rm(tt.spent), 'text-coral')}${tile(t('stat.legendSaved'), rm(tt.saved), 'text-secondary')}</div>
          <div class="flex flex-col gap-1.5"><span class="font-headline text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">${t('stat.split')}</span>
            <div class="w-full h-2.5 rounded-full overflow-hidden flex bg-surface-container-low border border-outline-variant/30"><div class="bg-coral h-full transition-all duration-300" style="width:${w(tt.spent)}%"></div><div class="bg-secondary h-full transition-all duration-300" style="width:${w(tt.saved)}%"></div><div class="bg-outline h-full transition-all duration-300" style="width:${w(left)}%"></div></div>
            <div class="flex flex-wrap items-center gap-x-3.5 gap-y-1 font-mono text-[10px]"><span class="flex items-center gap-1 text-coral"><span class="w-2 h-2 rounded-sm bg-coral"></span>${t('stat.legendSpent')} ${pc(tt.spent)}%</span><span class="flex items-center gap-1 text-secondary"><span class="w-2 h-2 rounded-sm bg-secondary"></span>${t('stat.legendSaved')} ${pc(tt.saved)}%</span><span class="flex items-center gap-1 text-on-surface-variant"><span class="w-2 h-2 rounded-sm bg-outline"></span>${t('stat.legendLeft')} ${pc(left)}%</span></div></div>
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-secondary/10 border border-secondary/25"><div class="flex flex-col min-w-0"><span class="font-headline text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">${t('stat.allSaved')}</span><span class="text-[10px] text-on-surface-variant truncate">${t('stat.allSavedSub')}</span></div><span class="font-mono text-base font-bold text-secondary shrink-0">${rm(allSaved)}</span></div>
        </div>
      </div>`;

    const breakdown = `<div class="bg-surface-container border border-outline-variant/50 rounded-2xl p-4 shadow-md flex flex-col gap-3">
        <div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="w-1.5 h-4 bg-primary rounded-full"></span><h2 class="font-headline text-sm font-bold tracking-wide">${t('stat.breakdown')}</h2></div>
          <span class="font-mono text-[11px] text-on-surface-variant">${t('stat.nCats', { n: cats.length })}</span></div>
        ${cats.length ? `
        <div class="w-full h-2 rounded-full overflow-hidden flex bg-surface-container-low gap-0.5 p-0.5 border border-outline-variant/30">${cats.map(x => `<div class="${pal(x.c).bg} h-full rounded-full" style="width:${x.v / sumC * 100}%"></div>`).join('')}</div>
        <div class="flex flex-col divide-y divide-outline-variant/30 pt-1">${cats.map(x => { const open = ui.statCat === x.c.id, pp = x.v / sumC * 100;
          const txs = open ? monthTx.filter(e => e.cat === x.c.id).sort((a, b) => b.amt - a.amt).slice(0, 5) : [];
          return `<div class="py-1"><button type="button" data-act="statCat" data-id="${x.c.id}" aria-expanded="${open}" class="w-full text-left py-1.5 flex flex-col gap-1.5"><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-2.5 min-w-0"><span class="w-2.5 h-2.5 rounded-sm shrink-0 ${pal(x.c).bg}"></span><span class="text-xs font-medium truncate">${esc(catName(x.c))}</span><span class="font-mono text-[10px] px-1.5 rounded bg-surface-container-high ${pal(x.c).tc} font-semibold">${pp.toFixed(1)}%</span></div><div class="flex items-center gap-1 shrink-0"><span class="font-mono text-xs font-semibold">${rm(x.v)}</span><span class="material-symbols-outlined text-[16px] text-on-surface-variant">${open ? 'expand_less' : 'expand_more'}</span></div></div>
            <div class="w-full h-1 rounded-full bg-surface-container-low overflow-hidden"><div class="${pal(x.c).bg} h-full rounded-full transition-all duration-300" style="width:${pp}%"></div></div></button>
            ${txs.map(e => { const [, m, d] = e.date.split('-').map(Number); return `<div class="flex items-center justify-between gap-3 pl-5 py-1 text-[11px]"><span class="truncate text-on-surface-variant">${pad(d)} ${mShort(m)} · ${esc(e.note || catName(x.c))}</span><span class="font-mono shrink-0">−${rm(e.amt)}</span></div>`; }).join('')}</div>`; }).join('')}</div>`
        : `<p class="text-xs text-on-surface-variant">${t('stat.noSpend')}</p>`}
      </div>`;

    const topBlock = `<div class="bg-surface-container border border-outline-variant/50 rounded-2xl p-4 shadow-md flex flex-col gap-3">
        <div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="w-1.5 h-4 bg-secondary rounded-full"></span><h2 class="font-headline text-sm font-bold tracking-wide">${t('stat.top')}</h2></div>
          <span class="font-headline text-[10px] font-semibold uppercase text-on-surface-variant tracking-wider">${l.short} ${l.y}</span></div>
        ${topCat ? `<div class="p-3 rounded-xl bg-surface-container-low/80 border border-outline-variant/30 flex flex-col gap-2">
          <span class="font-headline text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">${t('stat.topCat')}</span>
          <div class="flex items-center justify-between gap-3"><div class="flex items-center gap-3 min-w-0"><div class="w-9 h-9 rounded-xl bg-surface-container-high flex items-center justify-center ${pal(topCat.c).tc} border border-outline-variant/40 shrink-0"><span class="material-symbols-outlined text-[20px]">${topCat.c.icon}</span></div><div class="flex flex-col min-w-0"><span class="text-sm font-bold leading-tight truncate">${esc(catName(topCat.c))}</span><span class="font-mono text-[10px] text-on-surface-variant">${t('stat.topCatSub', { p: (topCat.v / sumC * 100).toFixed(1), month: l.short })}</span></div></div><span class="font-mono text-sm font-bold shrink-0">${rm(topCat.v)}</span></div>
          <div class="w-full h-1.5 rounded-full bg-surface-container-lowest overflow-hidden"><div class="${pal(topCat.c).bg} h-full rounded-full" style="width:${topCat.v / sumC * 100}%"></div></div></div>` : ''}
        <span class="font-headline text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">${t('stat.topTx')}</span>
        <div class="flex flex-col gap-2">${top.length ? top.map(e => { const c = catOf(e.cat), [, m, d] = e.date.split('-').map(Number);
          return `<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low/80 border border-outline-variant/30 gap-3"><div class="flex items-center gap-3 min-w-0"><div class="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center ${pal(c).tc} border border-outline-variant/40 shrink-0"><span class="material-symbols-outlined text-[18px]">${c.icon}</span></div><div class="flex flex-col min-w-0"><span class="text-xs font-semibold leading-tight truncate">${esc(e.note || catName(c))}</span><span class="font-mono text-[10px] text-on-surface-variant">${pad(d)} ${mShort(m)} · ${esc(catName(c))} · ${t('stat.share', { p: (e.amt / sumC * 100).toFixed(1) })}</span></div></div><span class="font-mono text-xs font-bold shrink-0">−${rm(e.amt)}</span></div>`; }).join('') : `<p class="text-xs text-on-surface-variant">${t('stat.noSpendAny')}</p>`}</div>
      </div>`;

    body = `
    <section class="flex flex-col gap-3.5">
      <div class="bg-surface-container border border-outline-variant/50 rounded-2xl p-4 shadow-lg relative overflow-hidden">
        <div class="absolute -right-8 -top-8 w-28 h-28 bg-primary/10 rounded-full blur-2xl pointer-events-none"></div>
        <div class="flex items-center justify-between"><span class="font-headline text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">${t('stat.totalSpent')}</span>
          <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant border border-outline-variant/30">${t('stat.summary')}</span></div>
        <div class="flex items-baseline gap-2 mt-1"><span class="font-headline text-3xl font-bold tracking-tight">${rm(tt.spent)}</span><span class="font-mono text-xs text-on-surface-variant">/ ${l.short}</span></div>
        <div class="grid grid-cols-2 gap-2.5 mt-3 pt-3 border-t border-outline-variant/40">
          <div class="bg-surface-container-low/70 p-2.5 rounded-xl border border-outline-variant/20"><span class="font-headline text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant block mb-1">${t('stat.avgDaily')}</span>
            <div class="flex items-baseline gap-1"><span class="font-mono text-sm font-semibold">${rm(avg)}</span><span class="text-[11px] text-on-surface-variant">${t('stat.perDay')}</span></div></div>
          <div class="bg-surface-container-low/70 p-2.5 rounded-xl border border-outline-variant/20"><span class="font-headline text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant block mb-1">${t('stat.freeBal')}</span>
            <span class="font-mono text-sm font-semibold ${inc - tt.spent - tt.saved < 0 ? 'text-red-400' : 'text-primary'}">${rm(inc - tt.spent - tt.saved)}</span></div>
        </div>
      </div>


      ${chart}
      ${breakdown}
      ${topBlock}
      ${yearCard}

      <div class="bg-surface-container border border-outline-variant/50 rounded-2xl p-4 shadow-md flex flex-col gap-3">
        <div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="w-1.5 h-4 bg-tertiary rounded-full"></span><h2 class="font-headline text-sm font-bold tracking-wide">${t('stat.archive')}</h2></div>
          <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant border border-outline-variant/30">${t('stat.archiveTag')}</span></div>
        <div class="flex flex-col gap-2.5">${arch.length ? arch.map(m => { const x = totals(m), i = incomeFor(m), out = x.spent + x.saved, bal = i - out, ll = ymLabel(m);
          return `<div class="bg-surface-container-low/80 p-3 rounded-xl border border-outline-variant/30 flex flex-col gap-2"><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-2"><span class="material-symbols-outlined text-[16px] text-secondary">folder_open</span><span class="font-headline text-xs font-bold">${ll.full} ${ll.y}</span><span class="font-mono text-[9px] px-1.5 rounded bg-surface-container-high text-on-surface-variant">${t('stat.finished')}</span></div><span class="font-mono text-xs font-bold ${bal < 0 ? 'text-red-400' : 'text-primary'}">${bal < 0 ? '−' : '+'}${rm(Math.abs(bal))} ${bal < 0 ? t('stat.deficit') : t('stat.surplus')}</span></div><div class="grid grid-cols-2 gap-2 pt-1 border-t border-outline-variant/20 text-[11px] font-mono"><div class="flex justify-between gap-1"><span class="text-on-surface-variant">${t('stat.in')}</span><span>${rm(i)}</span></div><div class="flex justify-between gap-1 pl-2 border-l border-outline-variant/20"><span class="text-on-surface-variant">${t('stat.out')}</span><span>${rm(out)}</span></div></div></div>`; }).join('') : `<p class="text-xs text-on-surface-variant">${t('stat.noArchive')}</p>`}</div>
      </div>
    </section>`;
  } else {
    const total = S.tabung.reduce((a, x) => a + tabungTotal(x), 0) + S.exp.filter(e => isSave(e) && !e.tabung).reduce((a, e) => a + e.amt, 0);
    const tgtAll = S.tabung.reduce((a, x) => a + x.target, 0), haveAll = S.tabung.reduce((a, x) => a + tabungTotal(x), 0), pAll = tgtAll > 0 ? Math.min(100, haveAll / tgtAll * 100) : 0;
    const cards = S.tabung.map(tb => {
      const tot = tabungTotal(tb), p = PALETTE[(tb.p || 0) % PALETTE.length];
      const pc = tb.target > 0 ? Math.min(100, tot / tb.target * 100) : 0;
      const dep = ui.depositFor === tb.id
        ? `<div class="flex items-center gap-2 pt-1"><div class="flex items-center flex-1 min-w-0 bg-surface-container-lowest border border-primary/60 rounded-lg px-2.5 py-1.5"><span class="font-mono text-xs text-slate-400 mr-1.5">RM</span><input id="depAmt" type="text" inputmode="decimal" placeholder="0.00" aria-label="${t('stat.depAmtAria')}" class="w-full bg-transparent font-mono text-sm text-white"></div><button type="button" data-act="depOk" data-id="${tb.id}" class="px-3 py-2 rounded-lg bg-primary text-slate-950 font-headline text-xs font-bold uppercase">${t('stat.depSave')}</button><button type="button" data-act="depCancel" class="px-1 text-slate-400 text-xs font-headline uppercase">${t('bud.cancel')}</button></div>`
        : `<button type="button" data-act="dep" data-id="${tb.id}" class="self-start text-xs font-headline font-semibold text-primary hover:underline flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">add</span>${t('stat.deposit')}</button>`;
      return `<div class="bg-surface-container border border-outline-variant/50 rounded-2xl p-4 shadow-md flex flex-col gap-3">
        <div class="flex items-start justify-between gap-2"><div class="flex items-center gap-3 min-w-0"><div class="w-9 h-9 rounded-xl bg-surface-container-high border border-outline-variant/60 flex items-center justify-center shrink-0 ${p.tc}"><span class="material-symbols-outlined text-[20px]">${tb.icon}</span></div>
          <div class="flex flex-col min-w-0"><span class="font-headline text-sm font-bold leading-snug truncate">${esc(tb.name)}</span>${tb.note ? `<span class="text-[11px] text-on-surface-variant truncate">${esc(tb.note)}</span>` : ''}</div></div>
          <button type="button" data-act="delTabung" data-id="${tb.id}" aria-label="${esc(t('stat.delTabungAria', { name: tb.name }))}" class="w-8 h-8 -mr-1 -mt-1 flex items-center justify-center text-on-surface-variant/70 hover:text-error hover:bg-red-950/40 rounded-lg transition-colors"><span class="material-symbols-outlined text-[18px]">delete_outline</span></button></div>
        <div class="flex flex-col gap-1.5"><div class="flex flex-wrap justify-between items-baseline gap-x-2"><div class="flex items-baseline gap-1"><span class="font-mono text-xs font-bold">${rm(tot)}</span><span class="font-mono text-[11px] text-on-surface-variant">/ ${rm(tb.target)}</span></div><span class="font-mono text-[11px] font-semibold ${p.tc}">${t('stat.pct', { p: pc.toFixed(1) })}</span></div>
          <div class="w-full bg-surface-container-low h-2 rounded-full overflow-hidden border border-outline-variant/30"><div class="${p.bg} h-full rounded-full transition-all duration-500" style="width:${pc}%"></div></div></div>
        ${dep}</div>`;
    }).join('');
    const addForm = ui.addingTabung
      ? `<div class="bg-surface-container border border-primary/40 rounded-2xl p-4 flex flex-col gap-2.5">
          <input id="tbName" type="text" maxlength="30" placeholder="${t('stat.tbName')}" aria-label="${t('stat.tbNameAria')}" class="w-full bg-surface-container-lowest border border-outline rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-primary">
          <div class="grid grid-cols-2 gap-2.5"><input id="tbTarget" type="text" inputmode="decimal" placeholder="${t('stat.target')}" aria-label="${t('stat.targetAria')}" class="min-w-0 bg-surface-container-lowest border border-outline rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-primary"><input id="tbBase" type="text" inputmode="decimal" placeholder="${t('stat.have')}" aria-label="${t('stat.haveAria')}" class="min-w-0 bg-surface-container-lowest border border-outline rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-primary"></div>
          <input id="tbNote" type="text" maxlength="40" placeholder="${t('stat.notePh')}" aria-label="${t('stat.noteAria')}" class="w-full bg-surface-container-lowest border border-outline rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-primary">
          <p id="tbErr" class="font-mono text-[11px] text-error min-h-[14px]" role="alert"></p>
          <div class="flex gap-2"><button type="button" data-act="tbOk" class="flex-1 py-2.5 rounded-lg bg-primary text-slate-950 font-headline text-xs font-bold uppercase tracking-wider">${t('stat.saveTabung')}</button><button type="button" data-act="tbCancel" class="px-4 py-2.5 text-slate-400 font-headline text-xs uppercase">${t('bud.cancel')}</button></div></div>`
      : `<button type="button" data-act="tbAdd" class="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-surface-container border border-dashed border-outline-variant hover:border-primary text-on-surface hover:text-primary flex items-center justify-center gap-2 transition-all active:scale-[0.99]"><span class="material-symbols-outlined text-[18px]">add_circle</span><span class="font-headline text-xs font-semibold tracking-wide">${t('stat.addTabung')}</span></button>`;
    body = `
    <section class="flex flex-col gap-3.5">
      <div class="bg-surface-container border border-outline-variant/50 rounded-2xl p-4 shadow-lg relative overflow-hidden">
        <div class="absolute -right-8 -bottom-8 w-28 h-28 bg-secondary/10 rounded-full blur-2xl pointer-events-none"></div>
        <div class="grid grid-cols-2 gap-3 divide-x divide-outline-variant/40">
          <div class="flex flex-col gap-1"><span class="font-headline text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider">${t('stat.savedMonth', { month: l.short + ' ' + l.y })}</span><span class="font-mono text-lg font-bold text-primary">+${rm(tt.saved)}</span></div>
          <div class="flex flex-col gap-1 pl-3 text-right"><span class="font-headline text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider">${t('stat.allSaved')}</span><span class="font-mono text-lg font-bold text-secondary">${rm(total)}</span></div>
        </div></div>
      ${tgtAll > 0 ? `<div class="bg-surface-container border border-outline-variant/50 rounded-2xl p-4 shadow-md flex flex-col gap-2"><div class="flex items-baseline justify-between gap-2"><span class="font-headline text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">${t('stat.targetAll')}</span><span class="font-mono text-xs"><b>${rm(haveAll)}</b> <span class="text-on-surface-variant">/ ${rm(tgtAll)}</span></span></div><div class="w-full bg-surface-container-low h-2 rounded-full overflow-hidden border border-outline-variant/30"><div class="bg-secondary h-full rounded-full transition-all duration-500" style="width:${pAll}%"></div></div><span class="font-mono text-[11px] text-secondary font-semibold">${t('stat.progressAll', { p: pAll.toFixed(1) })}</span></div>` : ''}
      <div class="flex items-center justify-between px-1"><div class="flex items-center gap-2"><span class="w-1.5 h-4 bg-primary rounded-full"></span><h2 class="font-headline text-sm font-bold tracking-wide">${t('stat.activeTabung')}</h2></div><span class="font-mono text-[11px] text-on-surface-variant">${t('stat.nTabung', { n: S.tabung.length })}</span></div>
      ${cards || `<p class="text-xs text-on-surface-variant px-1">${t('stat.noTabung')}</p>`}
      ${addForm}
    </section>`;
  }

  $('page-statistik').innerHTML = `
    <div class="p-1 bg-surface-container-low border border-outline-variant/40 rounded-xl grid grid-cols-2 gap-1 shadow-inner">${seg('exp', t('stat.exp'), 'trending_down')}${seg('save', t('stat.save'), 'savings')}</div>${body}`;
  if (ui.addingTabung) { const i = $('tbName'); if (i) i.focus(); }
  if (ui.depositFor) { const i = $('depAmt'); if (i) i.focus(); }
}

Object.assign(FP, { renderStats });
})();
