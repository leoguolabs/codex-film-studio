"""Clockwork firefly. Eye, iris, wing and tail share one local coordinate system."""
import math
from ink import *

def eye_position(x,y,scale,aim,pulse,tilt):
    """Position of the iris after the same squash and rotation used to draw it."""
    sy=1+.09*pulse
    dx=(3+5.7*aim)*scale/sy
    dy=-3*scale*sy
    angle=math.radians(tilt)
    return x+dx*math.cos(angle)-dy*math.sin(angle), y+dx*math.sin(angle)+dy*math.cos(angle)

def guide(d,x,y,s,t,aim=0,pulse=0,blink=0,tilt=0):
    sy=1+.09*pulse
    with d.layer(x,y,s/sy,s*sy,tilt):
        flap=6*math.sin(t*4)+18*pulse
        for sign in [-1,1]:
            with d.layer(sign*41,5,sign,1,sign*flap):
                d.line(0,0,20,0,MIST,6)
                d.path('M 14 -8 Q 26 -24 52 -16 Q 58 -15 56 -7 L 51 7 Q 47 16 15 10 Z',BD)
                d.path('M 15 -8 Q 27 -23 51 -16 L 47 1 Q 36 5 16 4 Z',BLUE)
                d.line(31,-12,28,4,BD,1.3)
        with d.layer(0,43,1,1+.18*math.sin(t*19)):
            d.path('M -13 -8 Q -12 13 1 28 Q 13 8 11 -7 Z',CD)
            d.path('M -7 -7 Q -5 7 1 15 Q 7 3 5 -6 Z',SUN)
        ax=9+3*math.sin(t*3)-8*pulse
        d.line(11,-37,ax+10,-59,MIST,3);d.ball(ax+10,-59,6,CORAL,CD)
        d.ball(0,0,44,SUN,SD)
        d.oval(-26,14,7,4,CORAL);d.oval(31,12,7,4,CORAL)
        dx=3+aim*3;dy=-3
        d.dot(dx,dy,30,CS);d.dot(dx-1,dy-2,27.6,CREAM)
        for j in range(8):
            a=j*math.pi/4+.18;d.dot(dx+25*math.cos(a),dy+25*math.sin(a),1.2,CS)
        focus=max(0,pulse)
        d.dot(dx,dy,21.5+2*focus,NIGHT)
        if focus>.02:
            d.dot(dx+aim*focus,dy,18.2+2*focus,BD,1.5*focus)
            d.oval(dx-aim*1.8,dy+1,23,21,CS,1.7*focus)
        with d.layer(dx+aim*2.7,dy,1,max(.06,1-blink)):
            d.dot(0,0,11.4,BLUE);d.dot(1,0,5.7,NIGHT);d.dot(-4,-4,2.8,CREAM)
        if blink>.001:
            # A mechanical shutter travels across the dark glass inside its cream rim.
            with d.clipped(circle_path(dx,dy,21.7)):
                edge=dy-22+44*blink
                d.box(dx-25,dy-25,50,edge-dy+25,SD)
                if blink<.98:d.line(dx-25,edge,dx+25,edge,SUN,1.6)
    return eye_position(x,y,s,aim,pulse,tilt)
