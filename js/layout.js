(() => {
  "use strict";
  const FP = window.FP;
  const {
    $,
    MIN_YEAR,
    PAGES,
    curYM,
    daysIn,
    mShort,
    monthsWithData,
    now,
    pad,
    persist,
    t,
    todayStr,
    ui,
    ymShort,
  } = FP;

  /* ---------- render: header, month picker & nav ---------- */
  function renderHeader() {
    $("monthLabel").textContent = ymShort(ui.view);
    const badge = $("dayBadge");
    if (ui.view === curYM) {
      $("dayBadgeText").textContent = t("day.badge", {
        d: now.getDate(),
        n: daysIn(curYM),
      });
      badge.classList.remove("hidden");
      badge.classList.add("inline-flex");
    } else {
      badge.classList.add("hidden");
      badge.classList.remove("inline-flex");
    }
  }

  /* Year stepper + a grid of 12 months. A dot marks months that already have records. */
  function renderMonthMenu() {
    const y = ui.pickYear,
      has = monthsWithData(),
      maxY = +curYM.slice(0, 4) + 5;
    const step = (d, icon, aria, dis) =>
      `<button type="button" data-act="pyear" data-d="${d}" aria-label="${t(aria)}" ${dis ? "disabled" : ""} class="w-8 h-8 rounded-lg border border-outline/60 flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary/50 disabled:opacity-30 disabled:pointer-events-none"><span class="material-symbols-outlined text-[18px]">${icon}</span></button>`;
    let grid = "";
    for (let m = 1; m <= 12; m++) {
      const ym = y + "-" + pad(m),
        sel = ym === ui.view,
        cur = ym === curYM;
      grid += `<button type="button" data-act="month" data-ym="${ym}" aria-pressed="${sel}" class="relative py-2.5 rounded-lg font-mono text-xs uppercase tracking-wide transition-colors ${sel ? "bg-primary text-slate-950 font-semibold" : cur ? "border border-primary/50 text-primary" : "text-slate-300 hover:bg-surface-container-high"}">${mShort(m)}${has.has(ym) ? `<span title="${t("pick.hasData")}" class="absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${sel ? "bg-slate-950" : "bg-primary"}"></span>` : ""}</button>`;
    }
    $("monthMenu").innerHTML = `<div class="p-3">
    <div class="flex items-center justify-between mb-2.5">${step(-1, "chevron_left", "pick.prevYear", y <= MIN_YEAR)}<span class="font-display font-semibold text-sm tabular-nums">${y}</span>${step(1, "chevron_right", "pick.nextYear", y >= maxY)}</div>
    <div class="grid grid-cols-3 gap-1.5">${grid}</div>
    <button type="button" data-act="thisMonth" class="mt-2.5 w-full py-2 rounded-lg border border-outline/60 text-xs font-display font-semibold text-primary hover:bg-primary/10 transition-colors">${t("pick.today")}</button></div>`;
  }

  function renderNav() {
    $("nav").innerHTML =
      '<div class="pointer-events-auto mx-9 mb-5 max-w-sm sm:mx-auto h-14 rounded-full bg-[#0B0B0C] shadow-2xl flex items-center justify-around px-2">' +
      PAGES.filter((p) => !p.desktopOnly)
        .map((p) => {
          const on = p.id === ui.page;
          return `<a href="#${p.id}" data-act="nav" data-page="${p.id}" aria-label="${t(p.key)}" ${on ? 'aria-current="page"' : ""} class="w-11 h-11 rounded-full flex items-center justify-center transition-colors ${on ? "bg-lime text-[#0B2E24]" : "text-[#C9D1CD] hover:text-white"}"><span class="material-symbols-outlined text-[22px]" style="font-variation-settings:'FILL' ${on ? 1 : 0}, 'wght' 400">${p.icon}</span></a>`;
        })
        .join("") +
      "</div>";
  }

  /* Desktop sidebar: brand, every page, and a small budget check at the bottom. */
  function renderSidebar() {
    const sb = $("sidebar");
    if (!sb) return;
    const spend = FP.spendCats().reduce((a, c) => a + c.budget, 0),
      tt = FP.totals(ui.view);
    const p = spend > 0 ? (tt.spent / spend) * 100 : 0,
      left = spend - tt.spent;
    sb.innerHTML = `
    <div class="flex items-center gap-3 px-1"><div class="w-10 h-10 rounded-xl bg-primary text-slate-950 flex items-center justify-center"><span class="material-symbols-outlined text-[22px]">account_balance_wallet</span></div>
      <div class="flex flex-col"><span class="font-headline text-lg font-bold leading-tight">Finance Planner</span><span class="font-mono text-[9px] tracking-widest text-on-surface-variant">${t("ov.workspace")}</span></div></div>
    <nav class="flex flex-col gap-1" aria-label="Menu">${PAGES.map((pg) => {
      const on = pg.id === ui.page;
      return `<a href="#${pg.id}" data-act="nav" data-page="${pg.id}" ${on ? 'aria-current="page"' : ""} class="flex items-center gap-3 h-10 px-3 rounded-lg font-headline text-sm transition-colors ${on ? "bg-primary/10 text-primary font-semibold shadow-[inset_3px_0_0_rgb(var(--primary))]" : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"}"><span class="material-symbols-outlined text-[20px]">${pg.icon}</span>${t(pg.key)}</a>`;
    }).join("")}</nav>
    <div class="mt-auto rounded-xl bg-surface-container-low border border-outline/60 p-3.5 flex flex-col gap-2">
      <div class="flex items-center gap-2"><span class="material-symbols-outlined text-[18px] text-primary">verified</span><span class="font-headline text-sm font-semibold">${t("ov.check")}</span></div>
      <span class="font-headline text-lg font-bold ${left < 0 ? "text-coral" : ""}">${left < 0 ? t("ov.overAmt", { amt: FP.rm(-left) }) : t("ov.leftAmt", { amt: FP.rm(left) })}</span>
      <div class="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden"><div class="${p > 100 ? "bg-coral" : "bg-primary"} h-full rounded-full transition-all duration-300" style="width:${Math.min(100, p)}%"></div></div>
      <span class="font-mono text-[10px] text-on-surface-variant">${t("ov.checkSub", { p: p.toFixed(0) })}</span></div>`;
  }

  /* ---------- master render ---------- */
  function showPage() {
    document.querySelectorAll("[data-page]").forEach((el) => {
      if (el.tagName === "A") return;
      el.classList.toggle("hidden", el.getAttribute("data-page") !== ui.page);
    });
  }
  function renderAll() {
    renderHeader();
    renderNav();
    renderSidebar();
    renderMonthMenu();
    showPage();
    FP.renderBalance();
    FP.renderPills();
    FP.renderTx();
    FP.renderOverview();
    FP.renderBudget();
    FP.renderStats();
    FP.renderSettings();
  }
  /* Save, redraw, and report whether the data reached localStorage. */
  function commit() {
    const ok = persist();
    renderAll();
    return ok;
  }

  /* Jump to another month (any year) and point the date field at it. */
  function setView(ym) {
    ui.view = ym;
    ui.editingIncome = false;
    ui.pickYear = +ym.slice(0, 4);
    $("dateInput").value =
      ym === curYM
        ? todayStr
        : ym + "-" + pad(Math.min(now.getDate(), daysIn(ym)));
    renderAll();
  }

  Object.assign(FP, {
    commit,
    renderAll,
    renderHeader,
    renderMonthMenu,
    renderNav,
    renderSidebar,
    setView,
    showPage,
  });
})();
