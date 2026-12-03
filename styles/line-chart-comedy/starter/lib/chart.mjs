// Data geometry never moves to resolve label collisions. Missing values create gaps.
export function seriesPath(series,domain,bounds,progress=1){
  const {x:[xmin,xmax],y:[ymin,ymax]}=domain;
  if(!(xmax>xmin&&ymax>ymin))throw Error('Chart domains must increase');
  const cutoff=xmin+(xmax-xmin)*Math.max(0,Math.min(1,progress));let previous=-Infinity;
  const output=[];
  const xy=(x,y)=>[bounds.x+(x-xmin)/(xmax-xmin)*bounds.width,bounds.y+bounds.height-(y-ymin)/(ymax-ymin)*bounds.height];
  let prev=null;
  for(const [x,y] of series){
    if(!Number.isFinite(x)||x<=previous||y!==null&&!Number.isFinite(y))throw Error('Invalid or unsorted observations');previous=x;
    if(x<=cutoff)output.push(y===null?null:xy(x,y));
    else if(prev&&prev[0]<cutoff&&prev[1]!==null&&y!==null){
      const u=(cutoff-prev[0])/(x-prev[0]);output.push(xy(cutoff,prev[1]+u*(y-prev[1])));
    }
    prev=[x,y];
  }
  return output;
}
// Two tokens sharing a time cursor separate sideways as they approach a crossing.
export function pairedTokenOffsets(y1, y2, spacing) {
  if (![y1, y2, spacing].every(Number.isFinite) || spacing < 0) {
    throw Error('Token coordinates and nonnegative spacing must be finite');
  }
  const dy = Math.abs(y1 - y2);
  if (dy >= spacing) return [0, 0];
  const offset = Math.sqrt(spacing ** 2 - dy ** 2) / 2;
  return [-offset, offset];
}

export function drawChart(c,chart,progress){
  const {bounds:b,domain,series}=chart;
  if (chart.drawCard !== false) {
    c.fillStyle='#fff';c.strokeStyle='#d9dfe7';c.lineWidth=2;c.beginPath();c.roundRect(b.x-40,b.y-45,b.width+80,b.height+100,18);c.fill();c.stroke();
  }
  c.strokeStyle='#e3e7ec';c.lineWidth=1;
  for(let i=0;i<=5;i++){let y=b.y+b.height*i/5;c.beginPath();c.moveTo(b.x,y);c.lineTo(b.x+b.width,y);c.stroke();}
  const fraction = Math.max(0, Math.min(1, progress));
  const [start, end] = domain.x;
  const time = start + (end - start) * fraction;
  if (chart.drawCursor !== false) {
    const x = b.x + b.width * fraction;
    c.save();
    c.strokeStyle='#b3bbc1';c.setLineDash([3, 5]);
    c.beginPath();c.moveTo(x,b.y);c.lineTo(x,b.y+b.height);c.stroke();
    const label = chart.cursorLabel ?? String(Number(time.toFixed(1)));
    c.font='14px monospace';c.textAlign='center';c.textBaseline='middle';
    const w=c.measureText(label).width+12;
    c.fillStyle='#293239';c.fillRect(x-w/2,b.y-22,w,19);
    c.fillStyle='#fff';c.fillText(label,x,b.y-12);
    c.restore();
  }
  for(const item of series){let active=false,last=null;c.strokeStyle=item.color;c.lineWidth=3;c.beginPath();
    for(const p of seriesPath(item.values,domain,b,progress)){if(!p){active=false;continue;}if(active)c.lineTo(...p);else c.moveTo(...p);active=true;last=p;}c.stroke();
    if (chart.drawObservations !== false) {
      c.fillStyle = item.color;
      for (const [x, y] of item.values) {
        if (x > time) break;
        if (y === null) continue;
        const px = b.x + (x - start) / (end - start) * b.width;
        const py = b.y + (domain.y[1] - y) / (domain.y[1] - domain.y[0]) * b.height;
        c.beginPath();c.arc(px,py,2,0,Math.PI*2);c.fill();
      }
    }
    if(last){
      c.save();c.translate(...last);const r=item.expression?12:6;
      c.fillStyle=item.color;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
      if(item.expression){
        c.fillStyle='#fff';for(const x of [-4,4]){c.beginPath();c.ellipse(x,-3,3,4,0,0,Math.PI*2);c.fill();}
        c.fillStyle='#182531';for(const x of [-4,4]){c.beginPath();c.arc(x,-2,1.5,0,Math.PI*2);c.fill();}
        c.beginPath();if(item.expression==='shock'){c.ellipse(0,5,3,4,0,0,Math.PI*2);c.fill();}else{c.arc(0,2,5,0,Math.PI);c.strokeStyle='#182531';c.lineWidth=1.5;c.stroke();}
      }
      if(item.label){c.fillStyle=item.color;c.font='15px sans-serif';c.textAlign='left';c.fillText(item.label,18,4);}
      c.restore();
    }}
}
