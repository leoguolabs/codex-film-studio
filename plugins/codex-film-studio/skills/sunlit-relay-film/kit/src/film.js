// Working blank desk for a light check. Replace these exports with the new scene.
import {v} from './stage.js';
export const duration=2;
export const mat=[2.10,1.38];
const centre=v(0,0,0);
export const keys=[
  [0,centre,1.82,0,.84,38],
  [duration,centre,1.82,.025,.85,38]
];
export function build(){return ()=>{};}
