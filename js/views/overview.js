(() => {
  "use strict";
  const FP = window.FP;
  const {
    $,
    S,
    balanceFor,
    catName,
    catOf,
    curYM,
    daysIn,
    esc,
    incomeFor,
    isSave,
    mShort,
    now,
    pad,
    pal,
    rm,
    shiftYM,
    spendCats,
    t,
    tabungTotal,
    totals,
    ui,
    ymOf,
    ymShort,
  } = FP;

  /* Small line chart. `zero` anchors the bottom at 0; otherwise it fits the data range. */
  function spark(
    vals,
    { cls = "text-primary", zero = true, area = false, w = 140, h = 44 } = {},
  ) {
    const n = vals.length;
    let lo = zero ? 0 : Math.min(...vals),
      hi = Math.max(...vals, lo + 1);
    if (hi === lo) hi = lo + 1;
    const pts = vals.map((v, i) => [
      n === 1 ? w / 2 : 3 + (i / (n - 1)) * (w - 6),
      h - 4 - ((v - lo) / (hi - lo)) * (h - 10),
    ]);
    const line = pts
      .map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1))
      .join(" ");
    const [lx, ly] = pts[n - 1];
    return `<svg viewBox="0 0 ${w} ${h}" class="w-full h-11 ${cls}" preserveAspectRatio="none" aria-hidden="true">
    ${area ? `<polygon points="${line} ${lx.toFixed(1)},${h} 3,${h}" fill="currentColor" opacity="0.14"/>` : ""}
    <polyline points="${line}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3" fill="rgb(var(--sc))" stroke="currentColor" stroke-width="2"/></svg>`;
  }
  const short = (v) =>
    v >= 1000
      ? (v / 1000).toFixed(v % 1000 ? 1 : 0) + "k"
      : String(Math.round(v));

  function renderOverview() {
    const el = $("page-overview");
    if (!el) return;
    const l = FP.ymLabel(ui.view),
      inc = incomeFor(ui.view),
      tt = totals(ui.view);
    const bal = balanceFor(ui.view);
    const planTotal = spendCats().reduce((a, c) => a + c.budget, 0);
    const usedPct = planTotal > 0 ? (tt.spent / planTotal) * 100 : 0;
    const n = ui.ovRange;
    const months = Array.from({ length: n }, (_, i) =>
      shiftYM(ui.view, i - (n - 1)),
    );
    const data = months.map((m) => {
      const x = totals(m);
      return {
        m,
        inc: incomeFor(m),
        spent: x.spent,
        saved: x.saved,
        has: x.spent + x.saved > 0 || m === ui.view,
      };
    });
    const six = Array.from({ length: 6 }, (_, i) =>
      totals(shiftYM(ui.view, i - 5)),
    );
    const sixInc = Array.from({ length: 6 }, (_, i) =>
      incomeFor(shiftYM(ui.view, i - 5)),
    );

    /* balance through the month, one point per day */
    const dim = daysIn(ui.view),
      upTo = ui.view === curYM ? now.getDate() : ui.view < curYM ? dim : 1;
    const byDay = {};
    S.exp.forEach((e) => {
      if (ymOf(e.date) === ui.view) {
        const d = +e.date.slice(8);
        byDay[d] = (byDay[d] || 0) + e.amt;
      }
    });
    let run = inc;
    const trend = [inc];
    for (let d = 1; d <= upTo; d++) {
      run -= byDay[d] || 0;
      trend.push(run);
    }

    const kpi = (
      icon,
      label,
      val,
      sub,
      series,
      cls,
      valCls,
    ) => `<div class="bg-surface-container rounded-2xl border border-outline/60 p-4 shadow-sm flex flex-col gap-1 min-w-0">
      <div class="flex items-center gap-2 text-on-surface-variant"><span class="w-7 h-7 rounded-full bg-surface-container-high flex items-center justify-center ${cls}"><span class="material-symbols-outlined text-[16px]">${icon}</span></span><span class="font-headline text-sm">${label}</span></div>
      <div class="flex items-baseline gap-2 mt-1"><span class="font-headline text-2xl font-bold tracking-tight truncate ${valCls || ""}">${val}</span></div>
      ${spark(series, { cls })}
      <span class="font-mono text-[11px] text-on-surface-variant truncate">${sub}</span></div>`;

    /* cash flow chart */
    const peak = Math.max(
      1,
      ...data.flatMap((d) => (d.has ? [d.inc, d.spent, d.saved] : [0])),
    );
    const pw = Math.pow(10, Math.floor(Math.log10(peak)));
    const top = [1, 2, 3, 4, 6, 8, 10]
      .map((f) => f * pw)
      .find((v) => v >= peak);
    const ph = (v) => (v > 0 ? Math.max(1.5, (v / top) * 100) : 0);
    const grid = [1, 0.75, 0.5, 0.25, 0]
      .map(
        (f) =>
          `<div class="absolute left-0 right-0 border-t ${f === 0 ? "border-outline" : "border-dashed border-outline/50"}" style="bottom:${f * 100}%"><span class="absolute -left-11 w-9 text-right -translate-y-1/2 font-mono text-[10px] text-on-surface-variant">${short(top * f)}</span></div>`,
      )
      .join("");
    const cols = data
      .map((d) => {
        const sel = d.m === ui.view,
          ll = FP.ymLabel(d.m);
        return `<button type="button" data-act="statMonth" data-ym="${d.m}" aria-pressed="${sel}" aria-label="${esc(ll.full + " " + ll.y)}: ${esc(t("stat.income"))} ${rm(d.has ? d.inc : 0)}, ${esc(t("stat.legendSpent"))} ${rm(d.spent)}, ${esc(t("stat.legendSaved"))} ${rm(d.saved)}" title="${esc(ll.full + " " + ll.y)}" class="relative flex-1 min-w-0 h-full flex items-end justify-center gap-1 rounded-lg transition-colors ${sel ? "bg-primary/10" : "hover:bg-surface-container-high/60"}"><span class="w-3 lg:w-4 rounded-t bg-primary transition-all duration-300" style="height:${d.has ? ph(d.inc) : 0}%"></span><span class="w-3 lg:w-4 rounded-t bg-coral transition-all duration-300" style="height:${ph(d.spent)}%"></span></button>`;
      })
      .join("");
    const dots = data
      .map((d, i) =>
        d.has
          ? `<span class="absolute w-2 h-2 rounded-full bg-secondary border-2 border-surface-container -translate-x-1/2 translate-y-1/2 pointer-events-none" style="left:${((i + 0.5) / n) * 100}%;bottom:${(d.saved / top) * 100}%"></span>`
          : "",
      )
      .join("");
    const lpts = data
      .map((d, i) =>
        d.has
          ? `${((i + 0.5) / n) * 100},${100 - (d.saved / top) * 100}`
          : null,
      )
      .filter(Boolean)
      .join(" ");
    const labels = data
      .map((d, i) => {
        const mm = +d.m.slice(5),
          y = d.m.slice(2, 4);
        return `<span class="flex-1 min-w-0 text-center font-mono text-[10px] leading-tight ${d.m === ui.view ? "text-primary font-bold" : "text-on-surface-variant"}">${mShort(mm)}${i === 0 || mm === 1 ? `<br><span class="text-[9px] opacity-70">’${y}</span>` : ""}</span>`;
      })
      .join("");
    const withData = data.filter((d) => d.has && d.spent + d.saved > 0);
    const avg = (f) =>
      withData.length
        ? withData.reduce((a, d) => a + f(d), 0) / withData.length
        : 0;
    const rate = inc > 0 ? (tt.saved / inc) * 100 : 0;
    const range = (v, label) =>
      `<button type="button" data-act="ovRange" data-v="${v}" aria-pressed="${ui.ovRange === v}" class="px-3 py-1 rounded-md font-mono text-[11px] transition-colors ${ui.ovRange === v ? "bg-surface-container text-primary font-bold shadow-sm" : "text-on-surface-variant hover:text-on-surface"}">${label}</button>`;
    const legend = (c, txt) =>
      `<span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm ${c}"></span>${txt}</span>`;

    /* spending plan */
    const planCats = spendCats()
      .filter((c) => c.budget > 0 || (tt.byCat[c.id] || 0) > 0)
      .sort((a, b) => b.budget - a.budget)
      .slice(0, 8);
    const planRows = planCats
      .map((c) => {
        const sp = tt.byCat[c.id] || 0,
          r = c.budget > 0 ? sp / c.budget : 2,
          left = c.budget - sp;
        const bar =
          r > 1 ? "bg-coral" : r >= 0.8 ? "bg-amber-400" : "bg-primary";
        return `<div class="flex flex-col gap-1.5"><div class="flex items-center justify-between gap-2 text-sm"><div class="flex items-center gap-2 min-w-0"><span class="material-symbols-outlined text-[18px] text-on-surface-variant">${c.icon}</span><span class="font-headline font-medium truncate">${esc(catName(c))}</span></div><span class="font-mono text-xs text-on-surface-variant shrink-0">${rm(sp)} / ${rm(c.budget)}</span></div>
      <div class="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden"><div class="${bar} h-full rounded-full transition-all duration-300" style="width:${Math.min(100, r * 100)}%"></div></div>
      <span class="font-mono text-[10px] text-right ${left < 0 ? "text-coral" : "text-on-surface-variant"}">${left < 0 ? t("ov.overAmt", { amt: rm(-left) }) : t("ov.leftAmt", { amt: rm(left) })}</span></div>`;
      })
      .join("");

    /* savings funds */
    const funds = S.tabung
      .slice(0, 4)
      .map((tb) => {
        const tot = tabungTotal(tb),
          p = tb.target > 0 ? Math.min(100, (tot / tb.target) * 100) : 0;
        return `<div class="flex flex-col gap-1.5"><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-2.5 min-w-0"><span class="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-secondary shrink-0"><span class="material-symbols-outlined text-[18px]">${tb.icon}</span></span><div class="min-w-0"><p class="font-headline text-sm font-semibold truncate">${esc(tb.name)}</p><p class="font-mono text-[10px] text-on-surface-variant">${rm(tot)} / ${rm(tb.target)}</p></div></div><span class="font-mono text-xs font-bold text-secondary shrink-0">${p.toFixed(0)}%</span></div>
      <div class="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden"><div class="bg-secondary h-full rounded-full transition-all duration-300" style="width:${p}%"></div></div></div>`;
      })
      .join("");
    const fundsTotal = S.tabung.reduce((a, x) => a + tabungTotal(x), 0);

    /* recent transactions */
    const recent = S.exp
      .filter((e) => ymOf(e.date) === ui.view)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 8);
    const rows = recent
      .map((e) => {
        const c = catOf(e.cat),
          sv = isSave(e),
          tb = e.tabung ? S.tabung.find((x) => x.id === e.tabung) : null;
        const [, m, d] = e.date.split("-").map(Number),
          title =
            e.note || (tb ? t("tx.saveTitle", { name: tb.name }) : catName(c));
        return `<div class="grid grid-cols-12 items-center gap-3 py-2.5 text-sm"><div class="col-span-6 flex items-center gap-2.5 min-w-0"><span class="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0 ${pal(c).tc}"><span class="material-symbols-outlined text-[17px]">${c.icon}</span></span><span class="font-headline font-medium truncate">${esc(title)}</span></div><span class="col-span-3 text-xs text-on-surface-variant truncate">${esc(catName(c))}</span><span class="col-span-1 font-mono text-[11px] text-on-surface-variant">${pad(d)} ${mShort(m)}</span><span class="col-span-2 font-mono text-sm font-semibold text-right ${sv ? "text-secondary" : ""}">${sv ? "" : "−"}${rm(e.amt)}</span></div>`;
      })
      .join("");

    const card =
      "bg-surface-container rounded-2xl border border-outline/60 p-5 shadow-sm";
    el.innerHTML = `
    <div class="flex flex-wrap items-end justify-between gap-3 pb-1">
      <div><p class="font-mono text-[10px] tracking-widest text-on-surface-variant">${t("ov.eyebrow")}</p>
        <h1 class="font-headline text-3xl font-bold tracking-tight mt-1">${t("ov.title")}</h1>
        <p class="text-sm text-on-surface-variant mt-1">${t("ov.sub")}</p></div>
      <a href="#planner" data-act="nav" data-page="planner" class="h-10 px-4 rounded-lg bg-primary text-slate-950 flex items-center gap-2 font-headline text-sm font-semibold hover:opacity-90 transition-opacity"><span class="material-symbols-outlined text-[18px]">add</span>${t("form.record")}</a>
    </div>

    <div class="grid grid-cols-2 xl:grid-cols-4 gap-4">
      <div class="rounded-2xl p-4 shadow-sm flex flex-col gap-1 min-w-0 bg-hero text-hero-fg">
        <div class="flex items-center justify-between gap-2"><span class="font-headline text-sm opacity-90">${t("bal.title")}</span><span class="font-mono text-[10px] opacity-70 uppercase">${ymShort(ui.view)}</span></div>
        <span class="font-headline text-3xl font-bold tracking-tight truncate mt-1 ${bal < 0 ? "text-[#ffb4a8]" : ""}">${bal < 0 ? "−" : ""}${rm(Math.abs(bal))}</span>
        ${spark(trend.length > 1 ? trend : [inc, inc], { cls: "text-hero-fg", zero: false, area: true })}
        <div class="grid grid-cols-2 gap-2 pt-2 mt-1 border-t border-white/15 font-mono text-[11px]"><div class="min-w-0"><span class="opacity-70 block">${t("ov.heroSpent")}</span><b class="truncate block">${rm(tt.spent)}</b></div><div class="min-w-0"><span class="opacity-70 block">${t("ov.heroSaved")}</span><b class="truncate block">${rm(tt.saved)}</b></div></div></div>
      ${kpi("south_west", t("stat.income"), rm(inc), t("ov.incomeSub", { month: ymShort(ui.view) }), sixInc, "text-primary")}
      ${kpi(
        "north_east",
        t("stat.exp"),
        rm(tt.spent),
        t("ov.spendSub", { p: usedPct.toFixed(0), amt: rm(planTotal) }),
        six.map((x) => x.spent),
        "text-coral",
      )}
      ${kpi(
        "savings",
        t("ov.netSaved"),
        rm(tt.saved),
        t("ov.saveSub", { p: rate.toFixed(1) }),
        six.map((x) => x.saved),
        "text-secondary",
      )}
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <section class="${card} xl:col-span-2 flex flex-col gap-4 min-w-0">
        <div class="flex flex-wrap items-start justify-between gap-3"><div><h2 class="font-headline text-lg font-bold">${t("ov.cashflow")}</h2><p class="text-xs text-on-surface-variant">${t("ov.cashflowSub")}</p></div>
          <div class="flex items-center gap-0.5 p-0.5 rounded-lg bg-surface-container-high">${range(3, t("ov.r3"))}${range(6, t("ov.r6"))}${range(12, t("ov.r12"))}</div></div>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-on-surface-variant">${legend("bg-primary", t("stat.income"))}${legend("bg-coral", t("stat.legendSpent"))}${legend("bg-secondary", t("stat.legendSaved"))}</div>
        <div class="pl-12 pr-1">
          <div class="relative h-52">${grid}<div class="absolute inset-0 flex items-end">${cols}</div>
            <svg class="absolute inset-0 w-full h-full text-secondary pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${lpts}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>${dots}</div>
          <div class="flex mt-2">${labels}</div></div>
        <div class="grid grid-cols-3 gap-4 pt-3 border-t border-outline/50">
          <div><p class="text-[11px] text-on-surface-variant">${t("ov.avgIncome")}</p><p class="font-headline text-lg font-bold">${rm(avg((d) => d.inc))}</p></div>
          <div class="pl-4 border-l border-outline/50"><p class="text-[11px] text-on-surface-variant">${t("ov.avgSpend")}</p><p class="font-headline text-lg font-bold">${rm(avg((d) => d.spent))}</p></div>
          <div class="pl-4 border-l border-outline/50"><p class="text-[11px] text-on-surface-variant">${t("ov.saveRate", { month: l.short })}</p><p class="font-headline text-lg font-bold">${rate.toFixed(1)}%</p></div></div>
      </section>

      <section class="${card} flex flex-col gap-4 min-w-0">
        <div class="flex items-start justify-between gap-2"><div><h2 class="font-headline text-lg font-bold">${t("ov.plan")}</h2><p class="text-xs text-on-surface-variant">${t("ov.planSub", { month: l.full })}</p></div>
          <span class="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold ${usedPct > 100 ? "bg-coral/15 text-coral" : "bg-primary/15 text-primary"}">${t("ov.used", { p: usedPct.toFixed(0) })}</span></div>
        <div class="flex flex-col gap-3.5">${planRows || `<p class="text-xs text-on-surface-variant">${t("bud.noCat")}</p>`}</div>
        <div class="flex items-center justify-between gap-2 pt-3 mt-auto border-t border-outline/50"><span class="font-mono text-xs font-semibold whitespace-nowrap">${rm(tt.spent)} / ${rm(planTotal)}</span><span class="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold whitespace-nowrap bg-surface-container-high ${planTotal - tt.spent < 0 ? "text-coral" : "text-primary"}">${planTotal - tt.spent < 0 ? t("ov.overAmt", { amt: rm(tt.spent - planTotal) }) : t("ov.leftAmt", { amt: rm(planTotal - tt.spent) })}</span></div>
      </section>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <section class="${card} xl:col-span-2 flex flex-col gap-2 min-w-0">
        <div class="flex items-center justify-between"><div><h2 class="font-headline text-lg font-bold">${t("tx.title")}</h2><p class="text-xs text-on-surface-variant">${ymShort(ui.view)}</p></div>
          <a href="#planner" data-act="nav" data-page="planner" class="text-sm font-headline font-semibold text-primary hover:underline">${t("ov.viewAll")}</a></div>
        <div class="grid grid-cols-12 gap-3 pt-2 pb-1 border-b border-outline/50 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant"><span class="col-span-6">${t("ov.colName")}</span><span class="col-span-3">${t("ov.colCat")}</span><span class="col-span-1">${t("ov.colDate")}</span><span class="col-span-2 text-right">${t("ov.colAmt")}</span></div>
        <div class="flex flex-col divide-y divide-outline/40">${rows || `<p class="text-sm text-on-surface-variant py-6 text-center">${t("tx.emptyTitle")}</p>`}</div>
      </section>
      <section class="${card} flex flex-col gap-4 min-w-0">
        <div class="flex items-start justify-between gap-2"><div><h2 class="font-headline text-lg font-bold">${t("ov.goals")}</h2><p class="text-xs text-on-surface-variant">${t("ov.goalsSub")}</p></div>
          <a href="#statistik" data-act="nav" data-page="statistik" data-tab="save" class="text-sm font-headline font-semibold text-primary hover:underline">${t("ov.manage")}</a></div>
        <div class="flex flex-col gap-4">${funds || `<p class="text-xs text-on-surface-variant">${t("stat.noTabung")}</p>`}</div>
        <div class="flex items-center justify-between pt-3 mt-auto border-t border-outline/50"><span class="text-xs text-on-surface-variant">${t("ov.goalsTotal")}</span><span class="font-headline text-lg font-bold">${rm(fundsTotal)}</span></div>
      </section>
    </div>`;
  }

  Object.assign(FP, { renderOverview });
})();
