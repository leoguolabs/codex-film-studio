DESIGN = ("#dfd3b7","#282b25","#a5442d","serif",["#2a3028","#76422f","#506052","#433b33"])

def ground(c):
    rng=random.Random(931)
    for i in range(88):
        y=83+i*4.2
        c.line([(32,y),(340,y+rng.uniform(-1,1)),(928,y+.8)],"#c8bfa7",.8)
    frame_line(c,(31,83,929,449),"#605848",2)

def paint(c,forms,t):
    for s in forms:
        ink=INKS[s.ink]
        c.skin(s,ink,ink,2.5)
        if s.closed:
            c.pattern(s,"#d8cdb0","hatch",7+s.ink*2)
            p=partial(outline(s),clamp(t*1.55))
            c.line(p,"#242a22",2.5)
        else:
            c.line(partial(s.points,clamp(t*1.55)),"#e2d7bc",max(1,s.weight*.32))
    if forms and .06<t<.70:
        cut=partial(outline(forms[-1]),(t-.06)/.64)
        x,y=cut[-1]
        c.poly([(x,y),(x+11,y-14),(x+17,y-12),(x+5,y-2)],"#a66a3e")
        c.line([(x,y),(x+3,y-3),(x+2,y-7)],"#f8e9be",2)
