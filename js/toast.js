(() => {
'use strict';
const FP = window.FP;
const { $ } = FP;

/* ---------- toast: type is 'success' | 'warn' | 'error' ---------- */
const LOOK = {
  success: { icon: 'check_circle', box: 'border-primary/40', ic: 'text-primary' },
  warn:    { icon: 'warning',      box: 'border-amber-400/60', ic: 'text-amber-400' },
  error:   { icon: 'error',        box: 'border-error/70', ic: 'text-error' }
};
let toastTimer = null, toastFn = null;
function toast(msg, opts) {
  opts = opts || {};
  const look = LOOK[opts.type] || LOOK.success;
  const t = $('toast'), ic = $('toastIcon'), btn = $('toastAction');
  $('toastMsg').textContent = msg;
  ic.textContent = look.icon;
  ic.className = 'material-symbols-outlined text-[18px] shrink-0 ' + look.ic;
  t.className = 'fixed left-1/2 -translate-x-1/2 bottom-24 lg:bottom-8 z-[60] px-4 py-2.5 bg-surface-container-highest border text-on-surface rounded-xl text-xs font-medium shadow-2xl transition-opacity duration-300 flex items-center gap-3 max-w-[92vw] opacity-100 ' + look.box;
  t.setAttribute('role', opts.type === 'error' ? 'alert' : 'status');
  toastFn = opts.fn || null;
  btn.textContent = opts.label || '';
  btn.classList.toggle('hidden', !opts.fn);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hide, opts.fn || opts.type === 'error' || opts.type === 'warn' ? 6000 : 2800);
}
function hide() {
  const t = $('toast');
  t.classList.add('opacity-0', 'pointer-events-none');
  t.classList.remove('opacity-100');
}
function runToastAction() { const f = toastFn; toastFn = null; hide(); if (f) f(); }

Object.assign(FP, { runToastAction, toast });
})();
