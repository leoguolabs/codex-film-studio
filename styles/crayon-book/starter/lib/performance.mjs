// Interpolate authored actor channels on the film's frame clock. Holds and
// reversals arrive with zero speed. A passing pose carries its velocity through.
export function performance(tracks) {
  const channels = Object.entries(tracks).map(([name, keys]) => {
    if (!Array.isArray(keys) || !keys.length || keys.some((key, i) =>
      !Array.isArray(key) || key.length !== 2 || !key.every(Number.isFinite) ||
      (i > 0 && key[0] <= keys[i-1][0]))) {
      throw Error('Performance keys must be increasing [frame, value] pairs for ' + name);
    }
    const tangent = keys.map(([frame, value], i) => {
      if (i === 0 || i === keys.length - 1) return 0;
      const [prev, next] = [keys[i-1], keys[i+1]];
      const before = frame-prev[0], after = next[0]-frame;
      const a = (value-prev[1])/before, b = (next[1]-value)/after;
      if (a*b <= 0) return 0;
      const left = 2*after+before, right = after+2*before;
      return (left+right)/(left/a+right/b);
    });
    return [name, keys, tangent];
  });
  return frame => {
    if (!Number.isFinite(frame)) throw Error('Performance needs a finite frame');
    const pose = {};
    for (const [name, keys, tangent] of channels) {
      const i = keys.findIndex(key => key[0] > frame);
      if (i < 1) { pose[name] = (i === 0 ? keys[0] : keys.at(-1))[1]; continue; }
      const [start, a] = keys[i-1], [end, b] = keys[i];
      const dt = end-start, u = (frame-start)/dt, v = 1-u;
      pose[name] = v*v*(1+2*u)*a + u*u*(3-2*u)*b
        + dt*(u*v*v*tangent[i-1] - u*u*v*tangent[i]);
    }
    return pose;
  };
}

// Solve in drawing units. Choose a consistent side of the shoulder–hand axis.
// The returned hand is the closest reachable position, including on the inner
// radius of unequal links. An unreachable target never stretches either bone.
export function reachArm(shoulder, target, upper, fore, bend = 1) {
  if (![shoulder, target].every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)) ||
      ![upper, fore].every(n => Number.isFinite(n) && n > 0) || ![-1,1].includes(bend)) {
    throw Error('Invalid arm geometry');
  }
  const dx=target[0]-shoulder[0], dy=target[1]-shoulder[1], requested=Math.hypot(dx,dy);
  const x=requested ? dx/requested : 1, y=requested ? dy/requested : 0;
  const distance=Math.max(Math.abs(upper-fore), Math.min(upper+fore,requested));
  const along=distance ? (upper*upper-fore*fore+distance*distance)/(2*distance) : 0;
  const across=bend*Math.sqrt(Math.max(0,upper*upper-along*along));
  return {elbow:[shoulder[0]+x*along-y*across,shoulder[1]+y*along+x*across],
    hand:[shoulder[0]+x*distance,shoulder[1]+y*distance],reachable:requested===distance};
}
