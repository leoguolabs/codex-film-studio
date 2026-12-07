// A finished-film player. Story-specific metadata stays in the media bundle.
const section = document.querySelector('[data-film-screening]');
const player = section.querySelector('video');
const title = section.querySelector('[data-film-title]');
const meta = section.querySelector('[data-film-meta]');
const choices = section.querySelector('[data-film-choices]');
const status = section.querySelector('[data-film-status]');
const download = section.querySelector('[data-film-download]');
const play = section.querySelector('[data-film-play]');
const retry = document.createElement('button');
retry.type = 'button'; retry.className = 'film-retry'; retry.hidden = true;
status.after(retry);
status.setAttribute('aria-live', 'polite');
choices.setAttribute('role', 'group');
const revision = new URL(import.meta.url).searchParams.get('v');
const manifestURL = new URL(section.dataset.filmScreening, location.href);
if (revision) manifestURL.searchParams.set('v', revision);
const mediaRoot = new URL('./', manifestURL);
let films = [], selected = 0, failed = '', manifestFailed = false, loading = false, request = 0;

const UI = {
  choose: { en: 'Choose a film', zh: '选择影片', ja: '映像を選択', hi: 'फ़िल्म चुनें' },
  pause: { en: 'Ⅱ Pause film', zh: 'Ⅱ 暂停影片', ja: 'Ⅱ 一時停止', hi: 'Ⅱ फ़िल्म रोकें' },
  replay: { en: '↻ Replay film', zh: '↻ 重新播放', ja: '↻ もう一度再生', hi: '↻ फिर से चलाएँ' },
  retryPlay: { en: '↻ Retry playback', zh: '↻ 重试播放', ja: '↻ 再生を再試行', hi: '↻ प्लेबैक पुनः प्रयास करें' },
  play: { en: '▶ Play film', zh: '▶ 播放影片', ja: '▶ 映像を再生', hi: '▶ फ़िल्म चलाएँ' },
  openMp4: { en: 'Open MP4 ↗', zh: '打开 MP4 ↗', ja: 'MP4 を開く ↗', hi: 'MP4 खोलें ↗' },
  downloadMp4: { en: 'Download MP4 ↓', zh: '下载 MP4 ↓', ja: 'MP4 をダウンロード ↓', hi: 'MP4 डाउनलोड करें ↓' },
  loading: { en: 'Loading films…', zh: '正在加载影片…', ja: '映像を読み込み中…', hi: 'फ़िल्में लोड हो रही हैं…' },
  retryLoad: { en: 'Retry loading films', zh: '重新加载影片', ja: '映像を再読み込み', hi: 'फ़िल्में फिर से लोड करें' },
  errPerm: {
    en: 'Playback did not start. Press Play again or use the video controls.',
    zh: '播放尚未开始，请再次点击播放，或使用视频控件。',
    ja: '再生を開始できませんでした。もう一度再生を押すか、動画コントロールを使用してください。',
    hi: 'प्लेबैक शुरू नहीं हुआ। फिर से Play दबाएँ या वीडियो कंट्रोल का उपयोग करें।',
  },
  errMedia: {
    en: 'The film could not load. Retry playback or open the MP4 below.',
    zh: '影片未能加载，请重试播放或打开下方 MP4。',
    ja: '映像を読み込めませんでした。再生を再試行するか、下の MP4 を開いてください。',
    hi: 'फ़िल्म लोड नहीं हो सकी। प्लेबैक का पुनः प्रयास करें या नीचे MP4 खोलें।',
  },
  errManifest: {
    en: 'Film details could not load. Retry loading the films; any available video can still be played.',
    zh: '影片信息未能加载，请重新加载；已显示的视频仍可播放。',
    ja: '映像情報を読み込めませんでした。再読み込みをお試しください（表示中の動画はそのまま再生できます）。',
    hi: 'फ़िल्म विवरण लोड नहीं हो सका। पुनः लोड करने का प्रयास करें; उपलब्ध वीडियो अभी भी चलाया जा सकता है।',
  },
};

const language = () => {
  const docLang = (document.documentElement.lang || '').toLowerCase();
  if (docLang.startsWith('zh')) return 'zh';
  if (docLang.startsWith('ja')) return 'ja';
  if (docLang.startsWith('hi')) return 'hi';
  return 'en';
};
const localized = value => typeof value === 'string' ? value : value?.[language()] ?? value?.en ?? '';
const copy = key => UI[key]?.[language()] ?? UI[key]?.en ?? key;
const hasSource = () => Boolean(player.getAttribute('src') || player.querySelector('source[src]'));
function asset(path, remoteFilm = false) {
  const url = new URL(path, mediaRoot);
  if (!url.href.startsWith(mediaRoot.href)) {
    if (remoteFilm && url.protocol === 'https:') return url.href;
    throw new Error('Film asset outside media bundle');
  }
  if (revision) url.searchParams.set('v', revision);
  return url.href;
}
function renderLanguage() {
  const lang = language();
  const attrMap = { en: 'filmEn', zh: 'filmZh', ja: 'filmJa', hi: 'filmHi' };
  section.querySelectorAll('[data-film-en]').forEach(node => {
    node.textContent = node.dataset[attrMap[lang]] ?? node.dataset.filmEn;
  });
  const film = films[selected];
  if (film) {
    title.textContent = localized(film.title);
    player.setAttribute('aria-label', localized(film.title));
    const minutes = Math.floor(film.duration / 60);
    const seconds = String(Math.floor(film.duration % 60)).padStart(2, '0');
    meta.textContent = `${minutes}:${seconds} · ${film.width} × ${film.height} · ${film.fps} FPS`;
    [...choices.children].forEach((button, index) => {
      button.textContent = localized(films[index].title);
      button.setAttribute('aria-pressed', String(index === selected));
    });
  }
  choices.setAttribute('aria-label', copy('choose'));
  play.disabled = !hasSource();
  play.textContent = !player.paused && !player.ended
    ? copy('pause')
    : player.ended ? copy('replay')
      : failed ? copy('retryPlay') : copy('play');
  // Cross-origin anchors open a file; browsers do not honor their download attribute.
  const file = new URL(download.href, location.href);
  download.hidden = !/\.(mp4|webm|mov)$/i.test(file.pathname);
  if (!download.hidden) {
    const remote = file.origin !== location.origin;
    download.toggleAttribute('download', !remote);
    download.target = remote ? '_blank' : '';
    download.rel = remote ? 'noopener noreferrer' : '';
    download.textContent = remote ? copy('openMp4') : copy('downloadMp4');
  }
  retry.hidden = !manifestFailed;
  retry.disabled = loading;
  retry.textContent = loading ? copy('loading') : copy('retryLoad');
  status.hidden = !failed && !manifestFailed && !(loading && !hasSource());
  status.textContent = failed === 'permission'
    ? copy('errPerm')
    : failed ? copy('errMedia')
      : manifestFailed ? copy('errManifest')
        : loading && !hasSource() ? copy('loading') : '';
}
function choose(index) {
  const film = films[index];
  // Resolve before mutating the current player so malformed metadata cannot erase it.
  const src = asset(film.file, true), poster = asset(film.poster);
  const tracks = (film.captions ?? []).map(caption => ({...caption, src: asset(caption.file)}));
  request += 1;
  selected = index;
  player.pause();
  player.querySelectorAll('track, source').forEach(node => node.remove());
  player.src = src;
  player.poster = poster;
  player.style.aspectRatio = `${film.width} / ${film.height}`;
  for (const captions of tracks) {
    const track = document.createElement('track');
    track.kind = 'subtitles'; track.src = captions.src;
    track.srclang = captions.language; track.label = captions.label;
    player.append(track);
  }
  download.href = src;
  failed = '';
  renderLanguage();
  player.load();
  section.dispatchEvent(new CustomEvent('film-selected', {detail: film}));
}
play.addEventListener('click', async () => {
  if (!player.paused && !player.ended) { player.pause(); return; }
  const current = ++request;
  if (player.error) player.load();
  if (player.ended) player.currentTime = 0;
  try { await player.play(); if (current === request) failed = ''; }
  catch (error) {
    // An edition change or a pause cancels play normally; it is not a broken film.
    if (current === request && error.name !== 'AbortError') failed = error.name === 'NotAllowedError' ? 'permission' : 'media';
  }
  renderLanguage();
});
player.addEventListener('error', () => { failed = 'media'; renderLanguage(); });
player.addEventListener('playing', () => { failed = ''; renderLanguage(); });
for (const event of ['play', 'pause', 'ended']) player.addEventListener(event, renderLanguage);
// Other pages own their language switch. A language change never resets playback.
new MutationObserver(renderLanguage).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
async function loadFilms() {
  if (loading) return;
  loading = true; renderLanguage();
  try {
    const response = await fetch(manifestURL, {cache: manifestFailed ? 'reload' : 'default'});
    if (!response.ok) throw new Error(`Film manifest HTTP ${response.status}`);
    const manifest = await response.json();
    if (!manifest.films?.length) throw new Error('No finished films in bundle');
    const previous = films;
    films = manifest.films;
    try { choose(0); } catch (error) { films = previous; throw error; }
    choices.replaceChildren();
    films.forEach((film, index) => {
      const button = document.createElement('button'); button.type = 'button';
      button.addEventListener('click', () => { if (selected !== index) choose(index); });
      choices.append(button);
    });
    choices.hidden = films.length < 2;
    manifestFailed = false;
    section.dataset.ready = 'true';
    section.dispatchEvent(new CustomEvent('programme-loaded', {detail: manifest}));
  } catch (error) {
    // Keep usable native sources and offer an actual retry if metadata is unavailable.
    manifestFailed = true;
    console.error(error);
  } finally {
    loading = false; renderLanguage();
  }
}
retry.addEventListener('click', loadFilms);
await loadFilms();
