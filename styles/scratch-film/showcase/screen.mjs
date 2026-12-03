const params = new URLSearchParams(location.search);
const zh = params.get("lang") === "zh";
const tr = (en, cn) => zh ? cn : en;
document.documentElement.lang = zh ? "zh-CN" : "en";
if (zh) {
  document.title = "胶片直刻 · 双片放映";
  document.querySelectorAll("[data-zh]").forEach(node => node.textContent = node.dataset.zh);
}
const language = document.querySelector("#language");
language.lang = zh ? "en" : "zh";
language.textContent = tr("中文", "English");
const libraryHome = zh ? "../../../zh/" : "../../../";
document.querySelector(".wordmark").href = libraryHome;
document.querySelector("#library").href = libraryHome + "#library";
function syncLanguageLink() {
  const url = new URL(location.href);
  url.searchParams.set("lang", zh ? "en" : "zh");
  language.href = url.href;
}
syncLanguageLink();
window.addEventListener("hashchange", syncLanguageLink);

const journey = document.querySelector(".journey");
const gate = document.querySelector(".gate");
const stops = [...document.querySelectorAll("[data-stop]")];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const atlas = [
  { plate: document.querySelector(".bat"), url: "bat-movement.webp" },
  { plate: document.querySelector(".samara"), url: "samara-movement.webp" }
];
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t = clamp(value); return t*t*(3-2*t); };
let raf = 0;
function printFrame(item, frame) {
  if (!item.ready || item.frame === frame) return;
  item.plate.style.backgroundSize = "400% 400%";
  item.plate.style.backgroundPosition = (frame % 4 * 100 / 3) + "% " + (Math.floor(frame / 4) * 100 / 3) + "%";
  item.frame = frame;
}
function printStrip() {
  raf = 0;
  const bounds = journey.getBoundingClientRect();
  const travel = bounds.height - gate.offsetHeight;
  const t = motion.matches || travel <= 0 ? 0 : clamp(-bounds.top / travel);
  const feed = .13 * t + .87 * smooth((t - .28) / .44);
  gate.style.setProperty("--advance", feed.toFixed(5));
  gate.style.setProperty("--tilt", (-9 + 3*Math.sin(Math.PI*t)).toFixed(2) + "deg");
  printFrame(atlas[0], Math.round(clamp(t / .53) * 15));
  printFrame(atlas[1], Math.round(clamp((t - .49) / .51) * 15));
  const current = t < .51 ? 0 : 1;
  stops[current].setAttribute("aria-current","step");
  stops[1-current].removeAttribute("aria-current");
}
function schedulePrint() {
  if (!raf) raf = requestAnimationFrame(printStrip);
}
async function loadPlate(item) {
  if (item.loading || item.ready || motion.matches) return;
  item.loading = true;
  try {
    const image = new Image();
    image.src = item.url;
    await image.decode();
    if (motion.matches) return;
    item.plate.style.backgroundImage = 'url("' + item.url + '")';
    item.ready = true;
    schedulePrint();
  } catch {
    // A single printed cover remains visible when a movement sheet is unavailable.
  } finally { item.loading = false; }
}
function motionSetting() {
  for (const item of atlas) {
    if (motion.matches) {
      item.plate.style.removeProperty("background-image");
      item.plate.style.removeProperty("background-size");
      item.plate.style.removeProperty("background-position");
      item.ready = false;
      item.frame = undefined;
    } else { loadPlate(item); }
  }
  schedulePrint();
}
window.addEventListener("scroll", schedulePrint, { passive:true });
window.addEventListener("resize", schedulePrint);
motion.addEventListener("change", motionSetting);
motionSetting();

const study = document.querySelector(".study");
const lens = document.querySelector(".lens");
const slider = document.querySelector("#loupe");
if (zh) study.setAttribute("aria-label",study.dataset.zhLabel);
let sampleX = .4;
let sampleY = .52;
function focusLens() {
  const w = study.clientWidth, h = study.clientHeight;
  const radius = lens.clientWidth / 2, zoom = 2.55;
  lens.style.left = (100*sampleX) + "%";
  lens.style.top = (100*sampleY) + "%";
  lens.style.backgroundSize = (w*zoom) + "px " + (h*zoom) + "px";
  lens.style.backgroundPosition = (radius - sampleX*w*zoom) + "px " + (radius - sampleY*h*zoom) + "px";
}
function inspectAt(event) {
  const bounds = study.getBoundingClientRect();
  sampleX = Math.max(.09, Math.min(.91, (event.clientX-bounds.left)/bounds.width));
  sampleY = Math.max(.12, Math.min(.88, (event.clientY-bounds.top)/bounds.height));
  slider.value = Math.round(sampleX*100);
  focusLens();
}
study.addEventListener("pointermove", event => { if (event.pointerType === "mouse") inspectAt(event); });
study.addEventListener("pointerdown", inspectAt);
slider.addEventListener("input", () => { sampleX=Number(slider.value)/100; focusLens(); });
new ResizeObserver(focusLens).observe(study);
focusLens();

const programme = {
  quiet: {
    synopsis: tr("Blue incisions trace the call and its return as a Daubenton’s bat closes in on a fly.", "水蝙蝠贴着池面逼近飞虫。沿着蓝色刻痕，可以看见声波怎样出去，又怎样折回来。"),
    sound: tr("Listen to the pond", "听池面上的动静"),
    material: tr("A scrape follows the needle. A short splash marks the instant two feet break the water.", "针尖走过时带着细细的摩擦声，两只脚点破水面的瞬间才响起短促的水声。"),
    textures: tr("Pencil, cloth and water droplets", "铅笔划痕、布料与水滴"),
    cues: [[23.7,tr("Call and echo","叫声与回声")],[33.58,tr("Feet touch water","蝙蝠触水")]]
  },
  wing: {
    synopsis: tr("The heavy end falls first. Two views follow the maple wing and the air curling over its edge.", "翅果较重的一端先落下。两个视角分别跟着旋转的翅和绕过前缘的空气。"),
    sound: tr("Listen to the fall", "听翅果落下"),
    material: tr("A fibre parts at the stem. A papery turn gives way to the small, dry sound of grit.", "枝头的纤维绷断，薄翅翻过空气，最后是几颗细土散开的轻响。"),
    textures: tr("Paper fibres, wind and grit", "纸纤维、微风与细土"),
    cues: [[11.8,tr("Stem parts","翅果脱枝")],[37.46,tr("Grit scatters","落地扬土")]]
  }
};
const screening = document.querySelector("#screening");
const buttons = [...document.querySelectorAll("[data-film]")];
function selectedFilm() {
  const requested = location.hash.slice(1);
  return Object.hasOwn(programme, requested) ? requested : (params.get("film") === "wing" ? "wing" : "quiet");
}
function showFilm(id) {
  for (const article of document.querySelectorAll("#films article")) {
    article.hidden = article.id !== id;
    if (article.hidden) article.querySelectorAll("video,audio").forEach(el => el.pause());
  }
  for (const link of buttons) {
    if (link.dataset.film === id) link.setAttribute("aria-current","true");
    else link.removeAttribute("aria-current");
  }
}
buttons.forEach(link => link.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const id = link.dataset.film;
  if (location.hash !== "#" + id) history.pushState(null,"","#" + id);
  showFilm(id);
  syncLanguageLink();
}));
window.addEventListener("hashchange", () => {
  if (Object.hasOwn(programme, location.hash.slice(1))) showFilm(selectedFilm());
});
document.addEventListener("play", event => {
  if (!event.target.matches("video,audio")) return;
  document.querySelectorAll("video,audio").forEach(el => { if (el !== event.target) el.pause(); });
}, true);
function filmArticle(film) {
  const article = document.querySelector("#film").content.firstElementChild.cloneNode(true);
  const get = selector => article.querySelector(selector);
  const copy = programme[film.id];
  article.id = film.id;
  get(".film-title").textContent = zh ? film.title_zh : film.title;
  get(".duration").textContent = tr(film.seconds+" sec · English",film.seconds+" 秒 · 英文旁白");
  const player = get("video");
  player.src = film.stream || film.file;
  player.poster = film.poster;
  player.setAttribute("aria-label",film.title);
  get(".synopsis").textContent = copy.synopsis;
  for (const [time, name] of copy.cues) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "0:" + String(Math.floor(time)).padStart(2,"0") + " · " + name;
    button.onclick = () => {
      player.currentTime = Math.max(0,time - .45);
      player.play().catch(() => player.focus());
    };
    get(".cues").append(button);
  }
  get(".sound-title").textContent = copy.sound;
  get(".material").textContent = copy.material;
  get(".score-name").textContent = film.score_title;
  get(".composer").textContent = tr("Original score · Google Gemini","原创配乐 · Google Gemini");
  get(".score").src = film.music;
  get(".score").setAttribute("aria-label",film.score_title);
  get(".foley-name").textContent = tr("Foley","单听拟音");
  get(".foley-caption").textContent = copy.textures;
  get(".foley").src = film.foley;
  get(".foley").setAttribute("aria-label",film.title+" Foley");
  get("summary").textContent = tr("English transcript","英文旁白原文");
  get(".transcript").textContent = film.lines.join(" ");
  for (const [selector,href,label] of [
    [".master",film.file,tr("1080p master (.mp4)","1080p 母版（MP4）")],
    [".source",film.source,tr("Editable project (.zip)","可编辑工程（ZIP）")],
    [".credits",film.credits,tr("Recording credits","录音素材署名")]
  ]) {
    get(selector).href = href;
    get(selector).textContent = label;
  }
  return article;
}
try {
  const url = new URL("media/films.json",document.baseURI);
  url.search = new URL(import.meta.url).search;
  const response = await fetch(url);
  if (!response.ok) throw Error(response.status);
  const { films } = await response.json();
  const panel = document.querySelector("#films");
  panel.append(...films.map(filmArticle));
  showFilm(selectedFilm());
  document.querySelector("#release-fallback").hidden = true;
  if (Object.hasOwn(programme,location.hash.slice(1))) screening.scrollIntoView();
} catch {
  document.querySelector("#choices").hidden = true;
}
