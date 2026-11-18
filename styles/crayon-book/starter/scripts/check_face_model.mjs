// Asymmetric diagnostic marks exercise registration without shipping anyone's cast.
import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {prepareFaceModels,drawFaceModel,checkFaceLayers} from '../tools/runtime/face-model.mjs';
import {layers} from '../tools/runtime/layers.mjs';

const art=createCanvas(30,20),g=art.getContext('2d');
g.fillStyle='#d89c47';g.fillRect(4,2,20,15);
g.fillStyle='#302e31';g.fillRect(9,5,2,3);g.fillRect(18,4,2,3);g.fillRect(15,11,4,2);
const closed=createCanvas(30,20),cg=closed.getContext('2d');
cg.fillStyle='#de7371';cg.fillRect(0,0,30,20); // paint outside the eye window must never reach the face
const assets=new Map([['art',art],['closed',closed]]);
const face={id:'actor',file:'art',crop:[3,1,22,17],pivot:[11,15],
  expressions:{blink:{file:'closed',windows:[[5,3,4,5]]}}};
const models=prepareFaceModels([face],assets),model=models.get('actor');
const render=(expression,flip=false)=>{const c=createCanvas(60,44),ctx=c.getContext('2d');
  drawFaceModel(ctx,model,{x:30,y:32,width:22,flip,expression});return ctx.getImageData(0,0,60,44).data;};
const neutral=render('neutral'),blink=render('blink'),mirror=render('neutral',true);
let changed=0;
for(let y=0;y<44;y++)for(let x=0;x<60;x++){
 const at=(x+y*60)*4,opp=(59-x+y*60)*4;
 assert.deepEqual(mirror.slice(opp,opp+4),neutral.slice(at,at+4),'mirrored features');
 if(!neutral.slice(at,at+4).every((v,i)=>v===blink[at+i])){
   assert(x>=24&&x<28&&y>=20&&y<25,'change outside eye window');changed++;
 }
}
assert.equal(changed,20);
assert.throws(()=>prepareFaceModels([face,face],assets),/unique/);
assert.throws(()=>prepareFaceModels([{...face,crop:[3,1,40,12]}],assets),/outside/);
assert.throws(()=>prepareFaceModels([{...face,pivot:[31,19]}],assets),/pivot/);
assert.throws(()=>checkFaceLayers([{type:'group',layers:[{type:'face',model:'wrong'}]}],models),/Unknown face/);
assert.throws(()=>checkFaceLayers([{type:'face',model:'actor',expression:'unregistered'}],models),/Unknown expression/);
const c=createCanvas(60,44),ctx=c.getContext('2d');
assert.throws(()=>drawFaceModel(ctx,model,{width:20,height:40}),/aspect ratio/);
ctx.scale(1.13,.91);assert.throws(()=>drawFaceModel(ctx,model),/unequal/);
ctx.setTransform(1,.33,0,1,2,3);assert.throws(()=>drawFaceModel(ctx,model),/shear/);
ctx.resetTransform();ctx.rotate(.3);ctx.scale(-1.2,1.2);drawFaceModel(ctx,model,{width:11});
const state={shot:{start:0,end:4,layers:[{type:'face',model:'actor',expression:'blink',x:30,y:32,width:22}]},assets,faceModels:models,localFrame:0};
ctx.resetTransform();ctx.clearRect(0,0,60,44);await layers(ctx,state,()=>assert.fail());
assert.deepEqual(ctx.getImageData(0,0,60,44).data,blink,'standard shot path');
for (const [dim,expected] of [[{width:60},[60,40]],[{height:40},[60,40]],[{width:60,height:17},[60,17]]]){
 let called;const spy={save(){},restore(){},translate(){},rotate(){},scale(){},drawImage(...args){called=args.slice(-2)}};
 await layers(spy,{...state,shot:{...state.shot,layers:[{type:'image',file:'art',...dim}]}},()=>assert.fail());
 assert.deepEqual(called,expected);
}
console.log('Master registration, mirrored features, expression isolation, inherited transforms, shot path and image aspect passed.');
