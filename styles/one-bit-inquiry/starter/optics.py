"""Depth/normal edges, cast shadows and two-ink screen at 800 by 450."""

import math
import moderngl as gl
import numpy as np
from PIL import Image
from geometry import unit, vec
import os

W, H = 800, 450
INK = (45, 44, 24)
PAPER = (225, 254, 253)


def view(eye, target, up=(0, 0, 1)):
    f = unit(vec(target) - vec(eye))
    s = unit(np.cross(f, vec(up)))
    u = np.cross(s, f)
    r = np.eye(4)
    r[:3, :3] = [s, u, -f]
    r[:3, 3] = -r[:3, :3] @ vec(eye)
    return r


def perspective(fov, width, height):
    a = 1 / math.tan(math.radians(fov) / 2)
    n = 0.045
    f = 260
    return np.array(
        [
            [a * height / width, 0, 0, 0],
            [0, a, 0, 0],
            [0, 0, -(f + n) / (f - n), -2 * f * n / (f - n)],
            [0, 0, -1, 0.0],
        ]
    )


VERT = """#version 330
in vec3 pos;in vec3 norm;in vec2 props;out vec3 N;out vec3 P;flat out vec2 M;
uniform mat4 vp;void main(){N=norm;P=pos;M=props;gl_Position=vp*vec4(pos,1);}
"""
FRAG = """#version 330
in vec3 N,P;flat in vec2 M;uniform vec3 eye;uniform vec3 sun;uniform vec3 key_position;uniform int indoor;uniform sampler2DShadow shadowmap;uniform mat4 sunvp;
layout(location=0) out vec4 geom;layout(location=1) out vec4 shade;
void main(){
 vec3 n=normalize(N);if(dot(n,eye-P)<0.)n=-n;
 vec4 lp=sunvp*vec4(P,1);vec3 l=lp.xyz/lp.w*.5+.5;
 float shadow=texture(shadowmap,vec3(l.xy,l.z-.0019));
 float diff=max(dot(n,sun),0.);float t=M.x;int mat=int(M.y+.2);
 float raw=t*(.16+.94*diff*(.26+.74*shadow));
 if(indoor==1){
 vec3 light=normalize(key_position-P);
 float local=max(dot(n,light),0.);float window=exp(-.10*abs(P.y-key_position.y));
 raw=t*(.18+.77*local*window+.40*max(dot(n,normalize(vec3(3,3,1.8))),0.));
 float shaft=exp(-pow(((P.y-key_position.y)+.52*(P.x-key_position.x))/1.2,2.));
 if(mat==1 || mat==2)raw+=shaft*max(n.z,0.)*.67;
 if(mat==1 && abs(n.z)<.3)raw-=.10;
 if(mat==4)raw=.265+.44*max(dot(n,normalize(vec3(-.26,-.70,.50))),0.);
 if(mat==10)raw=.17+.45*max(dot(n,normalize(vec3(-.26,-.70,.50))),0.);
 if(mat==3)raw+=.13;
 }
 if(indoor!=1 && (mat==3 || mat==4)){
   float bounce=max(dot(n,normalize(vec3(-.44,-.64,.30))),0.);
   if(mat==4)raw=.23+.45*bounce;
   else raw+=.072+(t*.70+.09)*bounce;
 }
 if(mat==8)raw=.96;
 if(mat==11)raw=.58;
 if(mat==1){
   float direction=abs(n.z)>.65?P.x:abs(n.y)>.65?P.z:P.y;
   float len=abs(n.z)>.65?P.y:P.x;
   float grain=sin(direction*181.+2.2*sin(len*2.3+direction*25.)+.7*sin(len*7.8));
   raw+=.035*grain-.055*smoothstep(.92,1.,grain);
 }
 if(mat==2){float spec=pow(max(dot(reflect(-sun,n),normalize(eye-P)),0.),17.);raw+=spec*.70;}
 if(mat==3)raw+=.027*sin(P.z*140.)*sin(P.x*151.);
 if(mat==5)raw+=.10*sin(P.z*3.6+sin(P.y*1.7)+P.x*.91);
 if(indoor==2 && mat==5)raw*=.74;
 geom=vec4(n,length(eye-P));shade=vec4(raw,0,0,1);
}
"""
QUAD = """#version 330
in vec2 xy;out vec2 uv;void main(){uv=xy*.5+.5;gl_Position=vec4(xy,0,1);}
"""
SCREEN = """#version 330
in vec2 uv;out vec4 outc;uniform sampler2D geom,shade,noise;uniform mat4 invvp;uniform vec3 eye;uniform int indoor;uniform float grade;uniform vec3 ink,paper;
float diffG(vec4 a,vec4 b){return max(abs(a.w-b.w)/max(.08,.017*min(a.w,b.w)),(1.-dot(a.xyz,b.xyz))*2.4);}
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy);vec4 g=texelFetch(geom,p,0);
 float raw=texelFetch(shade,p,0).r;
 vec4 farp=invvp*vec4(uv*2.-1.,1,1);vec3 dir=normalize(farp.xyz/farp.w-eye);
 if(g.w<.001){
    float sky=exp(-pow((dir.z-.022)/.085,2.))*.83;
    float cl=sin(dir.x*15.+3.*sin(dir.y*6.)+dir.z*51.)*.044;
    float ripple=sin(dir.x*37.+dir.y*31.+sin(dir.x*92.+dir.y*47.)*.6);
    float wisp=exp(-pow((dir.z-.195-cl)/.024,2.));
    sky+=wisp*(.30+.10*ripple)+.15*exp(-pow((dir.z-.25-.52*cl)/.017,2.));
    sky+=.25*exp(-pow((dir.z-.12+.37*cl)/.018,2.))*(.70+.3*ripple);
    raw=indoor==1?.43:sky;
 }
 ivec2 size=textureSize(geom,0)-1;
 vec4 a=texelFetch(geom,clamp(p+ivec2(1,0),ivec2(0),size),0),b=texelFetch(geom,clamp(p+ivec2(0,1),ivec2(0),size),0);
 float edge=max(diffG(g,a),diffG(g,b));
 if(g.w==0.&&a.w==0.&&b.w==0.)edge=0.;
 float value=smoothstep(.28,.64,raw+grade);
 if(edge>.84){value=value>.51?0.:1.;}
 float grain=texelFetch(noise,p%64,0).r;float bit=step(grain,value);
 outc=vec4(mix(ink,paper,bit)/255.,1.);
}
"""


class Camera:
    def __init__(self, size=(W, H), ink=INK, paper=PAPER):
        self.size = size
        options = (
            {"backend": os.environ["GL_BACKEND"]}
            if os.environ.get("GL_BACKEND")
            else {}
        )
        self.gl = g = gl.create_standalone_context(require=330, **options)
        self.scene = g.program(vertex_shader=VERT, fragment_shader=FRAG)
        self.light = g.program(
            vertex_shader="#version 330\nin vec3 pos;uniform mat4 vp;void main(){gl_Position=vp*vec4(pos,1);}",
            fragment_shader="#version 330\nout vec4 color;void main(){color=vec4(1);}",
        )
        self.post = g.program(vertex_shader=QUAD, fragment_shader=SCREEN)
        self.scenes = {}
        self.buffer = {}
        self.depth = g.depth_renderbuffer(size)
        self.geom = g.texture(size, 4, dtype="f2")
        self.shade = g.texture(size, 4, dtype="f1")
        self.gb = g.framebuffer([self.geom, self.shade], self.depth)
        self.final = g.simple_framebuffer(size, components=3)
        self.smap = g.depth_texture((1536, 1536))
        self.smap.repeat_x = self.smap.repeat_y = False
        self.shfb = g.framebuffer(depth_attachment=self.smap)
        n = np.random.default_rng(1804).random((64, 64))
        hp = n - sum(np.roll(n, s, axis=a) for a in [0, 1] for s in [-1, 1]) * 0.17
        # Ranks spread the highlights evenly. A weak ordered component preserves the etched screen.
        b = np.array([[0, 2], [3, 1]])
        for _ in range(2):
            b = np.block([[4 * b, 4 * b + 2], [4 * b + 3, 4 * b + 1]])
        hp += 1.22 * np.tile(b / 63 - 0.5, (8, 8))
        r = np.argsort(np.argsort(hp.flat)).reshape(64, 64)
        self.noise = g.texture((64, 64), 1, (1 + 253 * r / 4095).astype("u1").tobytes())
        self.quad = g.simple_vertex_array(
            self.post,
            g.buffer(
                np.array([(-1, -1), (1, -1), (-1, 1), (1, 1)], dtype="f4").tobytes()
            ),
            "xy",
        )
        self.scene["shadowmap"] = 2
        for i, name in enumerate(["geom", "shade", "noise"]):
            self.post[name] = [0, 1, 3][i]
        self.active = None
        self.post["ink"].value = ink
        self.post["paper"].value = paper

    def matrix(self, prog, name, m):
        prog[name].write(np.asarray(m.T, dtype="f4").tobytes())

    def add(
        self,
        name,
        mesh,
        indoor=False,
        key=(-3, -2, 3),
        sun=(-0.68, -0.48, 1.22),
        center=(0, 0, 1),
        radius=21,
    ):
        """Register one frozen tableau. Set the shadow bounds to enclose its geometry."""
        if radius <= 0 or name in self.scenes:
            raise ValueError("Use a positive shadow radius and a unique scene name")
        self.scenes[name] = (int(indoor), key, unit(vec(sun)), vec(center), radius)
        vbo = self.gl.buffer(mesh.array().tobytes())
        self.buffer[name] = (
            self.gl.vertex_array(
                self.scene, [(vbo, "3f 3f 2f", "pos", "norm", "props")]
            ),
            self.gl.vertex_array(self.light, [(vbo, "3f 20x", "pos")]),
        )

    def setup(self, name):
        if self.active == name:
            return
        self.active = name
        indoor, key, sun, center, radius = self.scenes[name]
        self.scene["key_position"].value = key
        m = np.diag([1 / radius, 1 / radius, -1 / (radius * 4), 1]) @ view(
            center + sun * radius * 1.5, center
        )
        self.matrix(self.scene, "sunvp", m)
        self.matrix(self.light, "vp", m)
        self.scene["sun"].value = tuple(sun)
        self.shfb.use()
        self.shfb.clear(depth=1)
        self.gl.enable(gl.DEPTH_TEST)
        self.buffer[name][1].render()

    def shot(self, name, eye, target, fov=65, grade=0):
        self.setup(name)
        g = self.gl
        eye = vec(eye)
        m = perspective(fov, *self.size) @ view(eye, target)
        self.matrix(self.scene, "vp", m)
        self.scene["eye"].value = tuple(eye)
        self.scene["indoor"] = self.scenes[name][0]
        self.gb.use()
        self.gb.clear(0, 0, 0, 0, depth=1)
        g.enable(gl.DEPTH_TEST)
        self.smap.use(2)
        self.buffer[name][0].render()
        self.final.use()
        g.disable(gl.DEPTH_TEST)
        self.geom.use(0)
        self.shade.use(1)
        self.noise.use(3)
        self.matrix(self.post, "invvp", np.linalg.inv(m))
        self.post["eye"].value = tuple(eye)
        self.post["indoor"] = self.scenes[name][0]
        self.post["grade"] = grade
        self.quad.render(gl.TRIANGLE_STRIP)
        return Image.frombytes(
            "RGB", self.size, self.final.read(components=3, alignment=1)
        ).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
