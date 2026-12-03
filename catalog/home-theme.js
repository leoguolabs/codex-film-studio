// Resolve the palette before the homepage styles are painted.
(() => {
  const key = 'film-studio-home-theme';
  const system = matchMedia('(prefers-color-scheme: light)');
  let preference;
  try { preference = localStorage.getItem(key); } catch { /* Storage is optional. */ }

  function applyTheme() {
    const theme = ['light', 'dark'].includes(preference) ? preference : system.matches ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#f6f3eb' : '#161a18';
    const toggle = document.querySelector('.theme-toggle');
    if (toggle) {
      const zh = document.documentElement.lang.startsWith('zh');
      toggle.setAttribute('aria-pressed', String(theme === 'light'));
      toggle.setAttribute('aria-label', zh ? '浅色主题' : 'Light theme');
      toggle.title = theme === 'light'
        ? (zh ? '切换到深色主题' : 'Switch to dark theme')
        : (zh ? '切换到浅色主题' : 'Switch to light theme');
    }
  }

  applyTheme();
  system.addEventListener('change', applyTheme);
  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.theme-toggle');
    applyTheme();
    toggle.hidden = false;
    new MutationObserver(applyTheme).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
    toggle.addEventListener('click', () => {
      preference = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem(key, preference); } catch { /* Keep the choice for this visit. */ }
      applyTheme();
    });
  });
})();
