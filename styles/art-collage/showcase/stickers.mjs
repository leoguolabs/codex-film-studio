// Times are frames in the released V11 film. The two L cutouts lead to
// different words that actually appear in the film's lettering.
const cues = {
  check: [492.88, 'C · CHECK'],
  done: [18.36, 'O · DONE?'],
  learn: [40.40, 'L · LEARN'],
  later: [76.96, 'L · LATER'],
  practiceWord: [141.04, 'A · PRACTICE'],
  again: [565.60, 'G · TRY AGAIN'],
  explain: [577.72, 'EXPLAIN'],
  title: [40.40, 'Film title', '影片标题', '映画の題名', 'फ़िल्म का शीर्षक'],
  start: [0, 'Opening scene', '片头', '冒頭の場面', 'पहला दृश्य'],
  clock: [6, 'Midnight clock', '午夜闹钟', '真夜中の時計', 'आधी रात की घड़ी'],
  garden: [40.40, 'Bird of paradise', '鹤望兰', '極楽鳥花', 'बर्ड ऑफ़ पैराडाइज़'],
  desk: [5, 'Midnight desk', '深夜书桌', '深夜の机', 'आधी रात की मेज़'],
  eyes: [53.32, 'Look closer', '再看一眼', '目を凝らす', 'ग़ौर से देखें'],
  sheet: [32, 'Changed spreadsheet', '改过的表格', '変わった表', 'बदली हुई तालिका'],
  price: [32, 'The price column', '价格列', '価格の列', 'कीमत का कॉलम'],
  roses: [18.36, 'Paper roses', '纸玫瑰', '紙のバラ', 'काग़ज़ के गुलाब'],
  notebook: [441.56, 'An open notebook', '摊开的练习本', '開いたノート', 'खुली कॉपी'],
  pencil: [481, 'One pencil stroke', '铅笔写下一步', '鉛筆で次の一行を', 'पेंसिल का अगला निशान'],
  cover: [342.40, 'The covered answer', '盖住的答案', '隠した答え', 'ढका हुआ जवाब'],
  practice: [441.56, 'Practice on paper', '纸上练习', '紙で練習', 'काग़ज़ पर अभ्यास']
};

// Animate the piece inside its hit area. Additive transforms keep the camera,
// each printed angle and the entrance animations independent of the pointer.
const gestures = {
  curl: [480, 'perspective(280px) rotateY(-22deg) rotate(-4deg) translateY(-5%)',
    'perspective(280px) rotateY(4deg) rotate(1deg)'],
  ring: [620, 'rotate(-9deg)', 'rotate(8deg)', 'rotate(-6deg)', 'rotate(4deg)'],
  rustle: [680, 'skewX(-4deg) rotate(-5deg)', 'skewX(2deg) rotate(3deg)', 'rotate(-1deg)'],
  rock: [480, 'translateY(-3%) rotate(-2deg)', 'rotate(1deg)'],
  glance: [520, 'translateX(6%) rotate(2deg)', 'translateX(-1%)'],
  slide: [500, 'translate(2%,-3%) rotate(-2deg)', 'translateX(-.4%)'],
  point: [440, 'translateY(-17%)', 'translateY(5%)', 'translateY(-3%)'],
  write: [560, 'translate(-5%,-6%) rotate(-5deg)', 'translate(-2%,-3%)', 'rotate(-2deg)'],
  turn: [460, 'perspective(450px) rotateX(8deg) rotate(-2deg)', 'rotate(.7deg)']
};

export function bindStickers(onPick, formatTime) {
  const buttons = [...document.querySelectorAll('.sticker[data-cue]')];
  const hint = document.querySelector('.cue-hint');
  const instruction = document.querySelector('.fold-hint');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let touched;
  let animation;

  function clear() {
    animation?.cancel();
    touched?.classList.remove('is-touched');
    touched = null;
    hint.hidden = true;
    instruction.hidden = false;
  }
  function touch(button) {
    clear();
    touched = button;
    button.classList.add('is-touched');
    hint.textContent = button.dataset.caption;
    hint.hidden = false;
    instruction.hidden = true;
    if (reduced.matches) return;
    const [duration, ...poses] = gestures[button.dataset.motion];
    let paper = button.querySelector('img, i') || button;
    if (button.matches('.sheet-shot')) paper = button.parentElement.querySelector('.worksheet-print img');
    if (button.matches('.watch-ink')) paper = button.closest('.opening-note');
    const frames = ['none', ...poses, 'none'].map(transform => ({transform}));
    animation = paper.animate(frames, {duration, easing:'ease-in-out', composite:'add'});
  }

  for (const button of buttons) {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') touch(button);
    });
    button.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.button === 0) touch(button);
    });
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) touch(button);
    });
    for (const type of ['pointerleave','pointercancel','blur']) {
      button.addEventListener(type, () => { if (touched === button) clear(); });
    }
    button.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (touched !== button || animation?.playState === 'finished') touch(button);
      onPick(cues[button.dataset.cue][0], button);
    });
  }

  return function updateLabels(language) {
    const locale = {en:1,zh:2,ja:3,hi:4}[language];
    const play = {en:'Play scene',zh:'播放镜头',ja:'場面を再生',hi:'दृश्य चलाएँ'}[language];
    for (const button of buttons) {
      const cue = cues[button.dataset.cue];
      const name = cue[locale] || cue[1];
      const caption = name + ' · ' + formatTime(cue[0]);
      button.dataset.caption = caption;
      button.setAttribute('aria-label', play + ' · ' + caption);
    }
    if (touched) hint.textContent = touched.dataset.caption;
  };
}
