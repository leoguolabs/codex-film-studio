import { poses } from '../../../catalog/exhibit.mjs';
const controls = document.querySelectorAll('[data-pose]');
import {
  C,
  ease,
  clamp,
  mix,
  line,
  poly,
  arch,
  fan,
  fanPair,
  person,
  bulb,
  lightBeam,
  ellipse,
  glow,
} from '../starter/lib/material.mjs';
const $ = (selector) => document.querySelector(selector);
const canvas = $('#deco-canvas'),
  g = canvas.getContext('2d');
const W = 1440,
  H = 840;

function hall(time) {
  const wash = g.createLinearGradient(0, 0, 0, H);
  wash.addColorStop(0, '#091112');
  wash.addColorStop(0.65, '#172520');
  wash.addColorStop(1, '#060605');
  g.fillStyle = wash;
  g.fillRect(0, 0, W, H);
  // Moving light is independent of architectural geometry.
  lightBeam(g, [205, -80], [760 + Math.sin(time * 0.33) * 140, 780], 28, 430, { strength: 0.16 });
  lightBeam(g, [1235, -80], [780 - Math.sin(time * 0.3) * 180, 780], 28, 380, {
    color: '179,211,196',
    strength: 0.13,
  });
  const push = 1 + 0.025 * ease(time / 12);
  g.save();
  g.translate(720, 400);
  g.scale(push, push);
  g.translate(-720, -400);
  poly(
    g,
    [
      [0, 650],
      [1440, 650],
      [1440, 840],
      [0, 840],
    ],
    '#0e1410',
    '#2c3021',
    false
  );
  for (let i = -8; i <= 8; i++)
    line(
      g,
      [
        [720 + i * 42, 650],
        [720 + i * 210, 840],
      ],
      0.8,
      0,
      false,
      0.4
    );
  for (let i = 0; i < 6; i++) {
    const y = 650 + Math.pow(i / 5, 1.7) * 190;
    line(
      g,
      [
        [0, y],
        [1440, y],
      ],
      0.7,
      0,
      false,
      0.4
    );
  }
  for (const s of [-1, 1]) {
    const x = 720 + s * 475;
    poly(
      g,
      [
        [x - 74, 0],
        [x + 74, 0],
        [x + 74, 655],
        [x - 74, 655],
      ],
      '#171a12',
      '#35331e'
    );
    for (let k = 0; k < 5; k++)
      line(
        g,
        [
          [x - 58 + k * 29, 0],
          [x - 58 + k * 29, 650],
        ],
        1,
        time,
        false,
        0.6
      );
    fan(g, x, 410, 104, 1, 0, C.gold, { folded: true });
    bulb(g, x, 413, 0.85, 5);
    glow(g, x, 400, 150, '238,197,108', 0.17);
    line(
      g,
      [
        [x - 75, 590],
        [x, 540],
        [x + 75, 590],
      ],
      1.4
    );
    line(
      g,
      [
        [x - 75, 610],
        [x, 560],
        [x + 75, 610],
      ],
      1.4
    );
  }
  glow(g, 720, 405, 330, '236,196,114', 0.16);
  arch(g, 720, 650, 510, 510, 6);
  // The doors turn on their outer hinges; the revealed opening gains width.
  const open = ease((time - 0.3) / 3.4),
    width = 233 * Math.cos(open * Math.PI * 0.46),
    inset = 60 * Math.sin(open * Math.PI * 0.46);
  for (const s of [-1, 1]) {
    const hinge = 720 + s * 235,
      inner = hinge - s * width;
    poly(
      g,
      [
        [hinge, 245],
        [inner, 245 + inset],
        [inner, 650 - inset],
        [hinge, 650],
      ],
      '#181a12',
      '#796132'
    );
    for (let k = 1; k <= 4; k++) {
      const x = mix(hinge, inner, k / 5),
        y = (inset * k) / 5;
      line(
        g,
        [
          [x, 267 + y],
          [x, 628 - y],
        ],
        1.3,
        time
      );
    }
    const handle = mix(hinge, inner, 0.86);
    ellipse(g, handle, 465, 2.5, 19, C.gold);
  }
  for (let i = 0; i < 23; i++) {
    const angle = Math.PI + (i * Math.PI) / 22,
      x = 720 + Math.cos(angle) * 325,
      y = 310 + Math.sin(angle) * 206;
    const ignition = 8 + i * 0.09,
      brightness = time < 8 ? 0.36 : mix(0.25, 0.9, ease((time - ignition) / 0.18));
    bulb(g, x, y, brightness, 3.1);
  }
  // A short walk settles before a deliberately timed greeting.
  if (time >= 3.5) {
    const walk = clamp((time - 3.5) / 2.8),
      x = mix(590, 750, ease(walk));
    const action = ease((time - 6.5) / 0.45) * (1 - ease((time - 7.55) / 0.45));
    ellipse(g, x, 703, 57, 9, '#060705', false);
    person(g, x, 700, 342, Math.floor(time * 12) / 12, {
      greenUniform: false,
      pose: walk < 1 ? 'walk' : 'consider',
      turn: walk < 1 ? 1 : 0,
      action,
      emotion: 'calm',
      expression: 1,
    });
  }
  g.restore();
}
function overhead(time) {
  const q = clamp((time - 12) / 4),
    rotation = 0.1 * (1 - ease(q)),
    r = 242;
  const bg = g.createRadialGradient(720, 420, 60, 720, 420, 600);
  bg.addColorStop(0, '#273b2c');
  bg.addColorStop(1, '#07100f');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.ellipse(720, 420, 110 + i * 70, 110 + i * 70, 0, 0, Math.PI * 2);
    g.strokeStyle = i % 2 ? '#9d7d3b' : '#4c4728';
    g.lineWidth = i % 2 ? 1.2 : 0.7;
    g.stroke();
  }
  const fans = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + rotation,
      x = 720 + Math.sin(a) * r,
      y = 420 - Math.cos(a) * r;
    const opening =
      mix(0.62, 1, ease(q * 2)) * (1 - 0.08 * (0.5 + 0.5 * Math.sin((time - 12) * Math.PI * 2 + i * 0.12)));
    fans.push({ x, y, a, opening });
  }
  for (const layer of ['surfaces', 'details'])
    for (const f of fans) {
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.a);
      fanPair(g, 92, f.opening, { fixture: true, layer });
      g.restore();
    }
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    bulb(g, 720 + Math.sin(a) * 379, 420 - Math.cos(a) * 379, 0.6, 2.2);
  }
  // Quiet, dark center keeps ivory petals and their pivots readable.
  ellipse(g, 720, 420, 38, 38, '#101d18');
  line(
    g,
    [
      [720, 398],
      [740, 420],
      [720, 442],
      [700, 420],
    ],
    1.6,
    0,
    true
  );
}

poses(
  controls,
  [2.9, 6.5, 9.9, 14.2],
  (time) => {
    if (time < 12) hall(time);
    else overhead(time);
  },
  1
);
