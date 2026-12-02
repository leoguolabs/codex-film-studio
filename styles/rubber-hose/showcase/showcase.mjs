const byId = (id) => document.getElementById(id);
const all = (query) => [...document.querySelectorAll(query)];
const url = new URL(location.href);
let language = url.searchParams.get("lang") === "zh" ? "zh" : "en";
let filmId = url.searchParams.get("film") === "soda" ? "soda" : "dot";
let audioId = filmId,
  stem = "score",
  films = [],
  pendingSeek = null;
const stage = byId("matinee"),
  canvas = byId("frames"),
  ctx = canvas.getContext("2d");
const video = byId("film"),
  audio = byId("sound"),
  record = document.querySelector(".record");
const translations = all("[data-zh]").map((element) => [
  element,
  element.innerHTML,
]);
const choose = (en, zh) => (language === "zh" ? zh : en);
const clamp = (n) => Math.max(0, Math.min(1, n));
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const sheets = ["dot-0.webp", "dot-1.webp", "soda-0.webp", "soda-1.webp"].map(
  (src) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      drawn = -1;
      schedule();
    };
    image.src = src;
    return image;
  },
);
const posters = { dot: "dot-screen.webp", soda: "soda-screen.webp" };
const acts = [
  [
    "Act I",
    "第一幕",
    "Mind the Dot!",
    "当心那颗点！",
    "Keep an eye on the glove. How far can one arm stretch?",
    "看住白手套。这条胳膊究竟能伸多长？",
  ],
  [
    "Act II",
    "第二幕",
    "Soda Serenade",
    "汽水小夜曲",
    "The trumpet vine takes the tune. Down front, three pairs of feet answer.",
    "喇叭花吹起曲子。看柜台前排，三双脚怎样接上它的拍子。",
  ],
];
let drawn = -1,
  act = -1,
  scheduled = false;
function drawAct(number) {
  const words = acts[number];
  byId("act-number").textContent = choose(words[0], words[1]);
  byId("act-title").textContent = choose(words[2], words[3]);
  byId("act-gag").textContent = choose(words[4], words[5]);
}
function project() {
  scheduled = false;
  const sticky = stage.querySelector(".sticky");
  const progress = motion.matches
    ? 0
    : clamp(
        (document.querySelector(".mast").offsetHeight -
          stage.getBoundingClientRect().top) /
          Math.max(1, stage.clientHeight - sticky.clientHeight),
      );
  const reveal = clamp((progress - 0.025) / 0.17);
  const position = Math.min(
    95,
    Math.floor(clamp((progress - 0.18) / 0.8) * 96),
  );
  const number = Math.floor(position / 48);
  stage.style.setProperty("--fade", 1 - reveal);
  stage.style.setProperty("--projection", reveal);
  stage.style.setProperty("--lift", -28 * reveal + "px");
  stage.style.setProperty("--part", 95 * reveal + "%");
  stage.style.setProperty("--swing", 34 * reveal + "deg");
  stage.style.setProperty("--turn", progress * 950 + "deg");
  stage.style.setProperty("--fill", progress * 100 + "%");
  stage.classList.toggle("projecting", reveal > 0.95);
  const opening = stage.querySelector(".opening"),
    projection = stage.querySelector(".projection");
  opening.inert = reveal > 0.95;
  projection.setAttribute("aria-hidden", String(reveal < 0.5));
  if (number !== act) {
    act = number;
    drawAct(number);
  }
  byId("counter").textContent =
    String(reveal ? position + 1 : 0).padStart(2, "0") + " / 96";
  if (position === drawn) return;
  const image = sheets[Math.floor(position / 24)];
  if (!image.complete || !image.naturalWidth) return;
  const cell = position % 24;
  ctx.drawImage(
    image,
    (cell % 6) * 400,
    Math.floor(cell / 6) * 300,
    400,
    300,
    0,
    0,
    400,
    300,
  );
  drawn = position;
}
function schedule() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(project);
  }
}
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", schedule);
motion.addEventListener("change", schedule);
const timestamp = (seconds) =>
  "00:" + String(Math.floor(seconds)).padStart(2, "0");
function setParam(key, value) {
  const address = new URL(location.href);
  address.searchParams.set(key, value);
  history.replaceState(null, "", address);
}
function filmText() {
  const f = films.find((item) => item.id === filmId);
  if (!f) return;
  byId("film-title").textContent = choose(f.title, f.titleZh);
  byId("synopsis").textContent = choose(f.synopsis, f.synopsisZh);
  byId("runtime").textContent =
    timestamp(f.seconds) + (f.seconds % 1 ? ".5" : "") + " · 24 FPS";
  byId("print-file").href = f.video;
  video.setAttribute("aria-label", choose(f.title, f.titleZh));
  all("[data-film]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.film === f.id)),
  );
  byId("chapters").replaceChildren(
    ...f.chapters.map(([seconds, en, zh]) => {
      const row = document.createElement("li"),
        button = document.createElement("button"),
        time = document.createElement("time");
      button.type = "button";
      time.textContent = timestamp(seconds);
      button.append(time, choose(en, zh));
      button.onclick = () => {
        if (video.readyState >= 1) video.currentTime = seconds;
        else pendingSeek = seconds;
        video.play().catch(() => video.focus());
      };
      row.append(button);
      return row;
    }),
  );
  byId("lines").replaceChildren(
    ...f.transcript.map((line) => {
      const li = document.createElement("li");
      li.textContent = line;
      return li;
    }),
  );
}
function changeSound() {
  const f = films.find((item) => item.id === audioId);
  if (!f) return;
  byId("record-film").value = audioId;
  const wasPlaying = !audio.paused;
  audio.pause();
  audio.src = f[stem];
  all("[data-stem]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.stem === stem)),
  );
  if (wasPlaying) audio.play().catch(() => audio.focus());
}
function changeFilm() {
  const f = films.find((item) => item.id === filmId);
  if (!f) return;
  pendingSeek = null;
  video.pause();
  video.poster = posters[f.id];
  const captions = document.createElement("track");
  Object.assign(captions, {
    kind: "captions",
    srclang: "en",
    label: "English",
    src: f.captions,
  });
  video.replaceChildren(captions);
  video.src = f.video;
  audio.pause();
  audioId = f.id;
  changeSound();
  filmText();
}
function translate() {
  document.documentElement.lang = choose("en", "zh-CN");
  document.title = choose(
    "Rubber Hose Matinee · Codex Film Studio",
    "橡皮管动画小剧场 · Codex Film Studio",
  );
  translations.forEach(([el, en]) => {
    if (language === "zh") el.textContent = el.dataset.zh;
    else el.innerHTML = en;
  });
  byId("language").textContent = choose("中文", "English");
  byId("language").lang = choose("zh-CN", "en");
  all("[data-library]").forEach(
    (a) => (a.href = "../../../?lang=" + language + "#library"),
  );
  document.querySelector("[data-home]").href = "../../../?lang=" + language;
  document
    .querySelector(".bill-switch")
    .setAttribute("aria-label", choose("Films", "选择影片"));
  document
    .querySelector(".stems")
    .setAttribute("aria-label", choose("Sound tracks", "选择音轨"));
  byId("record-film").value = audioId;
  filmText();
  drawAct(Math.max(act, 0));
}
byId("language").onclick = () => {
  language = choose("zh", "en");
  setParam("lang", language);
  translate();
};
all("[data-film]").forEach(
  (b) =>
    (b.onclick = () => {
      if (b.dataset.film !== filmId) {
        filmId = b.dataset.film;
        setParam("film", filmId);
        changeFilm();
      }
    }),
);
all("[data-stem]").forEach(
  (b) =>
    (b.onclick = () => {
      if (b.dataset.stem !== stem) {
        stem = b.dataset.stem;
        changeSound();
      }
    }),
);
byId("record-film").onchange = (e) => {
  audioId = e.target.value;
  changeSound();
};
video.addEventListener("loadedmetadata", () => {
  if (pendingSeek !== null) {
    video.currentTime = pendingSeek;
    pendingSeek = null;
  }
});
video.onplay = () => audio.pause();
audio.onplay = () => video.pause();
audio.onplaying = () => record.classList.add("playing");
["pause", "ended", "waiting", "emptied", "error"].forEach((event) =>
  audio.addEventListener(event, () => record.classList.remove("playing")),
);
translate();
schedule();
try {
  const response = await fetch("media/films.json");
  if (!response.ok) throw Error(response.status);
  films = await response.json();
  changeFilm();
} catch {
  const link = byId("print-file");
  byId("synopsis").textContent = choose(
    "The programme could not load. The film file is available below.",
    "节目单暂时无法载入，可通过下方链接打开影片。",
  );
  link.hidden = false;
}
