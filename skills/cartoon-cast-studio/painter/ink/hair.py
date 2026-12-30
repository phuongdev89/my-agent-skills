# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
# Hair and beard made of locks.
import math; import random
import numpy as np
from .vec import INK, mix

def _bez(a, c, b, n=8):
    return [((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]) for t in np.linspace(0, 1, n)[1:]]

def _resample(base, n):
    P = np.array(base, float)
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    u = np.linspace(0, L[-1], n + 1)
    return np.stack([np.interp(u, L, P[:, 0]), np.interp(u, L, P[:, 1])], 1)

def locks(base, n, amp, sweep=0.35, curl=0.3, seed=0, normal=None, amp_fn=None, inset=0.03):
    r = random.Random(seed)
    V = _resample(base, n)
    nf = normal or (lambda p: np.array(p) / (np.linalg.norm(p) + 1e-09))
    out, tips = ([], [])
    vals = [tuple(v - nf(v) * inset) for v in V]
    out.append(vals[0])
    for i in range(n):
        a, b = (np.array(vals[i]), np.array(vals[i + 1]))
        mid = (a + b) / 2
        T = b - a
        Tn = T / (np.linalg.norm(T) + 1e-09)
        N = nf(mid)
        k = amp * (amp_fn(i / max(1, n - 1)) if amp_fn else 1.0) * r.uniform(0.75, 1.2)
        tip = mid + N * k + Tn * k * sweep * r.uniform(0.7, 1.3)
        c1 = (a + tip) / 2 + Tn * k * curl * 0.35 + N * k * 0.12
        c2 = (tip + b) / 2 + Tn * k * curl * 0.5 - N * k * 0.05
        out += _bez(tuple(a), tuple(c1), tuple(tip))
        out += _bez(tuple(tip), tuple(c2), tuple(b))
        tips.append(tuple(tip))
    return (out, tips, vals)

def arc(cx, cy, r, a0, a1, n=24, ry=None):
    ry = ry or r
    return [(cx + r * math.cos(math.radians(a)), cy + ry * math.sin(math.radians(a))) for a in np.linspace(a0, a1, n)]

def paint_mass(pn, pts, col, tips, valleys, light=(-0.4, -0.9), hi=None, hi_arc=None, strands=0.22, seed=0, lw=0.05, center=(0, 0)):
    hl = mix(col, '#ffffff', 0.28)
    dk = mix(col, '#000000', 0.32)
    ys = [p[1] for p in pts]
    xs = [p[0] for p in pts]
    m = pn.shape(pts, pn.grad(hl, col, (min(xs) + light[0] * 0.1, min(ys)), ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2 + 0.2)), lw=lw, n=0)
    pn.eblob(max(xs) - 0.15, max(ys) - 0.1, (max(xs) - min(xs)) * 0.45, (max(ys) - min(ys)) * 0.55, dk, clip=m, opacity=0.55, blur=0.18)
    if hi_arc:
        pn.line(hi_arc, 0.16, hi or mix(col, '#ffffff', 0.45), clip=m, opacity=0.45)
        if len(hi_arc) > 5:
            pn.line(hi_arc[2:-2], 0.05, mix(col, '#ffffff', 0.6), clip=m, opacity=0.8)
    r = random.Random(seed)
    for i, v in enumerate(valleys[1:-1]):
        d = np.array(center, float) - np.array(v)
        d /= np.linalg.norm(d) + 1e-09
        L = strands * r.uniform(0.7, 1.3)
        p1 = (v[0] + d[0] * L * 0.5 + d[1] * 0.03, v[1] + d[1] * L * 0.5 - d[0] * 0.03)
        p2 = (v[0] + d[0] * L, v[1] + d[1] * L)
        pn.line([v, p1, p2], 0.028, INK, clip=m, opacity=0.9)
    for t in tips[::2]:
        d = np.array(center, float) - np.array(t)
        d /= np.linalg.norm(d) + 1e-09
        a = (t[0] + d[0] * 0.12, t[1] + d[1] * 0.12)
        b = (t[0] + d[0] * 0.3, t[1] + d[1] * 0.3)
        pn.line([a, b], 0.018, dk, clip=m, opacity=0.7)
    return m

def beard(pn, col, seed=11, length=1.0):
    outer, t1, v1 = locks(arc(0, 0.02, 1.0, 185, -5, 30, ry=1.06), 7, 0.22 * length, sweep=0.12, curl=0.25, seed=seed, amp_fn=lambda u: 0.45 + 0.9 * math.sin(math.pi * u) ** 1.5)
    inner = [(1.01, 0.05), (0.9, 0.32), (0.66, 0.5), (0.38, 0.46), (0.03, 0.42), (-0.32, 0.46), (-0.62, 0.5), (-0.88, 0.32), (-1.01, 0.05)]
    pts = outer + inner
    return paint_mass(pn, pts, col, t1, v1, hi_arc=[(-0.72, 0.62), (-0.62, 0.74), (-0.5, 0.84), (-0.38, 0.9), (-0.26, 0.94), (-0.14, 0.96)], strands=0.3, seed=seed, center=(0, 0.3))

def moustache(pn, col, mx=0.03, my=0.36):
    for sd in (-1, 1):
        pts = [(mx, my - 0.15), (mx + sd * 0.2, my - 0.17), (mx + sd * 0.36, my - 0.06), (mx + sd * 0.42, my + 0.1), (mx + sd * 0.3, my + 0.02), (mx + sd * 0.16, my + 0.03), (mx + sd * 0.02, my - 0.04)]
        mm = pn.shape(pts, pn.grad(mix(col, '#ffffff', 0.25), col, (mx, my - 0.16), (mx, my + 0.05)), lw=0.035, n=14)
        for k in (0.14, 0.26):
            pn.line([(mx + sd * k, my - 0.08), (mx + sd * (k + 0.05), my + 0.0)], 0.016, INK, clip=mm, opacity=0.8)
