(() => {
  "use strict";
  const FP = window.FP;
  const { S, persist } = FP;

  /* ---------- theme: 'dark' | 'light' | 'auto' ---------- */
  const mq = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;
  function resolveTheme() {
    const th = S.settings.theme;
    if (th === "auto") return mq && !mq.matches ? "light" : "dark";
    return th === "light" ? "light" : "dark";
  }
  function applyTheme() {
    const mode = resolveTheme();
    document.documentElement.classList.toggle("light", mode === "light");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta)
      meta.setAttribute("content", mode === "light" ? "#b7d8cc" : "#0a1411");
  }
  function setTheme(th) {
    S.settings.theme = th;
    persist();
    applyTheme();
    FP.renderSettings();
  }
  if (mq && mq.addEventListener)
    mq.addEventListener("change", () => {
      if (S.settings.theme === "auto") applyTheme();
    });

  Object.assign(FP, { applyTheme, setTheme });
})();
