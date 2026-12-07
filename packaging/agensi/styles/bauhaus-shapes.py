DESIGN = ("#f2e8cf","#282921","#196750","sans",["#1a654b","#e7ae2b","#244f9c","#b44936"])

def ground(c):
    c.box((48,422,910,425),"#2d3027")
    c.box((48,100,57,135),"#bc4733")
    for x in range(75,909,24):
        c.line([(x,426),(x,431 if x%3 else 434)],"#938c76",1)

def paint(c,forms,t):
    for i,s in enumerate(forms):
        ink=INKS[s.ink]
        settle=1-ease(t*3.2)
        dx=-38*settle
        dy=20*settle
        c.skin(s,tint(BG,"#6f634c",.18),dx=dx+4,dy=dy+6)
        c.skin(s,ink,dx=dx,dy=dy)
        if not s.closed:
            c.dot(s.points[0][0]+dx,s.points[0][1]+dy,4,INKS[1])
