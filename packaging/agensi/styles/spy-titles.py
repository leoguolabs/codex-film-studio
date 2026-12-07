DESIGN = ("#e6cba2","#302624","#a93e32","sans",["#282a29","#b64433","#cf9d48","#665a50"])

def ground(c):
    c.poly([(28,90),(275,90),(175,450),(28,450)],"#bd5140")
    c.poly([(720,90),(932,90),(932,450),(785,450)],"#d4a65d")
    c.poly([(28,419),(932,358),(932,390),(28,445)],"#544136")

def paint(c,forms,t):
    for i,s in enumerate(forms):
        enter=-(1-ease(t*3.7))*48
        c.skin(s,"#f4d9ac",dx=enter+2,dy=2)
        c.skin(s,INKS[s.ink],dx=enter)
    if t<.22:
        width=(1-ease(t/.22))*140
        c.poly([(28,83),(28+width,83),(28+width*.55,450),(28,450)],"#272827")
