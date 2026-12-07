const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const LANGS = ["en", "zh", "ja", "hi"];
const HTML_LANG = { en: "en", zh: "zh-CN", ja: "ja", hi: "hi" };
const TITLES = {
  en: "Visual Investigation · Codex Film Studio",
  zh: "视觉调查 · Codex Film Studio",
  ja: "ビジュアル調査報道 · Codex Film Studio",
  hi: "दृश्य जाँच · Codex Film Studio",
};
const entries = all("[data-zh]").map((element) => [element, element.textContent]);
const root = document.documentElement;
const query = new URL(location.href);
let language = query.searchParams.get("lang");
if (!LANGS.includes(language)) {
  try {
    language = localStorage.getItem("film-studio-language");
  } catch {}
}
function translate(lang) {
  language = LANGS.includes(lang) ? lang : "en";
  root.lang = HTML_LANG[language];
  entries.forEach(([el, english]) => {
    el.textContent = language === "en" ? english : (el.dataset[language] || english);
  });
  all(".lang-switch [data-lang]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.lang === language)),
  );
  document.title = TITLES[language];
  all("[data-all]").forEach((el) => {
    el.href = "../../../?lang=" + language + "#library";
  });
  $("[data-home]").href = "../../../?lang=" + language;
  $("film-agent-start").setAttribute("lang", language);
}
translate(language);
all(".lang-switch [data-lang]").forEach((b) =>
  b.addEventListener("click", () => {
    translate(b.dataset.lang);
    const next = new URL(location.href);
    next.searchParams.set("lang", language);
    history.replaceState(null, "", next);
    try {
      localStorage.setItem("film-studio-language", language);
    } catch {}
  }),
);

const journey = $("#journey");
const stage = $(".stage");
const scenes = all(".scene");
const steps = all("[data-step]");
const mars = $(".mars-print"),
  rear = $(".rear"),
  sun = $(".sun-print"),
  detail = $(".detail");
const circle = $(".mars-ink .trace"),
  leader = $(".mars-ink .leader");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const limit = (n) => Math.max(0, Math.min(1, n));
function ramp(n, from, to) {
  const x = limit((n - from) / (to - from));
  return x * x * (3 - 2 * x);
}
// Each tile and its clock come from the same identified SDO/HMI exposure.
const plate = $("#transit-plate");
const tracker = $("#mercury-track");
const exposureTime = $("#exposure-time");
const strip = new Image();
let sequence;
let lastIndex = -1;
function drawTransit(progress) {
  if (!sequence) return;
  const index = Math.round(progress * (sequence.samples.length - 1));
  if (index === lastIndex) return;
  lastIndex = index;
  const sample = sequence.samples[index];
  const size = sequence.tile;
  const x = (index % sequence.columns) * size;
  const y = Math.floor(index / sequence.columns) * size;
  plate.getContext("2d").drawImage(strip, x, y, size, size, 0, 0, plate.width, plate.height);
  plate.hidden = index === sequence.samples.length - 1;
  tracker.setAttribute("transform", `translate(${sample.x - 502} ${sample.y - 483})`);
  exposureTime.textContent = sample.time + " UTC";
}
async function loadExposures() {
  const request = new URL("exposures.json", import.meta.url);
  request.search = new URL(import.meta.url).search;
  const revision = request.searchParams.get("v");
  const hosted = location.hostname === "leoguolabs.github.io";
  const image =
    hosted && /^[0-9a-f]{40}$/.test(revision ?? "")
      ? new URL(
          `https://raw.githubusercontent.com/leoguolabs/codex-film-studio/${revision}/styles/visual-investigation/showcase/transit-strip.webp`,
        )
      : new URL("transit-strip.webp", request);
  image.search = request.search;
  strip.src = image.href;
  const [file] = await Promise.all([fetch(request), strip.decode()]);
  if (!file.ok) return;
  sequence = await file.json();
  requestPaint();
}
let raf = 0;
function paint() {
  raf = 0;
  if (reduced.matches) return;
  const p = limit(-journey.getBoundingClientRect().top / (journey.offsetHeight - stage.offsetHeight));
  const inspect = ramp(p, 0.01, 0.39),
    exchange = ramp(p, 0.48, 0.73),
    magnify = ramp(p, 0.8, 0.96);
  drawTransit(ramp(p, 0.53, 0.8));
  mars.style.transform =
    "translate(" +
    (-8 * inspect - 63 * exchange) +
    "%," +
    (-42 - 10 * inspect + 26 * exchange) +
    "%) rotate(" +
    (5 - 7 * inspect - 11 * exchange) +
    "deg) scale(" +
    (1 + 0.13 * inspect) +
    ")";
  mars.style.opacity = 1 - exchange;
  rear.style.transform =
    "translate(" +
    (9 * inspect - 35 * exchange) +
    "%," +
    (-85 - 13 * inspect) +
    "%) rotate(" +
    (-9 + 5 * inspect) +
    "deg)";
  rear.style.opacity = (1 - exchange) * (1 - 0.45 * inspect);
  circle.style.strokeDashoffset = 0.8 * (1 - ramp(p, 0, 0.32));
  leader.style.strokeDashoffset = 1 - ramp(p, 0.2, 0.42);
  sun.style.opacity = exchange;
  sun.style.transform =
    "translate(" +
    (58 * (1 - exchange) - 1.5 * magnify) +
    "%," +
    (-55 + 1.5 * magnify) +
    "%) rotate(" +
    (8 - 11 * exchange) +
    "deg)";
  detail.style.opacity = magnify;
  detail.style.transform =
    "translate(" +
    48 * (1 - magnify) +
    "%," +
    40 * (1 - magnify) +
    "%) rotate(" +
    (-7 + 11 * magnify) +
    "deg)";
  const first = ramp(p, 0.12, 0.26),
    last = ramp(p, 0.51, 0.66);
  const weights = [1 - first, first * (1 - last), last];
  const active = weights.indexOf(Math.max(...weights));
  scenes.forEach((scene, i) => {
    scene.style.visibility = weights[i] > 0 ? "visible" : "hidden";
    scene.style.opacity = weights[i];
    scene.style.transform = "translateY(" + (i < active ? -1 : 1) * (1 - weights[i]) * 14 + "px)";
    scene.inert = i !== active;
    scene.setAttribute("aria-hidden", String(i !== active));
  });
  steps.forEach((link, i) => {
    if (i === active) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  });
}
function requestPaint() {
  if (!raf) raf = requestAnimationFrame(paint);
}
function configure() {
  root.classList.toggle("animated", !reduced.matches);
  if (reduced.matches) {
    scenes.forEach((el) => {
      el.removeAttribute("style");
      el.inert = false;
      el.removeAttribute("aria-hidden");
    });
    steps.forEach((el) => el.removeAttribute("aria-current"));
  } else paint();
}
configure();
loadExposures().catch(() => {
  /* The full-resolution 15:20:25 print remains visible. */
});
reduced.addEventListener("change", configure);
addEventListener("resize", requestPaint);
addEventListener("scroll", requestPaint, { passive: true });
const stops = { "#journey": 0, "#mars-study": 0.39, "#solar-study": 0.91 };
function goToStudy(hash, smooth) {
  if (!(hash in stops) || reduced.matches) return false;
  const start = journey.getBoundingClientRect().top + scrollY;
  scrollTo({
    top: start + stops[hash] * (journey.offsetHeight - stage.offsetHeight),
    behavior: smooth ? "smooth" : "instant",
  });
  return true;
}
all(".steps a,.scroll-cue").forEach((el) =>
  el.addEventListener("click", (event) => {
    if (goToStudy(el.hash, true)) {
      event.preventDefault();
      history.replaceState(null, "", el.hash);
    }
  }),
);
if (location.hash in stops) addEventListener("load", () => goToStudy(location.hash, false), { once: true });
all(".film").forEach((film) => {
  const video = film.querySelector("video");
  film.querySelectorAll("[data-seek]").forEach((button) =>
    button.addEventListener("click", () => {
      video.currentTime = Number(button.dataset.seek);
      video.play().catch(() => video.focus());
    }),
  );
});
const players = all("video,audio");
players.forEach((player) =>
  player.addEventListener("play", () => {
    players.forEach((other) => {
      if (other !== player && !other.paused) other.pause();
    });
  }),
);
