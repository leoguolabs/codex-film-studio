const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const section = $("#replay");
const stage = $(".pinned");
const canvas = $("canvas");
const ctx = canvas.getContext("2d");
const scrub = $("#scrub");
const stops = all("[data-frame]");
const reduced = matchMedia(
  "(prefers-reduced-motion: reduce), (max-height: 520px) and (orientation: landscape)",
);
const records = [];
const sheets = new Map();
let selected = 162;
let scheduled = false;
const LANGS = ["en", "zh", "ja", "hi"];
const HTML_LANG = { en: "en", zh: "zh-CN", ja: "ja", hi: "hi" };
const TITLES = {
  en: "Before the Bounce · Sports Telestrator · Codex Film Studio",
  zh: "落地之前 · 体育战术板 · Codex Film Studio",
  ja: "バウンドの前に · スポーツ・テレストレーター · Codex Film Studio",
  hi: "टप्पे से पहले · स्पोर्ट्स टेलीस्ट्रेटर · Codex Film Studio",
};
const CANVAS_ARIA = {
  en: "Practice camera with the measured ball trajectory",
  zh: "练习录像与按原片位置绘制的球路",
  ja: "計測したボール軌跡を重ねた練習カメラ映像",
  hi: "मापे गए गेंद के पथ के साथ अभ्यास कैमरा फ़ुटेज",
};
const UNAVAILABLE = {
  en: "Frame images are unavailable. The full film is below.",
  zh: "逐帧图像暂时无法载入。完整影片在下方。",
  ja: "コマ送り画像を読み込めません。本編映像は下にあります。",
  hi: "फ़्रेम चित्र उपलब्ध नहीं हैं। पूरी फ़िल्म नीचे है।",
};
const phases = [
  {
    frame: 164,
    en: [
      "The turn",
      "The incoming ball is still falling. Look left at Djokovic’s shoulders and the rising racket.",
    ],
    zh: [
      "转肩",
      "球仍在下落。看画面左侧，德约科维奇已经转肩，球拍也抬起来了。",
    ],
    ja: [
      "肩のひねり",
      "ボールはまだ落下中。左側のジョコビッチの肩と上がり始めたラケットに注目してください。",
    ],
    hi: [
      "कंधों का घुमाव",
      "गेंद अभी गिर रही है। बाईं ओर जोकोविच के कंधों और उठते रैकेट को देखें।",
    ],
  },
  {
    frame: 168,
    en: [
      "The bounce",
      "At the bounce, the ball and its shadow almost meet. His racket is already back.",
    ],
    zh: ["落地", "落地时，球与影子几乎重合。此刻他的球拍已经引到身后。"],
    ja: [
      "バウンド",
      "バウンドの瞬間、ボールと影がほぼ重なります。ラケットはすでに引き終えています。",
    ],
    hi: [
      "टप्पा",
      "टप्पे के पल गेंद और उसकी परछाई लगभग मिल जाती हैं। उनका रैकेट पहले ही पीछे जा चुका है।",
    ],
  },
  {
    frame: 179,
    en: [
      "Out in front",
      "Find the ball at the strings in frame 179. About 0.46 seconds have passed since the bounce.",
    ],
    zh: [
      "身前触拍",
      "第 179 帧，球来到身前的拍弦处。距画面记录的落地时刻约 0.46 秒。",
    ],
    ja: [
      "前方インパクト",
      "第179フレームでボールがガットに当たります。バウンドから約0.46秒後です。",
    ],
    hi: [
      "आगे संपर्क",
      "फ़्रेम 179 में गेंद स्ट्रिंग्स पर दिखती है। टप्पे के लगभग 0.46 सेकंड बाद।",
    ],
  },
];
const phaseFor = (frame) => phases[frame < 168 ? 0 : frame < 179 ? 1 : 2];
function language(code) {
  const safe = LANGS.includes(code) ? code : "en";
  document.documentElement.dataset.lang = safe;
  document.documentElement.lang = HTML_LANG[safe];
  document.title = TITLES[safe];
  $("#home").href = "../../../?lang=" + safe;
  $("#library").href = "../../../?lang=" + safe + "#library";
  $("film-agent-start").setAttribute("lang", safe);
  all(".lang-switch [data-lang]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.lang === safe)),
  );
  canvas.setAttribute("aria-label", CANVAS_ARIA[safe]);
  draw(selected);
}
all(".lang-switch [data-lang]").forEach((b) =>
  b.addEventListener("click", () => {
    const code = b.dataset.lang;
    const url = new URL(location.href);
    url.searchParams.set("lang", code);
    history.replaceState(null, "", url);
    try {
      localStorage.setItem("film-studio-language", code);
    } catch {}
    language(code);
  }),
);
function draw(frame) {
  selected = frame;
  const phase = phaseFor(frame);
  const lang = document.documentElement.dataset.lang || "en";
  const pair = phase[lang] || phase.en;
  $("#phase-title").textContent = pair[0];
  $("#phase-copy").textContent = pair[1];
  $("#phase").textContent = "0" + (phases.indexOf(phase) + 1) + " / 03";
  stops.forEach((b) =>
    b.setAttribute(
      "aria-pressed",
      String(Number(b.dataset.frame) === phase.frame),
    ),
  );
  const exposure = records[frame - 162];
  if (!exposure) return;
  const seconds = exposure.time - records[6].time;
  $("#clock").textContent =
    (seconds < 0 ? "−" : seconds > 0 ? "+" : "") + Math.abs(seconds).toFixed(2);
  $("#index").textContent = "F" + frame;
  $("#counter").textContent = frame + " / 183";
  scrub.value = frame;
  canvas.dataset.frame = frame;
  const plate = sheets.get(exposure.sheet);
  ctx.drawImage(
    plate,
    (exposure.index % 4) * 640,
    Math.floor(exposure.index / 4) * 360,
    640,
    360,
    0,
    0,
    1280,
    720,
  );
  const [x, y] = exposure.ball;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.save();
  ctx.shadowColor = "#122017";
  ctx.shadowBlur = 3;
  ctx.strokeStyle = "#ffdc39";
  ctx.lineWidth = 4;
  ctx.beginPath();
  exposure.trail.forEach(([tx, ty], i) =>
    i ? ctx.lineTo(tx, ty) : ctx.moveTo(tx, ty),
  );
  ctx.stroke();
  ctx.setLineDash([13, 7]);
  ctx.strokeStyle = "#77f5ed";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, 21, 18, -0.22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
function freeScroll() {
  return section.classList.contains("enabled") && !reduced.matches;
}
function readScroll() {
  scheduled = false;
  if (!freeScroll()) return;
  const distance = section.offsetHeight - stage.offsetHeight;
  if (distance < 1) return;
  const progress = Math.max(
    0,
    Math.min(1, -section.getBoundingClientRect().top / distance),
  );
  const frame = 162 + Math.round(progress * 21);
  if (frame !== selected) draw(frame);
}
function queueScroll() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(readScroll);
}
function navigate(frame) {
  draw(frame);
  if (!freeScroll()) return;
  const top = section.getBoundingClientRect().top + scrollY;
  scrollTo({
    top:
      top + ((frame - 162) / 21) * (section.offsetHeight - stage.offsetHeight),
    behavior: "instant",
  });
}
stops.forEach((b) =>
  b.addEventListener("click", () => navigate(Number(b.dataset.frame))),
);
scrub.addEventListener("input", () => navigate(Number(scrub.value)));
addEventListener("scroll", queueScroll, { passive: true });
addEventListener("resize", queueScroll);
reduced.addEventListener("change", queueScroll);
const players = all("video,audio");
players.forEach((player) =>
  player.addEventListener("play", () =>
    players.forEach((other) => {
      if (other !== player && !other.paused) other.pause();
    }),
  ),
);
async function init() {
  const response = await fetch(new URL("./stroke.json", import.meta.url));
  if (!response.ok) throw Error("Stroke record unavailable");
  const rows = await response.json();
  await Promise.all(
    [...new Set(rows.map((row) => row.sheet))].map(async (name) => {
      const plate = new Image();
      plate.src = new URL("./" + name + ".webp", import.meta.url).href;
      await plate.decode();
      sheets.set(name, plate);
    }),
  );
  records.push(...rows);
  section.classList.add("enabled");
  draw(selected);
  queueScroll();
}
language(document.documentElement.dataset.lang);
init().catch(() => {
  $(".monitor").style.background = "center/cover url(tennis-film.webp)";
  canvas.hidden = true;
  $("#scrub").disabled = true;
  stops.forEach((b) => (b.disabled = true));
  $(".wheel-hint").textContent =
    UNAVAILABLE[document.documentElement.dataset.lang] || UNAVAILABLE.en;
});
