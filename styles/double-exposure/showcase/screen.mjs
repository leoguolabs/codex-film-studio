const manifest = await fetch(new URL("programme.json", import.meta.url)).then(response => response.json());
const select = id => document.getElementById(id);
const movie = select("movie"), score = select("score"), effects = select("effects");
const originalText = new Map(Array.from(document.querySelectorAll("[data-zh]"), node => [node, node.textContent]));
const translatedImages = new Map(Array.from(document.querySelectorAll('[data-alt-zh]'), image => [image,image.alt]));
const LANGS = ["en", "zh", "ja", "hi"];
const HTML_LANG = { en: "en", zh: "zh-CN", ja: "ja", hi: "hi" };
const TITLES = {
  en: "Silver Window · A harbour in flight",
  zh: "银盐之窗 · 海港在翼间",
  ja: "銀塩の窓 · 翼の中の港",
  hi: "सिल्वर विंडो · उड़ान में बंदरगाह",
};
const SCORE_PREFIX = { en: "Gemini score · ", zh: "Gemini 配乐 · ", ja: "Gemini スコア · ", hi: "Gemini संगीत · " };
const PLAY_PREFIX = { en: "Play ", zh: "播放 ", ja: "再生 ", hi: "चलाएँ " };
const params = new URLSearchParams(location.search);
function resolveLang() {
  const p = params.get("lang");
  if (LANGS.includes(p)) return p;
  try { const s = localStorage.getItem("codex-film-studio.lang"); if (LANGS.includes(s)) return s; } catch {}
  return "en";
}
let lang = resolveLang();
let film = manifest.films.find(item => item.id===params.get("film")) || manifest.films[0];

function pick(obj, fallback = "") {
  if (!obj) return fallback;
  return obj[lang] || obj.en || fallback;
}
function showCopy() {
  document.documentElement.lang = HTML_LANG[lang] || "en";
  document.title = TITLES[lang] || TITLES.en;
  for (const [node, en] of originalText) {
    const val = lang === "en" ? en : node.dataset[lang] || en;
    node.textContent = val;
  }
  for (const [image, en] of translatedImages) {
    const key = "alt" + lang[0].toUpperCase() + lang.slice(1);
    image.alt = lang === "en" ? en : image.dataset[key] || en;
  }
  for (const node of document.querySelectorAll('[data-label-en]')) {
    const key = "label" + lang[0].toUpperCase() + lang.slice(1);
    node.setAttribute('aria-label', node.dataset[key] || node.dataset.labelEn);
  }
  for (const btn of document.querySelectorAll('.lang-switch [data-lang]')) {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
  }
  const libraryHome = "../../../?lang=" + lang;
  select("library").href = libraryHome + "#library";
  for (const home of document.querySelectorAll(".home")) home.href = libraryHome;
  select("selected").textContent = film.title;
  select("story").textContent = pick(film.story);
  select("sound").textContent = pick(film.sound);
  select("score-name").textContent = (SCORE_PREFIX[lang] || SCORE_PREFIX.en) + film.score;
  select("start").setAttribute("aria-label", (PLAY_PREFIX[lang] || PLAY_PREFIX.en) + film.title);
  const credits = select("sources"); credits.replaceChildren();
  for (const note of film.credits) {
    const p = document.createElement("p"); p.textContent = pick(note.text) + " ";
    for (const entry of note.links) { const a = document.createElement("a"); a.href = entry.url; a.textContent = entry.name; p.append(a); }
    credits.append(p);
  }
}
function loadFilm(next) {
  [movie,score,effects].forEach(node=>node.pause());
  film=next;
  const stream=name=>manifest.release+name;
  movie.replaceChildren();
  movie.src=stream(film.stream);movie.poster=film.poster;
  const cc=document.createElement("track");cc.kind="captions";cc.srclang="en";cc.label="English";cc.src=film.id+".vtt";movie.append(cc);movie.load();
  score.src=stream(film.id+"-score.m4a");effects.src=stream(film.id+"-effects.m4a");
  select("download").href=stream(film.file);select("start").hidden=false;
  for(const button of document.querySelectorAll("[data-film]")) button.setAttribute("aria-pressed",String(button.dataset.film===film.id));
  const transcript = select("transcript");
  transcript.replaceChildren();
  fetch(film.id+".vtt").then(response=>response.text()).then(text=>{
    if (film!==next) return;
    for (const line of text.split(/\r?\n/).filter(line=>line.trim() && line!=="WEBVTT" && !/^\d+$|-->/.test(line))) {
      const p=document.createElement("p");p.textContent=line;transcript.append(p);
    }
  }).catch(()=>{});
  showCopy();
}
function saveLocation(){const url=new URL(location.href);url.searchParams.set("lang",lang);url.searchParams.set("film",film.id);history.replaceState(null,"",url)}
for(const button of document.querySelectorAll("[data-film]"))button.addEventListener("click",()=>{loadFilm(manifest.films.find(f=>f.id===button.dataset.film));saveLocation()});
for(const element of [movie,score,effects])element.addEventListener("play",()=>{for(const other of [movie,score,effects])if(other!==element)other.pause();if(element===movie)select("start").hidden=true});
for (const btn of document.querySelectorAll('.lang-switch [data-lang]')) {
  btn.addEventListener("click", () => {
    lang = btn.dataset.lang;
    try { localStorage.setItem("codex-film-studio.lang", lang); } catch {}
    showCopy();
    saveLocation();
  });
}
select("start").addEventListener("click",()=>{movie.play().catch(()=>{select("start").hidden=false})});
movie.addEventListener("ended",()=>{select("start").hidden=false});
loadFilm(film);

if (params.has('film') && !location.hash && manifest.films.some(item=>item.id===params.get('film'))) {
  select('screening').scrollIntoView({behavior:'instant'});
}
