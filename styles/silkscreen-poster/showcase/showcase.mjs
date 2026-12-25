const $ = (selector) => document.querySelector(selector);
const clamp = (x) => Math.min(1, Math.max(0, x));
const tr = (obj) => obj[document.documentElement.lang.split('-')[0]] ?? obj.en;
const filenames = [
  'art/canal-print.webp',
  'art/ochre.webp',
  'art/sage.webp',
  'art/key.webp',
  'art/canal-print.webp',
];
const lockFiles = ['art/lock-wall.webp', 'art/lock-water.webp', 'art/lock-sill.webp'];
const ink = ['#d1a268', '#79988b', '#253e45', '#ce733f'];
const labels = [
  { en: 'Alder Canal', zh: '奥尔德运河', ja: 'オルダー運河', hi: 'एल्डर नहर' },
  { en: 'Buff paper & ochre', zh: '纸色与土黄', ja: '生成り紙と黄土色', hi: 'हल्का काग़ज़ और गेरुआ' },
  { en: 'Sage water', zh: '鼠尾草绿 · 水面', ja: 'セージグリーン · 水面', hi: 'सेज हरा · पानी' },
  { en: 'Indigo outlines', zh: '深靛 · 船与岸线', ja: '藍色の輪郭線', hi: 'नील रेखाएँ · नाव और किनारा' },
  { en: 'Orange cabin', zh: '橙色 · 船舱', ja: 'オレンジ · 船室', hi: 'नारंगी · केबिन' },
  {
    en: 'Alder Canal impression',
    zh: '奥尔德运河 · 成印',
    ja: 'オルダー運河 · 刷り上がり',
    hi: 'एल्डर नहर · अंतिम छाप',
  },
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const journey = $('.journey'),
  pin = $('.pin'),
  canvas = $('#press');
const ctx = canvas.getContext('2d'),
  images = [];
let animation = 0,
  proof = 0,
  staticPrint = 0;
function inkFront(x, y, width, reverse) {
  const bias = reverse ? -0.115 : 0.115;
  return y + (x - width / 2) * bias + Math.sin(x * 0.053) * 1.5 + Math.sin(x * 0.122) * 1.2;
}
function impression(p) {
  if (images.length !== filenames.length || !ctx) return;
  const w = canvas.width,
    h = canvas.height;
  const pos = clamp((p - 0.035) / 0.91) * 4;
  const pass = Math.min(3, Math.floor(pos));
  const frac = pos - pass;
  const reverse = pass % 2 === 1;
  ctx.drawImage(images[pass], 0, 0, w, h);
  if (frac <= 0) return;
  if (frac >= 1) {
    ctx.drawImage(images[pass + 1], 0, 0, w, h);
    return;
  }
  const y = (reverse ? 1 - frac : frac) * (h + 220) - 110;
  const outside = reverse ? h + 160 : -160;
  ctx.beginPath();
  ctx.moveTo(-10, outside);
  ctx.lineTo(w + 10, outside);
  for (let x = w + 10; x >= -10; x -= 4) ctx.lineTo(x, inkFront(x, y, w, reverse));
  ctx.closePath();
  ctx.save();
  ctx.clip();
  ctx.drawImage(images[pass + 1], 0, 0, w, h);
  ctx.restore();
  // The steel edge and bead share the last printed row, even when the pull reverses.
  const direction = reverse ? -1 : 1;
  function ridge(offset, color, thickness) {
    ctx.beginPath();
    for (let x = -12; x <= w + 12; x += 4) {
      const yy = inkFront(x, y, w, reverse) + offset * direction;
      if (x === -12) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.stroke();
  }
  ridge(10, '#322d2950', 12);
  ridge(3, '#302f2c', 7);
  ridge(1, '#c4a57c', 2);
  ridge(-3, ink[pass], 6);
  ridge(-5, '#f4dfb579', 1.8);
  ctx.fillStyle = ink[pass];
  for (let j = 0; j < 38; j++) {
    const x = (j * 157 + 63) % w,
      r = 1.2 + 1.8 * (1 + Math.sin(j * 7.12 + frac * 7));
    ctx.beginPath();
    ctx.ellipse(x, inkFront(x, y, w, reverse) - 5 * direction, r * 1.8, r, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
}
// The four ink pulls leave a registered print. The last pull opens its lock.
const inkEnd = 0.6,
  lockStart = 0.63,
  lockOpen = 0.73,
  highWater = 0.97;
const stops = [0.15, 0.3, 0.43, inkEnd, lockOpen, 0.85, highWater];
const lockPlates = [];
const lede = $('.intro .lede');
const routeNotes = [
  {
    en: 'On the map, the canal is one flat blue line. The narrowboat has reached a step.',
    zh: '地图上的运河只是一条蓝线。窄船驶到这里，却遇上了一级台阶。',
    ja: '地図の上では運河は平らな一本の青い線。ここへ来たナローボートは、水の段差に出会います。',
    hi: 'नक्शे पर नहर केवल एक सपाट नीली रेखा है। नैरोबोट यहाँ एक सीढ़ी तक आ पहुँची है।',
  },
  {
    en: 'From the cabin window, the bricks seem to slide down. The boat is rising with the water.',
    zh: '从舷窗看出去，一排排砖仿佛在下滑。水面正托着船，慢慢往上走。',
    ja: '船室の窓から見ると、煉瓦の列が下へ滑っていくようです。水と一緒に船がせり上がっています。',
    hi: 'केबिन की खिड़की से ईंटों की कतारें नीचे खिसकती लगती हैं। नाव पानी के साथ ऊपर उठ रही है।',
  },
  {
    en: 'Eight feet higher, the boat floats out. A passenger pencils one small stair into the blue line.',
    zh: '船升高八英尺，驶出闸室。乘客掏出铅笔，在地图的蓝线上添了一级台阶。',
    ja: '8フィート高くなり、船が閘室を滑り出ます。乗客は鉛筆を取り、青い線に小さな階段をひとつ描き足します。',
    hi: 'आठ फ़ीट ऊपर उठकर नाव बाहर तैरती है। एक यात्री पेंसिल से नीली रेखा में एक छोटी सीढ़ी बना देता है।',
  },
];
const ease = (t) => t * t * (3 - 2 * t);
function chamber(p, level) {
  if (!ctx || p <= lockStart || lockPlates.length !== 3) return;
  const { width, height } = canvas;
  const opening = clamp((p - lockStart) / (lockOpen - lockStart));
  ctx.save();
  if (opening < 1) {
    // The incoming print emerges below the same angled edge as the ink passes.
    const front = (1 - opening) * (height + 160) - 80;
    ctx.beginPath();
    ctx.moveTo(0, front + 70);
    ctx.lineTo(width, front - 70);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.clip();
  }
  ctx.drawImage(lockPlates[0], 0, 0);
  ctx.drawImage(lockPlates[1], 0, -148 * level);
  ctx.drawImage(lockPlates[2], 0, 0);
  ctx.restore();
}
function updatePrint() {
  animation = 0;
  const range = journey.offsetHeight - pin.offsetHeight;
  const manual = range <= 3 || reduced.matches;
  const p = manual ? staticPrint : clamp(-journey.getBoundingClientRect().top / range);
  proof = p;
  const press = clamp(p / inkEnd);
  const phase = press < 0.035 ? 0 : press >= 0.945 ? 5 : Math.floor(((press - 0.035) / 0.91) * 4) + 1;
  const inLock = p >= lockOpen && lockPlates.length === 3;
  const level = ease(clamp((p - lockOpen) / (highWater - lockOpen)));
  const feet = Math.floor(8 * level);

  lede.textContent = tr(routeNotes[inLock ? (feet === 8 ? 2 : 1) : 0]);
  pin.style.setProperty('--sun-lift', -0.22 * level + 'em');
  pin.classList.toggle('lock-visit', inLock);
  $('#ink-name').textContent = inLock
    ? tr({
        en: `Mill Lock · ${feet} ft`,
        zh: `磨坊船闸 · ${feet} 英尺`,
        ja: `ミル・ロック · ${feet} フィート`,
        hi: `मिल लॉक · ${feet} फ़ीट`,
      })
    : tr(labels[phase]);
  $('#gesture').textContent = inLock
    ? tr({
        en: 'Scroll to lift the boat',
        zh: '滚动升降水位',
        ja: 'スクロールして水位を上げる',
        hi: 'नाव उठाने के लिए स्क्रॉल करें',
      })
    : tr({
        en: 'Scroll to pull the ink',
        zh: '滚动拉墨',
        ja: 'スクロールしてインクを刷る',
        hi: 'स्याही खींचने के लिए स्क्रॉल करें',
      });
  $('.ink-track i').style.transform = 'scaleX(' + p + ')';

  $('.plate-name').textContent = inLock ? 'MILL LOCK' : 'ALDER CANAL';
  $('.plate-locus').textContent = inLock ? 'CHAMBER LIFT' : 'LOWER REACH';
  $('.plate-time').textContent = feet + ' FT';
  $('.folio').style.transform = 'rotate(' + (-1.6 + 1.8 * press) + 'deg) scale(' + (1 + 0.02 * press) + ')';
  $('.folio').dataset.ink = String(Math.min(4, phase));
  $('#scene-caption').textContent = inLock
    ? tr({
        en: `The boat floats up beside the fixed brick wall. Water level ${feet} feet.`,
        zh: `水面和船一同升起，砖墙固定。水位 ${feet} 英尺。`,
        ja: `固定された煉瓦壁の横で水面とともに船が上がります。水位 ${feet} フィート。`,
        hi: `स्थिर ईंट की दीवार के पास पानी के साथ नाव ऊपर उठती है। जलस्तर ${feet} फ़ीट।`,
      })
    : tr(labels[phase]);
  const nextText =
    p >= highWater - 0.001
      ? { en: 'Print again ↺', zh: '重新套印 ↺', ja: 'もう一度刷る ↺', hi: 'फिर से छापें ↺' }
      : p >= inkEnd - 0.001
        ? p < lockOpen - 0.001
          ? { en: 'Enter the lock →', zh: '进入船闸 →', ja: '閘門へ入る →', hi: 'लॉक में प्रवेश करें →' }
          : { en: 'Raise the water ↑', zh: '升高水位 ↑', ja: '水位を上げる ↑', hi: 'पानी ऊपर उठाएँ ↑' }
        : { en: 'Pull next ink ↓', zh: '印下一色 ↓', ja: '次の版を刷る ↓', hi: 'अगला रंग छापें ↓' };
  $('#step').textContent = tr(nextText);
  impression(press);
  chamber(p, level);
}
function schedule() {
  if (!animation) animation = requestAnimationFrame(updatePrint);
}
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
reduced.addEventListener('change', schedule);
$('#step').addEventListener('click', () => {
  const range = journey.offsetHeight - pin.offsetHeight;
  const dest = stops.find((value) => value > proof + 0.005) ?? 0;
  if (range <= 3 || reduced.matches) {
    staticPrint = dest;
    schedule();
    return;
  }
  scrollTo({ top: scrollY + journey.getBoundingClientRect().top + dest * range, behavior: 'smooth' });
});
async function loadPlate(name) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = new URL(name, import.meta.url).href;
  await img.decode();
  return img;
}
Promise.all(lockFiles.map(loadPlate))
  .then((loaded) => {
    lockPlates.push(...loaded);
    schedule();
  })
  .catch(() => {
    // The four-ink proof continues to work if the separate lock illustration is unavailable.
  });
Promise.all(filenames.map(loadPlate))
  .then((loaded) => {
    images.push(...loaded);
    schedule();
  })
  .catch(() => {
    // Keep the native image and a direct route to the film when an ink plate is unavailable.
    canvas.hidden = true;
    $('.rail').hidden = true;
    journey.style.height = 'auto';
    pin.style.position = 'relative';
  });

document.addEventListener('exhibit-language', schedule);
schedule();
