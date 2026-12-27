// Keep the selected interface language across legacy showcase players and their companion pages.
(() => {
  const {original, traditional, library, traditionalEdition} = document.currentScript.dataset;
  const address = new URL(location.href);
  const isTraditional = traditionalEdition !== undefined;
  const switcher = '[data-lang], [data-language], a[hreflang][href*="lang="]';
  const base = new URL(library, location.origin);

  const ownsMenu = document.currentScript.hasAttribute('data-menu');
  const languages = ['en', 'zh', 'ja', 'hi', 'zh-Hant'];
  const chosen = address.searchParams.get('lang');
  if (ownsMenu) {
    document.documentElement.lang = isTraditional ? 'zh-Hant' : languages.includes(chosen) ? chosen : 'en';
  }

  // Older released programmes and companion pages supply some labels in English
  // or Simplified Chinese only. Limit substitutions to this exhibit's listed copy.
  const rows = JSON.parse(document.getElementById('showcase-copy').textContent);
  const lookup = new Map();
  const normalize = value => value.trim().replace(/\s+/g, ' ');
  // Older printed credits sometimes put the English and Chinese on one line.
  const englishLabel = value => value.split(/\s+[\/／·]\s+(?=[\u3400-\u9fff])|(?<=\.)\s+(?=[\u3400-\u9fff])/u)[0];
  for (const [source, words] of Object.entries(rows)) {
    const en = englishLabel(source);
    const values = [en, ...words];
    lookup.set(source, values);
    if (!lookup.has(en)) lookup.set(en, values);
    for (const chinese of [words[0], words[3]]) {
      if (chinese && !lookup.has(chinese)) lookup.set(chinese, values);
    }
  }
  const attributes = ['aria-label', 'alt', 'title', 'placeholder'];
  const originals = new WeakMap();
  const skip = 'script,style,svg,code,pre,textarea,[contenteditable],[data-showcase-menu] a,[data-lang],[data-language],[data-original-transcript],#transcript ol,#transcript-content,[lang="en"]:not(html),[translate="no"]';

  function localize(node, attribute, locale) {
    const raw = attribute ? node.getAttribute(attribute) : node.data;
    if (!raw) return;
    const text = normalize(raw);
    const saved = originals.get(node)?.get(attribute);
    const row = saved?.last === raw ? saved.row : lookup.get(text) ?? lookup.get(englishLabel(text));
    if (!row) return;
    const target = row[locale];
    if (!target || (text === target && !saved)) return;
    const value = raw.replace(/\S[\s\S]*\S|\S/, () => target);
    if (value === raw) return;
    if (!originals.has(node)) originals.set(node, new Map());
    originals.get(node).set(attribute, {row, last: value});
    if (attribute) node.setAttribute(attribute, value);
    else node.data = value;
  }

  function apply(root, locale) {
    if (root.nodeType === Node.TEXT_NODE) {
      const parent = root.parentElement;
      if (!parent || parent.closest(skip)) return;
      if (parent.closest('[id*="transcript" i], .transcript') && !parent.closest('summary')) return;
      localize(root, '', locale);
      return;
    }
    if (!(root instanceof Element) || root.closest(skip)) return;
    for (const key of attributes) localize(root, key, locale);
    for (const child of root.childNodes) apply(child, locale);
  }

  const currentCode = () => {
    if (isTraditional) return 'zh-Hant';
    const code = document.documentElement.lang.split('-')[0];
    return languages.includes(code) ? code : 'en';
  };
  // Frame counters and shot menus combine translated labels with live values.
  window.studioShowcaseText = source => lookup.get(source)?.[languages.indexOf(currentCode())] ?? source;
  const homePath = base.pathname.replace(/zh-hant\/$/, '');
  function localizeLink(link, code) {
    if (link.matches(switcher + ',[data-traditional-language],[data-showcase-option]') ||
        link.getAttribute('href').startsWith('#') || link.hasAttribute('download')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin) return;
    const path = url.pathname.replace(/index\.html$/, '');
    const homePaths = ['', 'zh/', 'zh-hant/', 'ja/', 'hi/'];
    if (homePaths.some(suffix => homePath + suffix === path)) {
      if (base.searchParams.has('lang')) {
        url.pathname = homePath;
        url.searchParams.set('lang', code);
      } else {
        url.pathname = homePath + (code === 'en' ? '' : code.toLowerCase() + '/');
        url.searchParams.delete('lang');
      }
    } else if (url.pathname.startsWith(homePath + 'styles/') && /(?:\.html|\/)$/.test(url.pathname)) {
      if (!base.searchParams.has('lang') && /\/(?:studio|showcase)\/(?:index\.html)?$/.test(url.pathname)) {
        url.pathname = path;
        url.searchParams.delete('v');
      }
      if (code === 'en') url.searchParams.delete('lang');
      else url.searchParams.set('lang', code);
    } else return;
    if (link.href !== url.href) link.href = url;
  }

  // Keep the original buttons and their player-specific handlers. The same
  // select works in narrow fixed-height mastheads and in translated editions.
  function compactLanguages() {
    const traditionalLink = document.querySelector('[data-traditional-language]');
    const group = traditionalLink?.parentElement ?? document.querySelector('[data-showcase-menu]');
    if (!group) return;
    const choices = new Map();
    for (const option of group.querySelectorAll('button,a')) {
      const code = option === traditionalLink ? 'zh-Hant' : option.dataset.showcaseOption
        || option.dataset.lang || option.dataset.language || option.hreflang || option.lang;
      choices.set(code === 'zh-CN' ? 'zh' : code, option);
    }
    if (languages.some(code => !choices.has(code))) return;
    const names = {en:'English', zh:'简体中文', 'zh-Hant':'繁體中文', ja:'日本語', hi:'हिन्दी'};
    const select = document.createElement('select');
    select.setAttribute('translate', 'no');
    select.setAttribute('aria-label', group.getAttribute('aria-label') || 'Language');
    for (const [code, label] of Object.entries(names)) {
      const option = new Option(label, code);
      option.lang = code;
      select.add(option);
    }
    select.value = currentCode();
    select.addEventListener('change', () => {
      const code = select.value;
      if (code !== currentCode()) choices.get(code).click();
    });
    group.dataset.filmLanguages = '';
    group.append(select);
  }

  function updatePageLinks() {
    const code = currentCode();
    const select = document.querySelector('[data-film-languages] > select');
    if (select) select.value = code;
    for (const link of document.querySelectorAll('a[href]')) localizeLink(link, code);
    for (const option of document.querySelectorAll('[data-showcase-option]')) {
      const language = option.dataset.showcaseOption;
      option.href = editionURL(language === 'zh-Hant' ? traditional : original, language === 'zh-Hant' ? null : language);
      if (code === language) option.setAttribute('aria-current', 'page');
      else option.removeAttribute('aria-current');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Some cover scripts restore the exhibition's old title at startup.
    // Keep the screening title in English and let each player translate it.
    const screeningTitle = document.querySelector('studio-screening')
      && document.querySelector('meta[property="og:title"]')?.content;
    const translatePage = () => {
      const code = currentCode();
      const locale = languages.indexOf(code);
      apply(document.body, locale);
      const title = document.querySelector('title');
      if (code === 'en' && screeningTitle) document.title = screeningTitle;
      else if (title) apply(title, locale);
      updatePageLinks();
    };
    if (ownsMenu && window.self !== window.top) document.querySelector('[data-showcase-menu]').hidden = true;
    compactLanguages();
    translatePage();
    new MutationObserver(translatePage).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
    // Player actions can rebuild their chapter buttons or replace an image's label.
    new MutationObserver(changes => {
      const locale = languages.indexOf(currentCode());
      for (const change of changes) {
        if (change.type === 'attributes') {
          if (!change.target.closest(skip)) localize(change.target, change.attributeName, locale);
        } else if (change.type === 'characterData') apply(change.target, locale);
        else for (const added of change.addedNodes) apply(added, locale);
      }
    }).observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes});
  });

  function editionURL(path, language) {
    const url = new URL(path, location.origin);
    url.search = location.search;
    if (!base.searchParams.has('lang')) {
      url.pathname = url.pathname.replace(/\/index\.html$/, '/');
      url.searchParams.delete('v');
    }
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
    const pageOption = event.target.closest('[data-showcase-option]');
    if (pageOption) {
      updatePageLinks();
      return;
    }
    const link = event.target.closest('a[href]');
    if (link) localizeLink(link, currentCode());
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
