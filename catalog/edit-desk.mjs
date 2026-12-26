// The style reel and transitions have even cuts. The optional sound edition
// follows its own chapter boundaries.
const {framePair} = await import('./cuts.mjs' + new URL(import.meta.url).search);
export function mountDesk(reel, describe, translate, entries, soundReel) {
  const desk = document.querySelector('.desk-hero');
  const screen = desk.querySelector('.desk-screen');
  const video = screen.querySelector('video');
  const poster = screen.querySelector('img');
  const strip = desk.querySelector('.desk-strip');
  const rail = desk.querySelector('.desk-rail');
  const scrub = rail.querySelector('input');
  const play = desk.querySelector('.desk-play');
  const expand = desk.querySelector('.desk-expand');
  const watch = desk.querySelector('.desk-watch');
  const warning = desk.querySelector('.desk-media-error');
  const title = desk.querySelector('.desk-title');
  const film = desk.querySelector('.desk-film');
  const number = desk.querySelector('[data-desk-number]');
  const clock = desk.querySelector('.desk-timecode');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {secondsPerCut} = reel;
  const small = matchMedia('(max-width: 760px)').matches || navigator.connection?.saveData;
  const framesPerCut = secondsPerCut * reel.fps;
  const styleReel = {
    video: (small ? reel.mobileVideo : reel.video).url,
    fps: reel.fps,
    frames: framesPerCut * reel.cuts.length,
    cuts: reel.cuts.map(({id}, index) => ({id, frame: index * framesPerCut})),
  };
  let sequence = styleReel;
  let fps = reel.fps;
  const sound = desk.querySelector('.desk-sound');
  const transitionCuts = (reel.transitions ?? []).map(id => entries.get(id)).filter(entry => entry?.transition);
  const requested = new URL(location.href).searchParams.get('transition');
  const modeButtons = desk.querySelectorAll('[data-mode]');
  const duration = desk.querySelector('.desk-duration');
  let cuts = [];
  let clips = [];
  let total, maxFrame;
  let exhibition = false;
  let pair;
  let startTime;
  let canvas;
  const pad = value => String(value).padStart(2, '0');
  const fullClock = frame => [Math.floor(frame / fps / 3600), Math.floor(frame / fps / 60) % 60,
    Math.floor(frame / fps) % 60, frame % fps].map(pad).join(':');
  let active = -1;
  let frame = -1;
  let tick = 0;
  let pending = null;
  let requestedTime = null;
  let onScreen = false;
  let wantsPlay = !reduced.matches && !navigator.connection?.saveData;
  let needsRetry = false;
  let dragging = false;
  let lastStripGesture = -Infinity;
  let returnFocus = null;
  let fallbackSiblings = [];

  function makeClip(cut, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'desk-clip';
    button.dataset.shot = cut.id;
    const art = document.createElement('img');
    art.width = 128;
    art.height = 72;
    art.alt = '';
    art.loading = 'lazy';
    art.fetchPriority = 'low';
    art.src = describe(cut).thumbnail;
    const caption = document.createElement('span');
    const ordinal = document.createElement('span');
    ordinal.className = 'desk-clip-no';
    ordinal.setAttribute('aria-hidden', 'true');
    ordinal.textContent = pad(index + 1);
    const label = document.createElement('span');
    label.className = 'desk-clip-name';
    caption.append(ordinal, label);
    button.append(art, caption);
    return button;
  }
  desk.querySelector('[data-mode="sound"]').hidden = !soundReel;

  function cutStart(index) {
    return exhibition ? index * secondsPerCut * fps : cuts[index].frame;
  }
  function frameIndex(position) {
    if (exhibition) return Math.floor(position / (secondsPerCut * fps));
    return cuts.findLastIndex(clip => clip.frame <= position);
  }
  function soundLabel() {
    sound.textContent = translate(video.muted ? 'deskUnmute' : 'deskMute');
  }
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused) {
      wantsPlay = true;
      syncPlayback();
    }
    soundLabel();
  });
  video.addEventListener('volumechange', soundLabel);
  for (const control of desk.querySelectorAll('button:disabled,input:disabled')) control.disabled = false;
  expand.hidden = false;

  function switchMode(mode, id) {
    cancelAnimationFrame(tick);
    tick = 0;
    video.pause();
    pending = requestedTime = null;
    pair = null;
    canvas?.remove();
    exhibition = mode === 'cuts';
    sequence = mode === 'sound' ? soundReel : styleReel;
    desk.toggleAttribute('data-transitions', exhibition);
    warning.hidden = true;
    screen.dataset.picture = 'poster';
    cuts = exhibition ? transitionCuts : sequence.cuts;
    clips = cuts.map(makeClip);
    strip.replaceChildren(...clips);
    sound.hidden = mode !== 'sound';
    fps = exhibition ? reel.fps : sequence.fps;
    maxFrame = (exhibition ? secondsPerCut * cuts.length * fps : sequence.frames) - 1;
    total = (maxFrame + 1) / fps;
    duration.textContent = pad(Math.floor(total / 60)) + ':' + pad(Math.floor(total % 60));
    desk.querySelector('[data-desk-count]').textContent = pad(cuts.length);
    rail.style.setProperty('--cut-width', (100 / cuts.length) + '%');
    scrub.max = maxFrame;
    for (const button of modeButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
      if (button.dataset.mode === 'cuts') button.hidden = !transitionCuts.length;
    }
    active = frame = -1;
    const index = Math.max(0, cuts.findIndex(item => item.id === id));
    // Keep the opening film's bandwidth until the desk comes into view.
    if (exhibition || (index === 0 && !video.hasAttribute('src'))) paint(cutStart(index) / fps);
    else select(index);
    localize();
    revealClip(index, true);
    syncPlayback();
  }
  for (const button of modeButtons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      switchMode(button.dataset.mode, cuts[active].id);
    });
  }

  function revealClip(index, instant) {
    const button = clips[index];
    const delta = button.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    if (delta >= 0 && delta + button.offsetWidth <= strip.clientWidth) return;
    strip.scrollTo({left: strip.scrollLeft + delta - (strip.clientWidth - button.offsetWidth) / 2,
      behavior: instant || reduced.matches ? 'instant' : 'smooth'});
  }

  function showCut(index, follow = true) {
    if (active >= 0) clips[active].setAttribute('aria-pressed', 'false');
    active = index;
    const shot = describe(cuts[index]);
    const changed = desk.dataset.shot !== cuts[index].id;
    desk.dataset.shot = cuts[index].id;
    if (exhibition && (changed || !pair)) {
      canvas?.remove();
      canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 540;
      canvas.hidden = true;
      canvas.setAttribute('aria-hidden', 'true');
      screen.append(canvas);
      const next = describe(cuts[(index + 1) % cuts.length]);
      const current = framePair(canvas, shot.poster, next.poster, cuts[index].transition);
      pair = current;
      current.loaded.then(() => {
        if (pair === current) {
          canvas.dataset.decoded = '';
          const remaining = (active + 1) * secondsPerCut - frame / fps;
          canvas.hidden = remaining * 1000 >= cuts[active].transition.durationMs;
        }
      }).catch(() => {
        if (pair === current) canvas.remove();
      });
      desk.style.setProperty('--pigment', cuts[index].transition.inks[0]);
    }
    title.textContent = shot.name;
    desk.querySelector('.desk-description').textContent = shot.description ?? '';
    film.textContent = shot.film;
    number.textContent = pad(index + 1);
    watch.hidden = !shot.href;
    if (shot.href) watch.href = shot.href;
    else watch.removeAttribute('href');
    poster.src = shot.poster;
    clips[index].setAttribute('aria-pressed', 'true');
    if (follow && !strip.querySelector(':focus-visible') && performance.now() - lastStripGesture > 1500) {
      revealClip(index, dragging);
    }
  }

  function paint(time) {
    const position = Math.min(maxFrame, Math.max(0, Math.floor(time * fps + 0.0001)));
    if (position === frame) return;
    frame = position;
    const index = frameIndex(position);
    if (index !== active) showCut(index);
    if (exhibition) {
      const remaining = (index + 1) * secondsPerCut - position / fps;
      const phase = 1 - remaining * 1000 / cuts[index].transition.durationMs;
      if (phase > 0 || !canvas.hidden) {
        canvas.hidden = phase <= 0 || !canvas.hasAttribute('data-decoded');
        if (phase > 0) pair.paint(phase);
      }
    }
    const fraction = position / maxFrame;
    rail.style.setProperty('--fraction', fraction);
    rail.style.setProperty('--played', (100 * fraction) + '%');
    clock.textContent = fullClock(frame);
    scrub.value = frame;
    if (document.activeElement === scrub || frame % fps === 0) {
      scrub.setAttribute('aria-valuetext', clock.textContent + ' · ' + title.textContent);
    }
  }

  function advance() {
    tick = 0;
    if (exhibition) {
      paint(((performance.now() - startTime) / 1000) % total);
      tick = requestAnimationFrame(advance);
      return;
    }
    if (requestedTime === null) paint(video.currentTime);
    if (!video.paused && onScreen && !document.hidden) tick = requestAnimationFrame(advance);
  }
  function playbackLabel() {
    const playing = exhibition ? !!tick : !needsRetry && !video.paused && !video.ended;
    desk.toggleAttribute('data-playing', playing);
    const label = translate(playing ? 'deskPause' : 'deskPlay');
    play.setAttribute('aria-label', label);
    play.querySelector('span').textContent = label;
    play.title = label;
  }
  function load() {
    if (video.getAttribute('src') === sequence.video && !needsRetry) return;
    video.preload = 'auto';
    video.src = sequence.video;
    video.load();
    needsRetry = false;
    warning.hidden = true;
  }
  function syncPlayback() {
    if (exhibition) {
      cancelAnimationFrame(tick);
      tick = 0;
      if (wantsPlay && !dragging && onScreen && !document.hidden) {
        startTime = performance.now() - frame * 1000 / fps;
        tick = requestAnimationFrame(advance);
      }
      playbackLabel();
      return;
    }
    if (!wantsPlay || dragging || !onScreen || document.hidden) {
      video.pause();
      return;
    }
    load();
    video.play().catch(error => {
      if (error.name === 'NotAllowedError') {
        wantsPlay = false;
        playbackLabel();
      }
    });
  }
  function togglePlay() {
    wantsPlay = exhibition ? !wantsPlay : video.paused;
    syncPlayback();
  }

  // Keep at most one native seek in flight. Pointer movement updates the playhead immediately.
  function flushSeek() {
    if (exhibition) return;
    if (pending === null || !video.readyState || video.seeking) return;
    const target = pending;
    pending = null;
    if (Math.abs(video.currentTime - target) < .001) {
      requestedTime = null;
      if (video.readyState >= 2) screen.dataset.picture = 'video';
      return;
    }
    video.currentTime = target;
  }
  function seek(time) {
    if (exhibition) {
      paint(time);
      syncPlayback();
      return;
    }
    load();
    const target = Math.max(0, Math.min(time, maxFrame / fps));
    if (frameIndex(Math.floor(target * fps + 0.0001)) !== active) screen.dataset.picture = 'poster';
    pending = requestedTime = target;
    paint(target);
    flushSeek();
  }
  function select(index) {
    seek(cutStart((index + cuts.length) % cuts.length) / fps);
  }
  function finishDrag() {
    if (!dragging) return;
    dragging = false;
    syncPlayback();
  }

  function localize() {
    clips.forEach((button, index) => {
      const name = describe(cuts[index]).name;
      button.querySelector('.desk-clip-name').textContent = name;
      button.title = name;
      button.setAttribute('aria-pressed', String(index === active));
    });
    soundLabel();
    strip.setAttribute('aria-label', desk.querySelector('[data-mode][aria-pressed="true"]').textContent);
    watch.querySelector('span').textContent = translate(exhibition ? 'stylePage' : 'deskWatch');
    desk.querySelector('.desk-transport').setAttribute('aria-label', translate('deskTransport'));
    expand.querySelector('span').textContent = translate(desk.hasAttribute('data-expanded') ? 'deskCollapse' : 'deskExpand');
    playbackLabel();
    showCut(Math.max(0, active), false);
    scrub.setAttribute('aria-valuetext', clock.textContent + ' · ' + title.textContent);
  }

  function expanded(open, fallback = false) {
    desk.toggleAttribute('data-expanded', open);
    expand.setAttribute('aria-pressed', String(open));
    expand.querySelector('span').textContent = translate(open ? 'deskCollapse' : 'deskExpand');
    if (open && fallback) {
      fallbackSiblings = [...desk.parentElement.children, ...document.body.children]
        .filter(node => node instanceof HTMLElement && node !== desk && !node.contains(desk) && !node.inert);
      fallbackSiblings.forEach(node => { node.inert = true; });
    }
    if (!open) {
      fallbackSiblings.forEach(node => { node.inert = false; });
      fallbackSiblings = [];
      returnFocus?.focus({preventScroll: true});
    }
  }
  async function toggleFullscreen() {
    if (document.fullscreenElement === desk) return document.exitFullscreen();
    if (desk.hasAttribute('data-expanded')) return expanded(false);
    returnFocus = expand;
    if (desk.requestFullscreen) {
      try { await desk.requestFullscreen(); return; } catch { /* Use the viewport on embedded browsers. */ }
    }
    expanded(true, true);
  }

  strip.addEventListener('click', event => {
    const button = event.target.closest('button[data-shot]');
    if (button && clips.includes(button)) select(clips.indexOf(button));
  });
  for (const type of ['pointerdown', 'wheel']) {
    strip.addEventListener(type, () => { lastStripGesture = performance.now(); }, {passive: true});
  }
  for (const button of desk.querySelectorAll('[data-cut]')) {
    button.addEventListener('click', () => select(active + Number(button.dataset.cut)));
  }
  scrub.addEventListener('pointerdown', () => { dragging = true; syncPlayback(); });
  scrub.addEventListener('input', () => seek(Number(scrub.value) / fps));
  scrub.addEventListener('change', finishDrag);
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
  play.addEventListener('click', togglePlay);
  expand.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => expanded(document.fullscreenElement === desk));
  desk.addEventListener('keydown', event => {
    if (event.key === 'Escape' && desk.hasAttribute('data-expanded') && !document.fullscreenElement) expanded(false);
    if (event.code === 'Space' && event.target === scrub) {
      event.preventDefault();
      if (!event.repeat) togglePlay();
    }
  });
  video.addEventListener('loadedmetadata', flushSeek);
  video.addEventListener('loadeddata', () => {
    if (exhibition) return;
    flushSeek();
    if (!video.seeking && requestedTime === null) screen.dataset.picture = 'video';
  });
  video.addEventListener('seeked', () => {
    if (exhibition) return;
    if (pending !== null) flushSeek();
    if (video.seeking) return;
    requestedTime = null;
    screen.dataset.picture = 'video';
    paint(video.currentTime);
  });
  video.addEventListener('playing', () => {
    if (exhibition) return;
    playbackLabel();
    if (!video.seeking && requestedTime === null) screen.dataset.picture = 'video';
    if (!tick) tick = requestAnimationFrame(advance);
  });
  video.addEventListener('pause', () => {
    if (exhibition) return;
    cancelAnimationFrame(tick);
    tick = 0;
    playbackLabel();
  });
  video.addEventListener('error', () => {
    if (exhibition) return;
    wantsPlay = false;
    needsRetry = true;
    screen.dataset.picture = 'poster';
    warning.hidden = false;
    playbackLabel();
  });
  new IntersectionObserver(([entry]) => {
    onScreen = entry.intersectionRatio >= .35;
    syncPlayback();
  }, {threshold: .35}).observe(desk);
  document.addEventListener('visibilitychange', syncPlayback);
  reduced.addEventListener('change', () => { wantsPlay = !reduced.matches; syncPlayback(); });
  const previewTransition = transitionCuts.some(cut => cut.id === requested);
  switchMode(previewTransition ? 'cuts' : 'films', requested);
  return {localize};
}
