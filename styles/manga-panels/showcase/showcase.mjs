const release = "https://github.com/leoguolabs/codex-film-studio/releases/download/manga-panels-sound-v1/";
const audio = document.querySelector("audio");
const film = document.querySelector("#film");
const stem = document.querySelector("#stem");
const trackName = document.querySelector("#track-name");
const langButtons = [...document.querySelectorAll("[data-lang]")];
const translations = [...document.querySelectorAll("[data-zh]")];
const langs = ["en", "zh", "ja", "hi"];
const htmlLang = { en: "en", zh: "zh-CN", ja: "ja", hi: "hi" };
let currentLang = "en";
const tracks = {
  reel: {
    score: "The Final Frame",
    effects: { en: "Projection booth", zh: "放映室的声音", ja: "映写室の音", hi: "प्रोजेक्शन बूथ की ध्वनि" },
  },
  window: {
    score: "The Ticket Clerk’s Waltz",
    effects: { en: "The ticket window", zh: "售票窗的声音", ja: "切符売り場の音", hi: "टिकट खिड़की की ध्वनि" },
  },
};
const pageTitles = {
  en: "Between the Panels · Moving Manga Panels",
  zh: "格间一瞬 · 黑白漫画分格",
  ja: "コマのあいだ · 動く漫画コマ",
  hi: "पैनलों के बीच · चलते मंगा पैनल",
};
function nameTrack() {
  const current = tracks[film.value];
  trackName.textContent = stem.value === "score" ? current.score : (current.effects[currentLang] || current.effects.en);
  trackName.lang = stem.value === "score" ? "en" : htmlLang[currentLang];
  audio.setAttribute("aria-label", trackName.textContent);
}
function selectStem() {
  audio.pause();
  audio.src = release + film.value + "-" + stem.value + ".m4a";
  nameTrack();
}
film.addEventListener("change", selectStem);
stem.addEventListener("change", selectStem);
selectStem();
const players = [...document.querySelectorAll("video,audio")];
for (const player of players) {
  player.addEventListener("play", () =>
    players.filter((other) => other !== player).forEach((other) => other.pause()),
  );
}
for (const button of document.querySelectorAll("[data-jump]")) {
  button.addEventListener("click", () => {
    const video = button.closest("article").querySelector("video");
    const jump = () => {
      video.currentTime = Number(button.dataset.jump);
    };
    if (video.readyState) jump();
    else video.addEventListener("loadedmetadata", jump, { once: true });
    video.play().catch(() => {
      video.controls = true;
    });
  });
}
translations.forEach((el) => {
  el.dataset.en = el.textContent;
});
const narratedImages = [...document.querySelectorAll("[data-alt-zh]")];
narratedImages.forEach((el) => {
  el.dataset.altEn = el.alt;
});
function language(next, updateUrl = false) {
  currentLang = langs.includes(next) ? next : "en";
  const cap = currentLang[0].toUpperCase() + currentLang.slice(1);
  translations.forEach((el) => {
    el.textContent = el.dataset[currentLang] ?? el.dataset.en;
  });
  document.documentElement.lang = htmlLang[currentLang];
  narratedImages.forEach((el) => {
    el.alt = el.dataset["alt" + cap] ?? el.dataset.altEn;
  });
  const joiner = currentLang === "zh" || currentLang === "ja" ? "" : " ";
  for (const heading of document.querySelectorAll(".leaf-copy h1,.leaf-copy h2")) {
    heading.setAttribute("aria-label", [...heading.children].map((el) => el.textContent).join(joiner));
  }
  document.title = pageTitles[currentLang];
  langButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === currentLang)));
  document.querySelectorAll(".library").forEach((el) => {
    el.href = "../../../?lang=" + currentLang + "#library";
  });
  try { localStorage.setItem("film-studio-language", currentLang); } catch {}
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set("lang", currentLang);
    history.replaceState(null, "", url);
  }
  nameTrack();
}
const initialLang = (() => {
  const q = new URL(location.href).searchParams.get("lang");
  if (langs.includes(q)) return q;
  if (location.pathname.includes("/zh/")) return "zh";
  try { const s = localStorage.getItem("film-studio-language"); if (langs.includes(s)) return s; } catch {}
  return "en";
})();
language(initialLang, false);
langButtons.forEach((button) => {
  button.addEventListener("click", () => language(button.dataset.lang, true));
});

const folio = document.querySelector(".folio");
const sheet = folio.querySelector(".sticky");
const pages = [...folio.querySelectorAll("[data-leaf]")];
const copies = [...folio.querySelectorAll(".leaf-copy")];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const stops = [0, 0.52, 1];
let active = -1;
let chosen = 0;
let pending = false;
let painted = -1;
function interval(value, start, end) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}
function draw() {
  pending = false;
  const bounds = folio.getBoundingClientRect();
  const travel = Math.max(1, bounds.height - sheet.offsetHeight);
  const p = reduced.matches ? stops[chosen] : Math.max(0, Math.min(1, -bounds.top / travel));
  if (p === painted) return;
  painted = p;
  const unspool = interval(p, 0, 0.42);
  const turn = interval(p, 0.1, 0.45);
  const punch = interval(p, 0.54, 0.79);
  const contact = interval(p, 0.68, 0.9);
  const releaseHand = interval(p, 0.925, 1);
  const hit = interval(p, 0.89, 0.93);
  const css = folio.style;
  css.setProperty("--turn", 100 * p + "%");
  css.setProperty("--window", 101 - 112 * turn + "%");
  css.setProperty("--punch", 101 - 112 * punch + "%");
  css.setProperty("--loose", -10 * unspool + "%");
  css.setProperty("--projection-pan", 4 - 8 * unspool + "%");
  css.setProperty("--clerk", 10 * (1 - turn) - 8 * punch + "%");
  css.setProperty("--station-pan", 3 * (1 - turn) + "%");
  css.setProperty("--left", -34 * (1 - contact) - 10 * releaseHand + "%");
  css.setProperty("--right", 34 * (1 - contact) + 3 * releaseHand + "%");
  css.setProperty("--sound", hit);
  css.setProperty("--bite", 1.25 * hit + "%");
  css.setProperty("--pulse", 0.84 + 0.16 * hit + 0.08 * Math.sin(Math.PI * hit));
  const leaf = p < 0.3 ? 0 : p < 0.68 ? 1 : 2;
  if (leaf !== active) {
    active = leaf;
    copies.forEach((copy, i) => {
      copy.hidden = i !== leaf;
    });
    pages.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === leaf));
    });
  }
}
function schedule() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(draw);
  }
}
pages.forEach((button, i) =>
  button.addEventListener("click", () => {
    chosen = i;
    if (reduced.matches) {
      draw();
      return;
    }
    const bounds = folio.getBoundingClientRect();
    window.scrollTo({
      top: scrollY + bounds.top + (bounds.height - sheet.offsetHeight) * stops[i],
      behavior: "smooth",
    });
  }),
);
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", schedule);
reduced.addEventListener("change", schedule);
draw();
