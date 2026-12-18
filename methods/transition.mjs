// A cut is a pure function of two frames and a clock. All paths are in
// 1600 × 900 design units. Only the matte scales, never the source drawing.
const turn = Math.PI * 2;
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => x * x * (3 - 2 * x);
const delay = (t, start, span) => clamp((t - start) / span);

// The same tooth, paper fibres and ink specks survive reverse scrubbing.
function grain(index) {
  const value = Math.sin(78.233 * index + 37.1) * 43758.5453;
  return value - Math.floor(value);
}

function polygon(ctx, points) {
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
}

function oval(ctx, x, y, rx, ry = rx) {
  ctx.moveTo(x + rx, y);
  ctx.ellipse(x, y, rx, ry, 0, 0, turn);
}

// Sample a continuous edge and fill everything on one side of it.
function front(ctx, edge, step = 8) {
  ctx.moveTo(-5, -5);
  for (let y = -5; y <= 905 + step; y += step) ctx.lineTo(edge(y), y);
  ctx.lineTo(-5, 915);
  ctx.closePath();
}

function horizon(ctx, edge, step = 6) {
  ctx.moveTo(-5, 905);
  for (let x = -5; x <= 1605 + step; x += step) ctx.lineTo(x, edge(x));
  ctx.lineTo(1620, 905);
  ctx.closePath();
}

function radial(ctx, x, y, radius, steps) {
  for (let i = 0; i <= steps; i++) {
    const angle = turn * i / steps;
    const distance = radius(angle, i % steps);
    const px = x + Math.cos(angle) * distance;
    const py = y + Math.sin(angle) * distance;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function dotted(ctx, key, t) {
  const spacing = {screen: 48, returns: 24, dither: 25, sparks: 30}[key];
  for (let j = -1; j <= Math.ceil(900 / spacing); j++) {
    const y = j * spacing;
    for (let i = -1; i <= Math.ceil(1600 / spacing); i++) {
      const seed = grain(i + 100 * j);
      const x = (i + (j % 2) * .5) * spacing;
      let start;
      if (key === 'sparks') {
        const distance = Math.abs(y - 620 + 330 * Math.sin(x / 560));
        start = .36 * x / 1600 + .28 * distance / 900 + .16 * seed;
      } else if (key === 'screen') {
        start = .64 * (x + y) / 2500;
      } else if (key === 'returns') {
        start = .58 * x / 1600 + .21 * seed;
      } else {
        start = .46 * (1 - y / 900) + .28 * ((i & 1) + 2 * (j & 1)) / 3;
      }
      const radius = spacing * delay(t, start, key === 'screen' ? .31 : .18);
      if (!radius) continue;
      if (key === 'dither') ctx.rect(x - radius, y - radius, 2 * radius, 2 * radius);
      else oval(ctx, x, y + (key === 'sparks' ? (seed - .5) * 7 : 0), radius);
    }
  }
}

function strokes(ctx, key, t) {
  const count = {marker:2, underline:3, knife:9, hatch:120, gouge:66, burin:95,
    streak:24, carriage:11, tubes:7, scratch:145, traces:19, staff:5}[key];
  const height = 900 / count;
  for (let i = 0; i < count; i++) {
    const seed = grain(i);
    const y = height * (i + .5);
    let start = seed * .38;
    if (key === 'marker' || key === 'underline' || key === 'carriage') start = i / count * .65;
    if (key === 'staff' || key === 'tubes') start = i / count * .46;
    if (key === 'traces') start = Math.abs(i - 9) * .035;
    const progress = delay(t, start, Math.min(.57, 1 - start));
    if (!progress) continue;
    const length = progress * 1650;
    ctx.save();
    ctx.translate(0, y);
    if (['marker','underline','knife','carriage','tubes'].includes(key) && i % 2) {
      ctx.translate(1600, 0);
      ctx.scale(-1, -1);
    }
    if (key === 'tubes' || key === 'marker' || key === 'underline') {
      const radius = height * .54;
      const tip = (1600 + 2 * radius) * progress - radius;
      ctx.rect(-height, -radius, tip + height, radius * 2);
      oval(ctx, tip, 0, radius);
    } else if (key === 'knife' || key === 'hatch' || key === 'streak') {
      const slope = key === 'knife' ? 44 : key === 'hatch' ? 7 : 170;
      const x = (1650 + slope) * progress - slope;
      const r = height / 2 + 1;
      polygon(ctx, [-200,-r, x+slope,-r, x,r, -200,r]);
    } else if (key === 'gouge' || key === 'scratch' || key === 'burin') {
      const reach = key === 'gouge' ? 360 : 210;
      const depth = key === 'scratch' ? 70 : key === 'burin' ? 180 : 25;
      const x = progress * (1650 + reach);
      const deflection = Math.sin(i / count * Math.PI) * depth;
      const r = height / 2 + 1.5;
      ctx.moveTo(-10, -r);
      ctx.lineTo(x - reach, -r);
      ctx.quadraticCurveTo(x - 75, -r - deflection, x, -deflection);
      ctx.quadraticCurveTo(x - 125, r - deflection, x - reach, r);
      ctx.lineTo(-10, r);
      ctx.closePath();
    } else if (key === 'traces') {
      const r = height / 2 + 1;
      const offset = Math.sign(i - 9) * 42;
      const x = progress * 1750 - 80;
      polygon(ctx, [-5,-r, x,-r, x+offset,r, -5,r]);
      oval(ctx, x + offset / 2, 0, r * 1.35);
    } else if (key === 'staff') {
      const r = height / 2 + 1;
      const tip = progress * 2020 - 200;
      ctx.moveTo(-5, -r);
      ctx.lineTo(tip, -r);
      ctx.bezierCurveTo(tip + 200, -65, tip - 200, 65, tip, r);
      ctx.lineTo(-5, r);
      ctx.closePath();
    } else {
      ctx.rect(0, -height / 2 - 1, length, height + 2);
    }
    ctx.restore();
  }
}

function grid(ctx, key, t) {
  const [cols, rows] = {
    checker:[10,6], pixels:[32,18], contactSheet:[3,2], windows:[2,2],
    facets:[8,5], tiles:[7,4], conveyor:[5,3], levels:[12,1], fold:[4,1],
    roofline:[25,1], panels:[3,2], cascade:[1,4],
  }[key];
  const width = 1600 / cols;
  const height = 900 / rows;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = width * col;
      const y = height * row;
      const order = (row * cols + col) / (rows * cols);
      const diagonal = (row + col) / (rows + cols);
      if (key === 'tiles' || key === 'facets') {
        const phase = key === 'tiles' ? diagonal : (rows - row + col) / (rows + cols);
        const amount = delay(t, phase * .58, .42);
        const cx = x + width / 2;
        const cy = y + height / 2;
        const a = (width + 3) * amount;
        const b = (height + 3) * amount;
        polygon(ctx, [cx,cy-b, cx+a,cy, cx,cy+b, cx-a,cy]);
      } else if (key === 'checker' || key === 'contactSheet') {
        const phase = key === 'checker' ? ((row + col) % 2) * .38 + diagonal * .22 : order * .75;
        const inset = 1 - delay(t, phase, key === 'checker' ? .4 : .25);
        ctx.rect(x + width * inset / 2, y + height * inset / 2,
          (width + 1) * (1 - inset), (height + 1) * (1 - inset));
      } else if (key === 'pixels') {
        if (t > .78 * diagonal + .21 * grain(row * cols + col)) ctx.rect(x, y, width + 1, height + 1);
      } else if (key === 'panels') {
        const phase = (row * 3 + 2 - col) * .12;
        const top = x + width + 80;
        const span = delay(t, phase, .39) * (width + 176);
        polygon(ctx, [top-span,y-1, top+100,y-1, top-60,y+height+1, top-span-160,y+height+1]);
      } else if (key === 'cascade') {
        const amount = delay(t, row * .16, .52);
        const left = (3 - row) * 94;
        ctx.rect(left, left * .4, amount * 1600, amount * 900);
      } else if (key === 'roofline' || key === 'levels') {
        const lead = key === 'levels' ? .6 * col / cols : .4 * grain(col);
        const top = 900 - delay(t, lead, key === 'levels' ? .4 : .6) * 910;
        ctx.rect(x, top, width + 1, 910 - top);
      } else {
        const lead = key === 'conveyor' ? diagonal : order;
        const span = (width + 1) * delay(t, .7 * lead, .3);
        const fromRight = key === 'fold' ? col < 2 : row % 2;
        ctx.rect(fromRight ? x + width - span : x, y, span, height + 1);
      }
    }
  }
}

function sweep(ctx, x, y, start, end) {
  ctx.moveTo(x, y);
  ctx.arc(x, y, 1950, start, end);
  ctx.closePath();
}

function matte(ctx, key, t) {
  const x = 2200 * t - 300;
  const y = 1180 - 1460 * t;
  switch (key) {
    case 'screen': case 'returns': case 'dither': case 'sparks':
      return dotted(ctx, key, t);
    case 'marker': case 'underline': case 'knife': case 'hatch': case 'gouge':
    case 'burin': case 'streak': case 'carriage': case 'tubes': case 'scratch':
    case 'traces': case 'staff':
      return strokes(ctx, key, t);
    case 'checker': case 'pixels': case 'contactSheet': case 'windows': case 'facets':
    case 'tiles': case 'conveyor': case 'levels': case 'fold': case 'roofline':
    case 'panels': case 'cascade':
      return grid(ctx, key, t);
    case 'gate':
      ctx.rect(0, 0, 1600, 900*t);
      for (const left of [18, 1532]) {
        for (let n = 0; n < 5; n++) ctx.rect(left, 900*t + n*24, 50, 14);
      }
      return;
    case 'drum':
      return front(ctx, v => x + 72*Math.sin(v/390));
    case 'torn':
      return front(ctx, v => x + 140 - .34*v + 34*grain(v) + 8*Math.sin(v/12), 3);
    case 'deckle':
      return horizon(ctx, u => y + 75*Math.cos(u/295) + 19*grain(u), 4);
    case 'tide':
      return horizon(ctx, u => y + 86*Math.sin(u/142 + t*4) + 32*Math.sin(u/71 + t*8));
    case 'rise':
      return horizon(ctx, u => y + 180 - .22*u - 31*Math.sin(u/110));
    case 'current':
      return front(ctx, v => x + 114*Math.sin(v/132) + 66*Math.sin(v/57 + t*3));
    case 'stylus':
      return front(ctx, v => x + 205*Math.cos(v/210));
    case 'shutter':
      return front(ctx, v => x + (Math.floor(v/47) % 2) * 66);
    case 'section':
      return front(ctx, v => x + .6*(v-450));
    case 'squeegee':
      return horizon(ctx, u => y + .17*(u-800));
    case 'dash':
      return front(ctx, v => x + .51*(450-v) + (Math.floor(v/42) % 2)*55);
    case 'arrow':
      return front(ctx, v => x + 270 - Math.abs(v-450) * .98);
    case 'canopy':
      return horizon(ctx, u => y - 186*Math.abs(Math.sin(u/139)));
    case 'reflections':
      for (let i = 0; i < 36; i++) {
        const half = 455 * delay(t, i < 18 ? 0 : .22*grain(i), .78);
        if (Math.abs(i * 25 + 12.5 - 450) <= half) ctx.rect(0, i * 25, 1600, 26);
      }
      return;
    case 'fan':
      for (let i = 0; i < 17; i++) {
        const start = Math.PI + Math.PI * i / 17;
        const spread = delay(t, Math.abs(8-i)*.073, .41);
        const middle = start + Math.PI / 34;
        sweep(ctx, 800, 901, middle - .094*spread, middle + .094*spread);
      }
      return;
    case 'sweep':
      return sweep(ctx, 800, 450, -turn/4, turn*(t-.25));
    case 'sunburst': case 'pinwheel': {
      const count = key === 'sunburst' ? 14 : 4;
      for (let i = 0; i < count; i++) {
        const start = turn*i/count - turn/4;
        sweep(ctx, key === 'sunburst' ? 1150 : 800, 450, start, start + turn*t/count + .002*t);
      }
      return;
    }
    case 'bloom':
      // A wet mark travels farther along the grain. Long lobes stay fixed
      // while the shorter ripples travel out from the point of contact.
      radial(ctx, 530, 522, (a, i) => {
        const flow = 150 * Math.sin(3 * a) + 66 * Math.sin(7 * a + t);
        const ripple = 23 * Math.sin(17 * a - t * 4) + 12 * Math.sin(39 * a);
        return t * (1430 + flow + ripple + 14 * grain(i));
      }, 480);
      return;
    case 'iris':
      return oval(ctx, 800, 450, 960*t, t*(960 + 300*Math.sin(turn*t)));
    case 'lens':
      return oval(ctx, 800, 450, 940*t);
    case 'disc':
      return oval(ctx, 930*t, 900 - 560*t, 1160*t);
    case 'dawn':
      return oval(ctx, 800, 850, 1180*t);
    case 'orbit':
      return oval(ctx, -650, 160, 2410*t);
    case 'clay':
      return radial(ctx, 830, 475, a => t * (1060 + 60*Math.sin(a*5) + 38*Math.cos(a*3)), 120);
    case 'burst':
      return radial(ctx, 550, 426, (a, i) => t * (i % 2 ? 1200 : 2030 + grain(i)*230), 34);
    case 'halo':
      return radial(ctx, 800, 450, a => t * (950 + 58*Math.abs(Math.sin(a*22))), 440);
    case 'rosette':
      return radial(ctx, 800, 450, a => t * (945 + 570*Math.pow(Math.sin(a*4), 2)), 144);
    case 'bubble': case 'wash': case 'cells': case 'cluster': case 'chain': {
      const count = {bubble:3, wash:12, cells:8, cluster:17, chain:6}[key];
      for (let i = 0; i < count; i++) {
        const along = (i+.5) / count;
        const offset = key === 'chain' ? 0 : key === 'bubble' ? (i%2 ? -95 : 75) : (grain(i)-.5)*400;
        const start = key === 'cluster' ? Math.abs(along-.5) * .96 : along*.5;
        const size = key === 'bubble' ? 630 : key === 'chain' ? 490 : 715;
        oval(ctx, along*1600, 450 + offset, size * delay(t, start, .5));
      }
      return;
    }
    case 'arches': case 'lancets':
      for (let i = -1; i <= 1; i++) {
        const cx = 800 + i*535;
        const top = 920 - 1240 * delay(t, Math.abs(i)*.26 + i*.12, .62);
        ctx.moveTo(cx-270, 905);
        ctx.lineTo(cx-270, top+285);
        ctx.quadraticCurveTo(cx-270, top + (key === 'arches' ? 0 : 158), cx, top);
        ctx.quadraticCurveTo(cx+270, top + (key === 'arches' ? 0 : 158), cx+270, top+285);
        ctx.lineTo(cx+270, 905);
        ctx.closePath();
      }
      return;
    case 'aperture': {
      const w = t*930, h = t*550, r = 110*t;
      ctx.moveTo(800, 450-h);
      ctx.arcTo(800+w,450-h,800+w,450,r);
      ctx.arcTo(800+w,450+h,800,450+h,r);
      ctx.arcTo(800-w,450+h,800-w,450,r);
      ctx.arcTo(800-w,450-h,800,450-h,r);
      ctx.closePath();
      return;
    }
    case 'curtain':
      ctx.moveTo(800 - 840*t, 0);
      ctx.quadraticCurveTo(800 - 1410*t, 630, 800 - 840*t, 900);
      ctx.lineTo(800 + 840*t, 900);
      ctx.quadraticCurveTo(800 + 1410*t, 630, 800 + 840*t, 0);
      ctx.closePath();
      return;
    case 'spine':
      ctx.rect(800 - 800*clamp(t*1.3), 0, 801*clamp(t*1.3), 900);
      ctx.rect(800, 0, 800*delay(t,.18,.82), 900);
      return;
    case 'expose':
      ctx.rect(0, 450 - 465*t, 1600, 930*t);
      ctx.rect(800 - 815*t, 0, 1630*t, 900);
      return;
    case 'scan':
      ctx.rect(0, 450 - 455*t, 1600, 910*t);
      return;
    case 'split':
      ctx.rect(800 - 800*t, 0, 800*t, 900);
      ctx.rect(1600 - 800*t, 0, 800*t, 900);
      return;
    case 'note':
      return polygon(ctx,[800-950*t,450-468*t, 800+936*t,450-570*t,
        800+900*t,450+505*t, 800-875*t,450+560*t]);
    case 'slash':
      polygon(ctx, [0,0, 1880*t,0, 1460*t,900, 0,900]);
      polygon(ctx, [1600,0, 1600,900, 1600-1880*t,900, 1600-1460*t,0]);
      return;
    case 'plates': case 'headline': case 'cards':
      for (let i = 0; i < 3; i++) {
        const progress = delay(t, i*.18, .64);
        if (key === 'plates') ctx.rect(i*533, 900*(1-progress), 535, 900*progress);
        if (key === 'cards') ctx.rect(1600*(1-progress), i*275, 1600*progress, 380);
        if (key === 'headline') ctx.rect(0, [0, 190, 622][i], 1600*progress, [191,434,278][i]);
      }
      return;
    default:
      throw new RangeError('Unknown transition: ' + key);
  }
}

// A few thin glazes soften the advancing edge without blurring the
// subjects. The same contours work in Node and in a browser, in either
// direction. A partially wet layer still shows the outgoing paper.
function wetEdge(ctx, incoming, time, shape, inks) {
  const alpha = ctx.globalAlpha;
  const layers = 7;
  const spread = shape === 'wash' ? .18 : .095;
  for (let i = 0; i < layers; i++) {
    const phase = delay(time, spread * i / (layers - 1), 1 - spread);
    if (!phase) break;
    ctx.save();
    ctx.beginPath();
    if (shape === 'silver') {
      oval(ctx, 800, 450, 1050 * phase, 770 * phase);
    } else {
      matte(ctx, shape, phase);
    }
    if (i < 3 && shape !== 'silver') {
      ctx.globalAlpha = alpha * (i === 2 ? .56 : .24);
      ctx.fillStyle = inks[i === 2 ? 0 : 1];
      ctx.fill();
    } else {
      ctx.clip();
      ctx.globalAlpha = alpha / (layers - i);
      ctx.drawImage(incoming, 0, 0, 1600, 900);
    }
    ctx.restore();
  }
}

// The edge of a light source is much narrower than a cut paper border.
// Keep the opening and closing frames clean for every exposure.
const light = new Set(['sweep', 'dawn', 'sparks', 'scan', 'traces', 'tubes', 'streak', 'expose', 'aperture']);
const fine = new Set(['deckle', 'torn', 'section', 'gouge', 'hatch', 'current', 'tide',
  'halo', 'fan', 'lancets', 'arches', 'burin', 'carriage', 'stylus', 'orbit', 'lens', 'cluster']);
const stepped = new Set(['pixels', 'dither', 'cascade']);

// Supply two opaque, already composed pictures of the same aspect ratio.
// Keep captions above this pass. Progress is inclusive, from 0 through 1.
export function drawTransition(ctx, outgoing, incoming, progress, preset) {
  if (!Number.isFinite(progress)) throw new TypeError('Expected finite cut progress');
  const {shape, inks} = preset;
  const {width, height} = ctx.canvas;
  const phaseTime = clamp(progress);
  const time = stepped.has(shape) ? Math.floor(phaseTime * 16) / 16 : ease(phaseTime);
  ctx.save();
  try {
    ctx.setTransform(width / 1600, 0, 0, height / 900, 0, 0);
    ctx.drawImage(time === 1 ? incoming : outgoing, 0, 0, 1600, 900);
    if (time === 0 || time === 1) return;
    if (shape === 'bloom' || shape === 'wash' || shape === 'silver') {
      if (shape === 'silver') {
        ctx.save();
        ctx.globalAlpha *= time;
        ctx.drawImage(incoming, 0, 0, 1600, 900);
        ctx.restore();
      }
      wetEdge(ctx, incoming, time, shape, inks);
      return;
    }
    // Each successive plate follows the preceding shape by a few frames.
    // All plates have finished before the last frame, including the image.
    const luminous = light.has(shape);
    const spread = luminous ? .042 : fine.has(shape) ? .061 : .13;
    const lag = spread / inks.length;
    for (let layer = 0; layer <= inks.length; layer++) {
      const phase = delay(time, lag * layer, 1 - spread);
      if (phase <= 0) break;
      ctx.beginPath();
      if (phase >= 1) ctx.rect(0, 0, 1600, 900);
      else matte(ctx, shape, phase);
      if (layer < inks.length) {
        ctx.save();
        if (luminous) {
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha *= layer === 0 ? .43 : .92;
        }
        ctx.fillStyle = inks[layer];
        ctx.fill();
        ctx.restore();
      } else {
        ctx.clip();
        ctx.drawImage(incoming, 0, 0, 1600, 900);
      }
    }
  } finally {
    ctx.restore();
    ctx.beginPath();
  }
}
