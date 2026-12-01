import { river } from './river.mjs';

const url = new URL(location.href);
const chinese = url.searchParams.get('lang') === 'zh';
const root = document.documentElement;
const choose = (en, zh) => (chinese ? zh : en);
if (chinese) {
  root.lang = 'zh-CN';
  document.title = '水面之上 · 剪影律动 · Codex Film Studio';
  for (const item of document.querySelectorAll('[data-zh]'))
    item.textContent = item.dataset.zh;
  document.querySelector('#home').href = '../../../?lang=zh';
  document.querySelector('#library').href = '../../../?lang=zh#library';
  document.querySelector('#language').textContent = 'English';
}
function languageLink() {
  const next = new URL(location.href);
  next.searchParams.set('lang', chinese ? 'en' : 'zh');
  document.querySelector('#language').href = next.href;
}
languageLink();

const filmLinks = [...document.querySelectorAll('[data-film]')];
function selectFilm(id) {
  for (const link of filmLinks) {
    const selected = link.dataset.film === id;
    const card = document.getElementById(link.dataset.film);
    card.hidden = !selected;
    if (selected) link.setAttribute('aria-current', 'true');
    else {
      link.removeAttribute('aria-current');
      card.querySelector('video').pause();
    }
  }
}
selectFilm(location.hash === '#lift' ? 'lift' : 'delivery');
for (const link of filmLinks)
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    selectFilm(link.dataset.film);
    history.pushState(null, '', link.hash);
    languageLink();
  });
window.addEventListener('hashchange', () => {
  const id = location.hash.slice(1);
  if (filmLinks.some((link) => link.dataset.film === id)) selectFilm(id);
  languageLink();
});

const players = [...document.querySelectorAll('audio,video')];
for (const player of players)
  player.addEventListener('play', () => {
    for (const other of players)
      if (player !== other && !other.paused) other.pause();
  });

const chapters = [
  { stop: 0, at: 0 },
  {
    stop: 0.19,
    at: 0.345,
    label: choose('Special Delivery', '水上投递'),
    title: choose('A missed catch.', '接了个空。'),
    text: choose(
      'For a beat the mailbag hangs between two boats. Then the river takes its weight.',
      '两条船之间，邮包在空中停了半拍，随即落进水里。',
    ),
  },
  {
    stop: 0.52,
    at: 0.66,
    label: choose('A Little Lift', '轻轻一托'),
    title: choose('A held breath.', '屏住一息。'),
    text: choose(
      'At the other end of the ripple, a water strider slips one foot under a sodden seed.',
      '水纹的另一头，一只水黾把脚探到湿种子底下。',
    ),
  },
  {
    stop: 0.8,
    at: 0.92,
    label: choose('A Little Lift', '轻轻一托'),
    title: choose('Light enough.', '轻到能飞。'),
    text: choose(
      'The seed lets go. Its reflection is the last thing to leave the pond.',
      '种子离开脚尖。它的倒影最后才从池面消失。',
    ),
  },
];
const section = document.querySelector('.journey'),
  pin = section.querySelector('.pinned');
const poster = section.querySelector('.still'),
  canvas = section.querySelector('canvas');
const copy = section.querySelector('.opening-copy'),
  passage = section.querySelector('.passage');
const stops = [...document.querySelectorAll('[data-stop]')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let draw,
  last = -1,
  chapter = -1,
  visible = true,
  queued = false,
  preparing = false;
const clamp = (n) => Math.max(0, Math.min(1, n));
function update() {
  queued = false;
  if (!visible || reduce.matches) return;
  const distance = section.offsetHeight - pin.offsetHeight;
  const p = clamp(-section.getBoundingClientRect().top / Math.max(1, distance));
  if (p === last) return;
  last = p;
  const active = chapters.reduce(
    (index, entry, i) => (p >= entry.stop ? i : index),
    0,
  );
  if (active !== chapter) {
    chapter = active;
    const part = chapters[active];
    const onward = section.querySelector('.scroll-cue');
    const targets = ['#fall', '#hold', '#flight', '#screening'];
    const labels = [
      choose('Scroll the water', '滚动，划开水面'),
      choose('Follow the ripple', '跟随水纹'),
      choose('Lift the seed', '托起种子'),
      choose('Watch the films', '观看双片'),
    ];
    onward.href = targets[active];
    onward.lastElementChild.textContent = labels[active];
    for (const [i, link] of stops.entries()) {
      if (i === active) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    }
    if (active) {
      document.querySelector('#part').textContent = part.label;
      document.querySelector('#phrase').textContent = part.title;
      document.querySelector('#verse').textContent = part.text;
    }
  }
  const opening = 1 - clamp((p - 0.048) / 0.13);
  const next = chapters[active + 1]?.stop ?? 1.12;
  const words = active
    ? Math.min(
        clamp((p - chapters[active].stop) / 0.052),
        clamp((next - p) / 0.046),
      )
    : 0;
  pin.style.setProperty('--opening', opening);
  pin.style.setProperty('--rise', -28 * (1 - opening) + 'px');
  pin.style.setProperty('--words', words);
  pin.style.setProperty('--offset', (1 - words) * 14 + 'px');
  pin.style.setProperty('--last', clamp((p - 0.48) / 0.15));
  copy.classList.toggle('gone', opening === 0);
  passage.setAttribute('aria-hidden', String(words === 0));
  stops.forEach((link, i) => {
    const end = chapters[i + 1]?.stop ?? 1;
    link.style.setProperty(
      '--fill',
      100 * clamp((p - chapters[i].stop) / (end - chapters[i].stop)) + '%',
    );
  });
  if (draw) {
    draw(p);
    pin.classList.add('rendered');
  } else {
    poster.style.transform = 'scale(' + (1 + p * 0.15) + ')';
  }
}

function schedule() {
  if (!queued && visible && !reduce.matches) {
    queued = true;
    requestAnimationFrame(update);
  }
}
async function motion() {
  root.classList.toggle('motion', !reduce.matches);
  if (reduce.matches) {
    pin.classList.remove('rendered');
    copy.classList.remove('gone');
    poster.style.transform = '';
    last = -1;
    return;
  }
  if (!draw && !preparing) {
    preparing = true;
    try {
      draw = await river(canvas);
    } catch {
      pin.classList.remove('rendered');
    }
    preparing = false;
  }
  last = -1;
  schedule();
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  draw = null;
  pin.classList.remove('rendered');
  last = -1;
  schedule();
});
canvas.addEventListener('webglcontextrestored', motion);
window.addEventListener('scroll', schedule, { passive: true });
new ResizeObserver(() => {
  last = -1;
  schedule();
}).observe(pin);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) schedule();
}).observe(section);
reduce.addEventListener('change', motion);
motion();

async function waves() {
  const response = await fetch(new URL('./waves.json', import.meta.url));
  if (!response.ok) return;
  const peaks = await response.json();
  for (const c of document.querySelectorAll('.wave')) {
    const samples = peaks[c.dataset.wave],
      audio = c.parentElement.querySelector('audio');
    const ctx = c.getContext('2d');
    function paint() {
      ctx.clearRect(0, 0, c.width, c.height);
      const ratio = audio.duration ? audio.currentTime / audio.duration : 0;
      const dx = c.width / samples.length;
      for (let i = 0; i < samples.length; i++) {
        const height = Math.max(1, (samples[i] * 0.89 * c.height) / 255);
        ctx.fillStyle = i / samples.length < ratio ? '#ffb38b' : '#ad837e';
        ctx.fillRect(i * dx, (c.height - height) / 2, dx * 0.64, height);
      }
    }
    paint();
    audio.addEventListener('timeupdate', paint);
  }
}
waves().catch(() => {});
