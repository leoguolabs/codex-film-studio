const film = document.querySelector("#film");
const drawer = document.querySelector("#drawer");
const pull = document.querySelector("#pull");
const handle = document.querySelector(".pull-plate");
const clip = new Audio();
const recordings = [...document.querySelectorAll("audio"), film, clip];
const labels = [...document.querySelectorAll("[data-zh]")].map((node) => [
  node,
  node.innerHTML,
]);
const images = [...document.querySelectorAll("[data-zh-alt]")].map((node) => [
  node,
  node.alt,
]);
const LANGS = ["en", "zh", "ja", "hi"];
const HTML_LANG = { en: "en", zh: "zh-CN", ja: "ja", hi: "hi" };
const TITLES = {
  en: "Ring Quietly · Workbench Clay · Codex Film Studio",
  zh: "请轻轻按铃 · 工作台黏土定格 · Codex Film Studio",
  ja: "そっと鳴らして · 作業台クレイ · Codex Film Studio",
  hi: "धीरे से घंटी बजाएँ · वर्कबेंच क्ले · Codex Film Studio",
};
const DRAWER_COPY = {
  en: { openBtn: "Close quietly", closedBtn: "Pull to peek", openNote: "Basil found a pillow just his size.", closedNote: "Who sleeps in the drawer?" },
  zh: { openBtn: "轻轻合上", closedBtn: "拉开看看", openNote: "巴兹尔找到了正合适的枕头。", closedNote: "谁睡在抽屉里？" },
  ja: { openBtn: "そっと閉じる", closedBtn: "引いてのぞく", openNote: "バジルは自分にぴったりの枕を見つけました。", closedNote: "引き出しで眠っているのは？" },
  hi: { openBtn: "धीरे से बंद करें", closedBtn: "खोलकर झाँकें", openNote: "बेसिल को अपने आकार का तकिया मिल गया।", closedNote: "दराज में कौन सो रहा है?" },
};
const params = new URL(location.href).searchParams;
function initialLang() {
  const q = params.get("lang");
  if (LANGS.includes(q)) return q;
  try {
    const s = localStorage.getItem("film-studio-language");
    if (LANGS.includes(s)) return s;
  } catch {}
  return "en";
}
let language = initialLang();

function drawLabel() {
  const open = drawer.classList.contains("open");
  pull.setAttribute("aria-expanded", String(open));
  handle.setAttribute("aria-expanded", String(open));
  drawer.querySelector(".inside").setAttribute("aria-hidden", String(!open));
  drawer
    .querySelector(".pictures img")
    .setAttribute("aria-hidden", String(open));
  const copy = DRAWER_COPY[language] || DRAWER_COPY.en;
  pull.firstElementChild.textContent = open ? copy.openBtn : copy.closedBtn;
  drawer.querySelector(".drawer-note").textContent = open ? copy.openNote : copy.closedNote;
}

function translate() {
  document.documentElement.lang = HTML_LANG[language] || "en";
  document.title = TITLES[language] || TITLES.en;
  for (const [node, original] of labels) {
    const val = language === "en" ? null : node.dataset[language];
    if (val) node.textContent = val;
    else node.innerHTML = original;
  }
  const altKey = `${language}Alt`;
  for (const [node, original] of images)
    node.alt = language === "en" ? original : (node.dataset[altKey] || original);
  for (const button of document.querySelectorAll("[data-lang]"))
    button.setAttribute(
      "aria-pressed",
      String(language === button.dataset.lang),
    );
  for (const link of document.querySelectorAll(".library, .home")) {
    const url = new URL("../../../", location.href);
    url.searchParams.set("lang", language);
    if (link.classList.contains("library")) url.hash = "library";
    link.href = url;
  }
  try {
    localStorage.setItem("film-studio-language", language);
  } catch {}
  drawLabel();
}
document.querySelector(".languages").addEventListener("click", (event) => {
  const button = event.target.closest("[data-lang]");
  if (!button || !LANGS.includes(button.dataset.lang)) return;
  language = button.dataset.lang;
  const url = new URL(location.href);
  url.searchParams.set("lang", language);
  history.replaceState(null, "", url);
  translate();
});
handle.addEventListener("click", () => pull.click());
pull.addEventListener("click", () => {
  drawer.classList.toggle("open");
  drawLabel();
});
translate();

for (const player of recordings)
  player.addEventListener("play", () => {
    for (const other of recordings) if (other !== player) other.pause();
  });
document.querySelector(".watch").addEventListener("click", () => {
  film.play().catch(() => {});
});
const chapters = [...document.querySelectorAll("[data-time]")];
for (const button of chapters)
  button.addEventListener("click", () => {
    const seek = () => {
      film.currentTime = Number(button.dataset.time);
    };
    if (film.readyState) seek();
    else film.addEventListener("loadedmetadata", seek, { once: true });
    film.play().catch(() => {});
  });
film.addEventListener("timeupdate", () => {
  const active = chapters
    .filter((button) => Number(button.dataset.time) <= film.currentTime)
    .at(-1);
  for (const button of chapters)
    button.setAttribute("aria-current", String(button === active));
});
const samples = [...document.querySelectorAll("[data-clip]")];
function markSample(name) {
  for (const button of samples)
    button.setAttribute("aria-pressed", String(button.dataset.clip === name));
}
clip.addEventListener("play", () => markSample(clip.dataset.name));
for (const event of ["pause", "ended", "error"])
  clip.addEventListener(event, () => markSample(null));
for (const button of samples)
  button.addEventListener("click", () => {
    const name = button.dataset.clip;
    if (clip.dataset.name === name && !clip.paused) {
      clip.pause();
      return;
    }
    clip.dataset.name = name;
    clip.src = "media/" + name + ".m4a";
    clip.play().catch(() => markSample(null));
  });
