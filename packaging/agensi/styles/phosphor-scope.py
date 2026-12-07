DESIGN = ("#071a18","#baf8c7","#e6fa96","mono",["#62e39d","#d4f98a","#4ad1c6","#f4ce86"])

def ground(c):
    grid(c,40,"#183a2e")
    frame_line(c,(32,83,928,455),"#42705a",2)
    for x in range(40,925,8):
        c.line([(x,266),(x,269 if x%40 else 273)],"#467156",1)

def paint(c,forms,t):
    for i,s in enumerate(forms):
        trace = outline(s)
        ink = INKS[s.ink]
        c.line(trace,tint(BG,ink,.23),1)
        progress = clamp(t*1.55 - .12*(i/max(1,len(forms))))
        path = partial(trace,progress)
        for weight,volume in [(10,.12),(5,.35),(2,.92)]:
            c.line(path,tint(BG,ink,volume),weight)
        if 0 < progress < 1:
            x,y = path[-1]
            c.dot(x,y,3,FG)
        elif path and progress:
            head = partial(trace,(t*1.15+i*.19)%1)[-1]
            c.dot(*head,2,ink)
