import {vgrad} from './lib/cel.js';
export function draw({g,e,t}){
 vgrad(g,0,0,1920,1080,[[0,'#141331'],[1,'#805976']]);
 g.fillStyle='#2a2250';g.fillRect(480,350,940,400);
 e.fillStyle=g.fillStyle='#f9c586';g.fillRect(650,532,620,10);e.fillRect(650,532,620,10);
}
