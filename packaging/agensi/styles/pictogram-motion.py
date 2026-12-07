DESIGN = ("#efe9d6","#233d39","#ce603b","sans",["#234641","#cc5330","#51817a","#c49a3c"])

def ground(c):
    for i in range(8):
        for j in range(3):
            if (i+j)%2==0:
                c.box((32+112*i,90+118*j,144+112*i,208+118*j),"#dcdcc6")
    frame_line(c,(32,90,928,444),"#a2ad98",2)

def paint(c,forms,t):
    for i,s in enumerate(forms):
        shift=(1-ease(t*4-i/max(len(forms),1)*.35))*36
        ink=INKS[s.ink]
        if s.closed:
            c.skin(s,ink,dx=0,dy=shift)
        else:
            p=move(s.points,0,shift)
            w=max(7,s.weight)
            c.line(p,ink,w)
            for x,y in (p[0],p[-1]): c.dot(x,y,w/2,ink)
