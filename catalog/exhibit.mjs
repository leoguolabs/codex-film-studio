// Plain text and accessible labels shared by interactive covers. Artwork and
// transport stay in place when the reader changes the interface language.
const tags = {en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi'};
const switches = [...document.querySelectorAll('button[data-lang]')];
const translations = [];
const key = 'codex-film-language';

function language(value) {
  const code = value?.toLowerCase().split('-')[0];
  return Object.hasOwn(tags, code) && code;
}

function stored() {
  try { return localStorage.getItem(key) || localStorage.getItem('film-studio-language'); } catch { return null; }
}

for (const [field, attribute] of [['', null], ['aria-', 'aria-label'], ['label-', 'aria-label'], ['alt-', 'alt']]) {
  for (const node of document.querySelectorAll(`[data-${field}zh], [data-${field}en]`)) {
    if (node.closest('studio-screening')) continue;
    const prefix = 'data-' + field;
    const original = attribute ? node.getAttribute(attribute) : node.textContent;
    const en = node.getAttribute(prefix + 'en') ?? original;
    const zh = node.getAttribute(prefix + 'zh') ?? original;
    translations.push(code => {
      const value = code === 'zh' ? zh : node.getAttribute(prefix + code) ?? en;
      if (attribute) node.setAttribute(attribute, value);
      else node.textContent = value;
    });
  }
}

function display(code) {
  document.documentElement.lang = tags[code];
  for (const translate of translations) translate(code);
  for (const button of switches) button.setAttribute('aria-pressed', String(button.dataset.lang === code));
  for (const link of document.querySelectorAll('a[data-lang]')) {
    if (link.dataset.lang === code) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  for (const link of document.querySelectorAll('a[data-library], a[data-home], a.home, a.back, a#library')) {
    const path = new URL(link.href);
    path.searchParams.set('lang', code);
    link.href = path.href;
  }
  document.dispatchEvent(new CustomEvent('exhibit-language', {detail: code}));
}

function refresh() {
  const url = new URL(location.href);
  display(language(url.searchParams.get('lang')) || language(stored()) || language(navigator.language) || 'en');
}

for (const button of switches) {
  button.addEventListener('click', () => {
    const code = language(button.dataset.lang);
    if (!code) return;
    const url = new URL(location.href);
    url.searchParams.set('lang', code);
    history.replaceState(null, '', url);
    try { localStorage.setItem(key, code); } catch {}
    display(code);
  });
}
addEventListener('popstate', refresh);
refresh();

// The controls select a composition, with a short transition between poses.
// A paused cover never runs a second playback clock beside the film.
export function poses(controls, stops, paint, first = 0) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = first;
  let position = stops[first];
  let request;

  function render() {
    paint(position, index, language(document.documentElement.lang) || 'en');
  }
  function choose(next, animate) {
    cancelAnimationFrame(request);
    index = next;
    controls.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    const start = performance.now();
    const from = position;
    const to = stops[index];
    const duration = animate && !reduced.matches ? 760 : 0;
    function move(now) {
      const x = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
      position = from + (to - from) * x * x * (3 - 2 * x);
      render();
      if (x < 1) request = requestAnimationFrame(move);
    }
    move(start);
  }
  controls.forEach((button, i) => button.addEventListener('click', () => choose(i, true)));
  document.addEventListener('exhibit-language', render);
  reduced.addEventListener('change', () => choose(index, false));
  choose(first, false);
}
