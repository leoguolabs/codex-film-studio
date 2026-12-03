// Stable samples from the movie's two near wings, far wing, body, flower and pollen.
const vertex = `
precision highp float;
attribute vec2 xy;
attribute vec4 light;
attribute vec4 material;
uniform vec2 viewport;
uniform float scale, pixelRatio, progress, clock, mobile, bloom;
varying vec3 colour;
varying float strength, softness;
void main() {
  float id=material.g, phase=material.b*6.2831853;
  float p=progress, pickup=smoothstep(.23,.39,p), lift=smoothstep(.40,.84,p);
  vec2 flower=vec2(viewport.x*mix(.785,.755,mobile),viewport.y*mix(.715,.77,mobile));
  flower.x-=lift*viewport.x*mix(.24,.37,mobile);
  vec2 anther=flower+vec2(-78.,-111.)*scale;
  vec2 shoulder=anther+mix(vec2(-57.,-26.),vec2(0.),pickup)*scale
    +vec2(mix(185.,135.,mobile)*lift,-100.*sin(lift*1.7))*scale;
  vec2 body=shoulder-vec2(29.,-8.)*scale;
  vec2 pos=xy;
  float wing=sin(1.0+p*22.0+clock*.95);
  if(id<3.5){
    if(id<2.5){
      pos.x+=xy.y*.15*(1.-wing);
      pos.y*=id<.5 ? .77-.13*wing : .72+.26*wing;
    }
    pos=body+pos*scale;
  }else if(id<4.5){
    pos.x+=sin(clock*.5+p*4.)*clamp((100.-xy.y)/230.,0.,1.)*2.;
    pos=flower+pos*scale;
  }else if(id<5.5){
    pos=mix(anther,shoulder,pickup)+xy*scale;
  }else{
    vec2 uv=xy/vec2(1920.,1080.);
    float gust=smoothstep(.29+uv.x*.14,.74+uv.x*.12,p);
    pos=vec2(uv.x*viewport.x,(.14+.81*uv.y)*viewport.y);
    pos+=vec2(16.*sin(phase+clock*.24)+gust*viewport.x*.095,
      7.*cos(phase+clock*.32)-sin(gust*3.14159)*(.035+.095*uv.y)*viewport.y);
  }
  float focus=light.y*4.;
  float energy=light.x*6.;
  float active=exp(-pow((p-.34)/.09,2.));
  float shimmer=.88+.12*sin(clock*.62+phase*2.+p*5.);
  colour=vec3(light.z,light.w,material.r);
  colour=mix(colour,sqrt(colour),.38);
  softness=focus;
  strength=energy*shimmer*(id>4.5 ? .8+.75*active : (id>3.5 ? .62 : .86));
  if(id>5.5){
    float front=exp(-pow((p-.34-length((pos-anther)/viewport)*.41)/.032,2.));
    float flicker=pow(.5+.5*cos(clock*.82+phase*3.+p*8.),5.);
    strength=energy*(.018+.21*flicker+.68*front)*(.36+.64*smoothstep(.20,.85,xy.y/1080.));
  }
  float base=clamp(.66+.52*sqrt(energy)+.37*focus,.65,4.);
  gl_PointSize=clamp((bloom>.5 ? base*5.4+focus*3.6 : base*2.3)*pow(scale,.52)*pixelRatio,1.,64.);
  gl_Position=vec4(pos.x/viewport.x*2.-1.,1.-pos.y/viewport.y*2.,0.,1.);
}`;
const fragment = `
precision mediump float;
uniform highp float bloom;
varying vec3 colour;
varying float strength,softness;
void main(){
  vec2 d=2.*gl_PointCoord-1.;float r=dot(d,d);
  if(r>1.) discard;
  float a=bloom>.5 ? .108*exp(-3.6*r) : .85*exp(-(3.4+softness*.5)*r);
  gl_FragColor=vec4(colour*(a*strength),a*strength);
}`;
function compile(gl,type,source){
  const shader=gl.createShader(type); gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
  return shader;
}
export async function paintNight(canvas,stage,progress,reduced){
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'});
  if(!gl)return;
  const response=await fetch(new URL('nocturne-points.bin',import.meta.url)); if(!response.ok)return;
  const points=await response.arrayBuffer();
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]])gl.attachShader(program,compile(gl,type,source));
  gl.linkProgram(program); if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
  function attribute(name,n,type,normal,offset){
    const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,type,normal,12,offset);
  }
  // Coordinates are stored in eighths of an HD pixel. Expand just these two values.
  const packed=new DataView(points);const positions=new Float32Array(points.byteLength/12*2);
  for(let i=0;i<positions.length/2;i++){positions[i*2]=packed.getInt16(i*12,true)/8;positions[i*2+1]=packed.getInt16(i*12+2,true)/8;}
  attribute('light',4,gl.UNSIGNED_BYTE,true,4);
  // RGB blue and seed are normalized. Convert the small material ID in the shader input buffer.
  const mat=new Float32Array(positions.length*2);
  for(let i=0;i<mat.length/4;i++){mat.set([packed.getUint8(i*12+8)/255,packed.getUint8(i*12+9),packed.getUint8(i*12+10)/255,0],i*4);}
  function floats(name,array,size){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW);const i=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,0,0);}
  floats('xy',positions,2);floats('material',mat,4);
  const u=Object.fromEntries(['viewport','pixelRatio','scale','progress','clock','mobile','bloom'].map(k=>[k,gl.getUniformLocation(program,k)]));
  let visible=true,raf=0,last=0,elapsed=0;
  function draw(now){
    raf=0;if(!visible||document.hidden)return;
    const width=stage.clientWidth,height=stage.clientHeight,mobile=width<=600;
    const ratio=Math.min(window.devicePixelRatio||1,1.8);
    const w=Math.round(width*ratio),h=Math.round(height*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    if(last)elapsed+=Math.min(.12,(now-last)/1000);last=now;
    gl.uniform2f(u.viewport,width,height);gl.uniform1f(u.pixelRatio,ratio);
    gl.uniform1f(u.scale,mobile ? Math.min(width/400,height/685)*.73 : Math.min(width/990,height/565,2.05));
    gl.uniform1f(u.mobile,mobile?1:0);gl.uniform1f(u.progress,progress());gl.uniform1f(u.clock,reduced.matches?0:elapsed);
    for(const exposure of [1,0]){gl.uniform1f(u.bloom,exposure);gl.drawArrays(gl.POINTS,0,positions.length/2);}
    stage.classList.add('art-ready'); if(!reduced.matches)raf=requestAnimationFrame(draw);
  }
  function schedule(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw);}
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){last=0;schedule();}},{threshold:0}).observe(stage);
  stage.addEventListener('change-pose',schedule);new ResizeObserver(schedule).observe(stage);reduced.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',()=>{last=0;schedule();});
  canvas.addEventListener('webglcontextlost',()=>{visible=false;stage.classList.remove('art-ready');});
  schedule();
}
