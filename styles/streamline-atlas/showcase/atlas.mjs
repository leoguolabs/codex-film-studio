const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const paper = $('#field');
const ctx = paper.getContext('2d');
const book = $('#atlas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let currentPlate;
const palette = ['#263645', '#344950', '#64513b', '#925722', '#ae5827', '#a43423'];
const span = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const ease = (x) => x * x * (3 - 2 * x);
let language,
  progress = 0,
  chapter = -1,
  width = 0,
  height = 0;
let inView = true,
  animation = 0,
  tick = 0;
const htmlLang = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const pick = (map) => map[language] ?? map.en;
function localisation() {
  const requested = new URL(location.href).searchParams.get('lang');
  if (['en', 'zh', 'ja', 'hi'].includes(requested)) {
    language = requested;
  } else {
    let saved = null;
    try {
      saved = localStorage.getItem('film-studio-language');
    } catch {}
    language = ['en', 'zh', 'ja', 'hi'].includes(saved) ? saved : 'en';
  }
  document.documentElement.lang = htmlLang[language];
  document.title = pick({
    en: 'The Tidal Throat · Streamline Atlas',
    zh: '潮水的咽喉 · 流线图志',
    ja: '潮の通り道 · 流線図誌',
    hi: 'ज्वार का सँकरा रास्ता · स्ट्रीमलाइन एटलस',
  });
  try {
    localStorage.setItem('film-studio-language', language);
  } catch {}
  all('[data-language]').forEach((a) => {
    const u = new URL(location.href);
    u.searchParams.set('lang', a.dataset.language);
    a.href = u.href;
    if (a.dataset.language === language) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
  all('[data-home]').forEach((a) => (a.href = '../../../?lang=' + language + '#library'));
  chapter = -1;
  changeLeaf();
  wake();
}
for (const a of all('[data-language]'))
  a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set('lang', a.dataset.language);
    history.pushState(null, '', url);
    localisation();
  });
window.addEventListener('popstate', localisation);

function changeLeaf() {
  const next = progress < 0.28 ? 0 : progress < 0.66 ? 1 : 2;
  if (next === chapter) return;
  chapter = next;
  all('.leaf').forEach((leaf, i) => (leaf.hidden = i !== chapter));
  all('[data-view]').forEach((button, i) => {
    button.classList.toggle('active', i === chapter);
    button.setAttribute('aria-pressed', String(i === chapter));
    button.setAttribute(
      'aria-label',
      pick({
        en: ['Mouth', 'Narrows', 'Exit'],
        zh: ['入口', '狭口', '出口'],
        ja: ['入口', '狭い水路', '出口'],
        hi: ['मुहाना', 'सँकरा रास्ता', 'निकास'],
      })[i]
    );
  });

  $('#plateName').textContent = pick({
    en: 'Selkie Sound',
    zh: '塞尔基海峡',
    ja: 'セルキー海峡',
    hi: 'सेल्की साउंड',
  });
  const stops = ['0', '.56', '.70', '.87', '1.06', '1.30+'];
  all('.inks i').forEach((swatch, index) => (swatch.dataset.stop = stops[index]));
  $('.inks').setAttribute(
    'aria-label',
    pick({
      en: 'Speed thresholds ',
      zh: '各档速度下限 ',
      ja: '速度のしきい値 ',
      hi: 'गति सीमाएँ ',
    }) + stops.join(', ')
  );

  $('#units').textContent = pick({
    en: 'Current / m·s⁻¹',
    zh: '流速 / 米每秒',
    ja: '流速 / m·s⁻¹',
    hi: 'धारा / m·s⁻¹',
  });
  paper.setAttribute(
    'aria-label',
    pick({
      en: 'Streamlines through an idealised channel',
      zh: '理想化海峡中的潮流',
      ja: '理想化した海峡の潮流',
      hi: 'एक आदर्श नहर में प्रवाह रेखाएँ',
    })
  );
}
function scrollPosition() {
  const bounds = book.getBoundingClientRect();
  progress = reduce.matches
    ? progress
    : span(-bounds.top, 0, Math.max(1, bounds.height - $('.spread').offsetHeight));
  changeLeaf();
  wake();
}
all('[data-view]').forEach((button) =>
  button.addEventListener('click', () => {
    const p = [0, 0.46, 0.91][Number(button.dataset.view)];
    if (reduce.matches) {
      progress = p;
      tick = -100;
      changeLeaf();
      wake();
      return;
    }
    const top = book.getBoundingClientRect().top + scrollY;
    window.scrollTo(0, top + p * (book.offsetHeight - $('.spread').offsetHeight));
  })
);
window.addEventListener('scroll', scrollPosition, { passive: true });
reduce.addEventListener('change', scrollPosition);

const names = {
  'North Ward': '北岸',
  'Brae Head': '布雷岬',
  'Sker Ness': '斯克角',
  'East Ward': '东岸',
};

function drawPlate(plate, clock) {
  const { image, data } = plate;
  const zoom = 1 + 0.65 * ease(span(progress, 0, 0.55)) - 0.42 * ease(span(progress, 0.65, 1));
  const cx = data.w * (0.43 + 0.17 * ease(progress));
  const cy = data.h / 2;
  const offset = 1;
  const scale = Math.max(width / data.w, height / data.h) * zoom;
  // Keep each plate edge outside the aperture even on very tall phones.
  const dx = Math.min(
    0,
    Math.max(width - scale * data.w, width / 2 - scale * (data.w / 2 + (cx - data.w / 2) * offset))
  );
  const dy = Math.min(
    0,
    Math.max(height - scale * data.h, height / 2 - scale * (data.h / 2 + (cy - data.h / 2) * offset))
  );
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.translate(dx, dy);
  ctx.scale(scale, scale);
  ctx.drawImage(image, 0, 0, data.w, data.h);
  // Animate short sections of integrated world-space paths in six batches.
  const phase = clock * 0.00013 + progress * 2.9;
  ctx.globalAlpha = 0.67;
  ctx.lineWidth = 1.35 / scale;
  for (const [band, paths] of plate.bands.entries()) {
    ctx.strokeStyle = palette[band];
    ctx.beginPath();
    for (const [index, p] of paths) {
      const u = (phase + index * 0.61803399) % 1;
      const head = 1 + u * 9,
        start = head - 1;
      const a = Math.floor(start),
        b = Math.floor(head);
      const xy = (j, k, f) => p[1 + 2 * j + k] * (1 - f) + p[3 + 2 * j + k] * f;
      ctx.moveTo(xy(a, 0, start - a), xy(a, 1, start - a));
      ctx.lineTo(p[1 + 2 * b], p[2 + 2 * b]);
      ctx.lineTo(xy(b, 0, head - b), xy(b, 1, head - b));
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.94;
  ctx.font = 'italic ' + Math.max(12, Math.min(20, width * 0.025)) / scale + 'px News,Georgia,serif';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.6 / scale;
  for (const [x, y, name] of data.marks) {
    const label = language === 'zh' ? names[name] : name;
    ctx.strokeStyle = '#ead9b7';
    ctx.strokeText(label, x, y);
    ctx.fillStyle = '#352f28';
    ctx.fillText(label, x, y);
  }
  ctx.restore();
}
function draw(time) {
  animation = 0;
  if (!inView || document.hidden || !width || !currentPlate) return;
  if (time - tick >= 32 || reduce.matches) {
    tick = time;

    ctx.clearRect(0, 0, width, height);
    drawPlate(currentPlate, reduce.matches ? 0 : time);
    paper.parentElement.style.setProperty('--bearing', 5 - 10 * progress + 'deg');
  }
  if (!reduce.matches) wake();
}
function wake() {
  if (inView && !animation && !document.hidden) animation = requestAnimationFrame(draw);
}
function resize() {
  const rect = paper.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  const density = Math.min(1.6, devicePixelRatio || 1);
  paper.width = Math.round(width * density);
  paper.height = Math.round(height * density);
  ctx.setTransform(density, 0, 0, density, 0, 0);
  tick = -100;
  scrollPosition();
}
new ResizeObserver(resize).observe(paper.parentElement);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  wake();
}).observe(paper);
document.addEventListener('visibilitychange', wake);
async function loadPlate(imageUrl, dataUrl) {
  const image = new Image();
  image.src = imageUrl;
  const [data] = await Promise.all([fetch(dataUrl).then((r) => r.json()), image.decode()]);
  const bands = Array.from({ length: 6 }, () => []);
  data.paths.forEach((p, index) => bands[p[0]].push([index, p]));
  currentPlate = { image, data, bands };
  tick = -100;
  wake();
}

loadPlate('tide.webp', 'tide.json').catch(() => {});
document.fonts.ready.then(() => {
  tick = -100;
  wake();
});

localisation();
scrollPosition();
