(() => {
  "use strict";
  const FP = window.FP;
  const {
    $,
    S,
    pal,
    catName,
    esc,
    incomeFor,
    num,
    persist,
    rm,
    setIncome,
    spendCats,
    t,
    totals,
    ui,
    ymShort,
    curYM,
  } = FP;

  const CAT_ICONS = [
    "restaurant",
    "receipt_long",
    "directions_car",
    "shopping_bag",
    "movie",
    "local_hospital",
    "school",
    "home",
    "pets",
    "sell",
    "savings",
    "flight",
  ];

  /* Text typed in a live field. Kept so the field is not reformatted while the page redraws. */
  let draft = null;

  /* ---------- render: belanjawan ---------- */
  function catRow(c, tt) {
    const spent = tt.byCat[c.id] || 0,
      left = c.budget - spent;
    const r = c.budget > 0 ? spent / c.budget : spent > 0 ? 2 : 0;
    const pc = pal(c),
      bar = r > 1 ? "bg-red-400" : r >= 0.8 ? "bg-amber-400" : pc.bg;
    const name = esc(catName(c));
    const val =
      draft && draft.sel === `[data-budget="${c.id}"]`
        ? esc(draft.val)
        : c.budget;
    const editing = ui.editingCat === c.id;
    const head = editing
      ? `<input id="editCatName" type="text" maxlength="24" value="${esc(catName(c))}" aria-label="${t("bud.nameLabel")}" class="flex-1 min-w-0 bg-surface-container-lowest border border-primary/60 rounded-lg px-3 py-1.5 text-sm text-white">`
      : `<p class="font-display text-sm font-semibold text-white tracking-tight truncate">${name}</p><p class="font-mono text-[11px] text-on-surface-variant">${rm(spent)} / ${rm(c.budget)}</p>`;
    const panel = editing
      ? `
      <div class="mt-3 pt-3 border-t border-outline/40 flex flex-col gap-2.5">
        <span class="font-display text-[10px] uppercase tracking-wider text-on-surface-variant">${t("bud.icon")}</span>
        <div class="grid grid-cols-6 gap-1.5">${CAT_ICONS.map((i) => `<button type="button" data-act="catIcon" data-v="${i}" aria-pressed="${ui.editIcon === i}" class="h-9 rounded-lg flex items-center justify-center border transition-colors ${ui.editIcon === i ? "bg-primary/15 border-primary text-primary" : "bg-surface-container-lowest border-outline/50 text-on-surface-variant hover:text-white"}"><span class="material-symbols-outlined text-[18px]">${i}</span></button>`).join("")}</div>
        <p id="editCatErr" class="font-mono text-[11px] text-error min-h-[14px]" role="alert"></p>
        <div class="flex gap-2"><button type="button" data-act="catEditOk" class="flex-1 py-2 rounded-lg bg-primary text-slate-950 font-display text-xs font-bold uppercase tracking-wider">${t("bud.saveEdit")}</button><button type="button" data-act="catEditCancel" class="px-4 py-2 text-slate-400 font-display text-xs uppercase">${t("bud.cancel")}</button></div>
      </div>`
      : "";
    return `<div class="p-3 rounded-lg bg-surface-container-low/60 border ${editing ? "border-primary/50" : "border-outline/30"}" data-cat="${c.id}">
      <div class="flex items-center justify-between mb-2 gap-3">
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <div class="relative w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${pc.tc}"><span class="absolute inset-0 rounded-xl ${pc.bg} opacity-15"></span><span class="relative material-symbols-outlined text-[20px]">${editing && ui.editIcon ? ui.editIcon : c.icon}</span></div>
          <div class="min-w-0 flex-1">${head}</div>
        </div>
        <span class="font-mono text-sm font-semibold tracking-tight shrink-0 ${left < 0 ? "text-red-400" : "text-emerald-400"}">${left < 0 ? "−" : ""}${rm(Math.abs(left))}</span>
      </div>
      <div class="w-full bg-surface-container-lowest h-1.5 rounded-full overflow-hidden border border-outline/20"><div class="${bar} h-full rounded-full transition-all duration-300" style="width:${Math.min(100, r * 100)}%"></div></div>
      <div class="flex items-center justify-between gap-2 mt-2.5">
        <span class="font-mono text-[10px] uppercase tracking-wide ${r > 1 ? "text-red-400" : "text-on-surface-variant"}">${r > 1 ? t("bud.usedOver") : t("bud.used", { p: (r * 100).toFixed(0) })}</span>
        <div class="flex items-center gap-1.5">
          <span class="font-mono text-[11px] text-on-surface-variant">${t("bud.limit")} RM</span>
          <input type="text" inputmode="decimal" data-budget="${c.id}" value="${val}" aria-label="${esc(t("bud.limitAria", { name: catName(c) }))}" class="w-20 text-right bg-surface-container border border-outline/60 rounded px-2 py-1 font-mono text-xs font-semibold text-white focus:border-primary">
          <button type="button" data-act="catEdit" data-id="${c.id}" aria-label="${esc(t("bud.editAria", { name: catName(c) }))}" class="w-7 h-7 flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded transition-colors"><span class="material-symbols-outlined text-[16px]">edit</span></button>
          <button type="button" data-act="delCat" data-id="${c.id}" aria-label="${esc(t("bud.delAria", { name: catName(c) }))}" class="w-7 h-7 flex items-center justify-center text-on-surface-variant hover:text-red-400 hover:bg-red-950/30 rounded transition-colors"><span class="material-symbols-outlined text-[16px]">delete</span></button>
        </div>
      </div>${panel}
    </div>`;
  }

  function renderBudget() {
    // remember which live field has focus so typing is not interrupted by the redraw
    const a = document.activeElement;
    let keep = null;
    if (
      a &&
      a.closest &&
      a.closest("#page-belanjawan") &&
      (a.hasAttribute("data-budget") || a.id === "cfgIncome")
    ) {
      keep = {
        sel: a.id
          ? "#" + a.id
          : `[data-budget="${a.getAttribute("data-budget")}"]`,
        val: a.value,
        s: a.selectionStart,
        e: a.selectionEnd,
      };
      draft = keep;
    } else draft = null;

    const inc = incomeFor(ui.view),
      tt = totals(ui.view);
    const alloc = S.cats.reduce((x, c) => x + c.budget, 0);
    const pct = inc > 0 ? (alloc / inc) * 100 : 0;
    const free = inc - alloc;
    const nSpend = spendCats().length,
      nSave = S.cats.length - nSpend;
    const flt = ui.filter;
    const tab = (id, label, n) =>
      `<button type="button" data-act="filter" data-f="${id}" class="px-3.5 py-1.5 rounded-lg font-display text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 ${flt === id ? "bg-primary text-slate-950 font-semibold" : "bg-surface-container border border-outline/60 text-on-surface-variant hover:text-white font-medium"}"><span>${label}</span><span class="text-[10px] ${flt === id ? "bg-slate-950/20" : "bg-surface-container-high"} px-1.5 rounded-full">${n}</span></button>`;
    const cats = S.cats.filter(
      (c) =>
        flt === "all" ||
        (flt === "save" ? c.kind === "save" : c.kind !== "save"),
    );
    const rows =
      cats.map((c) => catRow(c, tt)).join("") ||
      `<p class="text-xs text-slate-400 p-2">${t("bud.noCat")}</p>`;
    const addRow = ui.addingCat
      ? `<div class="flex items-center gap-2 mt-1"><input id="newCatName" type="text" maxlength="24" placeholder="${t("bud.catName")}" aria-label="${t("bud.catNameAria")}" class="flex-1 min-w-0 bg-surface-container-low border border-primary/60 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600"><button type="button" data-act="catOk" class="px-3 py-2 rounded-lg bg-primary text-slate-950 font-display text-xs font-bold uppercase">${t("bud.add")}</button><button type="button" data-act="catCancel" class="px-2 py-2 text-slate-400 text-xs font-display uppercase">${t("bud.cancel")}</button></div>`
      : `<button type="button" data-act="catAdd" class="w-full py-2.5 mt-1 rounded-lg bg-surface-container-low hover:bg-surface-container-high border border-dashed border-outline/80 hover:border-primary/60 flex items-center justify-center gap-2 text-on-surface-variant hover:text-white transition-all text-xs font-display uppercase tracking-wider"><span class="material-symbols-outlined text-[16px]">add</span><span>${t("bud.addCat")}</span></button>`;
    const incVal = draft && draft.sel === "#cfgIncome" ? esc(draft.val) : inc;

    $("page-belanjawan").innerHTML = `
    <section class="rounded-2xl p-4 text-hero-fg" style="background:linear-gradient(135deg,#1C7A5C 0%,#0B3B2C 75%)">
      <div class="flex items-center justify-between"><span class="text-[13px] font-semibold opacity-80">${t("bud.capacity")}</span><span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${alloc > inc ? "bg-coral text-hero-fg" : "bg-lime text-[#0B3B2C]"}">${t("bud.allocated", { p: pct.toFixed(1) })}</span></div>
      <div id="budAlloc" class="font-headline text-3xl font-extrabold tracking-tight mt-1 truncate">${rm(alloc)}</div>
      <div class="text-xs opacity-80 mt-0.5">${t("bud.of", { amt: rm(inc) })}</div>
      <div class="mt-3 h-1.5 w-full rounded-full overflow-hidden" style="background:rgba(255,255,255,.22)"><div class="h-full rounded-full ${alloc > inc ? "bg-coral" : "bg-lime"} transition-all duration-300" style="width:${Math.min(100, pct)}%"></div></div>
      <div class="mt-2.5 text-xs opacity-90">${free < 0 ? t("bud.freeOver") : t("bud.unassigned")} <b id="budFree" class="${free < 0 ? "text-[#FCA5A5]" : "text-lime"}">${free < 0 ? "−" : ""}${rm(Math.abs(free))}</b></div>
    </section>
    <div class="flex items-center gap-2 overflow-x-auto pb-1">${tab("all", t("bud.all"), S.cats.length)}${tab("exp", t("bud.exp"), nSpend)}${tab("save", t("bud.save"), nSave)}</div>
    <section class="flex flex-col">
      <div class="flex items-center justify-between mb-2.5 px-1"><h2 class="font-display text-[11px] font-semibold uppercase text-on-surface-variant tracking-wider">${t("bud.current")}</h2><span class="font-display text-[11px] font-semibold uppercase text-on-surface-variant tracking-wider">${t("bud.available")}</span></div>
      <div class="bg-surface-container rounded-xl p-2.5 border border-outline/70 shadow-lg flex flex-col gap-2">${rows}${addRow}</div>
      <p class="font-mono text-[10px] text-on-surface-variant px-1 mt-2 flex items-center gap-1"><span class="material-symbols-outlined text-[12px] text-primary">check_circle</span>${t("bud.autoNote")}</p>
    </section>
    <section class="flex flex-col">
      <div class="flex items-center justify-between mb-2.5 px-1"><h2 class="font-display text-[11px] font-semibold uppercase text-on-surface-variant tracking-wider">${t("bud.config")}</h2></div>
      <div class="bg-surface-container rounded-xl p-4 border border-outline/70 shadow-lg flex flex-col gap-1.5">
        <label for="cfgIncome" class="font-display text-[11px] uppercase tracking-wider text-on-surface-variant">${t("bud.income", { month: ymShort(ui.view) })}</label>
        <div class="flex items-center bg-surface-container-low border border-outline/60 focus-within:border-primary/80 rounded-lg px-3 py-2 transition-all">
          <span class="font-mono text-xs text-on-surface-variant mr-2">RM</span>
          <input id="cfgIncome" type="text" inputmode="decimal" value="${incVal}" class="w-full bg-transparent font-mono text-sm font-semibold text-white">
        </div>
        <label class="flex items-center gap-2 text-xs text-on-surface-variant mt-1.5 cursor-pointer"><input id="cfgFwd" type="checkbox" class="accent-primary w-4 h-4" ${ui.fwd === undefined ? (ui.view >= curYM ? "checked" : "") : ui.fwd ? "checked" : ""}>${t("bud.fwd")}</label>
      </div>
    </section>`;

    if (ui.addingCat) {
      const i = $("newCatName");
      if (i) i.focus();
    }
    if (ui.editingCat && !keep) {
      const i = $("editCatName");
      if (i) {
        i.focus();
        i.setSelectionRange(i.value.length, i.value.length);
      }
    }
    if (keep) {
      const el = document.querySelector("#page-belanjawan " + keep.sel);
      if (el) {
        el.focus();
        try {
          el.setSelectionRange(keep.s, keep.e);
        } catch (e) {
          /* ignore */
        }
      }
    }
  }

  /* ---------- live edits: the page redraws as the number is typed ---------- */
  function onBudgetInput(input) {
    const c = S.cats.find((x) => x.id === input.getAttribute("data-budget")),
      n = num(input.value);
    if (!c || !(n >= 0)) return;
    c.budget = n;
    persist();
    FP.renderAll();
  }
  function onIncomeInput(input) {
    const v = num(input.value);
    if (!(v >= 0)) return;
    const f = $("cfgFwd");
    ui.fwd = f ? f.checked : ui.view >= curYM;
    setIncome(ui.view, v, ui.fwd);
    persist();
    FP.renderAll();
  }

  Object.assign(FP, { CAT_ICONS, onBudgetInput, onIncomeInput, renderBudget });
})();
