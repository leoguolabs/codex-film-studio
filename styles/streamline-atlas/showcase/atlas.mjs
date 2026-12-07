const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const paper = $("#field");
const ctx = paper.getContext("2d");
const book = $("#atlas");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const plates = [];
const palette = [
  "#263645",
  "#344950",
  "#64513b",
  "#925722",
  "#ae5827",
  "#a43423",
];
const span = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const ease = (x) => x * x * (3 - 2 * x);
let language,
  progress = 0,
  chapter = -1,
  width = 0,
  height = 0;
let inView = true,
  animation = 0,
  tick = 0;
let stem = "",
  waves = {};
const release =
  "https://github.com/leoguolabs/codex-film-studio/releases/download/streamline-atlas-screening-v1/";

const htmlLang = { en: "en", zh: "zh-CN", ja: "ja", hi: "hi" };
const pick = (map) => map[language] ?? map.en;
function localisation() {
  const requested = new URL(location.href).searchParams.get("lang");
  if (["en", "zh", "ja", "hi"].includes(requested)) {
    language = requested;
  } else {
    let saved = null;
    try { saved = localStorage.getItem("film-studio-language"); } catch {}
    language = ["en", "zh", "ja", "hi"].includes(saved) ? saved : "en";
  }
  document.documentElement.lang = htmlLang[language];
  document.title = pick({
    en: "Wind & Water · Streamline Atlas",
    zh: "风眼与潮汐 · 流线图志",
    ja: "風と潮流 · 流線図誌",
    hi: "हवा और जल · स्ट्रीमलाइन एटलस",
  });
  try { localStorage.setItem("film-studio-language", language); } catch {}
  all("[data-language]").forEach((a) => {
    const u = new URL(location.href);
    u.searchParams.set("lang", a.dataset.language);
    a.href = u.href;
    if (a.dataset.language === language) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
  all("[data-home]").forEach(
    (a) => (a.href = "../../../?lang=" + language + "#library"),
  );
  chapter = -1;
  changeLeaf();
  if (stem) describeAudio();
  wake();
}
for (const a of all("[data-language]"))
  a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set("lang", a.dataset.language);
    history.pushState(null, "", url);
    localisation();
  });
window.addEventListener("popstate", localisation);

function changeLeaf() {
  const next = progress < 0.28 ? 0 : progress < 0.66 ? 1 : 2;
  if (next === chapter) return;
  chapter = next;
  all(".leaf").forEach((leaf, i) => (leaf.hidden = i !== chapter));
  all("[data-view]").forEach((button, i) => {
    button.classList.toggle("active", i === chapter);
    button.setAttribute("aria-pressed", String(i === chapter));
    button.setAttribute(
      "aria-label",
      pick({
        en: ["Wide chart", "Eye fixes", "Tidal sound"],
        zh: ["风场全图", "风眼定位", "潮过狭口"],
        ja: ["広域風場図", "目の位置", "潮流の海峡"],
        hi: ["विस्तृत चार्ट", "आँख के बिंदु", "ज्वारीय खाड़ी"],
      })[i],
    );
  });
  const tide = chapter === 2;
  $("#plateTag").textContent = tide
    ? "SELKIE SOUND · Q = 1,200 m³/s"
    : pick({
        en: "DORIAN · 02 SEP 2019 / 18 UTC",
        zh: "多里安 · 9月2日 18 UTC",
        ja: "ドリアン · 2019年9月2日 18 UTC",
        hi: "डोरियन · 02 सित॰ 2019 / 18 UTC",
      });
  $("#plateName").textContent = tide
    ? pick({
        en: "Plate II · The tidal sound",
        zh: "图版二 · 潮道",
        ja: "図版II · 潮流の海峡",
        hi: "प्लेट II · ज्वारीय खाड़ी",
      })
    : pick({
        en: "Plate I · The wind field",
        zh: "图版一 · 风场",
        ja: "図版I · 風場",
        hi: "प्लेट I · पवन क्षेत्र",
      });
  const stops = tide
    ? ["0", ".56", ".70", ".87", "1.06", "1.30+"]
    : ["0", "34", "64", "83", "96", "137+"];
  all(".inks i").forEach(
    (swatch, index) => (swatch.dataset.stop = stops[index]),
  );
  $(".inks").setAttribute(
    "aria-label",
    pick({
      en: "Speed thresholds ",
      zh: "各档速度下限 ",
      ja: "速度のしきい値 ",
      hi: "गति सीमाएँ ",
    }) + stops.join(", "),
  );
  $("#units").textContent = tide
    ? pick({
        en: "Current / m·s⁻¹",
        zh: "流速 / 米每秒",
        ja: "流速 / m·s⁻¹",
        hi: "धारा / m·s⁻¹",
      })
    : pick({
        en: "Wind / kt",
        zh: "风速 / 节",
        ja: "風速 / kt",
        hi: "हवा / kt",
      });
  paper.setAttribute(
    "aria-label",
    tide
      ? pick({
          en: "Streamlines through an idealised tidal channel",
          zh: "理想化潮道的流线图",
          ja: "理想化した潮流水路の流線図",
          hi: "आदर्श ज्वारीय जलमार्ग से गुज़रती धारा रेखाएँ",
        })
      : pick({
          en: "Dorian’s wind field and historical centre fixes",
          zh: "多里安风眼周围的风场与历史定位点",
          ja: "ドリアンの風場と中心位置の記録",
          hi: "डोरियन का पवन क्षेत्र और ऐतिहासिक केंद्र बिंदु",
        }),
  );
}
function scrollPosition() {
  const bounds = book.getBoundingClientRect();
  progress = reduce.matches
    ? progress
    : span(
        -bounds.top,
        0,
        Math.max(1, bounds.height - $(".spread").offsetHeight),
      );
  changeLeaf();
  wake();
}
all("[data-view]").forEach((button) =>
  button.addEventListener("click", () => {
    const p = [0, 0.46, 0.91][Number(button.dataset.view)];
    if (reduce.matches) {
      progress = p;
      tick = -100;
      changeLeaf();
      wake();
      return;
    }
    const top = book.getBoundingClientRect().top + scrollY;
    window.scrollTo(
      0,
      top + p * (book.offsetHeight - $(".spread").offsetHeight),
    );
  }),
);
window.addEventListener("scroll", scrollPosition, { passive: true });
reduce.addEventListener("change", scrollPosition);

const names = {
  "Grand Bahama": "大巴哈马岛",
  "Great Abaco": "大阿巴科岛",
  "Berry Islands": "贝里群岛",
  "North Ward": "北岸",
  "Brae Head": "布雷岬",
  "Sker Ness": "斯克角",
  "East Ward": "东岸",
};
function drawPlate(plate, i, alpha, clock) {
  if (!plate || alpha <= 0) return;
  const { image, data } = plate;
  const zoom = i
    ? 1 + 0.55 * ease(span(progress, 0.66, 1))
    : 1 + 0.68 * ease(span(progress, 0.02, 0.6));
  const offset = i
    ? ease(span(progress, 0.66, 1))
    : ease(span(progress, 0.01, 0.58));
  const [cx, cy] = data.centre;
  const scale = Math.max(width / data.w, height / data.h) * zoom;
  // Keep each plate edge outside the aperture even on very tall phones.
  const dx = Math.min(
    0,
    Math.max(
      width - scale * data.w,
      width / 2 - scale * (data.w / 2 + (cx - data.w / 2) * offset),
    ),
  );
  const dy = Math.min(
    0,
    Math.max(
      height - scale * data.h,
      height / 2 - scale * (data.h / 2 + (cy - data.h / 2) * offset),
    ),
  );
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(dx, dy);
  ctx.scale(scale, scale);
  ctx.drawImage(image, 0, 0, data.w, data.h);
  // Animate short sections of integrated world-space paths in six batches.
  const phase = clock * 0.00013 + progress * (i ? 2.9 : 3.5);
  ctx.globalAlpha = alpha * 0.67;
  ctx.lineWidth = 1.35 / scale;
  for (const [band, paths] of plate.bands.entries()) {
    ctx.strokeStyle = palette[band];
    ctx.beginPath();
    for (const [index, p] of paths) {
      const u = (phase + index * 0.61803399) % 1;
      const head = 1 + u * 9,
        start = head - 1;
      const a = Math.floor(start),
        b = Math.floor(head);
      const xy = (j, k, f) => p[1 + 2 * j + k] * (1 - f) + p[3 + 2 * j + k] * f;
      ctx.moveTo(xy(a, 0, start - a), xy(a, 1, start - a));
      ctx.lineTo(p[1 + 2 * b], p[2 + 2 * b]);
      ctx.lineTo(xy(b, 0, head - b), xy(b, 1, head - b));
    }
    ctx.stroke();
  }
  ctx.globalAlpha = alpha;
  if (!i) {
    const count = Math.min(
      data.route.length - 1,
      7 + 2 * ease(span(progress, 0.15, 0.53)),
    );
    const end = Math.floor(count);
    ctx.strokeStyle = "#5e3730";
    ctx.lineWidth = 1.4 / scale;
    ctx.setLineDash([4 / scale, 4 / scale]);
    ctx.beginPath();
    data.route
      .slice(0, end + 1)
      .forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (end + 1 < data.route.length) {
      const a = data.route[end],
        b = data.route[end + 1],
        u = count - end;
      ctx.lineTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    for (const [x, y] of data.route.slice(0, end + 1)) {
      ctx.beginPath();
      ctx.arc(x, y, 3.4 / scale, 0, 2 * Math.PI);
      ctx.fillStyle = "#993f27";
      ctx.fill();
      ctx.strokeStyle = "#fff0c9";
      ctx.stroke();
      ctx.strokeStyle = "#633d29";
    }
  }
  ctx.globalAlpha = alpha * 0.94;
  ctx.font =
    "italic " +
    Math.max(12, Math.min(20, width * 0.025)) / scale +
    "px News,Georgia,serif";
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.lineWidth = 3.6 / scale;
  for (const [x, y, name] of data.marks) {
    const label = language === "zh" ? names[name] : name;
    ctx.strokeStyle = "#ead9b7";
    ctx.strokeText(label, x, y);
    ctx.fillStyle = "#352f28";
    ctx.fillText(label, x, y);
  }
  ctx.restore();
}
function draw(time) {
  animation = 0;
  if (!inView || document.hidden || !width || !plates[0]) return;
  if (time - tick >= 32 || reduce.matches) {
    tick = time;
    const mix = plates[1] ? ease(span(progress, 0.57, 0.71)) : 0;
    ctx.clearRect(0, 0, width, height);
    if (mix < 1) drawPlate(plates[0], 0, 1, reduce.matches ? 0 : time);
    drawPlate(plates[1], 1, mix, reduce.matches ? 0 : time);
    paper.parentElement.style.setProperty("--bearing", 8 - 17 * mix + "deg");
  }
  if (!reduce.matches) wake();
}
function wake() {
  if (inView && !animation && !document.hidden)
    animation = requestAnimationFrame(draw);
}
function resize() {
  const rect = paper.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  const density = Math.min(1.6, devicePixelRatio || 1);
  paper.width = Math.round(width * density);
  paper.height = Math.round(height * density);
  ctx.setTransform(density, 0, 0, density, 0, 0);
  tick = -100;
  scrollPosition();
}
new ResizeObserver(resize).observe(paper.parentElement);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  wake();
}).observe(paper);
document.addEventListener("visibilitychange", wake);
async function loadPlate(imageUrl, dataUrl, i) {
  const image = new Image();
  image.src = imageUrl;
  const [data] = await Promise.all([
    fetch(dataUrl).then((r) => r.json()),
    image.decode(),
  ]);
  const bands = Array.from({ length: 6 }, () => []);
  data.paths.forEach((p, index) => bands[p[0]].push([index, p]));
  plates[i] = { image, data, bands };
  tick = -100;
  wake();
}
loadPlate("wind.webp", "wind.json", 0)
  .then(() => loadPlate("tide.webp", "tide.json", 1))
  .catch(() => {});
document.fonts.ready.then(() => {
  tick = -100;
  wake();
});

const audio = $("#audio"),
  wave = $("#wave");
function describeAudio() {
  const button = all("[data-stem]").find((b) => b.dataset.stem === stem);
  if (!button) return;
  const labels = [...button.querySelectorAll('span[lang="' + language + '"]')];
  $("#now").textContent = labels.map((el) => el.textContent).join(" · ");
}
function waveform() {
  const g = wave.getContext("2d"),
    v = waves[stem] || [],
    w = wave.width,
    h = wave.height;
  const played = audio.duration > 0 ? audio.currentTime / audio.duration : 0;
  g.clearRect(0, 0, w, h);
  g.fillStyle = "#998b72";
  g.fillRect(0, h / 2, w, 1);
  const peak = Math.max(0.001, ...v);
  v.forEach((v, i) => {
    const size = Math.max(1, Math.sqrt(v / peak) * h * 0.87);
    g.fillStyle = i < played * v.length ? "#9e462f" : "#655e50";
    g.fillRect((i * w) / 280, (h - size) / 2, 1.7, size);
  });
}
function selectStem(button, play) {
  stem = button.dataset.stem;
  all("[data-stem]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b === button)),
  );
  audio.src = release + stem + ".mp3";
  describeAudio();
  waveform();
  if (play) audio.play().catch(() => {});
}
all("[data-stem]").forEach((b) =>
  b.addEventListener("click", () => {
    if (b.dataset.stem === stem && !audio.paused) audio.pause();
    else if (b.dataset.stem === stem) audio.play().catch(() => {});
    else selectStem(b, true);
  }),
);
audio.addEventListener("timeupdate", waveform);
const players = [audio, ...all("video")];
players.forEach((player) =>
  player.addEventListener("play", () =>
    players.forEach((p) => {
      if (p !== player) p.pause();
    }),
  ),
);
fetch("sound.json")
  .then((r) => r.json())
  .then((data) => {
    waves = data;
    waveform();
  });
localisation();
selectStem($("[data-stem]"), false);
scrollPosition();
