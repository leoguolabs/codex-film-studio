DESIGN = ("#f4e1ba","#802c24","#b37b32","serif",["#ac392d","#c94e37","#92372c","#c08939"])

def ground(c):
    for x in range(40,921,32):
        for y in (92,442):
            c.poly([(x-8,y),(x,y-6),(x+8,y),(x,y+6)],"#c36c4d")
    for x in (39,921):
        c.line([(x,101),(x,432)],"#ba6a4e",2)

def paint(c,forms,t):
    for i,s in enumerate(forms):
        shadow=3+3*math.sin(t*math.pi)
        c.skin(s,"#d4b08d",dx=shadow,dy=shadow)
        c.skin(s,INKS[s.ink])
        if s.closed:
            # Punch tapered slits around the interior of each face.
            p=s.points
            cx=sum(x for x,y in p)/len(p); cy=sum(y for x,y in p)/len(p)
            for j in range(0,len(p),max(1,len(p)//7)):
                x,y=p[j]; nx,ny=p[(j+1)%len(p)]
                sx=mix(cx,x,.76); sy=mix(cy,y,.76)
                qx=mix(cx,nx,.68); qy=mix(cy,ny,.68)
                c.poly([(sx,sy),(qx,qy),(mix(cx,sx,.75),mix(cy,sy,.75))],"#f1dcb4")
