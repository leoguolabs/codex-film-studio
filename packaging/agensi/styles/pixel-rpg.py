DESIGN = ("#171b34","#f8e9be","#f7be53","mono",["#9be2c2","#f0b854","#a68ed2","#608dbc"])

def ground(c):
    c.box((28,82,932,450),"#393c61")
    c.box((35,89,925,443),"#2d3952")
    for j in range(12):
        for i in range(30):
            x=36+30*i; y=91+29*j
            tone=("#415470","#3b506c","#43576c")[(i*31+j*13)%3]
            c.box((x,y,x+29,y+28),tone)
            if (i+3*j)%5==0:
                c.box((x+8,y+19,x+11,y+22),"#688478")
                c.box((x+12,y+16,x+15,y+19),"#688478")

def paint(c,forms,t):
    # Draw the sprites on their actual low-resolution grid, then enlarge the raster.
    miniature=Image.new("RGBA",(240,135))
    d=ImageDraw.Draw(miniature)
    for s in forms:
        p=[(round(x/4),round(y/4)) for x,y in s.points]
        ink=INKS[s.ink]
        if s.closed:
            d.polygon([(x+1,y+1) for x,y in p],fill="#202d42")
            d.polygon(p,fill=ink,outline="#202d42")
        else:
            d.line(p,fill=ink,width=max(1,round(s.weight/4)))
    overlay=miniature.resize(c.image.size,Image.Resampling.NEAREST)
    c.image.paste(overlay,mask=overlay.getchannel("A"))
    if forms:
        x,y=forms[-1].points[0]
        y=4*round((y-13-3*math.sin(t*math.tau))/4)
        x=4*round(x/4)
        c.poly([(x-7,y-4),(x+7,y-4),(x,y+3)],ACC)
