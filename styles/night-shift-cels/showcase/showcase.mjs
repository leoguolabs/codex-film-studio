const stage = document.querySelector('.journey'),
  pin = document.querySelector('.pin'),
  bird = document.querySelector('.crane');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x) => Math.max(0, Math.min(1, x));
function smooth(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
let scheduled = false;
function expose() {
  scheduled = false;
  const width = pin.clientWidth,
    height = pin.clientHeight;
  const progress = reduce.matches
    ? 0
    : clamp(-stage.getBoundingClientRect().top / Math.max(1, stage.offsetHeight - height));

  const mobile = width < 590;
  const flight = clamp((progress - 0.32) / 0.68);
  const approach = clamp(progress / 0.32);
  const across = progress < 0.32 ? 0.49 + approach * 0.54 : -0.45 + flight * 1.03;
  const altitude = mobile ? 0.51 : 0.23;
  const rise = progress < 0.32 ? 0.14 * approach : (mobile ? 0.41 : 0.22) * (1 - flight);
  const props = {
    '--progress': progress,
    '--copy': 1 - smooth((progress - 0.15) / 0.19),
    '--dawn': smooth((progress - 0.26) / 0.46),
    '--sky-x': -width * 0.045 * progress + 'px',
    '--bird-x': width * (across - (mobile ? 0.13 : 0)) + 'px',
    '--bird-y': height * (altitude + rise - 0.11 * Math.sin(flight * Math.PI)) + 'px',
    '--bird-tilt': (progress < 0.32 ? 5 - 9 * approach : -6 + 8 * flight) + 'deg',
    '--quote': smooth((progress - 0.64) / 0.2),
  };
  for (const [key, value] of Object.entries(props)) stage.style.setProperty(key, value);
  const exposure = Math.floor(progress * 48) % 8;
  bird.style.backgroundPosition = ((exposure % 4) * 100) / 3 + '% ' + Math.floor(exposure / 4) * 100 + '%';
  const scene = progress < 0.3 ? 0 : progress < 0.64 ? 1 : 2;

  const phases = {
    en: ['Glass tower', 'Lights out', 'Moon flight'],
    zh: ['玻璃塔楼', '熄灯', '月下飞行'],
    ja: ['ガラスの塔', '消灯', '月夜の飛行'],
    hi: ['काँच की मीनार', 'बत्तियाँ बुझीं', 'चाँदनी उड़ान'],
  };
  const language = document.documentElement.lang.split('-')[0];
  document.getElementById('phase').textContent = (phases[language] ?? phases.en)[scene];
  const link = document.querySelector('.hero-copy');
  link.inert = progress > 0.34;
}
function requestExposure() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(expose);
  }
}
window.addEventListener('scroll', requestExposure, { passive: true });
window.addEventListener('resize', requestExposure);
reduce.addEventListener('change', requestExposure);

document.addEventListener('exhibit-language', requestExposure);
requestExposure();
