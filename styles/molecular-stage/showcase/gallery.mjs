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
  ja: [
    [
      "タンパク質の",
      "折り畳み室",
      "細菌の内部で、2つのリングが1本のタンパク質鎖に静かに折り畳まれる場所を与えます。",
      "上側が金色、下側が青色の開いた GroEL 二重リング。",
    ],
    [
      "蓋の",
      "下へ",
      "小さな緑のリングが定位置へ動き、その下で金色の縁が形を変えます。",
      "緑色の GroES が金色の GroEL リングに蓋をする。",
    ],
    [
      "腔室の",
      "内側",
      "赤い鎖に注目してください。手前の壁を切り開くと、リングのあいだで折り畳まれる様子が見えます。",
      "壁の断面から赤い基質タンパク質鎖が見える。",
    ],
    [
      "開く",
      "扉",
      "蓋が持ち上がり、鎖は腔室を離れるか、もう一周折り畳まれるために戻ります。",
      "蓋が外れ、基質タンパク質鎖が上リングを離れる。",
    ],
  ],
  hi: [
    [
      "प्रोटीन का",
      "फ़ोल्डिंग कक्ष",
      "एक जीवाणु के भीतर, दो वलय एक प्रोटीन शृंखला को शांत होकर मुड़ने की जगह देते हैं।",
      "ऊपर सुनहरा और नीचे नीला खुला GroEL दोहरा वलय।",
    ],
    [
      "ढक्कन के",
      "नीचे",
      "छोटा हरा वलय अपनी जगह पर आता है और उसके नीचे सुनहरा किनारा आकार बदलता है।",
      "हरा GroES सुनहरे GroEL वलय पर बैठता है।",
    ],
    [
      "कक्ष के",
      "भीतर",
      "लाल शृंखला पर नज़र रखें। सामने की दीवार हटने पर वह वलयों के बीच मुड़ती दिखती है।",
      "दीवार के अनुभाग से लाल क्लाइंट शृंखला दिखाई देती है।",
    ],
    [
      "खुला",
      "द्वार",
      "ढक्कन उठता है। शृंखला कक्ष से बाहर जा सकती है, या एक और चक्र के लिए लौट सकती है।",
      "ढक्कन हटता है और क्लाइंट शृंखला ऊपरी वलय से बाहर निकलती है।",
    ],
  ],
};
const langs = ["en", "zh", "ja", "hi"];
const htmlLang = { en: "en", zh: "zh-CN", ja: "ja", hi: "hi" };
const titles = {
  en: "The Folding Chamber · Molecular Stage",
  zh: "蛋白质的折叠室 · 分子剧场",
  ja: "タンパク質の折り畳み室 · 分子ステージ",
  hi: "फ़ोल्डिंग कक्ष · आणविक मंच",
};
const stopsAria = { en: "Specimen views", zh: "结构视角", ja: "標本の視点", hi: "नमूने के दृश्य" };
const stageAria = { en: "Interactive molecular stage", zh: "交互分子舞台", ja: "インタラクティブ分子ステージ", hi: "इंटरैक्टिव आणविक मंच" };
let language = (() => {
  const q = new URL(location.href).searchParams.get("lang");
  if (langs.includes(q)) return q;
  try { const s = localStorage.getItem("film-studio-language"); if (langs.includes(s)) return s; } catch {}
  return "en";
})();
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
  language = langs.includes(language) ? language : "en";
  document.documentElement.lang = htmlLang[language];
  document.title = titles[language];
  for (const [el, en] of local)
    el.textContent = language === "en" ? en : (el.dataset[language] ?? en);
  document.querySelectorAll("[data-lang]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.lang === language)),
  );
  for (const link of document.querySelectorAll(".all"))
    link.href = "../../../?lang=" + language + "#library";
  document.querySelector(".stops").setAttribute("aria-label", stopsAria[language]);
  journey.setAttribute("aria-label", stageAria[language]);
  try { localStorage.setItem("film-studio-language", language); } catch {}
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
      "seal.webp",
      "section.webp",
      "release.webp",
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
document.querySelectorAll("[data-lang]").forEach((btn) =>
  btn.addEventListener("click", () => {
    language = btn.dataset.lang;
    const u = new URL(location.href);
    u.searchParams.set("lang", language);
    history.replaceState(null, "", u);
    translate();
  }),
);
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
  atlas.src = "orbit.webp";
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
