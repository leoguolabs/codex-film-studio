DESIGN = ("#f3ecdb","#303b3a","#dfac43","sans",["#2a3937","#cb9241","#5e7776","#8a6d63"])

def ground(c):
    grid(c,17,"#c7c9b5",True)
    c.poly([(39,85),(147,85),(136,95),(147,105),(39,105)],"#eac368")
    c.line([(41,440),(917,442)],"#848b7a",1)

def paint(c,forms,t):
    for i,s in enumerate(forms):
        ink=INKS[s.ink]
        progress=clamp(t*2.8-i/max(1,len(forms))*.90)
        p=outline(s)
        if s.closed and progress>.78:
            c.skin(s,tint(BG,ink,.20),dx=3,dy=4)
            c.skin(s,tint(BG,ink,.34))
        c.line(partial(p,progress),ink,max(2,s.weight*.73))
        if progress>0 and progress<1:
            x,y=partial(p,progress)[-1]
            c.line([(x,y),(x+7,y-10)],"#363a32",3)
