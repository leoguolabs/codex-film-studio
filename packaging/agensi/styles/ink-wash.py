DESIGN = ("#f0e8d5","#302f29","#a64937","serif",["#393d37","#848579","#a94c3a","#586862"])

def ground(c):
    for i in range(3):
        pts=[(x,346+i*25+14*math.sin(x/103+i*1.8)+8*math.sin(x/45+i))
             for x in range(30,936,12)]
        c.poly(pts+[(930,447),(30,447)],["#e2ddc9","#d8d6c1","#cccfba"][i])
    c.box((894,407,915,432),"#ad5141")
    c.line([(899,427),(899,413),(909,413),(904,419),(910,425)],"#ead6b7",2)

def paint(c,forms,t):
    for s in forms:
        ink=INKS[s.ink]
        for offset,blend in [(3,.67),(1.5,.40),(0,.07)]:
            c.skin(s,tint(ink,BG,blend),dx=offset,dy=offset)
        trace=outline(s)
        dry=[(x+1.6*math.sin(j*1.63),y+1.3*math.sin(j*2.48)) for j,(x,y) in enumerate(trace)]
        c.line(partial(dry,clamp(t*1.5)),tint(ink,BG,.37),1)
        if not s.closed:
            c.line(partial(trace,clamp(t*1.6)),ink,s.weight)
