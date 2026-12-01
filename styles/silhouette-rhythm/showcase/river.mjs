// A silent scroll score, performed with poses drawn for the two films.
const clamp = (n) => Math.max(0, Math.min(1, n));
const lerp = (a, b, p) => a + (b - a) * p;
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
  const masks = Array.from({ length: 3 }, () =>
    document.createElement('canvas'),
  );
  const [figures, reflections, spray] = masks.map((mask) =>
    mask.getContext('2d'),
  );
  const contexts = [figures, reflections, spray];

  function silhouette(
    pose,
    x,
    y,
    size,
    { angle = 0, mirror = false, alpha = 1, surface = y } = {},
  ) {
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
        height,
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
    const settle = cue(0.2, 0.4, p),
      cross = cue(0.45, 0.625, p),
      release = cue(0.775, 0.98, p);
    const horizon =
      h * ((narrow ? 0.6 : 0.575) - 0.095 * settle + 0.02 * cross);
    const sunX = w * ((narrow ? 0.67 : 0.73) - 0.105 * settle + 0.095 * cross);
    const sunY =
      horizon - h * (0.225 - 0.125 * settle + 0.05 * cross - 0.19 * release);
    const focal = h * (2.55 + 0.4 * settle + 0.37 * cross);
    const radius =
      h * ((narrow ? 0.159 : 0.215) - 0.047 * settle + 0.052 * cross);
    const oars = 1 - cross,
      legs = cross;
    const unit = narrow
      ? Math.min(h * 0.55, w * 0.9)
      : Math.max(h * 0.58, w * 0.44);
    const clock = 1.61 + p * 7.8;
    const nearX = w * ((narrow ? 0.64 : 0.735) - 0.67 * settle - 0.4 * cross);
    const water = horizon + h * (narrow ? 0.085 : 0.115);
    for (let i = 0; i < 3; i++) {
      const x = w * (0.48 + i * 0.28 - 0.52 * settle - 0.83 * cross);
      silhouette(
        cel(clock + 0.15 * i),
        x,
        horizon + h * (0.026 + i * 0.006),
        unit * (0.185 + 0.024 * i),
        { alpha: oars },
      );
    }
    silhouette(cel(clock), nearX, water, unit * (narrow ? 1.22 : 1.28), {
      alpha: oars,
    });
    for (let i = 0; i < 3; i++) {
      const age = (clock * 0.84 + i / 3) % 1;
      ring(
        nearX + unit * 0.2,
        water + h * 0.006,
        unit * (0.023 + 0.14 * age),
        0.42 * (1 - age) * oars,
        h,
      );
    }

    // The parcel breaks the surface. The incoming foot arrives on the same ripple.
    const parcel = cue(0.16, 0.28, p) * (1 - cue(0.48, 0.59, p));
    const basin = horizon + h * 0.15;
    const hitX = w * (0.64 + 0.036 * settle);
    const fall = cue(0.23, 0.397, p);
    const y =
      basin - h * (0.41 * (1 - fall) + 0.125 * Math.sin(Math.PI * fall));
    silhouette(48, hitX, y, unit * 0.54, {
      alpha: parcel,
      angle: (1 - fall) * -0.5,
      surface: basin,
    });
    const impact = clamp((p - 0.385) / 0.16);
    for (let i = 0; i < 4; i++) {
      const age = clamp(impact * 1.32 - i * 0.105);
      ring(
        hitX,
        basin + h * 0.008,
        w * (0.008 + 0.135 * age),
        parcel * Math.sin(Math.PI * age) * 0.83,
        h,
      );
    }
    spray.fillStyle = '#fff';
    for (let i = 0; i < 22; i++) {
      const angle = i * 2.39996,
        strength = 0.5 + 0.5 * Math.sin(i * 7.11) ** 2;
      const rise = clamp(impact / 0.8);
      if (rise <= 0 || rise >= 1) continue;
      spray.globalAlpha = parcel * (1 - rise) * 0.92;
      spray.beginPath();
      spray.arc(
        hitX + Math.cos(angle) * rise * h * 0.16,
        basin - h * Math.sin(Math.PI * rise) * strength * 0.127,
        h * (0.0016 + 0.0011 * strength),
        0,
        tau,
      );
      spray.fill();
    }
    spray.globalAlpha = 1;

    const bugX = w * (0.96 - 0.28 * cross + 0.024 * release);
    const footY = horizon + h * 0.103;
    const bugSize = unit * (narrow ? 1.32 : 1.23);
    silhouette(
      24 + cel(0.12 + 2.55 * cue(0.54, 0.78, p) + release * 0.39),
      bugX,
      footY,
      bugSize,
      { mirror: true, alpha: legs },
    );
    const seedX = bugX - bugSize * 0.29 + w * 0.165 * release;
    const seedY = footY - h * (0.018 + 0.38 * release);
    silhouette(49, seedX, seedY, unit * 0.36, {
      alpha: legs,
      angle: -0.35 + 0.64 * release,
      surface: footY,
    });
    for (let i = 0; i < 3; i++) {
      const age = clamp((p - 0.67 - i * 0.04) / 0.31);
      ring(
        bugX - bugSize * 0.29,
        footY + h * 0.005,
        w * 0.133 * age,
        (1 - age) * legs * 0.75,
        h,
      );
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
      masks,
    );
  }
  return render;
}
