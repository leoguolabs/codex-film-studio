import {printedPlate, caseHeadline, caseCaption} from './print.mjs';
import {polygon, renderMaterialLayers} from '../tools/runtime/layers.mjs';

function screen(ctx, layer, profile) {
  const {points, pitch = 12} = layer;
  if (!Number.isFinite(pitch) || pitch < 2) throw Error('screen.pitch must be at least 2 pixels');
  polygon(ctx, points, layer.fill ?? profile.accent, layer.stroke ?? profile.ink, layer.width ?? 4);
  ctx.clip();
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  const left = Math.min(...xs), top = Math.min(...ys);
  const right = Math.max(...xs), bottom = Math.max(...ys);
  ctx.fillStyle = layer.ink ?? profile.ink;
  ctx.beginPath();
  for (let row = 0, y = top; y <= bottom + pitch; row++, y += pitch) {
    const radius = pitch * (.09 + .31 * (y - top) / Math.max(1, bottom - top));
    for (let x = left - (row % 2) * pitch / 2; x <= right + pitch; x += pitch) {
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }
  }
  ctx.fill();
}

function stamp(ctx, layer, state) {
  const {text, size = 36, contactFrame = 0} = layer;
  if (!text || !(size > 0) || !Number.isInteger(contactFrame) || contactFrame < 0)
    throw Error('stamp needs text, a positive size and a nonnegative local contactFrame');
  const t = (state.localFrame - contactFrame) / state.plan.fps;
  ctx.font = `600 ${size}px "Jost"`;
  const plateWidth = ctx.measureText(text).width + size * .9;
  // The moving block and the dry impression share one point of contact.
  if (layer.tool && t >= -.24 && t < .20) {
    const travel = size * 2.3 * (t < 0 ? Math.min(1, -t/.24)**1.6 : Math.min(1,t/.20)**.65);
    ctx.save();ctx.translate(0,-travel);
    ctx.fillStyle='#8d5847';ctx.strokeStyle='#272539';ctx.lineWidth=size*.065;
    ctx.beginPath();ctx.roundRect(-plateWidth*.55,-size*1.27,plateWidth*1.1,size*.36,size*.09);ctx.fill();ctx.stroke();
    ctx.fillStyle='#292b41';ctx.fillRect(-plateWidth*.53,-size*.94,plateWidth*1.06,size*.14);
    ctx.beginPath();ctx.roundRect(-size*.19,-size*1.63,size*.38,size*.43,size*.07);ctx.fill();ctx.stroke();
    ctx.fillStyle='#b97f55';ctx.beginPath();ctx.ellipse(0,-size*1.76,size*.50,size*.31,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.restore();
  }
  if (t < 0) return;
  const bounce = .13 * Math.exp(-t * 15) * Math.cos(t * 36);
  ctx.scale(1 + bounce, 1 - bounce);
  ctx.font = `600 ${size}px "Jost"`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const width = ctx.measureText(text).width + size * .9;
  ctx.fillStyle = ctx.strokeStyle = layer.ink ?? '#b92748';
  ctx.lineWidth = size * .1;
  ctx.beginPath();ctx.roundRect(-width/2,-size*.8,width,size*1.6,size*.16);ctx.stroke();
  ctx.lineWidth=size*.022;ctx.beginPath();ctx.roundRect(-width/2+size*.11,-size*.69,width-size*.22,size*1.38,size*.09);ctx.stroke();
  ctx.fillText(text, 0, 0);
}

function draw(ctx, layer, state) {
  if (layer.type === 'case-paper') return printedPlate(ctx,state,layer.plate);
  if (layer.type === 'print-grain') return printedPlate(ctx,state,'grain');
  if (layer.type === 'case-headline') return caseHeadline(ctx,layer,state);
  if (layer.type === 'case-caption') return caseCaption(ctx,layer,state);
  if (layer.type === 'dot-wipe') {
    const {contactFrame=0, duration=12, pitch=state.plan.width*.021, ink=state.profile.ink} = layer;
    if (!Number.isFinite(duration) || duration<=0 || !Number.isFinite(pitch) || pitch<2) throw Error('dot-wipe needs positive duration and pitch >= 2');
    const delta=Math.abs(state.localFrame-contactFrame)/(duration/2);
    if (delta>=1) return;
    if (!delta) {ctx.fillStyle=ink;ctx.fillRect(0,0,state.plan.width,state.plan.height);return;}
    const radius=pitch*.76*(1-delta);
    ctx.fillStyle=ink;ctx.beginPath();
    for(let y=0;y<=state.plan.height+pitch;y+=pitch) {
      for(let x=0;x<=state.plan.width+pitch;x+=pitch) {ctx.moveTo(x+radius,y);ctx.arc(x,y,radius,0,Math.PI*2);}
    }
    ctx.fill();return;
  }
  if (layer.type === 'screen') return screen(ctx, layer, state.profile);
  if (layer.type === 'stamp') return stamp(ctx, layer, state);
  throw Error(`Unknown dossier layer: ${layer.type}`);
}

export function materialStudy() {
  return [
    {type: 'screen', x: 82, y: 70, points: [[0, 0], [300, -12], [350, 130], [28, 170]],
      pitch: 10, motion: {from: [72, 80], to: [104, 72]}},
    {type: 'stamp', x: 462, y: 226, rotation: -.12, text: 'A / 01', contactFrame: 14}
  ];
}

export const drawStyle = (ctx, state) => renderMaterialLayers(ctx, state, materialStudy, draw);
