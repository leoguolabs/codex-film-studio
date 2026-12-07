DESIGN = ("#f3dfb0","#282330","#c74336","sans",["#e15039","#f1bc35","#315e96","#7e4669"])

def ground(c):
    c.box((31,86,929,450),"#242338")
    c.box((35,90,925,446),"#f2ca5c")
    c.oval((220,94,740,443),"#f8e8c1")
    for y in range(100,441,13):
        for x in range(48+6*((y//13)%2),917,13):
            if ((x-480)/260)**2+((y-269)/175)**2>1.1:
                c.dot(x,y,2.2,"#d98a43")

def paint(c,forms,t):
    for s in forms:
        ink=INKS[s.ink]
        offset=6+4*(1-ease(t*4))
        c.skin(s,"#563654",dx=offset,dy=5)
        c.skin(s,ink,FG,3.6)
        if s.closed and s.ink in (1,2,3):
            c.pattern(s,tint(ink,FG,.59),"dots",8)
        if s.closed and s.ink==0:
            c.line(partial(outline(s),.13),"#fff1cc",2)
