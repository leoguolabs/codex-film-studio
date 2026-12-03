const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
function ease(n) { const t = clamp(n); return t * t * (3 - 2 * t); }
const phase = (p, a, b) => ease((p - a) / (b - a));

// The recorder's accelerated flood and ebb, projected into successive water lines.
function tidalMark(t) { return .94 * phase(t, .13, .55) - .77 * phase(t, .6, .94); }

export function exposePrint() {
  const journey = document.querySelector('.journey');
  const pin = document.querySelector('#pinned');
  const canvas = document.querySelector('#tidelines');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const positions = Array.from(document.querySelectorAll('[data-position]'));
  let width = 1, height = 1, pending = false, manual = 0, last = -1;

  function drawWater(p, fade) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    if (fade < .005) return;
    const narrow = window.innerWidth <= 760;
    const start = width * (narrow ? -.12 : .335);
    const length = width * (narrow ? 1.28 : .77);
    const floor = height * (narrow ? .66 : .65);
    const lift = phase(p, 0, .49);
    const amplitude = height * (narrow ? .073 : .056);
    const phases = narrow ? 14 : 23;
    const wash = ctx.createLinearGradient(start,0,start+length,0);
    wash.addColorStop(0,'rgba(204,229,220,0)');
    wash.addColorStop(.15,'rgba(204,229,220,.82)');
    wash.addColorStop(.55,'rgba(218,237,224,1)');
    wash.addColorStop(1,'rgba(204,229,220,.66)');
    ctx.strokeStyle=wash;
    ctx.lineCap = 'round';
    for (let i=0; i<phases; i++) {
      const layer = i/(phases-1);
      const alpha = i===0 ? .86 : .14 + (1-layer)*.31;
      ctx.globalAlpha = fade*alpha;
      ctx.lineWidth = i===0 ? 1.15 : .55;
      ctx.beginPath();
      for (let j=0; j<=150; j++) {
        const t=j/150;
        const drift = t + lift*.155 + layer*.019;
        const crest = tidalMark(drift);
        const surge = Math.sin(Math.PI*2*(t*1.31 - .13 + layer*.18 + lift*.06));
        const ripple = Math.sin(Math.PI*2*(t*2.12 + .28*layer - lift*.10));
        const envelope = Math.sin(Math.PI*t)**.64;
        const x=start+t*length;
        const y=floor+height*(narrow?.15:.128)*layer + amplitude*envelope*(surge*.54 + ripple*.5 - crest*.72) - lift*height*.025;
        if(j===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha=1;
    const tracing=phase(p,.015,.48);
    if (tracing > 0 && tracing < 1) {
      const progress=.12+.75*tracing;
      const tracePoint=t=>{
        const drift=t+lift*.155, surge=Math.sin(Math.PI*2*(t*1.31-.13+lift*.06));
        const ripple=Math.sin(Math.PI*2*(t*2.12-lift*.10));
        return [start+t*length, floor+amplitude*Math.sin(Math.PI*t)**.64*(surge*.54+ripple*.5-tidalMark(drift)*.72)-lift*height*.025];
      };
      ctx.beginPath();
      for(let j=0;j<=80;j++){
        const [x,y]=tracePoint(.12+(progress-.12)*j/80);
        if(j===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.strokeStyle='rgba(239,240,216,.88)';ctx.lineWidth=1.4;ctx.stroke();
      const [x,y]=tracePoint(progress);
      ctx.beginPath();ctx.arc(x,y,2.6,0,Math.PI*2);ctx.fillStyle='#fbefd2';ctx.fill();
    }
  }
  function paint(force=false) {
    pending=false;
    const distance = Math.max(journey.offsetHeight-pin.offsetHeight,1);
    const p = reduced.matches ? manual : clamp(-journey.getBoundingClientRect().top/distance);
    if (p===last && !force) return;
    last=p;
    const lift=phase(p,0,.48), turn=phase(p,.46,.735), board=phase(p,.52,.93);
    const tideType=1-phase(p,.43,.54), mothType=phase(p,.54,.67);
    const edge=120-turn*150;
    const style=pin.style;
    for(const [key,value] of Object.entries({'--p':p,'--lift':lift,'--board':board,'--light':phase(p,.58,.96),'--tide-opacity':1-phase(p,.56,.72),'--moth-opacity':phase(p,.47,.62),'--tide-type':tideType,'--moth-type':mothType,'--tide-shift':-8*(1-tideType)+'px','--moth-shift':9*(1-mothType)+'px','--blade-pos':edge+'%','--blade-opacity':Math.sin(Math.PI*turn)*.91})) style.setProperty(key,value);
    const mothMask='polygon('+edge+'% 0, 115% 0, 115% 100%, '+(edge-12)+'% 100%)';
    const tideMask='polygon(-15% 0, '+edge+'% 0, '+(edge-12)+'% 100%, -15% 100%)';
    pin.querySelector('.moth-art').style.clipPath=mothMask;
    pin.querySelector('.tide-art').style.clipPath=tideMask;
    const second=p>=.545;
    const english=document.documentElement.lang==='en';
    document.querySelector('#page-title').setAttribute('aria-label',second ? (english?'Inkless wings':'无墨之翼') : (english?'Paper tides':'纸上潮汐'));
    pin.querySelectorAll('.tide-title').forEach(el=>el.setAttribute('aria-hidden',String(second)));
    pin.querySelectorAll('.moth-title').forEach(el=>el.setAttribute('aria-hidden',String(!second)));
    positions.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.position==='moth')===second)));
    drawWater(p,1-turn);
  }
  function request() { if(!pending){ pending=true; requestAnimationFrame(()=>paint()); } }
  function resize() {
    const rect=canvas.getBoundingClientRect();
    width=Math.max(1,rect.width);height=Math.max(1,rect.height);
    const density=Math.min(window.devicePixelRatio || 1,1.6);
    canvas.width=Math.round(width*density);canvas.height=Math.round(height*density);
    ctx?.setTransform(density,0,0,density,0,0);
    paint(true);
  }
  positions.forEach(button=>button.addEventListener('click',()=>{
    const point=button.dataset.position==='moth'?.93:0;
    if(reduced.matches){manual=point;paint(true);return;}
    window.scrollTo({top:scrollY+journey.getBoundingClientRect().top+point*(journey.offsetHeight-pin.offsetHeight),behavior:'smooth'});
  }));
  addEventListener('scroll',request,{passive:true});
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('printlanguage',()=>paint(true));
  reduced.addEventListener('change',()=>{manual=last>=.545?.93:0;resize();});
  resize();
}
