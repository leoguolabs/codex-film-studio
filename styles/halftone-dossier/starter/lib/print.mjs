// Build each plate once at delivery resolution so the dot screen stays registered.
const plates = new Map();

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function printedPlate(c, state, mode = 'cream') {
  if (!['cream', 'cobalt', 'navy', 'grain'].includes(mode)) throw Error('Unknown paper plate');
  const {width: w, height: h} = state.plan;
  const key = [mode, w, h].join('/');
  if (!plates.has(key)) {
    const plate = state.createCanvas(w,h);
    const g = plate.getContext('2d');
    const rand = randomSequence(7201);
    if (mode === 'grain') {
      const im = g.createImageData(w,h);
      for (let i=0; i<im.data.length; i+=4) {
        const pale = rand() > .42;
        im.data[i] = pale ? 251 : 54; im.data[i+1] = pale ? 241 : 44; im.data[i+2] = pale ? 208 : 53;
        im.data[i+3] = Math.floor(rand() * (pale ? 23 : 17));
      }
      g.putImageData(im,0,0);
      g.fillStyle='rgba(255,246,222,.37)';
      for(let i=0;i<w*h/1450;i++) g.fillRect(rand()*w,rand()*h,Math.max(1,w/1200),Math.max(1,h/850));
    } else {
      const dark = mode !== 'cream';
      g.fillStyle = dark ? (mode === 'cobalt' ? '#2d52c2' : '#303550') : '#f4ecdb';
      g.fillRect(0,0,w,h);
      for (let i=0;i<200;i++) {
        const x=rand()*w, y=rand()*h, r=(.02+rand()*.12)*w;
        const wash=g.createRadialGradient(x,y,0,x,y,r);
        wash.addColorStop(0,dark?'rgba(9,12,49,.055)':'rgba(136,103,67,.045)');
        wash.addColorStop(1,'rgba(125,101,73,0)');
        g.fillStyle=wash;g.fillRect(x-r,y-r,2*r,2*r);
      }
      const pitch = Math.max(4,w*.0105);
      for (let plateIndex=0;plateIndex<2;plateIndex++) {
        const angle=plateIndex ? .37 : -.24, cs=Math.cos(angle),sn=Math.sin(angle);
        g.fillStyle=dark?(plateIndex?'rgba(9,20,70,.55)':'rgba(22,26,64,.48)'):(plateIndex?'rgba(56,70,123,.62)':'rgba(176,86,121,.50)');
        g.beginPath();
        for(let v=-w;v<w+h;v+=pitch) for(let u=-h;u<w+h;u+=pitch) {
          const x=u*cs-v*sn,y=u*sn+v*cs;
          if(x<-pitch||y<-pitch||x>w+pitch||y>h+pitch) continue;
          const dx=plateIndex ? (x/w-1.04)/.62 : (x/w+.13)/.48;
          const dy=plateIndex ? (y/h-.46)/1.15 : (y/h-.87)/.86;
          const field=Math.max(0,1-Math.sqrt(dx*dx+dy*dy));
          const r=pitch*(.025+.51*field)*(1+.10*(rand()-.5));
          if(r<.5) continue;
          g.moveTo(x+r,y);g.arc(x,y,r,0,Math.PI*2);
        }
        g.fill();
      }
      g.fillStyle=dark?'rgba(8,12,34,.13)':'rgba(116,87,70,.09)';g.fillRect(w*.502,0,Math.max(1,w*.0013),h);
      g.fillStyle='rgba(255,244,223,.12)';g.fillRect(w*.502+w*.0013,0,Math.max(1,w*.001),h);
    }
    plates.set(key,plate);
  }
  c.drawImage(plates.get(key),0,0);
}

export function caseHeadline(c, layer, state) {
  const {text, size=54, delay=0, dark=false} = layer;
  if (typeof text!=='string' || !text || !(size>0)) throw Error('case-headline needs text and size');
  const frame=state.localFrame-delay;
  if (frame<0) return;
  c.font=`700 ${size}px "Bodoni Moda"`;c.textBaseline='alphabetic';c.textAlign='left';
  const letters=Array.from(text);let prefix='';
  for (let i=0;i<letters.length;i++) {
    const t=Math.min(1,Math.max(0,(frame-i*state.plan.fps*.014)/(state.plan.fps*.18)));
    if(t>0) {
      const x=c.measureText(prefix).width,y=(1-t)*(1-t)*size*.3;
      c.globalAlpha=t;c.fillStyle=dark?'#101d60':'#d96891';c.fillText(letters[i],x+size*.047,y+size*.055);
      c.fillStyle=dark?'#faf0dc':'#222339';c.fillText(letters[i],x,y);
    }
    prefix+=letters[i];
  }
}

export function caseCaption(c, layer, state) {
  const {text, emphasis, size=state.plan.height*.031}=layer;
  if (typeof text!=='string' || !text || !(size>0)) throw Error('case-caption needs text and size');
  const mark=emphasis ? text.indexOf(emphasis) : -1;
  if (emphasis && mark<0) throw Error('Caption emphasis must occur in its text');
  c.font=`600 ${size}px "Jost"`;c.textAlign='left';c.textBaseline='middle';
  const width=c.measureText(text).width, left=-width/2, pad=size*.75, height=size*1.62;
  if(width+pad*2>state.plan.width*.94) throw Error('Split the caption into shorter phrases');
  for(const [offset,color] of [[size*.13,'#cc738f'],[0,'#202238']]) {
    c.fillStyle=color;c.beginPath();c.roundRect(left-pad+offset,-height/2+offset,width+2*pad,height,size*.27);c.fill();
  }
  c.fillStyle='#f4efdf';c.fillText(text,left,0);
  if(mark>=0){c.fillStyle='#ffce42';c.fillText(emphasis,left+c.measureText(text.slice(0,mark)).width,0);}
}
