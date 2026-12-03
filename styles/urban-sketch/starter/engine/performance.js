import {clamp, drawPrims} from './pen.js';

// Draw ink by travelled distance. Return the same nib that revealed the current stroke.
export function drawFigureInInk(ctx, figure, progress, colour = 0) {
  const strokes = figure.filter(part => part.k === 'ink' && part.st.L > 0);
  const total = strokes.reduce((sum, part) => sum + part.st.L, 0);
  const drawn = clamp(progress) * total;
  const amounts = new Map();
  let start = 0;
  let nib = null;
  for (const part of strokes) {
    const stroke = part.st;
    const local = clamp((drawn - start) / stroke.L);
    amounts.set(part, local);
    if (drawn >= start && drawn < start + stroke.L) {
      const distance = drawn - start;
      const end = stroke.S.findIndex(value => value >= distance);
      if (end < 1) nib = stroke.P[0];
      else {
        const from = stroke.P[end - 1], to = stroke.P[end];
        const fraction = (distance - stroke.S[end - 1]) / (stroke.S[end] - stroke.S[end - 1] || 1);
        nib = from.map((value, axis) => value + (to[axis] - value) * fraction);
      }
    }
    start += stroke.L;
  }
  if (progress > 0) drawPrims(ctx, figure, {color: colour, ink: part => amounts.get(part) ?? 0});
  return nib;
}

// Pick a centre on the requested side of the chord, in projected page coordinates.
export function circleBetweenGrips(first, second, radius, side = 1) {
  const dx = second[0] - first[0], dy = second[1] - first[1];
  const distance = Math.hypot(dx, dy);
  if (!(radius > 0 && distance > 0 && distance <= 2 * radius)) {
    throw new RangeError('Choose two distinct reachable grip points on this circle.');
  }
  const height = Math.sqrt(Math.max(0, radius * radius - distance * distance / 4));
  const offset = Math.sign(side || 1) * height / distance;
  return [(first[0] + second[0]) / 2 + dy * offset,
          (first[1] + second[1]) / 2 - dx * offset];
}

// Bridge a held-on-twos wrist to a rim moving on ones, before the fingers release.
export function contactOnRim(centre, radius, wrist) {
  const dx = wrist[0] - centre[0], dy = wrist[1] - centre[1];
  const length = Math.hypot(dx, dy);
  if (!(length > 0 && radius > 0)) throw new RangeError('Place the wrist beside the rim.');
  return [centre[0] + radius * dx / length, centre[1] + radius * dy / length];
}

// Scan the actual signed page mask under the complete lettering box.
export function isClearPaper(edge, box, clearance = 0, spacing = 8) {
  const [left, top, right, bottom] = box;
  if (!(right >= left && bottom >= top && spacing > 0 && clearance >= 0)) {
    throw new RangeError('Supply an ordered lettering box and positive sample spacing.');
  }
  const columns = Math.max(1, Math.ceil((right-left)/spacing));
  const rows = Math.max(1, Math.ceil((bottom-top)/spacing));
  for (let row = 0; row <= rows; row++) {
    const y = top+(bottom-top)*row/rows;
    for (let col = 0; col <= columns; col++) {
      const x = left+(right-left)*col/columns;
      if (edge(x,y) >= -clearance) return false;
    }
  }
  return true;
}
