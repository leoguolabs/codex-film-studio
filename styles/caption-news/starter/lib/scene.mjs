import {captionPose,drawHeadline} from './caption.mjs';
import {layers,proofLayers,polygon} from '../tools/runtime/layers.mjs';
export async function drawStyle(c,s){
  const shot=s.shot.proof?{...s.shot,layers:proofLayers(s)}:s.shot;
  await layers(c,{...s,shot},(c,l)=>{
    if(l.type==='headline'){
      const pose=captionPose(s.localFrame,{start:l.start||0,duration:l.entrance||8,scaleFrom:1.15,travelY:30});
      if(!pose.visible)return;c.translate(0,pose.offsetY);c.scale(pose.scale,pose.scale);
      drawHeadline(c,l,s.profile,pose);
    }else polygon(c,l.points,l.fill,l.stroke,3);
  });
}
