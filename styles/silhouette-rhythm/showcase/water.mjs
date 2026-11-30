const url = new URL(location.href);
const zh = url.searchParams.get('lang') === 'zh';
if (zh) {
  document.documentElement.lang = 'zh-CN';
  document.title = '水面之上 · Codex Film Studio';
  for (const node of document.querySelectorAll('[data-zh]')) node.textContent = node.dataset.zh;
  document.querySelector('#language').textContent = 'English';
  document.querySelector('#library').href = '../../../?lang=zh#library';
}
url.searchParams.set('lang', zh ? 'en' : 'zh');
document.querySelector('#language').href = url.href;
const players = [...document.querySelectorAll('video,audio')];
for (const player of players) player.addEventListener('play', () => {
  for (const other of players) if (other !== player && !other.paused) other.pause();
});
