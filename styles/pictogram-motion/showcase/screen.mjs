const address = new URL(location.href);
const chinese = address.searchParams.get('lang') === 'zh';
const language = document.querySelector('#language');
if (chinese) {
  document.documentElement.lang = 'zh-CN';
  document.title = '象形运动图形 · Codex Film Studio';
  document.querySelectorAll('[data-zh]').forEach(el => { el.textContent = el.dataset.zh; });
  document.querySelector('#library').href = '../../../?lang=zh#library';
  language.textContent = 'English';
}
address.searchParams.set('lang', chinese ? 'en' : 'zh');
language.href = address.href;
const players = [...document.querySelectorAll('video,audio')];
for (const player of players) player.addEventListener('play', () => {
  for (const other of players) if (other !== player) other.pause();
});
for (const button of document.querySelectorAll('[data-contact]')) {
  button.addEventListener('click', async () => {
    const video = button.closest('article').querySelector('video');
    video.currentTime = Number(button.dataset.contact);
    try { await video.play(); } catch { video.focus(); }
  });
}
