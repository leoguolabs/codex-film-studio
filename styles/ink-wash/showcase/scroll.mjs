const $ = (id) => document.getElementById(id);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const LANGS = ['en', 'zh', 'ja', 'hi'];
const DOC_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const requested = new URLSearchParams(location.search).get('lang');
let storedLang = null;
try {
  storedLang = localStorage.getItem('film-studio-language');
} catch {}
const navLang = navigator.language.toLowerCase();
const language = LANGS.includes(requested)
  ? requested
  : LANGS.includes(storedLang)
    ? storedLang
    : navLang.startsWith('zh')
      ? 'zh'
      : navLang.startsWith('ja')
        ? 'ja'
        : navLang.startsWith('hi')
          ? 'hi'
          : 'en';
try {
  localStorage.setItem('film-studio-language', language);
} catch {}
const tr = (chinese, english, japanese = english, hindi = english) =>
  ({ zh: chinese, en: english, ja: japanese, hi: hindi })[language] || english;
document.documentElement.lang = DOC_LANG[language];
document.title =
  tr(
    '一笔之间 · 宣纸写意水墨',
    'Between Strokes · Xuan Ink Wash',
    '一筆のあいだ · 宣紙水墨',
    'तूलिका के बीच · शुआन स्याही चित्रकला'
  ) + ' | Codex Film Studio';
if (language !== 'zh')
  all('[data-en]').forEach((node) => {
    node.textContent = node.dataset[language] || node.dataset.en;
  });
all('[data-lang]').forEach((link) => {
  const url = new URL(location.href);
  url.searchParams.set('lang', link.dataset.lang);
  link.href = url;
  if (link.dataset.lang === language) link.setAttribute('aria-current', 'page');
});
$('catalog').href = `../../../?lang=${language}#library`;

const first = 702;
const title = tr('一口月亮', 'A Mouthful of Moon', 'ひとくちの月', 'चाँद का एक कौर');
$('legend').textContent = title;
$('poem').textContent = tr(
  '一喙入水，满月碎了。',
  'One beak breaks the moon.',
  'ひとくちが月を砕く。',
  'एक चोंच चाँद को तोड़ती है।'
);
const journey = $('top'),
  leaf = journey.querySelector('.leaf'),
  art = $('art'),
  ctx = art.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sheets = new Map();
let position = -1;
function loadSheet(index) {
  const key = index;
  if (!sheets.has(key)) {
    const image = new Image();
    image.decoding = 'async';
    image.src = 'media/moon-ink-' + index + '.webp';
    sheets.set(key, image);
    image.onload = () => paintFrame(position);
  }
  return sheets.get(key);
}

function sheetForFrame(number) {
  return loadSheet(Math.floor(number / 6));
}
function paintFrame(frame) {
  if (frame < 0) return;
  const sheet = sheetForFrame(frame);
  if (!sheet.naturalWidth) return;
  const tile = frame % 6;
  ctx.drawImage(sheet, (tile % 2) * 832, Math.floor(tile / 2) * 468, 832, 468, 0, 0, 832, 468);
  art.classList.add('ready');
  art.dataset.frame = String(first + frame);
}
function showFrame(value) {
  const frame = Math.max(0, Math.min(41, Math.round(value)));
  if (position === frame) return;
  position = frame;
  $('scrub').value = frame;
  $('scrub').setAttribute('aria-valuetext', title + ' · ' + (first + frame));
  $('framecode').textContent = 'F. ' + String(first + frame).padStart(4, '0');
  $('phase').textContent =
    frame < 10
      ? tr('蓄势', 'Gather', '溜め', 'तैयारी')
      : frame < 21
        ? tr('落喙', 'Strike', '一撃', 'प्रहार')
        : tr('收锋', 'Release', '余韻', 'विराम');
  paintFrame(frame);
  const j = Math.floor(frame / 6);
  if (j < 6) loadSheet(j + 1);
  if (j > 0) loadSheet(j - 1);
}
const gesturePlay = $('gesturePlay');
let playback = null;

function stopPlayback() {
  if (playback === null) return;
  clearTimeout(playback);
  playback = null;
  $('gestureIcon').textContent = '▶';
  $('gestureLabel').textContent = tr('播放笔势', 'Play the brushstroke', '筆勢を再生', 'ब्रशस्ट्रोक चलाएँ');
}

gesturePlay.onclick = () => {
  if (playback !== null) {
    stopPlayback();
    return;
  }
  const last = Number($('scrub').max);
  if (position === last) jump(0);
  $('gestureIcon').textContent = 'Ⅱ';
  $('gestureLabel').textContent = tr(
    '暂停笔势',
    'Pause the brushstroke',
    '筆勢を一時停止',
    'ब्रशस्ट्रोक रोकें'
  );

  const interval = 1000 / 24;
  let due = performance.now() + interval;
  function advance() {
    const next = position + 1;
    const sheet = sheetForFrame(next);
    if (sheet.complete) {
      if (!sheet.naturalWidth) {
        stopPlayback();
        return;
      }
      jump(next);
      if (next === last) {
        stopPlayback();
        return;
      }
    }
    const now = performance.now();
    due = Math.max(due + interval, now + interval / 2);
    playback = setTimeout(advance, due - now);
  }
  playback = setTimeout(advance, interval);
};

let scheduled = false;
function followScroll() {
  scheduled = false;
  if (reduced.matches) return;
  const range = journey.offsetHeight - leaf.offsetHeight;
  if (range <= 0) return;
  const progress = -journey.getBoundingClientRect().top / range;
  const frame = Math.max(0, Math.min(41, Math.round(progress * 41)));
  if (frame !== position) {
    stopPlayback();
    showFrame(frame);
  }
}
function schedule() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(followScroll);
  }
}
function jump(value) {
  showFrame(value);
  if (!reduced.matches) {
    const start = scrollY + journey.getBoundingClientRect().top;
    window.scrollTo({
      top: start + (value / 41) * (journey.offsetHeight - leaf.offsetHeight),
      behavior: 'instant',
    });
  }
}
function manualJump(value) {
  stopPlayback();
  jump(value);
}
$('scrub').addEventListener('input', (e) => manualJump(Number(e.target.value)));
$('scrub').setAttribute(
  'aria-label',
  tr(
    '逐帧展卷',
    'Unroll the brushwork frame by frame',
    '筆勢を1コマずつひらく',
    'फ़्रेम-दर-फ़्रेम ब्रशवर्क खोलें'
  )
);
all('[data-jump]').forEach((b) => (b.onclick = () => manualJump(Number(b.dataset.jump))));
function motionMode() {
  stopPlayback();
  $('wheelHint').textContent = reduced.matches
    ? tr('拖动看画', 'Scrub the ink', 'ドラッグして見る', 'स्याही देखने के लिए खींचें')
    : tr('滚动展卷', 'Scroll to unroll', 'スクロールして巻物をひらく', 'स्क्रॉल करके खोलें');
  schedule();
}
window.addEventListener('wheel', stopPlayback, { passive: true });
window.addEventListener('touchmove', stopPlayback, { passive: true });
window.addEventListener('pagehide', stopPlayback);
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
reduced.addEventListener('change', motionMode);
showFrame(0);
motionMode();
const framePlay = $('framePlay');
framePlay.title = tr('从这一帧放映', 'Play from this frame', 'このフレームから再生', 'इस फ़्रेम से चलाएँ');
framePlay.setAttribute('aria-label', framePlay.title);
framePlay.onclick = () => {
  stopPlayback();

  const video = $('screening').querySelector('video');
  const seconds = (first + position) / 24;
  $('screening').scrollIntoView();
  video.currentTime = seconds;
  video.play().catch(() => video.focus());
};
