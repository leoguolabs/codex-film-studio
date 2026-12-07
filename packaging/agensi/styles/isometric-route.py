DESIGN = ("#e9e1ca","#273f42","#cf6647","serif",["#426a67","#c96947","#e8bb6a","#657c91"])

def project(x,y):
    return (480+(x-480)*.77-(y-260)*.61,268+(x-480)*.18+(y-260)*.54)

def ground(c):
    top=[project(x,y) for x,y in [(56,86),(904,86),(904,444),(56,444)]]
    c.poly(move(top,0,17),"#927a55")
    c.poly(top,"#d4d8b8")
    for x in range(80,901,50):
        c.line([project(x,86),project(x,444)],"#abb9a3",1)
    for y in range(100,441,50):
        c.line([project(56,y),project(904,y)],"#abb9a3",1)

def paint(c,forms,t):
    for s in forms:
        points=[project(x,y) for x,y in s.points]
        ink=INKS[s.ink]
        if s.closed:
            height=5+6*(s.ink+1)*(.65+.35*ease(t*2))
            roof=move(points,0,-height)
            for i,(x,y) in enumerate(points):
                j=(i+1)%len(points)
                c.poly([(x,y),points[j],roof[j],roof[i]],tint(ink,"#303c32",.25+.15*(i%2)))
            c.poly(roof,ink)
            c.line(roof+roof[:1],tint(ink,FG,.35),1)
        else:
            c.line(points,"#eee3c7",s.weight+5)
            c.line(points,ink,s.weight)
            if s.travel and t >= s.travel[0]:
                start,end=s.travel
                head=partial(points,ease((t-start)/(end-start)))[-1]
                c.line([head,(head[0],head[1]-14)],FG,2)
                c.dot(head[0],head[1]-15,5,ACC)
