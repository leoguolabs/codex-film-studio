// The permanent furniture of a drafting sheet. All geometry stays in paper units.
import {
  line,
  rect,
  text,
  camMatrix,
  ov,
  f,
  FONT,
  cam,
  W,
  H,
  fxShadow,
} from "./draw.js";
export const clip01 = (x) => Math.min(1, Math.max(0, x));
export const between = (t, a, b) => clip01((t - a) / (b - a));
export const smooth = (x) => {
  x = clip01(x);
  return x * x * (3 - 2 * x);
};
export const mix = (a, b, u) => a + (b - a) * u;

export function cameraAt(t, paths) {
  const keys = paths.filter((path) => path[0][0] <= t).at(-1) || paths[0];
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1],
      b = keys[i];
    if (t <= b[0]) {
      const q = smooth(between(t, a[0], b[0]));
      return a.slice(1).map((v, k) => mix(v, b[k + 1], q));
    }
  }
  return keys.at(-1).slice(1);
}
const rule = (a, b, u, v = 0.83, w = 1.6) =>
  line([a, b], { u, v, w, nib: false });
const box = (x, y, w, h, u, v = 0.84) =>
  line(rect(x, y, x + w, y + h), { u, v, w: 1.7, closed: true, nib: false });
const type = (s, x, y, size, u, opt = {}) =>
  text(s, x, y, { size, u, font: FONT.tech, ...opt });
export function splitLines(str, limit, measure) {
  const rows = [];
  let current = "";
  for (const word of str.split(/\s+/)) {
    const next = current ? current + " " + word : word;
    if (current && measure(next) > limit) {
      rows.push(current);
      current = word;
    } else current = next;
  }
  if (current) rows.push(current);
  return rows;
}
// A straightedge registers the first line on the coating. Occlusion follows its real footprint.
function ruleTool(t) {
  const mark = between(t, 1.22, 1.70);
  if (mark > 0) {
    line([[155, 101], [3017, 101]], {w: 2.3, v: 0.85, u: mark});
  }
  if (t < 0.68 || t > 2.12) return;
  const enter = smooth(between(t, 0.68, 1.22)),
    exit = smooth(between(t, 1.70, 2.12));
  const y = mix(2000, 101, enter) - exit * 340,
    x = 95 - exit * 1320;
  const body = rect(x, y, x + 2940, y + 86),
    stock = rect(x - 42, y - 42, x + 34, y + 138);
  for (const v of [body, stock]) {
    fxShadow(
      v.map(([a, b]) => [a + 11, b + 26]),
      0.67,
      13,
    );
    fxShadow(v, 0.79, 1);
    line(v, { closed: true, w: 2, v: 0.68, nib: false });
  }
  for (let n = 2; n < 60; n++) {
    const xx = x + n * 47;
    line(
      [
        [xx, y + 4],
        [xx, y + (n % 5 === 0 ? 21 : 10)],
      ],
      { w: 1.0, v: 0.49, nib: false },
    );
  }

}
export function furniture(t, d, cues) {
  const border = between(t, 0.7, 2.15),
    head = between(t, 2.0, 3.65),
    meta = between(t, 2.7, 4.65);
  box(72, 72, 3056, 2056, border);
  box(87, 87, 3026, 2026, border, 0.64);
  for (let i = 0; i < 8; i++) {
    const x = 87 + ((i + 0.5) * 3026) / 8;
    for (const y of [80, 2126])
      type(String(8 - i), x, y, 14, border, { align: "center", v: 0.76 });
    if (i)
      for (const y of [73, 2113])
        rule([x - 189, y], [x - 189, y + 14], border, 0.67, 1);
  }
  for (let i = 0; i < 5; i++)
    for (const x of [78, 3119])
      type("EDCBA"[i], x, 110 + (i + 0.48) * 398, 15, border, {
        align: "center",
        v: 0.7,
      });
  text(d.title, 150, 272, { size: d.titleSize || 128, u: head, ls: 5 });
  const length = d.headerWidth || 1540;
  rule([150, 297], [150 + length, 297], between(t, 2.6, 3.75), 1, 3.4);
  rule([150, 308], [146 + length, 308], between(t, 2.67, 3.9), 0.8, 1.1);
  type(d.series, 153, 367, 38, between(t, 3.05, 4), { weight: 700, ls: 7 });
  type(d.purpose, 153, 421, 23, between(t, 3.3, 4.5), { ls: 2.3 });
  type("GENERAL NOTES", 2205, 173, 30, meta, { weight: 700, ls: 3 });
  rule([2205, 190], [3000, 190], meta);
  let ny = 233;
  const permanent = [
    "DIMENSIONS IN MILLIMETRES.",
    "READ WITH THE SECTION VIEWS.",
  ];
  for (const [i, item] of [
    ...permanent,
    ...cues.map((c) => c.text),
  ].entries()) {
    const u =
      i < 2
        ? meta
        : between(t, cues[i - 2].start + 0.2, cues[i - 2].start + 1.3);
    const lines = splitLines(item.toUpperCase(), 72, (s) => s.length);
    lines.forEach((s, j) =>
      type((j ? "    " : i + 1 + ".  ") + s, 2210, ny + j * 27, 18, u, {
        ls: 0.4,
        v: 0.88,
      }),
    );
    ny += lines.length * 27 + 10;
  }
  const list = between(t, d.listAt ?? 11.8, (d.listAt ?? 11.8) + 2.75),
    x = 2280,
    y = 1670,
    ww = 845,
    hh = 43;
  const entries = d.parts || [],
    top = y - hh * (entries.length + 1) - 20;
  type("PARTS LIST", x, top - 12, 24, list, { weight: 700, ls: 2 });
  box(x, top, ww, hh * (entries.length + 1), list);
  for (const cx of [x + 65, x + 575, x + 777])
    rule([cx, top], [cx, y - 20], list, 0.72, 1.3);
  const rows = [
    ["ITEM", "DESCRIPTION", "MATERIAL", "QTY"],
    ...entries.map((a, i) => [String(i + 1), ...a]),
  ];
  rows.forEach((r, i) => {
    if (i) rule([x, top + i * hh], [x + ww, top + i * hh], list, 0.65, 1.2);
    r.forEach((s, j) =>
      type(
        String(s),
        x + [10, 77, 586, 789][j],
        top + (i + 0.66) * hh,
        16,
        list,
        { ls: 0.35, v: 0.94 },
      ),
    );
  });
  const bx = 2280,
    by = 1690,
    bw = 845,
    bh = 420;
  box(bx, by, bw, bh, meta);
  [92, 165, 239, 325].forEach((k) =>
    rule([bx, by + k], [bx + bw, by + k], meta),
  );
  for (const [yy, hh2, xx] of [
    [92, 73, 470],
    [165, 74, 350],
    [165, 74, 575],
    [325, 95, 300],
  ])
    rule([bx + xx, by + yy], [bx + xx, by + yy + hh2], meta);
  const item = (label, value, x, y, font = FONT.hand, size = 32, u = meta) => {
    type(label, x + 9, y + 19, 13, meta, { v: 0.83, ls: 1.3 });
    text(value, x + 12, y + (size >= 45 ? 71 : 54), {
      u,
      font,
      size,
      weight: font === FONT.tech && size >= 30 ? 700 : 400,
      ls: font === FONT.tech ? 2 : 0,
    });
  };
  item("TITLE", d.title, bx, by, FONT.hand, 48);
  item(
    "DRAUGHTSPERSON",
    d.signature,
    bx,
    by + 92,
    FONT.sign,
    44,
    between(t, 3.8, 4.75),
  );
  item("SERIES", d.edition || "FIELD COPY", bx + 470, by + 92, FONT.hand, 28);
  item("DRAWING NO.", d.number, bx, by + 165);
  item("SCALE", d.scale || "AS SHOWN", bx + 350, by + 165, FONT.tech, 23);
  item("SHEET", "1 OF 1", bx + 575, by + 165, FONT.tech, 24);
  const status = d.pendingStatus && t < (d.statusAt ?? d.stampAt)
    ? d.pendingStatus : d.status || "UNDER TEST";
  item("STATUS", status, bx, by + 239, FONT.tech, 42);
  item(
    "PROCESS",
    d.process || "CYANOTYPE",
    bx,
    by + 325,
    FONT.tech,
    34,
    between(t, d.endWrite, d.endWrite + 1.3),
  );
  item(
    "DRAWING OFFICE",
    d.credit || "Field Instruments",
    bx + 300,
    by + 325,
    FONT.hand,
    27,
    between(t, d.endWrite + 0.15, d.endWrite + 1.7),
  );
  ruleTool(t);
  if (t >= d.stampAt) stamp(d.stamp, bx + 555, by + 278, t - d.stampAt);
}
function stamp(word, x, y, age) {
  f.save();
  camMatrix(f, x, y, -0.095);
  f.globalCompositeOperation = "lighter";
  const scale = 1 + 0.13 * (1 - smooth(age / 0.14));
  f.scale(scale, scale);
  f.font = "700 53px B612";
  f.textBaseline = "middle";
  f.textAlign = "center";
  const w = Math.max(205, f.measureText(word).width + 37);
  f.strokeStyle = "rgb(0,0,218)";
  f.fillStyle = "rgb(0,0,230)";
  f.lineWidth = 4.4;
  f.strokeRect(-w / 2, -36, w, 71);
  f.lineWidth = 1.8;
  f.strokeRect(-w / 2 + 5, -31, w - 10, 61);
  f.fillText(word, 0, 2);
  f.globalCompositeOperation = "destination-out";
  f.fillStyle = "rgba(0,0,0,.35)";
  for (let i = 0; i < 110; i++) {
    const dx = Math.sin(i * 191.72 + 5) * 317.1,
      dy = Math.cos(i * 79.11) * 73.8;
    f.fillRect(dx % (0.49 * w), dy % 34, 1 + (i % 4), 1.3);
  }
  f.restore();
}
export function noteCard(t, c, index, position = [1010, 286, 800]) {
  const appear = clip01((t - c.start + 0.055) / 0.16),
    leave = clip01((c.end + 0.13 - t) / 0.17);
  if (!appear || !leave) return;
  const anchor = Array.isArray(position[0])
    ? (position.findLast(([start]) => t >= start) ?? position[0]).slice(1)
    : position;
  const [left, top, wrapWidth = 820] = anchor;
  ov.save();
  ov.setTransform(1, 0, 0, 1, 0, 0);
  ov.globalAlpha = Math.min(appear, leave);
  ov.font = "400 38px Architects";
  ov.letterSpacing = "0px";
  const rows = splitLines(c.text, wrapWidth, (s) => ov.measureText(s).width);
  const longest = Math.max(...rows.map((s) => ov.measureText(s).width));
  const w = 148 + longest,
    h = 58 + rows.length * 46,
    x = Math.max(30, Math.min(left, W - w - 36)),
    y = Math.min(top, H - h - 30);
  ov.fillStyle = "rgba(12,28,62,.60)";
  ov.fillRect(x, y, w, h);
  ov.strokeStyle = "rgba(231,241,251,.94)";
  ov.lineWidth = 1.2;
  ov.strokeRect(x + 0.5, y + 0.5, w, h);
  ov.lineWidth = 0.8;
  ov.strokeRect(x + 5.5, y + 5.5, w - 10, h - 10);
  ov.beginPath();
  ov.moveTo(x + 100, y + 14);
  ov.lineTo(x + 100, y + h - 15);
  ov.moveTo(x, y + h);
  ov.lineTo(x - 19, y + h + 18);
  ov.stroke();
  ov.textBaseline = "middle";
  ov.textAlign = "center";
  ov.fillStyle = "#eaf1fa";
  ov.font = "700 17px B612";
  ov.letterSpacing = "3px";
  ov.fillText("NOTE", x + 50, y + 28);
  ov.font = "700 30px B612";
  ov.letterSpacing = "0px";
  ov.fillText(String(index + 1), x + 50, y + 62);
  ov.font = "400 38px Architects";
  ov.textAlign = "left";
  const progress = clip01((t - c.start) / 0.36) * rows.join("").length;
  let used = 0;
  rows.forEach((s, j) => {
    const amount = clip01((progress - used) / s.length);
    used += s.length;
    ov.save();
    ov.beginPath();
    ov.rect(x + 111, y, (ov.measureText(s).width + 12) * amount, h);
    ov.clip();
    ov.fillText(s, x + 118, y + 51 + j * 46);
    ov.restore();
  });
  ov.restore();
}
