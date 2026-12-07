import {daylight,keys,ray} from './engine/day.js';
export function state(t, film) {
  const s=daylight(t,film.light);
  s.cam=keys(t,film.camera);
  ray(s,t);
  s.lancets=Array.from({length:4},()=>({draw:()=>{}}));
  return s;
}
