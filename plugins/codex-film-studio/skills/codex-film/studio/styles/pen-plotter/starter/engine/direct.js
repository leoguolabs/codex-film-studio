import {plotState} from './plot.js';

// Map story beats onto real-speed windows in the much longer machine run.
export function direct(D,G) {
  const names=['rack','plan','relief','swap','accent','profile','read','verdict','card'];
  const starts=D.cuts;
  const roleAt=t=>names[Math.max(0,starts.findLastIndex(s=>s<=t))];
  const clock=[];
  function expose(t,p){clock.push([t,Math.max(clock.at(-1)?.[1] ?? 0,p)])}
  function inkRange(group){
    const rows=G.PROG.map((i,k)=>G.S[i].seg===group?k:-1).filter(k=>k>=0);
    if(!rows.length)throw Error('Missing programmable stroke group '+group);
    return [G.inkStart[rows[0]],G.inkEnd[rows.at(-1)]];
  }
  function plotWindows(start,end,group,beat) {
    const [begin,hi]=inkRange(group);
    const lo=group==='field'?Math.min(hi,Math.max(begin,start+.22)):begin;
    const duration=end-start, n=Math.ceil(duration/beat);
    if(hi-lo<=duration){expose(start,lo);return;}
    for(let j=0;j<n;j++){
      const d=j*beat, u=j/Math.max(1,n-1);
      expose(start+d,lo+(hi-lo-(duration-d))*u);
    }
  }
  expose(0,.22);
  plotWindows(starts[1],starts[2],'field',.54);
  // The sheet chooses its tools. A new drawing pass can continue with the
  // mounted pen or fetch a different one, including a previously used pen.
  function enterGroup(previous,group){
    const after=G.marks['end:'+previous], before=inkRange(group)[0];
    return G.swaps.find(s=>s.t0>=after && s.t1<=before);
  }
  const toneChange=enterGroup('field','tone');
  expose(starts[2],toneChange?.t0 ?? G.marks.tone);
  plotWindows(starts[2]+(starts[3]-starts[2])*.63,starts[3],'tone',.56);
  const toolChange=enterGroup('tone','accent');
  if(toolChange){
    // Preserve both jaw operations when travel from the sheet is lengthy.
    const available=starts[4]-starts[3];
    const dockApproach=Math.max(toolChange.t0,toolChange.tDrop-.8);
    expose(starts[3],Math.max(toolChange.t0,Math.min(dockApproach,toolChange.t1-available)));
    if(available<toolChange.t1-dockApproach){
      expose(starts[3]+available*.5,Math.max(toolChange.tDrop,toolChange.tAt-.1));
    }
  }else{
    expose(starts[3],G.marks.accent);
  }
  plotWindows(starts[4],starts[5],'accent',2.4);
  plotWindows(starts[5],starts[6],'profile',1.9);
  const readEnd=starts[6]+(starts[7]-starts[6])*.56;
  plotWindows(starts[6],readEnd,'measure',.55);
  expose(readEnd,G.marks['end:measure']+.08);
  const heroEnd=starts[7]+(starts[8]-starts[7])*.50;
  plotWindows(starts[7],heroEnd,'hero',.88);
  expose(heroEnd,G.park.t0);
  const heroReady=inkRange('hero')[0]-.085;
  const machine=t=>{
    const index=clock.findLastIndex(([s])=>s<=t);
    const [a,p]=clock[index];
    const limit=a===readEnd?heroReady:(clock[index+1]?.[1]??G.T);
    return Math.min(G.T,Math.max(p,limit),p+t-a);
  };
  function subject(t){
    const i=clock.findLastIndex(([s])=>s<=t);
    const left=clock[i][0],right=clock[i+1]?.[0]??D.duration;
    let x=0,y=0;
    for(let j=-4;j<=4;j++) {
      const at=Math.max(left,Math.min(t+j*.055,right-.00001));
      const state=plotState(G,machine(at));x+=state.x;y+=state.y;
    }
    return [x/9,y/9];
  }
  function state(t){const r=roleAt(t),i=names.indexOf(r);return {r,u:(t-starts[i])/((starts[i+1]??D.duration)-starts[i]),st:plotState(G,machine(t)),subject:subject(t)};}
  return {state,clock,roleAt};
}
