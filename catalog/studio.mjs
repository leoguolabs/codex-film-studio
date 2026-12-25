const moduleVersion = new URL(import.meta.url).search;
const {default: copy} = await import('./strings.mjs' + moduleVersion);
let deskController;
const REPO = 'https://github.com/leoguolabs/codex-film-studio';
const LOOPBACK = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const LOCAL_SITE = 'http://127.0.0.1:8249/';
const SITE_ROOT = new URL(document.documentElement.dataset.siteRoot ?? './', location.href);
let PAGE_LANGUAGE = document.documentElement.dataset.pageLanguage;
let languageRequest = 0;
const assetRevision = new URL(import.meta.url).searchParams.get('v');
function assetURL(path) {
  const url = new URL(path,SITE_ROOT);
  if (assetRevision) url.searchParams.set('v',assetRevision);
  return url.href;
}


// Categories are presentation metadata; paths, readiness and showcases come from styles.json.
const categories = {
  whiteboard:['drawn'], 'art-collage':['material'],
  'midcentury-cartoon':['animation','drawn'], 'satellite-briefing':['geography'], 'scifi-sitcom':['animation'],
  'caption-news':['animation','material'],
  'microgame':['animation','material'],
  'rubber-hose':['animation','drawn'],
  'line-chart-comedy':['animation'], 'art-deco':['animation','material'],
  'lidar-survey':['geography'], 'newsreel':['material'],
  'line-cutaway':['drawn','animation'],
  'precise-mechanism':['animation'],
  'dark-keynote':['animation'],
  'desktop-pixel':['drawn','animation'],
  'sunlit-relay':['material','animation'],
  'copper-signal':['material','animation'],
  'exploded-teardown':['animation','material'],
  'halftone-dossier':['animation','material'],
  'prismatic-atlas':['animation'],
  'firefly-pointillism':['drawn','material','animation'],
  'luminous-worlds':['animation'],
  'vivid-science':['animation','drawn'],
  impasto:['material','drawn','animation'],
  'hologram-hud':['animation'],
  'workbench-clay':['material','animation'],
  'sketchnote':['drawn','material','animation'],
  'vintage-collage':['material','drawn','animation'],
  'scale-zoom':['drawn','animation'],
  'bauhaus-shapes':['drawn','animation'],
  'stained-glass':['material','drawn','animation'],
  'pictogram-motion':['drawn','animation'],
  'urban-sketch':['drawn','material','animation'],
  'stick-explainer':['drawn','animation'],
  'double-exposure':['material','animation'],
  'comic-history':['drawn','material','geography','animation'],
  'night-shift-cels':['drawn','animation'],
  'colored-pencil':['drawn','material','animation'],
  'scratch-film':['drawn','material','animation'],
  'pen-plotter':['drawn','material','animation'],
  'foldout-manual':['drawn','material','animation'],
  'blueprint':['drawn','material','animation'],
  copperplate:['drawn','material','animation'],
  'isometric-route':['geography','drawn','animation'],
  'iso-infographic':['drawn','animation'],
  'assembly-line-diagram':['drawn','animation'],
  'molecular-stage':['animation'],
  'one-bit-inquiry':['animation','drawn'],
  'gilded-miniature':['drawn','material','animation'],
  'illuminated-folktale':['drawn','material','animation'],
  'score-track':['drawn','animation'],
  'silkscreen-poster':['material','drawn','animation'],
  'ink-wash':['drawn','material','animation'],
  'popup-storybook':['material','drawn','animation'],
  'paper-lantern':['material','animation','drawn'],
  'papercut-red':['drawn','material','animation'],
  'marker-paper':['drawn','material','animation'],
  'ipad-sketch':['drawn','animation','material'],
  'city-symphony':['geography','material'],
  'visual-investigation':['geography','material'],
  'spy-titles':['animation','material','drawn'],
  telestrator:['material','drawn','animation'],
  'risograph':['material','drawn','animation'],
  'woodcut':['material','drawn','animation'],
  'ukiyoe':['drawn','material','animation'],
};
const $ = selector => document.querySelector(selector);
const styleGrid = $('#style-grid');
const toolbar = $('.library-toolbar');
const searchInput = $('#style-search');
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const compareButton = $('#open-comparison');
const compareDialog = $('#compare-dialog');
const searchParams = new URLSearchParams(location.search);
const requestedFilter = filterButtons.find(button => button.dataset.filter === searchParams.get('category'));
const state = {
  catalog: null,
  frames: {},
  availability: { mode: 'public', pages: {} },
  language: 'en',
  filter: requestedFilter?.dataset.filter ?? 'all',
  query: searchParams.get('q') ?? '',
  detail: null,
  comparison: [],
};
const LANGUAGES = ['en', 'zh', 'zh-Hant', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', 'zh-Hant': 'zh-Hant', ja: 'ja', hi: 'hi' };
const LANG_PATH = { en: './', zh: 'zh/', 'zh-Hant': 'zh-hant/', ja: 'ja/', hi: 'hi/' };
const t = key => copy[state.language]?.[key] ?? copy.en[key] ?? key;
const format = (key, values) => t(key).replace(/\{(\w+)\}/g, (_, name) => values[name]);
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localized = (entry, field) => state.language === 'en' ? entry[field] : entry[`${field}_${state.language}`] ?? entry[field];
const repoLink = path => `${REPO}/blob/main/${path.split('/').map(encodeURIComponent).join('/')}`;
const isAvailable = page => page.access === 'release' || state.availability.pages[page.id] === true;
const stylePage = entry => entry.landing ?? entry.showcases?.find(page => page.access === 'release') ?? entry.showcases?.[0];
const stylePageLabel = page => t(page.access === 'local' ? 'localStylePage' : 'stylePage');
function readCollectionLocation() {
  const params = new URLSearchParams(location.search);
  const filter = params.get('category');
  state.filter = document.querySelector(`[data-filter="${CSS.escape(filter ?? '')}"]`) ? filter : 'all';
  state.query = params.get('q') ?? '';
  $('#style-search').value = state.query;
}
function pageURL(page) {
  const local = LOOPBACK || state.availability.mode === 'local';
  const base = page.access === 'local' && !local ? LOCAL_SITE : SITE_ROOT;
  const route = local ? page.page : page.page.replace(/index\.html$/, '');
  const url = new URL(route, base);
  if (state.language !== 'en') url.searchParams.set('lang', state.language);
  if (assetRevision) url.searchParams.set('v', assetRevision);
  if (page.anchor) url.hash = page.anchor;
  return url.href;
}
function localEdition() {
  if (LOOPBACK && state.availability.mode === 'local') return state.availability.edition;
}
function localFilms(entry) {
  return localEdition()?.styles[entry.id] ?? [];
}
function updateSearchLabel() {
  searchInput.placeholder = t(localEdition() ? 'editionSearch' : 'search');
  searchInput.setAttribute('aria-label', searchInput.placeholder);
}
function editionURL(entry, film) {
  const url = new URL('_edition/index.html', SITE_ROOT);
  url.searchParams.set('style', entry.id);
  url.searchParams.set('lang', state.language);
  url.hash = film.id;
  return url.href;
}
function filmSearchText(film) {
  return normalizeSearch([film.id, film.title, ...LANGUAGES.map(lang => film['title_' + lang])].join(' '));
}
function featuredFilm(entry) {
  const films = localFilms(entry);
  if (films.length < 2 || !state.query) return films[0];
  const words = normalizeSearch(state.query).split(' ');
  let best = films[0], high = 0;
  for (const film of films) {
    const text = filmSearchText(film);
    const hits = words.filter(word => text.includes(word)).length;
    if (hits > high) { best = film; high = hits; }
  }
  return best;
}
function editionChoices(entry) {
  const films = localFilms(entry);
  if (!films.length) return '';
  const links = films.map(film => `<a href="${escape(editionURL(entry, film))}">
    <img src="${escape(assetURL('_edition/' + film.poster))}" alt="" width="80" height="45">
    <span>${escape(localized(film, 'title'))}</span><span aria-hidden="true">↗</span>
  </a>`).join('');
  return `<nav class="edition-choices" aria-label="${escape(t('soundEdition'))}"><strong>${escape(t('soundEdition'))}</strong>${links}</nav>`;
}
function preview(entry, eager = false) {
  const film = featuredFilm(entry);
  const path = film ? '_edition/' + film.poster : state.frames[entry.id]?.image ?? localized(entry,'preview') ?? entry.poster;
  const alt = film ? localized(film, 'title') : t(entry.preview_kind === 'frame' ? 'frame' : 'sketch');
  return path ? `<img src="${escape(assetURL(path))}" alt="${escape(localized(entry,'name'))} — ${escape(alt)}" loading="${eager ? 'eager' : 'lazy'}">` : `<div class="preview-placeholder">${t('previewMissing')}</div>`;
}
function previewPage(entry) {
  return entry.showcases?.find(page => page.id === entry.preview_showcase);
}
function samplePage(entry) {
  if (!(entry.capabilities.published_film ?? entry.capabilities.published_demo)) return null;
  const preview = previewPage(entry);
  if (preview?.access === 'release') return preview;
  return entry.showcases?.find(page => page.access === 'release');
}
function readPreference() {
  if (PAGE_LANGUAGE && LANGUAGES.includes(PAGE_LANGUAGE)) return PAGE_LANGUAGE;
  const query = new URLSearchParams(location.search).get('lang');
  if (LANGUAGES.includes(query)) return query;
  try {
    const stored = localStorage.getItem('film-studio-language');
    return LANGUAGES.includes(stored) ? stored : 'en';
  } catch { return 'en'; }
}
async function setLanguage(language) {
  if (!LANGUAGES.includes(language)) language = 'en';
  const request = ++languageRequest;
  const position = window.scrollY;
  if (PAGE_LANGUAGE && language !== PAGE_LANGUAGE) {
    const url = new URL(LANG_PATH[language] ?? './', SITE_ROOT);
    url.search = location.search; url.searchParams.delete('lang');
    url.hash = location.hash;
    try {
      // Keep the live controls and their state; translate generated content
      // from the crawlable language page without navigating to an old fragment.
      const response = await fetch(url.href);
      if (!response.ok) throw new Error(`Language page HTTP ${response.status}`);
      const translated = new DOMParser().parseFromString(await response.text(), 'text/html');
      if (translated.documentElement.dataset.pageLanguage !== language) throw new Error('Invalid language page');
      if (request !== languageRequest) return;
      const metadata = 'link[rel="canonical"],link[rel="alternate"],meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],script[type="application/ld+json"]';
      document.head.querySelectorAll(metadata).forEach(node => node.remove());
      translated.head.querySelectorAll(metadata).forEach(node => document.head.append(node.cloneNode(true)));
      for (const source of translated.querySelectorAll('[data-locale-section]')) {
        const selector = `[data-locale-section="${CSS.escape(source.dataset.localeSection)}"]`;
        $(selector)?.replaceWith(source.cloneNode(true));
      }
      const previousHome = new URL(LANG_PATH[PAGE_LANGUAGE] ?? './', SITE_ROOT);
      document.querySelectorAll('a[href]:not([data-language], [href^="#"])').forEach(link => {
        const target = new URL(link.href);
        if (target.origin === previousHome.origin && target.pathname === previousHome.pathname) {
          target.pathname = url.pathname;
          link.href = target.href;
        }
      });
      history.replaceState(history.state, '', url);
      PAGE_LANGUAGE = language;
      document.documentElement.dataset.pageLanguage = language;
    } catch {
      if (request === languageRequest) {
        $('#toast').textContent = t('languageFailed');
        $('#toast').classList.add('visible');
        setTimeout(() => $('#toast').classList.remove('visible'), 6000);
      }
      return;
    }
  }
  state.language = language;
  document.documentElement.lang = HTML_LANG[language] ?? 'en';
  document.title = t('pageTitle');
  for (const [selector, key] of [
    ['meta[name="description"]', 'pageDescription'],
    ['meta[property="og:title"],meta[name="twitter:title"]', 'pageTitle'],
    ['meta[property="og:description"],meta[name="twitter:description"]', 'pageDescription'],
  ]) document.querySelectorAll(selector).forEach(node => node.content = t(key));
  document.querySelectorAll('[data-i18n]').forEach(node => { node.innerHTML = t(node.dataset.i18n); });
  document.querySelectorAll('button[data-language]').forEach(button => button.setAttribute('aria-pressed', button.dataset.language === language));
  document.querySelectorAll('a[data-language]').forEach(link => {
    if (link.dataset.language === language) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(node => node.setAttribute('aria-label', t(node.dataset.i18nAria)));
  updateSearchLabel();
  $('.filters').setAttribute('aria-label',t('filterLabel'));
  $('.desk-scrub').setAttribute('aria-label', t('deskScrub'));
  $('[data-cut="-1"]').setAttribute('aria-label', t('deskPrevious'));
  $('[data-cut="1"]').setAttribute('aria-label', t('deskNext'));
  $('#style-dialog .dialog-close').setAttribute('aria-label',t('close'));
  $('#compare-dialog .dialog-close').setAttribute('aria-label', t('compareClose'));
  try { localStorage.setItem('film-studio-language',language); } catch { /* Private browsing can disable storage. */ }
  if (!PAGE_LANGUAGE) { const url = new URL(location.href); url.searchParams.set('lang',language); history.replaceState(history.state,'',url); }
  const retry = styleGrid.querySelector('[data-retry-collection]');
  if (retry) retry.textContent = t('retryCollection');
  if (state.catalog) {
    renderStyles();
    deskController?.localize();
    if (state.detail) renderDetail();
    if (compareDialog.open) renderComparison();
  }
  if (state.catalog) window.scrollTo({top: position, behavior: 'instant'});
}
function capabilitySummary(entry, includeStatus = false) {
  const caps = entry.capabilities;
  const source = {'public-inputs-and-repository':'sourcePublic', 'public-source-bundle':'sourceDownload', 'local-source-bundle':'sourceLocal', 'not-audited':'sourceUnaudited', 'unavailable':'sourceUnavailable'};
  const rebuild = {'clip':'rebuildClip', 'full':'rebuildFull', 'not-yet-revalidated':'rebuildUnvalidated'};
  const rows = [['renderer', caps.scene_renderer ? 'rendererIncluded' : 'rendererAuthored'],
    ['originalSource', source[caps.original_source] ?? 'sourceUnknown'],
    ['sampleRebuild', rebuild[caps.sample_rebuild] ?? 'rebuildUnknown']];
  const facts = rows.map(([label, value]) => [t(label), t(value)]);
  if (includeStatus) facts.unshift([t('compareReadiness'), localized(state.catalog.statuses[entry.status], 'name')]);
  return `<dl class="capability-facts">${facts.map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`;
}

async function startDesk() {
  const [module, response] = await Promise.all([
    import('./edit-desk.mjs' + moduleVersion),
    fetch(assetURL('catalog/desk-reel.json')),
  ]);
  if (!response.ok) throw new Error('Edit sequence HTTP ' + response.status);
  const reel = await response.json();
  const entries = new Map(state.catalog.styles.map(entry => [entry.id, entry]));

  deskController = module.mountDesk(reel, cut => {
    const entry = entries.get(cut.id);
    // A style can premiere in the reel before its full screening page is published.
    if (!entry) return {
      name: localized(cut.stylePreview, 'name'),
      film: localized(cut, 'title'),
      poster: assetURL(cut.stylePreview.preview),
      href: null,
    };
    const frame = state.frames[cut.id];
    const page = cut.transition ? stylePage(entry) : samplePage(entry) ?? stylePage(entry);
    const url = page ? new URL(pageURL(page)) : new URL(LANG_PATH[state.language], SITE_ROOT);
    if (!page) url.searchParams.set('style', entry.id);
    if (cut.film) url.searchParams.set('film', cut.film);
    if (cut.anchor) url.hash = cut.anchor;
    return {
      name: localized(entry, 'name'),
      description: localized(entry, 'description'),
      film: localized(cut, 'title') ?? (frame && localized(frame, 'title')) ?? '',
      poster: assetURL(cut.poster ?? frame?.image ?? localized(entry, 'preview') ?? entry.poster ?? cut.stylePreview?.preview),
      href: url.href,
    };
  }, t, entries);
}

function normalizeSearch(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[\p{Dash_Punctuation}_\s]+/gu, ' ').trim();
}

function cardPageLinks(entry) {
  const film = featuredFilm(entry);
  if (film) return `<a class="card-page edition-link" href="${escape(editionURL(entry, film))}">${escape(t('soundEdition'))}<span aria-hidden="true">↗</span></a>`;
  const primary = stylePage(entry);
  if (!primary) return '';
  const primaryURL = pageURL(primary);
  const sample = samplePage(entry);
  const coverAction = entry.landing && localized(entry.landing, 'card_action');
  const pageLink = (href, title) => `<a class="card-page" href="${escape(href)}">${escape(title)}<span aria-hidden="true">↗</span></a>`;
  if (coverAction) return pageLink(primaryURL, coverAction);
  const sampleURL = sample && pageURL(sample);
  if (sampleURL && sampleURL !== primaryURL) {
    return pageLink(sampleURL, t('compareWatch')) + pageLink(primaryURL, stylePageLabel(primary));
  }
  return pageLink(primaryURL, sample ? t('compareWatch') : stylePageLabel(primary));
}

function renderStyles() {
  if (!state.catalog) return;
  const query = normalizeSearch(state.query);
  const terms = query ? query.split(' ') : [];
  const matches = [];
  for (const entry of state.catalog.styles) {
    const tags = categories[entry.id] ?? [];
    if (state.filter !== 'all' && !tags.includes(state.filter)) continue;
    if (!query) {
      matches.push({ entry, score: 0 });
      continue;
    }
    const names = normalizeSearch([entry.id, ...LANGUAGES.map(lang => lang === 'en' ? entry.name : entry[`name_${lang}`])].filter(Boolean).join(' '));
    const descriptions = normalizeSearch([entry.description, ...LANGUAGES.map(lang => entry[`description_${lang}`])].filter(Boolean).join(' '));
    const labels = tags.flatMap(tag => LANGUAGES.map(l => copy[l]?.[tag]).filter(Boolean));
    const titles = localFilms(entry).map(filmSearchText);
    const haystack = [names, descriptions, normalizeSearch(labels.join(' ')), ...titles].join(' ');
    if (!terms.every(term => haystack.includes(term))) continue;
    const titleMatches = terms.filter(term => names.includes(term)).length;
    const phraseMatch = names.includes(query) ? 2 : Number(descriptions.includes(query));
    matches.push({ entry, score: titleMatches * 3 + phraseMatch });
  }
  const entries = matches.sort((a, b) => b.score - a.score).map(match => match.entry);
  const count = entries.length, total = state.catalog.styles.length;
  const resultText = format(count === total && state.filter === 'all' && !terms.length ? 'totalStyles' : 'results', { count, total });
  const resultCount = $('#style-count');
  if (resultCount.textContent !== resultText) resultCount.textContent = resultText;
  if (localEdition()?.reel) {
    const reel = $('#edition-reel') ?? document.createElement('a');
    reel.id = 'edition-reel';
    reel.href = assetURL('_edition/sequence.html');
    reel.textContent = t('soundReel') + ' ↗';
    if (!reel.isConnected) resultCount.before(reel);
  }
  styleGrid.innerHTML = entries.map(entry => {
    const name = localized(entry, 'name');
    const kind = localFilms(entry).length || entry.preview_kind === 'frame' ? '' : `<span class="preview-kind">${t('sketch')}</span>`;
    return `<article class="style-card">
      <div class="card-content">
        <div class="card-art">${preview(entry)}${kind}</div>
        <div class="card-heading"><h3><button type="button" class="card-open" data-style="${escape(entry.id)}" aria-haspopup="dialog" aria-controls="style-dialog">
          ${escape(name)}<span aria-hidden="true">＋</span>
        </button></h3></div>
        <p class="card-description">${escape(localized(entry, 'description'))}</p>
      </div>
      <div class="card-meta"><span>${escape(localized(state.catalog.statuses[entry.status], 'name'))}</span></div>
      <div class="card-actions">
        ${cardPageLinks(entry)}
        <button type="button" class="card-compare" data-compare-style="${escape(entry.id)}" aria-label="${escape(format('compareAdd', {style:name}))}" aria-pressed="false">
          <span aria-hidden="true" class="is-unselected">＋</span><span aria-hidden="true" class="is-selected">✓</span>${t('compareCard')}
        </button>
      </div>
    </article>`;
  }).join('') || `<div class="empty-state"><p>${t('noResults')}</p><button type="button" data-reset-search>${t('resetSearch')}</button></div>`;
  updateComparisonControls();
}
function renderDetail() {
  const entry = state.catalog.styles.find(s => s.id === state.detail);
  if (!entry) return;
  const primary = stylePage(entry);
  const sample = previewPage(entry);
  const missing = primary?.access === 'local' && !isAvailable(primary);
  const links = primary ? `<a class="primary-page" href="${escape(pageURL(primary))}">${stylePageLabel(primary)}<span aria-hidden="true">↗</span></a>` : '';
  const art = preview(entry, true);
  const film = featuredFilm(entry);
  const href = film ? editionURL(entry, film) : sample && pageURL(sample);
  const previewLink = href ? `<a class="preview-player" href="${escape(href)}">${art}</a>` : art;
  const kind = film ? 'frame' : entry.preview_kind ?? 'schematic';
  $('#style-detail').innerHTML = `<div class="detail-art" data-preview-kind="${escape(kind)}">${previewLink}<span class="preview-kind">${t(kind === 'frame' ? 'frame' : 'sketch')}</span></div>
    <div class="detail-copy">
      <h2 id="detail-title">${escape(localized(entry, 'name'))}</h2>
      <p class="detail-description">${escape(localized(entry, 'description'))}</p>
      ${editionChoices(entry)}
      <div class="detail-pages">${links}</div>
      ${!primary ? `<p class="local-help">${t('noShowcase')}</p>` : ''}
      ${missing ? `<p class="local-help">${t(state.availability.mode === 'local' ? 'missingProject' : 'localHelp')}</p>` : ''}
      ${capabilitySummary(entry, true)}
      <div class="detail-links"><a href="${repoLink(entry.guide)}" target="_blank" rel="noopener noreferrer">${t('guide')} ↗</a><a href="${repoLink(entry.prompt)}" target="_blank" rel="noopener noreferrer">${t('prompt')} ↗</a><a href="${REPO}/tree/main/${entry.template}" target="_blank" rel="noopener noreferrer">${t('files')} ↗</a></div>
      <h3>${t('startStyle')}</h3><film-agent-start style-id="${escape(entry.id)}" compact></film-agent-start>
    </div>`;
}
function showStyle(id) {
  if (!state.catalog?.styles.some(entry => entry.id === id)) return;
  state.detail = id; renderDetail();
  $('#create film-agent-start').setAttribute('style-id',id);
  if (!$('#style-dialog').open) $('#style-dialog').showModal();
  $('#style-dialog').scrollTop = 0;
}
function openStyle(id) {
  const url = new URL(location.href); url.searchParams.set('style',id);
  history.pushState({...history.state, catalogDialog: true}, '', url);
  showStyle(id);
}
function hideStyle() {
  const previous = state.detail;
  state.detail = null;
  $('#style-dialog').close();
  document.querySelector(`[data-style="${CSS.escape(previous ?? '')}"]`)?.focus({preventScroll:true});
}
function closeStyle() {
  if (history.state?.catalogDialog) history.back();
  else {
    const url = new URL(location.href); url.searchParams.delete('style');
    history.replaceState(history.state, '', url);
    hideStyle();
  }
}
function updateURL(parameters) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(parameters)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(history.state, '', url);
}

function applySearch(revealResults = false) {
  const firstRowIsAbove = revealResults && styleGrid.getBoundingClientRect().top < toolbar.getBoundingClientRect().bottom - 12;
  for (const button of filterButtons) {
    const selected = button.dataset.filter === state.filter;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
  updateURL({ q: state.query.trim(), category: state.filter === 'all' ? '' : state.filter });
  renderStyles();
  if (firstRowIsAbove) $('#library').scrollIntoView({behavior:'instant'});
}

function updateComparisonControls() {
  const count = state.comparison.length;
  compareButton.disabled = count === 0;
  compareButton.dataset.ready = String(count === 2);
  compareButton.querySelector('.compare-count').textContent = count + '/2';
  compareButton.setAttribute('aria-label', t('compareStyles') + ', ' + format('compareSelection', {count}));
  document.querySelectorAll('[data-compare-style]').forEach(button => {
    const selected = state.comparison.includes(button.dataset.compareStyle);
    button.setAttribute('aria-pressed', String(selected));
  });
}

let toastTimeout;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('visible');
    toast.textContent = '';
  }, 3600);
}

function toggleComparison(id) {
  const index = state.comparison.indexOf(id);
  if (index !== -1) {
    state.comparison.splice(index, 1);
  } else if (state.comparison.length < 2) {
    state.comparison.push(id);
  } else {
    showToast(t('compareFull'));
    return;
  }
  updateURL({ compare: state.comparison.join(',') });
  updateComparisonControls();
  $('#compare-status').textContent = format('compareSelection', {count: state.comparison.length});
  if (compareDialog.open) {
    renderComparison();
    compareDialog.querySelector('.dialog-close').focus({preventScroll:true});
  }
}

// Audition both directions without changing the chosen pair or the desk.
function offerTransitions(styles) {
  const controls = document.createElement('div');
  controls.className = 'compare-transition';
  const choices = document.createElement('div');
  choices.className = 'transition-choices';
  const heading = document.createElement('strong');
  heading.textContent = t('deskTransitions');
  choices.append(heading);
  const screen = document.createElement('div');
  controls.append(choices, screen);
  $('#compare-content').prepend(controls);

  for (const [index, first] of styles.entries()) {
    const second = styles[1 - index];
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.textContent = localized(first, 'name') + ' → ' + localized(second, 'name');
    choices.append(button);
    button.addEventListener('click', async () => {
      const closing = button.getAttribute('aria-pressed') === 'true';
      for (const choice of choices.querySelectorAll('button')) choice.setAttribute('aria-pressed', 'false');
      screen.replaceChildren();
      if (closing) return;
      button.setAttribute('aria-pressed', 'true');
      const host = document.createElement('div');
      host.className = 'cut-player';
      host.setAttribute('aria-label', button.textContent);
      host.setAttribute('role', 'group');
      screen.append(host);
      try {
        const {cutPlayer} = await import('./cuts.mjs' + moduleVersion);
        const player = await cutPlayer(host, first, second);
        if (host.isConnected && compareDialog.open) player.toggle();
      } catch {
        host.textContent = t('previewMissing');
      }
    });
  }
}

function renderComparison() {
  const styles = state.comparison.map(id => state.catalog.styles.find(entry => entry.id === id));
  const panels = styles.map(entry => {
    const name = localized(entry, 'name');
    return `<article class="compare-cell">
      <div class="compare-image">${preview(entry, true)}</div>
      <h3>${escape(name)}</h3>
      <p>${escape(localized(entry, 'description'))}</p>
      ${capabilitySummary(entry, true)}
      <div class="compare-actions">
        ${cardPageLinks(entry)}
        <button type="button" data-use-style="${escape(entry.id)}">${t('compareUse')} <span aria-hidden="true">→</span></button>
        <button type="button" class="remove-comparison" data-remove-comparison="${escape(entry.id)}" aria-label="${escape(format('compareRemove', {style:name}))}">${t('compareRemoveAction')}</button>
      </div>
    </article>`;
  });
  if (styles.length < 2) {
    panels.push(`<div class="compare-empty"><p>${t(styles.length ? 'compareMore' : 'compareEmpty')}</p>
      <button type="button" data-close-comparison>${t('compareBack')}</button></div>`);
  }
  $('#compare-content').innerHTML = styles.length ? `<div class="compare-grid">${panels.join('')}</div>` : panels[0];
  if (styles.length === 2 && styles.every(style => style.transition)) offerTransitions(styles);
}

document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click',event => { event.preventDefault(); setLanguage(button.dataset.language); }));
for (const button of filterButtons) button.addEventListener('click', () => {
  state.filter = button.dataset.filter;
  applySearch(true);
});
searchInput.value = state.query;
searchInput.addEventListener('input', () => {
  state.query = searchInput.value;
  applySearch(true);
});
document.addEventListener('click',event => {
  const card = event.target.closest('[data-style]');
  const compare = event.target.closest('[data-compare-style]');
  if (card && state.catalog) openStyle(card.dataset.style);
  if (compare) toggleComparison(compare.dataset.compareStyle);
  if (event.target.closest('[data-reset-search]')) {
    state.filter = 'all';
    state.query = searchInput.value = '';
    applySearch(true);
    searchInput.focus();
  }
});
compareButton.addEventListener('click', () => {
  renderComparison();
  compareDialog.showModal();
  compareDialog.scrollTop = 0;
});
compareDialog.addEventListener('click', event => {
  const remove = event.target.closest('[data-remove-comparison]');
  const create = event.target.closest('[data-use-style]');
  if (remove) toggleComparison(remove.dataset.removeComparison);
  if (create) {
    $('#create film-agent-start').setAttribute('style-id', create.dataset.useStyle);
    compareDialog.close();
    const section = $('#create');
    history.pushState(history.state, '', '#create');
    section.focus({preventScroll:true});
    section.scrollIntoView();
  }
  if (event.target.closest('.dialog-close, [data-close-comparison]')) compareDialog.close();
});
compareDialog.addEventListener('close', () => {
  if (compareButton.disabled) searchInput.focus({preventScroll:true});
});
$('#style-dialog').addEventListener('cancel', event => { event.preventDefault(); closeStyle(); });
$('#style-dialog .dialog-close').addEventListener('click',closeStyle);
$('#style-dialog').addEventListener('click',event => {
  if (event.target !== $('#style-dialog')) return;
  const bounds = event.target.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeStyle();
});
function pathLanguage() {
  for (const lang of LANGUAGES) {
    if (location.pathname === new URL(LANG_PATH[lang], SITE_ROOT).pathname) return lang;
  }
  return 'en';
}
window.addEventListener('popstate', () => {
  const previousFilter = state.filter, previousQuery = state.query;
  readCollectionLocation();
  const collectionChanged = previousFilter !== state.filter || previousQuery !== state.query;
  const language = PAGE_LANGUAGE && pathLanguage();
  if (language && language !== state.language) {
    // Translation renders the collection itself. Only render here if it fails
    // and this history entry also changed the search or category.
    setLanguage(language).then(() => { if (collectionChanged && state.language !== language) renderStyles(); });
  } else if (collectionChanged) renderStyles();
  // A dialog-only history entry leaves the card nodes and their focus intact.
  const id = new URLSearchParams(location.search).get('style');
  if (id) showStyle(id); else if ($('#style-dialog').open) hideStyle();
});
const navObserver = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) document.querySelectorAll('.main-nav a').forEach(a => a.classList.toggle('active',a.hash === `#${entry.target.id}`));
},{rootMargin:'0px 0px -60% 0px'});
document.querySelectorAll('main section[id]').forEach(section => navObserver.observe(section));
// Old language-query links resolve to the same crawlable language URLs as the switcher.
const legacyLanguage = new URLSearchParams(location.search).get('lang');
if (PAGE_LANGUAGE && LANGUAGES.includes(legacyLanguage)) {
  const target = new URL(LANG_PATH[legacyLanguage] ?? './', SITE_ROOT);
  target.search = location.search; target.searchParams.delete('lang'); target.hash = location.hash;
  location.replace(target.href);
}
setLanguage(readPreference());
async function loadCollection() {
  styleGrid.querySelector('[data-retry-collection]')?.remove();
  $('#style-grid').setAttribute('aria-busy', 'true');
  if (!$('#style-grid').querySelector('article')) $('#style-grid').innerHTML = `<p class="loading">${t('loading')}</p>`;
  else $('#style-grid .empty-state')?.remove();
  try {
    const [catalog,availability,frames] = await Promise.all([
      fetch(assetURL('styles.json')).then(response => { if (!response.ok) throw new Error(`Catalog HTTP ${response.status}`); return response.json(); }),
      fetch(assetURL('catalog-availability.json')).then(response => response.ok ? response.json() : null).catch(() => null),
      fetch(assetURL('docs/readme/frames.json')).then(response => response.ok ? response.json() : null).catch(() => null),
    ]);
    state.catalog = catalog; if (availability) state.availability = availability;
    updateSearchLabel();
    for (const frame of frames?.frames ?? []) state.frames[frame.style] = frame;
    const styleIds = new Set(catalog.styles.map(entry => entry.id));
    const params = new URLSearchParams(location.search);
    state.comparison = [...new Set(params.get('compare')?.split(',') ?? [])].filter(id => styleIds.has(id)).slice(0, 2);
    for (const button of filterButtons) button.disabled = false;
    searchInput.disabled = false;
    applySearch();
    // Once the translated cards replace their static versions, a shared link
    // to the collection or the section below it has its final position.
    const target = ['#premiere', '#edit-desk', '#library', '#create'].includes(location.hash)
      ? $(location.hash) : null;
    if (target) target.scrollIntoView({behavior: 'instant'});
    else if (!location.hash && params.has('transition')) $('#edit-desk').scrollIntoView({behavior: 'instant'});
    else if (!location.hash && ['style', 'q', 'category', 'compare'].some(key => params.has(key))) {
      $('#library').scrollIntoView({behavior: 'instant'});
    }
    startDesk().catch(error => { console.error(error); $('.desk-media-error').hidden = false; });
    // Keep old root links to a specific edition or chapter working after the homepage moves.
    if (params.has('edition') || location.hash === '#film') {
      const target = new URL('styles/whiteboard/studio/index.html',SITE_ROOT);
      target.search = location.search; target.hash = location.hash; location.replace(target.href);
    } else if (styleIds.has(params.get('style'))) showStyle(params.get('style'));
  } catch (error) {
    console.error(error);
    if (!styleGrid.querySelector('article')) styleGrid.innerHTML = `<p class="empty-state"><span data-i18n="loadFailed">${t('loadFailed')}</span> <a href="${REPO}/blob/main/styles/README.md">↗</a></p>`;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = t('retryCollection');
    retry.addEventListener('click', loadCollection, {once: true});
    retry.dataset.retryCollection = '';
    styleGrid.append(retry);
    for (const button of filterButtons) button.disabled = true;
    searchInput.disabled = true;
  }
  styleGrid.removeAttribute('aria-busy');
}
let collectionStarted = false;
function scheduleCollection() {
  const start = () => {
    if (collectionStarted) return;
    collectionStarted = true;
    loadCollection();
  };
  const params = new URLSearchParams(location.search);
  const needsImmediate = ['#edit-desk', '#library', '#create', '#film'].includes(location.hash)
    || ['style', 'q', 'category', 'compare', 'transition', 'edition'].some(key => params.has(key));
  if (needsImmediate) { start(); return; }
  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { io.disconnect(); start(); }
  }, { rootMargin: '300px 0px' });
  for (const sel of ['#edit-desk', '#library']) { const el = $(sel); if (el) io.observe(el); }
  const kick = () => { io.disconnect(); start(); };
  window.addEventListener('pointerdown', kick, { once: true, passive: true });
  window.addEventListener('keydown', kick, { once: true });
  if ('requestIdleCallback' in window) requestIdleCallback(kick, { timeout: 1200 });
  else setTimeout(kick, 900);
}
scheduleCollection();
