"""Annotation sizes are expressed in the 1920 x 1080 master coordinate system."""
import numpy as np
from .lettering import Sheet,face
from .solid import ease
INK='#222429'; GREY='#696863'
PAPER=(243/255,240/255,234/255)
NEUTRAL=(221/255,216/255,207/255); IVORY=(250/255,248/255,242/255)
GOLD=(230/255,185/255,79/255); JADE=(121/255,176/255,159/255)
VIOLET=(138/255,151/255,212/255); RED=(232/255,71/255,42/255)
class Atlas(Sheet):
    def figure(self,number,subject,extra=''):
        self.text(106,92,f'FIG. {number:02}    /    {subject.upper()}'+('     ·     '+extra.upper() if extra else ''),16,GREY,mono=True)
    def headline(self,lines,reveal=1):
        for i,line in enumerate(lines):self.text(105,199+72*i,line,68,INK,True,p=reveal)
    def pin(self,anchor,end,name,detail,hue,p=1):
        if p<=0 or not (-4<anchor[0]<1924 and -4<anchor[1]<1084):return
        x,y=end; a=np.array(anchor); left=x<a[0]
        title_width=face(31,bold=True).getlength(name)
        terminal=np.array([x+title_width+19 if left else x-17,y-10])
        elbow=terminal+[21 if left else -21,0]; head=a+min(1,p*2)*(elbow-a)
        self.line([a,head],GREY,1);self.circle(*a,3,GREY,GREY)
        if p>.5:
            self.line([head,terminal],GREY,1)
            color=tuple(round(255*v) for v in hue)
            self.circle(*terminal,6,color,color)
            self.text(x,y,name,31,INK,True,p=ease(.42,.95,p))
            self.text(x,y+32,detail,21,GREY,p=ease(.50,1,p))
    def subtitle(self,cue,t):
        if not cue['start']<=t<cue['end']:return
        lines=cue.get('caption',[cue['text']]);size=33; y=995-(len(lines)-1)*40
        for j,line in enumerate(lines):self.text(106,y+j*40,line,size,INK)


    def caption(self,cue,t):
        self.subtitle(cue,t)
