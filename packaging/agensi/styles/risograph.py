DESIGN = ("#ede3c7","#243c61","#e85864","sans",["#294d7b","#dc5966","#e7bd45","#527b85"])

def ground(c):
    registration(c,"#847f71")
    for x,y,ink in [(56,91,"#294d7b"),(66,91,"#dc5966"),(76,91,"#e7bd45")]:
        c.box((x,y,x+7,y+5),ink)

def paint(c,forms,t):
    for s in forms:
        ink=INKS[s.ink]
        p=clamp((t-s.ink*.075)*4)
        dx=(1-ease(p))*(8+s.ink*2)+1.4
        c.skin(s,tint(BG,INKS[1],.48),dx=-2,dy=1.5)
        if p>0:
            c.skin(s,tint(BG,ink,.86),dx=dx,dy=-1)
            c.skin(s,None,tint(ink,FG,.28),1.3)
            if s.closed: c.pattern(s,tint(ink,BG,.36),"dots",6)
    if 0<t<.65:
        x=mix(38,922,ease(t/.65))
        c.line([(x,89),(x,439)],tint(BG,INKS[2],.50),2)
