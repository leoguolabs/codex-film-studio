"""Antialiased drawing in world coordinates, for newly authored riders, blades and rails."""

from math import sin, cos, pi
import numpy as np
import cv2

INK = (14, 14, 14)


def rot(a):
    return np.array([[cos(a), -sin(a)], [sin(a), cos(a)]])


def spline(points, n=9):
    pts = np.array(points, float)
    v = np.vstack([pts[0], pts, pts[-1]])
    u = np.linspace(0, 1, n, endpoint=False)[:, None]
    pieces = []
    for p, q, r, s in zip(v[:-3], v[1:-2], v[2:-1], v[3:]):
        pieces.append(
            0.5
            * (
                2 * q
                + (r - p) * u
                + (2 * p - 5 * q + 4 * r - s) * u**2
                + (-p + 3 * q - 3 * r + s) * u**3
            )
        )
    return np.vstack([*pieces, pts[-1]])


def circle(x, y, rx, ry=None, lo=0, hi=2 * pi, n=72):
    ang = np.linspace(lo, hi, n)
    return np.array(
        [x + rx * np.cos(ang), y + (rx if ry is None else ry) * np.sin(ang)]
    ).T


class Pen:
    def __init__(self, img, origin=(0, 0), a=0, scale=1):
        self.img = img
        self.o = np.array(origin)
        self.m = rot(a).T * scale
        self.sc = scale

    def pts(self, p):
        return np.round((np.asarray(p) @ self.m + self.o) * 16).astype("int32")

    def line(self, p, w=6, c=INK, loop=False):
        cv2.polylines(
            self.img, [self.pts(p)], loop, c, max(1, round(w * self.sc)), cv2.LINE_AA, 4
        )

    def fill(self, p, c=INK, w=0, edge=INK):
        pts = self.pts(p)
        cv2.fillPoly(self.img, [pts], c, cv2.LINE_AA, 4)
        if w:
            cv2.polylines(
                self.img, [pts], True, edge, max(1, round(w * self.sc)), cv2.LINE_AA, 4
            )

    def disk(self, x, y, r, c=INK):
        self.fill(circle(x, y, r, n=24), c)

    def path(self, p, w=3, c=INK):
        self.line(spline(p), w, c)
