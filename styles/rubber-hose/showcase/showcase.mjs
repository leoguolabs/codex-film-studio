const byId = (id) => document.getElementById(id);
const all = (query) => [...document.querySelectorAll(query)];
const url = new URL(location.href);
const LANGS = ["en", "zh", "ja", "hi"];
const HTML_LANG = { en: "en", zh: "zh-CN", ja: "ja", hi: "hi" };
function resolveLang() {
  const q = url.searchParams.get("lang");
  if (LANGS.includes(q)) return q;
  try {
    const s = localStorage.getItem("codex-film-lang");
    if (LANGS.includes(s)) return s;
  } catch {}
  return "en";
}
let language = resolveLang();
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
const choose = (map) => map[language] || map.en;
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
  {
    number: { en: "Act I", zh: "第一幕", ja: "第一幕", hi: "अंक I" },
    title: { en: "Mind the Dot!", zh: "当心那颗点！", ja: "その点に気をつけて！", hi: "उस बिंदु से सावधान!" },
    gag: {
      en: "Keep an eye on the glove. How far can one arm stretch?",
      zh: "看住白手套。这条胳膊究竟能伸多长？",
      ja: "白い手袋から目を離さないで。腕はどこまで伸びるでしょう？",
      hi: "दस्ताने पर नज़र रखें। एक बाँह कितनी दूर तक खिंच सकती है?",
    },
  },
  {
    number: { en: "Act II", zh: "第二幕", ja: "第二幕", hi: "अंक II" },
    title: { en: "Soda Serenade", zh: "汽水小夜曲", ja: "ソーダ・セレナーデ", hi: "सोडा सेरेनेड" },
    gag: {
      en: "The trumpet vine takes the tune. Down front, three pairs of feet answer.",
      zh: "喇叭花吹起曲子。看柜台前排，三双脚怎样接上它的拍子。",
      ja: "トランペットの花がメロディを吹くと、前列の3組の足が拍子で応えます。",
      hi: "तुरही की बेल धुन छेड़ती है। सामने तीन जोड़ी पैर ताल में जवाब देते हैं।",
    },
  },
];
const filmI18n = {
  dot: {
    title: { ja: "その点に気をつけて！", hi: "उस बिंदु से सावधान!" },
    synopsis: {
      ja: "いたずらな句読点がページから逃げ出し、事務用スタンプが白い手袋を伸ばして部屋じゅうを追いかけます。",
      hi: "एक शरारती बिंदु पन्ने से भाग निकलता है और दफ़्तर की मुहर पूरे कमरे में उसका पीछा करती है।",
    },
  },
  soda: {
    title: { ja: "ソーダ・セレナーデ", hi: "सोडा सेरेनेड" },
    synopsis: {
      ja: "閉店後のソーダファウンテンで、サイフォン瓶がタクトを振ると、カウンターの道具たちがスウィングを奏で始めます。",
      hi: "बंद होने के बाद सोडा फ़ाउंटेन में साइफ़न की बोतल बैंड शुरू करती है और काउंटर की हर चीज़ झूम उठती है।",
    },
  },
};
let drawn = -1,
  act = -1,
  scheduled = false;
function drawAct(number) {
  const words = acts[number];
  byId("act-number").textContent = choose(words.number);
  byId("act-title").textContent = choose(words.title);
  byId("act-gag").textContent = choose(words.gag);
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
  const extra = filmI18n[f.id] || {};
  const titleText =
    language === "zh"
      ? f.titleZh
      : (extra.title && extra.title[language]) || f.title;
  const synopsisText =
    language === "zh"
      ? f.synopsisZh
      : (extra.synopsis && extra.synopsis[language]) || f.synopsis;
  byId("film-title").textContent = titleText;
  byId("synopsis").textContent = synopsisText;
  byId("runtime").textContent =
    timestamp(f.seconds) + (f.seconds % 1 ? ".5" : "") + " · 24 FPS";
  byId("print-file").href = f.video;
  video.setAttribute("aria-label", titleText);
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
      button.append(time, language === "zh" ? zh : en);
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
  document.documentElement.lang = HTML_LANG[language] || "en";
  document.title = choose({
    en: "Rubber Hose Matinee · Codex Film Studio",
    zh: "橡皮管动画小剧场 · Codex Film Studio",
    ja: "ラバーホース・マチネ · Codex Film Studio",
    hi: "रबर होज़ मैटिनी · Codex Film Studio",
  });
  translations.forEach(([el, en]) => {
    if (language === "en") el.innerHTML = en;
    else el.textContent = el.dataset[language] || el.textContent;
  });
  all("[data-lang]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.lang === language)),
  );
  all("[data-library]").forEach(
    (a) => (a.href = "../../../?lang=" + language + "#library"),
  );
  document.querySelector("[data-home]").href = "../../../?lang=" + language;
  document
    .querySelector(".bill-switch")
    .setAttribute(
      "aria-label",
      choose({ en: "Films", zh: "选择影片", ja: "作品を選ぶ", hi: "फ़िल्में" }),
    );
  document
    .querySelector(".stems")
    .setAttribute(
      "aria-label",
      choose({ en: "Sound tracks", zh: "选择音轨", ja: "音声トラック", hi: "ऑडियो ट्रैक" }),
    );
  byId("record-film").value = audioId;
  filmText();
  drawAct(Math.max(act, 0));
}
all("[data-lang]").forEach(
  (b) =>
    (b.onclick = () => {
      language = b.dataset.lang;
      try {
        localStorage.setItem("codex-film-lang", language);
      } catch {}
      setParam("lang", language);
      translate();
    }),
);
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
  byId("synopsis").textContent = choose({
    en: "The programme could not load. The film file is available below.",
    zh: "节目单暂时无法载入，可通过下方链接打开影片。",
    ja: "プログラムを読み込めませんでした。下のリンクから映像ファイルを開けます。",
    hi: "कार्यक्रम लोड नहीं हो सका। फ़िल्म फ़ाइल नीचे उपलब्ध है।",
  });
  link.hidden = false;
}
