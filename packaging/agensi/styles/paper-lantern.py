DESIGN = ("#232d3b","#ffe8ac","#eab269","serif",["#304751","#a76a43","#526c68","#e3ac67"])

def ground(c):
    for i,color in enumerate(["#161e2c","#4d4844","#797162","#ad8866","#d4ab75","#edcb89"]):
        c.box((28+i*8,82+i*5,932-i*8,452-i*5),color)
    for i in range(24):
        r=134-i*3
        c.oval((480-r*2,264-r,480+r*2,264+r),tint("#edcb89","#ffe6a5",i/24))

def paint(c,forms,t):
    for i,s in enumerate(forms):
        depth=(i+1)/max(1,len(forms))
        dx=math.sin((t-.5)*math.pi)*7*depth
        off=3+5*depth
        c.skin(s,"#bd965f",dx=dx+off,dy=off)
        c.skin(s,tint(INKS[s.ink],"#4a3f39",.45),dx=dx+1,dy=2)
        c.skin(s,INKS[s.ink],dx=dx)
        if not s.closed:
            c.line(move(s.points,dx,-1),"#f4cd8a",1)
