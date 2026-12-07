import {begin} from './stage.mjs';
export function draw(g,frame,t){
  // Author the set, moving objects and the camera on this clock.
  const iso=begin(g,{x:0,y:0,z:0,k:8});
  iso.flush();
}
