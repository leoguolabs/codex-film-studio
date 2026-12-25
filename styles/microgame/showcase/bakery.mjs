const shift = document.querySelector('.shift');
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
const screening = document.querySelector('#screening');
const film = screening.querySelector('video');
const windows = [...shift.querySelectorAll('.window')];
const stations = [...shift.querySelectorAll('[data-window]')];
const layers = [...shift.querySelectorAll('.tier, .cherry')];
const grains = [...shift.querySelectorAll('.flour-dust i')];
const chef = shift.querySelector('.pencil-chef');
const bowl = shift.querySelector('.flour-bowl');
const flourStage = shift.querySelector('.flour-actors');
const serveTitle = document.querySelector('#serve-title').firstChild;
const mast = document.querySelector('.mast');
const playButton = shift.querySelector('.window-play');
const shortViewport = matchMedia('(max-height: 420px)');
const clamp = (value) => Math.max(0, Math.min(1, value));
const smooth = (value) => value * value * (3 - 2 * value);
const travel = 0.64;
const beat = 1 + travel;
const end = (windows.length - 1) * beat + 1;
const millisecondsPerUnit = 2500;
let pending = false;
let active = null;
let unit = 0;
let mastHeight = 0;
let animated = false;
let playbackOrigin = null;
let lastAutoScroll = null;
let verticalTime = null;

function setNumber(element, name, value) {
  const next = value.toFixed(4);
  if (element.style.getPropertyValue(name) !== next) element.style.setProperty(name, next);
}

// Measure the drawn spoon and bowl once per layout, in the actors’ local coordinates.
let spoonX = 0,
  spoonY = 0,
  bowlX = 0,
  bowlY = 0;
function measureFlour() {
  const width = Math.min(chef.clientWidth, (chef.clientHeight * 483) / 467);
  const height = (width * 467) / 483;
  const leftAligned = matchMedia('(max-width:850px) and (orientation:portrait)').matches;
  spoonX = chef.offsetLeft + (leftAligned ? 0 : (chef.clientWidth - width) / 2) + width * 0.94;
  spoonY = chef.offsetTop + chef.clientHeight - height * 0.79;
  bowlX = bowl.offsetLeft + bowl.clientWidth * 0.53;
  bowlY = bowl.offsetTop + bowl.clientHeight * 0.28;
}
function tossFlour(time) {
  const lift = Math.sin(Math.PI * clamp(time / 0.88));
  setNumber(flourStage, '--stamp', smooth(clamp(time / 0.25)) * (1 - smooth(clamp((time - 0.73) / 0.25))));
  for (const [i, grain] of grains.entries()) {
    const flight = clamp((time - 0.08 - i * 0.025) / 0.57);
    const arc = Math.sin(flight * Math.PI);
    const x = spoonX + (bowlX - spoonX) * flight + Math.sin(i * 2.1) * arc * 12;
    const y = spoonY + (bowlY - spoonY) * flight - arc * (37 + i * 3) - lift * 4;
    grain.style.transform =
      'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (i * 41 + flight * 220) + 'deg)';
    grain.style.opacity = Math.min(1, arc * 4);
  }
}
function perform(index, time) {
  const el = windows[index];
  const act = smooth(clamp((time - 0.07) / 0.84));
  const lift = Math.sin(act * Math.PI);
  setNumber(el, '--act', act);
  setNumber(el, '--lift', lift);
  if (index === 0) tossFlour(time);
  if (index === 1) {
    const fall = clamp((time - 0.12) / 0.59);
    const bounce = Math.sin(Math.PI * clamp((time - 0.71) / 0.22));
    setNumber(el, '--act', fall * fall);
    setNumber(el, '--impact', bounce);
    setNumber(el, '--rebound', bounce);
  }
  if (index === 2) {
    setNumber(
      el,
      '--stream',
      smooth(clamp((time - 0.17) / 0.3)) * (1 - smooth(clamp((time - 0.62) / 0.21)))
    );
    setNumber(el, '--splash', smooth(clamp((time - 0.38) / 0.2)));
    setNumber(el, '--puddle', smooth(clamp((time - 0.4) / 0.53)));
  }
  if (index === 3) {
    layers.forEach((layer, i) => {
      const fall = clamp((time - i * 0.135) / 0.34);
      setNumber(layer, '--apart', 1 - smooth(fall));
    });
    const stamped = smooth(clamp((time - 0.77) / 0.19));
    setNumber(el, '--spark', stamped);
    const command = time > 0.81 ? 'Served' : 'Build';
    if (serveTitle.nodeValue !== command) serveTitle.nodeValue = command;
  }
}

function scrollTime() {
  return Math.min(end, Math.max(0, (mastHeight - shift.getBoundingClientRect().top) / unit));
}
function seek(time) {
  const top = scrollY + shift.getBoundingClientRect().top - mastHeight + time * unit;
  scrollTo({ top, behavior: 'instant' });
}
function visibleWindow() {
  return document.elementFromPoint(innerWidth / 2, (innerHeight + mastHeight) / 2)?.closest('.window');
}
function pausePlayback() {
  if (playbackOrigin === null) return;
  playbackOrigin = null;
  lastAutoScroll = null;
  requestDraw();
}
function draw(now = performance.now()) {
  // A scrollbar drag or native focus scroll takes precedence over the clock.
  if (lastAutoScroll !== null && Math.abs(scrollY - lastAutoScroll) > 1) pausePlayback();
  const playing = playbackOrigin !== null;
  let time = animated ? scrollTime() : (verticalTime ?? 0);
  if (playing) {
    time = Math.min(end, Math.max(0, (now - playbackOrigin) / millisecondsPerUnit));
    if (animated) seek(time);
    else verticalTime = time;
  }
  const index = Math.min(windows.length - 1, Math.floor(time / beat));
  const glide = smooth(clamp((time - index * beat - 1) / travel));
  let nearest = index;
  if (animated && glide > 0.5) nearest++;
  if (!animated && !playing) nearest = windows.indexOf(visibleWindow());
  if (animated) shift.style.setProperty('--pan', (-100 * (index + glide)).toFixed(3) + '%');
  if (active !== nearest) {
    if (playing && !animated) windows[nearest].scrollIntoView({ block: 'start', behavior: 'instant' });
    active = nearest;
    stations.forEach((link, i) => {
      if (i === nearest) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
      windows[i].inert = animated && i !== nearest;
    });
  }
  windows.forEach((el, i) => {
    const showAction = animated || (verticalTime !== null && i === index);
    perform(i, showAction ? clamp(time - i * beat) : 1);
  });
  if (playing) {
    lastAutoScroll = scrollY;
    if (time === end) pausePlayback();
    else requestDraw();
  }
  let state = 'play';
  if (playbackOrigin !== null) state = 'pause';
  else if (time >= end - 1 / unit && (animated || nearest === windows.length - 1)) state = 'replay';
  if (playButton.dataset.state !== state) playButton.dataset.state = state;
}
function requestDraw() {
  if (pending) return;
  pending = true;
  requestAnimationFrame((now) => {
    pending = false;
    draw(now);
  });
}
function measure() {
  mastHeight = mast.offsetHeight;
  document.documentElement.style.setProperty('--mast-offset', mastHeight + 'px');
  const horizontal = !prefersStill.matches && !shortViewport.matches;
  if (animated !== horizontal) {
    pausePlayback();
    verticalTime = null;
  }
  animated = horizontal;
  unit = Math.max(320, Math.min(650, (innerHeight - mastHeight) * 0.76));
  shift.style.setProperty('--window-travel', end * unit + 'px');
  document.documentElement.classList.toggle('motion', animated);
  active = null;
  measureFlour();
  draw();
}
function visitWindow(i) {
  pausePlayback();
  if (animated) seek(i * beat);
  else windows[i].scrollIntoView();
}
function togglePlayback(target) {
  if (playbackOrigin !== null) {
    pausePlayback();
    return;
  }
  let time = scrollTime();
  if (!animated) {
    // Keep the vertical layout for short screens and reduced-motion readers.
    const scene = target.closest('.window') ?? visibleWindow();
    const i = Math.max(0, windows.indexOf(scene));
    const inSameScene = verticalTime !== null && Math.floor(verticalTime / beat) === i;
    time = inSameScene ? verticalTime : i * beat;
    active = null;
  }
  if (time >= end - 1 / unit) time = 0;
  film.pause();
  playbackOrigin = performance.now() - time * millisecondsPerUnit;
  draw();
}
function isControl(target) {
  return target.closest(
    'a, button, input, select, textarea, label, summary, video, audio, [contenteditable="true"], [role="button"], film-agent-start'
  );
}
document.addEventListener('click', (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const control = isControl(event.target);
  if (control === playButton) togglePlayback(playButton);
  else if (control) pausePlayback();
  else if (shift.contains(event.target) && !event.defaultPrevented && !window.getSelection()?.toString())
    togglePlayback(event.target);
});
addEventListener('wheel', pausePlayback, { passive: true, capture: true });
addEventListener('touchmove', pausePlayback, { passive: true, capture: true });
addEventListener('keydown', (event) => {
  if (
    ['Escape', 'Tab', 'Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', ' '].includes(
      event.key
    ) &&
    !(event.key === ' ' && event.target === playButton)
  )
    pausePlayback();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pausePlayback();
});
addEventListener('pagehide', pausePlayback);
shift.classList.add('playable');
stations.forEach((link, i) =>
  link.addEventListener('click', (event) => {
    if (!animated || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    visitWindow(i);
  })
);
function restoreWindow() {
  const i = windows.findIndex((el) => '#' + el.id === location.hash);
  if (i >= 0) visitWindow(i);
}
measure();
Promise.all([chef.decode(), bowl.decode()])
  .then(measure)
  .catch(() => {});
restoreWindow();
addEventListener('hashchange', restoreWindow);
addEventListener('scroll', requestDraw, { passive: true });
addEventListener('resize', measure);
prefersStill.addEventListener('change', measure);
shortViewport.addEventListener('change', measure);

film.addEventListener('play', pausePlayback);
document.addEventListener('exhibit-language', measure);
