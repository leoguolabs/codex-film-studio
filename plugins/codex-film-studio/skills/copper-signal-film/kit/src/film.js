import {blankBoard,makeStage} from '../engine/stage.js';
export function buildFilm(canvas) {
  const world=blankBoard(-500,-300,500,300), draw=makeStage(canvas,[world]);
  return {frames:1,draw:()=>draw({cam:{x:0,y:0,z:1,r:0},state:{t:0}})};
}
