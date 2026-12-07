DESIGN = ("#18282f","#f5dd9c","#e8bd65","serif",["#407fab","#b14945","#dfad50","#54a493"])

def ground(c):
    c.box((30,81,930,451),"#17282e")
    for col in range(4):
        x=43+col*220
        c.poly([(x,438),(x,167),(x+33,122),(x+100,87),(x+168,122),(x+201,167),(x+201,438)],"#45514d")
        c.poly([(x+5,433),(x+5,169),(x+35,127),(x+100,94),(x+165,127),(x+196,169),(x+196,433)],"#265775")
        for i in range(5):
            for j in range(5):
                xx=x+19+i*39; yy=194+j*48
                c.poly([(xx,yy-22),(xx+17,yy),(xx,yy+22),(xx-17,yy)],("#326788","#2b5974")[(i+j)%2])
        c.line([(x+6,432),(x+195,432)],"#b49956",3)

def paint(c,forms,t):
    for s in forms:
        ink=INKS[s.ink]
        p=s.points
        if s.closed:
            centre=(sum(x for x,y in p)/len(p),sum(y for x,y in p)/len(p))
            step=max(1,len(p)//7)
            corners=p[::step]
            c.skin(s,ink)
            for i,a in enumerate(corners):
                b=corners[(i+1)%len(corners)]
                light=.11*(1+math.sin(t*math.tau*.6+i*.81))
                c.poly([a,b,centre],tint(ink,"#fff1a3",light))
                c.line([a,centre],"#3b4340",2)
            c.line(p+p[:1], "#253333",4)
        else:
            c.line(p,"#1c2c31",s.weight+4); c.line(p,ink,s.weight)
