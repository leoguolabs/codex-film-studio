DESIGN = ("#eee9d9","#221e22","#696367","serif",["#282629","#858087","#c6c1ba","#f4efdf"])

def ground(c):
    c.poly([(33,86),(922,86),(900,447),(33,447)],"#27262b")
    c.poly([(40,93),(915,93),(893,440),(40,440)],"#f7f1de")

def paint(c,forms,t):
    for s in forms:
        c.skin(s,INKS[s.ink],FG,3)
        if s.closed and s.ink in (1,2):
            c.pattern(s,"#524e55","dots",7)
    # An inset repeats a live detail of the action with a tighter crop.
    if forms and t>.18:
        subject=next((shape for shape in forms if shape.detail),forms[-1])
        x,y=subject.points[0]
        k=c.k
        cx=clamp(x,130,830); cy=clamp(y,163,376)
        crop=c.image.crop((round((cx-91)*k),round((cy-54)*k),round((cx+91)*k),round((cy+54)*k)))
        # Anchor the inset to the side opposite the subject's final authored position.
        final_x=subject.pose(1).points[0][0]
        subject.pose(t)
        left_edge = final_x >= 480
        dock = 46 if left_edge else 682
        direction = -1 if left_edge else 1
        left=round(dock+direction*250*(1-ease((t-.18)/.22)))
        c.box((left-5,91,left+224,220),FG)
        c.box((left-2,94,left+221,217),"#fbf6e8")
        c.image.paste(crop.resize((max(1,round(216*k)),max(1,round(116*k))),Image.Resampling.BICUBIC),
                      (round(left*k),round(98*k)))
    for i in range(9):
        y=310+i*13
        c.line([(35,y),(55+(i%4)*12,y-7)],"#555158",1)
