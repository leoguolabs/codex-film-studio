// Use the same matte and timing as a new production. Only the stills in
// this preview come from the two published films.
const version = new URL(import.meta.url).search;
const root = new URL('../', import.meta.url);
const {drawTransition} = await import('../methods/transition.mjs' + version);

export function framePair(canvas, outgoing, incoming, preset) {
  const context = canvas.getContext('2d');
  const images = [outgoing, incoming].map(url => {
    const image = new Image();
    image.src = url;
    return image;
  });
  let position = 0;
  let ready = false;
  function paint(progress) {
    position = progress;
    if (ready) drawTransition(context, images[0], images[1], position, preset);
  }
  const loaded = Promise.all(images.map(image => image.decode())).then(() => {
    ready = true;
    paint(position);
  });
  return {paint, loaded};
}

const labels = {
  en: ['Transition', 'Next style', 'Play transition', 'Pause', 'All transitions', 'Transition progress'],
  zh: ['转场', '下一种风格', '播放转场', '暂停', '全部转场', '转场进度'],
  'zh-Hant': ['轉場', '下一種風格', '播放轉場', '暫停', '全部轉場', '轉場進度'],
  ja: ['場面転換', '次のスタイル', '転換を再生', '一時停止', 'すべての場面転換', '場面転換の位置'],
  hi: ['ट्रांज़िशन', 'अगली शैली', 'ट्रांज़िशन चलाएँ', 'रोकें', 'सभी ट्रांज़िशन', 'ट्रांज़िशन की स्थिति'],
};
function language() {
  const code = document.documentElement.lang;
  return labels[code] ? code : code.startsWith('zh') ? 'zh' : 'en';
}


// The compare dialog and each independent page use the same clock, native
// range input, drawing surface and keyboard-accessible playback controls.
export async function cutPlayer(host, first, second) {
  const preset = first.transition;
  host.innerHTML = `
    <div class="cut-art">
      <button type="button" class="cut-picture"><canvas width="960" height="540"></canvas></button>
      <div class="cut-transport">
        <button type="button" class="cut-play"></button>
        <input type="range" min="0" max="1000" step="1" value="0">
        <span class="cut-time"></span>
      </div>
    </div>
  `;
  const canvas = host.querySelector('canvas');
  const controls = host.querySelectorAll('button');
  const range = host.querySelector('input');
  const {paint, loaded} = framePair(canvas, new URL(first.preview + version, root),
    new URL(second.preview + version, root), preset);
  host.style.setProperty('--cut-pigment', preset.inks[0]);
  let tick = 0;
  let position = 0;
  function show(progress) {
    position = progress;
    range.value = Math.round(progress * 1000);
    range.setAttribute('aria-valuetext', Math.round(progress * 100) + '%');
    paint(progress);
  }
  function labelPlay() {
    host.toggleAttribute('data-running', !!tick);
    for (const button of controls) button.setAttribute('aria-label', labels[language()][tick ? 3 : 2]);
  }
  function stop() {
    cancelAnimationFrame(tick);
    tick = 0;
    labelPlay();
  }
  function toggle() {
    if (tick) return stop();
    if (position >= 1) show(0);
    const start = performance.now() - position * preset.durationMs;
    function run(now) {
      if (!host.isConnected || document.hidden || !host.getClientRects().length) return stop();
      show(Math.min(1, Math.max(0, (now - start) / preset.durationMs)));
      if (position < 1) tick = requestAnimationFrame(run);
      else stop();
    }
    tick = requestAnimationFrame(run);
    labelPlay();
  }
  function localize() {
    const text = labels[language()];
    range.setAttribute('aria-label', text[5]);
    labelPlay();
  }
  await loaded;
  host.querySelector('.cut-time').textContent = (preset.durationMs / 1000).toFixed(2) + ' s';
  for (const button of controls) button.addEventListener('click', toggle);
  range.addEventListener('input', () => { stop(); show(Number(range.value) / 1000); });
  localize();
  return {toggle, stop, localize, get untouched() { return !tick && position === 0; }};
}

async function mountCut(host, link) {
  const [catalog, reel] = await Promise.all(['styles.json', 'catalog/desk-reel.json'].map(async path => {
    const response = await fetch(new URL(path + version, root));
    if (!response.ok) throw new Error('Missing ' + path);
    return response.json();
  }));
  const index = reel.transitions.indexOf(host.dataset.cut);
  if (index < 0) return;
  const first = catalog.styles.find(style => style.id === host.dataset.cut);
  const nextId = reel.transitions[(index + 1) % reel.transitions.length];
  const second = catalog.styles.find(style => style.id === nextId);
  const destination = second.landing ?? second.showcases[0];
  host.innerHTML = `
    <div class="cut-caption">
      <span class="cut-kicker"></span>
      <a class="cut-next"></a>
    </div>
    <button type="button" class="cut-toggle" aria-expanded="false" aria-controls="cut-preview"></button>
    <div id="cut-preview" hidden>
      <div class="cut-player"></div>
      <a class="cut-all"></a>
    </div>`;
  const toggle = host.querySelector('.cut-toggle');
  const preview = host.querySelector('#cut-preview');
  let player;
  let pending;
  const next = host.querySelector('.cut-next');
  const all = host.querySelector('.cut-all');
  function localize() {
    const code = language();
    const text = labels[code];
    const name = entry => entry['name_' + code] || entry.name;
    const home = new URL(document.querySelector('script[data-library]').dataset.library, location.origin);
    const url = new URL(destination.page, root);
    if (!home.searchParams.has('lang')) url.pathname = url.pathname.replace(/\/index\.html$/, '/');
    if (code !== 'en') url.searchParams.set('lang', code);
    toggle.textContent = text[0];
    next.href = url.href;
    next.textContent = name(second) + ' ↗';
    if (home.searchParams.has('lang')) home.searchParams.set('lang', code);
    else home.pathname = root.pathname + (code === 'en' ? '' : code.toLowerCase() + '/');
    home.searchParams.set('transition', first.id);
    home.hash = 'edit-desk';
    all.href = home.href;
    all.textContent = text[4] + ' →';
    host.querySelector('.cut-kicker').textContent = text[1];
    host.setAttribute('aria-label', text[0] + ' · ' + name(first) + ' → ' + name(second));
    player?.localize();
  }
  localize();
  host.dataset.ready = '';
  new MutationObserver(localize).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});

  // Only load the canvas on request. The film should be the only moving image
  // when somebody scrolls down to play it.
  async function showPreview(show) {
    preview.hidden = !show;
    toggle.setAttribute('aria-expanded', String(show));
    if (!show) return player?.stop();
    if (!pending) {
      pending = cutPlayer(host.querySelector('.cut-player'), first, second);
    }
    try {
      player = await pending;
    } catch {
      // The link to the desk still works if either preview image is unavailable.
      host.querySelector('.cut-player').hidden = true;
      return;
    }
    if (preview.hidden) return;
    player.localize();
    preview.scrollIntoView({block:'nearest', behavior:'instant'});
    if (player.untouched && !matchMedia('(prefers-reduced-motion: reduce)').matches) player.toggle();
  }
  toggle.addEventListener('click', () => showPreview(preview.hidden));
  link.addEventListener('click', () => showPreview(true));
  if (location.hash === '#style-transition') showPreview(true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) player?.stop(); });
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) player?.stop();
  });
  observer.observe(host);
  link.hidden = false;
}

const host = document.getElementById('style-transition');
if (host) {
  const link = document.createElement('a');
  link.href = new URL('#style-transition', location.href).href;
  link.className = 'cut-link';
  link.hidden = true;
  function nameLink() {
    link.textContent = labels[language()][0];
    link.title = labels[language()][0];
    link.href = new URL('#style-transition', location.href).href;
  }
  nameLink();
  new MutationObserver(nameLink).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  const attachLink = () => document.querySelector('[data-film-languages]')?.prepend(link);
  if (document.querySelector('[data-film-languages]')) attachLink();
  else document.addEventListener('DOMContentLoaded', attachLink, {once:true});
  // Leave the main exhibit and its own gestures alone until the visitor
  // approaches the end of the programme or follows the jump link.
  const preload = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) open();
  }, {rootMargin:'680px'});
  function open() {
    if (host.hasAttribute('data-loading')) return;
    host.dataset.loading = '';
    preload.disconnect();
    mountCut(host, link).catch(() => {
      host.hidden = true;
      link.hidden = true;
    });
  }
  link.hidden = false;
  link.addEventListener('click', open);
  preload.observe(host);
}
