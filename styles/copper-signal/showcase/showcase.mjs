const $ = selector => document.querySelector(selector);
const section = $('#screening');
if (document.documentElement.lang === 'zh-Hant') section.dataset.filmScreening = 'media/films-hant.json';
const player = section.querySelector('video');
const audio = $('.listen audio');
const switcher = $('.languages');
const buttons = [...switcher.querySelectorAll('button')];
const text = [...document.querySelectorAll('[data-zh]')].map(node => [node, node.textContent]);
const aria = [...document.querySelectorAll('[data-aria-zh]')].map(node => [node, node.getAttribute('aria-label')]);
const tags = {en:'en', zh:'zh-CN', ja:'ja', hi:'hi'};
const short = {en:'EN', zh:'简中', ja:'日本語', hi:'हिन्दी'};
const query = new URLSearchParams(location.search);
let saved;
try { saved = localStorage.getItem('film-studio-language'); } catch {}
let lang = (query.get('lang') || saved || navigator.language).split('-')[0].toLowerCase();
if (!tags[lang]) lang = 'en';
let film, stem = 0;
const tr = value => value?.[lang] ?? value?.en ?? value;
const clock = t => Math.floor(t/60) + ':' + String(Math.floor(t%60)).padStart(2,'0');
function button(label, action) {
  const node = document.createElement('button');
  node.type = 'button'; node.textContent = label; node.addEventListener('click',action);
  return node;
}
function timedButton(time, label) {
  const b = button(label, () => { player.currentTime = time; });
  const mark = document.createElement('time'); mark.textContent = clock(time); b.prepend(mark);
  return b;
}
function showTrack() {
  const track = film.sound[stem];
  $('#sound-title').textContent = tr(track.name);
  $('#sound-note').textContent = tr(track.note);
  audio.setAttribute('aria-label', tr(film.title) + ' · ' + tr(track.name));
  [...$('#tracks').children].forEach((b,i) => b.setAttribute('aria-pressed', String(i === stem)));
}
function chooseTrack(i) {
  stem = i; audio.pause(); audio.src = film.sound[i].file;
  showTrack();
}
function describe() {
  if (!film) return;
  $('#synopsis').textContent = tr(film.description);
  $('#chapters').replaceChildren(...film.chapters.map(c => timedButton(c.time,tr(c.title))));
  $('#tracks').replaceChildren(...film.sound.map((track,i) => button(tr(track.label),() => chooseTrack(i))));
  showTrack();
}
section.addEventListener('film-selected', ({detail}) => {
  film = detail; stem = 0;
  $('#transcript').replaceChildren(...film.transcript.map(cue => {
    const li = document.createElement('li');
    li.append(timedButton(cue.start,''), document.createTextNode(cue.text)); return li;
  }));
  describe(); chooseTrack(0);
});
audio.addEventListener('play',() => player.pause());
player.addEventListener('play',() => audio.pause());
function translate() {
  document.documentElement.lang = tags[lang];
  for (const [node,en] of text) node.textContent = node.dataset[lang] ?? en;
  for (const [node,en] of aria) node.setAttribute('aria-label',node.getAttribute('data-aria-' + lang) ?? en);
  $('#locale').textContent = document.documentElement.lang === 'zh-Hant' ? '繁中' : short[lang];
  buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.lang === lang)));
  for (const a of document.querySelectorAll('a.back')) a.href = '../../../?lang=' + lang + '#library';
  $('.brand').href = '../../../?lang=' + lang;
  describe();
}
buttons.forEach(b => b.addEventListener('click',() => {
  lang = b.dataset.lang; switcher.open = false;
  const url = new URL(location.href); url.searchParams.set('lang',lang);
  history.replaceState(null,'',url);
  try { localStorage.setItem('film-studio-language',lang); } catch {}
  translate(); switcher.querySelector('summary').focus();
}));
document.addEventListener('click',e => { if (!switcher.contains(e.target)) switcher.open = false; });
switcher.addEventListener('keydown',e => {
  if (e.key === 'Escape') { switcher.open = false; switcher.querySelector('summary').focus(); }
});
translate();
