# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
# Drawing pen in head units: head radius = 1, origin at the head centre, y down.
import os; import sys; import math
import numpy as np
from . import vec as vec
from .vec import Canvas, smooth, ellipse, INK, mix
GOLD, GOLD_D, GOLD_L = ('#f2b630', '#a8670e', '#ffe28a')

class Pen:

    def __init__(self, cv, ox, oy, R):
        self.cv, self.ox, self.oy, self.R = (cv, ox, oy, R)

    def P(self, pts):
        return [(self.ox + x * self.R, self.oy + y * self.R) for x, y in pts]

    def w(self, v):
        return v * self.R

    def shape(self, pts, fill, lw=0.045, clip=None, closed=True, n=24, ink=INK):
        p = smooth(self.P(pts), closed=closed, n=n) if n else self.P(pts)
        return self.cv.shape(p, fill, ink, self.w(lw), clip=clip)

    def poly(self, pts, fill, lw=0.045, clip=None):
        return self.cv.shape(self.P(pts), fill, INK, self.w(lw), clip=clip)

    def ell(self, x, y, rx, ry, fill, lw=0.045, clip=None, rot=0.0):
        return self.cv.shape(ellipse(self.ox + x * self.R, self.oy + y * self.R, rx * self.R, ry * self.R, rot=rot), fill, INK, self.w(lw), clip=clip)

    def blob(self, pts, color, clip=None, opacity=1.0, blur=0.0, n=24):
        p = smooth(self.P(pts), closed=True, n=n) if n else self.P(pts)
        self.cv.blob(p, color, clip=clip, opacity=opacity, blur=self.w(blur))

    def eblob(self, x, y, rx, ry, color, clip=None, opacity=1.0, blur=0.0, rot=0.0):
        self.cv.blob(ellipse(self.ox + x * self.R, self.oy + y * self.R, rx * self.R, ry * self.R, rot=rot), color, clip=clip, opacity=opacity, blur=self.w(blur))

    def line(self, pts, lw, color=INK, clip=None, opacity=1.0, n=16):
        p = smooth(self.P(pts), closed=False, n=n) if n and len(pts) > 2 else self.P(pts)
        self.cv.stroke(p, color, self.w(lw), clip=clip, opacity=opacity)

    def grad(self, c0, c1, p0, p1):
        return self.cv.grad(c0, c1, self.P([p0])[0], self.P([p1])[0])

    def radial(self, c0, c1, ctr, r):
        return self.cv.radial(c0, c1, self.P([ctr])[0], r * self.R)

def part(pn, name):
    w = getattr(pn.cv, 'want', None)
    pn.cv.on = w is None or name in w
HEAD_WOB = [(4, 0.028, 3.1416), (3, 0.02, 1.5708), (5, 0.006, 0.9)]

def head(pn, ry=1.04):
    wob = [tuple((float(v) for v in w_.split(':'))) for w_ in os.environ['INK_HEADWOB'].split(',')] if os.environ.get('INK_HEADWOB') else HEAD_WOB
    sil = ellipse(pn.ox, pn.oy, pn.R, pn.R * ry, n=160, wob=wob if vec.BRUSH else None)
    m = pn.cv.shape(sil, pn.radial('#fdf7f1', '#efe1d8', (-0.3, -0.35), 1.5), INK, pn.w(0.065))
    pn.eblob(0.42, 0.22, 0.75, 0.95, '#e4d3cb', clip=m, opacity=0.55, blur=0.25)
    pn.eblob(-0.05, 0.05, 0.8, 0.85, '#fdf7f1', clip=m, opacity=0.6, blur=0.3)
    pn.cv.stroke(sil + [sil[0]], INK, pn.w(0.065))
    return m

def eye_t(pn, x, y, w, h, tilt, cut, lid_ext, eo, arc, clip=None):
    c, s_ = (math.cos(tilt), math.sin(tilt))

    def T(u, v):
        return (x + u * c - v * s_, y + u * s_ + v * c)
    lv0 = -h + 2 * h * cut
    lv = lv0 + (0.8 * h - lv0) * (1 - eo)
    sq = max(0.0, 1 - lv / h) if lv < h else 0.0
    if eo > 0.04 and lv < 0.97 * h:
        pts = [(w * math.cos(a), h * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 64, endpoint=False)]
        keep = [(u, v) for u, v in pts if v >= lv]
        keep.sort(key=lambda q: math.atan2(q[1] - lv, q[0]))
        hw = math.sqrt(max(0, 1 - (lv / h) ** 2)) * w
        poly = [(hw, lv)] + keep + [(-hw, lv)]
        if len(poly) > 3:
            pn.blob([T(u, v) for u, v in poly], INK, clip=clip, n=0)
    shut = 1 - eo
    lw_ = max(math.sqrt(max(0, 1 - (lv / h) ** 2)) * w, w * 1.05 * shut)
    bow = -0.09 * arc * shut
    ext = lid_ext * eo
    th = 0.05 + 0.015 * shut
    if eo > 0.97 and lid_ext == 0.0 and (cut < 0.05):
        return
    pn.line([T(-lw_ - w * ext * 0.25, lv + 0.01), T(0, lv - 0.012 + bow), T(lw_ + w * ext, lv - 0.005)], th, clip=clip)

def brow(pn, x0, y0, x1, y1, bend=0.032, th=0.085, clip=None):
    mx, my = ((x0 + x1) / 2, (y0 + y1) / 2 - bend)
    if not vec.BRUSH:
        pn.line([(x0, y0), (mx, my), (x1, y1)], th, clip=clip)
        return
    if abs(x0) < abs(x1):
        (x0, y0), (x1, y1) = ((x1, y1), (x0, y0))
    c = np.array(smooth([(x0, y0), (mx, my), (x1, y1)], closed=False, n=16))
    n = len(c)
    T = np.gradient(c, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-09
    N = np.stack([-T[:, 1], T[:, 0]], 1)
    u = np.linspace(0, 1, n)
    hw = th * (0.06 + 0.72 * u ** 0.85)
    hw[-3:] *= np.array([0.97, 0.9, 0.75])
    up = np.where(N[:, 1:2] < 0, N, -N)
    top = c + up * hw[:, None] * 0.8
    bot = c - up * hw[:, None] * 1.2
    pn.blob([tuple(q) for q in np.vstack([top, bot[::-1]])], INK, clip=clip, n=0)

def mouth_laugh(pn, x, y, w, h, tilt=-0.08, clip=None, gaps=(-0.05, 0.22)):
    c, s_ = (math.cos(tilt), math.sin(tilt))

    def T(u, v):
        return (x + u * c - v * s_, y + u * s_ + v * c)
    top = [T(u, -0.02 * (1 - (u / w) ** 2)) for u in np.linspace(-w, w, 12)]
    bot = [T(w * math.cos(a), h * math.sin(a) ** 0.9) for a in np.linspace(0, math.pi, 30)]
    pts = top + bot[1:-1]
    m = pn.cv.shape(pn.P(pts), '#6a1c24', INK, pn.w(0.05), clip=clip)
    band = [T(u, -0.04) for u in np.linspace(-w, w, 10)] + [T(u, 0.085 - 0.03 * (u / w) ** 2) for u in np.linspace(w, -w, 10)]
    pn.cv.blob(pn.P(band), '#ffffff', clip=m)
    for j, g in enumerate((-0.55, -0.25, 0.05, 0.35, 0.62)):
        gx = g * w
        if j == 2:
            pn.cv.blob(pn.P([T(gx - 0.035, -0.04), T(gx + 0.045, -0.04), T(gx + 0.04, 0.08), T(gx - 0.03, 0.08)]), '#6a1c24', clip=m)
        else:
            pn.cv.stroke(pn.P([T(gx, -0.04), T(gx, 0.075)]), INK, pn.w(0.014), clip=m, opacity=0.7)
    pn.cv.stroke(pn.P([T(u, 0.085 - 0.03 * (u / w) ** 2) for u in np.linspace(-w, w, 10)]), INK, pn.w(0.018), clip=m, opacity=0.6)
    tx, ty = T(0.08 * w, h * 0.78)
    pn.eblob(tx, ty, w * 0.5, h * 0.32, '#ec7a82', clip=m)
    pn.cv.stroke(pn.P(pts) + [pn.P(pts)[0]], INK, pn.w(0.05))

def underrobe(pn, x0, x1, y0, y1, col='#1e1a22', back=(-0.09, 0.02, 1.03)):
    w = x1 - x0
    h = y1 - y0
    cx = (x0 + x1) / 2
    pts = [(cx, y0 - 0.02), (x1 - w * 0.08, y0 + h * 0.04), (x1 + w * 0.04, y0 + h * 0.3), (x1 + w * 0.07, y0 + h * 0.62), (x1 - w * 0.1, y1 - h * 0.02), (cx, y1 + h * 0.01), (x0 + w * 0.1, y1 - h * 0.02), (x0 - w * 0.07, y0 + h * 0.62), (x0 - w * 0.04, y0 + h * 0.3), (x0 + w * 0.08, y0 + h * 0.04)]
    if back:
        dx, dy, sc = back
        cy = (y0 + y1) / 2
        pn.blob([(cx + (x - cx) * sc + dx, cy + (y - cy) * sc + dy) for x, y in pts], INK, n=40)
    m = pn.shape(pts, pn.grad(mix(col, '#ffffff', 0.05), mix(col, '#000000', 0.1), (cx, y0), (cx, y1)), lw=0.055, n=40)
    pn.body_outline = smooth(pn.P(pts), closed=True, n=40)
    return m

def bow(x0, x1, y, a, n=28, wob=0.004, seed=0):
    cx, hw = ((x0 + x1) / 2, (x1 - x0) / 2)
    return [(x, y + a * (1 - ((x - cx) / hw) ** 2) + wob * math.sin(7.0 * (x - x0) + seed)) for x in np.linspace(x0, x1, n)]

def bow_a(y, y0=1.0, y1=2.8):
    t = min(1.0, max(0.0, (y - y0) / (y1 - y0)))
    return 0.025 + 0.05 * t * t

def band(pn, mb, X0, X1, ya, yb, fill, opacity=1.0):
    top = bow(X0, X1, ya, bow_a(ya))
    bot = bow(X0, X1, yb, bow_a(yb), seed=1.3)
    pn.blob(top + bot[::-1], fill, clip=mb, n=0, opacity=opacity)

def noodle(pn, pts, lw=0.065):
    pn.line(pts, lw, INK, n=18)

def hand(pn, x, y, r=0.085):
    pn.eblob(x, y, r, r, INK)

def foot(pn, x, y, d=1):
    pn.eblob(x + d * 0.08, y, 0.16, 0.065, INK)
