# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
# Hats and clothes, set D.
import math
import numpy as np
from . import wear_c as V
from .wear_c import HC, W, INK, mix, GOLD, GOLD_D, GOLD_L, LONG_BACK
_hat_c = V.hat_c

def hat_d(pn, sp, tilt=0.0):
    k = sp.get('hat')
    c = sp.get('hat_col', '#f2ece0')
    ca, sa = (math.cos(tilt), math.sin(tilt))

    def T(x, y):
        return (x * ca - y * sa, x * sa + y * ca)
    back = HC.TURN['back']
    t, d = (HC.TURN['t'], HC.TURN['d'])
    if k == 'turban':
        by = -0.5
        pts = [T(-1.08, by + 0.12), T(-1.12, by - 0.35)] + [T(1.0 * math.cos(a), by - 0.42 - 0.62 * math.sin(a)) for a in np.linspace(math.pi * 0.98, math.pi * 0.02, 22)] + [T(1.12, by - 0.35), T(1.08, by + 0.12), T(0.0, by + 0.22)]
        tm = pn.shape(pts, pn.grad(mix(c, '#ffffff', 0.35), mix(c, '#000000', 0.22), T(-0.4, by - 1.0), T(0.5, by + 0.2)), lw=0.05, n=16)
        for j, y in enumerate(np.linspace(by - 0.95, by + 0.05, 6)):
            pn.line([T(-1.1, y + 0.22), T(-0.3, y - 0.05), T(0.5, y + 0.1 + 0.05 * (j % 2)), T(1.1, y - 0.1)], 0.03, mix(c, '#000000', 0.3), clip=tm, opacity=0.55)
        pn.eblob(*T(-0.45, by - 0.65), 0.28, 0.12, '#ffffff', clip=tm, opacity=0.4, rot=-0.4 + tilt)
        if sp.get('jewel') and (not back):
            pn.ell(*T(0.0, by - 0.3), 0.1, 0.12, pn.radial('#ff9a8a', sp['jewel'], T(-0.03, by - 0.34), 0.12), lw=0.02, rot=tilt)
        return
    if k == 'khanvan':
        by = -0.42
        tm = pn.shape([T(-1.06, by + 0.1), T(-1.1, by - 0.42), T(-0.7, by - 0.62), T(0.0, by - 0.7), T(0.7, by - 0.62), T(1.1, by - 0.42), T(1.06, by + 0.1), T(0.0, by + 0.2)], pn.grad(mix(c, '#ffffff', 0.18), mix(c, '#000000', 0.3), T(0, by - 0.7), T(0, by + 0.2)), lw=0.045, n=14)
        for y in np.linspace(by - 0.5, by + 0.05, 5):
            pn.line([T(-1.1, y + 0.08), T(0.0, y - 0.04), T(1.1, y + 0.08)], 0.022, mix(c, '#ffffff', 0.25), clip=tm, opacity=0.45)
        return
    if k == 'phrygian':
        by = -0.5
        s_ = 1 if d >= 0 else -1
        pm = pn.shape([T(-1.02, by + 0.1), T(-1.0, by - 0.5), T(-0.6, by - 1.0), T(0.1 * s_, by - 1.32), T(0.62 * s_, by - 1.22), T(0.5 * s_, by - 1.0), T(0.95, by - 0.45), T(1.02, by + 0.1), T(0, by + 0.18)], pn.grad(mix(c, '#ffffff', 0.3), mix(c, '#000000', 0.25), T(-0.4, by - 1.2), T(0.4, by + 0.1)), lw=0.045, n=14)
        pn.line([T(-1.02, by + 0.04), T(1.02, by + 0.04)], 0.05, mix(c, '#000000', 0.35), clip=pm, opacity=0.8)
        return
    if k == 'hood':
        cg = pn.grad(mix(c, '#ffffff', 0.2), mix(c, '#000000', 0.35), T(0, -1.3), T(0, 0.8))
        if back:
            hm = pn.shape([T(-1.2, 0.8)] + [T(1.16 * math.cos(a), -0.1 - 1.12 * math.sin(a)) for a in np.linspace(math.pi, 0, 24)] + [T(1.2, 0.8)], cg, lw=0.05, n=16)
        else:
            outer = [T(-1.22, 0.8), T(-1.24, -0.1)] + [T(1.16 * math.cos(a), -0.12 - 1.14 * math.sin(a)) for a in np.linspace(math.pi * 0.97, math.pi * 0.03, 22)] + [T(1.24, -0.1), T(1.22, 0.8)]
            inner = [T(0.88, 0.7), T(0.86, 0.0), T(0.72, -0.5), T(0.38, -0.76), T(0.0, -0.82), T(-0.38, -0.76), T(-0.72, -0.5), T(-0.86, 0.0), T(-0.88, 0.7)]
            hm = pn.shape(outer + inner, cg, lw=0.05, n=0)
            pn.line(inner, 0.03, mix(c, '#000000', 0.5), opacity=0.7)
        pn.eblob(*T(-0.55, -0.95), 0.22, 0.09, '#ffffff', clip=hm, opacity=0.25, rot=-0.6 + tilt)
        return
    if k == 'mitre':
        by = -0.62
        mm = pn.shape([T(-0.72, by + 0.1), T(-0.78, by - 0.8), T(0.0, by - 1.55), T(0.78, by - 0.8), T(0.72, by + 0.1), T(0, by + 0.16)], pn.grad('#ffffff', '#d8d0c0', T(-0.4, by - 1.2), T(0.4, by)), lw=0.05, n=12)
        pn.line([T(0.0, by - 1.5), T(0.0, by + 0.1)], 0.12, GOLD_D, clip=mm)
        pn.line([T(0.0, by - 1.5), T(0.0, by + 0.1)], 0.07, GOLD_L, clip=mm)
        pn.line([T(-0.75, by - 0.02), T(0.75, by - 0.02)], 0.14, GOLD_D, clip=mm)
        pn.line([T(-0.75, by - 0.02), T(0.75, by - 0.02)], 0.08, GOLD_L, clip=mm)
        pn.ell(*T(0.0, by - 0.6), 0.09, 0.09, '#c8302a', lw=0.02, clip=mm, rot=tilt)
        return
    if k == 'crown_eu':
        by = -0.62
        pn.shape([T(-0.72, by - 0.1), T(-0.6, by - 0.75), T(0.0, by - 0.95), T(0.6, by - 0.75), T(0.72, by - 0.1)], pn.grad('#e84a4a', '#7a1414', T(0, by - 0.9), T(0, by)), lw=0.04, n=10)
        cm = pn.shape([T(-0.84, by + 0.12), T(-0.86, by - 0.55), T(-0.6, by - 0.3), T(-0.3, by - 0.7), T(0.0, by - 0.36), T(0.3, by - 0.7), T(0.6, by - 0.3), T(0.86, by - 0.55), T(0.84, by + 0.12), T(0, by + 0.18)], pn.grad(GOLD_L, GOLD_D, T(-0.5, by - 0.7), T(0.5, by + 0.1)), lw=0.045, n=10)
        for x, y in ((-0.86, -0.6), (-0.3, -0.75), (0.3, -0.75), (0.86, -0.6)):
            pn.ell(*T(x, by + y), 0.07, 0.07, GOLD_L, lw=0.018, rot=tilt)
        for x in (-0.5, 0.0, 0.5):
            pn.ell(*T(x, by - 0.02), 0.07, 0.06, '#2a6ad8' if x else '#c8201a', lw=0.015, clip=cm, rot=tilt)
        return
    if k == 'chonmage':
        hc = sp.get('hair', '#1a1418')
        if not back:
            pn.eblob(*T(-0.3, -0.72), 0.24, 0.1, '#ffffff', opacity=0.45, rot=-0.5 + tilt)
        for sd in (-1, 1):
            pn.shape([T(sd * 1.0, 0.15), T(sd * 1.04, -0.3), T(sd * 0.92, -0.55), T(sd * 0.84, -0.42), T(sd * 0.9, 0.1)], pn.grad(mix(hc, '#ffffff', 0.15), hc, T(0, -0.6), T(0, 0.3)), lw=0.035, n=8)
        if back:
            pn.shape([T(-0.8, 0.3), T(-0.95, -0.4), T(0.0, -0.75), T(0.95, -0.4), T(0.8, 0.3), T(0, 0.45)], pn.grad(mix(hc, '#ffffff', 0.15), hc, T(0, -0.7), T(0, 0.4)), lw=0.035, n=10)
        s_ = d if t > 0.3 else 0.0
        knot = [T(-0.12 - 0.5 * s_, -0.98), T(-0.14 - 0.1 * s_, -1.12), T(0.5 * s_ + 0.14, -1.16), T(0.7 * s_ + 0.12, -1.04), T(0.1, -0.96)]
        pn.shape(knot, pn.grad(mix(hc, '#ffffff', 0.2), hc, T(0, -1.2), T(0, -0.95)), lw=0.035, n=8)
        pn.line([T(-0.08, -0.97), T(0.08, -1.12)], 0.04, '#f2ece0', opacity=0.9)
        return
    if k == 'lomphok':
        by = -0.6
        lm = pn.shape([T(-0.7, by + 0.12), T(-0.42, by - 1.2), T(-0.08, by - 2.25), T(0.0, by - 2.4), T(0.08, by - 2.25), T(0.42, by - 1.2), T(0.7, by + 0.12), T(0, by + 0.2)], pn.grad('#ffffff', '#d8d2c6', T(-0.4, by - 1.8), T(0.4, by + 0.1)), lw=0.05, n=10)
        for f in (0.18, 0.42, 0.66):
            y = by + 0.1 - 2.3 * f
            w = 0.7 * (1 - f)
            pn.line([T(-w, y), T(w, y)], 0.06, GOLD_D, clip=lm)
            pn.line([T(-w, y), T(w, y)], 0.03, GOLD_L, clip=lm)
        pn.line([T(-0.72, by + 0.06), T(0.72, by + 0.06)], 0.14, GOLD_D, clip=lm)
        pn.line([T(-0.72, by + 0.04), T(0.72, by + 0.04)], 0.08, GOLD_L, clip=lm)
        pn.eblob(*T(-0.18, by - 1.1), 0.06, 0.4, '#ffffff', clip=lm, opacity=0.5, rot=0.1 + tilt)
        return
    if k == 'wig':
        hc = sp.get('hair', '#5a3a22')
        pts = [T(-0.2, -1.45), T(-0.75, -1.28), T(-1.18, -0.75), T(-1.38, 0.1), T(-1.5, 0.9), T(-1.3, 1.6), T(-0.85, 1.55), T(-0.95, 0.6), T(-0.98, -0.2), T(-0.6, -0.7), T(0.0, -0.82), T(0.6, -0.7), T(0.98, -0.2), T(0.95, 0.6), T(0.85, 1.55), T(1.3, 1.6), T(1.5, 0.9), T(1.38, 0.1), T(1.18, -0.75), T(0.75, -1.28), T(0.2, -1.45), T(0.0, -1.3)]
        if back:
            pts = [T(-0.2, -1.45), T(-1.18, -0.75), T(-1.5, 0.9), T(-1.3, 1.7), T(1.3, 1.7), T(1.5, 0.9), T(1.18, -0.75), T(0.2, -1.45)]
        wm = pn.shape(pts, pn.grad(mix(hc, '#ffffff', 0.25), mix(hc, '#000000', 0.25), T(0, -1.4), T(0, 1.6)), lw=0.05, n=20)
        rng = np.random.RandomState(sp.get('seed', 7))
        for sd in (-1, 1):
            for y in np.linspace(-1.1, 1.4, 9):
                x = sd * (1.05 + 0.25 * math.sin(y * 2.0) + rng.uniform(-0.05, 0.05))
                pn.ell(*T(x, y), 0.17, 0.13, None, lw=0.025, clip=wm, rot=tilt) if False else pn.line([T(x - 0.15, y), T(x, y - 0.12), T(x + 0.15, y), T(x, y + 0.12), T(x - 0.12, y + 0.02)], 0.025, mix(hc, '#000000', 0.35), clip=wm, opacity=0.6)
        pn.eblob(*T(-0.4, -1.15), 0.25, 0.1, '#ffffff', clip=wm, opacity=0.35, rot=-0.4 + tilt)
        return
    return _hat_c(pn, sp, tilt)
V.hat_c = hat_d
HC._hat = hat_d
S, INDIGO = (V.SKIN, '#2a3a6a')
