import {background,materialPass,palettes,indexPixelBuffer} from '../engine/materials.mjs';
import {LW,LH,landscapeCamera,createWideMaterial,wideAnnotations,wideCommand,wideFuse} from '../engine/widescreen.mjs';
import {drawGame} from '../engine/games.mjs';
import {layers,proofLayers,polygon} from '../tools/runtime/layers.mjs';
const cache=new Map();

function surface(createCanvas,width,height){
  const key=`stage-${width}x${height}`;
  if(!cache.has(key))cache.set(key,createCanvas(width,height));
  return cache.get(key);
}

function drawLandscapeGame(stage,game,seconds,s){
  const g=stage.getContext('2d');
  const camera=landscapeCamera(game.medium);
  const material=createWideMaterial({createCanvas:s.createCanvas,cache});
  const left=camera.focusX-camera.x/camera.scale;
  const groundBounds={left,right:left+LW/camera.scale,depth:LH/camera.scale};
  const options={camera,groundBounds,noHud:true,noAnnotations:true,
    background:ctx=>material.background(ctx,game.medium,camera),finish:material.finish};
  drawGame(g,game,seconds,s.plan,s.createCanvas,cache,options);
  if(game.medium==='pixel'){
    const buffer=surface(s.createCanvas,LW/4,LH/4);
    const pixel=buffer.getContext('2d');
    pixel.drawImage(stage,0,0,buffer.width,buffer.height);
    indexPixelBuffer(pixel);
    g.save();g.imageSmoothingEnabled=false;g.drawImage(buffer,0,0,LW,LH);g.restore();
  }
  wideAnnotations(g,game,seconds,s.plan,camera);
  const duration=(game.end-game.start)/s.plan.fps;
  wideFuse(g,seconds/duration,duration*game.bpm/60,seconds);
  wideCommand(g,game.command,seconds,[.73,.60,.45][game.round]);
}

export async function drawStyle(c,s){
  const medium=s.shot.medium||'crayon';
  if(!palettes[medium])throw Error(`Unknown microgame medium: ${medium}`);
  if(s.shot.game){
    if(s.plan.fps!==30)throw Error('The retained game action engine requires a 30 fps timeline');
    const landscape=s.plan.width*LH===s.plan.height*LW;
    if(!landscape && s.plan.width*960!==s.plan.height*540)throw Error('Author a game layout for this aspect ratio');
    const game={...s.shot.game,medium:s.shot.game.medium||medium,start:s.shot.start,end:s.shot.end};
    if(!palettes[game.medium]||!game.command||!game.action||!game.object||!s.plan.hero||
       !Number.isFinite(game.character_fps)||game.character_fps<=0||!Number.isFinite(game.bpm)||game.bpm<=0||
       ![0,1,2].includes(game.round)||typeof game.success!=='boolean')throw Error('Author game medium/action/object/command/character_fps/bpm/round/success and plan.hero');
    const stage=surface(s.createCanvas,landscape?LW:540,landscape?LH:960);
    const target=stage.getContext('2d');target.resetTransform();target.clearRect(0,0,540,960);
    const seconds=s.localFrame/s.plan.fps;
    if(landscape)drawLandscapeGame(stage,game,seconds,s);
    else drawGame(target,game,seconds,s.plan,s.createCanvas,cache);
    c.drawImage(stage,0,0,s.plan.width,s.plan.height);return;
  }
  if(s.plan.width*LH===s.plan.height*LW){
    const material=createWideMaterial({createCanvas:s.createCanvas,cache});
    c.save();c.scale(s.plan.width/LW,s.plan.height/LH);
    material.background(c,medium,landscapeCamera(medium));c.restore();
  }else{
    background(c,medium,s.createCanvas,cache);
  }
  const shot=s.shot.proof?{...s.shot,layers:proofLayers(s)}:s.shot;
  await layers(c,{...s,shot},(c,l)=>polygon(c,l.points,l.fill,l.stroke,4));
  materialPass(c,medium,cache,{width:s.plan.width,height:s.plan.height});
}
