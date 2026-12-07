const $ = (id) => document.getElementById(id);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const LANGS = ['en', 'zh', 'ja', 'hi'];
const DOC_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const requested = new URLSearchParams(location.search).get('lang');
let storedLang = null;
try { storedLang = localStorage.getItem('film-studio-language'); } catch {}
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
try { localStorage.setItem('film-studio-language', language); } catch {}
const tr = (chinese, english, japanese = english, hindi = english) =>
  ({ zh: chinese, en: english, ja: japanese, hi: hindi }[language] || english);
document.documentElement.lang = DOC_LANG[language];
document.title =
  tr(
    '一笔之间 · 宣纸写意水墨',
    'Between Strokes · Xuan Ink Wash',
    '一筆のあいだ · 宣紙水墨',
    'तूलिका के बीच · शुआन स्याही चित्रकला',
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
const streamRoot = 'https://github.com/leoguolabs/codex-film-studio/releases/download/ink-wash-handscroll-v1/';
const films = {
  moon: {
    title: 'A Mouthful of Moon',
    number: 'I',
    first: 702,
    length: 46,
    synopsis: tr(
      '苍鹭盯着芦苇间的一轮月。它等了许久，终于向水里啄了一口。',
      'A heron watches a moon caught among the reeds. He waits, then takes a beakful of water.',
      '葦のあいだに映る月をアオサギが見つめる。じっと待った末、水面へひとくち嘴を落とす。',
      'एक बगुला सरकंडों के बीच टिके चाँद को देखता रहता है। वह प्रतीक्षा करता है, और फिर पानी में चोंच मारता है।',
    ),
    score: 'Water Under the Bill',
    chapters: [
      [0, tr('芦间见月', 'Moon in the reeds', '葦間の月', 'सरकंडों में चाँद')],
      [29.25, tr('喙尖破水', 'The beak breaks water', '水面を破る嘴', 'पानी तोड़ती चोंच')],
      [37.5, tr('月复圆', 'The moon returns', '戻る月', 'लौटता चाँद')],
    ],
  },
  fox: {
    title: 'One More Persimmon',
    number: 'II',
    first: 502,
    length: 44,
    synopsis: tr(
      '雪地只剩一枚橙红色的柿子。一只狐狸向后坐了坐，把全身的力气借给了这一跃。',
      'One orange persimmon hangs above the snow. A fox folds her back legs and puts everything she has into one leap.',
      '雪の上に橙色の柿がひとつだけ残っている。キツネは後ろ脚を折り、全身の力を一跳びに託す。',
      'बर्फ़ के ऊपर एक नारंगी तेंदूफल लटका है। एक लोमड़ी अपने पिछले पैर समेटकर पूरी ताक़त से छलाँग लगाती है।',
    ),
    score: 'The Branch Gives',
    chapters: [
      [0, tr('枝头一柿', 'The last persimmon', '枝先の最後の柿', 'आख़िरी तेंदूफल')],
      [20.92, tr('蹬雪跃起', 'Pushing off the snow', '雪を蹴る跳躍', 'बर्फ़ से छलाँग')],
      [28.2, tr('早餐落地', 'Breakfast comes down', '落ちる朝食', 'नाश्ता नीचे गिरा')],
    ],
  },
};
const time = (value) =>
  Math.floor(value / 60) +
  ':' +
  String(Math.floor(value) % 60).padStart(2, '0');
function pressed(selector, match) {
  all(selector).forEach((button) =>
    button.setAttribute('aria-pressed', String(match(button))),
  );
}

const journey = $('top'),
  leaf = journey.querySelector('.leaf'),
  art = $('art'),
  ctx = art.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sheets = new Map();
let position = -1;
function loadSheet(film, index) {
  const key = film + '-' + index;
  if (!sheets.has(key)) {
    const image = new Image();
    image.decoding = 'async';
    image.src = 'media/' + film + '-ink-' + index + '.webp';
    sheets.set(key, image);
    image.onload = () => paintFrame(position);
  }
  return sheets.get(key);
}
function sheetForFrame(number) {
  const film = number < 42 ? 'moon' : 'fox';
  return loadSheet(film, Math.floor((number % 42) / 6));
}
function paintFrame(number) {
  if (number < 0) return;
  const film = number < 42 ? 'moon' : 'fox',
    frame = number % 42;
  const sheet = sheetForFrame(number);
  if (sheet.complete && sheet.naturalWidth) {
    const tile = frame % 6;
    ctx.drawImage(
      sheet,
      (tile % 2) * 832,
      Math.floor(tile / 2) * 468,
      832,
      468,
      0,
      0,
      832,
      468,
    );
    art.classList.add('ready');
    art.dataset.frame = String(films[film].first + frame);
    art.dataset.film = film;
  }
}
function showFrame(value) {
  const number = Math.max(0, Math.min(83, Math.round(value)));
  if (position === number) return;
  position = number;
  const film = number < 42 ? 'moon' : 'fox',
    frame = number % 42,
    info = films[film];
  $('scrub').value = number;
  $('scrub').setAttribute(
    'aria-valuetext',
    info.title + ' · ' + (info.first + frame),
  );
  $('framecode').textContent =
    'F. ' + String(info.first + frame).padStart(4, '0');
  $('phase').textContent =
    frame < 10
      ? tr('蓄势', 'Gather', '溜め', 'संकलन')
      : frame < 21
        ? film === 'moon'
          ? tr('落喙', 'Strike', '一撃', 'प्रहार')
          : tr('起跃', 'Spring', '跳躍', 'छलाँग')
        : tr('收锋', 'Release', '余韻', 'मुक्ति');
  $('plate').textContent = info.number;
  $('legend').textContent = info.title;
  $('poem').textContent =
    film === 'moon'
      ? tr('一喙破月，一跃惊雪。', 'One beak breaks the moon.', 'ひとくちが月を砕く。', 'एक चोंच चाँद को तोड़ती है।')
      : tr('枝头一柿，雪上一跃。', 'One leap disturbs the snow.', 'ひと跳びが雪を揺らす。', 'एक छलाँग बर्फ़ को हिलाती है।');
  pressed(
    '[data-jump]',
    (b) => Number(b.dataset.jump) === (film === 'moon' ? 0 : 42),
  );
  paintFrame(number);
  const j = Math.floor(frame / 6);
  if (j < 6) loadSheet(film, j + 1);
  if (j > 0) loadSheet(film, j - 1);
  if (j === 6 && film === 'moon') loadSheet('fox', 0);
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
  if (position === last) jump(42);
  $('gestureIcon').textContent = 'Ⅱ';
  $('gestureLabel').textContent = tr('暂停笔势', 'Pause the brushstroke', '筆勢を一時停止', 'ब्रशस्ट्रोक रोकें');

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
  const frame = Math.max(0, Math.min(83, Math.round(progress * 83)));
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
      top: start + (value / 83) * (journey.offsetHeight - leaf.offsetHeight),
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
  tr('逐帧展卷', 'Unroll the brushwork frame by frame', '筆勢を1コマずつひらく', 'फ़्रेम-दर-फ़्रेम ब्रशवर्क खोलें'),
);
all('[data-jump]').forEach(
  (b) => (b.onclick = () => manualJump(Number(b.dataset.jump))),
);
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

// Warm the HTTP cache while the reader takes in the first painting. The
// browser can discard these hints on a constrained connection or device.
function warmHandscroll() {
  if (navigator.connection?.saveData || reduced.matches || location.hash) return;
  for (const key of Object.keys(films)) {
    for (let sheet = 0; sheet < 7; sheet++) {
      if (sheets.has(key + '-' + sheet)) continue;
      const hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.as = 'image';
      hint.href = 'media/' + key + '-ink-' + sheet + '.webp';
      document.head.append(hint);
    }
  }
}
if ('requestIdleCallback' in window) window.requestIdleCallback(warmHandscroll);
else window.setTimeout(warmHandscroll, 300);

const video = $('film'),
  audio = $('audio');
let filmId = 'moon',
  soundId = 'moon',
  layer = 'score',
  listeningData = null,
  filmData = null;
const activeSound = () => soundId + '-' + layer;
function seekFilm(seconds) {
  audio.pause();
  video.currentTime = seconds;
  video.play().catch(() => {});
}
function setProgram(key) {
  const info = films[key];
  const captionMode = video.textTracks[0]?.mode;
  if (filmId !== key) {
    video.pause();
    video.src = streamRoot + key + '.mp4';
    video.poster = 'media/' + key + '-poster.webp';
    const track = document.createElement('track');
    Object.assign(track, {
      kind: 'captions',
      label: 'English',
      srclang: 'en',
      src: 'media/' + key + '.vtt',
      default: captionMode === 'showing',
    });
    video.replaceChildren(track);
    video.load();
  }
  filmId = key;
  video.setAttribute('aria-label', info.title);
  $('programNo').textContent = 'FILM ' + info.number + ' · 00:' + info.length;
  $('filmTitle').textContent = info.title;
  $('synopsis').textContent = info.synopsis;
  pressed('[data-film]', (b) => b.dataset.film === key);
  $('chapters').replaceChildren(
    ...info.chapters.map(([seconds, title]) => {
      const button = document.createElement('button'),
        stamp = document.createElement('time');
      stamp.textContent = time(seconds);
      button.append(stamp, document.createTextNode(title));
      button.onclick = () => seekFilm(seconds);
      return button;
    }),
  );
  const cues = filmData?.films.find((f) => f.id === key)?.cues || [];
  $('transcript').replaceChildren(
    ...cues.map((cue) => {
      const button = document.createElement('button');
      button.lang = 'en';
      button.textContent = cue.text;
      button.onclick = () => seekFilm(cue.start);
      return button;
    }),
  );
}
function waveform() {
  const c = $('wave'),
    pen = c.getContext('2d'),
    a = listeningData?.waveforms[activeSound()];
  if (!a) return;
  const portion = audio.duration ? audio.currentTime / audio.duration : 0;
  const step = c.width / a.length;
  pen.clearRect(0, 0, c.width, c.height);
  pen.fillStyle = '#a2977e';
  pen.fillRect(0, c.height / 2, c.width, 1);
  a.forEach((v, i) => {
    const height = Math.max(2, v * 0.86);
    pen.fillStyle = i / a.length < portion ? '#923d30' : '#645e4e';
    pen.fillRect(
      i * step,
      (c.height - height) / 2,
      Math.max(1, step * 0.53),
      height,
    );
  });
  $('listenSeek').value = portion * 100;
}
function setSound(key, type) {
  audio.pause();
  soundId = key;
  layer = type;
  audio.src =
    streamRoot + activeSound() + (layer === 'original' ? '.mp3' : '.m4a');
  audio.load();
  $('scoreTitle').textContent =
    layer === 'foley'
      ? key === 'moon'
        ? tr('喙下的水', 'Water at the beak', '嘴先の水音', 'चोंच के नीचे पानी')
        : tr('爪下的雪', 'Snow underfoot', '足元の雪音', 'पंजों के नीचे बर्फ़')
      : films[key].score;
  pressed('[data-soundfilm]', (b) => b.dataset.soundfilm === key);
  pressed('[data-layer]', (b) => b.dataset.layer === type);
  waveform();
}
all('[data-film]').forEach(
  (b) =>
    (b.onclick = () => {
      setProgram(b.dataset.film);
      setSound(b.dataset.film, layer);
    }),
);
all('[data-soundfilm]').forEach(
  (b) => (b.onclick = () => setSound(b.dataset.soundfilm, layer)),
);
all('[data-layer]').forEach(
  (b) => (b.onclick = () => setSound(soundId, b.dataset.layer)),
);
video.onplay = () => audio.pause();
audio.onplay = () => video.pause();
audio.ontimeupdate = waveform;
audio.onloadedmetadata = waveform;
$('listenSeek').setAttribute(
  'aria-label',
  tr('音轨位置', 'Position in the listening track', '再生トラックの位置', 'श्रवण ट्रैक की स्थिति'),
);
$('listenSeek').oninput = (e) => {
  if (Number.isFinite(audio.duration))
    audio.currentTime = (audio.duration * Number(e.target.value)) / 100;
};
setProgram('moon');
fetch('media/films.json')
  .then((r) => r.json())
  .then((data) => {
    filmData = data;
    setProgram(filmId);
  });
fetch('listening.json')
  .then((r) => r.json())
  .then((data) => {
    listeningData = data;
    waveform();
    for (const [url, name] of Object.entries(data.credits)) {
      const row = document.createElement('li'),
        link = document.createElement('a');
      link.href = url;
      link.textContent = name + ' ↗';
      row.append(link);
      $('credits').append(row);
    }
  });

const framePlay = $('framePlay');
framePlay.title = tr('从这一帧放映', 'Play from this frame', 'このフレームから再生', 'इस फ़्रेम से चलाएँ');
framePlay.setAttribute('aria-label', framePlay.title);
framePlay.onclick = () => {
  stopPlayback();
  const key = position < 42 ? 'moon' : 'fox';
  const seconds = (films[key].first + (position % 42)) / 24;
  setProgram(key);
  setSound(key, layer);
  $('screening').scrollIntoView();
  seekFilm(seconds);
};
