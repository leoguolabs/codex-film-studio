import copy from './strings.mjs';
const REPO = 'https://github.com/visiontrail/codex-film-studio';
const SITE = 'https://visiontrail.github.io/codex-film-studio/';
const LOCAL_SITE = 'http://127.0.0.1:8249/';
const SITE_ROOT = new URL(document.documentElement.dataset.siteRoot ?? './', location.href);
const PAGE_LANGUAGE = document.documentElement.dataset.pageLanguage;
const assetRevision = new URL(import.meta.url).searchParams.get('v');
function assetURL(path) {
  const url = new URL(path,SITE_ROOT);
  if (assetRevision) url.searchParams.set('v',assetRevision);
  return url.href;
}


// Categories are presentation metadata; paths, readiness and showcases come from styles.json.
const categories = {
  whiteboard:['drawn'], 'art-collage':['material'], 'crayon-book':['drawn','material'],
  'midcentury-cartoon':['animation','drawn'], 'satellite-briefing':['geography'], 'scifi-sitcom':['animation'],
  'caption-news':['animation','material'],
  'microgame':['animation','material'],
  'line-chart-comedy':['animation'], 'art-deco':['animation','material'],
  'lidar-survey':['geography'],
};
const state = { catalog:null, frames:{}, availability:{mode:'public', pages:{}}, language:'en', filter:'all', query:'', detail:null };
const $ = selector => document.querySelector(selector);
const t = key => copy[state.language][key] ?? copy.en[key] ?? key;
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localized = (entry, field) => state.language === 'zh' ? entry[`${field}_zh`] ?? entry[field] : entry[field];
const repoLink = path => `${REPO}/blob/main/${path.split('/').map(encodeURIComponent).join('/')}`;
const commandFor = id => `python3 scripts/new_film.py my-film --style ${id}`;
const pageTitle = page => localized(page,'title');
const isAvailable = page => page.access === 'release' || state.availability.pages[page.id] === true;
const stylePage = entry => entry.landing ?? entry.showcases?.find(page => page.access === 'release') ?? entry.showcases?.[0];
const stylePageLabel = page => t(page.access === 'local' ? 'localStylePage' : 'stylePage');
function pageURL(page, edition) {
  const usePublicSample = page.access === 'release' && state.availability.mode === 'local' && state.availability.pages[page.id] === false;
  const base = page.access === 'local' && state.availability.mode !== 'local' ? LOCAL_SITE
    : usePublicSample ? SITE : SITE_ROOT;
  const url = new URL(page.page,base);
  url.searchParams.set('lang', state.language);
  if (assetRevision) url.searchParams.set('v', assetRevision);
  if (edition) url.searchParams.set('edition', edition);
  if (page.anchor) url.hash = page.anchor;
  return url.href;
}
function preview(entry, eager = false) {
  const path = state.frames[entry.id] ?? localized(entry,'preview') ?? entry.poster;
  return path ? `<img src="${escape(assetURL(path))}" alt="${escape(localized(entry,'name'))} — ${escape(t(entry.preview_kind === 'frame' ? 'frame' : 'sketch'))}" loading="${eager ? 'eager' : 'lazy'}">` : `<div class="preview-placeholder">${t('previewMissing')}</div>`;
}
function previewPage(entry) {
  return entry.showcases?.find(page => page.id === entry.preview_showcase);
}
function previewAction(entry, contents, className = '', showDetails = false) {
  const page = showDetails ? null : previewPage(entry);
  const label = escape(localized(entry,'name'));
  return page
    ? `<a class="${className}" href="${escape(pageURL(page))}" aria-label="${label}">${contents}</a>`
    : `<button type="button" class="${className}" data-style="${escape(entry.id)}" aria-label="${label}" aria-haspopup="dialog" aria-controls="style-dialog">${contents}</button>`;
}
function readPreference() {
  if (PAGE_LANGUAGE) return PAGE_LANGUAGE;
  const query = new URLSearchParams(location.search).get('lang');
  if (['en','zh'].includes(query)) return query;
  try { return localStorage.getItem('film-studio-language') === 'zh' ? 'zh' : 'en'; } catch { return 'en'; }
}
function setLanguage(language) {
  if (PAGE_LANGUAGE && language !== PAGE_LANGUAGE) {
    const url = new URL(language === 'zh' ? 'zh/' : './', SITE_ROOT);
    url.search = location.search; url.searchParams.delete('lang'); url.hash = location.hash;
    location.assign(url.href); return;
  }
  state.language = language;
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  document.title = language === 'zh' ? 'Codex Film Studio — 动画与视频风格库' : 'Codex Film Studio — Animation & Video Style Library';
  document.querySelectorAll('[data-i18n]').forEach(node => { node.innerHTML = t(node.dataset.i18n); });
  document.querySelectorAll('button[data-language]').forEach(button => button.setAttribute('aria-pressed', button.dataset.language === language));
  const search = $('#style-search');
  search.placeholder = t('search'); search.setAttribute('aria-label',t('search'));
  $('.filters').setAttribute('aria-label',t('filterLabel'));
  $('#shelf-prev').setAttribute('aria-label',t('previous')); $('#shelf-next').setAttribute('aria-label',t('next'));
  $('.dialog-close').setAttribute('aria-label',t('close')); $('#copy-starter').setAttribute('aria-label',t('copyCommand'));
  try { localStorage.setItem('film-studio-language',language); } catch { /* Private browsing can disable storage. */ }
  if (!PAGE_LANGUAGE) { const url = new URL(location.href); url.searchParams.set('lang',language); history.replaceState(null,'',url); }
  if (state.catalog) { renderStyles(); renderScreening(); if (state.detail) renderDetail(); }
}
function renderStyles() {
  if (!state.catalog) return;
  const entries = state.catalog.styles.filter(entry => {
    const matchesCategory = state.filter === 'all' || categories[entry.id]?.includes(state.filter);
    const haystack = `${entry.name} ${entry.name_zh} ${entry.id} ${entry.description} ${entry.description_zh}`.toLocaleLowerCase();
    return matchesCategory && haystack.includes(state.query.toLocaleLowerCase().trim());
  });
  const count = entries.length, total = state.catalog.styles.length;
  $('#collection-range').textContent = `01 — ${String(total).padStart(2,'0')}`;
  $('#style-count').textContent = state.language === 'zh' ? `${total} 种视觉语言 · 无限种故事${count !== total ? ` · 显示 ${count} 种` : ''}` : `${total} visual languages. Endless stories.${count !== total ? ` · ${count} shown` : ''}`;
  $('#style-grid').innerHTML = entries.map((entry,i) => {
    const pages = entry.showcases ?? [], hasLocal = pages.some(p => p.access === 'local');
    const filmLabel = pages.some(p => p.access === 'release') ? 'publicSample' : hasLocal ? 'localPages' : 'noFilm';
    return `<article class="style-card" style="--delay:${i*.035}s">${previewAction(entry,`<div class="card-art">${preview(entry)}<span class="card-index">${String(state.catalog.styles.indexOf(entry)+1).padStart(2,'0')}</span><span class="preview-kind">${t(entry.preview_kind === 'frame' ? 'frame' : 'sketch')}</span><span class="card-arrow" aria-hidden="true">↗</span></div><div class="card-heading"><h3>${escape(localized(entry,'name'))}</h3><span aria-hidden="true">↗</span></div><p class="card-description">${escape(localized(entry,'description'))}</p>`,'card-open',true)}<div class="card-meta"><span>${escape(localized(state.catalog.statuses[entry.status],'name'))}</span><span class="${entry.capabilities.published_demo ? 'published' : ''}">${t(filmLabel)}</span></div></article>`;
  }).join('') || `<p class="empty-state">${t('noResults')}</p>`;
}
function renderScreening() {
  const released = state.catalog.styles.flatMap(s => s.showcases ?? []).find(p => p.access === 'release');
  if (released) {
    $('#featured-watch').href = pageURL(released,'short');
    $('#short-film').href = pageURL(released,'short'); $('#long-film').href = pageURL(released,'long');
  }
  const localStyles = state.catalog.styles.filter(s => s.id !== 'whiteboard' && s.showcases?.length);
  $('#showcase-shelf').innerHTML = localStyles.map(entry => {
    const page = previewPage(entry) ?? entry.showcases.find(p => p.access === 'release') ?? entry.showcases[0];
    return `<article class="showcase-card">${previewAction(entry,`<div class="showcase-art">${preview(entry)}<span>${t(page.access === 'release' ? 'publicSample' : isAvailable(page) ? 'available' : 'localOnly')}</span></div><h4>${escape(pageTitle(page))}</h4><p>${escape(localized(entry,'name'))} · ${t(entry.preview_kind === 'frame' ? 'frame' : 'sketch')}</p>`)}</article>`;
  }).join('');
  $('#screening-note').innerHTML = state.availability.mode === 'local' ? t('localNote') : `${t('publicNote')} <code>python3 scripts/serve_styles.py</code>`;
  requestAnimationFrame(updateShelfControls);
}
function renderDetail() {
  const entry = state.catalog.styles.find(s => s.id === state.detail);
  if (!entry) return;
  const primary = stylePage(entry);
  const missing = primary?.access === 'local' && !isAvailable(primary);
  const links = primary ? `<a class="primary-page" href="${escape(pageURL(primary))}">${stylePageLabel(primary)}<span aria-hidden="true">↗</span></a>` : '';
  $('#style-detail').innerHTML = `<div class="detail-art" data-preview-kind="${escape(entry.preview_kind ?? 'schematic')}">${previewPage(entry) ? previewAction(entry,preview(entry,true),'preview-player') : preview(entry,true)}<span class="preview-kind">${t(entry.preview_kind === 'frame' ? 'frame' : 'sketch')}</span></div><div class="detail-copy"><p class="eyebrow">${escape(entry.id.toUpperCase().replaceAll('-',' / '))}</p><h2 id="detail-title">${escape(localized(entry,'name'))}</h2><p class="detail-description">${escape(localized(entry,'description'))}</p><h3>${t('openPages')}</h3><div class="detail-pages">${links}</div>${!primary ? `<p class="local-help">${t('noShowcase')}</p>` : ''}${missing ? `<p class="local-help">${state.availability.mode === 'local' ? t('missingProject') : t('localHelp')}</p><div class="command"><code>python3 scripts/serve_styles.py --port 8249</code><button type="button" data-copy="python3 scripts/serve_styles.py --port 8249">${t('copy')}</button></div>` : ''}<div class="detail-links"><a href="${repoLink(entry.guide)}" target="_blank" rel="noopener noreferrer">${t('guide')} ↗</a><a href="${repoLink(entry.prompt)}" target="_blank" rel="noopener noreferrer">${t('prompt')} ↗</a><a href="${REPO}/tree/main/${entry.template}" target="_blank" rel="noopener noreferrer">${t('files')} ↗</a></div><h3>${t('startStyle')}</h3><div class="command"><code>${escape(commandFor(entry.id))}</code><button type="button" data-copy="${escape(commandFor(entry.id))}">${t('copy')}</button></div></div>`;
}
function openStyle(id) {
  state.detail = id; renderDetail();
  $('#starter-command').textContent = commandFor(id);
  const url = new URL(location.href); url.searchParams.set('style',id); history.replaceState(null,'',url);
  if (!$('#style-dialog').open) $('#style-dialog').showModal();
}
function closeStyle() { $('#style-dialog').close(); }
function updateShelfControls() {
  const shelf = $('#showcase-shelf');
  $('#shelf-prev').disabled = shelf.scrollLeft <= 2;
  $('#shelf-next').disabled = shelf.scrollLeft + shelf.clientWidth >= shelf.scrollWidth - 2;
}
let toastTimer;
async function copyCommand(text) {
  try {
    await navigator.clipboard.writeText(text);
    $('#toast').textContent = t('copied');
  } catch {
    const command = [...document.querySelectorAll('code')].find(node => node.textContent === text);
    if (command) { const range = document.createRange(); range.selectNodeContents(command); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); }
    $('#toast').textContent = t('copyFailed');
  }
  clearTimeout(toastTimer); $('#toast').classList.add('visible');
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'),2600);
}
document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click',event => { event.preventDefault(); setLanguage(button.dataset.language); }));
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click',() => {
  state.filter = button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(item => { const selected = item === button; item.classList.toggle('selected',selected); item.setAttribute('aria-pressed',selected); });
  renderStyles();
}));
$('#style-search').addEventListener('input',event => { state.query = event.target.value; if (state.catalog) renderStyles(); });
document.addEventListener('click',event => {
  const card = event.target.closest('[data-style]'); if (card) openStyle(card.dataset.style);
  const button = event.target.closest('[data-copy]'); if (button) copyCommand(button.dataset.copy);
});
$('.dialog-close').addEventListener('click',closeStyle);
$('#style-dialog').addEventListener('click',event => {
  if (event.target !== $('#style-dialog')) return;
  const bounds = event.target.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeStyle();
});
$('#style-dialog').addEventListener('close',() => {
  state.detail = null; const url = new URL(location.href); url.searchParams.delete('style'); history.replaceState(null,'',url);
});
$('#copy-starter').addEventListener('click',() => copyCommand($('#starter-command').textContent));
$('#shelf-prev').addEventListener('click',() => $('#showcase-shelf').scrollBy({left:-$('#showcase-shelf').clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}));
$('#shelf-next').addEventListener('click',() => $('#showcase-shelf').scrollBy({left:$('#showcase-shelf').clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}));
$('#showcase-shelf').addEventListener('scroll',updateShelfControls,{passive:true});
window.addEventListener('resize',updateShelfControls);
const navObserver = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) document.querySelectorAll('.main-nav a').forEach(a => a.classList.toggle('active',a.hash === `#${entry.target.id}`));
},{rootMargin:'0px 0px -60% 0px'});
document.querySelectorAll('main section[id]').forEach(section => navObserver.observe(section));
// Old language-query links resolve to the same crawlable language URLs as the switcher.
const legacyLanguage = new URLSearchParams(location.search).get('lang');
if (PAGE_LANGUAGE && ['en','zh'].includes(legacyLanguage)) {
  const target = new URL(legacyLanguage === 'zh' ? 'zh/' : './', SITE_ROOT);
  target.search = location.search; target.searchParams.delete('lang'); target.hash = location.hash;
  location.replace(target.href);
}
setLanguage(readPreference());
try {
  const [catalog,availability,frames] = await Promise.all([
    fetch(assetURL('styles.json')).then(response => { if (!response.ok) throw new Error(`Catalog HTTP ${response.status}`); return response.json(); }),
    fetch(assetURL('catalog-availability.json')).then(response => response.ok ? response.json() : null).catch(() => null),
    fetch(assetURL('docs/readme/frames.json')).then(response => response.ok ? response.json() : null).catch(() => null),
  ]);
  state.catalog = catalog; if (availability) state.availability = availability;
  for (const frame of frames?.frames ?? []) state.frames[frame.style] = frame.image;
  renderStyles(); renderScreening();
  // Keep old root links to a specific edition or chapter working after the homepage moves.
  const params = new URLSearchParams(location.search);
  if (params.has('edition') || location.hash === '#film') {
    const target = new URL('styles/whiteboard/studio/index.html',SITE_ROOT);
    target.search = location.search; target.hash = location.hash; location.replace(target.href);
  } else if (params.has('style') && catalog.styles.some(entry => entry.id === params.get('style'))) openStyle(params.get('style'));
} catch (error) {
  console.error(error);
  if (!$('#style-grid').querySelector('article')) $('#style-grid').innerHTML = `<p class="empty-state">${t('loadFailed')} <a href="${REPO}/blob/main/styles/README.md">↗</a></p>`;
  document.querySelectorAll('[data-filter]').forEach(button => { button.disabled = true; });
}
