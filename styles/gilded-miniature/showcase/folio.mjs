const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const TITLES = {
  en: 'Gilded Miniature · Codex Film Studio',
  zh: '金箔彩绘 · Gilded Miniature · Codex Film Studio',
  ja: '金箔細密画 · Gilded Miniature · Codex Film Studio',
  hi: 'स्वर्ण लघुचित्र · Gilded Miniature · Codex Film Studio',
};
const DESCRIPTIONS = {
  en: 'Turn a painted folio with the scroll wheel. Follow a star-bearing moth and a grey heron through two original English films in punched gold and mineral paint.',
  zh: '跟随一只蛾和一只苍鹭进入金箔彩绘的夜色。用滚轮移动金箔上的光，观看两部英文短片，聆听原创配乐。',
  ja: 'スクロールで金箔彩画の画帖をめくる。星を運ぶ蛾とアオサギを追い、2本の英語短編とオリジナル音楽を鑑賞します。',
  hi: 'स्क्रॉल व्हील से चित्रित फ़ोलियो पलटें। तारा लिए पतंगे और भूरे बगुले के साथ दो मूल अंग्रेज़ी फ़िल्में और संगीत देखें।',
};
const query = new URL(location.href);
let preference = 'en';
try { preference = localStorage.getItem('codex-film-studio.lang') || localStorage.getItem('film-studio-language') || preference; } catch {}
const paramLang = query.searchParams.get('lang');
const lang = LANGS.includes(paramLang) ? paramLang : (LANGS.includes(preference) ? preference : 'en');
const tr = (map) => map[lang] || map.en;
document.documentElement.lang = HTML_LANG[lang] || 'en';
document.title = TITLES[lang] || TITLES.en;
$('meta[name=description]').content = DESCRIPTIONS[lang] || DESCRIPTIONS.en;
if (lang !== 'zh') {
  for (const el of all('[data-en]')) el.textContent = el.dataset[lang] || el.dataset.en;
  const altKey = 'alt' + lang[0].toUpperCase() + lang.slice(1);
  for (const el of all('[data-alt-en]')) el.alt = el.dataset[altKey] || el.dataset.altEn;
  const labelKey = 'label' + lang[0].toUpperCase() + lang.slice(1);
  for (const el of all('[data-label-en]')) el.setAttribute('aria-label', el.dataset[labelKey] || el.dataset.labelEn);
}
const catalog = '../../../index.html?lang=' + lang + '#library';
for (const el of all('.brand, .all')) el.href = catalog;
for (const btn of all('.lang-switch [data-lang]')) {
  btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  btn.addEventListener('click', () => {
    const next = btn.dataset.lang;
    try { localStorage.setItem('codex-film-studio.lang', next); localStorage.setItem('film-studio-language', next); } catch {}
    const target = new URL(location.href);
    target.searchParams.set('lang', next);
    location.assign(target);
  });
}

const revision = new URL(import.meta.url).searchParams.get('v');
function asset(file) {
  const url = new URL(file, import.meta.url);
  if (revision && url.origin === location.origin) url.searchParams.set('v', revision);
  return url.href;
}
const journey = $('#folio'), holder = $('.pinned'), cover = $('.cover-copy');
const medallion = $('.medallion'), illumination = $('.illumination');
const emblem = $('#emblem'), metal = emblem.getContext('2d');
const exposure = document.createElement('canvas');
exposure.width = exposure.height = 1100;
const glaze = exposure.getContext('2d'), picture = $('#picture').getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stationButtons = all('[data-station]');
const sheets = {
  bell: ['bell-leaf-0.webp','bell-leaf-1.webp','bell-leaf-2.webp','bell-leaf-3.webp'],
  heron: ['heron-leaf-0.webp','heron-leaf-1.webp','heron-leaf-2.webp','heron-leaf-3.webp']
};
const art = new Map(), requested = new Set();
let pending = false, selected = 0, activeChapter = -1;
const clamp = value => Math.max(0, Math.min(1, value));
const along = (p, first, last) => clamp((p - first) / (last - first));
const ease = value => value * value * (3 - 2 * value);
function invalidate() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(render);
}
function load(file) {
  if (requested.has(file)) return;
  requested.add(file);
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => { art.set(file, img); invalidate(); };
  img.onerror = () => requested.delete(file);
  img.src = asset(file);
}
const coverArt = ['oriel.webp','moth.webp','oriel-metal.webp'];
coverArt.forEach(load);
load(sheets.bell[0]);
function illuminate(p) {
  const [base, moth, mask] = coverArt.map(file => art.get(file));
  if (!base || !moth || !mask) return;
  const pose = (2 + Math.round(p * 83)) % 12;
  metal.clearRect(0, 0, 1100, 1100);
  metal.drawImage(base, 0, 0);
  metal.drawImage(moth, (pose % 4) * 504, Math.floor(pose / 4) * 504, 504, 504, 110, 115, 880, 880);
  // The light is clipped to the artist’s metal plate, leaving the mineral wash matte.
  const x = 140 + 1100 * ease(along(p, 0, .31));
  glaze.clearRect(0, 0, 1100, 1100);
  const beam = glaze.createLinearGradient(x - 110, 600, x + 145, 510);
  beam.addColorStop(0, 'rgba(255,237,180,0)');
  beam.addColorStop(.46, 'rgba(255,231,166,.70)');
  beam.addColorStop(.57, 'rgba(255,248,208,.92)');
  beam.addColorStop(1, 'rgba(255,225,169,0)');
  glaze.fillStyle = beam;
  glaze.fillRect(0, 0, 1100, 1100);
  glaze.globalCompositeOperation = 'destination-in';
  glaze.drawImage(mask, 0, 0);
  glaze.globalCompositeOperation = 'source-over';
  metal.globalCompositeOperation = 'screen';
  metal.drawImage(exposure, 0, 0);
  metal.globalCompositeOperation = 'source-over';
  emblem.style.opacity = '1';
  $('.plate-fallback').style.visibility = 'hidden';
}
function paintFilm(key, frame, opacity) {
  const sheet = Math.floor(frame / 12), file = sheets[key][sheet];
  load(file);
  if (sheet < 3) load(sheets[key][sheet + 1]);
  if (sheet > 0) load(sheets[key][sheet - 1]);
  if (!art.has(file)) return false;
  const tile = frame % 12;
  picture.globalAlpha = opacity;
  picture.drawImage(art.get(file), tile % 4 * 720, Math.floor(tile / 4) * 405, 720, 405, 0, 0, 720, 405);
  picture.globalAlpha = 1;
  return true;
}
const chapters = [
  [],
  [
    tr({ zh:'第一叶 · 钟鸣', en:'First leaf · The bell', ja:'第一葉 · 鐘の音', hi:'पहला पन्ना · घंटी' }),
    tr({ zh:'在钟沿，她松开双足。', en:'At the lip of the bell, she let go.', ja:'鐘の縁で、蛾はそっと足を離した。', hi:'घंटी के किनारे पर उसने अपने पैर छोड़ दिए।' }),
  ],
  [
    tr({ zh:'第二叶 · 落销', en:'Second leaf · The pin', ja:'第二葉 · 金の留めピン', hi:'दूसरा पन्ना · पिन' }),
    tr({ zh:'销尖找到旧孔，轻轻一响。', en:'The pin went home with a little click.', ja:'留めピンは古い穴に収まり、小さく鳴った。', hi:'पिन हल्की खटक के साथ अपनी जगह बैठ गई।' }),
  ]
];
const pinnedTop = () => parseFloat(getComputedStyle(holder).top) || 0;
const travel = () => Math.max(1, journey.offsetHeight - holder.offsetHeight);
function render() {
  pending = false;
  const p = motion.matches ? selected : clamp((pinnedTop() - journey.getBoundingClientRect().top) / travel());
  const open = ease(along(p, .19, .32));
  const cross = ease(along(p, .60, .68));
  const bellFrame = Math.round(36 * along(p, .26, .60));
  const heronFrame = Math.round(36 * along(p, .66, 1));
  if (open < 1) illuminate(p);
  if (open > 0 && cross < 1) paintFilm('bell', bellFrame, 1);
  if (cross > 0) paintFilm('heron', heronFrame, cross);
  if (p > .48) load(sheets.heron[0]);
  medallion.style.opacity = cover.style.opacity = String(1 - open);
  cover.inert = open > .8;
  medallion.style.transform = 'translate(-50%,-50%) scale(' + (1 + p * .76) + ')';
  illumination.style.opacity = String(open);
  const chapter = open < .5 ? 0 : cross < .5 ? 1 : 2;
  if (chapter !== activeChapter) {
    activeChapter = chapter;
    $('#chapter').textContent = chapters[chapter][0] || '';
    $('#passage').textContent = chapters[chapter][1] || '';
    stationButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === chapter)));
  }
  journey.dataset.progress = p.toFixed(4);
  journey.dataset.leaf = ['moth','bell','heron'][chapter];
  journey.dataset.frame = chapter === 2 ? heronFrame : chapter === 1 ? bellFrame : (2 + Math.round(p * 83)) % 12;
}
function turnTo(p) {
  selected = p;
  if (motion.matches) { invalidate(); return; }
  const start = scrollY + journey.getBoundingClientRect().top - pinnedTop();
  scrollTo({top:start + p * travel(), behavior:'smooth'});
}
stationButtons.forEach(button => button.addEventListener('click', () => turnTo(Number(button.dataset.station))));
$('#turn').addEventListener('click', () => {
  if (activeChapter === 2) $('#screening').scrollIntoView();
  else turnTo(activeChapter === 1 ? .84 : .44);
});
addEventListener('scroll', invalidate, {passive:true});
addEventListener('resize', invalidate);
motion.addEventListener('change', invalidate);
invalidate();

const release = 'https://github.com/leoguolabs/codex-film-studio/releases/download/gilded-folios-sound-v2/';
const films = {
  bell: {
    title: { zh:'给钟一颗星', en:'A Star for the Bell', ja:'鐘に星を', hi:'घंटी के लिए एक तारा' },
    en:'A Star for the Bell', zh:'给钟一颗星', length:'48.8', poster:'bell-poster.webp',
    synopsis: tr({
      zh:'一口钟丢了铃舌。守钟人摊开手掌，一只蛾带着坠落的星星，飞过沉睡的村庄。',
      en:'A bell has lost its tongue. A keeper opens his hand, and a moth sets off across the sleeping village with a fallen star between her feet.',
      ja:'鐘が舌を失った。鐘守が掌を開くと、蛾は落ちた星を抱えて眠る村の上へ飛び立つ。',
      hi:'एक घंटी की जीभ खो गई है। रखवाला अपनी हथेली खोलता है, और एक पतंगा गिरा हुआ तारा लिए सोते गाँव के ऊपर उड़ चलता है।',
    }),
    score:'A Thimbleful of Starlight', contact:32.50,
    cue: tr({ zh:'听触钟', en:'Hear the bell strike', ja:'鐘の音を聴く', hi:'घंटी की आवाज़ सुनें' }),
    note: tr({
      zh:'为这只夜蛾谱写的 Gemini 夜曲。纸页的轻擦贴着翅膀，32.50 秒的钟声从一记桌铃录音生长出来。音乐在余响里重新进入。',
      en:'An instrumental nocturne generated with Gemini. Paper brushes follow the wings. At 32.50 seconds a pitched-down desk bell opens into a bronze resonance, and the score returns beneath its tail.',
      ja:'Gemini で生成された器楽の夜想曲。紙のこすれが翅に寄り添い、32.50秒で低く加工した卓上ベルが青銅の響きへと広がります。',
      hi:'Gemini से बना वाद्य रात्रिगीत। कागज़ की सरसराहट पंखों के साथ चलती है। 32.50 सेकंड पर डेस्क बेल की गूँज कांस्य नाद में बदलती है।',
    })
  },
  heron: {
    title: { zh:'苍鹭的金销', en:'The Heron’s Pin', ja:'アオサギの金ピン', hi:'बगुले की पिन' },
    en:'The Heron’s Pin', zh:'苍鹭的金销', length:'50', poster:'heron-poster.webp',
    synopsis: tr({
      zh:'夜潮卷走了水闸的金销。清晨，一只灰鹭在芦苇间看见一点反光。守闸人正等在河湾的尽头。',
      en:'The night tide takes the hinge pin from a sluice. At dawn a grey heron spots a glint in the reeds. Beyond the long bend in the river, the keeper waits.',
      ja:'夜の潮が水門の留めピンをさらった。夜明け、アオサギが葦の間に小さな光を見つける。川の曲がり角の先で水門守が待っている。',
      hi:'रात का ज्वार जलद्वार की पिन बहा ले जाता है। भोर में एक भूरा बगुला सरकंडों में चमक देखता है। नदी के मोड़ के पार रखवाला प्रतीक्षा कर रहा है।',
    }),
    score:'Where the Reeds Part', contact:34.80,
    cue: tr({ zh:'听落销', en:'Hear the pin seat', ja:'ピンが収まる音を聴く', hi:'पिन बैठने की आवाज़ सुनें' }),
    note: tr({
      zh:'Gemini 为河湾写下这首室内乐。布料拂动配合苍鹭的下拍，34.80 秒的金销声由金属轻擦与销孔闷响叠成，随后水流渐宽。',
      en:'Gemini’s chamber piece follows the bend in the river. Cloth strokes follow the heron’s wingbeats. At 34.80 seconds a metal scrape settles into a short socket knock, and the water opens out.',
      ja:'川の曲がりに寄り添う Gemini の室内楽。布の擦れがアオサギの羽ばたきに重なり、34.80秒で金属の擦過音と穴の響きが続きます。',
      hi:'नदी के मोड़ के साथ बहता Gemini का चैंबर संगीत। कपड़े की आवाज़ बगुले के पंखों के साथ चलती है। 34.80 सेकंड पर धातु की खटक के बाद पानी खुलता है।',
    })
  }
};
const film = $('#film'), score = $('#score'), foley = $('#foley');
let current;
function selectFilm(id) {
  if (id === current) return;
  const info = films[id];
  const videoUrl = release + id + '.mp4';
  if (current) {
    film.pause(); score.pause(); foley.pause();
    film.src = videoUrl;
    film.querySelector('track').src = asset('media/' + id + '.vtt');
    score.src = release + id + '-score.m4a';
    foley.src = release + id + '-foley.m4a';
    film.load(); score.load(); foley.load();
  }
  current = id;
  film.poster = asset(info.poster);
  $('#master').href = videoUrl;
  $('#film-title').textContent = tr(info.title);
  $('#film-subtitle').textContent = lang === 'en' ? info.zh : info.en;
  $('#synopsis').textContent = info.synopsis;
  $('#film-info').textContent = info.length + tr({ zh:' 秒 · 英文旁白', en:' seconds · English narration', ja:' 秒 · 英語ナレーション', hi:' सेकंड · अंग्रेज़ी नैरेशन' });
  $('#score-heading').textContent = info.score;
  $('#score-text').textContent = info.note;
  $('#audition-contact').textContent = info.cue + ' · ' + info.contact.toFixed(2) + ' s';
  all('[data-film]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.film === id)));
}
all('[data-film]').forEach(button => button.addEventListener('click', () => selectFilm(button.dataset.film)));
for (const player of [film, score, foley]) {
  player.addEventListener('play', () => {
    for (const other of [film, score, foley]) if (other !== player) other.pause();
  });
}
$('#audition-contact').addEventListener('click', () => {
  foley.currentTime = films[current].contact - .7;
  foley.play().catch(() => foley.focus());
});
selectFilm('bell');
$('#copy').addEventListener('click', async () => {
  const prompt = $('#prompt');
  try {
    await navigator.clipboard.writeText(prompt.textContent);
    $('#copied').textContent = tr({ zh:'已复制', en:'Copied', ja:'コピーしました', hi:'कॉपी हो गया' });
  } catch {
    const range = document.createRange();
    range.selectNodeContents(prompt);
    const selection = getSelection();
    selection.removeAllRanges(); selection.addRange(range);
    $('#copied').textContent = tr({ zh:'已选中提示词，可直接复制。', en:'The prompt is selected and ready to copy.', ja:'プロンプトを選択しました。そのままコピーできます。', hi:'प्रॉम्प्ट चयनित है और कॉपी करने के लिए तैयार है।' });
  }
});
