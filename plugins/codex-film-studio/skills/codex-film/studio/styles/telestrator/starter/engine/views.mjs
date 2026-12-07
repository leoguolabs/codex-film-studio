// Source crops use [x, y, width, height]. Annotations use original camera pixels.
export function cameraView(source, destination, {zoom=1, focus}={}) {
  const [sx,sy,sw,sh]=source, [x,y,w,h]=destination;
  if (![...source,...destination,zoom].every(Number.isFinite) || Math.min(sw,sh,w,h)<=0 || zoom<1)
    throw new RangeError('Camera crops and screens need positive dimensions and zoom >= 1');
  const size=Math.max(w/sw,h/sh)*zoom, cw=w/size, ch=h/size;
  const [cx,cy]=focus??[sx+sw/2,sy+sh/2];
  const left=Math.max(sx,Math.min(cx-cw/2,sx+sw-cw));
  const top=Math.max(sy,Math.min(cy-ch/2,sy+sh-ch));
  return {
    crop:[left,top,cw,ch], destination,
    point:([px,py])=>[x+(px-left)*size,y+(py-top)*size],
    inside:([px,py])=>left<=px && px<left+cw && top<=py && py<top+ch,
    paint(ctx,image) {ctx.drawImage(image,left,top,cw,ch,x,y,w,h);}
  };
}

// A projective map determined by four non-collinear, corresponding ground marks.
export function planeMap(from,to) {
  if (from.length!==4 || to.length!==4) throw new RangeError('Supply four matching corners');
  const a=[];
  for(let j=0;j<4;j++){
    const [x,y]=from[j], [u,v]=to[j];
    a.push([x,y,1,0,0,0,-u*x,-u*y,u], [0,0,0,x,y,1,-v*x,-v*y,v]);
  }
  for(let col=0;col<8;col++){
    let best=col;
    for(let j=col+1;j<8;j++) if(Math.abs(a[j][col])>Math.abs(a[best][col])) best=j;
    if(Math.abs(a[best][col])<1e-10) throw new RangeError('Ground marks do not determine a plane');
    [a[col],a[best]]=[a[best],a[col]];
    const divisor=a[col][col];
    for(let k=col;k<=8;k++) a[col][k]/=divisor;
    for(let j=0;j<8;j++) if(j!==col){
      const f=a[j][col];
      for(let k=col;k<=8;k++) a[j][k]-=f*a[col][k];
    }
  }
  const h=a.map(row=>row[8]);
  return ([x,y])=>{
    const w=h[6]*x+h[7]*y+1;
    if(Math.abs(w)<1e-10) throw new RangeError('Source point projects to infinity');
    return [(h[0]*x+h[1]*y+h[2])/w,(h[3]*x+h[4]*y+h[5])/w];
  };
}

function triangle(ctx,image,src,dst) {
  const [[ax,ay],[bx,by],[cx,cy]]=src, [[p,q],[r,s],[t,u]]=dst;
  const x1=bx-ax,y1=by-ay,x2=cx-ax,y2=cy-ay,det=x1*y2-y1*x2;
  const a=((r-p)*y2-(t-p)*y1)/det,b=((s-q)*y2-(u-q)*y1)/det;
  const c=((t-p)*x1-(r-p)*x2)/det,d=((u-q)*x1-(s-q)*x2)/det;
  ctx.save();ctx.beginPath();ctx.moveTo(p,q);ctx.lineTo(r,s);ctx.lineTo(t,u);ctx.closePath();ctx.clip();
  ctx.transform(a,b,c,d,p-a*ax-c*ay,q-b*ax-d*ay);ctx.drawImage(image,0,0);ctx.restore();
}

export function paintPlane(ctx,image,corners,map,divisions=6) {
  if (!Number.isInteger(divisions) || divisions<1) throw new RangeError('Use a positive mesh size');
  const source=planeMap([[0,0],[1,0],[1,1],[0,1]],corners),grid=[];
  for(let y=0;y<=divisions;y++){
    const row=[];
    for(let x=0;x<=divisions;x++){
      const p=source([x/divisions,y/divisions]);
      row.push({source:p,dest:map(p)});
    }
    grid.push(row);
  }
  for(let y=0;y<divisions;y++) for(let x=0;x<divisions;x++){
    const top=grid[y],bottom=grid[y+1];
    for(const tri of [[top[x],top[x+1],bottom[x+1]],[top[x],bottom[x+1],bottom[x]]])
      triangle(ctx,image,tri.map(p=>p.source),tri.map(p=>p.dest));
  }
}
