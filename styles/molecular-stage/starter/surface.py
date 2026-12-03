"""Orthographic, depth-tested atom surfaces in camera coordinates (positive z faces the viewer)."""
import numpy as np


def project(points, origin, pixels_per_angstrom):
    coords = np.asarray(points)
    return np.stack((origin[0] + coords[..., 0] * pixels_per_angstrom,
                     origin[1] - coords[..., 1] * pixels_per_angstrom), axis=-1)


def surface(background, points, radii, normals, exposure, colors, *, origin, pixels_per_angstrom,
            section=None, retained=None):
    """Render one pose. Return the RGB frame and the index of the visible atom at each pixel.

    points and radii use ångströms. Rotate the baked normals with the same camera as
    the coordinates. section is an optional plane in camera z. A retained atom
    keeps its complete sphere for a labelled cutaway, still subject to depth.
    """
    frame = np.asarray(background).copy()
    points = np.asarray(points, np.float32)
    radii = np.asarray(radii, np.float32)
    normals = np.asarray(normals, np.float32)
    colors = np.asarray(colors, np.float32)
    exposure = np.asarray(exposure, np.float32)
    n = len(points)
    if (points.shape != (n, 3) or normals.shape != (n, 3) or colors.shape != (n, 3)
            or radii.shape != (n,) or exposure.shape != (n,) or pixels_per_angstrom <= 0
            or np.any(radii <= 0) or frame.ndim != 3 or frame.shape[2] != 3):
        raise ValueError('Supply matching atom attributes, positive radii and scale, and an RGB stage')
    retained = np.zeros(n, bool) if retained is None else np.asarray(retained, bool)
    if retained.shape != (n,):
        raise ValueError('The retained mask must have one entry per atom')
    h, w = frame.shape[:2]
    depths = np.full((h, w), -np.inf, np.float32)
    owners = np.full((h, w), -1, np.int32)
    cap = np.zeros((h, w), bool)
    centres = project(points, origin, pixels_per_angstrom)
    sizes = radii * pixels_per_angstrom
    x_axis = np.arange(w, dtype=np.float32) + .5
    y_axis = np.arange(h, dtype=np.float32) + .5
    # Processing front-to-back lets deeply buried atoms skip sphere rasterization.
    for i in np.argsort(points[:, 2] + radii)[::-1]:
        x, y = centres[i]; r = sizes[i]; z = points[i, 2]
        a, b = max(0, int(np.floor(x-r))), min(w, int(np.ceil(x+r)))
        c, d = max(0, int(np.floor(y-r))), min(h, int(np.ceil(y+r)))
        if b <= a or d <= c:
            continue
        dep = depths[c:d, a:b]
        ceiling = np.inf if section is None or retained[i] else section
        if z-radii[i] > ceiling or np.all(dep >= min(z+radii[i], ceiling)):
            continue
        dx, dy = (x_axis[a:b]-x)/r, (y_axis[c:d]-y)/r
        residual = 1 - dx[None, :]**2 - dy[:, None]**2
        dz = np.sqrt(np.maximum(0, residual)) * radii[i]
        front = z + dz
        candidate = np.minimum(front, ceiling)
        visible = (residual >= 0) & (z - dz <= ceiling) & (candidate > dep)
        dep[visible] = candidate[visible]
        owners[c:d, a:b][visible] = i
        cap[c:d, a:b][visible] = front[visible] > ceiling
    y, x = np.nonzero(owners >= 0)
    who = owners[y, x]
    dx = (x_axis[x] - centres[who, 0]) / sizes[who]
    dy = (centres[who, 1] - y_axis[y]) / sizes[who]
    dz = np.sqrt(np.maximum(0, 1 - dx*dx - dy*dy))
    nx, ny, nz = normals[who].T
    broad = np.clip(-.46*nx + .66*ny + .59*nz, -.6, 1)
    fine = np.clip(-.46*dx + .66*dy + .59*dz, -.7, 1)
    shade = (.71 + .27*broad + .25*fine) * (.53 + .47*exposure[who])
    shade[cap[y, x]] = .53 + .24*exposure[who[cap[y, x]]]
    gloss = 12*np.maximum(0, -.25*dx + .35*dy + .90*dz)**12
    frame[y, x] = np.clip(colors[who]*shade[:, None] + gloss[:, None], 0, 255)
    return frame, owners


def align(mobile, reference):
    """Least-squares proper rotation and translation for matched row-vector anchors."""
    mobile, reference = np.asarray(mobile, float), np.asarray(reference, float)
    if mobile.shape != reference.shape or mobile.ndim != 2 or mobile.shape[1] != 3 or len(mobile) < 3:
        raise ValueError('Use three or more matched 3-D anchors')
    a, b = mobile.mean(0), reference.mean(0)
    if min(np.linalg.matrix_rank(mobile-a), np.linalg.matrix_rank(reference-b)) < 2:
        raise ValueError('Alignment anchors must span at least a plane')
    u, _, vt = np.linalg.svd((mobile-a).T @ (reference-b))
    sign = np.sign(np.linalg.det(u @ vt))
    rotation = (u * [1,1,sign]) @ vt
    return rotation, b-a @ rotation
