// The poster, the interactive desk and the library share the document scroller.
const header = document.querySelector('.studio-library-header');
const menu = header.querySelector('.menu-toggle');
const languages = header.querySelector('.language-menu');
const sectionNav = document.querySelector('.screen-nav');
const links = [...sectionNav.querySelectorAll('a')];
const [premiere, desk, library] = links.map(link => document.querySelector(link.hash));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function closeMenus() {
  menu.setAttribute('aria-expanded', 'false');
  languages.open = false;
}
menu.hidden = false;
menu.addEventListener('click', () => {
  languages.open = false;
  menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
});
languages.addEventListener('toggle', () => {
  if (languages.open) menu.setAttribute('aria-expanded', 'false');
});
document.addEventListener('click', event => {
  if (menu.contains(event.target) || languages.querySelector('summary').contains(event.target)) return;
  closeMenus();
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) closeMenus();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (languages.open) languages.querySelector('summary').focus();
  else if (menu.getAttribute('aria-expanded') === 'true') menu.focus();
  closeMenus();
});

const poster = premiere.querySelector('.premiere-poster');
const player = premiere.querySelector('.premiere-player');
const film = player.querySelector('video');
const compact = film.querySelector('source[media]');
const fullHD = film.querySelector('source:not([media])');
const loading = player.querySelector('.premiere-loading');
const errorMessage = player.querySelector('.premiere-error');
const playButton = poster.querySelector('.premiere-play');
const closeButton = player.querySelector('.premiere-close');
let origin = playButton;
let lastStall = -Infinity;

for (const track of film.querySelectorAll('track[data-vtt]')) {
  const url = track.src;
  track.addEventListener('error', () => { track.src = url; }, {once: true});
  track.src = track.dataset.vtt;
}

function selectSubtitles() {
  const lang = document.documentElement.lang.replace('zh-CN', 'zh-Hans');
  for (const track of film.textTracks) {
    track.mode = track.language === lang ? 'showing' : 'disabled';
  }
}

function closeFilm() {
  film.pause();
  premiere.removeAttribute('data-expanded');
  player.hidden = true;
  poster.hidden = false;
  const focusTarget = origin.offsetWidth ? origin : playButton;
  focusTarget.focus({preventScroll: true});
}

function startAt(seconds) {
  film.currentTime = seconds;
  film.play().catch(() => {
    // Native controls remain available if the browser requires another tap.
    loading.hidden = true;
  });
}

function playFilm(event) {
  origin = event.currentTarget;
  poster.hidden = true;
  player.hidden = false;
  errorMessage.hidden = true;
  loading.hidden = false;
  if (film.error || film.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) film.load();
  const connection = navigator.connection;
  // The 1080p stream averages 4.6 Mbps and needs headroom for busy shots.
  if (!film.currentTime && (connection?.saveData || connection?.downlink < 6)) {
    film.src = compact.src;
  }
  selectSubtitles();
  startAt(Number(origin.dataset.start || 0));
  film.focus({preventScroll: true});
}

function mediaError() {
  loading.hidden = true;
  // The poster also provides a direct link to the original release if the
  // site's copy fails. Keep the link independent of the failed currentSrc.
  errorMessage.hidden = false;
}
fullHD.addEventListener('error', mediaError);
film.addEventListener('error', mediaError);
film.addEventListener('playing', () => { loading.hidden = true; });
film.addEventListener('seeking', () => { lastStall = -Infinity; });
film.addEventListener('waiting', () => {
  loading.hidden = film.paused;
  // Some browsers have no connection estimate. Two interruptions in a short
  // stretch of playback are a better signal than the initial load or a seek.
  if (film.paused || film.seeking || !film.currentTime || film.currentSrc !== fullHD.src) return;
  const now = performance.now();
  if (now - lastStall < 25000) {
    const resume = film.currentTime;
    film.src = compact.src;
    startAt(resume);
  }
  lastStall = now;
});
film.addEventListener('pause', () => { loading.hidden = true; });
film.addEventListener('ended', closeFilm);
closeButton.addEventListener('click', closeFilm);
// An embedded browser may show the native full-screen button but reject
// its request. In that case use the viewport without remounting the video.
film.addEventListener('fullscreenerror', () => {
  if (player.hidden) return;
  premiere.toggleAttribute('data-expanded');
  film.focus({preventScroll: true});
});
film.addEventListener('fullscreenchange', () => premiere.removeAttribute('data-expanded'));
player.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || document.fullscreenElement) return;
  if (premiere.hasAttribute('data-expanded')) premiere.removeAttribute('data-expanded');
  else closeFilm();
});
playButton.addEventListener('click', playFilm);
for (const shot of premiere.querySelectorAll('[data-start]')) shot.addEventListener('click', playFilm);
new MutationObserver(() => {
  if (!player.hidden) selectSubtitles();
}).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
// The sticky masthead still covers a sliver of the previous screen.
new IntersectionObserver(([entry]) => {
  const offscreen = entry.intersectionRatio < .5;
  premiere.toggleAttribute('data-offscreen', offscreen);
  if (offscreen && !document.fullscreenElement) film.pause();
}, {threshold: .5}).observe(premiere);

// Offsets come from the rendered panels so zoom, translated text and a short
// landscape viewport cannot strand the last row of controls beneath the fold.
function stops() {
  const top = header.getBoundingClientRect().bottom;
  return [0, desk.getBoundingClientRect().top + scrollY - top,
    library.getBoundingClientRect().top + scrollY - top];
}

let alignedScreen = -1;
function updateNavigation() {
  const positions = stops();
  const [, second, third] = positions;
  const index = scrollY < second / 2 ? 0 : scrollY < (second + third) / 2 ? 1 : 2;
  alignedScreen = Math.abs(scrollY - positions[index]) <= 2 ? index : -1;
  if (document.body.dataset.screen !== String(index)) {
    document.body.dataset.screen = index;
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  const reading = scrollY > third + 2;
  sectionNav.hidden = reading;
  document.body.toggleAttribute('data-reading', reading);
}
window.addEventListener('scroll', updateNavigation, {passive: true});
updateNavigation();

function blocked(event) {
  return event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
    document.fullscreenElement || premiere.hasAttribute('data-expanded') || desk.hasAttribute('data-expanded') ||
    document.querySelector('dialog[open]') || event.target.closest?.('dialog, [contenteditable="true"]');
}

let landing = 0;
let started = -Infinity;
let lastWheel = -Infinity;

// A rotated phone or a resized window should stay on the same screen. Leave
// height-only mobile toolbar changes and free scrolling in the library alone.
let viewportWidth = innerWidth;
window.addEventListener('resize', () => {
  const toolbarChange = viewportWidth === innerWidth && matchMedia('(pointer: coarse)').matches;
  viewportWidth = innerWidth;
  if (alignedScreen > 0 && !toolbarChange && !document.fullscreenElement && !desk.hasAttribute('data-expanded')) {
    landing = Math.round(stops()[alignedScreen]);
    window.scrollTo({top: landing, behavior: 'instant'});
  }
  updateNavigation();
});

function goTo(top) {
  closeMenus();
  started = performance.now();
  landing = Math.round(top);
  window.scrollTo({top: landing, behavior: reduced.matches ? 'instant' : 'smooth'});
}

function step(event, direction) {
  const positions = stops();
  const [, second, third] = positions;
  if (scrollY > third + 2 || (scrollY >= third - 2 && direction > 0)) return;
  const current = scrollY < second - 2 ? 0 : scrollY < third - 2 ? 1 : 2;
  const viewport = innerHeight - header.offsetHeight;
  const next = positions[current + 1];
  if (direction > 0 && next - scrollY > viewport + 4 && next - positions[current] > viewport + 4) return;
  let target = next;
  if (direction < 0) {
    const atStart = scrollY <= positions[current] + 2;
    target = atStart ? positions[current - 1] : positions[current];
  }
  if (target === undefined) return;
  event.preventDefault();
  goTo(target);
}

// A trackpad sends many diminishing deltas after the fingers have lifted.
// Consume that tail even after arriving at the list, then let it scroll freely.
window.addEventListener('wheel', event => {
  if (!event.cancelable || event.shiftKey || !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || blocked(event)) return;
  const now = performance.now();
  const settling = now - started < 850 && Math.abs(scrollY - landing) > 2;
  if (settling || now - lastWheel < 145) {
    event.preventDefault();
    lastWheel = now;
    return;
  }
  const third = stops()[2];
  if (scrollY > third + 2) {
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    if (scrollY + event.deltaY * unit < third) {
      event.preventDefault();
      goTo(third);
      lastWheel = now;
    }
    return;
  }
  step(event, Math.sign(event.deltaY));
  if (event.defaultPrevented) lastWheel = now;
}, {passive: false});

window.addEventListener('keydown', event => {
  if (!['PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', ' '].includes(event.key) || blocked(event)) return;
  if (event.target.closest?.('button, input, video, summary, select, textarea, a, [role="slider"]')) return;
  if (event.repeat && scrollY < stops()[2]) {
    event.preventDefault();
    return;
  }
  const up = event.key.endsWith('Up') || event.key === ' ' && event.shiftKey;
  step(event, up ? -1 : 1);
});
