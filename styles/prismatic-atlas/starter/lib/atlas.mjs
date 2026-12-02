// Subject-independent geometry/timing helpers. No film composition or cast.
export const palette = Object.freeze({indigo:'#100c46',violet:'#452481',cyan:'#39dcdf',teal:'#2398aa',coral:'#f27460',pink:'#ef79a7',gold:'#ffbe46',highlight:'#adf7e9'});
export function clamp(v,min=0,max=1){return Math.max(min,Math.min(max,v));}
export function smooth(v){v=clamp(v);return v*v*(3-2*v);}
export function shotAt(timeline,frame){
 if(!Number.isInteger(frame)||frame<0||frame>=timeline.duration_frames)throw new RangeError('Frame outside timeline');
 const shot=timeline.shots.find(s=>s.start<=frame&&frame<s.end);
 if(!shot)throw new RangeError('Uncovered frame');
 return {shot,localFrame:frame-shot.start,seconds:(frame-shot.start)/timeline.fps,progress:(frame-shot.start)/(shot.end-shot.start)};
}
export function iso(x,y,z=0,{origin=[0,0],scale=1,slope=.5}={}){return [origin[0]+(x-y)*scale,origin[1]+(x+y)*slope*scale-z*scale];}
export function polygon(ctx,points,fill){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
export function prism(ctx,{center=[0,0],radius=100,depth=35,squash=.5,rotation=0,points,extrusion,top=palette.highlight,sides=[palette.teal,palette.cyan,palette.violet]}) {
 const face=points??Array.from({length:6},(_,i)=>[center[0]+radius*Math.cos(rotation+i*Math.PI/3),center[1]+radius*squash*Math.sin(rotation+i*Math.PI/3)]);
 const shift=extrusion??[0,depth];
 const valid=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
 if(!Array.isArray(face)||face.length<3||!face.every(valid)||!valid(shift)||!Array.isArray(sides)||!sides.length)
   throw Error('A prism needs a convex face, an extrusion vector and at least one side colour');
 const edges=face.map((a,i)=>({a,b:face[(i+1)%face.length]}));
 const winding=Math.sign(edges.reduce((area,{a,b})=>area+a[0]*b[1]-b[0]*a[1],0));
 if(!winding && points)throw Error('Prism face has zero area');
 const [dx,dy]=shift;
 const visible=points || extrusion
   ? edges.filter(({a,b})=>winding*((b[1]-a[1])*dx-(b[0]-a[0])*dy)>1e-8)
   : edges.filter(({a,b})=>(a[1]+b[1])/2>=center[1]);
 visible.sort((u,v)=>(u.a[1]+u.b[1])-(v.a[1]+v.b[1]));
 visible.forEach(({a,b},i)=>polygon(ctx,[a,b,[b[0]+dx,b[1]+dy],[a[0]+dx,a[1]+dy]],sides[i%sides.length]));
 polygon(ctx,face,top);
}
export function eventSample(frame,fps,sampleRate){return Math.round(frame*sampleRate/fps);}
