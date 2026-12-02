const root = 'https://github.com/leoguolabs/codex-film-studio/releases/download/manga-panels-sound-v1/';
const audio = document.querySelector('audio');
const players = [...document.querySelectorAll('video,audio')];
for (const player of players) {
  player.addEventListener('play', () => players.filter(other => other !== player).forEach(other => other.pause()));
}
for (const button of document.querySelectorAll('[data-jump]')) {
  button.addEventListener('click', () => {
    const video = button.closest('article').querySelector('video');
    const seek = () => { video.currentTime = Number(button.dataset.jump); };
    if (video.readyState) seek();
    else video.addEventListener('loadedmetadata', seek, { once:true });
    video.play().catch(() => { video.controls = true; });
  });
}
function selectStem() {
  audio.pause();
  audio.src = root + document.querySelector('#film').value + '-' + document.querySelector('#stem').value + '.m4a';
}
for (const select of document.querySelectorAll('select')) select.addEventListener('change', selectStem);
selectStem();
const translated = [...document.querySelectorAll('[data-zh]')];
translated.forEach(el => el.dataset.en = el.textContent);
const url = new URL(location.href);
function language(zh) {
  translated.forEach(el => el.textContent = zh ? el.dataset.zh : el.dataset.en);
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  document.querySelector('#lang').textContent = zh ? 'English' : '中文';
  document.querySelector('header a').href = '../../../?lang=' + (zh ? 'zh':'en') + '#library';
}
language(url.searchParams.get('lang') === 'zh' || location.pathname.includes('/zh/'));
document.querySelector('#lang').onclick = () => {
  const zh = document.documentElement.lang === 'en';
  url.searchParams.set('lang',zh ? 'zh':'en');
  history.replaceState(null,'',url); language(zh);
};
