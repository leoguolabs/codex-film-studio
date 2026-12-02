import { waves } from "./waves.mjs?v=sound-v2";

const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
let zh = (
  new URLSearchParams(location.search).get("lang") || navigator.language
).startsWith("zh");
const word = (pair) => pair[zh ? 1 : 0];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const plates = [
  {
    name: ["Pen on paper", "笔尖落纸"],
    source: "The Seventh Lap",
    specimen: ["Offset pen", "偏心笔尖"],
    unit: "60 / 21 T",
    alt: [
      "A red plotting pen moves across loops of sepia ink.",
      "红色绘图笔滑过棕墨画出的回环。",
    ],
    note: [
      "A red nib touches the paper. A flower takes shape, one loop at a time.",
      "红色笔尖落在纸上。一圈，又一圈，一朵花慢慢成形。",
    ],
    art: [
      "art/nib-0.webp",
      "art/nib-1.webp",
      "art/nib-2.webp",
      "art/nib-3.webp",
    ],
  },
  {
    name: ["Ink in relief", "墨线隆起"],
    source: "The Quiet Between Two Ripples",
    specimen: ["Wave profile", "波的剖面"],
    unit: "λ = 30 mm",
    alt: [
      "Sepia ripple contours lift off the page into overlapping crests.",
      "纸上的棕色等高线隆起，变成彼此交叠的波峰。",
    ],
    note: [
      "Look along the sheet. The ink lifts into two sets of ripples, with a quiet line between them.",
      "贴着纸面看。两组墨线隆起成波峰，中间藏着一条平静的线。",
    ],
    art: [
      "art/lift-0.webp",
      "art/lift-1.webp",
      "art/lift-2.webp",
      "art/lift-3.webp",
    ],
  },
  {
    name: ["The return mark", "回到起点"],
    source: "The Seventh Lap",
    specimen: ["Return path", "回归曲线"],
    unit: "7 LAPS",
    alt: [
      "The red pen follows a gear curve back to the point marked HOME.",
      "红笔沿齿轮曲线走回图纸上标着 HOME 的起点。",
    ],
    note: [
      "Six laps leave a gap. On the seventh, the red line meets its first mark and the flower closes.",
      "前六圈，笔尖都错过了起点。第七圈，红线首尾相接，纸上的花终于合拢。",
    ],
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
      ? word([
          "A red nib touches the paper. Use the arrow below the frame to follow its mark.",
          "红色笔尖落在纸上。点画面下方的箭头，跟着它留下的线走。",
        ])
      : word(p.note);
  $("#opening").alt = word(p.alt);
  $("#next").setAttribute(
    "aria-label",
    word(["Next exposure", "切换到下一幅"]),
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
  let gesture = ["Scroll with the pen", "滚动，跟着笔尖走"];
  if (!fixed) gesture = ["Use the arrow to change views", "点箭头切换镜头"];
  else if (matchMedia("(pointer: coarse)").matches) gesture = ["Swipe up to follow the pen", "向上轻扫，跟着笔尖走"];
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
    en: "The Quiet Between Two Ripples",
    cn: "两道水波之间",
    duration: 48.4,
    poster: "art/water.webp",
    master: "The-Quiet-Between-Two-Ripples.mp4",
    scoreTitle: "Still Water, Red Ink",
    synopsis: [
      "Two needles tap the water together. Where one crest meets an equal trough, the red pen finds a line of still water.",
      "两根针同时轻点水面。一道波峰遇上同样深的波谷，红笔在两者之间找到了一线静水。",
    ],
    scenes: [
      [0, "Two needles", "两根针"],
      [10.95, "Lift the ink", "墨线隆起"],
      [25.15, "Crest meets trough", "波峰遇上波谷"],
      [38.4, "Half a wavelength", "半个波长"],
    ],
  },
  gear: {
    en: "The Seventh Lap",
    cn: "第七圈",
    duration: 50.5,
    poster: "art/gear.webp",
    master: "The-Seventh-Lap.mp4",
    scoreTitle: "Seven Turns Home",
    synopsis: [
      "A 21-tooth wheel rolls inside a ring of 60. Its centre comes home on every lap. Its off-centre pen takes seven.",
      "21 齿的小轮沿着 60 齿的大环滚动。每转一圈，轮心都回到原位。偏心的笔尖却要走完七圈。",
    ],
    scenes: [
      [0, "The first mark", "第一笔"],
      [12.62, "A family of curves", "一组曲线"],
      [27.31, "Distance from home", "离起点有多远"],
      [42.48, "The flower closes", "花形合拢"],
    ],
  },
};
const release =
  "https://github.com/leoguolabs/codex-film-studio/releases/download/lamplit-plotter-sound-v2/";
let activeFilm = "water",
  track = "machine",
  soundFilm = "water",
  manifest = [];
const localTitle = (e) => (zh ? e.cn : e.en);
function renderFilmText() {
  const e = editions[activeFilm];
  $("#film-title").textContent = localTitle(e);
  $("#runtime").textContent = e.duration + (zh ? " 秒" : " s") + " · EN / CC";
  $("#synopsis").textContent = word(e.synopsis);
  film.setAttribute("aria-label", localTitle(e));
  const chapterBox = $("#chapters");
  chapterBox.replaceChildren();
  for (const [time, en, cn] of e.scenes) {
    const button = document.createElement("button"),
      mark = document.createElement("time");
    mark.textContent = "0:" + String(Math.floor(time)).padStart(2, "0");
    button.append(mark, zh ? cn : en);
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
    : word(["Carriage, clamp and paper", "滑架、夹爪与纸面"]);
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
function language() {
  document.documentElement.lang = zh ? "zh-CN" : "en";
  document.title = zh
    ? "循着红线 · 灯下绘图仪 | Codex Film Studio"
    : "Follow the Red Line · Lamplit Plotter | Codex Film Studio";
  all("[data-zh]").forEach((n) => {
    if (!n.dataset.en) n.dataset.en = n.textContent;
    n.textContent = zh ? n.dataset.zh : n.dataset.en;
  });
  $("#language").textContent = zh ? "English" : "中文";
  $("#language").lang = zh ? "en" : "zh";
  all(".all,.brand").forEach(
    (a) => (a.href = "../../../?lang=" + (zh ? "zh" : "en") + "#library"),
  );
  labelSound();
  updatePlateText();
  renderFilmText();
  queueScroll();
}
$("#language").onclick = () => {
  zh = !zh;
  const url = new URL(location);
  url.searchParams.set("lang", zh ? "zh" : "en");
  history.replaceState(null, "", url);
  language();
};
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
