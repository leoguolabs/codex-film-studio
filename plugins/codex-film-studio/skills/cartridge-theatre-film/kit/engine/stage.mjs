import { FB, W, H, LUT, bayer, clamp, mosaic } from './px.js';
import { text, textW } from './font.js';

export function polygon(fb, points, color) {
  const minY = Math.max(0, Math.ceil(Math.min(...points.map(p => p[1]))));
  const maxY = Math.min(fb.h - 1, Math.floor(Math.max(...points.map(p => p[1]))));
  for (let y = minY; y <= maxY; y++) {
    const hits = [];
    for (let i = 0; i < points.length; i++) {
      const [x0,y0] = points[i], [x1,y1] = points[(i+1)%points.length];
      if ((y0 <= y && y < y1) || (y1 <= y && y < y0)) hits.push(x0+(y-y0)*(x1-x0)/(y1-y0));
    }
    hits.sort((a,b)=>a-b);
    for (let i=0; i+1<hits.length; i+=2) fb.hline(Math.ceil(hits[i]),Math.floor(hits[i+1]),y,color);
  }
}
export function ellipse(fb,x,y,rx,ry,col) {
  for(let j=-Math.floor(ry); j<=ry; j++){
    const width=Math.round(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));
    fb.hline(x-width,x+width,y+j,col);
  }
}
export function doubleGrid(low, fb) {
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)fb.d[y*W+x]=low.d[(y>>1)*low.w+(x>>1)];
}
export function centered(fb,s,y,col,scale=1,shadow=null) {
  text(fb,s,Math.round((fb.w-textW(s,scale))/2),y,col,shadow,scale);
}
// Draw the current scene and all text before calling this final palette pass.
// radius is measured from the given focus in native pixels. Use it on a motivated beat.
export function expose(fb, options={}) {
  const {palette='full', flood, block=1, twist=0, flash=0} = options;
  const lut=LUT[palette], dest=new Uint32Array(W*H);
  if(!lut) throw new Error('Unknown palette '+palette);
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
    let j=i;
    if(twist){
      const dx=x-W/2,dy=y-H/2,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx)+twist*clamp(1-r/190,0,1);
      const sx=clamp(Math.round(W/2+r*Math.cos(a)),0,W-1),sy=clamp(Math.round(H/2+r*Math.sin(a)),0,H-1);
      j=sy*W+sx;
    }
    const second=flood && Math.hypot(x-flood.x,y-flood.y) < flood.radius+(bayer(x,y)-.5)*14;
    dest[i]=flash>bayer(x,y)?0xffffffff:(second?LUT[flood.to]:lut)[fb.d[j]];
  }
  for(const region of options.regions || []){
    const table=LUT[region.palette];
    for(let y=Math.max(0,region.y);y<Math.min(H,region.y+region.h);y++)
      for(let x=Math.max(0,region.x);x<Math.min(W,region.x+region.w);x++){
        const i=y*W+x;dest[i]=table[fb.d[i]];
      }
  }
  mosaic(dest,Math.max(1,Math.round(block)));
  return Buffer.from(dest.buffer);
}
export {FB};
