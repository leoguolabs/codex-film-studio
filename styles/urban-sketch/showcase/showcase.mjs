import { frameStrip, turnPages } from '../../../catalog/strip.mjs';
const $ = (selector) => document.querySelector(selector);
const book = {
  sheets: [
    'art/lift-00.avif',
    'art/lift-01.avif',
    'art/lift-02.avif',
    'art/lift-03.avif',
    'art/lift-04.avif',
    'art/lift-05.avif',
    'art/lift-06.avif',
    'art/lift-07.avif',
    'art/lift-08.avif',
    'art/lift-09.avif',
    'art/lift-10.avif',
    'art/lift-11.avif',
    'art/lift-12.avif',
    'art/lift-13.avif',
    'art/lift-14.avif',
    'art/lift-15.avif',
    'art/lift-16.avif',
    'art/lift-17.avif',
  ],
  title: [
    ['The blue', '蓝门', '青い扉の', 'नीले दरवाज़े'],
    ['window', '楼上的窗', '上の窓', 'की खिड़की'],
  ],
  place: ['The bakery', '街角面包店', '角のパン屋', 'बेकरी'],
  alt: [
    'The bakery shares a pavement with a blue door and a shuttered upstairs window.',
    '街角面包店旁是一扇蓝门，楼上是一对蓝色百叶窗。',
    'パン屋の隣に青い扉、2階には鎧戸の窓がある。',
    'बेकरी के बगल में नीला दरवाज़ा और ऊपर खिड़की है।',
  ],
  palette: [
    'blue-green · ochre · terracotta',
    '蓝绿 · 赭黄 · 陶土红',
    '青緑 · 黄土 · テラコッタ',
    'नीला-हरा · गेरुआ · टेराकोटा',
  ],
  gesture: [
    'Scroll to lift the basket',
    '滚动，升起藤篮',
    'スクロールで籠を引き上げる',
    'टोकरी उठाने के लिए स्क्रॉल करें',
  ],
  notes: [
    {
      at: 0,
      note: ['Fresh from the oven.', '第一炉面包。', '焼き立ての最初のパン。', 'ओवन से ताज़ा।'],
      caption: [
        'June saves the first loaf for the window over the blue door.',
        '每天第一条出炉的面包，琼都留给蓝门楼上的邻居。',
        'ジューンは最初のひと塊を青い扉の上の窓のために取っておきます。',
        'जून पहली रोटी नीले दरवाज़े के ऊपर वाली खिड़की के लिए रखती है।',
      ],
    },
    {
      at: 0.23,
      note: ['Past the shop window.', '经过面包橱窗。', '店の窓辺を通る。', 'दुकान की खिड़की के पास से।'],
      caption: [
        'The glass fills with colour as June walks past. A basket waits just beyond the awning.',
        '琼走过橱窗，玻璃染上了颜色。遮阳篷的另一头，一只吊篮等着她。',
        'ジューンが通り過ぎるとガラスに色が宿り、日よけの先で籠が待っています。',
        'जून के गुजरते ही शीशे में रंग भर जाते हैं। छज्जे के पास टोकरी इंतज़ार कर रही है।',
      ],
    },
    {
      at: 0.46,
      note: ['Two taps on wicker.', '轻敲两下篮沿。', '籐籠を2回叩く。', 'टोकरी पर दो थपकियाँ।'],
      caption: [
        'She puts the loaf in the basket and taps the rim twice. The man upstairs takes hold of the line.',
        '她把面包放进藤篮，轻敲两下篮沿。楼上的人握住了绳子。',
        'パンを籠に入れて縁を2回叩くと、2階の住人が紐を握ります。',
        'वह रोटी टोकरी में रखकर किनारे पर दो बार थपथपाती है। ऊपर से रस्सी थाम ली जाती है।',
      ],
    },
    {
      at: 0.58,
      note: ['Above the blue door.', '越过蓝门。', '青い扉を越えて。', 'नीले दरवाज़े के ऊपर।'],
      caption: [
        'The basket slips past the fanlight. Follow its thin cord up to the open shutters.',
        '藤篮升过半圆形门窗。沿着那根细绳抬起目光，百叶窗已经打开。',
        '籠は欄間を通り過ぎます。細い紐をたどると、開いた鎧戸が見えます。',
        'टोकरी रोशनदान के पास से ऊपर जाती है। पतली डोर खुली खिड़की तक ले जाती है।',
      ],
    },
    {
      at: 0.78,
      note: ['Still warm.', '面包还是热的。', 'まだ温かい。', 'अब भी गरम।'],
      caption: [
        'Mister Vale brings the crust to his cheek. Below him, June is already on her way back.',
        '韦尔先生把面包贴在脸颊上。窗下，琼已经转身往回走了。',
        'ヴェール氏は温かいパンを頬に当てます。下ではジューンがもう帰り道についています。',
        'मिस्टर वेल गरम रोटी गाल से लगाते हैं। नीचे जून वापस लौट रही है।',
      ],
    },
  ],
};
const draw = frameStrip($('#motion'), book.sheets, 2, 4);
const leaf = $('.leaf');
let chapter = 0;
let last = -1;
function updateText() {
  const languages = ['en', 'zh', 'ja', 'hi'];
  const index = languages.indexOf(document.documentElement.lang.split('-')[0]);
  const pick = (values) => values[index] ?? values[0];
  const note = book.notes[chapter];
  $('#location-note').textContent = pick(book.place);
  $('#palette-note').textContent = pick(book.palette);
  $('#book-title span').textContent = pick(book.title[0]);
  $('#book-title em').textContent = pick(book.title[1]);
  $('.cover').alt = pick(book.alt);
  $('#observation').textContent = pick(note.note);
  $('.lede').textContent = pick(note.caption);
  $('#scroll-label').textContent = pick(book.gesture);
}
document.addEventListener('exhibit-language', updateText);
turnPages(
  $('.journey'),
  $('.pin'),
  book.notes.map((note) => note.at),
  (progress) => {
    leaf.style.setProperty('--progress', progress * 100 + '%');
    leaf.style.setProperty('--zoom', String(1 + Math.min(1, progress / 0.13) * 0.12));
    chapter = book.notes.findLastIndex((note) => note.at <= progress + 0.001);
    if (chapter !== last) {
      last = chapter;
      updateText();
    }
    draw(Math.max(0, (progress - 0.09) / 0.9));
    $('#motion').style.opacity = String(Math.min(1, progress / 0.09));
    return chapter;
  }
);
