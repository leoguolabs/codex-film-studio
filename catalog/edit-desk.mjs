// A single native video keeps the decoder and the edit points continuous between styles.
export function mountDesk(reel, describe, translate, otherStyles) {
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
  const {fps, secondsPerCut, cuts} = reel;
  const total = secondsPerCut * cuts.length;
  const maxFrame = total * fps - 1;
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
    art.loading = index < 5 ? 'eager' : 'lazy';
    art.src = describe(cut).poster;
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
  // The deployed pages already contain the strip. A source checkout builds the same controls here.
  if (!strip.childElementCount) strip.append(...cuts.map(makeClip));
  const clips = [...strip.querySelectorAll('button[data-shot]')];
  const extras = otherStyles.map(style => {
    let link = strip.querySelector('[data-desk-extra="' + CSS.escape(style.id) + '"]');
    if (!link) {
      link = document.createElement('a');
      link.className = 'desk-clip';
      link.dataset.deskExtra = style.id;
      const contents = makeClip(style, 0);
      contents.querySelector('.desk-clip-no').textContent = '↗';
      link.append(...contents.children);
      strip.append(link);
    }
    return link;
  });
  const duration = desk.querySelector('.desk-duration');
  duration.textContent = pad(Math.floor(total / 60)) + ':' + pad(total % 60);
  desk.querySelector('[data-desk-count]').textContent = pad(cuts.length);
  rail.style.setProperty('--cut-width', (100 / cuts.length) + '%');
  scrub.max = maxFrame;
  for (const control of desk.querySelectorAll('button:disabled,input:disabled')) control.disabled = false;
  expand.hidden = false;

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
    desk.dataset.shot = cuts[index].id;
    title.textContent = shot.name;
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
    const index = Math.floor(position / (secondsPerCut * fps));
    if (index !== active) showCut(index);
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
    if (requestedTime === null) paint(video.currentTime);
    if (!video.paused && onScreen && !document.hidden) tick = requestAnimationFrame(advance);
  }
  function playbackLabel() {
    const playing = !needsRetry && !video.paused && !video.ended;
    desk.toggleAttribute('data-playing', playing);
    const label = translate(playing ? 'deskPause' : 'deskPlay');
    play.setAttribute('aria-label', label);
    play.querySelector('span').textContent = label;
    play.title = label;
  }
  function load() {
    if (video.hasAttribute('src') && !needsRetry) return;
    const small = matchMedia('(max-width: 760px)').matches || navigator.connection?.saveData;
    video.muted = true;
    video.preload = 'auto';
    video.src = small ? reel.mobileVideo : reel.video;
    video.load();
    needsRetry = false;
    warning.hidden = true;
  }
  function syncPlayback() {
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
    wantsPlay = video.paused;
    syncPlayback();
  }

  // Keep at most one native seek in flight. Pointer movement updates the playhead immediately.
  function flushSeek() {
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
    load();
    const target = Math.max(0, Math.min(time, maxFrame / fps));
    if (Math.floor(target / secondsPerCut) !== active) screen.dataset.picture = 'poster';
    pending = requestedTime = target;
    paint(target);
    flushSeek();
  }
  function select(index) {
    seek(((index + cuts.length) % cuts.length) * secondsPerCut);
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
    extras.forEach((link, index) => {
      const shot = describe(otherStyles[index]);
      link.href = shot.href;
      link.querySelector('.desk-clip-name').textContent = shot.name;
    });
    strip.setAttribute('aria-label', translate('deskClips'));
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
    if (button) select(clips.indexOf(button));
  });
  for (const type of ['pointerdown', 'wheel']) {
    strip.addEventListener(type, () => { lastStripGesture = performance.now(); }, {passive: true});
  }
  for (const button of desk.querySelectorAll('[data-cut]')) {
    button.addEventListener('click', () => select(active + Number(button.dataset.cut)));
  }
  scrub.addEventListener('pointerdown', () => { dragging = true; video.pause(); });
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
    flushSeek();
    if (!video.seeking && requestedTime === null) screen.dataset.picture = 'video';
  });
  video.addEventListener('seeked', () => {
    if (pending !== null) flushSeek();
    if (video.seeking) return;
    requestedTime = null;
    screen.dataset.picture = 'video';
    paint(video.currentTime);
  });
  video.addEventListener('playing', () => {
    playbackLabel();
    if (!video.seeking && requestedTime === null) screen.dataset.picture = 'video';
    if (!tick) tick = requestAnimationFrame(advance);
  });
  video.addEventListener('pause', () => {
    cancelAnimationFrame(tick);
    tick = 0;
    playbackLabel();
  });
  video.addEventListener('error', () => {
    wantsPlay = false;
    needsRetry = true;
    screen.dataset.picture = 'poster';
    warning.hidden = false;
    playbackLabel();
  });
  new IntersectionObserver(([entry]) => {
    onScreen = entry.intersectionRatio >= .15;
    syncPlayback();
  }, {threshold: .15}).observe(desk);
  document.addEventListener('visibilitychange', syncPlayback);
  reduced.addEventListener('change', () => { wantsPlay = !reduced.matches; syncPlayback(); });
  paint(0);
  localize();
  return {localize};
}
