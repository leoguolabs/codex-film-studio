DESIGN = ("#133b32","#f3dba7","#ffbd5a","mono",["#b68a4d","#edc777","#7db898","#f0e8ba"])

def ground(c):
    c.box((23,84,938,450),"#0b2924")
    c.box((28,82,932,444),"#285347")
    for x in (45,915):
        for y in (99,427):
            c.dot(x,y,9,"#c5a86b"); c.dot(x,y,5,"#172d26")
    for i in range(6):
        y=122+i*12
        c.line([(51,y),(108,y),(132,y+24),(187,y+24)],"#406957",2)
        c.dot(187,y+24,2,"#7e986d")

def paint(c,forms,t):
    for i,s in enumerate(forms):
        ink=INKS[s.ink]
        if s.closed:
            c.skin(s,"#183831",ink,3)
            c.pattern(s,"#416656","hatch",10)
            for x,y in s.points[::max(1,len(s.points)//4)][:4]:
                c.dot(x,y,3.5,ink); c.dot(x,y,1.3,"#244137")
        else:
            c.line(s.points,"#142d24",s.weight+4)
            c.line(s.points,ink,s.weight)
            for x,y in [s.points[0],s.points[-1]]:
                c.dot(x,y,6,INKS[1]); c.dot(x,y,2,"#244137")
            if s.travel and s.travel[0] <= t <= s.travel[1]:
                start,end=s.travel
                head=partial(s.points,(t-start)/(end-start))[-1]
                c.dot(*head,7,tint(ink,"#b87235",.4))
                c.dot(*head,3,"#ffefa4")
