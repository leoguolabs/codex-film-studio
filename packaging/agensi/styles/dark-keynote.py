DESIGN = ("#0b101c","#f2f5fc","#78bbff","sans",["#7eb7ff","#b8a7ed","#51caba","#dde7fa"])

def ground(c):
    grid(c,44,"#121c2a")
    for i in range(20):
        c.box((40+i,98+i,920-i,442-i),tint("#101726","#222e43",i/19))
    c.line([(59,117),(899,117)],"#4b5d78",1)
    for i,ink in enumerate(["#657e9a","#536781","#465973"]):
        c.dot(70+i*12,108,3,ink)

def paint(c,forms,t):
    for i,s in enumerate(forms):
        ink=INKS[s.ink]
        lift=(1-ease(t*3.5))*27
        c.skin(s,"#101725",dx=3,dy=lift+5)
        c.skin(s,tint(ink,"#15243a",.40),ink,2,dy=lift)
        if s.closed:
            top=sorted(s.points,key=lambda p:p[1])[0]
            if t<.7: c.dot(top[0],top[1]+lift,2,tint(ink,"white",.45))
    x=mix(62,898,ease(t))
    c.line([(62,432),(x,432)],ACC,2)
