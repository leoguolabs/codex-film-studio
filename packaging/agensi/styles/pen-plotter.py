DESIGN = ("#272722","#f5dcaa","#c34a31","serif",["#373027","#9c3a2a","#536c66","#847044"])

def ground(c):
    c.box((36,91,928,450),"#151a18")
    c.box((32,86,924,444),"#dcceab")
    c.box((43,97,913,433),"#f2e5c7")
    for x in range(80,900,20):
        c.line([(x,428),(x,431 if x%80 else 435)],"#8f8367",1)
    c.line([(42,91),(912,91)],"#a89c7e",2)

def paint(c,forms,t):
    if not forms:
        return
    distance=clamp(t*1.35)*len(forms)
    pen=None
    for i,s in enumerate(forms):
        portion=clamp(distance-i)
        trace=outline(s)
        c.line(trace,"#d6c9ad",1)
        if portion:
            p=partial(trace,portion)
            c.line(p,INKS[s.ink],max(2,s.weight*.58))
            if portion<1 or pen is None or distance==len(forms):
                pen=p[-1]
    if pen:
        x,y=pen
        rail=min(918,max(42,x+12))
        c.line([(rail,92),(rail,428)],"#ad9c7e",2)
        c.box((rail-10,89,rail+10,99),"#554638")
        c.poly([(x-3,y-9),(x+6,y-30),(x+15,y-26),(x+4,y-7)],"#485047")
        c.poly([(x-3,y-9),(x+4,y-7),(x,y)],"#322a25")
