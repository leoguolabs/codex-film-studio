// Traditional Chinese uses the same player and media as the Chinese edition.
(() => {
  const {original, traditional, library, traditionalEdition} = document.currentScript.dataset;
  const address = new URL(location.href);
  const isTraditional = traditionalEdition !== undefined;
  const switcher = '[data-lang], [data-language], a[hreflang][href*="lang="]';
  const base = new URL(library, location.origin);

  function editionURL(path, language) {
    const url = new URL(path, location.origin);
    url.search = location.search;
    url.hash = location.hash;
    if (language) url.searchParams.set('lang', language);
    else url.searchParams.delete('lang');
    return url;
  }

  if (!isTraditional && /^zh-(?:hant|tw|hk|mo)$/i.test(address.searchParams.get('lang') ?? '')) {
    location.replace(editionURL(traditional));
    return;
  }

  if (isTraditional) {
    // The generated player copy uses the existing zh branch for playback,
    // captions and edition selection. The document declares its own locale.
    history.replaceState(history.state, '', editionURL(traditional, 'zh'));
  }

  function updateLinks() {
    const option = document.querySelector('[data-traditional-language]');
    if (option) option.href = editionURL(traditional);
    if (!isTraditional) return;
    document.documentElement.lang = 'zh-Hant';
    const homePath = base.pathname.replace(/zh-hant\/$/, '');
    for (const link of document.querySelectorAll('a[href]')) {
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || link.matches(switcher)) continue;
      if (url.pathname === homePath || url.pathname === homePath + 'index.html') {
        url.pathname = base.pathname;
        if (base.searchParams.has('lang')) url.searchParams.set('lang', base.searchParams.get('lang'));
        else url.searchParams.delete('lang');
        link.href = url;
      } else if (url.pathname.endsWith('.html') && url.pathname.startsWith(homePath + 'styles/') &&
                 url.searchParams.get('lang') === 'zh' && url.pathname !== location.pathname) {
        url.searchParams.set('lang', 'zh-Hant');
        link.href = url;
      }
    }
    for (const control of document.querySelectorAll(switcher)) {
      const language = control.dataset.lang || control.dataset.language || control.hreflang || control.lang;
      if (language === 'zh' || language === 'zh-CN') {
        control.removeAttribute('aria-current');
        if (control.hasAttribute('aria-pressed')) control.setAttribute('aria-pressed', 'false');
      }
    }
  }

  document.addEventListener('DOMContentLoaded', updateLinks);
  window.addEventListener('load', updateLinks);
  document.addEventListener('click', event => {
    const option = event.target.closest('[data-traditional-language]');
    if (option) {
      option.href = editionURL(traditional);
      if (isTraditional) event.preventDefault();
      try { localStorage.setItem('film-studio-language', 'zh-Hant'); } catch {}
      return;
    }
    if (!isTraditional) return;
    const control = event.target.closest(switcher);
    const code = control?.dataset.lang || control?.dataset.language || control?.hreflang || control?.lang;
    if (!['en', 'zh', 'zh-CN', 'ja', 'hi'].includes(code)) return;
    const language = code === 'zh-CN' ? 'zh' : code;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(editionURL(original, language));
  }, true);
})();
