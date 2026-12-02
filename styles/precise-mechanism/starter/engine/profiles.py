"""Extrude planar x,z engineering profiles with holes. Heights are measured along y."""
import numpy as np
import mapbox_earcut
from shapely.geometry import Point, box
from shapely.geometry.polygon import orient

def disk(x,z,r,segments=32):
    return Point(x,z).buffer(r,quad_segs=segments)

def rounded_rect(x0,z0,x1,z1,r):
    return box(x0+r,z0+r,x1-r,z1-r).buffer(r,quad_segs=16)

def extrude(shape,low,high):
    if shape.geom_type=='MultiPolygon':
        return np.concatenate([extrude(p,low,high) for p in shape.geoms])
    poly=orient(shape,sign=1.)
    loops=[np.asarray(r.coords[:-1]) for r in [poly.exterior,*poly.interiors]]
    xy=np.concatenate(loops); ends=np.cumsum([len(r) for r in loops]).astype('uint32')
    triangles=mapbox_earcut.triangulate_float64(xy,ends).reshape(-1,3)
    rows=[]
    for height,side in [(high,1),(low,-1)]:
        pp=xy[triangles[:,::-1] if side==1 else triangles].reshape(-1,2)
        rows.append(np.column_stack((pp[:,0],np.full(len(pp),height),pp[:,1],np.zeros(len(pp)),np.full(len(pp),side),np.zeros(len(pp)))))
    for loop in loops:
        for a,b in zip(loop,np.roll(loop,-1,axis=0)):
            dx,dz=b-a; length=np.hypot(dx,dz)
            if length<1e-8:continue
            n=(dz/length,0,-dx/length)
            rows.append(np.array([(q[0],y,q[1],*n) for q,y in [(a,low),(a,high),(b,high),(a,low),(b,high),(b,low)]]))
    return np.ascontiguousarray(np.concatenate(rows),'f4')
