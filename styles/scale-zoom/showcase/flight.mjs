// Native document travel drives the camera. A new image opens inside the point of focus.
const frames = [
  { image: 'saturn', target: [0.76, 0.49], aspect: 1.5, fit: 1.04, ring: 0.069 },
  { image: 'fragment', target: [0.48, 0.45], aspect: 800 / 760, fit: 0.85, ring: 0.071 },
  { image: 'water', target: [0.51, 0.6], aspect: 1, fit: 0.76, ring: 0.085 },
];
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => {
  const q = clamp(x);
  return q * q * (3 - 2 * q);
};
const mix = (a, b, t) => a + (b - a) * t;
const tau = Math.PI * 2;
const navy = '#1d2052',
  gold = '#ffc84a',
  mist = '#9298d4';
const distance = ['500,000 km', '40 cm', '0.60 nm'];
const copy = [
  {
    en: ['Into the', 'rings.', 'From here, Saturn’s rings look solid. Fly closer.'],
    zh: ['飞入', '土星环', '从这里看，土星环连成一片。再飞近一点。'],
    ja: ['土星の', '環へ。', 'ここからは一枚の板のように見えます。もっと近づいてみましょう。'],
    hi: ['छल्लों के', 'भीतर।', 'यहाँ से शनि के छल्ले ठोस लगते हैं। और क़रीब चलें।'],
  },
  {
    en: ['A piece', 'of ice.', 'One particle could sit on a fingertip. Look inside it.'],
    zh: ['一颗', '冰粒', '一颗冰粒，就能放在指尖。再往里面看看。'],
    ja: ['ひと粒の', '氷。', '指先に載るほどの小さな粒。その中をのぞいてみましょう。'],
    hi: ['बर्फ़ का', 'एक कण।', 'एक कण उँगली की नोक पर टिक सकता है। इसके भीतर देखें।'],
  },
  {
    en: [
      'A little',
      'water.',
      'Two hydrogen atoms and one oxygen. Put the ice back in sunlight, and a ring shines.',
    ],
    zh: ['一个', '水分子', '两个氢原子，一个氧原子。无数这样的冰粒在阳光下映亮了土星环。'],
    ja: [
      'ひとつの',
      '水分子。',
      '水素原子が2つ、酸素原子が1つ。氷が太陽光を浴びると、環全体が輝きます。',
    ],
    hi: [
      'थोड़ा-सा',
      'जल।',
      'दो हाइड्रोजन और एक ऑक्सीजन परमाणु। बर्फ़ पर धूप पड़ते ही पूरा छल्ला चमक उठता है।',
    ],
  },
];
export function mountFlight(getLang) {
  const section = document.querySelector('.journey'),
    view = section.querySelector('.view');
  const canvas = document.querySelector('#lens'),
    ctx = canvas.getContext('2d');
  const ruler = section.querySelector('.ruler'),
    buttons = [...ruler.querySelectorAll('button')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pictures = {};
  let width = 1,
    height = 1,
    progress = 0,
    active = -1,
    pending = 0,
    visible = true,
    complete = false;
  let sizeRatio = 1;
  const stars = Array.from({ length: 59 }, (_, i) => ({
    x: (i * 0.61803398875 + 0.07) % 1,
    y: (i * 0.38196601125 + i * i * 0.0314 + 0.05) % 1,
    r: i % 9 === 0 ? 3 + (i % 3) : 0.7 + (i % 3) * 0.38,
  }));
  const circle = (x, y, r, style, line = false) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    if (line) {
      ctx.strokeStyle = style;
      ctx.stroke();
    } else {
      ctx.fillStyle = style;
      ctx.fill();
    }
  };
  function star(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.13, y - r * 0.15, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.14, y + r * 0.15, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.14, y + r * 0.15, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.13, y - r * 0.15, x, y - r);
    ctx.fill();
  }
  function geometry(i) {
    const f = frames[i],
      narrow = matchMedia('(max-width:700px) and (min-height:485px)').matches;
    const cx = width * (narrow ? 0.5 : 0.57),
      cy = height * (narrow ? 0.51 : 0.5);
    const w = Math.min(width * f.fit, height * (i === 0 ? 2.15 : 1.15)),
      h = w / f.aspect;
    return { cx, cy, w, h, tx: cx + (f.target[0] - 0.5) * w, ty: cy + (f.target[1] - 0.5) * h };
  }
  function background(i) {
    ctx.fillStyle = navy;
    ctx.fillRect(0, 0, width, height);
    stars.forEach((s, j) => {
      const x = ((s.x + 0.081 * i) % 1) * width,
        y = ((s.y + 0.17 * i) % 1) * height;
      if (s.r > 2) star(x, y, s.r, j % 2 ? '#8189ba' : '#e5d6b8');
      else circle(x, y, s.r, '#686e9b');
    });
    const { cx, cy, w } = geometry(i);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.28);
    ctx.lineWidth = 0.85;
    ctx.strokeStyle = '#424878';
    for (const [major, minor] of [
      [0.56, 0.36],
      [0.64, 0.48],
    ]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, w * major, w * minor, 0, 0, tau);
      ctx.stroke();
    }
    ctx.restore();
  }
  function layer(i) {
    background(i);
    const g = geometry(i),
      pic = pictures[frames[i].image];
    ctx.drawImage(pic, g.cx - g.w / 2, g.cy - g.h / 2, g.w, g.h);
  }
  function focus(i, x, y, r, intensity) {
    ctx.save();
    ctx.globalAlpha = intensity;
    ctx.lineWidth = 1.3;
    circle(x, y, r, '#ffc84a', true);
    circle(x, y, r + 4, '#b39663', true);
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2,
        co = Math.cos(a),
        si = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(x + (r - 2) * co, y + (r - 2) * si);
      ctx.lineTo(x + (r + 8) * co, y + (r + 8) * si);
      ctx.strokeStyle = gold;
      ctx.stroke();
    }
    ctx.restore();
  }
  function render() {
    pending = 0;
    if (!complete || !visible) return;
    const raw = Math.min(2, progress * 2),
      index = Math.min(1, Math.floor(raw)),
      fraction = raw - index;
    const dive = ease((fraction - 0.23) / 0.67),
      lock = ease(fraction / 0.21);
    const from = geometry(index),
      to = geometry(index + 1);
    const mx = mix(from.tx, to.cx, dive),
      my = mix(from.ty, to.cy, dive);
    ctx.setTransform(sizeRatio, 0, 0, sizeRatio, 0, 0);
    ctx.fillStyle = navy;
    ctx.fillRect(0, 0, width, height);
    // Keep the band's target fixed while its outgoing plate grows.
    ctx.save();
    ctx.translate(mx, my);
    ctx.scale(1 + 0.92 * dive, 1 + 0.92 * dive);
    ctx.translate(-from.tx, -from.ty);
    layer(index);
    ctx.restore();
    const small = Math.min(width, height);
    const radius = small * 0.05 + Math.hypot(width, height) * dive;
    if (dive > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(mx, my, radius, 0, tau);
      ctx.clip();
      // The glass is opaque, even beyond the edges of the incoming drawing.
      ctx.fillStyle = navy;
      ctx.fillRect(0, 0, width, height);
      ctx.translate(mx, my);
      const mag = mix(0.78, 1, dive);
      ctx.scale(mag, mag);
      ctx.translate(-to.cx, -to.cy);
      layer(index + 1);
      ctx.restore();
      if (dive < 0.93) {
        ctx.lineWidth = 2;
        circle(mx, my, radius, gold, true);
      }
    }
    const scene = Math.min(2, index + (dive > 0.5 ? 1 : 0)),
      g = geometry(scene);
    const targetX = scene === index ? mx : g.tx,
      targetY = scene === index ? my : g.ty;
    const approach = scene === index ? lock * (1 - dive) : 0;
    const flyX = Math.max(
      width * 0.145,
      g.cx - g.w * (scene === 0 ? 0.37 : 0.4) + g.w * 0.075 * approach,
    );
    const flyY = g.cy + g.h * 0.27 - Math.sin(progress * Math.PI * 5) * small * 0.065;
    const flyWidth = Math.min(Math.max(54, width * 0.135), height * 0.33);
    const strength = Math.min(1, Math.abs(0.5 - dive) * 3.3);
    ctx.save();
    ctx.globalAlpha = strength;
    for (let n = 1; n <= 14; n++) {
      const time = n / 15;
      const bend = Math.sin(time * Math.PI) * small * 0.065;
      circle(
        mix(flyX, targetX, time),
        mix(flyY, targetY, time) - bend,
        n < 12 ? 1.1 + ((n + Math.floor(progress * 30)) % 4) * 0.26 : 1.1,
        gold,
      );
    }
    ctx.drawImage(
      pictures.firefly,
      flyX - flyWidth * 0.5,
      flyY - flyWidth * 0.38,
      flyWidth,
      (flyWidth * 370) / 520,
    );
    ctx.restore();
    focus(
      scene,
      targetX,
      targetY,
      Math.max(9, g.w * frames[scene].ring * 0.45),
      strength * (0.65 + 0.35 * lock),
    );
    if (strength > 0.65 && height > 215) {
      const labels = {
        en: ['RING PLANE', 'ICE SURFACE', 'OXYGEN'],
        zh: ['环面', '冰面', '氧原子'],
        ja: ['環の面', '氷の表面', '酸素原子'],
        hi: ['छल्लों का तल', 'बर्फ़ की सतह', 'ऑक्सीजन'],
      };
      const name = (labels[getLang()] || labels.en)[scene];
      ctx.save();
      ctx.globalAlpha = strength;
      ctx.font = '600 ' + Math.max(10, Math.min(13, width * 0.015)) + 'px Jost, sans-serif';
      const labelW = ctx.measureText(name).width + 16;
      const labelX = Math.min(width - labelW - 14, Math.max(45, targetX + g.w * 0.04)),
        labelY = Math.max(24, targetY - g.h * 0.24);
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = '#c6b583';
      ctx.beginPath();
      ctx.moveTo(targetX + 8, targetY - 12);
      ctx.lineTo(labelX + 5, labelY + 5);
      ctx.lineTo(labelX + labelW, labelY + 5);
      ctx.stroke();
      ctx.fillStyle = navy;
      ctx.fillRect(labelX, labelY - 11, labelW, 16);
      ctx.fillStyle = gold;
      ctx.textAlign = 'center';
      ctx.fillText(name, labelX + labelW / 2, labelY + 1);
      ctx.restore();
    }
    canvas.dataset.stop = String(scene);
    document.querySelector('.sky').classList.add('drawn');
    updateText(scene);
  }
  function updateText(scene, force = false) {
    if (active === scene && !force) return;
    active = scene;
    const lang = getLang();
    const [one, two, line] = copy[scene][lang] || copy[scene].en;
    document.querySelector('#title-top').textContent = one;
    document.querySelector('#title-bottom').textContent = two;
    document.querySelector('#caption').textContent = line;
    document.querySelector('#distance').textContent = distance[scene];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === scene)));
  }
  function request() {
    if (!pending && visible) pending = requestAnimationFrame(render);
  }
  function measure() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    sizeRatio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * sizeRatio);
    canvas.height = Math.round(height * sizeRatio);
    sync();
  }
  function sync() {
    if (!motion.matches) {
      const box = section.getBoundingClientRect();
      progress = clamp(-box.top / Math.max(1, section.offsetHeight - view.offsetHeight));
    }
    ruler.style.setProperty('--progress', progress * 100 + '%');
    request();
  }
  buttons.forEach((button, i) =>
    button.addEventListener('click', () => {
      if (motion.matches) {
        progress = i / 2;
        sync();
        updateText(i);
        return;
      }
      const top = scrollY + section.getBoundingClientRect().top;
      window.scrollTo({
        top: top + (i / 2) * (section.offsetHeight - view.offsetHeight),
        behavior: 'smooth',
      });
    }),
  );
  new ResizeObserver(measure).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) sync();
  }).observe(section);
  addEventListener('scroll', sync, { passive: true });
  motion.addEventListener('change', () => {
    progress = 0;
    sync();
  });
  Promise.all(
    [...frames.map((x) => x.image), 'firefly'].map(async (name) => {
      const image = new Image();
      image.src = new URL(name + '.webp', import.meta.url);
      await image.decode();
      pictures[name] = image;
    }),
  )
    .then(() => {
      complete = true;
      document.documentElement.classList.add('ready');
      measure();
    })
    .catch(() => {});
  updateText(0);
  return () => {
    updateText(Math.max(0, active), true);
    sync();
  };
}
