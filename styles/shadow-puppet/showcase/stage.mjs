const button = document.querySelector('#language');
const labels = [...document.querySelectorAll('[data-zh]')].map(el => [el, el.textContent]);
function setLanguage(lang) {
  const chinese = lang === 'zh';
  document.documentElement.lang = chinese ? 'zh' : 'en';
  for (const [el, english] of labels) el.textContent = chinese ? el.dataset.zh : english;
  button.textContent = chinese ? 'English' : '中文';
  const url = new URL(location.href);
  url.searchParams.set('lang', chinese ? 'zh' : 'en');
  history.replaceState(null, '', url);
}
button.addEventListener('click', () => setLanguage(document.documentElement.lang === 'en' ? 'zh' : 'en'));
setLanguage(new URL(location.href).searchParams.get('lang') || 'en');
const players = [...document.querySelectorAll('video,audio')];
for (const player of players) player.addEventListener('play', () => {
  for (const other of players) if (other !== player && !other.paused) other.pause();
});
