const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const lookup = new URLSearchParams(location.search);
let locale = (lookup.get("lang") || navigator.language).startsWith("zh")
  ? "zh"
  : "en";
const local = (en, zh) => (locale === "zh" ? zh : en);
const bounded = (n, min, max) => Math.max(min, Math.min(max, n));
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const shortPhone = matchMedia("(max-height: 560px) and (max-width: 650px)");
const programme = [];
const posters = {
  lock: "art/lock-poster.webp",
  paper: "art/paper-poster.webp",
};
const mapImages = [
  "art/passage-0.webp",
  "art/passage-1.webp",
  "art/passage-2.webp",
  "art/passage-3.webp",
  "art/passage-4.webp",
  "art/passage-5.webp",
  "art/passage-6.webp",
  "art/passage-7.webp",
  "art/passage-8.webp",
];
const paperImages = [
  "art/turn-0.webp",
  "art/turn-1.webp",
  "art/turn-2.webp",
  "art/turn-3.webp",
];
const mapSection = $("#canal"),
  paperSection = $("#paper");
const film = $("#film"),
  score = $("#score");
let filmId = "lock",
  scoreId = "lock",
  anchors = [],
  manualMap = 0,
  manualPaper = 0;
let mapProgress = 0,
  paperProgress = 0,
  mapFrame = 0,
  paperFrame = 0;

class PlateSequence {
  constructor(canvas, urls, last, painted) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.urls = urls;
    this.last = last;
    this.painted = painted;
    this.loaded = new Map();
    this.desired = 0;
    this.shown = -1;
  }
  load(sheet) {
    if (sheet < 0 || sheet >= this.urls.length || this.loaded.has(sheet))
      return;
    const image = new Image();
    image.decoding = "async";
    this.loaded.set(sheet, image);
    image.onload = () => {
      if (Math.floor(this.desired / 9) === sheet) this.draw();
    };
    image.onerror = () => this.loaded.delete(sheet);
    image.src = this.urls[sheet];
  }
  draw() {
    const sheet = Math.floor(this.desired / 9);
    const image = this.loaded.get(sheet);
    if (!image?.complete || !image.naturalWidth || this.shown === this.desired)
      return;
    const x = this.desired % 3,
      y = Math.floor((this.desired % 9) / 3);
    const { width, height } = this.canvas;
    this.context.clearRect(0, 0, width, height);
    this.context.drawImage(
      image,
      x * width,
      y * height,
      width,
      height,
      0,
      0,
      width,
      height,
    );
    this.shown = this.desired;
    this.canvas.dataset.ready = "";
    this.canvas.dataset.frame = String(this.shown);
    this.painted(this.shown);
  }
  seek(progress) {
    this.desired = bounded(Math.round(progress * this.last), 0, this.last);
    const sheet = Math.floor(this.desired / 9);
    this.load(sheet);
    this.draw();
    const offset = this.desired % 9;
    if (offset >= 4 || sheet === 0) this.load(sheet + 1);
    if (offset <= 4) this.load(sheet - 1);
    for (const index of this.loaded.keys()) {
      if (Math.abs(sheet - index) > 1) this.loaded.delete(index);
    }
  }
}

const stops = [
  [0, "The lower reach", "下游航道"],
  [0.24, "The gates close behind the boat", "身后的闸门合上"],
  [0.4, "Inside the culvert", "闸壁里的水道"],
  [0.62, "The boat rises with the water", "船随水面升高"],
  [0.85, "Out to the upper reach", "驶入上游航道"],
];
const landings = [0, 0.25, 0.5, 0.77, 1];
function labelMap(frame) {
  mapFrame = frame;
  const where = frame / 80;
  const stop = stops.filter(([p]) => where >= p).at(-1);
  $("#station").textContent = local(stop[1], stop[2]);
  const withinWall = where >= 0.39 && where <= 0.64;
  $("#pin-name").textContent = withinWall
    ? local("Culvert", "输水廊道")
    : local("Brass porthole", "黄铜舷窗");
  const [x, y, level] = anchors[frame] || [285, 216, 0];
  const pin = $(".map-pin");
  pin.style.left = (x / 960) * 100 + "%";
  pin.style.top = (y / 624) * 100 + "%";
  $("#level").textContent = level.toFixed(1) + " m";
  $(".ruler").style.setProperty("--lift", level * 50 + "%");
  $("#next-stop span").textContent =
    where > 0.99
      ? local("To the films", "去放映处")
      : local("Next stop", "下一站");
}
function labelPaper(frame) {
  paperFrame = frame;
  $("#paper-note").textContent =
    frame < 12
      ? local("On the wire", "湿纸在帘上")
      : frame < 23
        ? local("Against the felt", "纸帘贴上毛毡")
        : local("The sheet stays behind", "湿纸留在毡上");
  $("#turn-paper span").textContent =
    frame >= 35
      ? local("Turn it back", "翻回去")
      : local("Turn the mould", "翻动纸帘");
}
const mapPlate = new PlateSequence($("#map-canvas"), mapImages, 80, labelMap);
const paperPlate = new PlateSequence(
  $("#paper-canvas"),
  paperImages,
  35,
  labelPaper,
);
const isManual = () => motion.matches || shortPhone.matches;
function pose(section) {
  const bounds = section.getBoundingClientRect();
  const travel = section.offsetHeight - section.firstElementChild.offsetHeight;
  return {
    progress: bounded(-bounds.top / Math.max(1, travel), 0, 1),
    bounds,
    travel,
  };
}
let pending = false;
function updateScroll() {
  pending = false;
  const a = pose(mapSection),
    b = pose(paperSection);
  mapProgress = isManual() ? manualMap : a.progress;
  paperProgress = isManual() ? manualPaper : b.progress;
  if (a.bounds.bottom >= -60 && a.bounds.top < innerHeight + 100)
    mapPlate.seek(mapProgress);
  if (b.bounds.bottom >= -60 && b.bounds.top < innerHeight + 220)
    paperPlate.seek(paperProgress);
}
function frameRequest() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(updateScroll);
  }
}
for (const event of ["scroll", "resize", "pageshow"])
  window.addEventListener(event, frameRequest, { passive: true });
motion.addEventListener("change", frameRequest);
function goToPose(section, p) {
  if (isManual()) {
    if (section === mapSection) manualMap = p;
    else manualPaper = p;
    frameRequest();
    return;
  }
  const { bounds, travel } = pose(section);
  window.scrollTo({
    top: scrollY + bounds.top + travel * p,
    behavior: "smooth",
  });
}
$("#next-stop").addEventListener("click", () => {
  const next = landings.find((p) => p > mapProgress + 0.025);
  if (next === undefined)
    $("#screening").scrollIntoView({
      behavior: motion.matches ? "instant" : "smooth",
    });
  else goToPose(mapSection, next);
});
$("#turn-paper").addEventListener("click", () => {
  const next = [0.45, 0.75, 1].find((p) => p > paperProgress + 0.025);
  goToPose(paperSection, next ?? 0);
});
const textNodes = $$("[data-zh]").map((node) => [node, node.textContent]);
const imgAlts = $$("[data-alt]").map((node) => [node, node.alt]);
const byId = (id) => programme.find((item) => item.id === id);
const stamp = (sec) =>
  Math.floor(sec / 60) + ":" + String(Math.floor(sec) % 60).padStart(2, "0");
function filmText() {
  const entry = byId(filmId);
  if (!entry) return;
  $("#film-title").textContent = local(entry.title, entry.zh);
  $("#synopsis").textContent = local(entry.summary, entry.summaryZh);
  film.ariaLabel = entry.title;
  $("#chapters").replaceChildren(
    ...entry.chapters.map((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = stamp(c.at) + " · " + local(c.en, c.zh);
      b.addEventListener("click", () => playFilm(c.at));
      return b;
    }),
  );
  $("#narration").replaceChildren(
    ...entry.narration.map((c) => {
      const li = document.createElement("li");
      li.textContent = c.text;
      return li;
    }),
  );
}
function setFilm(id) {
  const entry = byId(id);
  if (!entry) return;
  filmId = id;
  film.pause();
  score.pause();
  film.poster = posters[id];
  film.src = entry.film.url;
  $("#direct").href = entry.film.url;
  const track = document.createElement("track");
  Object.assign(track, {
    kind: "captions",
    srclang: "en",
    label: "English",
    src: entry.captions,
  });
  film.replaceChildren(track);
  film.load();
  $("#start-film").hidden = false;
  $("#media-error").hidden = true;
  $$("[data-film]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.film === id)),
  );
  filmText();
}
async function playFilm(time) {
  score.pause();
  try {
    if (time !== undefined) film.currentTime = time;
    await film.play();
  } catch (e) {
    if (e.name === "AbortError") return;
    const message = $("#media-error");
    message.textContent = local(
      "If playback is unavailable here, use Open MP4 below the picture.",
      "如果播放器暂未载入，可以点画面下方的“打开 MP4”。",
    );
    message.hidden = false;
  }
}
function musicText() {
  const entry = byId(scoreId);
  if (!entry) return;
  $("#score-note").textContent = local(entry.sound, entry.soundZh);
  $("#score-title").textContent = entry.score;
  $("#record-title").textContent = entry.score;
  score.ariaLabel = entry.score;
}
function setScore(id) {
  const entry = byId(id);
  if (!entry) return;
  scoreId = id;
  score.pause();
  score.src = entry.music.url;
  $(".record-art").classList.toggle("paper", id === "paper");
  $$("[data-score]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.score === id)),
  );
  musicText();
}
function translate() {
  const zh = locale === "zh";
  document.documentElement.lang = zh ? "zh-CN" : "en";
  document.title = local(
    "Water at Work · Isometric Infographic",
    "水的手艺 · 等距信息图",
  );
  for (const [node, en] of textNodes)
    node.textContent = local(en, node.dataset.zh);
  for (const [node, en] of imgAlts) node.alt = local(en, node.dataset.alt);
  const lang = $("#language");
  lang.textContent = zh ? "English" : "中文";
  lang.lang = zh ? "en" : "zh-CN";
  $$(".library").forEach(
    (a) => (a.href = "../../../?lang=" + locale + "#library"),
  );
  $(".map-figure").ariaLabel = local("Canal lock in motion", "船闸运转模型");
  $(".programme").ariaLabel = local("Choose a film", "选择短片");
  $(".score-selector").ariaLabel = local("Choose a score", "选择配乐");
  if (isManual())
    $(".wheel b").textContent = local(
      "Explore the lock in steps",
      "逐站看船闸",
    );
  labelMap(mapFrame);
  labelPaper(paperFrame);
  filmText();
  musicText();
  frameRequest();
}
$("#language").addEventListener("click", () => {
  locale = locale === "zh" ? "en" : "zh";
  const u = new URL(location.href);
  u.searchParams.set("lang", locale);
  history.replaceState(null, "", u);
  translate();
});
$$("[data-film]").forEach((b) =>
  b.addEventListener("click", () => setFilm(b.dataset.film)),
);
$$("[data-score]").forEach((b) =>
  b.addEventListener("click", () => setScore(b.dataset.score)),
);
$("#start-film").addEventListener("click", () => playFilm());
film.addEventListener("play", () => {
  score.pause();
  $("#start-film").hidden = true;
  $("#media-error").hidden = true;
});
film.addEventListener("ended", () => {
  $("#start-film").hidden = false;
});
score.addEventListener("play", () => {
  film.pause();
  $(".record-art").classList.add("playing");
});
for (const name of ["pause", "ended"])
  score.addEventListener(name, () =>
    $(".record-art").classList.remove("playing"),
  );
translate();
fetch("art/anchors.json")
  .then((r) => r.json())
  .then((data) => {
    anchors = data;
    labelMap(mapFrame);
  })
  .catch(() => {
    $(".map-pin").hidden = true;
  });
fetch("art/films.json")
  .then((r) => r.json())
  .then((data) => {
    programme.push(...data);
    setFilm(byId(lookup.get("film"))?.id || "lock");
    setScore("lock");
  })
  .catch(() => {
    const message = $("#media-error");
    message.hidden = false;
    message.textContent = local(
      "The programme could not load. The first film can still be opened directly.",
      "片单暂时未能加载，可直接打开第一部影片。",
    );
  });
