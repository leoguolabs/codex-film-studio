import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import { fileURLToPath } from "node:url";
const fonts = fileURLToPath(new URL("../fonts/", import.meta.url));
for (const [file, name] of [
  ["Fell.ttf", "Fell"],
  ["FellSC.ttf", "Atlas"],
  ["Italic.ttf", "Slant"],
  ["Lilita.ttf", "Shout"],
  ["Years.ttf", "Years"],
])
  GlobalFonts.registerFromPath(fonts + file, name);
export const ink = "#302820",
  cream = "#f3ead4";
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
export const mix = (a, b, v) => a + (b - a) * v;
export function polygon(c, pts, fill, stroke, line = 1) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = line;
    c.stroke();
  }
}
export function label(
  c,
  t,
  x,
  y,
  size,
  face = "Fell",
  align = "center",
  color = ink,
) {
  c.save();
  c.font = size + "px " + face;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(t, x, y);
  c.restore();
}
export function ticket(c, x, y, year, where) {
  c.save();
  c.font = "italic 17px Slant";
  const locatorWidth = c.measureText(where).width;
  c.font = "32px Years";
  const width = Math.max(
    157,
    locatorWidth + 28,
    c.measureText(year).width + 27,
  );
  c.translate(x, y);
  c.rotate(-0.023);
  c.shadowColor = "#35271866";
  c.shadowBlur = 6;
  c.shadowOffsetY = 3;
  c.fillStyle = "#eadfc6";
  c.fillRect(0, 0, width, 66);
  c.shadowColor = "transparent";
  c.strokeStyle = ink;
  c.lineWidth = 0.9;
  c.strokeRect(4, 3, width - 8, 60);
  c.fillStyle = ink;
  c.fillRect(13, 40, width - 26, 0.9);
  label(c, year, 13, 23, 32, "Years", "left");
  label(c, where, 13, 52, 15, "Slant", "left");
  c.restore();
}
export function caption(c, text, y = 477) {
  if (!text) return;
  c.save();
  c.font = "23px Fell";
  const width = Math.min(914, c.measureText(text).width + 38);
  c.shadowColor = "#261b1155";
  c.shadowBlur = 4;
  c.shadowOffsetY = 3;
  c.fillStyle = "#f5e8c4";
  c.fillRect((960 - width) / 2, y, width, 41);
  c.shadowColor = "transparent";
  c.strokeStyle = ink;
  c.lineWidth = 1.6;
  c.strokeRect((960 - width) / 2, y, width, 41);
  label(c, text, 480, y + 21, 23);
  c.restore();
}
export function balloon(c, text, x, y, tipX, tipY) {
  c.save();
  c.font = "29px Shout";
  const w = c.measureText(text).width + 33,
    h = 52,
    b = x + w / 2;
  c.lineJoin = "round";
  c.strokeStyle = ink;
  c.lineWidth = 1.8;
  c.fillStyle = "#faf4e7";
  c.beginPath();
  c.roundRect(x, y, w, h, 16);
  c.fill();
  c.stroke();
  const foot = clamp(tipX, b - w * 0.28, b + w * 0.28);
  polygon(
    c,
    [
      [foot - 10, y + h - 1],
      [tipX, tipY],
      [foot + 9, y + h - 1],
    ],
    "#faf4e7",
    ink,
    1.7,
  );
  c.fillStyle = "#faf4e7";
  c.fillRect(foot - 9, y + h - 3, 17, 4);
  label(c, text, b, y + 27, 29, "Shout");
  c.restore();
}
export function grain(seed = 784) {
  const a = createCanvas(320, 320),
    c = a.getContext("2d"),
    p = c.createImageData(320, 320);
  let n = seed;
  for (let i = 0; i < p.data.length; i += 4) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    const v = n >>> 24;
    p.data[i] = p.data[i + 1] = p.data[i + 2] = v < 128 ? 35 : 255;
    p.data[i + 3] = 5 + Math.abs(v - 128) * 0.048;
  }
  c.putImageData(p, 0, 0);
  return a;
}
export async function loadCast(folder) {
  const entries = await Promise.all(
    ["head", "surprise", "body", "upper", "fore", "thigh", "boot"].map(
      async (n) => [n, await loadImage(folder + "/" + n + ".png")],
    ),
  );
  return Object.fromEntries(entries);
}
// Reach a point in the same coordinate system as the puppet's foot origin.
export function reachHand(pose, target, side = "near") {
  const { x, y, size = 1, face = 1, lean = 0 } = pose;
  const tilt = (lean * Math.PI) / 180;
  const localX = (target[0] - x) / (size * face);
  const localY = (target[1] - y) / size;
  const shoulderX = side === "near" ? 29 : -29;
  const dx = localX * Math.cos(tilt) + localY * Math.sin(tilt) - shoulderX;
  const dy = -localX * Math.sin(tilt) + localY * Math.cos(tilt) + 180;
  const upper = 45;
  const palm = 36;
  const distance = clamp(Math.hypot(dx, dy), upper - palm, upper + palm);
  const shoulder = Math.atan2(-dx, dy) + Math.acos(clamp(
    (upper ** 2 + distance ** 2 - palm ** 2) / (2 * upper * distance), -1, 1,
  ));
  const elbow = -Math.acos(clamp(
    (distance ** 2 - upper ** 2 - palm ** 2) / (2 * upper * palm), -1, 1,
  ));
  return [shoulder * 180 / Math.PI, elbow * 180 / Math.PI];
}

// Origin is between the planted boots. Positive angles swing a down-pointing limb left.
export function puppet(
  c,
  parts,
  {
    x,
    y,
    size = 1,
    face = 1,
    lean = 0,
    head = 0,
    look = false,
    nearTarget,
    farTarget,
    near = [-18, -44],
    far = [24, 18],
    legs = [9, 0, -10, 0],
    pop = 1,
  },
) {
  c.save();
  c.translate(x, y);
  c.scale(face * size, size);
  c.rotate((lean * Math.PI) / 180);
  const rad = (a) => (a * Math.PI) / 180;
  function pin(x, y, r = 4) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = "#cb983a";
    c.fill();
    c.strokeStyle = "#604823";
    c.lineWidth = 0.9;
    c.stroke();
    c.fillStyle = "#f9dc93";
    c.fillRect(x - r / 2, y - r / 2, 2, 1.5);
  }
  function limb(x, y, a, b, arm) {
    c.save();
    c.translate(x, y);
    c.rotate(rad(a));
    const L = arm ? 45 : 49;
    const first = arm ? parts.upper : parts.thigh,
      last = arm ? parts.fore : parts.boot;
    const w = arm ? 25 : 30;
    c.drawImage(first, -w / 2, -6, w, L + 12);
    c.translate(0, L);
    c.rotate(rad(b));
    const w2 = arm ? 23 : 42;
    c.drawImage(last, -(arm ? w2 / 2 : 13), -6, w2, arm ? 49 : 58);
    pin(0, 0, 3.4);
    c.restore();
  }
  limb(-19, -103, legs[0], legs[1], false);
  limb(17, -103, legs[2], legs[3], false);
  const pose = { x, y, size, face, lean };
  const farArm = farTarget ? reachHand(pose, farTarget, "far") : far;
  limb(-29, -180, ...farArm, true);
  if (parts.dress) {
    c.drawImage(parts.body, -67, -198, 134, 181);
  } else {
    c.drawImage(parts.body, -40, -197, 80, 101);
    pin(-17, -105);
    pin(17, -105);
  }
  const nearArm = nearTarget ? reachHand(pose, nearTarget) : near;
  limb(29, -180, ...nearArm, true);
  pin(29, -180);
  c.save();
  c.translate(0, -191);
  c.rotate(rad(head));
  c.scale(pop, pop);
  const h = 114,
    w =
      (h * (look ? parts.surprise : parts.head).width) /
      (look ? parts.surprise : parts.head).height;
  c.drawImage(look ? parts.surprise : parts.head, -w / 2, -h + 9, w, h);
  c.restore();
  c.restore();
}
export function boardTexture(c, noise, w = 960, h = 540) {
  c.save();
  c.fillStyle = c.createPattern(noise, "repeat");
  c.fillRect(0, 0, w, h);
  c.restore();
}
