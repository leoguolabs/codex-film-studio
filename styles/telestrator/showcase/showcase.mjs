document.addEventListener('exhibit-language', (event) => {
  document.documentElement.dataset.lang = event.detail;
});
document.querySelector('.go').addEventListener('click', (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  document
    .querySelector('#screening video')
    .play()
    .catch(() => {});
});
