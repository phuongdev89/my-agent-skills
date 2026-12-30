# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
# Clothes on a turned body.
import math; import random
import numpy as np
from .vec import INK, mix, smooth
from .pen import bow, GOLD, GOLD_D, GOLD_L

def silhouette(cx, W, y0, y1, d, t):
    h = y1 - y0
    f = lambda u: cx + d * u * W
    bel = 0.0 + 0.1 * t
    pts = [(f(-0.05), y0 - 0.02), (f(0.75), y0 + 0.05 * h), (f(0.98), y0 + 0.3 * h), (f(1.0 + bel), y0 + 0.62 * h), (f(0.86), y1 - 0.03 * h), (f(0.0), y1 + 0.01 * h), (f(-0.85), y1 - 0.03 * h), (f(-0.95 + 0.04 * t), y0 + 0.6 * h), (f(-0.92), y0 + 0.25 * h), (f(-0.72), y0 + 0.04 * h)]
    return pts

def side_body(pn, sp, x0, x1, y0, y1, d, t):
    cx, W = ((x0 + x1) / 2, (x1 - x0) / 2)
    h = y1 - y0
    pts = silhouette(cx, W, y0, y1, d, t)
    col0 = sp.get('base', '#3a3240')
    ccy = (y0 + y1) / 2
    pn.blob([(cx + (x - cx) * 1.03 - d * 0.08, ccy + (y - ccy) * 1.03 + 0.04) for x, y in pts], INK, n=40)
    mb = pn.shape(pts, pn.grad(mix(col0, '#ffffff', 0.05), mix(col0, '#000000', 0.1), (cx, y0), (cx, y1)), lw=0.055, n=40)
    pn.body_outline = smooth(pn.P(pts), closed=True, n=40)
    F = cx + d * 1.05 * W
    xo = cx + d * W * (0.08 + 0.62 * t)
    E = lambda u: xo + d * u
    big = [(x0 - 0.4, y0 - 0.3), (x1 + 0.4, y0 - 0.3), (x1 + 0.4, y1 + 0.4), (x0 - 0.4, y1 + 0.4)]
    if sp.get('coat'):
        col = sp['coat']
        vy = y0 + (0.75 if sp.get('deepv') else 0.55)
        pn.blob(big, pn.grad(mix(col, '#ffffff', 0.12), mix(col, '#000000', 0.18), (0, y0), (0, y1)), clip=mb, n=0)
        inner = sp.get('shirt', '#efe6d2')
        pn.blob([(E(-0.06), y0 - 0.1), (F + d * 0.3, y0 - 0.1), (F + d * 0.3, vy + 0.1), (E(0.03), vy + 0.02)], pn.grad(inner, mix(inner, '#000000', 0.15), (0, y0), (0, vy)), clip=mb, n=0)
        far = sp.get('vest') or mix(col, '#000000', 0.22)
        pn.blob([(E(0.02), vy), (F + d * 0.3, vy - 0.15), (F + d * 0.3, y1 + 0.3), (E(0.05), y1 + 0.3)], far, clip=mb, n=0)
        if sp.get('vest'):
            for yy in np.arange(vy + 0.12, y1 - 0.45, 0.22):
                pn.ell(E(0.12), yy, 0.032, 0.032, pn.radial(GOLD_L, GOLD_D, (E(0.11), yy - 0.01), 0.04), lw=0.014)
            pn.blob([(E(0.02), y1 - 0.42), (F + d * 0.3, y1 - 0.5), (F + d * 0.3, y1 + 0.3), (E(0.05), y1 + 0.3)], mix(col, '#000000', 0.22), clip=mb, n=0)
        lap = [(E(-0.02), y0 - 0.06), (E(0.02), vy + 0.06), (E(-0.1), vy + 0.12), (E(-0.34), y0 + 0.36), (E(-0.3), y0 - 0.02)]
        pn.shape(lap, mix(col, '#ffffff', 0.12), lw=0.03, clip=mb, n=10)
        pn.line([(E(0.02), vy + 0.08), (E(0.05), (vy + y1) / 2), (E(0.03), y1 + 0.2)], 0.035, INK, clip=mb, opacity=0.85)
        sx = cx - d * W * (0.3 + 0.2 * t)
        pn.line([(sx, y0 + 0.35), (sx - d * 0.03, (y0 + y1) / 2), (sx - d * 0.02, y1 + 0.1)], 0.02, INK, clip=mb, opacity=0.35)
        px = cx + d * W * (0.05 + 0.1 * t)
        pn.line(bow(px - 0.2, px + 0.2, y1 - 0.75, 0.02), 0.025, INK, clip=mb, opacity=0.6)
        pn.blob([(px - 0.21, y1 - 0.77), (px + 0.21, y1 - 0.77), (px + 0.19, y1 - 0.66), (px - 0.19, y1 - 0.66)], mix(col, '#000000', 0.12), clip=mb, n=0)
        if sp.get('coat_kind') == 'duster':
            r = random.Random(sp.get('seed', 1))
            for _ in range(6):
                pn.eblob(r.uniform(x0, x1), r.uniform(y0 + 0.6, y1), r.uniform(0.08, 0.16), r.uniform(0.05, 0.1), '#e8d8b8', clip=mb, opacity=0.18, blur=0.05, rot=r.uniform(0, 3))
            pn.line([(cx - d * W * 0.85, y1 - 0.55), (cx - d * W * 0.8, y1 + 0.2)], 0.025, INK, clip=mb, opacity=0.5)
    else:
        col = sp['shirt']
        pn.blob(big, pn.grad(mix(col, '#ffffff', 0.1), mix(col, '#000000', 0.15), (0, y0), (0, y1)), clip=mb, n=0)
        pn.shape([(E(-0.05), y0 - 0.05), (E(0.25), y0 - 0.02), (E(0.18), y0 + 0.2), (E(0.0), y0 + 0.14)], mix(col, '#ffffff', 0.15), lw=0.025, clip=mb, n=8)
        pn.line([(E(0.0), y0 + 0.1), (E(0.03), y1 - 0.3)], 0.025, INK, clip=mb, opacity=0.6)
        for yy in np.arange(y0 + 0.3, y1 - 0.4, 0.3):
            pn.ell(E(0.07), yy, 0.03, 0.03, '#f4ecd8', lw=0.012)
        if sp.get('suspenders'):
            sx = cx + d * W * 0.1
            for k, op in ((-0.35, 0.35), (0.0, 1.0)):
                p_ = [(sx + d * k, y0 - 0.1), (sx + d * (k + 0.12), (y0 + y1) / 2), (sx + d * (k + 0.2), y1 + 0.2)]
                pn.line(p_, 0.11, INK, clip=mb, opacity=op)
                pn.line(p_, 0.075, sp['suspenders'], clip=mb, opacity=op)
            pn.ell(sx + d * 0.12, y0 + 0.75, 0.045, 0.045, pn.radial(GOLD_L, GOLD_D, (sx + d * 0.11, y0 + 0.73), 0.05), lw=0.015)
        if sp.get('belt'):
            pn.blob(bow(x0 - 0.3, x1 + 0.3, y1 - 0.45, 0.04) + bow(x1 + 0.3, x0 - 0.3, y1 - 0.3, 0.04), pn.grad('#5a3a22', '#2a1a10', (0, y1 - 0.45), (0, y1 - 0.3)), clip=mb, n=0)
            bx_ = cx + d * W * 0.82
            pn.shape([(bx_ - 0.07, y1 - 0.47), (bx_ + 0.07, y1 - 0.47), (bx_ + 0.07, y1 - 0.26), (bx_ - 0.07, y1 - 0.26)], pn.grad(GOLD_L, GOLD_D, (bx_, y1 - 0.47), (bx_, y1 - 0.26)), lw=0.022, n=0, clip=mb)
    return mb

def back_body(pn, sp, x0, x1, y0, y1):
    from .pen import underrobe
    cx = (x0 + x1) / 2
    mb = underrobe(pn, x0, x1, y0, y1, col=sp.get('base', '#3a3240'), back=(0.1, 0.04, 1.03))
    big = [(x0 - 0.4, y0 - 0.3), (x1 + 0.4, y0 - 0.3), (x1 + 0.4, y1 + 0.4), (x0 - 0.4, y1 + 0.4)]
    col = sp.get('coat') or sp['shirt']
    pn.blob(big, pn.grad(mix(col, '#ffffff', 0.08), mix(col, '#000000', 0.2), (0, y0), (0, y1)), clip=mb, n=0)
    pn.line(bow(x0 - 0.2, x1 + 0.2, y0 + 0.42, 0.05), 0.022, INK, clip=mb, opacity=0.45)
    pn.line([(cx, y0 + 0.45), (cx + 0.01, y1 + 0.2)], 0.022, INK, clip=mb, opacity=0.45)
    if sp.get('coat_kind') == 'duster':
        pn.line([(cx, y1 - 0.6), (cx, y1 + 0.2)], 0.03, INK, clip=mb, opacity=0.7)
    if sp.get('suspenders'):
        for sd in (-1, 1):
            p_ = [(cx + sd * 0.45, y0 - 0.1), (cx + sd * 0.1, y0 + 0.75), (cx + sd * 0.3, y1 + 0.2)]
            pn.line(p_, 0.11, INK, clip=mb)
            pn.line(p_, 0.075, sp['suspenders'], clip=mb)
    if sp.get('belt') and (not sp.get('coat')):
        pn.blob(bow(x0 - 0.3, x1 + 0.3, y1 - 0.45, 0.04) + bow(x1 + 0.3, x0 - 0.3, y1 - 0.3, 0.04), pn.grad('#5a3a22', '#2a1a10', (0, y1 - 0.45), (0, y1 - 0.3)), clip=mb, n=0)
    return mb
