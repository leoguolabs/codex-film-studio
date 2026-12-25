const drawer = document.querySelector('#drawer');
const pull = document.querySelector('#pull');
const handle = document.querySelector('.pull-plate');
const DRAWER_COPY = {
  en: {
    openBtn: 'Close quietly',
    closedBtn: 'Pull to peek',
    openNote: 'Basil found a pillow just his size.',
    closedNote: 'Who sleeps in the drawer?',
  },
  zh: {
    openBtn: '轻轻合上',
    closedBtn: '拉开看看',
    openNote: '巴兹尔找到了正合适的枕头。',
    closedNote: '谁睡在抽屉里？',
  },
  ja: {
    openBtn: 'そっと閉じる',
    closedBtn: '引いてのぞく',
    openNote: 'バジルは自分にぴったりの枕を見つけました。',
    closedNote: '引き出しで眠っているのは？',
  },
  hi: {
    openBtn: 'धीरे से बंद करें',
    closedBtn: 'खोलकर झाँकें',
    openNote: 'बेसिल को अपने आकार का तकिया मिल गया।',
    closedNote: 'दराज में कौन सो रहा है?',
  },
};

let language = document.documentElement.lang.split('-')[0];
document.addEventListener('exhibit-language', (event) => {
  language = event.detail;
  drawLabel();
});
function drawLabel() {
  const open = drawer.classList.contains('open');
  pull.setAttribute('aria-expanded', String(open));
  handle.setAttribute('aria-expanded', String(open));
  drawer.querySelector('.inside').setAttribute('aria-hidden', String(!open));
  drawer.querySelector('.pictures img').setAttribute('aria-hidden', String(open));
  const copy = DRAWER_COPY[language] || DRAWER_COPY.en;
  pull.firstElementChild.textContent = open ? copy.openBtn : copy.closedBtn;
  drawer.querySelector('.drawer-note').textContent = open ? copy.openNote : copy.closedNote;
}

handle.addEventListener('click', () => pull.click());
pull.addEventListener('click', () => {
  drawer.classList.toggle('open');
  drawLabel();
});
drawLabel();
document.querySelector('.watch').addEventListener('click', () => {
  document
    .querySelector('#screening video')
    .play()
    .catch(() => {});
});
