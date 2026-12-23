(() => {
'use strict';
const FP = window.FP;
const { $, LANGS, S, esc, t } = FP;

/* ---------- render: tetapan ---------- */
const ON = 'bg-surface-container-highest text-primary border border-primary/30 font-semibold shadow-sm';
const OFF = 'border border-transparent text-on-surface-variant hover:text-on-surface font-medium';

function renderSettings() {
  const on = S.settings.alert80;
  const b = $('toggleAlert');
  b.setAttribute('aria-checked', String(on));
  b.className = 'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 shadow-inner transition-colors duration-200 ' + (on ? 'bg-primary' : 'bg-surface-container-highest');
  $('knobAlert').className = 'pointer-events-none inline-block h-5 w-5 rounded-full bg-background shadow-md transition duration-200 ' + (on ? 'translate-x-5' : 'translate-x-0');

  const themes = [['dark', 'dark_mode'], ['light', 'light_mode'], ['auto', 'brightness_auto']];
  $('themeBtns').innerHTML = themes.map(([id, icon]) => `<button type="button" data-act="theme" data-v="${id}" aria-pressed="${S.settings.theme === id}" class="py-2 px-2 rounded-md font-mono text-xs flex items-center justify-center gap-1.5 transition-all ${S.settings.theme === id ? ON : OFF}"><span class="material-symbols-outlined text-[15px]">${icon}</span><span class="uppercase">${t('theme.' + id)}</span></button>`).join('');
  $('langBtns').innerHTML = LANGS.map(l => `<button type="button" data-act="lang" data-v="${l.id}" lang="${l.html}" aria-pressed="${S.settings.lang === l.id}" class="py-2 px-3 rounded-md text-sm flex items-center justify-center transition-all ${S.settings.lang === l.id ? ON : OFF}">${esc(l.label)}</button>`).join('');
}

Object.assign(FP, { renderSettings });
})();
