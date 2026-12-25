const ink = '#161c3a',
  paper = '#f8f7f3',
  blue = '#2138c8',
  green = '#0e9f7a',
  yellow = '#f4e04d';
const clamp = (n) => Math.max(0, Math.min(1, n));
const between = (v, a, b) => clamp((v - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const mix = (a, b, t) => a + (b - a) * t;

export function mountGeometry(getLang) {
  const section = document.querySelector('#plate'),
    canvas = document.querySelector('#geometry');
  const ctx = canvas.getContext('2d'),
    mast = document.querySelector('.mast'),
    proof = document.querySelector('.proof');
  const legend = document.querySelector('#legend');
  const dot = document.querySelector('.progress i'),
    reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let scheduled = false;
  function line(x1, y1, x2, y2, color, weight) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function squares(w, h, p, mobile) {
    const unfold = smooth(between(p, 0.09, 0.49));
    const travel = smooth(between(p, 0.58, 0.91));
    const size = Math.min(w * (mobile ? 0.338 : 0.202), h * (mobile ? 0.201 : 0.293));
    const x = w * (mobile ? 0.5 : mix(0.731, 0.606, unfold));
    const y = h * (mobile ? 0.628 : 0.484);
    ctx.save();
    ctx.translate(x, y);
    const guides = 'rgba(22,28,58,.28)';
    line(-w, 0, w, 0, guides, 1);
    line(0, -h, 0, h, guides, 1);
    // The blue triangle is half the original square. Its diagonal
    // is the first of four equal sides around the centre.
    ctx.save();
    ctx.globalAlpha = 1 - travel;
    ctx.fillStyle = yellow;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.fillRect(-size, 0, size, size);
    ctx.strokeRect(-size, 0, size, size);
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(-size, 0);
    ctx.lineTo(0, -size);
    ctx.lineTo(size, 0);
    ctx.lineTo(0, size);
    ctx.stroke();
    ctx.restore();
    const gap = size * 0.109;
    const destination = [
      [-size - gap, -size / 2, 0],
      [-gap, size / 2, Math.PI],
      [size + gap, size / 2, Math.PI],
      [gap, -size / 2, 2 * Math.PI],
    ];
    [green, blue, yellow, blue].forEach((color, i) => {
      const [endX, endY, endA] = destination[i];
      const grow = i === 1 ? 1 : smooth(between(unfold, [0.57, 0, 0, 0.29][i], [1, 1, 0.43, 0.72][i]));
      ctx.save();
      ctx.translate(endX * travel, endY * travel);
      ctx.rotate(mix((i * Math.PI) / 2, endA, travel));
      ctx.scale(grow, grow);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(size, 0);
      ctx.lineTo(0, size);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    });
    if (travel < 1) {
      ctx.globalAlpha = 1 - travel;
      line(-size, 0, 0, size, ink, 5);
      for (const [a, b] of [
        [-size, 0],
        [0, size],
      ]) {
        ctx.beginPath();
        ctx.arc(a, b, size * 0.038, 0, 2 * Math.PI);
        ctx.fillStyle = ink;
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function frame() {
    scheduled = false;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sectionBox = section.getBoundingClientRect(),
      stickyTop = document.querySelector('header').offsetHeight;
    const p = reduced.matches ? 0 : clamp((stickyTop - sectionBox.top) / (sectionBox.height - h));
    const mobile = w <= 700;
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, w, h);

    squares(w, h, p, mobile);
    const title = 1 - smooth(between(p, 0.06, 0.25));
    const second = smooth(between(p, 0.29, 0.42));
    mast.style.opacity = title;
    mast.style.transform = 'translateY(' + (1 - title) * -22 + 'px)';
    proof.style.opacity = second;
    const l = getLang();
    const split = {
      en: 'Four triangles, two squares',
      zh: '四块三角形，两个正方形',
      ja: '4つの三角形、2つの正方形',
      hi: 'चार त्रिभुज, दो वर्ग',
    };

    const diagonal = {
      en: 'A new square on the diagonal',
      zh: '用对角线作边，画一个新正方形',
      ja: '対角線を辺にした新しい正方形',
      hi: 'विकर्ण पर बना नया वर्ग',
    };
    const label = p < 0.6 ? diagonal : split;
    legend.textContent = label[l] || label.en;
    dot.style.left = p * 100 + '%';
  }
  function request() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(frame);
    }
  }
  new ResizeObserver(request).observe(canvas);
  addEventListener('scroll', request, { passive: true });
  reduced.addEventListener('change', request);
  frame();
  return request;
}
