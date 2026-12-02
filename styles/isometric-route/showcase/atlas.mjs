// Map coordinates and carrier poses come from the film's isometric stage.
const clamp = n => Math.max(0, Math.min(1, n));
const between = (n, a, b) => clamp((n - a) / (b - a));
const smooth = n => n * n * (3 - 2 * n);
const mix = (a, b, u) => a + (b - a) * u;

function locate(points, fraction) {
  const lengths = points.slice(1).map((p,i) => Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
  let distance = clamp(fraction) * lengths.reduce((a,b) => a+b,0);
  for (let i=0; i<lengths.length; i++) {
    if (distance <= lengths[i] || i === lengths.length-1) {
      const u = clamp(distance/lengths[i]);
      return {point:[mix(points[i][0],points[i+1][0],u),mix(points[i][1],points[i+1][1],u)], past:points.slice(0,i+1)};
    }
    distance -= lengths[i];
  }
}

export async function createAtlas(canvas, route) {
  const urls = ['art/island.webp','art/carriers.webp','art/postcard.webp','art/sun.webp'];
  const [island, carriers, postcard, sun] = await Promise.all(urls.map(async src => {
    const image = new Image(); image.src = src; await image.decode(); return image;
  }));
  const g = canvas.getContext('2d');
  const project = ([x,y]) => [1200+(x-y)*Math.cos(Math.PI/6)*15,760+(x+y)*7.5];
  const roadEnd = locate(route.road,.772).point;
  const legs = [
    {start:0,end:.36, path:[...locate(route.road,.772).past,roadEnd]},
    {start:.36,end:.52, path:[roadEnd,[-19,16],[-15,16.4],[-10.5,14],route.water[0]]},
    {start:.52,end:.81, path:route.water},
    {start:.81,end:1, path:[route.water.at(-1),...route.walk]}
  ];
  // A small rest at dispatch, a push toward the mailbag, then a pull back to the whole island.
  const shots=[[0,1,0],[.12,1.32,.42],[.36,1.8,.81],[.52,1.85,.82],[.69,2.13,.91],[.81,1.93,.82],[.93,1.75,.76],[1,1.02,.12]];
  function stroke(points,map,style,width,dash) {
    g.strokeStyle=style;g.lineWidth=width;g.setLineDash(dash);g.lineJoin='round';g.lineCap='round';
    g.beginPath();points.forEach((p,i)=>{const [x,y]=map(p);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();g.setLineDash([]);
  }
  function render(progress, label) {
    const box=canvas.getBoundingClientRect(),w=box.width,h=box.height;
    if(!w||!h)return;
    const ratio=Math.min(window.devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    g.setTransform(ratio,0,0,ratio,0,0); g.clearRect(0,0,w,h);
    const leg=legs.find(l=>progress<=l.end)||legs.at(-1), u=between(progress,leg.start,leg.end);
    const current=locate(leg.path,u), pin=project(current.point);
    const j=shots.findIndex(k=>k[0]>=progress);
    const a=shots[Math.max(0,j-1)],b=shots[j<0?shots.length-1:j],f=a===b?0:smooth(between(progress,a[0],b[0]));
    const zoom=mix(a[1],b[1],f),follow=mix(a[2],b[2],f);
    const s=Math.min(w/2230,h/1390)*zoom, ox=w*.5-s*mix(1200,pin[0],follow), oy=h*.53-s*mix(760,pin[1],follow);
    const map=p=>{const [x,y]=project(p);return [ox+x*s,oy+y*s];};
    g.drawImage(island,ox,oy,island.width*s,island.height*s);
    const visited=[...legs.slice(0,legs.indexOf(leg)).flatMap(l=>l.path),...current.past,current.point];
    const full=legs.flatMap(l=>l.path);
    stroke(full,map,'rgba(68,70,46,.63)',Math.max(1,w/800),[1.6,4]);
    if(progress>0){
      stroke(visited,map,'rgba(255,243,215,.92)',Math.max(2.8,w/238),[]);
      stroke(visited,map,'#a34030',Math.max(1.4,w/430),[]);
    }
    function vehicle(index,pos){
      const [x,y]=map(pos),size=240*15/25*s;
      g.drawImage(carriers,index%8*240,Math.floor(index/8)*240,240,240,x-size/2,y-size/2,size,size);
    }
    const truck=clamp(progress/.36),boat=between(progress,.52,.81);
    // The film poses use eased time. Invert that curve to choose the matching orientation.
    function pose(x){return Math.round((.5-Math.sin(Math.asin(1-2*x)/3))*15);}
    vehicle(pose(truck),locate(legs[0].path,truck).point);
    vehicle(16+pose(boat),locate(route.water,boat).point);
    const [cx,cy]=map(current.point), r=Math.max(5,w/112);
    g.strokeStyle='#fdf1d0';g.lineWidth=3.5;g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.stroke();
    g.strokeStyle='#973b2a';g.lineWidth=1.6;g.stroke();
    const elbow=Math.min(h*.11,38), offset= cx > w*.60 ? -1:1;
    const end=cx+offset*(elbow+6),top=cy-r-elbow;
    g.beginPath();g.moveTo(cx,cy-r);g.lineTo(cx,cy-r-5);g.lineTo(end,top);g.lineTo(end+offset*15,top);g.stroke();
    g.font='600 '+Math.max(10,Math.min(13,w/48))+'px Jost, sans-serif';g.textAlign=offset>0?'left':'right';g.textBaseline='middle';
    const tw=g.measureText(label).width,tx=end+offset*17;
    g.fillStyle='#f9efd9';g.fillRect(offset>0?tx-2:tx-tw-2,top-8,tw+4,16);g.fillStyle='#513d32';g.fillText(label,tx,top);
    // At delivery the same postcard turns over, revealing the child's drawing.
    if(progress>.90){
      const open=smooth(between(progress,.90,.965)),turn=smooth(between(progress,.95,1));
      const cardW=Math.min(w*.30,180),cardH=cardW*430/720;
      g.save();g.translate(w*.22,h+cardH*.6-open*(cardH*.95+h*.07));g.rotate(-.12);
      g.scale(Math.max(.015,Math.abs(Math.cos(turn*Math.PI))),1);
      g.shadowColor='#46382066';g.shadowBlur=8;g.shadowOffsetY=4;
      g.drawImage(turn>.5?sun:postcard,-cardW/2,-cardH/2,cardW,cardH);g.restore();
    }
  }
  return render;
}
