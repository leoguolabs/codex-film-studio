const ink = '#161c3a', paper = '#f8f7f3', blue = '#2138c8', green = '#0e9f7a', yellow = '#f4e04d';
const tau = 2 * Math.PI;
const clamp = n => Math.max(0, Math.min(1, n));
const between = (v, a, b) => clamp((v - a) / (b - a));
const smooth = x => x * x * (3 - 2 * x);
const mix = (a, b, t) => a + (b - a) * t;

export function mountGeometry(getLang) {
  const section = document.querySelector('#plate'), canvas = document.querySelector('#geometry');
  const ctx = canvas.getContext('2d'), mast = document.querySelector('.mast'), proof = document.querySelector('.proof');
  const reading = document.querySelector('#reading'), legend = document.querySelector('#legend');
  const dot = document.querySelector('.progress i'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let scheduled = false;
  function circle(x, y, r, fill, stroke = '') {
    ctx.beginPath(); ctx.arc(x, y, r, 0, tau); ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function line(x1, y1, x2, y2, color, weight) {
    ctx.strokeStyle = color; ctx.lineWidth = weight;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  function wheel(w, h, p, mobile) {
    const roll = between(p, .012, .44), hinge = smooth(between(p, .32, .52));
    const startR = Math.min(w * (mobile ? .225 : .135), h * (mobile ? .17 : .227));
    const r = mix(startR, Math.min(w * .111, h * .145), hinge);
    const origin = mix(w * (mobile ? .55 : .715), (w - tau * r) / 2, smooth(between(p, .012, .45)));
    const base = mix(h * (mobile ? .83 : .79), h * .72, hinge);
    const slope = mix(-.145, 0, hinge), angle = roll * tau;
    const markX = t => r * (t - Math.sin(t)), markY = t => r * (Math.cos(t) - 1);
    ctx.save(); ctx.translate(origin, base); ctx.rotate(slope);
    ctx.fillStyle = blue; ctx.fillRect(-w * 2, 0, w * 5, h * 2);
    line(-w * 2, 0, w * 3, 0, ink, 1.5);
    const unit = r / 5;
    for (let i = -Math.ceil(w / unit) - 1; i <= Math.ceil(2 * w / unit); i++) {
      const major = i % 10 === 0;
      line(i * unit, 2, i * unit, major ? 16 : 7, '#acb6f2', major ? 1.25 : .7);
    }
    if (roll > 0) {
      ctx.beginPath(); ctx.moveTo(0, 0);
      const samples = Math.ceil(roll * 300);
      for (let i = 1; i <= samples; i++) { const t = angle * i / samples; ctx.lineTo(markX(t), markY(t)); }
      ctx.strokeStyle = green; ctx.lineWidth = Math.max(2.4, r * .034); ctx.stroke();
    }
    const cx = r * angle;
    ctx.save(); ctx.translate(cx, -r); ctx.rotate(angle);
    ctx.lineWidth = Math.max(1, r * .012);
    circle(0, 0, r, paper, ink);
    circle(0, 0, r * .86, green);
    circle(0, r * .04, r * .67, yellow);
    circle(0, r * .09, r * .44, blue);
    circle(0, r * .1, r * .25, paper);
    line(0, 0, 0, r, ink, Math.max(1, r * .015));
    circle(0, 0, r * .055, ink);
    ctx.restore();
    ctx.lineWidth = Math.max(1.5, r * .015);
    circle(markX(angle), markY(angle), Math.max(4.5, r * .073), green, paper);
    ctx.restore();
    const iris = smooth(between(p, .52, .65));
    if (iris) {
      const x = origin + cx, y = base - r * 1.57;
      circle(x, y, iris * Math.hypot(w, h) * 1.2, yellow);
    }
  }
  function squares(w, h, p, mobile) {
    ctx.fillStyle = yellow; ctx.fillRect(0, 0, w, h);
    const reveal = smooth(between(p, .65, .76)), travel = smooth(between(p, .79, .965));
    const size = Math.min(w * (mobile ? .275 : .205), h * (mobile ? .20 : .255));
    const x = w * (mobile ? .5 : .62), y = h * (mobile ? .595 : .53);
    ctx.save(); ctx.translate(x, y); ctx.scale(mix(5.8, 1, reveal), mix(5.8, 1, reveal));
    ctx.globalAlpha = reveal;
    const guides = 'rgba(22,28,58,.36)';
    line(-w, 0, w, 0, guides, 1); line(0, -h, 0, h, guides, 1);
    ctx.save(); ctx.rotate(Math.PI / 4); ctx.strokeStyle = guides; ctx.lineWidth = 1.5;
    ctx.setLineDash([4,5]); ctx.strokeRect(-size / Math.SQRT2, -size / Math.SQRT2, Math.SQRT2 * size, Math.SQRT2 * size); ctx.restore();
    const gap = size * .15;
    const destination = [[-size-gap,-size/2,0],[-gap,size/2,Math.PI],[size+gap,size/2,Math.PI],[gap,-size/2,tau]];
    [blue, paper, blue, green].forEach((color, i) => {
      const [endX,endY,endA] = destination[i];
      ctx.save(); ctx.translate(endX * travel, endY * travel);
      ctx.rotate(mix(i * Math.PI / 2, endA, travel)); ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(size, 0); ctx.lineTo(0, size); ctx.closePath();
      ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }
  function frame() {
    scheduled = false;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sectionBox = section.getBoundingClientRect(), stickyTop = document.querySelector('header').offsetHeight;
    const p = reduced.matches ? 0 : clamp((stickyTop - sectionBox.top) / (sectionBox.height - h));
    const mobile = w <= 700;
    ctx.fillStyle = paper; ctx.fillRect(0, 0, w, h);
    if (p < .65) { wheel(w, h, p, mobile); } else { squares(w, h, p, mobile); }
    const title = 1 - smooth(between(p, .045, .22));
    const first = smooth(between(p, .24, .40)) * (1 - smooth(between(p, .51, .60)));
    const second = smooth(between(p, .71, .785));
    mast.style.opacity = title;
    mast.style.transform = 'translateY(' + ((1-title)*-22) + 'px)';
    proof.style.opacity = Math.max(first, second);
    reading.textContent = p < .65 ? 'π × d' : '2 × A';
    const l = getLang();
    const leg1 = {en:'The length of one turn',zh:'一圈的距离',ja:'1回転の距離',hi:'एक चक्कर की लंबाई'};
    const leg2 = {en:'Four triangles, two squares',zh:'四块三角形，两个正方形',ja:'4つの三角形、2つの正方形',hi:'चार त्रिभुज, दो वर्ग'};
    legend.textContent = p < .65 ? (leg1[l] || leg1.en) : (leg2[l] || leg2.en);
    dot.style.left = (p * 100) + '%';
  }
  function request() { if (!scheduled) { scheduled = true; requestAnimationFrame(frame); } }
  new ResizeObserver(request).observe(canvas);
  addEventListener('scroll', request, {passive:true});
  reduced.addEventListener('change', request);
  frame();
  return request;
}
