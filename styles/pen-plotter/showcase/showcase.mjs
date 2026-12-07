import { waves } from "./waves.mjs?v=sound-v2";

const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const LANGS = ["en", "zh", "ja", "hi"];
const htmlLang = { en: "en", zh: "zh-CN", ja: "ja", hi: "hi" };
function initialLang() {
  const q = new URLSearchParams(location.search).get("lang");
  if (LANGS.includes(q)) return q;
  try {
    const s = localStorage.getItem("film-studio-language");
    if (LANGS.includes(s)) return s;
  } catch {}
  if (navigator.language.startsWith("zh")) return "zh";
  if (navigator.language.startsWith("ja")) return "ja";
  if (navigator.language.startsWith("hi")) return "hi";
  return "en";
}
let lang = initialLang();
const word = (item) =>
  Array.isArray(item) ? item[lang === "zh" ? 1 : 0] : (item[lang] ?? item.en);
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const plates = [
  {
    name: { en: "Pen on paper", zh: "笔尖落纸", ja: "紙の上のペン先", hi: "काग़ज़ पर पेन" },
    source: "The Seventh Lap",
    specimen: { en: "Offset pen", zh: "偏心笔尖", ja: "オフセットペン", hi: "ऑफ़सेट पेन" },
    unit: "60 / 21 T",
    alt: {
      en: "A red plotting pen moves across loops of sepia ink.",
      zh: "红色绘图笔滑过棕墨画出的回环。",
      ja: "セピアインクの輪の上を赤いプロッターペンが滑る。",
      hi: "लाल प्लॉटिंग पेन सेपिया स्याही के छल्लों पर चलता है।",
    },
    note: {
      en: "A red nib touches the paper. A flower takes shape, one loop at a time.",
      zh: "红色笔尖落在纸上。一圈，又一圈，一朵花慢慢成形。",
      ja: "赤いペン先が紙に触れる。ひと回りずつ、花の形が現れる。",
      hi: "लाल निब काग़ज़ को छूती है। एक-एक घेरे के साथ एक फूल आकार लेता है।",
    },
    art: [
      "art/nib-0.webp",
      "art/nib-1.webp",
      "art/nib-2.webp",
      "art/nib-3.webp",
    ],
  },
  {
    name: { en: "Ink in relief", zh: "墨线隆起", ja: "浮かび上がるインク", hi: "उभरी हुई स्याही" },
    source: "The Quiet Between Two Ripples",
    specimen: { en: "Wave profile", zh: "波的剖面", ja: "波形プロファイル", hi: "तरंग प्रोफ़ाइल" },
    unit: "λ = 30 mm",
    alt: {
      en: "Sepia ripple contours lift off the page into overlapping crests.",
      zh: "纸上的棕色等高线隆起，变成彼此交叠的波峰。",
      ja: "紙面からセピアの波紋線が立体的に立ち上がり、重なり合う波頭を描く。",
      hi: "सेपिया लहरों की रेखाएँ काग़ज़ से उभरकर आपस में मिलती शिखरों में बदलती हैं।",
    },
    note: {
      en: "Look along the sheet. The ink lifts into two sets of ripples, with a quiet line between them.",
      zh: "贴着纸面看。两组墨线隆起成波峰，中间藏着一条平静的线。",
      ja: "紙面に沿って覗く。インクが二組の波紋として立ち上がり、そのあいだに静かな線が現れる。",
      hi: "काग़ज़ के साथ देखें। स्याही दो लहरों में उभरती है, और उनके बीच एक शांत रेखा बनती है।",
    },
    art: [
      "art/lift-0.webp",
      "art/lift-1.webp",
      "art/lift-2.webp",
      "art/lift-3.webp",
    ],
  },
  {
    name: { en: "The return mark", zh: "回到起点", ja: "帰還の印", hi: "वापसी का निशान" },
    source: "The Seventh Lap",
    specimen: { en: "Return path", zh: "回归曲线", ja: "回帰軌道", hi: "वापसी पथ" },
    unit: "7 LAPS",
    alt: {
      en: "The red pen follows a gear curve back to the point marked HOME.",
      zh: "红笔沿齿轮曲线走回图纸上标着 HOME 的起点。",
      ja: "赤いペンが歯車曲線をたどり、HOME と記された起点へ戻る。",
      hi: "लाल पेन गियर वक्र पर चलते हुए HOME चिह्नित बिंदु पर लौटता है।",
    },
    note: {
      en: "Six laps leave a gap. On the seventh, the red line meets its first mark and the flower closes.",
      zh: "前六圈，笔尖都错过了起点。第七圈，红线首尾相接，纸上的花终于合拢。",
      ja: "6周目までは隙間が残る。7周目、赤い線が最初の印と出会い、花が閉じる。",
      hi: "छह चक्करों में अंतर रह जाता है। सातवें चक्कर पर लाल रेखा अपने पहले निशान से मिलती है और फूल पूरा होता है।",
    },
    art: [
      "art/home-0.webp",
      "art/home-1.webp",
      "art/home-2.webp",
      "art/home-3.webp",
    ],
  },
];
const stripCache = new Map();
const journey = $("#journey"),
  frameCanvas = $("#frames"),
  film = $("#film"),
  audio = $("#audio");
const frameContext = frameCanvas.getContext("2d"),
  diagram = $("#drawing").getContext("2d");
let progress = 0,
  phase = 0,
  lastPaint = "",
  pending = 0,
  staticPhase = 0;
const clamp = (n) => Math.min(1, Math.max(0, n));

function loadStrip(src) {
  if (stripCache.has(src)) return stripCache.get(src);
  const image = new Image();
  stripCache.set(src, image);
  image.onload = queueScroll;
  image.src = src;
  return image;
}
function diagramPath(count, sample, color, width) {
  diagram.beginPath();
  for (let i = 0; i <= count; i++) {
    const [x, y] = sample(i);
    if (i === 0) diagram.moveTo(x, y);
    else diagram.lineTo(x, y);
  }
  diagram.strokeStyle = color;
  diagram.lineWidth = width;
  diagram.stroke();
}
function drawDiagram(local) {
  const width = 600,
    height = 212;
  diagram.clearRect(0, 0, width, height);
  const ox = 300,
    oy = 106,
    size = 0.84,
    wave = phase === 1;
  diagramPath(1, (i) => [70 + 460 * i, oy], "#ad9e82", 1);
  diagramPath(1, (i) => [ox, 8 + 196 * i], "#ad9e82", 1);
  function curve(i, offset) {
    const t = (i / 840) * Math.PI * 14;
    return [
      ox + size * (78 * Math.cos(t) + offset * Math.cos((39 * t) / 21)),
      oy + size * (-78 * Math.sin(t) + offset * Math.sin((39 * t) / 21)),
    ];
  }
  const sine = (i, sign) => [
    70 + (460 * i) / 840,
    oy + sign * 50 * Math.sin((i / 840) * Math.PI * 6),
  ];
  const path = (i) => (wave ? sine(i, 1) : curve(i, 34));
  if (wave) diagramPath(840, (i) => sine(i, -1), "#9e8a6b", 2);
  else
    for (const offset of [17, 23, 29, 40])
      diagramPath(840, (i) => curve(i, offset), "#a58f6d", 1.15);
  diagramPath(840, path, "#b8a284", 1.4);
  const end = Math.round(840 * (phase === 0 ? 0.13 + 0.86 * local : local));
  diagramPath(end, path, "#a52e1f", 3.1);
  const [x, y] = path(end);
  diagram.beginPath();
  diagram.arc(x, y, 5.5, 0, Math.PI * 2);
  diagram.fillStyle = "#a52e1f";
  diagram.fill();
}
function updatePlateText() {
  const p = plates[phase];
  $("#plate-no").textContent = String(phase + 1).padStart(2, "0");
  $("#plate-name").textContent = word(p.name);
  $("#plate-source").textContent = p.source;
  $("#spec-name").textContent = word(p.specimen);
  $("#spec-measure").textContent = p.unit;
  $("#lede").textContent =
    phase === 0 &&
    (motion.matches || getComputedStyle($(".sticky")).position !== "sticky")
      ? word({
          en: "A red nib touches the paper. Use the arrow below the frame to follow its mark.",
          zh: "红色笔尖落在纸上。点画面下方的箭头，跟着它留下的线走。",
          ja: "赤いペン先が紙に触れる。下の矢印でその軌跡をたどってください。",
          hi: "लाल निब काग़ज़ को छूती है। इसके निशान का अनुसरण करने के लिए नीचे तीर का उपयोग करें।",
        })
      : word(p.note);
  $("#opening").alt = word(p.alt);
  $("#next").setAttribute(
    "aria-label",
    word({ en: "Next exposure", zh: "切换到下一幅", ja: "次のカットへ", hi: "अगला दृश्य" }),
  );
}
function refreshScroll() {
  pending = 0;
  const fixed =
    getComputedStyle($(".sticky")).position === "sticky" && !motion.matches;
  progress = fixed
    ? clamp(
        -journey.getBoundingClientRect().top /
          Math.max(1, journey.offsetHeight - $(".sticky").offsetHeight),
      )
    : staticPhase / 3;
  let gesture = { en: "Scroll with the pen", zh: "滚动，跟着笔尖走", ja: "スクロールしてペン先を追う", hi: "पेन के साथ स्क्रॉल करें" };
  if (!fixed) gesture = { en: "Use the arrow to change views", zh: "点箭头切换镜头", ja: "矢印でカットを切り替え", hi: "दृश्य बदलने के लिए तीर दबाएँ" };
  else if (matchMedia("(pointer: coarse)").matches) gesture = { en: "Swipe up to follow the pen", zh: "向上轻扫，跟着笔尖走", ja: "上へスワイプしてペン先を追う", hi: "पेन के साथ ऊपर स्वाइप करें" };
  const instruction = word(gesture);
  if ($("#gesture").textContent !== instruction) $("#gesture").textContent = instruction;
  const position = Math.min(2.999999, progress * 3);
  const index = Math.floor(position),
    local = position - index;
  if (index !== phase) {
    phase = index;
    updatePlateText();
  }
  $("#ruler-mark").style.left =
    "calc(" + progress * 100 + "% - " + progress * 8 + "px)";
  drawDiagram(local);
  const frame = Math.min(35, Math.floor(local * 36)),
    group = Math.floor(frame / 9);
  const image = loadStrip(plates[phase].art[group]);
  const key = phase + "-" + frame;
  if (image.complete && image.naturalWidth && lastPaint !== key) {
    const cell = frame % 9;
    frameContext.drawImage(
      image,
      (cell % 3) * 800,
      Math.floor(cell / 3) * 450,
      800,
      450,
      0,
      0,
      800,
      450,
    );
    frameCanvas.style.opacity = progress === 0 ? "0" : "1";
    frameCanvas.dataset.exposure = key;
    lastPaint = key;
  } else if (progress === 0) frameCanvas.style.opacity = "0";
  else if (image.complete && image.naturalWidth)
    frameCanvas.style.opacity = "1";
  if (frame % 9 >= 4 && group < 3) loadStrip(plates[phase].art[group + 1]);
  if (group === 3 && phase < 2) loadStrip(plates[phase + 1].art[0]);
}
function queueScroll() {
  if (!pending) pending = requestAnimationFrame(refreshScroll);
}
addEventListener("scroll", queueScroll, { passive: true });
addEventListener("resize", queueScroll);
motion.addEventListener("change", () => {
  updatePlateText();
  queueScroll();
});
$("#next").onclick = () => {
  const target = (phase + 1) % 3;
  if (motion.matches || getComputedStyle($(".sticky")).position !== "sticky") {
    staticPhase = target;
    queueScroll();
    return;
  }
  const travel = journey.offsetHeight - $(".sticky").offsetHeight;
  scrollTo({
    top:
      scrollY +
      journey.getBoundingClientRect().top +
      (travel * target) / 3 +
      (target ? 1 : 0),
    behavior: "instant",
  });
};

const editions = {
  water: {
    title: { en: "The Quiet Between Two Ripples", zh: "两道水波之间", ja: "ふたつの波紋のあいだの静けさ", hi: "दो लहरों के बीच की शांति" },
    duration: 48.4,
    poster: "art/water.webp",
    master: "The-Quiet-Between-Two-Ripples.mp4",
    scoreTitle: "Still Water, Red Ink",
    synopsis: {
      en: "Two needles tap the water together. Where one crest meets an equal trough, the red pen finds a line of still water.",
      zh: "两根针同时轻点水面。一道波峰遇上同样深的波谷，红笔在两者之间找到了一线静水。",
      ja: "2本の針が同時に水面を叩く。山と谷が等しく出会う場所に、赤いペンが静かな水の線を見つける。",
      hi: "दो सुइयाँ एक साथ पानी को छूती हैं। जहाँ एक शिखर समान गर्त से मिलता है, लाल पेन शांत जल की रेखा खोजता है।",
    },
    scenes: [
      [0, { en: "Two needles", zh: "两根针", ja: "2本の針", hi: "दो सुइयाँ" }],
      [10.95, { en: "Lift the ink", zh: "墨线隆起", ja: "インクを立ち上げる", hi: "स्याही का उभार" }],
      [25.15, { en: "Crest meets trough", zh: "波峰遇上波谷", ja: "山と谷の出会い", hi: "शिखर और गर्त का मिलन" }],
      [38.4, { en: "Half a wavelength", zh: "半个波长", ja: "半波長", hi: "आधी तरंगदैर्घ्य" }],
    ],
  },
  gear: {
    title: { en: "The Seventh Lap", zh: "第七圈", ja: "7周目", hi: "सातवाँ चक्कर" },
    duration: 50.5,
    poster: "art/gear.webp",
    master: "The-Seventh-Lap.mp4",
    scoreTitle: "Seven Turns Home",
    synopsis: {
      en: "A 21-tooth wheel rolls inside a ring of 60. Its centre comes home on every lap. Its off-centre pen takes seven.",
      zh: "21 齿的小轮沿着 60 齿的大环滚动。每转一圈，轮心都回到原位。偏心的笔尖却要走完七圈。",
      ja: "60歯の環の内側を21歯の歯車が転がる。中心は毎周戻るが、偏心したペン先が戻るには7周かかる。",
      hi: "21 दाँतों वाला पहिया 60 दाँतों के घेरे के भीतर घूमता है। उसका केंद्र हर चक्कर पर घर लौटता है, पर ऑफ़सेट पेन को सात चक्कर लगते हैं।",
    },
    scenes: [
      [0, { en: "The first mark", zh: "第一笔", ja: "最初の一筆", hi: "पहला निशान" }],
      [12.62, { en: "A family of curves", zh: "一组曲线", ja: "曲線群", hi: "वक्रों का परिवार" }],
      [27.31, { en: "Distance from home", zh: "离起点有多远", ja: "起点からの距離", hi: "घर से दूरी" }],
      [42.48, { en: "The flower closes", zh: "花形合拢", ja: "花が閉じる", hi: "फूल का पूरा होना" }],
    ],
  },
};
const release =
  "https://github.com/leoguolabs/codex-film-studio/releases/download/lamplit-plotter-sound-v2/";
let activeFilm = "water",
  track = "machine",
  soundFilm = "water",
  manifest = [];
const localTitle = (e) => word(e.title);
function renderFilmText() {
  const e = editions[activeFilm];
  $("#film-title").textContent = localTitle(e);
  $("#runtime").textContent =
    e.duration + word({ en: " s", zh: " 秒", ja: " 秒", hi: " से." }) + " · EN / CC";
  $("#synopsis").textContent = word(e.synopsis);
  film.setAttribute("aria-label", localTitle(e));
  const chapterBox = $("#chapters");
  chapterBox.replaceChildren();
  for (const [time, label] of e.scenes) {
    const button = document.createElement("button"),
      mark = document.createElement("time");
    mark.textContent = "0:" + String(Math.floor(time)).padStart(2, "0");
    button.append(mark, word(label));
    button.onclick = () => {
      film.currentTime = time;
      film.play().catch(() => {});
    };
    chapterBox.append(button);
  }
  const lines = manifest.find((f) => f.id === activeFilm)?.lines || [];
  $("#transcript").replaceChildren(
    ...lines.map((line) => {
      const p = document.createElement("p");
      p.textContent = line.text;
      return p;
    }),
  );
}
function chooseFilm(id) {
  if (activeFilm === id) return;
  activeFilm = id;
  const e = editions[id];
  film.pause();
  film.poster = e.poster;
  film.src = release + e.master;
  film.querySelector("track").src = "media/" + id + ".vtt";
  film.load();
  $("#mp4").href = film.src;
  all("[data-film]").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.film === id),
  );
  renderFilmText();
}
all("[data-film]").forEach(
  (b) => (b.onclick = () => chooseFilm(b.dataset.film)),
);
function drawWave() {
  const ctx = $("#wave").getContext("2d"),
    values = waves[soundFilm + "-" + track],
    played = audio.currentTime / (audio.duration || 1);
  ctx.clearRect(0, 0, 800, 95);
  values.forEach((amp, i) => {
    const x = (800 * i) / values.length,
      h = Math.max(2, amp * 0.86);
    ctx.fillStyle = i / values.length < played ? "#ad321e" : "#867356";
    ctx.fillRect(x, (95 - h) / 2, 2.6, h);
  });
}
function labelSound() {
  const title = track === "score"
    ? editions[soundFilm].scoreTitle
    : word({
        en: "Carriage, clamp and paper",
        zh: "滑架、夹爪与纸面",
        ja: "キャリッジ、クランプ、紙面",
        hi: "कैरिज, क्लैंप और काग़ज़",
      });
  $("#track-label").textContent = title;
  audio.setAttribute("aria-label", localTitle(editions[soundFilm]) + " · " + title);
}
function chooseSound() {
  audio.pause();
  soundFilm = $("#sound-film").value;
  audio.src = release + soundFilm + "-" + track + ".m4a";
  audio.load();
  all("[data-track]").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.track === track),
  );
  labelSound();
  drawWave();
}
$("#sound-film").onchange = chooseSound;
all("[data-track]").forEach(
  (b) =>
    (b.onclick = () => {
      if (track !== b.dataset.track) {
        track = b.dataset.track;
        chooseSound();
      }
    }),
);
audio.addEventListener("timeupdate", drawWave);
audio.onplay = () => film.pause();
film.onplay = () => audio.pause();
function language(update = false) {
  document.documentElement.lang = htmlLang[lang] ?? "en";
  document.title = word({
    en: "Follow the Red Line · Lamplit Plotter | Codex Film Studio",
    zh: "循着红线 · 灯下绘图仪 | Codex Film Studio",
    ja: "赤い線をたどる · ランプ下プロッター | Codex Film Studio",
    hi: "लाल रेखा का अनुसरण करें · लैंपलाइट प्लॉटर | Codex Film Studio",
  });
  all("[data-zh]").forEach((n) => {
    if (!n.dataset.en) n.dataset.en = n.textContent;
    n.textContent = n.dataset[lang] ?? n.dataset.en;
  });
  all("[data-lang]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.lang === lang)),
  );
  all(".all,.brand").forEach(
    (a) => (a.href = "../../../?lang=" + lang + "#library"),
  );
  try {
    localStorage.setItem("film-studio-language", lang);
  } catch {}
  if (update) {
    const url = new URL(location);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
  }
  labelSound();
  updatePlateText();
  renderFilmText();
  queueScroll();
}
all("[data-lang]").forEach((b) => {
  b.onclick = () => {
    lang = LANGS.includes(b.dataset.lang) ? b.dataset.lang : "en";
    language(true);
  };
});
language();
refreshScroll();
drawWave();
fetch("media/films.json")
  .then((r) => {
    if (!r.ok) throw Error(r.status);
    return r.json();
  })
  .then((data) => {
    manifest = data.films;
    renderFilmText();
  })
  .catch(() => {
    $("#transcript").closest("details").hidden = true;
  });
