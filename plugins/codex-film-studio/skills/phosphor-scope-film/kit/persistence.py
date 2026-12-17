"""Time-sampled rim persistence during a lens handoff and a brief power-off surge."""
import cv2
import numpy as np
from scope import ease

PHASE=np.linspace(0,2*np.pi,181)
CIRCLE=np.column_stack((np.cos(PHASE),np.sin(PHASE)))

def travelling_rim(glass, t, start, duration, orbit):
    """orbit(u) returns the projected centre and radius along the actual transfer."""
    u=(t-start)/duration
    if not 0<u<1.24:return
    intensity=ease(0,.12,u)*(1-ease(.91,1.24,u))
    for lag in range(13,-1,-1):
        past=np.clip(u-lag*.021,0,1)
        if past<=0:continue
        centre,radius=orbit(past)
        light=(37+151*(1-lag/15)**1.35)*intensity
        glass.line(centre+CIRCLE*radius,round(light),2)
    if intensity>.02:
        centre,radius=orbit(min(1,u));k=u*3.6
        glass.tip(*(centre+radius*np.array([np.cos(k),np.sin(k)])),3.4,round(244*intensity))

def switch_surge(image,progress):
    if not 0<progress<.52:return image
    gain=1+.8*np.sin(np.pi*progress/.52)**2
    return cv2.convertScaleAbs(image,alpha=gain)
