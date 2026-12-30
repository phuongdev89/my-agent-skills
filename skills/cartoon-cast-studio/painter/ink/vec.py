# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
# Smooth vector shapes with a brush outline, drawn 2x and shrunk.
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SS = 4
INK = '#1b1622'
import os as _os
BRUSH = _os.environ.get('INK_BRUSH', '1') == '1'
BR_DIR = (0.6, 0.8)
BR_MIN, BR_MAX = (0.55, 1.9)

def rgba(c, a=255):
    if isinstance(c, (tuple, list)):
        return tuple((int(v) for v in c)) + ((a,) if len(c) == 3 else ())
    c = c.lstrip('#')
    return tuple((int(c[i:i + 2], 16) for i in (0, 2, 4))) + (a,)

def mix(a, b, t):
    a, b = (rgba(a), rgba(b))
    return tuple((int(round(a[i] + (b[i] - a[i]) * t)) for i in range(4)))

def smooth(pts, closed=True, n=20, alpha=0.5):
    P = [(p[1], p[2], True) if len(p) == 3 and p[0] == 'c' else (p[0], p[1], False) for p in pts]
    m = len(P)
    out = []
    rng = range(m) if closed else range(m - 1)
    for i in rng:
        p1, p2 = (P[i], P[(i + 1) % m])
        if p1[2] and p2[2] or (not closed and False):
            pass
        p0 = P[(i - 1) % m] if closed or i > 0 else p1
        p3 = P[(i + 2) % m] if closed or i + 2 < m else p2
        if p1[2]:
            p0 = p1
        if p2[2]:
            p3 = p2
        a0, a1, a2, a3 = (np.array(p[:2], float) for p in (p0, p1, p2, p3))

        def tj(ti, pi, pj):
            return ti + max(np.linalg.norm(pj - pi), 1e-06) ** alpha
        t0 = 0.0
        t1 = tj(t0, a0, a1)
        t2 = tj(t1, a1, a2)
        t3 = tj(t2, a2, a3)
        for k in range(n):
            t = t1 + (t2 - t1) * k / n
            A1 = (t1 - t) / (t1 - t0) * a0 + (t - t0) / (t1 - t0) * a1 if t1 > t0 else a1
            A2 = (t2 - t) / (t2 - t1) * a1 + (t - t1) / (t2 - t1) * a2
            A3 = (t3 - t) / (t3 - t2) * a2 + (t - t2) / (t3 - t2) * a3 if t3 > t2 else a2
            B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2
            B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3
            C = (t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2
            out.append((float(C[0]), float(C[1])))
    if not closed:
        out.append(tuple(P[-1][:2]))
    return out

def ellipse(cx, cy, rx, ry, rot=0.0, n=96, wob=None):
    out = []
    c, s = (math.cos(rot), math.sin(rot))
    for k in range(n):
        a = 2 * math.pi * k / n
        r = 1.0
        for h, amp, ph in wob or []:
            r += amp * math.cos(h * a + ph)
        x, y = (rx * r * math.cos(a), ry * r * math.sin(a))
        out.append((cx + x * c - y * s, cy + x * s + y * c))
    return out

class Canvas:

    def __init__(self, w, h):
        self.w, self.h = (int(w), int(h))
        self.im = Image.new('RGBA', (self.w * SS, self.h * SS), (0, 0, 0, 0))
        Y, X = np.ogrid[0:self.h * SS, 0:self.w * SS]
        self.X, self.Y = ((X / SS).astype(np.float32), (Y / SS).astype(np.float32))

    def _p(self, pts):
        return [(x * SS, y * SS) for x, y in pts]

    def mask(self, pts):
        m = Image.new('L', self.im.size, 0)
        ImageDraw.Draw(m).polygon(self._p(pts), fill=255)
        return m

    def line_mask(self, pts, width, closed=False):
        m = Image.new('L', self.im.size, 0)
        d = ImageDraw.Draw(m)
        P = self._p(pts)
        w = max(1, int(round(width * SS)))
        if closed:
            P = P + [P[0]]
        d.line(P, fill=255, width=w, joint='curve')
        r = w / 2
        for x, y in (P[0], P[-1]) if not closed else ():
            d.ellipse((x - r, y - r, x + r, y + r), fill=255)
        return m

    def brush_mask(self, pts, width, closed=False):
        P = np.array(pts, float)
        if closed and len(P) > 2 and (np.hypot(*P[0] - P[-1]) < 1e-06):
            P = P[:-1]
        n = len(P)
        if n < 2:
            return self.line_mask(pts, width, closed)
        nxt = np.roll(P, -1, 0) if closed else np.vstack([P[1:], P[-1:]])
        prv = np.roll(P, 1, 0) if closed else np.vstack([P[:1], P[:-1]])
        T = nxt - prv
        T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-09
        N = np.stack([T[:, 1], -T[:, 0]], 1)
        if closed:
            if np.sum((P - P.mean(0)) * N) < 0:
                N = -N
            s = N @ np.array(BR_DIR)
        else:
            s = np.abs(N @ np.array(BR_DIR)) * 0.6
        t = np.clip((s + 0.15) / 1.0, 0, 1)
        t = t * t * (3 - 2 * t)
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
        tot = L[-1] or 1
        if closed:
            w = width * (BR_MIN + (BR_MAX - BR_MIN) * t)
            cyc = max(1, round(tot / (width * 25)))
            w *= 1 + 0.06 * np.sin(L / tot * 2 * np.pi * cyc + len(P) % 7)
        else:
            w = width * (0.8 + 0.45 * t)
            u = L / tot
            w *= np.clip(np.minimum(u, 1 - u) / 0.2, 0.3, 1.0) ** 0.5
        m = Image.new('L', self.im.size, 0)
        d = ImageDraw.Draw(m)
        Q = P * SS
        R = w * SS / 2
        segs = range(n) if closed else range(n - 1)
        for i in segs:
            j = (i + 1) % n
            a, b = (Q[i], Q[j])
            ab = b - a
            ll = np.hypot(*ab)
            if ll < 1e-06:
                continue
            nn = np.array([-ab[1], ab[0]]) / ll
            d.polygon([tuple(a + nn * R[i]), tuple(b + nn * R[j]), tuple(b - nn * R[j]), tuple(a - nn * R[i])], fill=255)
        for i in range(n):
            x, y = Q[i]
            r = R[i]
            d.ellipse((x - r, y - r, x + r, y + r), fill=255)
        return m

    def paint(self, m, color, clip=None, opacity=1.0):
        if not getattr(self, 'on', True):
            return
        if clip is not None:
            m = Image.fromarray(np.minimum(np.asarray(m), np.asarray(clip)))
        if opacity < 1:
            m = m.point(lambda v: int(v * opacity))
        if isinstance(color, np.ndarray):
            src = Image.fromarray(color, 'RGBA')
        else:
            src = Image.new('RGBA', self.im.size, rgba(color))
        a = np.asarray(src)[..., 3].astype(np.uint16) * np.asarray(m).astype(np.uint16) // 255
        src = Image.fromarray(np.dstack([np.asarray(src)[..., :3], a.astype(np.uint8)]), 'RGBA')
        self.im.alpha_composite(src)

    def grad(self, c0, c1, p0, p1):
        dx, dy = (p1[0] - p0[0], p1[1] - p0[1])
        L2 = dx * dx + dy * dy or 1
        t = np.clip(((self.X - p0[0]) * dx + (self.Y - p0[1]) * dy) / L2, 0, 1)[..., None]
        a, b = (np.array(rgba(c0), float), np.array(rgba(c1), float))
        return (a + (b - a) * t).astype(np.uint8)

    def radial(self, c0, c1, ctr, r):
        t = np.clip(np.hypot(self.X - ctr[0], self.Y - ctr[1]) / r, 0, 1)[..., None]
        a, b = (np.array(rgba(c0), float), np.array(rgba(c1), float))
        return (a + (b - a) * t).astype(np.uint8)

    def shape(self, pts, fill, ink=INK, lw=7.0, clip=None):
        m = self.mask(pts)
        self.paint(m, fill, clip)
        if ink and lw > 0:
            self.paint(self.brush_mask(pts, lw, closed=True) if BRUSH else self.line_mask(pts, lw, closed=True), ink, clip)
        return m

    def stroke(self, pts, color=INK, lw=6.0, clip=None, opacity=1.0):
        if BRUSH and len(pts) > 2:
            cl = math.hypot(pts[0][0] - pts[-1][0], pts[0][1] - pts[-1][1]) < 1e-06
            self.paint(self.brush_mask(pts, lw, closed=cl), color, clip, opacity)
        else:
            self.paint(self.line_mask(pts, lw), color, clip, opacity)

    def blob(self, pts, color, clip=None, opacity=1.0, blur=0.0):
        m = self.mask(pts)
        if blur:
            m = m.filter(ImageFilter.GaussianBlur(blur * SS))
        self.paint(m, color, clip, opacity)

    def out(self):
        return self.im.resize((self.w, self.h), Image.LANCZOS)
