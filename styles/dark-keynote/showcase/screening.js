const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (n) => Math.max(0, Math.min(1, n));
const ease = (n) => n * n * (3 - 2 * n);
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const sky = $(".sky-run");
const harbor = $(".harbor-run");
const plates = $$(".exposure");
const bed = $(".plate-bed");
const strips = $$(".strip");
const offsets = [-11, 7, -4, 13];
const poses = [
  [-13, -20, 19, -6],
  [-1, -27, 36, 4],
  [12, -38, 55, 9],
  [-28, 19, 30, 4],
  [-4, 24, 64, -3],
  [14, 15, 82, 6],
];
const sequence = [2, 0, 4, 1, 5, 3];
const records = $$(".record");
const langButtons = $$(".lang-switch [data-lang]");
const LANGS = ["en", "zh", "ja", "hi"];
const HTML_LANG = { en: "en", zh: "zh-CN", ja: "ja", hi: "hi" };
const TITLES = {
  en: "Midnight Keynote · Codex Film Studio",
  zh: "午夜发布会 · Codex Film Studio",
  ja: "ミッドナイト・キーノート · Codex Film Studio",
  hi: "मिडनाइट कीनोट · Codex Film Studio",
};
const ORBITAL_ARIA = {
  en: "Six overlapping exposures from Starfold assemble into the Cinder Veil as you scroll",
  zh: "六张有重叠星点的曝光底片随滚动拼成一片星云",
  ja: "スクロールに合わせて『Starfold』の6枚の露光がシンダー・ヴェール星雲へと重なり合う",
  hi: "स्क्रॉल करने पर Starfold के छह ओवरलैपिंग एक्सपोज़र मिलकर सिंडर वेल निहारिका बनाते हैं",
};
const EDIT_ARIA = {
  en: "Four harbor camera strips slide into sync at the clap",
  zh: "四条港口影像与拍板的波峰逐渐对齐",
  ja: "4本の港湾カメラ映像がカチンコの音に合わせて同期する",
  hi: "चार बंदरगाह कैमरा स्ट्रिप्स क्लैप की आवाज़ पर सिंक में आ जाती हैं",
};
let currentLang = "en";
let pending = false;
let waveData;

function resolveLang() {
  const param = new URL(location.href).searchParams.get("lang");
  if (LANGS.includes(param)) return param;
  try {
    const saved = localStorage.getItem("codex-film-studio.lang");
    if (LANGS.includes(saved)) return saved;
  } catch {}
  return "en";
}

function setLanguage(lang) {
  currentLang = LANGS.includes(lang) ? lang : resolveLang();
  document.documentElement.lang = HTML_LANG[currentLang];
  document.title = TITLES[currentLang] || TITLES.en;
  for (const btn of langButtons)
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === currentLang));
  for (const link of $$(".library, .brand"))
    link.href = "../../../?lang=" + currentLang + "#library";
  $(".orbital").setAttribute("aria-label", ORBITAL_ARIA[currentLang] || ORBITAL_ARIA.en);
  $(".edit-figure").setAttribute("aria-label", EDIT_ARIA[currentLang] || EDIT_ARIA.en);
}
for (const btn of langButtons) {
  btn.addEventListener("click", () => {
    const next = btn.dataset.lang;
    const url = new URL(location.href);
    url.searchParams.set("lang", next);
    history.replaceState(null, "", url);
    try {
      localStorage.setItem("codex-film-studio.lang", next);
    } catch {}
    setLanguage(next);
  });
}
window.addEventListener("popstate", () => setLanguage());
window.addEventListener("hashchange", () => setLanguage());
setLanguage();

function progress(section, pin) {
  const bounds = section.getBoundingClientRect();
  return clamp(-bounds.top / Math.max(1, bounds.height - pin.offsetHeight));
}
const skyPin = $(".sky-pin");
const harborPin = $(".harbor-pin");
const scan = $(".scan");
const meter = $(".stage-meter i");
const ground = $(".ground-grid");
const figure = $(".edit-figure");
const residual = $(".residual");

function drawScroll() {
  pending = false;
  const p = motion.matches ? 1 : progress(sky, skyPin);
  const camera = ease(clamp(p / 0.92));
  bed.style.transform =
    "rotateX(" +
    14 * (1 - camera) +
    "deg) rotateY(" +
    -14 * (1 - camera) +
    "deg) rotateZ(" +
    -10 * (1 - camera) +
    "deg) scale(" +
    (1 + 0.09 * camera) +
    ")";
  plates.forEach((plate, i) => {
    const phase = clamp((p - sequence[i] * 0.055) / 0.57);
    const settle = 1 - ease(phase);
    const lift = Math.sin(Math.PI * phase);
    const [x, y, z, r] = poses[i];
    plate.style.transform =
      "translate3d(" +
      x * settle +
      "%, " +
      (y * settle - lift * 4) +
      "%, " +
      (z * settle + lift * 7) +
      "px) rotate(" +
      r * settle +
      "deg)";
    plate.style.setProperty("--rim", settle * 0.84);
    plate.style.setProperty("--label", clamp(settle * 1.65));
  });
  const light = clamp((p - 0.7) / 0.29);
  scan.style.opacity = Math.sin(Math.PI * light) * 0.62;
  scan.style.backgroundPosition = (1 - light) * 100 + "% center";
  meter.style.transform = "scaleX(" + (0.06 + 0.94 * p) + ")";
  ground.style.backgroundPosition = p * 23 + "px " + -p * 17 + "px";
  const q = motion.matches ? 1 : progress(harbor, harborPin);
  const alignment = ease(clamp((q - 0.03) / 0.87));
  let remaining = 0;
  strips.forEach((strip, i) => {
    const phase = ease(clamp((q - i * 0.045) / 0.74));
    const frames = offsets[i] * (1 - phase);
    remaining = Math.max(remaining, Math.abs(frames));
    strip.style.transform = "translateX(" + frames * 1.44 + "%)";
  });
  figure.style.transform =
    "perspective(1000px) rotateY(" + -6 * (1 - alignment) + "deg) rotateZ(" + -2 * (1 - alignment) + "deg)";
  residual.textContent = Math.round(remaining) === 0 ? "00:00" : Math.round(remaining) + " fr";
}
function queueScroll() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(drawScroll);
  }
}
window.addEventListener("scroll", queueScroll, { passive: true });
window.addEventListener("resize", queueScroll);
window.addEventListener("pageshow", queueScroll);
motion.addEventListener("change", queueScroll);
document.documentElement.classList.add("js");
drawScroll();

document.addEventListener(
  "play",
  (event) => {
    if (!(event.target instanceof HTMLMediaElement)) return;
    for (const player of $$("video, audio")) if (player !== event.target && !player.paused) player.pause();
  },
  true,
);
for (const film of $$(".film")) {
  const player = $("video", film);
  let seekRequest = 0;
  for (const button of $$("[data-time]", film))
    button.addEventListener("click", () => {
      const request = ++seekRequest;
      const seek = () => {
        if (request === seekRequest) player.currentTime = Number(button.dataset.time);
      };
      if (player.readyState >= 1) seek();
      else player.addEventListener("loadedmetadata", seek, { once: true });
      player.play().catch(() => player.focus());
    });
}
function drawWave(record) {
  const canvas = $(".waveform", record);
  const ctx = canvas.getContext("2d");
  if (!ctx || !waveData) return;
  const bins = waveData[record.dataset.film][record.dataset.track];
  const w = canvas.width,
    h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = record.dataset.film === "starfold" ? "#d3a377" : "#aaba89";
  for (let i = 0; i < bins.length; i++) {
    const height = Math.max(1, Math.sqrt(bins[i] / 255) * (h - 7));
    ctx.fillRect((i * w) / bins.length, (h - height) / 2, Math.max(1, w / bins.length - 1.4), height);
  }
}
function choose(record, track) {
  record.dataset.track = track;
  for (const stem of $$(".audio-stem", record)) {
    stem.hidden = stem.dataset.stem !== track;
    if (stem.hidden) $("audio", stem).pause();
  }
  for (const button of $$("[data-choice]", record))
    button.setAttribute("aria-pressed", String(button.dataset.choice === track));
  drawWave(record);
}
for (const record of records) {
  for (const button of $$("[data-choice]", record))
    button.addEventListener("click", () => choose(record, button.dataset.choice));
  choose(record, "music");
}
fetch(new URL("waves.json", document.baseURI))
  .then((r) => (r.ok ? r.json() : null))
  .then((data) => {
    if (!data) return;
    waveData = data;
    records.forEach(drawWave);
  })
  .catch(() => {
    for (const c of $$(".waveform")) c.hidden = true;
  });
