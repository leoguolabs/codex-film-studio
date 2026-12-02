// Author a continuous world and the camera path here. This empty stage is a material proof.
import {Iso,backdrop,plinth} from './stage.mjs';
export function draw(g,t){
  const iso=new Iso(g);iso.cam={x:0,y:0,z:0,k:20};
  backdrop(iso);plinth(iso,36,[[1.2,'#a17753'],[.4,'#dbc8a3']],'#eee2cf');iso.flush();
}
