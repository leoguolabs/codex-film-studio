const theatreURL = new URL('./theatre.mjs', import.meta.url);
theatreURL.search = new URL(import.meta.url).search;
const { mountTheatre } = await import(theatreURL);

const repaint = mountTheatre(() => document.documentElement.lang.split('-')[0]);
document.addEventListener('exhibit-language', repaint);
const screen = document.getElementById('screening');
const video = screen.querySelector('video');
document.getElementById('scene-cut').addEventListener('click', () => {
  video.currentTime = 340 / 24;
  video.play().catch(() => video.focus({ preventScroll: true }));
  screen.scrollIntoView({ block: 'start' });
});
