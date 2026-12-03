const manifest = await fetch(new URL("programme.json", import.meta.url)).then(response => response.json());
const select = id => document.getElementById(id);
const movie = select("movie"), score = select("score"), effects = select("effects");
const originalText = new Map(Array.from(document.querySelectorAll("[data-zh]"), node => [node, node.textContent]));
const translatedImages = new Map(Array.from(document.querySelectorAll('[data-alt-zh]'), image => [image,image.alt]));
const params = new URLSearchParams(location.search);
let lang = params.get("lang")==="zh" ? "zh" : "en";
let film = manifest.films.find(item => item.id===params.get("film")) || manifest.films[0];

function local(en, zh) { return lang==="zh" ? zh : en; }
function showCopy() {
  document.documentElement.lang = lang==="zh" ? "zh-CN" : "en";
  for (const [node,en] of originalText) node.textContent=local(en,node.dataset.zh);
  for (const [image, en] of translatedImages) image.alt=local(en,image.dataset.altZh);
  for (const node of document.querySelectorAll('[data-label-en]')) node.setAttribute('aria-label',local(node.dataset.labelEn,node.dataset.labelZh));
  select("language").setAttribute("aria-label",local("Switch to Chinese","切换至英文"));
  select("language").textContent=local("中文","EN");
  const libraryHome=local("../../../","../../../zh/");
  select("library").href=libraryHome+"#library";
  for (const home of document.querySelectorAll(".home")) home.href=libraryHome;
  select("selected").textContent=film.title;
  select("story").textContent=film.story[lang];
  select("sound").textContent=film.sound[lang];
  select("score-name").textContent=local("Gemini score · ","Gemini 配乐 · ")+film.score;
  select("start").setAttribute("aria-label",local("Play ","播放 ")+film.title);
  const credits=select("sources");credits.replaceChildren();
  for(const note of film.credits) {
    const p=document.createElement("p");p.textContent=note.text[lang]+" ";
    for(const entry of note.links){const a=document.createElement("a");a.href=entry.url;a.textContent=entry.name;p.append(a)}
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
select("language").addEventListener("click",()=>{lang=local("zh","en");showCopy();saveLocation()});
select("start").addEventListener("click",()=>{movie.play().catch(()=>{select("start").hidden=false})});
movie.addEventListener("ended",()=>{select("start").hidden=false});
loadFilm(film);

if (params.has('film') && !location.hash && manifest.films.some(item=>item.id===params.get('film'))) {
  select('screening').scrollIntoView({behavior:'instant'});
}
