DESIGN = ("#193d69","#edf4d8","#86c7d1","mono",["#f4efd4","#a9d8df","#f5b884","#c5dce9"])

def ground(c):
    grid(c,24,"#284e77")
    frame_line(c,(32,83,928,455),"#8cb2c4")
    for x in range(44,920,12):
        h = 9 if (x-44)%60==0 else 4
        c.line([(x,455-h),(x,455)],"#b0c8ca",1)

def paint(c,forms,t):
    for i,s in enumerate(forms):
        ink = INKS[s.ink]
        path = outline(s)
        c.line(path,"#426386",1)
        progress = clamp(1.55*t-.18*i/max(1,len(forms)))
        active = partial(path,progress)
        if progress>.80 and s.closed:
            c.pattern(s,tint(BG,ink,.38),"hatch",12)
        c.line(active,ink,2.2)
        if active and 0<progress<1:
            cross(c,*active[-1],7,ACC)
    if forms and t>.56:
        allpoints=[p for s in forms for p in s.points]
        a=max(56,min(p[0] for p in allpoints))
        b=min(904,max(p[0] for p in allpoints))
        y=441
        length=mix(a,b,ease((t-.56)/.34))
        c.line([(a,y),(length,y)],ACC,1)
        for x in (a,length):
            c.line([(x-3,y+4),(x+3,y-4)],ACC,1.6)
