const shift = document.querySelector('.shift');
const pinned = shift.querySelector('.pinned');
const burst = shift.querySelector('.burst b');
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
const screening = document.querySelector('#films');
const film = screening.querySelector('video');
const audio = document.querySelector('#listen audio');
const workshop = document.querySelector('.workshop-link');
const editions = {en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi'};
const phrases = [...document.querySelectorAll('[data-zh]')];
const fallback = new Map(phrases.map(el => [el, el.textContent]));
const url = new URL(location.href);
const traditional = location.pathname.endsWith('.zh-hant.html');
let language = 'en';

function localize(code) {
  language = Object.hasOwn(editions, code) ? code : 'en';
  document.documentElement.lang = traditional ? 'zh-Hant' : editions[language];
  for (const el of phrases) el.textContent = el.dataset[language] ?? fallback.get(el);
  document.querySelectorAll('[data-lang]').forEach(button => {
    button.setAttribute('aria-pressed', String(!traditional && button.dataset.lang === language));
  });
  const titles = {en: 'Midnight Bakery', zh: '午夜烘焙坊', ja: '真夜中のパン屋', hi: 'आधी रात की बेकरी'};
  document.title = titles[language] + ' · Microgame Frenzy · Codex Film Studio';
  const next = new URL(location.href);
  if (!traditional) {
    next.searchParams.set('lang', language);
    history.replaceState(history.state, '', next);
  }
  const shop = new URL(traditional ? 'workshop.zh-hant.html' : 'workshop.html', location.href);
  if (!traditional) shop.searchParams.set('lang', language);
  shop.hash = 'study';
  workshop.href = shop;
  for (const link of document.querySelectorAll('.home')) {
    const home = new URL('../../../', location.href);
    home.searchParams.set('lang', traditional ? 'zh-Hant' : language);
    if (!link.classList.contains('wordmark')) home.hash = 'library';
    link.href = home;
  }
}

let saved;
try { saved = localStorage.getItem('film-studio-language'); } catch {}
localize(traditional ? 'zh' : url.searchParams.get('lang') ?? saved);
document.querySelectorAll('[data-lang]').forEach(button => {
  button.addEventListener('click', () => {
    localize(button.dataset.lang);
    try { localStorage.setItem('film-studio-language', language); } catch {}
  });
});

// Preserve incoming bookmarks to the original interactive material study.
const studyAnchors = ['#study', '#grammar', '#rhythm', '#notes'];
if (studyAnchors.includes(location.hash)) {
  const target = new URL(workshop.href);
  target.hash = location.hash;
  location.replace(target);
}

let pending = false;
const clamp = value => Math.min(1, Math.max(0, value));
const tiers = [...shift.querySelectorAll('.tier, .cherry')];
const crumbs = shift.querySelector('.crumbs');
const brush = crumbs.getContext('2d');

// The baker's spoon sends broken biscuit pieces into the cake as each tier lands.
function scatter(progress) {
  const w = crumbs.width, h = crumbs.height;
  brush.clearRect(0, 0, w, h);
  if (progress === 0 || progress === 1) return;
  for (let i = 0; i < 12; i++) {
    const flight = (progress - i * .032) / .5;
    if (flight <= 0 || flight >= 1) continue;
    const lift = Math.sin(flight * Math.PI);
    const x = w * (.495 + .195 * flight + Math.sin(i * 2.5) * .028 * lift);
    const y = h * (.405 - .09 * flight - (.21 + .055 * Math.sin(i)) * lift);
    brush.save();
    brush.translate(x, y);
    brush.rotate(flight * 4 + i);
    brush.scale(lift, lift);
    brush.fillStyle = ['#ffcf59', '#f57c94', '#fff1c8'][i % 3];
    brush.strokeStyle = '#382539';
    brush.lineWidth = 1.8;
    brush.beginPath();
    brush.moveTo(-5, 1); brush.lineTo(-1, -5); brush.lineTo(5, -2);
    brush.lineTo(3, 4); brush.closePath(); brush.fill(); brush.stroke();
    brush.restore();
  }
}
function draw() {
  pending = false;
  const distance = shift.offsetHeight - pinned.offsetHeight;
  const progress = prefersStill.matches ? 1 : clamp(-shift.getBoundingClientRect().top / Math.max(1, distance));
  const settle = progress * progress * (3 - 2 * progress);
  shift.style.setProperty('--loose', (1 - settle).toFixed(4));
  shift.style.setProperty('--progress', progress.toFixed(4));
  shift.style.setProperty('--hop', Math.sin(progress * Math.PI).toFixed(3));
  tiers.forEach((tier, index) => {
    const t = clamp((progress - index * .145) / .39);
    const apart = 1 - t * t * (3 - 2 * t);
    tier.style.setProperty('--apart', apart.toFixed(4));
  });
  scatter(progress);
  const command = progress < .45 ? 'STACK!' : progress < .83 ? 'BUILD!' : 'SERVED!';
  if (burst.textContent !== command) burst.textContent = command;
}
function requestDraw() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(draw);
}
document.documentElement.classList.add('motion');
draw();
addEventListener('scroll', requestDraw, {passive:true});
addEventListener('resize', requestDraw);
prefersStill.addEventListener('change', requestDraw);

shift.querySelector('.scroll-cue').addEventListener('click', event => {
  event.preventDefault();
  const bottom = scrollY + shift.getBoundingClientRect().bottom - pinned.offsetHeight;
  if (bottom <= scrollY + 2) screening.scrollIntoView();
  else scrollTo({top: bottom, behavior: prefersStill.matches ? 'instant' : 'smooth'});
});

screening.addEventListener('film-selected', ({detail}) => {
  document.querySelector('#cuts').hidden = detail.id !== 'film-01';
});
document.querySelectorAll('.cut').forEach(button => {
  button.addEventListener('click', () => {
    film.currentTime = Number(button.dataset.time);
    film.scrollIntoView({block:'nearest'});
    if (film.paused) screening.querySelector('[data-film-play]').click();
  });
});

document.querySelectorAll('[data-stem]').forEach(button => {
  button.addEventListener('click', () => {
    const wasPlaying = !audio.paused;
    document.querySelectorAll('[data-stem]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    audio.src = 'bakery/' + button.dataset.stem + '.m4a';
    if (wasPlaying) audio.play().catch(() => {});
  });
});
audio.addEventListener('play', () => {
  film.pause();
  document.querySelector('#listen').classList.add('playing');
});
audio.addEventListener('pause', () => document.querySelector('#listen').classList.remove('playing'));
film.addEventListener('play', () => audio.pause());
