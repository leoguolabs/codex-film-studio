"""Small z-up mesh builder. Distances are in metres."""

import math
import numpy as np

TAU = math.tau


def vec(v):
    return np.array(v, dtype=float)


def unit(v):
    return v / max(np.linalg.norm(v), 1e-12)


def basis(d):
    d = unit(vec(d))
    u = unit(np.cross(d, [0, 0, 1] if abs(d[2]) < 0.9 else [0, 1, 0]))
    return u, np.cross(d, u), d


def rz(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


class Mesh:
    def __init__(self):
        self.chunks = []

    def faces(self, vertices, indices, tone, mat=0, smooth=False):
        v = np.asarray(vertices, dtype=float)
        ix = np.array(indices)
        t = v[ix]
        n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
        if smooth:
            norms = np.zeros_like(v)
            for i in range(3):
                np.add.at(norms, ix[:, i], n)
            n = (
                norms / np.maximum(np.linalg.norm(norms, axis=1, keepdims=True), 1e-9)
            )[ix]
        else:
            n = np.repeat(
                (n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9))[
                    :, None, :
                ],
                3,
                axis=1,
            )
        block = np.zeros((len(t), 3, 8), dtype="f4")
        block[:, :, :3] = t
        block[:, :, 3:6] = n
        block[:, :, 6:] = [tone, mat]
        self.chunks.append(block.reshape(-1, 8))

    def box(self, c, dim, tone=0.6, mat=1, rot=None):
        signs = (
            np.array(
                [
                    [-1, -1, -1],
                    [1, -1, -1],
                    [1, 1, -1],
                    [-1, 1, -1],
                    [-1, -1, 1],
                    [1, -1, 1],
                    [1, 1, 1],
                    [-1, 1, 1],
                ]
            )
            * vec(dim)
            / 2
        )
        if rot is not None:
            signs = signs @ rot.T
        self.faces(
            signs + vec(c),
            [
                (0, 2, 1),
                (0, 3, 2),
                (4, 5, 6),
                (4, 6, 7),
                (0, 1, 5),
                (0, 5, 4),
                (1, 2, 6),
                (1, 6, 5),
                (2, 3, 7),
                (2, 7, 6),
                (3, 0, 4),
                (3, 4, 7),
            ],
            tone,
            mat,
        )

    def beam(self, a, b, w, h=None, tone=0.48, mat=1):
        a, b = vec(a), vec(b)
        u, v, d = basis(b - a)
        self.box(
            (a + b) / 2,
            (w, h or w, np.linalg.norm(b - a)),
            tone,
            mat,
            np.column_stack((u, v, d)),
        )

    def pipe(self, a, b, r, tone=0.48, mat=2, n=12, r2=None):
        a, b = vec(a), vec(b)
        u, v, d = basis(b - a)
        angles = np.arange(n) * TAU / n
        q = np.cos(angles)[:, None] * u + np.sin(angles)[:, None] * v
        verts = np.vstack((a + q * r, b + q * (r if r2 is None else r2), a, b))
        faces = []
        for i in range(n):
            j = (i + 1) % n
            faces.extend(
                [
                    (i, j, n + j),
                    (i, n + j, n + i),
                    (2 * n, j, i),
                    (2 * n + 1, n + i, n + j),
                ]
            )
        self.faces(verts, faces, tone, mat)

    def ell(self, c, s, tone=0.6, mat=0, rot=None, rows=12, n=18):
        phi = np.linspace(-np.pi / 2, np.pi / 2, rows + 1)[:, None]
        a = np.arange(n) * TAU / n
        v = np.stack(
            np.broadcast_arrays(
                np.cos(phi) * np.cos(a), np.cos(phi) * np.sin(a), np.sin(phi)
            ),
            axis=-1,
        ).reshape(-1, 3) * vec(s)
        if rot is not None:
            v = v @ rot.T
        faces = []
        for j in range(rows):
            for i in range(n):
                k = j * n + i
                l = j * n + (i + 1) % n
                faces.extend([(k, l, l + n), (k, l + n, k + n)])
        self.faces(v + vec(c), faces, tone, mat, True)

    def ring(self, c, axis, r, tube, tone=0.65, sides=40):
        u, v, _ = basis(axis)
        a = np.arange(sides + 1) * TAU / sides
        pts = vec(c) + r * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * v)
        for p, q in zip(pts[:-1], pts[1:]):
            self.pipe(p, q, tube, tone, n=6)

    def extend(self, m, c=(0, 0, 0), angle=0, scale=1):
        a = np.concatenate(m.chunks).copy()
        rot = rz(angle)
        a[:, :3] = (a[:, :3] * scale) @ rot.T + vec(c)
        a[:, 3:6] = a[:, 3:6] @ rot.T
        self.chunks.append(a)

    def array(self):
        return np.ascontiguousarray(np.concatenate(self.chunks), dtype="f4")


def curve(m, pts, r, tone=0.6, mat=2, n=6):
    for a, b in zip(pts[:-1], pts[1:]):
        m.pipe(a, b, r, tone, mat, n)


def wheel(m, c, axis, r, spokes=10):
    c = vec(c)
    u, v, d = basis(axis)
    m.ring(c, d, r, r * 0.044, 0.69)
    m.ring(c, d, r * 0.88, r * 0.021, 0.36)
    m.pipe(c - d * 0.09, c + d * 0.09, r * 0.2, 0.53, n=16)
    for i in range(spokes):
        a = i * TAU / spokes
        p = r * (u * math.cos(a) + v * math.sin(a))
        m.pipe(c + p * 0.1, c + p * 0.96, r * 0.031, 0.61, n=6)


def lathe(m, c, profile, tone, mat, n=32):
    verts = []
    faces = []
    for z, r in profile:
        for j in range(n):
            a = j * TAU / n
            verts.append((c[0] + r * math.cos(a), c[1] + r * math.sin(a), c[2] + z))
    for k in range(len(profile) - 1):
        for j in range(n):
            a = k * n + j
            b = k * n + (j + 1) % n
            faces.extend([(a, b, b + n), (a, b + n, a + n)])
    m.faces(verts, faces, tone, mat)
