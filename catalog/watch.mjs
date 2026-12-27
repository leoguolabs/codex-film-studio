const video = document.querySelector('#film');
const chapterLinks = [...document.querySelectorAll('.screen-chapters a[data-time]')];
const transcript = document.querySelector('#lines');
const cues = [...transcript.querySelectorAll('li[data-time]')];
const search = document.querySelector('#find-line');
const matches = document.querySelector('#matches');

function playAt(seconds) {
  video.currentTime = seconds;
  // Browsers can require a second tap on the native controls.
  video.play().catch(() => video.focus({ preventScroll: true }));
  const url = new URL(location.href);
  url.searchParams.set('t', String(seconds));
  history.replaceState(null, '', url);
  if (video.getBoundingClientRect().top < 0) {
    video.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
}

for (const link of chapterLinks) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    playAt(Number(link.dataset.time));
  });
}

// Without JavaScript the transcript remains a readable list of times and captions.
for (const cue of cues) {
  const jump = document.createElement('button');
  jump.type = 'button';
  jump.append(...cue.childNodes);
  jump.addEventListener('click', () => playAt(Number(cue.dataset.time)));
  cue.append(jump);
}

search.addEventListener('input', () => {
  const term = search.value.trim().toLowerCase();
  let count = 0;
  for (const cue of cues) {
    cue.hidden = !cue.querySelector('span').textContent.toLowerCase().includes(term);
    if (!cue.hidden) count++;
  }
  matches.textContent = term ? count + (count === 1 ? ' line' : ' lines') : '';
  transcript.scrollTop = 0;
});
search.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    const first = cues.find(item => !item.hidden);
    if (first) playAt(Number(first.dataset.time));
  }
});
search.closest('.screen-filter').hidden = false;

let currentLine;
let currentChapter;
function highlight() {
  const seconds = video.currentTime;
  const chapter = chapterLinks.findLast(link => Number(link.dataset.time) <= seconds);
  if (currentChapter !== chapter) {
    currentChapter?.removeAttribute('aria-current');
    chapter?.setAttribute('aria-current', 'true');
    currentChapter = chapter;
  }
  const line = cues.findLast(item => Number(item.dataset.time) <= seconds);
  if (line === currentLine) return;
  currentLine?.removeAttribute('aria-current');
  currentLine = line;
  if (!line) return;
  line.setAttribute('aria-current', 'true');
  if (!search.value && !transcript.matches(':hover, :focus-within') && transcript.scrollHeight > transcript.clientHeight) {
    const position = line.offsetTop - transcript.clientHeight / 3;
    transcript.scrollTop = Math.max(0, position);
  }
}
video.addEventListener('timeupdate', highlight);
video.addEventListener('seeked', highlight);

const start = new URLSearchParams(location.search).get('t');
if (start && /^\d+(?:\.\d+)?$/.test(start) && Number(start) > 0) {
  const setStart = () => {
    if (Number(start) < video.duration) video.currentTime = Number(start);
  };
  if (video.readyState >= 1) {
    setStart();
  } else {
    video.addEventListener('loadedmetadata', setStart, { once: true });
    video.preload = 'metadata';
    video.load();
  }
}
highlight();
