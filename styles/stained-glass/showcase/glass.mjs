const address = new URL(location.href);
const chinese = address.searchParams.get('lang') === 'zh';
const language = document.querySelector('#language');
if (chinese) {
  document.documentElement.lang = 'zh-CN';
  document.title = '窗中双鸟 · Codex Film Studio';
  document.querySelectorAll('[data-zh]').forEach(node => { node.textContent = node.dataset.zh; });
  document.querySelector('#library').href = '../../../?lang=zh#library';
  language.textContent = 'English';
  language.lang = 'en';
}
address.searchParams.set('lang', chinese ? 'en' : 'zh');
language.href = address.href;
const players = [...document.querySelectorAll('audio, video')];
for (const player of players) {
  player.addEventListener('play', () => {
    for (const other of players) if (other !== player && !other.paused) other.pause();
  });
}
