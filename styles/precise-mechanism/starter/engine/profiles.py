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


def involute_outline(teeth, module, *, internal=False, pressure_angle=20, backlash=0):
    """Planar tooth outline. For an internal gear, subtract it from the ring blank.

    Use the same module and pressure angle on both gears. Backlash reduces the
    full tooth thickness at the pitch circle by the supplied length.
    """
    import math
    from shapely.geometry import Polygon
    if not isinstance(teeth, int) or teeth < 3 or module <= 0 or not 0 < pressure_angle < 90:
        raise ValueError('Supply a positive module, at least three teeth and a valid pressure angle')
    pitch = teeth * module / 2
    if not 0 <= backlash < math.pi * module / 2:
        raise ValueError('Backlash must leave a positive tooth thickness')
    angle = math.radians(pressure_angle)
    base = pitch * math.cos(angle)
    root = pitch + (1.24 if internal else -1.24) * module
    tip = pitch + (-.92 if internal else .92) * module

    def half_width(radius):
        a = math.acos(min(1, base / radius))
        delta = (math.tan(a) - a) - (math.tan(angle) - angle)
        return math.pi / (2 * teeth) + (delta if internal else -delta) - backlash / (2 * pitch)

    radii = np.linspace(root, tip, 19)
    tooth = [(-math.pi / teeth, root)]
    tooth.extend((-half_width(radius), radius) for radius in radii)
    tooth.extend((a, tip) for a in np.linspace(-half_width(tip), half_width(tip), 8)[1:-1])
    tooth.extend((half_width(radius), radius) for radius in radii[::-1])
    phase = math.pi / teeth if internal else 0.
    vertices = []
    for k in range(teeth):
        centre = k * math.tau / teeth + phase
        vertices.extend((r * math.cos(centre + a), r * math.sin(centre + a)) for a, r in tooth)
    outline = Polygon(vertices)
    if not outline.is_valid:
        raise ValueError('These dimensions produce overlapping tooth flanks')
    return outline
