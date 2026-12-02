"""Compose pen strokes in millimetres on an A2 landscape sheet."""
import json
from pathlib import Path
from math import sin, cos, tau

FONT = json.loads((Path(__file__).resolve().parents[1]/'fonts/strokes.json').read_text())


def lettering(words,x,baseline,em,tracking=.025):
    paths=[]
    for ch in words:
        glyph=FONT.get(ch)
        if glyph is None: raise ValueError(f'No stroke letter for {ch!r}')
        for path in glyph['paths']:
            paths.append([(x+px*em/1000,baseline-py*em/1000) for px,py in path])
        x+=em*(glyph['adv']/1000+tracking)
    return paths


class Sheet:
    def __init__(self):
        self.strokes=[]
        self.lift=[]
        self.end=[]

    def line(self,group,pen,points,*,double=False,height=None,text=False):
        points=list(points)
        if len(points)<2:return
        flat=[round(float(v),3) for pt in points for v in pt]
        if len(flat)!=2*len(points):raise ValueError('Expected 2D points')
        self.strokes.append(dict(seg=group,p=pen,pts=flat,dbl=double,txt=text))
        if height is not None:
            heights=([height]*len(points) if isinstance(height,(int,float)) else list(height))
            if len(heights)!=len(points):raise ValueError('Height for every vertex')
            xyz=[round(float(v),3) for pt,h in zip(points,heights) for v in (*pt,h)]
            self.lift.append(dict(lv=1,pts=xyz))

    def label(self,words,x,y,em,group='pre',pen=0,**kw):
        for path in lettering(words,x,y,em):
            self.line(group,pen,path,text=True,**kw)

    def rect(self,x,y,w,h,group='pre',pen=0):
        self.line(group,pen,[(x,y),(x+w,y),(x+w,y+h),(x,y+h),(x,y)])

    def ellipse(self,group,pen,x,y,rx,ry,n=100,**kw):
        self.line(group,pen,[(x+rx*cos(tau*i/n),y+ry*sin(tau*i/n)) for i in range(n+1)],**kw)

    def card(self,words,x,baseline,em):
        paths=lettering(words,x,baseline,em)
        self.end.append(dict(strokes=[[round(v,2) for point in p for v in point] for p in paths]))

    def save(self,duration,cuts,anchors,**options):
        groups=list(dict.fromkeys(s['seg'] for s in self.strokes if s['seg']!='pre'))
        if groups!=['field','tone','accent','profile','measure','hero']:
            raise ValueError(f'Program groups in draw order: {groups}')
        if len(cuts)!=9 or cuts!=sorted(set(cuts)) or cuts[0]!=0 or cuts[-1]>=duration:
            raise ValueError('Nine strictly increasing shot starts, first zero, last below duration.')
        if not self.end or not self.lift:raise ValueError('Supply card lettering and relief geometry')
        data=dict(sheet=[594,420],strokes=self.strokes,lift=self.lift,end=self.end,duration=duration,
                  cuts=cuts,anchors=anchors,**options)
        dest=Path('content');dest.mkdir(exist_ok=True)
        (dest/'plot.json').write_text(json.dumps(data,separators=(',',':')))
