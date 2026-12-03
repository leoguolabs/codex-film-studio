"""Bake ambient accessibility and a low-frequency surface orientation at the atom centers."""
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
def exposure(xyz):
    step=2.;low=xyz.min(0)-40.;v=(xyz-low)/step
    count=np.zeros(np.ceil(v.max(0)+22).astype(int),'f4');np.add.at(count,tuple(v.round().astype(int).T),1.)
    smooth=gaussian_filter(count,1.8)
    gradient=np.gradient(smooth)
    normal=-np.column_stack([map_coordinates(g,v.T,order=1) for g in gradient])
    normal=normal/np.maximum(np.linalg.norm(normal,axis=1,keepdims=True),.00001)
    occluder=gaussian_filter(count,.9)
    # Integrate open sky along outward normals. This darkens the actual cavity and crevices.
    total=np.zeros(len(v));weight=np.zeros(len(v))
    for i in range(36):
        y=1-2*(i+.5)/36;rad=np.sqrt(1-y*y);ang=i*2.39996323
        u=np.array([rad*np.cos(ang),y,rad*np.sin(ang)]);cos=np.maximum(0,normal@u)
        blocked=np.zeros(len(v))
        for distance in (4,7,11,16,23,31):
            den=map_coordinates(occluder,(v+u*distance/step).T,order=1,mode='constant')
            blocked=np.maximum(blocked,np.clip((den-.05)/.35,0,1)*(1-.30*distance/31))
        total+=cos*(1-blocked);weight+=cos
    return np.column_stack([normal,np.clip(total/np.maximum(weight,1e-6),0,1)])
