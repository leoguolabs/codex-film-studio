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
const quayNotes = [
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
const leaves = [
  {
    id: "quay", sheets: [
      "art/turn-00.avif", "art/turn-01.avif", "art/turn-02.avif",
      "art/turn-03.avif", "art/turn-04.avif", "art/turn-05.avif",
      "art/turn-06.avif", "art/turn-07.avif", "art/turn-08.avif",
      "art/turn-09.avif", "art/turn-10.avif", "art/turn-11.avif",
      "art/turn-12.avif", "art/turn-13.avif", "art/turn-14.avif",
      "art/turn-15.avif", "art/turn-16.avif", "art/turn-17.avif",
      "art/turn-18.avif"
    ], last: 150, cover: "quay", swatch: "pigments",
    title: [["Quayside", "北岸"], ["Sketchbook", "速写簿"]], place: ["North Quay", "北岸码头"],
    alt: ["A line stretches between a launch and the quay below the harbour clock.", "钟楼下，一条绳索连接小艇与码头。"],
    palette: ["viridian · olive · raw sienna", "翠绿 · 橄榄绿 · 生赭"],
    gesture: ["Scroll to cast the line", "滚动，抛出缆绳"], notes: quayNotes,
    fallback: ["quay","line","morning","contact","quay"],
  },
  {
    id: "bakery", sheets: [
      "art/lift-00.avif", "art/lift-01.avif", "art/lift-02.avif",
      "art/lift-03.avif", "art/lift-04.avif", "art/lift-05.avif",
      "art/lift-06.avif", "art/lift-07.avif", "art/lift-08.avif",
      "art/lift-09.avif", "art/lift-10.avif", "art/lift-11.avif",
      "art/lift-12.avif", "art/lift-13.avif", "art/lift-14.avif",
      "art/lift-15.avif", "art/lift-16.avif", "art/lift-17.avif"
    ], last: 143, cover: "bread", swatch: "bakery-pigments",
    title: [["The blue", "蓝门"], ["window", "楼上的窗"]], place: ["The bakery", "街角面包店"],
    alt: ["The bakery shares a pavement with a blue door and a shuttered upstairs window.", "街角面包店旁是一扇蓝门，楼上是一对蓝色百叶窗。"],
    palette: ["blue-green · ochre · terracotta", "蓝绿 · 赭黄 · 陶土红"],
    gesture: ["Scroll to lift the basket", "滚动，升起藤篮"],
    notes: [
      {at:0, note:["Fresh from the oven.", "第一炉面包。"], caption:["June saves the first loaf for the window over the blue door.", "每天第一条出炉的面包，琼都留给蓝门楼上的邻居。"]},
      {at:.23, note:["Past the shop window.", "经过面包橱窗。"], caption:["The glass fills with colour as June walks past. A basket waits just beyond the awning.", "琼走过橱窗，玻璃染上了颜色。遮阳篷的另一头，一只吊篮等着她。"]},
      {at:.46, note:["Two taps on wicker.", "轻敲两下篮沿。"], caption:["She puts the loaf in the basket and taps the rim twice. The man upstairs takes hold of the line.", "她把面包放进藤篮，轻敲两下篮沿。楼上的人握住了绳子。"]},
      {at:.58, note:["Above the blue door.", "越过蓝门。"], caption:["The basket slips past the fanlight. Follow its thin cord up to the open shutters.", "藤篮升过半圆形门窗。沿着那根细绳抬起目光，百叶窗已经打开。"]},
      {at:.78, note:["Still warm.", "面包还是热的。"], caption:["Mister Vale brings the crust to his cheek. Below him, June is already on her way back.", "韦尔先生把面包贴在脸颊上。窗下，琼已经转身往回走了。"]},
    ],
    fallback: ["bread","wash","basket-rim","basket-flight","bread"],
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
  $(".bookmarks").setAttribute("aria-label", zh ? "速写簿画页" : "Sketchbook leaves");
  washControl.setAttribute("aria-label", zh ? "水彩覆盖面积" : "Watercolour coverage");
  applyWash(Number(washControl.value));
  openLeaf = -1;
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

const journey = $(".journey");
const pin = $(".pin");
const leaf = $(".leaf");
const canvas = $("#motion");
const ctx = canvas.getContext("2d", { alpha: false });
const cover = $(".cover");
const fold = $(".turning-paper");
const sheets = new Map();
const failed = new Set();
const TURN_START = 0.46, TURN_END = 0.55;
const clamp = (value) => Math.min(1, Math.max(0, value));
let scheduled = false, wanted = "", painted = "", openLeaf = -1, manualPos = 0, position = 0;
const animated = () => Boolean(ctx && !reduced.matches && !landscape.matches);

function loadSheet(book, number) {
  if (number < 0 || number > Math.floor(book.last / 8)) return;
  const key = book.sheets[number];
  if (failed.has(key)) return;
  if (sheets.has(key)) return sheets.get(key);
  const image = new Image();
  sheets.set(key, image);
  image.onload = () => { if (wanted === key) schedule(); };
  image.onerror = () => { failed.add(key); if (wanted === key) schedule(); };
  image.crossOrigin = "anonymous";
  image.src = key;
  return image;
}
function changeLeaf(index) {
  openLeaf = index;
  const book = leaves[index];
  leaf.dataset.leaf = book.id;
  $("#book-title span").textContent = pick(book.title[0]);
  $("#book-title em").textContent = pick(book.title[1]);
  $("#location-note").textContent = pick(book.place);
  $("#palette-note").textContent = pick(book.palette);
  $(".palette img").src = "art/" + book.swatch + ".webp";
  all(".bookmarks button").forEach((button) =>
    button.setAttribute("aria-pressed", String(Number(button.dataset.leaf) === index)));
  cover.src = "art/" + book.cover + ".webp";
  cover.alt = pick(book.alt);
  canvas.style.opacity = "0";
  painted = "";
  currentStage = -1;
}
function draw() {
  scheduled = false;
  const moving = animated();
  journey.classList.toggle("enhanced", moving);
  const travel = journey.offsetHeight - pin.offsetHeight;
  position = moving && travel > 0 ? clamp(-journey.getBoundingClientRect().top / travel) : manualPos;
  const turn = clamp((position - TURN_START) / (TURN_END - TURN_START));
  const index = turn < .5 ? 0 : 1;
  const book = leaves[index];
  if (index !== openLeaf) changeLeaf(index);

  const local = index === 0 ? clamp(position / TURN_START) : clamp((position - TURN_END) / (1 - TURN_END));
  const stageIndex = book.notes.reduce((n,s,i) => local >= s.at ? i : n, 0);
  if (stageIndex !== currentStage) {
    currentStage = stageIndex;
    $("#observation").textContent = pick(book.notes[stageIndex].note);
    $(".lede").textContent = pick(book.notes[stageIndex].caption);
  }
  leaf.style.setProperty("--progress", (position * 100).toFixed(2) + "%");
  leaf.style.setProperty("--zoom", String(1 + Math.min(local / .13, 1) * .12));
  fold.hidden = !moving || turn === 0 || turn === 1;
  if (!fold.hidden) {
    fold.style.setProperty("--turn-angle", (-180 * turn).toFixed(2) + "deg");
    fold.style.opacity = String(Math.min(1, turn * 7, (1 - turn) * 7));
  }
  $("#scroll-label").textContent = position >= .985 ? pick(["Open the cinema", "去放映处"]) :
    moving ? pick(book.gesture) : pick(["Next drawing", "看下一幅"]);
  const frame = Math.round(clamp((local - .09) / .90) * book.last);
  if (!ctx || local < .012) {
    canvas.style.opacity = "0";
    if (visibleWash) updateWashFromScroll();
    return;
  }
  const number = Math.floor(frame / 8);
  wanted = book.sheets[number];
  const image = loadSheet(book, number);
  if (moving) loadSheet(book, number + 1);
  if (moving && number > 0) loadSheet(book, number - 1);
  if (sheets.size > 9) {
    for (const key of sheets.keys()) {
      if (![number-1,number,number+1].some(n => key === book.sheets[n])) sheets.delete(key);
    }
  }
  if (image?.complete && image.naturalWidth) {
    const key = book.id + "/" + frame;
    if (painted !== key) {
      const cell = frame % 8;
      ctx.drawImage(image,(cell%2)*640, Math.floor(cell/2)*360, 640,360,0,0,640,360);
      painted = key;
    }
    canvas.style.opacity = String(clamp((local - .012) / .078));
  } else if (failed.has(wanted)) {
    cover.src = "art/" + book.fallback[stageIndex] + ".webp";
    canvas.style.opacity = "0";
  }
  if (visibleWash) updateWashFromScroll();
}
function schedule() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(draw);
  }
}
function goToPage(progress) {
  manualPos = progress;
  if (animated()) {
    const top = scrollY + journey.getBoundingClientRect().top;
    window.scrollTo({top:top + progress * (journey.offsetHeight - pin.offsetHeight), behavior:"instant"});
  }
  draw();
}
all(".bookmarks button").forEach(button => button.addEventListener("click", () => {
  goToPage(button.dataset.leaf === "1" ? TURN_END : 0);
}));
$(".scroll-cue").addEventListener("click", () => {
  const stops = [.11,.23,.36,TURN_END,.69,.79,.89,.99];
  const next = stops.find(value => value > position + .005);
  if (next === undefined) $("#screening").scrollIntoView();
  else goToPage(next);
});

const washControl = $("#wash-amount");
const washFigure = $(".wash-plate");
let manualWash = false, visibleWash = false;
function applyWash(value) {
  washControl.value = String(value);
  washControl.setAttribute("aria-valuetext", zh ? "水彩覆盖 " + value + "%" : value + "% watercolour");
  washFigure.style.setProperty("--mask-position", (100-value) + "%");
}
function updateWashFromScroll() {
  if (manualWash || !animated()) return;
  const rect = washFigure.getBoundingClientRect();
  const progress = clamp((innerHeight * .89 - rect.top) / (innerHeight * .56 + rect.height * .28));
  applyWash(Math.round(100 * progress));
}
washControl.addEventListener("input", () => { manualWash = true; applyWash(Number(washControl.value)); });
new IntersectionObserver(([entry]) => { visibleWash = entry.isIntersecting; if (visibleWash) schedule(); }).observe(washFigure);
all(".study-link").forEach(link => link.addEventListener("click", event => {
  event.preventDefault();
  const id=link.dataset.scene;
  chooseFilm(id);
  soundFilm = id;
  updateAudio();
  const seek = () => { video.currentTime = Number(link.dataset.at); video.play().catch(() => {}); };
  if (video.readyState >= 1) seek();
  else video.addEventListener("loadedmetadata", seek, {once:true});
  location.hash = "screening";
  $("#screening").scrollIntoView();
}));
window.addEventListener("scroll", schedule, {passive:true});
window.addEventListener("resize", schedule);
reduced.addEventListener("change", schedule);
landscape.addEventListener("change", schedule);
chooseFilm(selected);
localize();
draw();
if (["#bread","#morning"].includes(location.hash)) $("#screening").scrollIntoView();
