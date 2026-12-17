"""GPU printing stage. Texture rows and frame bytes both run top to bottom."""
import io
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageOps
import moderngl
from scipy.ndimage import gaussian_filter

VERTEX = """#version 330
out vec2 uv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}
"""
COMPOSITE = """#version 330
in vec2 uv;out vec4 frag;uniform sampler2D A,B,lettering;uniform float k,opacity;
void main(){vec3 a=texture(A,uv).rgb,b=texture(B,uv).rgb; vec3 c=mix(a,b,k)+.19*k*(1.-k)*(1.-a)*b;
vec4 l=texture(lettering,uv);frag=vec4(mix(c,l.rgb,l.a*opacity),1.);}
"""
def curve(keys,t):
    if isinstance(keys,(int,float)) or not isinstance(keys[0],list): return keys
    if t<=keys[0][0]:return keys[0][1]
    for (a,v),(b,w) in zip(keys,keys[1:]):
        if t<=b:
            q=(t-a)/(b-a); q=q*q*(3-2*q)
            return np.asarray(v)+(np.asarray(w)-v)*q
    return keys[-1][1]

class Stage:
    def __init__(self,root,size):
        self.root=root
        self.size=size
        self.ctx=moderngl.create_standalone_context(require=330)
        self.images={}
        lib=Path(__file__).parent
        hooks=root/'content/subject.glsl'
        source=(lib/'print.frag').read_text().replace('/*SUBJECT_HOOKS*/',(hooks if hooks.exists() else lib/'neutral.glsl').read_text())
        self.program=self.ctx.program(vertex_shader=VERTEX,fragment_shader=source)
        self.composite=self.ctx.program(vertex_shader=VERTEX,fragment_shader=COMPOSITE)
        self.va=self.ctx.vertex_array(self.program,[])
        self.vb=self.ctx.vertex_array(self.composite,[])
        self.targets=[self.ctx.simple_framebuffer(size,components=3) for i in range(3)]
        # A texture attachment is sampled by the optical printer.
        self.layers=[self.ctx.texture(size,3) for i in range(2)]
        self.targets[:2]=[self.ctx.framebuffer(color_attachments=[tex]) for tex in self.layers]
        rng=np.random.default_rng(6820)
        base=gaussian_filter(rng.normal(size=(512,512)),9,mode='wrap')
        noise=np.stack([np.clip(.5+base/(base.std()*5),0,1),rng.random((512,512))],axis=-1)
        self.noise=self.ctx.texture((512,512),2,(noise*255).astype('uint8').tobytes())
        self.noise.repeat_x=self.noise.repeat_y=True
        for i,k in enumerate(('matte','inside','outside','noiseMap')):
            self.program[k].value=i
        for i,k in enumerate(('A','B','lettering')): self.composite[k].value=i
    def image(self,filename,kind):
        key=(str(filename),kind)
        if key not in self.images:
            if isinstance(filename,Image.Image):im=filename
            else:im=Image.open(self.root/filename)
            if kind=='mask':
                a=im.convert('RGBA').getchannel('A')
                im=Image.merge('RGB',(a,a.filter(ImageFilter.GaussianBlur(im.width*.008)),im.convert('RGB').getchannel('R')))
            elif kind=='photo':im=im.convert('L')
            else:im=im.convert('RGBA')
            tex=self.ctx.texture(im.size,len(im.getbands()),im.tobytes(),alignment=1)
            tex.build_mipmaps();tex.filter=(moderngl.LINEAR_MIPMAP_LINEAR,moderngl.LINEAR)
            tex.repeat_x=tex.repeat_y=False
            self.images[key]=tex
        return self.images[key]
    def print_layer(self,s,t,index):
        pr=self.program; self.targets[index].use()
        for i,(file,kind) in enumerate([(s['mask'],'mask'),(s['inside'],'photo'),(s['outside'],'photo')]): self.image(file,kind).use(i)
        self.noise.use(3)
        pr['second'].value=t
        if 'shot' in pr:pr['shot'].value=s.get('id',0)
        for key in ['body','plate','setting','printCtl','optical','motion']:
            if key in pr:pr[key].value=tuple(curve(s[key],t))
        env=curve(s['setting'],t)
        pr['moonPos'].value=tuple(curve(s.get('moon',[env[2],env[0]-.385]),t))
        l=np.zeros((16,4),dtype='f4')
        for i,(x,y,at,intensity) in enumerate(s.get('lamps',[])):
            q=np.clip((t-at)/.75,0,1);l[i]=[x,y,q*q*(3-2*q),intensity*(.98+.02*np.sin(t*4+i))]
        pr['lamps'].write(l.tobytes())
        self.va.render(mode=moderngl.TRIANGLES,vertices=3)
    def expose(self,shots,t,letter,opacity):
        visible=[s for s in shots if s['from']<=t<s['to']]
        if not 1<=len(visible)<=2:raise ValueError(f'Expected one or two exposures at {t}, found {len(visible)}')
        for i,s in enumerate(visible):self.print_layer(s,t,i)
        blend=0.
        if len(visible)==2:
            q=(t-visible[1]['from'])/(visible[0]['to']-visible[1]['from'])
            blend=q*q*(3-2*q)
        self.targets[2].use();self.layers[0].use(0);self.layers[-1].use(1)
        self.image(letter,'letter').use(2);self.composite['k'].value=blend;self.composite['opacity'].value=opacity
        self.vb.render(mode=moderngl.TRIANGLES,vertices=3)
        return self.targets[2].read(components=3,alignment=1)
