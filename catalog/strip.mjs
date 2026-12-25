// WebP contact prints are read in row order. Decode the next
// sheet while the current shot is still visible. No second video or clock.
export function frameStrip(canvas, sheets, columns = 6, rows = 5) {
  const cells = rows * columns;
  const context = canvas.getContext('2d');
  const cache = new Map();
  let position = 0;

  function prepare(index) {
    if (index >= sheets.length || cache.has(index)) return;
    const image = new Image();
    cache.set(index, image);
    image.onload = () => {
      if (index === Math.floor(position / cells)) paint();
    };
    image.src = sheets[index];
  }

  function paint() {
    const index = Math.floor(position / cells);
    const frame = position % cells;
    // Long plates can span many contact sheets. Keep only the immediate neighbours.
    for (const key of cache.keys()) {
      if (Math.abs(key - index) <= 1) continue;
      cache.get(key).onload = null;
      cache.delete(key);
    }
    prepare(index);
    if (frame >= cells * 0.4) prepare(index + 1);
    const picture = cache.get(index);
    if (!context || !picture?.naturalWidth) return false;
    const w = picture.naturalWidth / columns;
    const h = picture.naturalHeight / rows;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    context.clearRect(0, 0, w, h);
    context.drawImage(picture, frame % columns * w, Math.floor(frame / columns) * h, w, h, 0, 0, w, h);
    canvas.hidden = false;
    canvas.dataset.ready = '';
    return true;
  }

  return progress => {
    position = Math.floor(Math.max(0, Math.min(sheets.length * cells - 1, progress * sheets.length * cells)));
    return paint();
  };
}

// Run a short excerpt once when its cover is in view. A slow connection
// should delay the opening frame, never cause the entire shot to be skipped.
function showExposure(canvas) {
  const master = document.querySelector('studio-screening')?.dataset.passages;
  const sheet = master?.split(' ')[0] ?? 'passage-1.webp';
  const draw = frameStrip(canvas, [sheet]);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const last = Number(canvas.dataset.exposure);
  let start;
  let task;
  function play(now) {
    start ??= now;
    const seconds = (now - start) / 1000;
    draw(still.matches ? last : Math.min(last, seconds / 3));
    if (!still.matches && seconds < last * 3) task = requestAnimationFrame(play);
  }
  const ready = new MutationObserver(() => {
    ready.disconnect();
    task = requestAnimationFrame(play);
  });
  ready.observe(canvas, {attributes: true, attributeFilter: ['data-ready']});
  draw(still.matches ? last : 0);
  still.addEventListener('change', () => {
    cancelAnimationFrame(task);
    draw(last);
  });
  addEventListener('pagehide', () => cancelAnimationFrame(task), {once: true});
}

for (const canvas of document.querySelectorAll('canvas[data-exposure]')) showExposure(canvas);

// A pinned spread can be scrubbed in both directions. The same stops work
// by keyboard or touch when reduced motion collapses the scrolling distance.
export function turnPages(stage, pin, positions, render) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stops = [...stage.querySelectorAll('[data-step]')];
  let chosen = positions[0];
  let pending = false;
  let active = -1;

  function bounds() {
    const inset = parseFloat(getComputedStyle(pin).top) || 0;
    const top = stage.getBoundingClientRect().top - inset;
    const distance = stage.offsetHeight - pin.offsetHeight;
    return {top, distance};
  }

  function turn() {
    pending = false;
    const {top, distance} = bounds();
    const progress = motion.matches || distance < 1 ? chosen : Math.min(1, Math.max(0, -top / distance));
    const step = render(progress);
    if (step === active) return;
    active = step;
    stops.forEach((stop, i) => stop.setAttribute('aria-pressed', String(i === step)));
    for (const caption of stage.querySelectorAll('[data-page]')) {
      caption.hidden = Number(caption.dataset.page) !== step;
    }
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(turn);
  }

  function choose(position) {
    const {top, distance} = bounds();
    chosen = position;
    if (!motion.matches && distance > 0) {
      scrollTo({top: scrollY + top + chosen * distance, behavior: 'instant'});
    }
    turn();
  }
  stops.forEach((stop, i) => stop.addEventListener('click', () => choose(positions[i])));
  const next = stage.querySelector('[data-next]');
  next?.addEventListener('click', () => {
    const target = (active + 1) % positions.length;
    choose(positions[target]);
  });
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule);
  motion.addEventListener('change', schedule);
  turn();
}

export function filmPages(stage, pin) {
  const canvas = stage.querySelector('canvas');
  const stops = stage.querySelectorAll('[data-step]');
  const edition = document.getElementById('screening').dataset.passages;
  const sheets = edition?.split(' ') ?? Array.from(stops, (_, i) => 'passage-' + (i + 1) + '.webp');
  const draw = frameStrip(canvas, sheets);
  const positions = sheets.map((_, i) => (i + 0.4) / sheets.length);
  turnPages(stage, pin, positions, progress => {
    draw(progress);
    const step = Math.min(sheets.length - 1, Math.floor(progress * sheets.length));
    const counter = stage.querySelector('[data-counter]');
    if (counter) counter.textContent = String(step + 1).padStart(2, '0');
    return step;
  });
}
