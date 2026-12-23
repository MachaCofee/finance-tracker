(() => {
  "use strict";
  const FP = window.FP;
  const {
    $,
    S,
    catName,
    catOf,
    curYM,
    daysIn,
    esc,
    fm,
    incomeFor,
    isSave,
    mShort,
    now,
    pad,
    pal,
    rm,
    spendCats,
    t,
    totals,
    ui,
    yearTotals,
    ymLabel,
    ymOf,
  } = FP;

  /* ---------- render: planner ---------- */
  function renderBalance() {
    const tt = totals(ui.view),
      inc = incomeFor(ui.view);
    const out = tt.spent + tt.saved,
      left = inc - out;
    const pctOut =
      inc > 0 ? Math.min(100, (out / inc) * 100) : out > 0 ? 100 : 0;
    const pctLeft = inc > 0 ? Math.max(0, (left / inc) * 100) : 0;
    const over = left < 0;
    const year = ui.view.slice(0, 4),
      yr = yearTotals(year);
    const dim = daysIn(ui.view);
    let dl,
      allowance = "—",
      daysTxt;
    if (ui.view === curYM) {
      dl = dim - now.getDate() + 1;
      daysTxt = t("bal.daysLeft", { n: dl });
    } else if (ui.view > curYM) {
      dl = dim;
      daysTxt = t("bal.days", { n: dim });
    } else {
      dl = 0;
      daysTxt = t("bal.monthDone");
    }
    if (dl > 0 && left > 0) allowance = rm(left / dl);
    const badge = over
      ? `<span class="text-xs font-bold text-red-300 bg-red-950 px-2.5 py-0.5 rounded-full">${t("bal.over")}</span>`
      : `<span class="text-xs font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">${t("bal.avail", { p: pctLeft.toFixed(1) })}</span>`;
    const incomeBlock = ui.editingIncome
      ? `<input id="incomeEdit" type="text" inputmode="decimal" value="${inc}" aria-label="${t("bal.editAria")}" class="w-24 text-right bg-surface-container-lowest border border-primary rounded-lg px-2 py-1 text-sm font-bold text-white">`
      : `<span class="text-base font-extrabold">${rm(inc)}</span><button type="button" data-act="editIncome" aria-label="${t("bal.editAria")}" class="w-7 h-7 -mr-1.5 rounded-full hover:bg-surface-container-high text-on-surface-variant hover:text-primary flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">edit</span></button>`;
    const lab = (s) =>
      `<span class="block text-xs font-semibold text-on-surface-variant">${s}</span>`;
    const stat = (label, val) =>
      `<div class="bg-surface-container rounded-2xl border border-outline/60 p-3 min-w-0">${lab(label)}<span class="block text-sm font-extrabold mt-0.5 break-words">${val}</span></div>`;
    $("balanceCard").innerHTML = `
    <div>
      <div class="flex items-center justify-between gap-2"><span class="text-[13px] font-semibold text-on-surface-variant">${t("bal.title")}</span>${badge}</div>
      <div class="mt-1 font-headline text-[38px] leading-tight font-extrabold tracking-tight ${over ? "text-coral" : "text-primary"}">${over ? "−" : ""}${rm(Math.abs(left))}</div>
      <div class="mt-2.5 flex justify-between items-end gap-3">
        <div class="min-w-0">${lab(t("stat.exp"))}<span class="block text-base font-extrabold">${rm(tt.spent)}</span></div>
        ${tt.saved > 0 ? `<div class="min-w-0 text-center">${lab(t("stat.save"))}<span class="block text-base font-extrabold">${rm(tt.saved)}</span></div>` : ""}
        <div class="min-w-0 text-right">${lab(t("bal.inShort"))}<div class="flex items-center justify-end gap-1">${incomeBlock}</div></div>
      </div>
      <div class="mt-3 h-2 w-full rounded-full bg-surface-container/80 overflow-hidden"><div class="h-full rounded-full transition-all duration-500 ease-out ${over ? "bg-coral" : "bg-primary"}" style="width:${pctOut}%"></div></div>
    </div>
    <div class="rounded-2xl p-4 flex items-end justify-between gap-3 text-hero-fg" style="background:linear-gradient(135deg,#1C7A5C 0%,#0B3B2C 72%)">
      <div class="min-w-0"><span class="block text-[13px] font-semibold opacity-80">${t("bal.daily").replace(/[:：]\s*$/, "")}</span><span class="block font-headline text-3xl font-extrabold tracking-tight mt-0.5">${allowance}</span></div>
      <span class="shrink-0 text-xs font-bold px-2.5 py-1 rounded-full bg-lime text-[#0B3B2C]">${daysTxt}</span>
    </div>
    <div class="grid grid-cols-2 gap-2.5">${stat(t("bal.cumTitle") + " · " + t("bal.cumMonth"), rm(tt.spent))}${stat(t("bal.cumTitle") + " · " + t("bal.cumYear", { year }), rm(yr.spent))}</div>`;
    if (ui.editingIncome) {
      const i = $("incomeEdit");
      if (i) {
        i.focus();
        i.select();
      }
    }
  }

  function renderPills() {
    const cats = spendCats();
    if (!cats.some((c) => c.id === ui.selCat))
      ui.selCat = cats[0] && cats[0].id;
    $("pills").innerHTML = cats
      .map((c) => {
        const on = c.id === ui.selCat;
        return `<button type="button" data-act="pick" data-id="${c.id}" aria-pressed="${on}" class="py-2 px-3 rounded-full text-[13px] border transition-all ${on ? "bg-primary text-slate-950 border-primary font-bold" : "bg-surface-container text-slate-300 border-outline font-semibold hover:border-primary/50"}">${esc(catName(c))}</button>`;
      })
      .join("");
  }

  function txRow(e) {
    const c = catOf(e.cat),
      p = pal(c);
    const tb = e.tabung ? S.tabung.find((x) => x.id === e.tabung) : null;
    const title =
      e.note || (tb ? t("tx.saveTitle", { name: tb.name }) : catName(c));
    const [, m, d] = e.date.split("-").map(Number);
    const sv = isSave(e);
    return `<div class="flex items-center justify-between py-2.5 rounded-lg px-1.5 hover:bg-surface-container-high/40 transition-colors">
    <div class="flex items-center gap-3 min-w-0">
      <div class="relative w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${p.tc}"><span class="absolute inset-0 rounded-xl ${p.bg} opacity-15"></span><span class="material-symbols-outlined text-[20px] relative">${c.icon}</span></div>
      <div class="flex flex-col min-w-0">
        <span class="text-sm font-bold text-slate-100 truncate">${esc(title)}</span>
        <span class="font-mono text-[10px] text-slate-400 uppercase tracking-tight">${esc(catName(c))} · ${pad(d)} ${mShort(m)}</span>
      </div>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      <span class="text-sm font-bold ${sv ? "text-teal-300" : "text-rose-400"}">−${rm(e.amt)}</span>
      <button type="button" data-act="delTx" data-id="${e.id}" aria-label="${t("tx.delAria")}" class="w-6 h-6 rounded flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"><span class="material-symbols-outlined text-[15px]">close</span></button>
    </div></div>`;
  }
  function renderTx() {
    const list = S.exp
      .map((e, i) => ({ e, i }))
      .filter((x) => ymOf(x.e.date) === ui.view)
      .sort((a, b) =>
        a.e.date < b.e.date ? 1 : a.e.date > b.e.date ? -1 : b.i - a.i,
      )
      .map((x) => x.e);
    $("recordCount").textContent = t("tx.count", { n: list.length });
    $("txList").innerHTML = list.length
      ? list.map(txRow).join("")
      : `
    <div class="flex flex-col items-center justify-center py-6 text-center">
      <div class="w-9 h-9 rounded-full bg-surface-container-high border border-outline/50 flex items-center justify-center text-emerald-400 mb-2"><span class="material-symbols-outlined text-[18px]">verified</span></div>
      <p class="text-xs font-medium text-slate-200">${t("tx.emptyTitle")}</p>
      <p class="font-mono text-[10px] text-slate-400 mt-0.5">${t("tx.emptySub")}</p>
    </div>`;
  }

  Object.assign(FP, { renderBalance, renderPills, renderTx, txRow });
})();
