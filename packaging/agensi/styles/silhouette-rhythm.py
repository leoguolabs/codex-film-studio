DESIGN = ("#302a3b","#f5daad","#eeb373","serif",["#30283a","#593a49","#a45c50","#6e4950"])

def ground(c):
    for y in range(83,453,3):
        c.box((28,y,932,min(453,y+3)),tint("#b87470","#f3c184",(y-83)/370))
    c.dot(718,207,77,"#ffd78d")
    for layer,ink in [(0,"#cc8b71"),(1,"#ad736a")]:
        ridge=[(x,355+layer*31+16*math.sin(x/94+layer*2)) for x in range(28,944,10)]
        c.poly(ridge+[(932,452),(28,452)],ink)
    c.box((28,424,932,454),"#433342")

def paint(c,forms,t):
    for i,s in enumerate(forms):
        # Low opposite-colour rim keeps overlapping profiles individually legible.
        c.skin(s,"#ce8b70",dx=-1,dy=-1.5)
        c.skin(s,INKS[s.ink])
        if not s.closed:
            c.line(s.points,INKS[s.ink],s.weight+1)
