// The plate is an orthographic print from the watch film. Positions are in board coordinates.
const bench = document.querySelector('.bench');
const journey = bench.parentElement;
const plate = document.querySelector('.fallback');
const die = new Image();
die.src = 'media/die.webp';
const canvas = document.querySelector('#optics');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stops = [...document.querySelectorAll('[data-stop]')];
const readings = [...document.querySelectorAll('.reading article')];
const cover = document.querySelector('.cover');
const times = [0, .32, .64, 1];
const clamp = x => Math.min(1, Math.max(0, x));
const mix = (a, b, u) => a + (b - a) * u;
const ease = x => { const u = clamp(x); return u * u * (3 - 2 * u); };

// Coordinates follow the oscillator, divider pins, driver and coil on the etched plate.
const camera = [
  [0, 1153, 378, 1, -.16], [.14, 874, 340, .91, -.11],
  [.28, 280, 330, 1.32, -.07], [.36, 300, 324, 1.38, -.06],
  [.62, 704, 326, 1.54, .025], [.69, 715, 328, 1.54, .025],
  [.84, 1002, 350, 1.46, -.04], [1, 1249, 398, 1.29, -.11]
];
const track = [[276,297],[323,297],[345,327],[389,327],[412,293],[424,293],[480,239],[546,239],[589,282],[625,282],[704,326],[782,329],[824,329],[852,357],[879,357],[904,356],[930,349],[949,330],[993,330],[1000,337]];
const lengths = track.slice(1).map(([x,y], i) => Math.hypot(x-track[i][0],y-track[i][1]));
const total = lengths.reduce((sum, n) => sum + n, 0);
let progress = 0, manual = 0, pending = false;

function pointAt(distance) {
  let remaining = distance;
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i]) {
      const u = clamp(remaining / lengths[i]);
      return [mix(track[i][0],track[i+1][0],u), mix(track[i][1],track[i+1][1],u)];
    }
    remaining -= lengths[i];
  }
  return track.at(-1);
}

function disc(x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle = fill; ctx.fill();
}

function drawPlate() {
  ctx.drawImage(plate, 0, 0, 1550, 815);
  const step = ease((progress - .93) / .045);
  const angle = (47 + step) * Math.PI / 30 - Math.PI / 2;
  ctx.save();
  ctx.translate(1265,402); ctx.rotate(angle);
  ctx.strokeStyle = '#efc77c'; ctx.lineWidth = 3.7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-15,0); ctx.lineTo(82,0); ctx.stroke();
  disc(0,0,6.5,'#eac780'); disc(0,0,2.2,'#49341e'); ctx.restore();

  const distance = clamp((progress - .32) / .52) * total;
  if (distance === 0 || progress > .91) return;
  ctx.save();
  // The copper disappears beneath the package and emerges at its output pin.
  ctx.beginPath(); ctx.rect(0,0,1550,815); ctx.rect(625,279,157,107); ctx.clip('evenodd');
  ctx.globalAlpha = 1 - ease((progress - .85) / .06);
  const tail = Math.max(0, distance - 92);
  const start = pointAt(tail);
  ctx.beginPath(); ctx.moveTo(...start);
  for (let d = tail + 3; d < distance; d += 3) ctx.lineTo(...pointAt(d));
  const head = pointAt(distance);
  ctx.lineTo(...head);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 3.6;
  ctx.shadowBlur = 10; ctx.shadowColor = '#ffbb55'; ctx.strokeStyle = '#ffd78d'; ctx.stroke();
  disc(...head,5.5,'#fff3ce'); ctx.restore();
}

function render() {
  pending = false;
  const w = bench.clientWidth, h = bench.clientHeight;
  const travel = journey.offsetHeight - h;
  progress = !reduced.matches && travel > 0 ? clamp(-journey.getBoundingClientRect().top / travel) : manual;
  const fade = ease((progress - .075) / .09);
  bench.style.setProperty('--cover', 1 - fade);
  bench.style.setProperty('--lift', (-18 * fade) + 'px');
  cover.inert = fade >= .99;
  const opacities = [
    ease((progress-.14)/.09) * (1-ease((progress-.44)/.095)),
    ease((progress-.51)/.08) * (1-ease((progress-.72)/.09)),
    ease((progress-.79)/.09)
  ];
  readings.forEach((article,i) => {
    article.style.opacity = opacities[i];
    article.setAttribute('aria-hidden', String(opacities[i] < .5));
  });
  const active = progress < .18 ? 0 : progress < .51 ? 1 : progress < .79 ? 2 : 3;
  stops.forEach((b,i) => b.setAttribute('aria-pressed', String(i === active)));
  if (!ctx || !plate.naturalWidth || !w || !h) return;
  bench.classList.add('ready');
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
  let index = 1;
  while (index < camera.length - 1 && camera[index][0] < progress) index++;
  const from = camera[index-1], to = camera[index];
  const u = ease((progress-from[0])/(to[0]-from[0]));
  const [x,y,zoom,tilt] = from.slice(1).map((v,i) => mix(v,to[i+1],u));
  const portrait = w <= 740;
  const scale = (portrait ? Math.max(w/795, h/1400) : Math.min(w/1430,h/750)) * zoom;
  const px = w * (portrait ? .55 : .74) + Math.sin(progress*Math.PI*2) * w * .035;
  const py = h * (portrait ? .635 : .518) + Math.sin(progress*Math.PI)*h*.025;
  const radius = Math.min(w*(portrait ? .262 : .15), h*(portrait ? .16 : .249));

  function drawAt(magnification) {
    ctx.save(); ctx.translate(px,py); ctx.rotate(tilt); ctx.scale(scale*magnification, scale*magnification);
    ctx.translate(-x,-y); drawPlate(); ctx.restore();
  }
  // A physical board has one clipped corner and casts a shadow on the bench.
  ctx.save(); ctx.translate(px,py); ctx.rotate(tilt); ctx.scale(scale,scale); ctx.translate(-x,-y);
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(1550,0); ctx.lineTo(1550,755); ctx.lineTo(1490,815); ctx.lineTo(0,815); ctx.closePath();
  ctx.shadowColor = '#040b08'; ctx.shadowBlur = 25; ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#947444'; ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#746b43'; ctx.lineWidth = 3; ctx.stroke(); ctx.clip(); drawPlate(); ctx.restore();

  // Reproject the same point under the glass; the signal stays registered as the loupe moves.
  ctx.save(); ctx.shadowBlur = 18; ctx.shadowOffsetY = 11; ctx.shadowColor = '#030a06cc';
  disc(px,py,radius+6,'#22281a'); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(px,py,radius,0,Math.PI*2); ctx.clip(); drawAt(1.85);
  // At the divider, open the loupe onto the die cutaway from the same film.
  const inside = ease((progress-.52)/.07) * (1-ease((progress-.69)/.075));
  if (inside > 0 && die.naturalWidth) {
    ctx.save(); ctx.beginPath(); ctx.arc(px,py,radius*inside,0,Math.PI*2); ctx.clip();
    const side = die.naturalHeight * .87;
    const sourceX = mix(die.naturalWidth*.11,die.naturalWidth*.19,ease((progress-.53)/.19));
    ctx.drawImage(die,sourceX,die.naturalHeight*.04,side,side,px-radius,py-radius,2*radius,2*radius);
    ctx.restore();
  }
  const glass = ctx.createRadialGradient(px-radius*.24,py-radius*.28,radius*.36,px,py,radius);
  glass.addColorStop(0,'#d6eed200'); glass.addColorStop(.83,'#9bb19810'); glass.addColorStop(1,'#10261e8c');
  disc(px,py,radius,glass); ctx.restore();
  const rim = ctx.createLinearGradient(px-radius,py-radius,px+radius,py+radius);
  [['#6d5638',0],['#e8cd9e',.24],['#725843',.47],['#ba9269',.73],['#4d432d',1]].forEach(([color,n])=>rim.addColorStop(n,color));
  ctx.beginPath(); ctx.arc(px,py,radius+3,0,Math.PI*2); ctx.strokeStyle=rim; ctx.lineWidth=5; ctx.stroke();
  ctx.beginPath(); ctx.arc(px,py,radius-2,0,Math.PI*2); ctx.strokeStyle='#dedac39c'; ctx.lineWidth=1; ctx.stroke();
}

function schedule() { if (!pending) { pending = true; requestAnimationFrame(render); } }
stops.forEach((b,i) => b.addEventListener('click', () => {
  manual = times[i];
  if (!reduced.matches) {
    const travel = journey.offsetHeight - bench.clientHeight;
    window.scrollTo(0, scrollY + journey.getBoundingClientRect().top + Math.max(0, travel) * manual);
  }
  schedule();
}));
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
plate.addEventListener('load',schedule);
die.addEventListener('load',schedule);
reduced.addEventListener('change',schedule);
schedule();
