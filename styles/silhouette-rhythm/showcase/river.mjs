const clamp = (n) => Math.max(0, Math.min(1, n));

const cue = (a, b, t) => {
  const n = clamp((t - a) / (b - a));
  return n * n * (3 - 2 * n);
};
const tau = 2 * Math.PI;
const cel = (phase) => Math.floor((((phase % 1) + 1) % 1) * 24);
const sheetWidth = 448,
  sheetHeight = 260;

export async function river(canvas) {
  const cast = new Image();
  cast.src = new URL('./cast.webp', import.meta.url);
  await cast.decode();
  let compose;
  try {
    compose = window.SKY.make(canvas);
    canvas.dataset.medium = 'webgl';
  } catch {
    const { dusk } = await import('./dusk.mjs');
    compose = dusk(canvas);
    canvas.dataset.medium = 'canvas';
  }
  const masks = Array.from({ length: 3 }, () => document.createElement('canvas'));
  const [figures, reflections, spray] = masks.map((mask) => mask.getContext('2d'));
  const contexts = [figures, reflections, spray];

  function silhouette(pose, x, y, size, { angle = 0, mirror = false, alpha = 1, surface = y } = {}) {
    if (alpha <= 0) return;
    const height = (size * sheetHeight) / sheetWidth;
    for (const [index, ctx] of [figures, reflections].entries()) {
      ctx.save();
      ctx.beginPath();
      if (index) ctx.rect(0, surface, canvas.width, canvas.height - surface);
      else ctx.rect(0, 0, canvas.width, surface + 1);
      ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.translate(x, index ? 2 * surface - y : y);
      ctx.scale(mirror ? -1 : 1, index ? -1 : 1);
      ctx.rotate(angle);
      ctx.drawImage(
        cast,
        (pose % 6) * sheetWidth,
        Math.floor(pose / 6) * sheetHeight,
        sheetWidth,
        sheetHeight,
        -size / 2,
        -height * 0.82,
        size,
        height
      );
      ctx.restore();
    }
  }

  function ring(x, y, r, weight, h) {
    if (r < 1 || weight <= 0) return;
    for (const [ctx, offset] of [
      [spray, 0],
      [reflections, 2],
    ]) {
      ctx.save();
      ctx.globalAlpha = weight;
      ctx.lineWidth = Math.max(1, h * 0.002);
      ctx.strokeStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(x, y + offset, r, Math.max(1, r * 0.065), 0, 0, tau);
      ctx.stroke();
      ctx.restore();
    }
  }

  function render(p) {
    const box = canvas.getBoundingClientRect();
    const factor = Math.min(1.4, 1240 / box.width, 780 / box.height);
    const w = Math.max(2, Math.round(box.width * factor));
    const h = Math.max(2, Math.round(box.height * factor));
    if (canvas.width !== w || canvas.height !== h) {
      for (const c of [canvas, ...masks]) {
        c.width = w;
        c.height = h;
      }
    }
    for (const ctx of contexts) ctx.clearRect(0, 0, w, h);
    const narrow = box.width < 700;
    const release = cue(0.62, 0.98, p);
    const horizon = h * (narrow ? 0.525 : 0.5);
    const sunX = w * (narrow ? 0.66 : 0.72);
    const sunY = horizon - h * (0.15 - 0.19 * release);
    const focal = h * 3.32;
    const radius = h * (narrow ? 0.164 : 0.22);
    const unit = narrow ? Math.min(h * 0.55, w * 0.9) : Math.max(h * 0.58, w * 0.44);
    const clock = 1.61 + p * 7.8;
    const bugX = w * ((narrow ? 0.575 : 0.68) + 0.024 * release);
    const footY = horizon + h * 0.103;
    const bugSize = unit * (narrow ? 1.32 : 1.23);
    silhouette(24 + cel(0.12 + 2.55 * cue(0.01, 0.66, p) + release * 0.39), bugX, footY, bugSize, {
      mirror: true,
      alpha: 1,
    });
    const seedX = bugX - bugSize * 0.29 + w * 0.165 * release;
    const seedY = footY - h * (0.018 + 0.38 * release);
    silhouette(49, seedX, seedY, unit * 0.36, {
      alpha: 1,
      angle: -0.35 + 0.64 * release,
      surface: footY,
    });
    for (let i = 0; i < 3; i++) {
      const age = clamp((p - 0.35 - i * 0.04) / 0.31);
      ring(bugX - bugSize * 0.29, footY + h * 0.005, w * 0.133 * age, (1 - age) * 0.75, h);
    }
    compose(
      {
        T: clock,
        hor: horizon,
        fpx: focal,
        yaw: 0,
        cx: p * 0.9,
        ch: 0.57,
        sunR: radius / focal,
        ph: 0.16 + 0.65 * p,
        pulse: 0.19 * (1 - Math.cos(clock * tau)),
        flash: 0,
        rays: 1,
        sun: [(sunX - w / 2) / focal, (horizon - sunY) / focal],
        vs: 1.73,
      },
      masks
    );
  }
  return render;
}
