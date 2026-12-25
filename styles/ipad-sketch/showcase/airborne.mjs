// All positions are on the same 1774 × 887 pencil sheet.
const turn = 2 * Math.PI;
const clamp = (n) => Math.max(0, Math.min(1, n));

function seedAt(t) {
  const phase = turn * (2.48 * t - 0.18 * Math.sin(4 * t));
  return {
    x: 1222 + 104 * t + 65 * Math.sin(turn * t) + 31 * Math.sin(phase),
    y: 462 + 312 * t - 12 * Math.sin(phase),
    phase,
    size: 1.24 - 0.17 * t,
  };
}
function trail(ctx, at, from, until, hue, dash) {
  if (until <= from) return;
  const first = at(from);
  ctx.beginPath();
  ctx.moveTo(first.x, first.y);
  const count = Math.ceil((until - from) * 85);
  for (let i = 1; i <= count; i++) {
    const point = at(from + ((until - from) * i) / count);
    ctx.lineTo(point.x + 0.55 * Math.sin(i * 2.4), point.y + 0.6 * Math.cos(i * 1.7));
  }
  ctx.strokeStyle = hue;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawMaple(ctx, art, t) {
  trail(ctx, seedAt, 0, t - 0.035, 'rgba(157,82,45,.57)', [15, 7, 2, 7]);
  const p = seedAt(t),
    c = Math.cos(p.phase),
    s = Math.sin(p.phase);
  const rest = Math.atan2(-187, 140);
  const x = Math.cos(rest) * c - 0.8 * s;
  const y = -0.42 + (Math.sin(rest) + 0.42) * c - 0.26 * s;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.size, p.size);
  ctx.save();
  ctx.rotate(Math.atan2(y, x));
  ctx.scale(Math.hypot(x, y), 0.53 + 0.47 * c ** 2);
  ctx.rotate(-rest);
  ctx.drawImage(art.wing, -39, -203);
  ctx.restore();
  ctx.rotate(0.2 * s);
  ctx.scale(0.87 + 0.13 * c ** 2, 1);
  ctx.drawImage(art.nut, -39, -203);
  ctx.restore();
}

function prepareJacket(opening, sheet, surface) {
  const ground = surface(1774, 887);
  const base = ground.getContext('2d');
  // Extend the blank margin of the pencil sheet beneath the maple branch.
  base.drawImage(opening, 0, 0, 556, 850, 0, 0, 1774, 887);
  const branch = surface(1774, 370);
  const layer = branch.getContext('2d');
  layer.drawImage(opening, 0, 0);
  layer.drawImage(sheet, 550, 0, 225, 245, 1197, 215, 225, 245);
  const fade = layer.createLinearGradient(0, 319, 0, 370);
  fade.addColorStop(0, '#000');
  fade.addColorStop(1, 'transparent');
  layer.globalCompositeOperation = 'destination-in';
  layer.fillStyle = fade;
  layer.fillRect(0, 0, 1774, 370);
  base.drawImage(branch, 0, 0);
  function crop(x, y, w, h) {
    const tile = surface(w, h);
    tile.getContext('2d').drawImage(sheet, x, y, w, h, 0, 0, w, h);
    return tile;
  }
  const wing = crop(307, 0, 222, 241),
    nut = crop(307, 0, 222, 241);
  const hub = new Path2D('M14 210 Q12 193 29 184 Q48 173 59 190 Q70 207 54 221 Q36 233 18 218Z');
  for (const [tile, operation] of [
    [wing, 'destination-out'],
    [nut, 'destination-in'],
  ]) {
    const brush = tile.getContext('2d');
    brush.globalCompositeOperation = operation;
    brush.fill(hub);
  }

  const art = { wing, nut };
  return (ctx, t) => {
    ctx.drawImage(ground, 0, 0);
    drawMaple(ctx, art, t);
  };
}
// A click plays the drawing in place. The next scroll can take the pencil
// back mid-stroke. A system request for less motion steps through stills.
async function mountCover() {
  const track = document.querySelector('.cover-reel');
  const stage = track.querySelector('.cover');
  const opening = stage.querySelector('.cover-art');
  const sheet = stage.querySelector('.cutout-sheet');
  const button = stage.querySelector('.cover-trigger');
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!window.Path2D || !window.ResizeObserver || !ctx) {
    document.documentElement.classList.remove('pencil-flight');
    return;
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const captions = [...stage.querySelectorAll('[data-seed-from]')];
  const stops = [0, 0.27, 0.61, 1];
  let paint;
  try {
    await Promise.all([opening.decode(), sheet.decode()]);
    canvas.width = opening.naturalWidth;
    canvas.height = opening.naturalHeight;
    paint = prepareJacket(opening, sheet, (w, h) => {
      const tile = document.createElement('canvas');
      tile.width = w;
      tile.height = h;
      return tile;
    });
  } catch {
    document.documentElement.classList.remove('pencil-flight');
    return;
  }
  let start = 0,
    travel = 1,
    lastY = scrollY;
  let position = 0,
    goal = 0,
    frame = 0,
    previous = 0;
  let started = null,
    handoff = false,
    activeCaption = -1;

  function render(t) {
    position = t;
    paint(ctx, t);
    const which = captions.findLastIndex((line) => t >= Number(line.dataset.seedFrom));
    if (which !== activeCaption) {
      if (activeCaption >= 0) captions[activeCaption].setAttribute('aria-hidden', 'true');
      captions[which].setAttribute('aria-hidden', 'false');
      activeCaption = which;
    }
  }
  function absolute() {
    return clamp((scrollY - start) / travel);
  }
  function animate(now) {
    frame = 0;
    if (reduced.matches) return;
    if (started !== null) {
      const progress = clamp((now - started) / 4300);
      render(progress);
      if (progress === 1) {
        started = null;
        goal = 1;
        previous = 0;
      } else frame = requestAnimationFrame(animate);
      return;
    }
    const distance = goal - position;
    const dt = previous ? Math.min(now - previous, 48) : 16;
    previous = now;
    if (Math.abs(distance) < 0.0006 || scrollY > start + travel + stage.offsetHeight / 2) {
      render(goal);
      previous = 0;
      return;
    }
    const step = Math.min(Math.abs(distance) * (1 - Math.exp(-dt / 50)), dt / 1450);
    render(position + Math.sign(distance) * step);
    frame = requestAnimationFrame(animate);
  }
  function wake() {
    if (!frame && !reduced.matches && (started !== null || goal !== position))
      frame = requestAnimationFrame(animate);
  }
  function scrolled() {
    const delta = scrollY - lastY;
    lastY = scrollY;
    if (!delta || reduced.matches) return;
    if (started !== null) {
      started = null;
      goal = position;
      previous = 0;
    }
    if (handoff && lastY > start && lastY < start + travel) goal = clamp(goal + delta / travel);
    else {
      handoff = false;
      goal = absolute();
    }
    wake();
  }
  function measure() {
    const top = track.getBoundingClientRect().top + scrollY;
    start = Math.max(0, top - document.querySelector('.mast').offsetHeight);
    const distance = track.offsetHeight - stage.offsetHeight;
    travel = distance > 0 ? top + distance - start : stage.offsetHeight * 0.85;
    lastY = scrollY;
    if (!handoff && !reduced.matches) {
      goal = absolute();
      wake();
    }
  }
  function resetPreference() {
    document.documentElement.classList.toggle('pencil-flight', !reduced.matches);
    cancelAnimationFrame(frame);
    started = null;
    handoff = false;
    frame = previous = 0;
    canvas.hidden = false;
    measure();
    goal = reduced.matches ? 0 : absolute();
    render(goal);
  }
  function play() {
    if (reduced.matches) {
      const next = stops.find((t) => t > position + 0.001) ?? 0;
      canvas.hidden = false;
      render(next);
      return;
    }
    cancelAnimationFrame(frame);
    frame = previous = 0;
    handoff = true;
    lastY = scrollY;
    started = performance.now();
    goal = 0;
    render(0);
    wake();
  }
  resetPreference();
  document.documentElement.classList.add('pencil-ready');
  button.hidden = false;
  button.addEventListener('click', play);
  new ResizeObserver(measure).observe(track);
  reduced.addEventListener('change', resetPreference);
  window.addEventListener('scroll', scrolled, { passive: true });
  window.addEventListener('pageshow', measure);
}

if (typeof document !== 'undefined') mountCover();
