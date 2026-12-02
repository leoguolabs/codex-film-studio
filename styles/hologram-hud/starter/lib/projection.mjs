export function projectHudPoint([x,y,z], yaw=0, pitch=.25) {
  const horizontal=x*Math.cos(yaw)-z*Math.sin(yaw);
  const depth=x*Math.sin(yaw)+z*Math.cos(yaw);
  return [horizontal,y*Math.cos(pitch)-depth*Math.sin(pitch),y*Math.sin(pitch)+depth*Math.cos(pitch)];
}

// Clip a wire against the moving scanner in model space, before either camera rotation.
export function scanEdge(a,b,axis,cut,reverse=false) {
  const direction=reverse?-1:1;
  const da=(a[axis]-cut)*direction, db=(b[axis]-cut)*direction;
  if(da>0 && db>0)return null;
  if(da<=0 && db<=0)return [a,b];
  const t=da/(da-db),hit=a.map((v,i)=>v+(b[i]-v)*t);
  return da>0?[hit,b]:[a,hit];
}

export function scanState(scan,frame) {
  const {axis='y',range,startFrame,endFrame}=scan;
  if (!['x','y','z'].includes(axis) || !Array.isArray(range) || range.length !== 2 ||
      !range.every(Number.isFinite) || range[0]===range[1] ||
      !Number.isInteger(startFrame) || !Number.isInteger(endFrame) || endFrame<=startFrame)
    throw Error('A world scan needs an axis, nonempty range and increasing integer frame interval');
  const t=Math.max(0,Math.min(1,(frame-startFrame)/(endFrame-startFrame)));
  return {axis:['x','y','z'].indexOf(axis),cut:range[0]+(range[1]-range[0])*t,reverse:range[1]<range[0],active:frame>=startFrame,complete:t===1};
}

// Use the measured signal, including counterexamples in the hold window, to time the lock.
export function firstStableFrame(samples,{target,tolerance,holdFrames,startFrame=0}) {
  if(!Array.isArray(samples)||!samples.every(Number.isFinite)||!Number.isFinite(target)||
      !Number.isFinite(tolerance)||tolerance<0||!Number.isInteger(holdFrames)||holdFrames<1||
      !Number.isInteger(startFrame)||startFrame<0)throw Error('Invalid samples, target, tolerance or hold interval');
  let held=0;
  for(let frame=startFrame;frame<samples.length;frame++){
    held=Math.abs(samples[frame]-target)<=tolerance?held+1:0;
    if(held>=holdFrames)return frame;
  }
  return null;
}
