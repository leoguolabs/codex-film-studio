export const atomVertex = `#version 300 es
precision highp float;
precision highp int;
in vec3 pt;in vec3 op;in float part;in float rad;in vec3 macroN;in float ambient;in vec3 openN;in float openA;
uniform mat4 vp;uniform mat3 camera;uniform float closed,lift,cut,capvis,pixels;
out float radius;out float ID;out float A;out float centerZ;out float cutDist;out vec3 macro;
void main(){
 vec3 p=mix(op,pt,closed);if(part>13.5)p+=vec3(-1.05*lift,.07*lift,0.);
 gl_Position=vp*vec4(p,1);gl_PointSize=rad*2.*pixels+1.0;
 if((part>13.5 && capvis<.5)||(cut>.001&&(camera*p).z>mix(100.,-2.,cut)&&p.y>-18.))gl_Position=vec4(5,5,5,1);
 radius=rad;A=mix(openA,ambient,closed);macro=camera*normalize(mix(openN,macroN,closed));ID=part;centerZ=gl_Position.z*.5+.5;cutDist=(camera*p).z;
}`;

export const atomFragment = `#version 300 es
precision highp float;
precision highp int;
in float radius;in float A;in float ID;in float centerZ;in float cutDist;in vec3 macro;
uniform float pixels,cut;
out vec4 color;
vec3 pigment(int id){
 vec3 palette[21]=vec3[21](
  vec3(.83,.64,.25),vec3(.95,.71,.22),vec3(.81,.65,.26),vec3(.73,.71,.31),vec3(.88,.68,.23),vec3(.81,.54,.27),vec3(.93,.72,.29),
  vec3(.37,.53,.70),vec3(.59,.57,.75),vec3(.36,.54,.70),vec3(.59,.61,.73),vec3(.38,.57,.62),vec3(.52,.60,.69),vec3(.46,.53,.73),
  vec3(.51,.64,.43),vec3(.57,.65,.37),vec3(.51,.63,.42),vec3(.59,.66,.39),vec3(.53,.66,.45),vec3(.57,.66,.37),vec3(.54,.64,.39));
 return palette[id];
}
void main(){
 vec2 xy=(2.*gl_PointCoord-1.)*vec2(1,-1)*(1.+.5/(radius*pixels));
 float rr=dot(xy,xy);if(rr>=1.)discard;
 vec3 n=vec3(xy,sqrt(1.-rr));
 gl_FragDepth=centerZ-radius*n.z/600.;
 float key=dot(n,normalize(vec3(-.48,.78,.52)));
 vec3 light=normalize(vec3(-.45,.75,.67));
 float large=max(0.,dot(normalize(macro),light));
 float diffuse=.37+.42*large+.25*max(key,0.)+.08*n.y;
 vec3 tone=pigment(int(ID+.5))*diffuse*(.39+.72*A)+.06*pow(max(dot(n,normalize(vec3(-.32,.48,.83))),0.),20.);
 float recede=cut*smoothstep(0.,39.,-cutDist)*.82;
 tone=mix(tone,vec3(dot(tone,vec3(.25,.65,.1))*.62+.25),recede);
 color=vec4(tone,1.);
}`;

export const chainVertex = `#version 300 es
precision highp float;
precision highp int;
in vec3 pt; in vec3 normal; in vec3 openpt; in vec3 openn; in float ambient; in float part;
uniform mat4 vp;uniform mat3 camera;uniform float closed, lift, fold, subscale;
uniform vec3 sub;out vec3 N;out vec3 P;out float A;out float ID;
void main(){
 bool substrate=part>20.5;
 vec3 p=mix(openpt,pt,substrate?fold:closed);
 vec3 n=normalize(mix(openn,normal,substrate?fold:closed));
 if(substrate){p=p*subscale+sub;}else if(part>13.5){p.y+=lift;}
 gl_Position=vp*vec4(p,1.);P=p;N=camera*n;A=ambient;ID=part;
}`;

export const chainFragment = `#version 300 es
precision highp float;
precision highp int;
in vec3 N;in vec3 P;in float A;in float ID;uniform int shot;uniform float cut,capvis;
uniform mat3 camera;out vec4 color;
vec3 shadeBase(int id){
 vec3 pal[7]=vec3[7](vec3(.99,.70,.16),vec3(.84,.62,.17),vec3(.90,.64,.12),vec3(.97,.74,.24),vec3(.80,.55,.12),vec3(.96,.69,.16),vec3(.88,.58,.13));
 vec3 blue[7]=vec3[7](vec3(.35,.56,.82),vec3(.46,.54,.73),vec3(.32,.60,.82),vec3(.34,.53,.75),vec3(.50,.58,.78),vec3(.32,.48,.68),vec3(.38,.59,.77));
 if(id<7)return pal[id];
 if(id<14)return blue[id-7];
 if(id<21)return mix(vec3(.48,.67,.42),vec3(.69,.76,.26),float(id%3)*.45);
 if(id==22)return vec3(1.,.75,.20);
 return vec3(.91,.37,.27);
}
void main(){
 int id=int(ID+.5);
 if(id<21 && shot==0)discard;
 if(id>=14 && id<21 && capvis<.5)discard;
 if(id<21 && cut>.01 && (camera*P).z>2.0 && P.y>-18.)discard;
 vec3 n=normalize(N);if(!gl_FrontFacing && cut>.1)n=faceforward(n,vec3(0,0,-1),n);
 vec3 light=normalize(vec3(-.46,.80,.62));float diffuse=max(0.,dot(n,light));
 float contact=A;float hemi=.5+.5*n.y;
 float lit=.30+.18*hemi+.61*diffuse;
 float spec=pow(max(dot(n,normalize(light+vec3(0,0,1))),0.),id>=21?45.:24.);
 vec3 c=shadeBase(id)*lit*(.53+.47*contact)+vec3(.12)*spec*contact;
 color=vec4(c,1.);
}`;
