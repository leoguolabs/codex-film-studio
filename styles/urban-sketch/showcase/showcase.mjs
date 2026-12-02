const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const release =
  "https://github.com/leoguolabs/codex-film-studio/releases/download/urban-sketch-quayside-sound-v2/";
const films = {
  morning: {
    title: ["The Morning Line", "清晨的缆绳"],
    time: "00:31.5",
    synopsis: [
      "A deckhand throws a loop past the harbour clock. Across the water, a second pair of hands is waiting.",
      "船员把绳圈抛向钟楼。水的另一边，已经有人伸手等着了。",
    ],
    cues: [
      [0.55, "Watch her left hand."],
      [4.19, "It keeps one end of the line."],
      [8.95, "The other end has quite a trip."],
      [16.98, "Over the post."],
      [20.1, "The boat pulls the curve out of the rope."],
      [25.58, "And the harbor holds its breath."],
    ],
  },
  bread: {
    title: ["The Bread Lift", "升上楼的面包"],
    time: "00:36",
    synopsis: [
      "June takes the first loaf to the blue door. Upstairs, Mister Vale lowers a basket for his breakfast.",
      "琼把出炉的第一条面包送到蓝门前。楼上的韦尔先生放下篮子，等着接他的早餐。",
    ],
    cues: [
      [1.45, "The first loaf out of June's oven has a standing order."],
      [7.45, "It's for the window over the blue door."],
      [14.05, "June gives the basket two taps."],
      [20.25, "Up it goes, past the shutters."],
      [26, "Mister Vale holds the warm crust to his cheek."],
    ],
  },
};
const stages = [
  {
    at: 0,
    note: ["North Quay, 7:08 a.m.", "北岸，早上七点零八分。"],
    caption: [
      "At eight past seven, the deckhand keeps one end of the line. The other goes flying.",
      "早上七点零八分。船员留住缆绳的一头，另一头飞过了码头。",
    ],
  },
  {
    at: 0.14,
    note: ["Keep hold of the standing end.", "手里留住绳尾。"],
    caption: [
      "She leans back on the deck. The weight of the coil shifts into her right hand.",
      "她在甲板上往后一仰，绳圈的重量落在右手上。",
    ],
  },
  {
    at: 0.31,
    note: ["A loop as high as the clock.", "绳圈飞到了钟面那么高。"],
    caption: [
      "The loop climbs past the North Quay clock. Its long shadow of ink trails down towards the launch.",
      "绳圈从北岸的钟面前飞过，一根细墨线从半空垂回船头。",
    ],
  },
  {
    at: 0.51,
    note: ["Over the iron.", "稳稳地套住铁桩。"],
    caption: [
      "The quay worker is already bending. For an instant the near edge of the rope and the far edge of the post disappear into one line.",
      "岸上的工人弯下腰。绳圈落下的一瞬间，绳边与铁桩的轮廓叠成了一笔。",
    ],
  },
  {
    at: 0.76,
    note: ["One loop. A whole boat at rest.", "一个绳圈，一艘停稳的小艇。"],
    caption: [
      "The launch drifts back. The last curve comes out of the rope, and the two figures fit on the same page again.",
      "小艇轻轻回摆，松弛的缆绳渐渐绷直。两个人又回到了同一张画页上。",
    ],
  },
];
const params = new URL(location.href).searchParams;
let zh = (params.get("lang") || navigator.language)
  .toLowerCase()
  .startsWith("zh");
let selected = location.hash === "#bread" ? "bread" : "morning";
let soundFilm = selected,
  stem = "score",
  currentStage = -1;
const video = $("#film"),
  audio = $("#audio");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const landscape = matchMedia("(orientation:landscape) and (max-height:545px)");
const translations = all("[data-zh]").map((el) => [
  el,
  el.textContent,
  el.dataset.zh,
]);
const pick = (pair) => pair[zh ? 1 : 0];
const time = (seconds) => "0:" + String(Math.floor(seconds)).padStart(2, "0");
function refreshFilm() {
  const film = films[selected];
  $("#film-title").textContent = pick(film.title);
  $("#runtime").textContent = film.time + (zh ? " · 英文原声" : " · English");
  $("#synopsis").textContent = pick(film.synopsis);
  video.setAttribute("aria-label", pick(film.title));
  all("[data-film]").forEach((el) =>
    el.setAttribute("aria-pressed", String(el.dataset.film === selected)),
  );
  const lines = film.cues.map(([start, text]) => {
    const li = document.createElement("li"),
      button = document.createElement("button"),
      stamp = document.createElement("time");
    button.type = "button";
    stamp.textContent = time(start);
    button.append(stamp, text);
    button.addEventListener("click", () => {
      const seek = () => {
        video.currentTime = start;
        video.play().catch(() => {});
      };
      if (video.readyState >= 1) seek();
      else {
        video.addEventListener("loadedmetadata", seek, { once: true });
        video.load();
      }
    });
    li.append(button);
    return li;
  });
  $("#transcript").replaceChildren(...lines);
}
function chooseFilm(id) {
  if (selected !== id || !video.src.endsWith("/" + id + ".mp4")) {
    selected = id;
    video.pause();
    video.poster = "art/" + id + ".webp";
    video.querySelector("track").src = "art/" + id + ".vtt";
    video.src = release + id + ".mp4";
    video.load();
  }
  $("#master").href = release + id + "-1080p.mp4";
  $("#direct").href = release + id + ".mp4";
  $("#media-error").hidden = true;
  refreshFilm();
}
const scoreTitles = { morning: "Slack Water", bread: "Up to the Blue Window" };
const foleyTitles = {
  morning: ["The cast and the catch", "甩绳与套桩"],
  bread: ["Two knocks on wicker", "藤篮上的两下轻敲"],
};
const stemLabels = {
  score: ["Film score", "片中配乐"],
  foley: ["Foley", "片中拟音"],
  original: ["Full Gemini take", "Gemini 完整原曲"],
};
function updateAudio() {
  const src = release + soundFilm + "-" + stem + ".m4a";
  if (audio.src !== src) {
    audio.pause();
    audio.src = src;
    audio.load();
  }
  $("#sound-film").value = soundFilm;
  all("[data-stem]").forEach((el) =>
    el.setAttribute("aria-pressed", String(el.dataset.stem === stem)),
  );
  const title = stem === "foley" ? pick(foleyTitles[soundFilm]) : scoreTitles[soundFilm];
  $("#track-name").textContent = title;
  audio.setAttribute("aria-label", [pick(films[soundFilm].title), title, pick(stemLabels[stem])].join(" · "));
}
function setStage(index) {
  if (index === currentStage) return;
  currentStage = index;
  $("#observation").textContent = pick(stages[index].note);
  $(".lede").textContent = pick(stages[index].caption);
}
function localize() {
  document.documentElement.lang = zh ? "zh-CN" : "en";
  document.title = zh
    ? "北岸速写簿 · 城市速写"
    : "Quayside Sketchbook · Urban Sketch";
  translations.forEach(([el, en, cn]) => {
    el.textContent = zh ? cn : en;
  });
  const toggle = $("#lang");
  toggle.textContent = zh ? "English" : "中文";
  toggle.lang = zh ? "en" : "zh";
  all(".library").forEach((el) => {
    el.href = "../../../?lang=" + (zh ? "zh" : "en") + "#library";
  });
  const cover = $(".cover");
  cover.dataset.enAlt ??= cover.alt;
  cover.alt = zh ? cover.dataset.altZh : cover.dataset.enAlt;
  const group = $(".film-tabs");
  group.setAttribute(
    "aria-label",
    zh ? group.dataset.labelZh : "Choose a film",
  );
  currentStage = -1;
  refreshFilm();
  updateAudio();
  schedule();
}
$("#lang").addEventListener("click", () => {
  zh = !zh;
  const url = new URL(location.href);
  url.searchParams.set("lang", zh ? "zh" : "en");
  history.replaceState(null, "", url);
  localize();
});
all("[data-film]").forEach((el) =>
  el.addEventListener("click", () => {
    chooseFilm(el.dataset.film);
    soundFilm = selected;
    updateAudio();
    const url = new URL(location.href);
    url.hash = selected;
    history.replaceState(null, "", url);
  }),
);
window.addEventListener("hashchange", () => {
  if (["#bread", "#morning"].includes(location.hash)) {
    chooseFilm(location.hash.slice(1));
    soundFilm = selected;
    updateAudio();
  }
});
$("#sound-film").addEventListener("change", (e) => {
  soundFilm = e.target.value;
  updateAudio();
});
all("[data-stem]").forEach((el) =>
  el.addEventListener("click", () => {
    stem = el.dataset.stem;
    updateAudio();
  }),
);
video.addEventListener("error", () => {
  $("#media-error").hidden = false;
});
video.addEventListener("play", () => audio.pause());
audio.addEventListener("play", () => video.pause());

const journey = $(".journey"),
  pin = $(".pin"),
  leaf = $(".leaf"),
  canvas = $("#motion");
// Keep colour rounding consistent when a visitor reverses the same ink stroke.
const ctx = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
const cover = $(".cover");
const stills = ["quay", "line", "morning", "contact", "quay"];
const sheets = new Map(),
  failed = new Set();
let scheduled = false,
  lastFrame = -1,
  wanted = -1;
function loadSheet(number) {
  if (number < 0 || number > 18 || failed.has(number)) return;
  if (sheets.has(number)) return sheets.get(number);
  const image = new Image();
  sheets.set(number, image);
  image.onload = () => {
    if (number === wanted) schedule();
  };
  image.onerror = () => {
    failed.add(number);
    if (number === wanted) schedule();
  };
  image.src = "art/turn-" + String(number).padStart(2, "0") + ".avif";
  return image;
}
function draw() {
  scheduled = false;
  const active = ctx && !reduced.matches && !landscape.matches;
  journey.classList.toggle("enhanced", Boolean(active));
  const range = journey.offsetHeight - pin.offsetHeight;
  const pos =
    active && range > 0
      ? Math.min(1, Math.max(0, -journey.getBoundingClientRect().top / range))
      : 0;
  leaf.style.setProperty("--progress", (pos * 100).toFixed(2) + "%");
  leaf.style.setProperty("--zoom", String(1 + Math.min(pos / 0.13, 1) * 0.18));
  const index = stages.reduce((n, s, i) => (pos >= s.at ? i : n), 0);
  setStage(index);
  $("#scroll-label").textContent = !active
    ? pick(["Go to the films", "去看两部短片"])
    : pos > 0.98
      ? pick(["Into the screening room", "走进放映处"])
      : pick(["Scroll to follow the line", "滚动，跟着缆绳走"]);
  if (!active || pos < 0.018) {
    if (!cover.src.endsWith("/quay.webp")) cover.src = "art/quay.webp";
    canvas.style.opacity = "0";
    return;
  }
  const frame = Math.round(Math.min(1, Math.max(0, (pos - 0.13) / 0.85)) * 150);
  wanted = Math.floor(frame / 8);
  const image = loadSheet(wanted);
  loadSheet(wanted + 1);
  if (wanted) loadSheet(wanted - 1);
  for (const key of sheets.keys())
    if (Math.abs(key - wanted) > 2) sheets.delete(key);
  if (!image || !image.complete || !image.naturalWidth) {
    if (failed.has(wanted)) {
      const still = "art/" + stills[index] + ".webp";
      if (!cover.src.endsWith(still)) cover.src = still;
    }
    if (lastFrame < 0 || failed.has(wanted)) canvas.style.opacity = "0";
    return;
  }
  if (frame !== lastFrame) {
    const cell = frame % 8;
    ctx.drawImage(
      image,
      (cell % 2) * canvas.width,
      Math.floor(cell / 2) * canvas.height,
      canvas.width,
      canvas.height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    lastFrame = frame;
  }
  canvas.style.opacity = String(Math.min(1, (pos - 0.018) / 0.112));
}
function schedule() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(draw);
  }
}
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", schedule);
reduced.addEventListener("change", schedule);
landscape.addEventListener("change", schedule);
chooseFilm(selected);
localize();
draw();
