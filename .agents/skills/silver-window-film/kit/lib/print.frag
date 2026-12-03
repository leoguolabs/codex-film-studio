#version 330
uniform sampler2D matte, inside, outside, noiseMap;
uniform vec4 body;       // centre XY, width, counterclockwise radians
uniform vec4 plate;      // photographic centre XY, span XY
uniform vec4 setting;    // horizon, night fraction, moon x, water
uniform vec4 printCtl;   // development, registration, outline release, exterior print
uniform vec4 optical;    // inside black, gamma, white, air density
uniform vec4 motion;     // world pan, water ripple, particle intensity, custom amplitude
uniform vec4 lamps[16];  // plate coordinate (xy), exposure, intensity
uniform float second;
uniform vec2 moonPos;
uniform int shot;
in vec2 uv;
out vec4 frag;
float n(vec2 p){return texture(noiseMap,p).r;}
float field(vec2 p){return .52*n(p)+.28*n(p*2.04)+.14*n(p*4.05)+.06*n(p*8.2);}
float gray(vec3 c){return dot(c,vec3(.27,.60,.13));}
mat2 turn(float t){return mat2(cos(t),-sin(t),sin(t),cos(t));}
vec2 rect(vec2 p){return vec2(p.x*1.77778,p.y);}
float halo(vec2 p,float r){return exp(-dot(p,p)/(r*r));}
float line(float d,float r){return 1.-smoothstep(r,r+.0012,abs(d));}
float photo(sampler2D src,vec2 p){return texture(src,clamp(p,.0005,.9995)).r;}
/*SUBJECT_HOOKS*/
void main(){
 vec2 u=uv, local=turn(body.w)*rect(u-body.xy)/body.z;
 vec2 a=local/vec2(1.77778,1.)+.5;
 a=articulate(a);
 vec3 m=texture(matte,clamp(a,0.,1.)).rgb;
 m*=float(all(greaterThan(a,vec2(0)))&&all(lessThan(a,vec2(1))));
 vec2 loc=plate.xy+(a-.5)*plate.zw;
 vec2 world=outerUV(u);
 vec2 reg=mix(loc,world,printCtl.y);
 float night=setting.y, h=setting.x;
 vec2 air=vec2(u.x+motion.x*.14,u.y);
 float cloud=field(air*vec2(.36,1.63)+vec2(second*.0015,.37));
 float s=mix(mix(.55,.91,smoothstep(-.3,h,u.y)),mix(.045,.235,smoothstep(-.12,h,u.y)),night);
 s+=(cloud-.5)*mix(.18,.095,night)*(1.-.7*smoothstep(.2,h,u.y));
 vec2 moon=rect(u-moonPos);
 s+=halo(moon,.105)*mix(.055,.16,night)+halo(moon,.035)*.13;
 s=mix(s,mix(.95,.89,night),1.-smoothstep(.026,.028,length(moon)));
 float ridge1=h-.038+.035*sin(air.x*6.7+.4)+.012*sin(air.x*21.);
 float ridge2=h+.016+.018*sin(air.x*11.8+1.8)+.009*sin(air.x*39.);
 float ground=mix(.22,.033,night);
 s=mix(s,mix(.47,.092,night)+(cloud-.5)*.06,smoothstep(-.005,.005,u.y-ridge1));
 s=mix(s,ground+(field(air*vec2(6.,12.))-.5)*.08,smoothstep(-.003,.003,u.y-ridge2));
 if(setting.w>.01){
  float dy=max(0.,u.y-h);
  float row=dy*72.+10.*log(.018+dy);
  float swell=field(vec2(u.x*.89+second*.007,row*.052-second*.009));
  float glint=pow(max(0.,sin(row*6.3+swell*15.+second*1.6)),4.);
  float path=exp(-pow((u.x-setting.z)/(.042+dy*.28),2.));
  float sea=mix(.25,.046,night)+(.17+path*.57)*glint*(.3+swell*.7)*smoothstep(.001,.16,dy);
  s=mix(s,sea,setting.w*smoothstep(-.001,.004,u.y-h+.002*swell));
 }
 float exterior=photo(outside,world);
 s=mix(s,outerGrade(exterior,u),printCtl.w);
 s=environment(u,a,s);
 float inner=clamp(optical.x+pow(photo(inside,reg),optical.y)*optical.z,0.,1.);
 float softness=m.g;
 inner*=mix(.45,1.,softness)*mix(.30,1.,m.b);
 inner=material(a,inner);
 // At the maximum through-window magnification, withdraw the near surface ink.
 float through=printCtl.y*smoothstep(4.,9.,body.z);
 inner=mix(inner,optical.x+pow(photo(inside,reg),optical.y)*optical.z,through);
 float reveal=smoothstep(1.-printCtl.x*1.45-.12,1.-printCtl.x*1.45+.12,a.y);
 inner=mix(.047,inner,reveal);
 vec3 light=vec3(0);
 for(int k=0;k<16;k++){
   vec4 l=lamps[k]; if(l.z<=.0001)continue;
   vec2 d=rect(reg-l.xy);
   float glow=halo(d,.037)*.37+halo(d,.021)*.46+halo(d,.007)*.85+halo(d,.0028)*1.1;
   light+=l.z*l.w*glow*vec3(.97,.66,.30);
 }
 light+=detail(a,u);
 float edge=(1.-m.g)*m.r;
 vec3 outer=vec3(s)+environmentLight(u,a);
 vec3 printed=vec3(inner)+light;
 float p=printCtl.z;
 vec3 base=mix(outer,printed,m.r*(1.-p));
 if(p>0.){
  base=mix(base,vec3(outerGrade(photo(inside,world),u))+light,p);
  base+=edge*vec3(.13,.095,.05)*p*(1.-p);
 }
 float skyveil=(field(vec2(u.x*.8+second*.007,u.y*2.8))-.36)*optical.w;
 base+=vec3(skyveil);
 base*=1.-.27*pow(min(1.,length((u-.5)*vec2(1.23,.94))),1.5);
 float grain=texture(noiseMap,u*vec2(3.81,2.14)+fract(second*vec2(.73,.91))).g-.5;
 base+=grain*.032;
 base+=vec3(.015,.009,-.002)*smoothstep(.17,.87,gray(base));
 frag=vec4(clamp(base,0.,1.),1.);
}
