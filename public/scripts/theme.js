(() => {
  let saved = null;
  try { saved = localStorage.getItem('studypath-theme'); } catch { /* Storage may be disabled. */ }
  const systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = saved === 'dark' || (!saved && systemDark) ? 'dark' : 'light';
})();
