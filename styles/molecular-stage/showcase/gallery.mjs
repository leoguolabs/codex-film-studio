import { createMicroscope } from "./microscope.mjs";

const get = (id) => document.getElementById(id);
const journey = get("specimen"),
  canvas = get("model"),
  sample = canvas.parentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const transport = [...document.querySelectorAll("[data-stop]")],
  bar = document.querySelector(".track div");
const copy = {
  en: [
    [
      "The Folding",
      "Chamber",
      "Inside a bacterium, two rings give a single protein chain a quiet place to fold.",
      "An open GroEL double ring, gold above and blue below.",
    ],
    [
      "Under the",
      "lid",
      "The smaller green ring moves into place. The gold rim changes shape beneath it.",
      "Green GroES settles over the gold GroEL ring.",
    ],
    [
      "Inside the",
      "chamber",
      "Follow the red chain. With the near wall cut away, you can see it fold in the space between the rings.",
      "A section through the wall reveals the red client chain.",
    ],
    [
      "An open",
      "door",
      "The cap lifts. The chain can leave the chamber, or return for another round.",
      "The cap lifts away and the client chain leaves the upper ring.",
    ],
  ],
  zh: [
    [
      "蛋白质的",
      "折叠室",
      "在细菌体内，两圈蛋白质亚基围出一间小室，让一条蛋白链安静地折叠。",
      "金色上环和蓝色下环构成开口的 GroEL 双环。",
    ],
    [
      "小环",
      "合盖",
      "绿色的小环逐渐就位，金色上环的边缘也随之改变形状。",
      "绿色 GroES 正在盖住金色的 GroEL 环。",
    ],
    [
      "进入",
      "腔室",
      "看住红色蛋白链。移开靠近镜头的腔壁，就能看见它在双环之间折叠。",
      "切开的腔壁露出红色蛋白链。",
    ],
    [
      "再次",
      "打开",
      "上盖抬起，蛋白链可以离开腔室，也可以再回来折叠一轮。",
      "上盖移开，蛋白链离开上环。",
    ],
  ],
};
let language =
  new URL(location.href).searchParams.get("lang") === "zh" ? "zh" : "en";
let lastPhase = -1,
  t = 0,
  draw = null,
  scheduled = false,
  atlasReady = false,
  explicit = 0,
  lastDraw = "";
const local = [...document.querySelectorAll("[data-zh]")].map((el) => [
  el,
  el.textContent,
]);
function translate() {
  document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  document.title =
    language === "zh"
      ? "蛋白质的折叠室 · 分子剧场"
      : "The Folding Chamber · Molecular Stage";
  for (const [el, en] of local)
    el.textContent = language === "zh" ? el.dataset.zh : en;
  const toggle = document.querySelector(".switch");
  toggle.textContent = language === "zh" ? "EN" : "中文";
  toggle.setAttribute(
    "aria-label",
    language === "zh" ? "Switch to English" : "切换到中文",
  );
  for (const link of document.querySelectorAll(".all"))
    link.href = "../../../?lang=" + language + "#library";
  document
    .querySelector(".stops")
    .setAttribute(
      "aria-label",
      language === "zh" ? "结构视角" : "Specimen views",
    );
  journey.setAttribute(
    "aria-label",
    language === "zh" ? "交互分子舞台" : "Interactive molecular stage",
  );
  lastPhase = -1;
  paint();
}
function span() {
  return Math.max(
    1,
    journey.offsetHeight - journey.firstElementChild.offsetHeight,
  );
}
function paint() {
  scheduled = false;
  t = reduced.matches
    ? explicit
    : Math.min(1, Math.max(0, -journey.getBoundingClientRect().top / span()));
  const phase = t < 0.27 ? 0 : t < 0.56 ? 1 : t < 0.84 ? 2 : 3;
  if (phase !== lastPhase) {
    const [first, second, lead, alt] = copy[language][phase];
    get("title1").textContent = first;
    get("title2").textContent = second;
    get("lead").textContent = lead;
    get("instrument").setAttribute("aria-label", alt);
    transport.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === phase)),
    );
    lastPhase = phase;
  }
  const deg = Math.round(-34 + 103 * t);
  get("angle").textContent = (deg < 0 ? "−" : "+") + Math.abs(deg) + "°";
  bar.style.transform = "scaleX(" + t + ")";
  const key = [
    t,
    canvas.clientWidth,
    devicePixelRatio,
    !!draw,
    atlasReady,
  ].join("|");
  if (key === lastDraw) return;
  lastDraw = key;
  if (draw) {
    draw(t);
    sample.className = "sample live";
  } else if (atlasReady) {
    const n = Math.round(t * 47);
    get("atlas").style.backgroundPosition =
      ((n % 8) * 100) / 7 + "% " + Math.floor(n / 8) * 20 + "%";
    sample.className = "sample atlas";
  } else {
    sample.querySelector("img").src = [
      "open.webp",
      "https://raw.githubusercontent.com/leoguolabs/codex-film-studio/75563cb17bdfbf72d00acf02e5d90f66e5c919ec/styles/molecular-stage/showcase/seal.webp",
      "https://raw.githubusercontent.com/leoguolabs/codex-film-studio/75563cb17bdfbf72d00acf02e5d90f66e5c919ec/styles/molecular-stage/showcase/section.webp",
      "https://raw.githubusercontent.com/leoguolabs/codex-film-studio/75563cb17bdfbf72d00acf02e5d90f66e5c919ec/styles/molecular-stage/showcase/release.webp",
    ][phase];
  }
}
function requestPaint() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(paint);
  }
}
function move(p) {
  explicit = p;
  if (!reduced.matches)
    window.scrollTo({
      top: window.scrollY + journey.getBoundingClientRect().top + p * span(),
      behavior: "instant",
    });
  requestPaint();
}
for (const b of transport)
  b.addEventListener("click", () => move(Number(b.dataset.stop)));
document.querySelector(".switch").addEventListener("click", () => {
  language = language === "zh" ? "en" : "zh";
  const u = new URL(location.href);
  u.searchParams.set("lang", language);
  history.replaceState(null, "", u);
  translate();
});
addEventListener("scroll", requestPaint, { passive: true });
addEventListener("resize", requestPaint);
new ResizeObserver(requestPaint).observe(sample);
reduced.addEventListener("change", () => {
  explicit = t;
  requestPaint();
});
function loadAtlas() {
  const atlas = new Image();
  atlas.onload = () => {
    atlasReady = true;
    requestPaint();
  };
  atlas.src = "https://raw.githubusercontent.com/leoguolabs/codex-film-studio/75563cb17bdfbf72d00acf02e5d90f66e5c919ec/styles/molecular-stage/showcase/orbit.webp";
}
async function start() {
  try {
    draw = await createMicroscope(canvas);
    requestPaint();
  } catch {
    loadAtlas();
  }
}
canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  draw = null;
  sample.className = "sample";
  lastDraw = "";
  loadAtlas();
  requestPaint();
});
canvas.addEventListener("webglcontextrestored", start);
translate();
start();

const music = get("music"),
  film = get("film");
for (const [player, other] of [
  [music, film],
  [film, music],
])
  player.addEventListener("play", () => other.pause());
const wave = get("wave");
fetch(new URL("score-wave.json", import.meta.url))
  .then((response) => response.json())
  .then((peaks) => {
    for (const v of peaks) {
      const i = document.createElement("i");
      i.style.height = 4 + v * 94 + "%";
      wave.append(i);
    }
    const update = () => {
      const fraction = music.duration ? music.currentTime / music.duration : 0;
      [...wave.children].forEach((b, i) =>
        b.classList.toggle("played", (i + 0.5) / peaks.length <= fraction),
      );
    };
    music.addEventListener("timeupdate", update);
    update();
  })
  .catch(() => {
    wave.hidden = true;
  });
