import { poses } from '../../../catalog/exhibit.mjs';
const controls = document.querySelectorAll('[data-pose]');
const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v) => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};

const state = { time: 0, language: 'en' };
const headlines = [
  [
    'Small lines. Big personality.',
    '小小折线，有了表情。',
    '小さな線、大きな個性。',
    'छोटी रेखाएँ। बड़ा व्यक्तित्व।',
  ],
  [
    'Give the moment a little room.',
    '给重要时刻，留一点空间。',
    '大切な瞬間に、少し余白を。',
    'महत्वपूर्ण क्षण को थोड़ी जगह दें।',
  ],
  [
    'A little closer. A little character.',
    '拉近一点，看见表情。',
    'もう少し寄って、表情を見る。',
    'थोड़ा और क़रीब। थोड़ा और किरदार।',
  ],
  [
    'And back to the bigger picture.',
    '再回到，完整的图景。',
    'そして、全体像へ戻る。',
    'और फिर बड़ी तस्वीर पर वापस।',
  ],
];
// Normalized, fictional curves illustrate visual behavior, not a production dataset.
const series = [
  { color: '#a84b25', values: [0.17, 0.24, 0.29, 0.39, 0.42, 0.51, 0.5, 0.59, 0.65, 0.71, 0.76] },
  { color: '#6738b5', values: [0.06, 0.09, 0.12, 0.18, 0.21, 0.27, 0.37, 0.5, 0.65, 0.78, 0.95] },
  { color: '#278269', values: [0.08, 0.12, 0.16, 0.19, 0.25, 0.29, 0.33, 0.39, 0.43, 0.52, 0.6] },
];
const point = (i, value) => [114 + i * 78, 435 - value * 260];
const token = (x, y, color, blink, glasses) =>
  `<g transform="translate(${x} ${y})"><circle r="16" fill="${color}" stroke="#263139" stroke-width="1.4"/><g transform="scale(1 ${blink})"><ellipse cx="-6" cy="-1" rx="5.6" ry="6.4" fill="white" stroke="#263139" stroke-width="1"/><ellipse cx="6" cy="-1" rx="5.6" ry="6.4" fill="white" stroke="#263139" stroke-width="1"/><circle cx="-4.7" cy="-1" r="2.6" fill="#263139"/><circle cx="7.3" cy="-1" r="2.6" fill="#263139"/></g>${glasses ? '<path d="M-13 -5h26v7q-6 7-11 0h-4q-5 7-11 0Z" fill="#20262b"/><path d="M-11 -3h7" stroke="white" opacity=".6"/>' : ''}</g>`;
function render() {
  const time = state.time,
    progress = ease((time - 0.3) / 8.7),
    index = progress * 10,
    end = Math.floor(index),
    fraction = index - end;
  const currentX = 114 + 780 * progress;
  const paths = [],
    dots = [],
    tokens = [],
    ends = [];
  series.forEach((s, number) => {
    const pts = s.values.slice(0, end + 1).map((v, i) => point(i, v));
    let y = s.values[end];
    if (end < 10) y += fraction * (s.values[end + 1] - y);
    const last = [currentX, 435 - y * 260];
    if (end < 10) pts.push(last);
    paths.push(
      `<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ')}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
    );
    s.values.slice(0, end + 1).forEach((v, i) => {
      const p = point(i, v);
      dots.push(`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${s.color}"/>`);
    });
    ends.push({ x: last[0], y: last[1], color: s.color, number });
  });
  // Keep crowded characters readable without moving their data anchors.
  const ordered = ends.toSorted((a, b) => a.y - b.y);
  ordered.forEach((e, i) => {
    e.labelY = Math.max(e.y, i ? ordered[i - 1].labelY + 36 : 170);
  });
  for (let i = ordered.length - 1; i >= 0; i--)
    ordered[i].labelY = Math.min(
      ordered[i].labelY,
      i === ordered.length - 1 ? 445 : ordered[i + 1].labelY - 36
    );
  ordered.forEach((e) => {
    if (Math.abs(e.labelY - e.y) > 2)
      tokens.push(
        `<path d="M${e.x} ${e.y}L${e.x + 10} ${e.labelY}" stroke="${e.color}" stroke-width="1" fill="none"/><circle cx="${e.x}" cy="${e.y}" r="3" fill="white" stroke="${e.color}"/>`
      );
    const blink = (time + e.number * 0.14) % 3.7 < 0.13 ? 0.15 : 1;
    tokens.push(token(e.x + 13, e.labelY, e.color, blink, time > 9.4 && time < 11.7 && e.number === 1));
  });
  $('#curves').innerHTML = paths.join('');
  $('#dots').innerHTML = dots.join('');
  $('#tokens').innerHTML = tokens.join('');
  $('#cursor').setAttribute('x1', currentX);
  $('#cursor').setAttribute('x2', currentX);
  const zoom = 1 + 0.68 * ease((time - 8) / 1.1) * (1 - ease((time - 11.3) / 1.3));
  $('#camera').setAttribute(
    'transform',
    `translate(${(1 - zoom) * 805} ${(1 - zoom) * 244}) scale(${zoom})`
  );
  const cardIn = ease((time - 4.65) / 0.45),
    cardOut = 1 - ease((time - 7.65) / 0.35),
    card = cardIn * cardOut;
  $('#event-card').setAttribute('opacity', card);
  $('#event-card').setAttribute('transform', `translate(0 ${(1 - cardIn) * 22})`);
  const pop = ease((time - 4.3) / 0.12) * (1 - ease((time - 4.55) / 0.13));
  $('#burst').setAttribute('opacity', pop);
  $('#burst').setAttribute('transform', `translate(620 256) rotate(-8) scale(${0.65 + 0.35 * pop})`);
  const phase = time < 4.3 ? 0 : time < 8 ? 1 : time < 12.6 ? 2 : 3;

  $('#headline').textContent = headlines[phase][['en', 'zh', 'ja', 'hi'].indexOf(state.language)];
  $('#wash').setAttribute('opacity', 0.15 * ease((time - 12.7) / 1.1));
}
poses(
  controls,
  [3.8, 6.1, 9.73, 13.3],
  (time, index, language) => {
    state.time = time;
    state.language = language;
    render();
  },
  1
);
