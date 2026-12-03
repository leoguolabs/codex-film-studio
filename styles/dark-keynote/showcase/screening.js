const url = new URL(location.href);
const chinese = url.searchParams.get("lang") === "zh";
document.documentElement.lang = chinese ? "zh-CN" : "en";
const language = document.querySelector("#language");
url.searchParams.set("lang", chinese ? "en" : "zh");
language.href = url.href;
language.textContent = chinese ? "English" : "中文";
language.setAttribute("aria-label", chinese ? "Switch to English" : "切换中文");
document.addEventListener("play", event => {
  if (!(event.target instanceof HTMLMediaElement)) return;
  for (const player of document.querySelectorAll("video, audio")) {
    if (player !== event.target && !player.paused) player.pause();
  }
}, true);
