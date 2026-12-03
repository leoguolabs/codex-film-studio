import {piece, DYE, fill, coin, ink} from '../engine/carve.js';
import {place} from '../engine/theatre.js';
// Blank cast and story. The open coin is a material proof.
export function scene() {
  const die=piece([-88,-88,88,88],g=>{
    const rim=q=>q.arc(0,0,80,0,2*Math.PI);
    fill(g,DYE.red,rim); coin(g,0,0,45); ink(g,2,rim);
  });
  return {shot:()=>({camera:[960,540,.82],lamps:[[900,400,1]],audience:1}),
    draw(g,t){place(g,die,960,450,.035*Math.sin(t*3));return [[960,450]];}};
}
