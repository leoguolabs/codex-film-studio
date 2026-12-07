const {sky}=require('./paint');
module.exports={
 background(p){sky(p);},
 actors(p,t){},
 view(t){return {x:960,y:540,z:1};},
 light(t){return {x:960,y:540,r:240,power:1};}
};
