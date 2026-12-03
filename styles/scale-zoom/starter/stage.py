"""Scale camera, registered pointing, log instrument, English captions and landing."""
import math,random
import skia
from ink import *
from guide import eye_position,guide

def field(v):
    for unit,base in [('km',1000),('m',1),('cm',.01),('mm',.001),('µm',1e-6),('nm',1e-9)]:
        if v>=base or unit=='nm':
            n=v/base
            return (f'{n:,.0f}' if n>=10 else f'{n:.2g}'),unit

def scatter(seed,n):
    rng=random.Random(seed)
    return [(rng.uniform(-150,1430),rng.uniform(-100,820),rng.uniform(.65,1.65),rng.choice([MIST,MIST,CREAM,SUN])) for _ in range(n)]
STARS=scatter(70,245)
SPARKS=scatter(32,13)

def backdrop(d,bg,t,zoom=1):
    d.box(-800,-800,2900,2400,bg)
    if bg!=NIGHT:return
    with d.layer(640,360,zoom**.18):
        for x,y,r,c in STARS:d.dot(x-640,y-360,r,c)
        for i,(x,y,r,c) in enumerate(SPARKS):d.spark(x-640,y-360,r*4*(1+.15*math.sin(t*1.9+i)),c)

def target_line(d,A,B,u,t):
    dx,dy=B[0]-A[0],B[1]-A[1];length=math.hypot(dx,dy)
    if length<55:return
    front=max(0,(length-22)*ramp(u,.47,.61))
    for j in range(int(length/11)+1):
        dist=32+j*11+(t*12)%11
        if dist>min(length-20,front):break
        d.dot(A[0]+dist*dx/length,A[1]+dist*dy/length,2.2*clamp((front-dist)/8),SUN)
    k=spring((u-.61)*7)
    if k>.001:
        radius=17+35*(1-k)
        d.dot(*B,radius,SUN,2.1)
        for j in range(20):
            a=(j/20+t*.017)*2*math.pi;d.dot(B[0]+(radius+8)*math.cos(a),B[1]+(radius+8)*math.sin(a),1,SUN)

def label(d,x,y,tag,name,active,align='left'):
    if active<=0:return
    width=max(font(21,600).measureText(name),font(12,600).measureText(tag))+8
    x0=x if align=='left' else x-width
    d.c.save();d.c.clipRect(skia.Rect.MakeXYWH(x0-2,y-20,(width+5)*clamp(active),57))
    d.text(x,y,tag,12,SUN,650,align);d.text(x,y+25,name,21,CREAM,600,align);d.c.restore()

def heading(d,lines,x,y,t,size=78):
    for row,line in enumerate(lines):
        xx=x
        for j,word in enumerate(line.split()):
            k=spring(t-row*.26-j*.13)
            if k>0:
                d.c.save();d.c.clipRect(skia.Rect.MakeXYWH(x-4,y+row*size-size,900,size+15))
                d.text(xx,y+row*size+(1-k)*(size+16),word,size,CREAM,720);d.c.restore()
            xx+=font(size,720).measureText(word+' ')

def instrument(d,film,stops,view,t,final,light):
    if t<2.7:return
    q=ramp(final,0,.95)
    x=mix(803,120,q);y=mix(665,455,q);length=mix(385,1036,q)
    logs=[math.log10(s['width_m']) for s in stops]
    a,b=logs[0],logs[-1]
    def pos(v):return x+(v-a)/(b-a)*length
    if light and q<.01:d.box(782,551,444,160,NIGHT,12)
    if q<.99:
        size,unit=field(view);d.text(x,y-84,'F I E L D   O F   V I E W',11,MIST,650)
        w=d.text(x,y-44,size,34,CREAM,650);d.text(x+w+9,y-44,unit,20,MIST,500)
    reveal=ramp(t,2.7,3.4);d.line(x,y,x+length*reveal,y,N3,6+3*q)
    ledger=clamp((math.log10(view)-a)/(b-a))
    progress=ledger if final<=0 else mix(1,ramp(final,1,3),q)
    if progress>.001:d.line(x,y,x+progress*length,y,SUN,5+2*q)
    for exponent in range(math.floor(min(a,b)),math.ceil(max(a,b))+1):
        px=pos(exponent)
        if x<=px<=x+length*reveal:d.line(px,y+8,px,y+13,N3,2)
    for j,st in enumerate(stops):
        px=pos(logs[j]);lit=px<=x+length*progress+2
        if px>x+length*reveal+1:continue
        s=mix(7,19,q)
        if abs(px-pos(math.log10(view)))<5 and final<=0:d.dot(px,y-13,s+4,SUN,1.2)
        film.icon(d,j,px,y-13,s,lit)
        if q>.95:
            # Nearby orders of magnitude need alternate label baselines.
            yy=y+34+st.get('icon_row',0)*27
            d.text(px,yy,st['short'],18,CREAM,600,'center')
    if final>0:
        gk=ramp(final,.7,2.85);guide(d,mix(x,x+length,gk),y-67-22*math.sin(gk*math.pi),.62,t,.7,0,1-ramp(abs(final-3.45),.02,.13),-7)

def caption(d,lines,t,light):
    cue=next((v for v in lines if v['at']<=t<v['until']),None)
    if not cue:return
    k=ramp(t,cue['at'],cue['at']+.16);y=666+(1-k)*18
    parts=cue.get('caption',cue['text']).split('|')
    size=25
    size=min(size,25*695/max(1,max(font(25,520).measureText(p) for p in parts)))
    if light:d.box(42,y-34, max(font(size,520).measureText(p) for p in parts)+46,32*len(parts)+15,NIGHT,7)
    d.box(60,y-24,3,29*len(parts),SUN,1)
    for j,s in enumerate(parts):d.text(72,y+29*j,s,size,CREAM if j==0 else MIST,520)

def render(d,film,t,lines,*,overlay=True):
    cfg=film.DATA;stops=cfg['stops'];final_at=cfg['final_at'];final=t-final_at
    i=max(j for j,s in enumerate(stops) if s['at']<=t)
    st=stops[i];end=stops[i+1]['at'] if i+1<len(stops) else final_at
    age=t-st['at'];span=end-st['at'];u=clamp(age/span);bg=st.get('ground',NIGHT)
    A=st.get('guide',[285,490,1.18]);B=st['target']
    if hasattr(film,'pose'): A,B=film.pose(i,t,u,A,B)
    gx,gy,gs=A;gx+=3*math.sin(2*t);gy+=4*math.sin(t*2.8)
    blink=1-ramp(abs((t+.45)%3.95-1.7),.035,.115)
    if t<2.0:blink=1-ramp(abs(t-.64),.035,.12)
    pulse=math.sin(2*math.pi*clamp((u-.40)/.13))*ramp(u,.39,.41)*(1-ramp(u,.51,.54))
    gaze=(B[0]-gx)/max(120,abs(B[0]-gx))
    if t<1.1:gaze=mix(-1,1,ramp(t,.12,.44))-ramp(t,.77,1.1)*.65
    tilt=-5+4*math.sin(t*1.7)
    eye=eye_position(gx,gy,gs,gaze,pulse,tilt)
    if st.get('dive_from')=='lens':
        shift=ramp(u,.72,.86)
        B=(mix(B[0],eye[0],shift),mix(B[1],eye[1],shift))
    entry_zoom=st.get('entry_zoom',1)
    entry=math.exp(math.log(entry_zoom)*(1-ramp(age,.35,2.55))) if i else 1
    openz=math.exp(math.log(st.get('open_zoom',7.1))*(1-ramp(t,1.05,2.55))) if i==0 else 1
    creep=1+.027*ramp(u,.05,.83)
    dive=ramp(t,end-st.get('dive',1.0),end) if final<0 else 1
    view=st['width_m']/(creep*entry)
    if i+1<len(stops):
        view=math.exp(mix(math.log(view),math.log(stops[i+1]['width_m']/stops[i+1].get('entry_zoom',1)),dive))
    if final<0:
        # Camera first moves toward the glass, then the next world grows inside it.
        dive_zoom=math.exp(math.log(12)*dive) if st.get('dive_from')=='lens' else 1+1.05*dive
        magnification=creep*dive_zoom*openz
        if st.get('finish')=='gather':
            magnification=creep*math.exp(-5.0*dive)
        pivot=eye if openz>1.0001 else B
        # Pin the opening eye to frame centre until the pull-back reveals its staging.
        spread=(1-1/openz)/(1-1/max(1.001,st.get('open_zoom',7.1)))
        tx=(640-pivot[0])*spread;ty=(360-pivot[1])*spread
        tx+=(640-B[0])*dive;ty+=(360-B[1])*dive
        if st.get('finish')=='gather':
            tx=(1188-B[0])*dive;ty=(665-B[1])*dive
        if entry!=1:
            ex,ey=st.get('entry_focus',B)
            # Apply an initial close-up about the physical contact before the camera settles.
            tx+=(pivot[0]-ex)*(entry-1)+(640-ex)*(entry-1)/(entry_zoom-1)
            ty+=(pivot[1]-ey)*(entry-1)+(360-ey)*(entry-1)/(entry_zoom-1)
            magnification*=entry
        backdrop(d,bg,t,magnification)
        with d.layer(pivot[0]+tx,pivot[1]+ty,magnification):
            with d.layer(-pivot[0],-pivot[1]):
                film.world(d,i,t,u)
                if u>.47:target_line(d,eye,B,u,t)
                guide(d,gx,gy,gs,t,gaze,pulse,blink,tilt)
        if i==0 and t<end-st.get('dive',1):
            x,y=cfg.get('title_xy',[70,175])
            heading(d,cfg['title_lines'],x,y,t-2.1,cfg.get('title_size',78))
            if t>3.2:d.text(x+2,y+cfg.get('title_size',78)*(len(cfg['title_lines'])-1)+40,cfg['deck'],21,MIST,500)
        if i and dive<.02:
            x,y=st.get('label_xy',[76,109]);label(d,x,y,st.get('tag','MEASUREMENT'),st['label'],ramp(age,.15,.75))
        if .64<u and dive<.01 and st.get('next'):
            lx,ly=st.get('next_xy',[B[0]-115,B[1]-58])
            d.line(B[0],B[1]-23,lx,ly+7,SUN,1.1)
            label(d,lx,ly-18,'NEXT STOP',st['next'],ramp(u,.64,.72),'right' if lx<B[0] else 'left')
        if dive>.001 and st.get('finish')!='gather':
            bx=B[0]+(640-B[0])*dive;by=B[1]+(360-B[1])*dive
            r=18*math.exp(math.log(91)*dive)
            if st.get('dive_from')=='lens':
                r=18*math.exp(math.log(91)*dive**2.3)
            if st.get('transition')=='strata':
                for mult,col in [(1.65,MIST),(1.44,CREAM),(1.26,BLUE),(1.13,MINT)]:d.dot(bx,by,r*mult,col)
            elif st.get('dive_from')=='lens':
                for mult,col in [(1.6,SD),(1.45,CREAM),(1.26,NIGHT),(1.12,BLUE)]:d.dot(bx,by,r*mult,col)
            d.dot(bx,by,r+4,SUN)
            with d.clipped(circle_path(bx,by,r)):
                if i+1<len(stops):
                    # Print the actual incoming camera, pose and ground inside the lens.
                    # A full-size aperture then agrees with the first frame at the cut.
                    dst=stops[i+1]
                    focus=dst.get('entry_focus',(640,360)) if dst.get('entry_zoom',1)==1 else (640,360)
                    scale=.12+.88*dive
                    ex=mix(focus[0],640,dive);ey=mix(focus[1],360,dive)
                    with d.layer(bx-ex*scale,by-ey*scale,scale):
                        render(d,film,end,lines,overlay=False)
                else:backdrop(d,NIGHT,t)
    else:
        backdrop(d,NIGHT,t)
        heading(d,cfg['end_lines'],120,248,final-.45,cfg.get('end_size',71))
        if final>1.05:d.text(124,248+cfg.get('end_size',71)*(len(cfg['end_lines'])-1)+47,cfg['end_deck'],23,SUN,550)
        if final>3.2:d.text(1178,633,cfg['credit'],16,MIST,600,'right')
    if not overlay:return
    instrument(d,film,stops,view,t,max(0,final),(bg!=NIGHT or (dive>.28 and i+1<len(stops) and stops[i+1].get('ground',NIGHT)!=NIGHT)) and final<0)
    caption(d,lines,t,bg!=NIGHT and final<0)
