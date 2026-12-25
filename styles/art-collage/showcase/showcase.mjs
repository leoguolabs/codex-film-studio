import { showScreen } from './folio.mjs';
import { bindStickers } from './stickers.mjs';

const video = document.querySelector('#screening video');

function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function seek(seconds, sticker) {
  const leaf = sticker.closest('.leaf');
  if (leaf && location.hash !== '#' + leaf.id) history.replaceState(null, '', '#' + leaf.id);
  if (location.hash !== '#screening') history.pushState(null, '', '#screening');
  showScreen();
  video.focus({preventScroll: true});
  if (video.error) video.load();
  // Setting the start position before metadata arrives also works on the
  // first tap, when mobile browsers require play() in this same gesture.
  video.currentTime = seconds;
  video.play().catch(() => video.focus({preventScroll: true}));
}

const describe = bindStickers(seek, clock);
describe(document.documentElement.lang.split('-')[0]);
document.addEventListener('exhibit-language', event => describe(event.detail));
addEventListener('popstate', () => {
  if (location.hash !== '#screening') video.pause();
});
