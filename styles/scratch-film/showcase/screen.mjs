const zh = new URLSearchParams(location.search).get("lang") === "zh";
const tr = (en, cn) => zh ? cn : en;
document.documentElement.lang = zh ? "zh-CN" : "en";
const language = document.querySelector("#language");
language.textContent = tr("中文", "English");
language.lang = tr("zh", "en");
language.href = tr("?lang=zh", "?lang=en");
if (zh) {
  document.querySelector("h1").textContent = "胶片直刻";
  document.querySelector("#intro").textContent = "两部在暗色胶片上刻出的短片。一只蝙蝠听见了池面上的飞虫，一枚枫树翅果旋转着离开枝头。";
}
const programme = {
  quiet: {
    synopsis: tr("Blue incisions trace the call and its return as a Daubenton’s bat closes in on a fly.", "蓝色刻痕画出了叫声和回声的路径，也画出水蝙蝠找到飞虫的那一刻。"),
    material: tr("Pencil strokes, cloth and water droplets", "铅笔划痕、布料振动与水滴"),
    cues: [[23.7, tr("Call and echo", "叫声与回声")], [33.58, tr("Feet touch water", "蝙蝠触水")]]
  },
  wing: {
    synopsis: tr("The heavy end falls first. Two views follow the wing and the air curling over its edge.", "翅果较重的一端先落下。两个视角分别跟着旋转的翅和绕过前缘的空气。"),
    material: tr("Paper fibres, soft wind and grit", "纸纤维、微风与细土"),
    cues: [[11.8, tr("Stem parts", "翅果脱枝")], [37.46, tr("Grit scatters", "落地扬土")]]
  }
};
const screening = document.querySelector("#screening");
const template = document.querySelector("#film");
try {
  const response = await fetch("media/films.json");
  if (!response.ok) throw Error(response.status);
  const { films } = await response.json();
  for (const film of films) {
    const article = template.content.firstElementChild.cloneNode(true);
    article.id = film.id;
    const select = selector => article.querySelector(selector);
    const copy = programme[film.id];
    select("h2").textContent = film.title;
    select(".duration").textContent = tr(film.seconds + " sec", film.seconds + " 秒");
    const player = select("video");
    player.src = film.stream || film.file;
    player.poster = film.poster;
    player.setAttribute("aria-label", film.title);
    select(".synopsis").textContent = copy.synopsis;
    for (const [time, name] of copy.cues) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "0:" + String(Math.floor(time)).padStart(2,"0") + " · " + name;
      button.onclick = () => {player.currentTime = Math.max(0, time - .45); player.play().catch(() => {});};
      select(".cues").append(button);
    }
    select(".score-name").textContent = film.score_title;
    select(".composer").textContent = tr("Original score · Google Gemini", "原创配乐 · Google Gemini");
    select(".score").src = film.music;
    select(".score").setAttribute("aria-label", film.score_title);
    select(".foley-name").textContent = tr("Foley", "单听拟音");
    select(".material").textContent = copy.material;
    select(".foley").src = film.foley;
    select(".foley").setAttribute("aria-label", film.title + " Foley");
    select("summary").textContent = tr("English transcript", "英文旁白原文");
    select(".transcript").textContent = film.lines.join(" ");
    select(".master").href = film.file;
    select(".master").textContent = tr("1080p master (.mp4)", "1080p 母版（MP4）");
    select(".source").href = film.source;
    select(".source").textContent = tr("Editable project (.zip)", "可编辑工程（ZIP）");
    select(".credits").href = film.credits;
    select(".credits").textContent = tr("Recording credits", "录音素材署名");
    screening.append(article);
  }
} catch {
  const link = document.createElement("a");
  link.href = "https://github.com/leoguolabs/codex-film-studio/releases/tag/emulsion-needle-sound-v1";
  link.textContent = tr("Open the films on GitHub Releases", "在 GitHub Releases 打开影片");
  screening.append(link);
}
document.addEventListener("play", event => {
  for (const media of document.querySelectorAll("video,audio")) {
    if (media !== event.target) media.pause();
  }
}, true);
