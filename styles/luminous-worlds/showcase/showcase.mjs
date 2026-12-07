// The page describes a reusable style; film-specific details live in its Release bundle.
const key = 'film-studio-language';
const player = document.querySelector('video');
const revision = new URL(import.meta.url).searchParams.get('v');
const langs = ['en', 'zh', 'ja', 'hi'];
const htmlLang = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const titles = {
  en: 'Luminous Worlds — Codex Film Studio',
  zh: '明彩世界 — Codex Film Studio',
  ja: 'ルミナス・ワールド — Codex Film Studio',
  hi: 'ल्यूमिनस वर्ल्ड्स — Codex Film Studio',
};
let currentLang = 'en';
const language = () => currentLang;
const localized = value => typeof value === 'string' ? value : value?.[language()] ?? value?.en ?? '';
const layerCaptions = {
  en: ['01 / A SETTING WITH DEPTH', '02 / A SUBJECT WITH A PURPOSE', '03 / LIGHT DIRECTS ATTENTION'],
  zh: ['01 / 用层次建立环境', '02 / 让主体承担动作', '03 / 用光感引导注意力'],
  ja: ['01 / 奥行きのある環境', '02 / 目的を持って動く主題', '03 / 光が視線を導く'],
  hi: ['01 / गहराई वाला परिवेश', '02 / उद्देश्यपूर्ण विषय', '03 / प्रकाश ध्यान खींचता है'],
};
let phase = 2, chapters = [];
function storedLanguage() { try { return localStorage.getItem(key); } catch { return null; } }
function markChapter() {
  let active = -1;
  chapters.forEach((chapter, index) => { if (player.currentTime >= chapter.time) active = index; });
  document.querySelectorAll('[data-chapters] button').forEach((button, index) => {
    button.setAttribute('aria-current', String(index === active));
  });
}
function renderChapters() {
  const nav = document.querySelector('[data-chapters]');
  nav.replaceChildren();
  for (const chapter of chapters) {
    const button = document.createElement('button'); button.type = 'button';
    const time = document.createElement('b');
    time.textContent = `${Math.floor(chapter.time / 60)}:${String(Math.floor(chapter.time % 60)).padStart(2, '0')}`;
    const title = document.createElement('span'); title.textContent = localized(chapter.label);
    button.append(time, title);
    button.addEventListener('click', () => {
      player.currentTime = chapter.time;
      player.scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
      markChapter();
    });
    nav.append(button);
  }
  markChapter();
}
function setLanguage(next) {
  currentLang = langs.includes(next) ? next : 'en';
  document.documentElement.lang = htmlLang[currentLang];
  document.title = titles[currentLang];
  document.querySelectorAll('[data-en]').forEach(node => { node.textContent = node.dataset[currentLang] ?? node.dataset.en; });
  document.querySelectorAll('[data-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === currentLang)));
  document.querySelectorAll('[data-home]').forEach(link => { const url = new URL(link.href); url.searchParams.set('lang', currentLang); link.href = url.href; });
  const url = new URL(location.href); url.searchParams.set('lang', currentLang); history.replaceState(null, '', url);
  try { localStorage.setItem(key, currentLang); } catch {}
  document.querySelector('[data-layer-caption]').textContent = layerCaptions[currentLang][phase];
  renderChapters();
}
document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.lang)));
const requested = new URLSearchParams(location.search).get('lang');
const stored = storedLanguage();
setLanguage(langs.includes(requested) ? requested : langs.includes(stored) ? stored : 'en');
document.querySelectorAll('[data-layer]').forEach(button => button.addEventListener('click', () => {
  phase = Number(button.dataset.layer);
  document.querySelector('.layer-canvas').dataset.phase = String(phase);
  document.querySelectorAll('[data-layer]').forEach(node => node.setAttribute('aria-pressed', String(Number(node.dataset.layer) === phase)));
  document.querySelector('[data-layer-caption]').textContent = layerCaptions[language()][phase];
}));
player.addEventListener('timeupdate', markChapter);
const assetURL = path => { const url = new URL(path, location.href); if (revision) url.searchParams.set('v', revision); return url; };
const sharedPlayer = new URL('../../../catalog/film-screening.mjs', import.meta.url);
if (revision) sharedPlayer.searchParams.set('v', revision);
await import(sharedPlayer.href);
try {
  const response = await fetch(assetURL('media/films.json'));
  if (!response.ok) throw new Error(`Manifest HTTP ${response.status}`);
  const data = await response.json(); chapters = data.films?.[0]?.chapters ?? []; renderChapters();
  const responseText = await fetch(assetURL('media/transcript.json'));
  if (!responseText.ok) throw new Error(`Transcript HTTP ${responseText.status}`);
  const rows = await responseText.json();
  const box = document.querySelector('[data-transcript]');
  rows.forEach(row => { const paragraph = document.createElement('p'); paragraph.textContent = row.text; box.append(paragraph); });
} catch (error) {
  if (!chapters.length) document.querySelector('[data-chapters]').hidden = true;
  document.querySelector('.transcript').hidden = true;
  console.warn('Optional film details unavailable', error);
}
