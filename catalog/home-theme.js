// Resolve the palette before the homepage styles are painted.
(() => {
  const key = 'film-studio-home-theme';
  const system = matchMedia('(prefers-color-scheme: light)');
  let preference;
  try { preference = localStorage.getItem(key); } catch { /* Storage is optional. */ }

  const labels = {
    en: { label: 'Light theme', toDark: 'Switch to dark theme', toLight: 'Switch to light theme' },
    zh: { label: '浅色主题', toDark: '切换到深色主题', toLight: '切换到浅色主题' },
    'zh-Hant': { label: '淺色主題', toDark: '切換至深色主題', toLight: '切換至淺色主題' },
    ja: { label: 'ライトテーマ', toDark: 'ダークテーマに切り替え', toLight: 'ライトテーマに切り替え' },
    hi: { label: 'लाइट थीम', toDark: 'डार्क थीम पर स्विच करें', toLight: 'लाइट थीम पर स्विच करें' },
  };

  function currentLang() {
    const lang = (document.documentElement.lang || '').toLowerCase();
    if (/^zh-(?:hant|tw|hk|mo)/.test(lang)) return 'zh-Hant';
    if (lang.startsWith('zh')) return 'zh';
    if (lang.startsWith('ja')) return 'ja';
    if (lang.startsWith('hi')) return 'hi';
    return 'en';
  }

  function applyTheme() {
    const theme = ['light', 'dark'].includes(preference) ? preference : system.matches ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#f6f3eb' : '#161a18';
    const toggle = document.querySelector('.theme-toggle');
    if (toggle) {
      const copy = labels[currentLang()];
      toggle.setAttribute('aria-pressed', String(theme === 'light'));
      toggle.setAttribute('aria-label', copy.label);
      toggle.title = theme === 'light' ? copy.toDark : copy.toLight;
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
