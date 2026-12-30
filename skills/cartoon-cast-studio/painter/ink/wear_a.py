# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
# Hats and clothes, set A.
import os; import sys; import math; import random
from . import stance as HCd
from . import turn as HC
from . import figure as cast; from . import vec as vec
import numpy as np
INK = getattr(cast, 'INK', '#1b1622')

def mix(a, b, t):
    a = a.lstrip('#')
    b = b.lstrip('#')
    ca = [int(a[i:i + 2], 16) for i in (0, 2, 4)]
    cb = [int(b[i:i + 2], 16) for i in (0, 2, 4)]
    return '#%02x%02x%02x' % tuple((int(round(x + (y - x) * t)) for x, y in zip(ca, cb)))
_o_hat = cast.hat

def hat(pn, sp, tilt=0.0):
    k = sp.get('hat')
    c = sp.get('hat_col', '#e8b820')
    ca, sa = (math.cos(tilt), math.sin(tilt))

    def T(x, y):
        return (x * ca - y * sa, x * sa + y * ca)
    if k == 'hard':
        by = -0.66
        brim = [T(1.3 * math.cos(a), by + 0.2 * math.sin(a) + (0.05 if math.sin(a) > 0 else 0)) for a in np.linspace(0, 2 * math.pi, 44, endpoint=False)]
        pn.shape(brim, pn.grad(mix(c, '#ffffff', 0.18), mix(c, '#000000', 0.28), T(0, by - 0.15), T(0, by + 0.25)), lw=0.05, n=0)
        dome = [T(-1.0, by)] + [T(1.0 * math.cos(a), by - 1.02 * math.sin(a)) for a in np.linspace(math.pi, 0, 26)] + [T(1.0, by), T(0, by + 0.08)]
        dm = pn.shape(dome, pn.radial(mix(c, '#ffffff', 0.38), mix(c, '#000000', 0.14), T(-0.35, by - 0.7), 1.25), lw=0.05, n=12)
        pn.shape([T(-0.1, by - 0.02), T(-0.11, by - 0.98), T(0.0, by - 1.06), T(0.11, by - 0.98), T(0.1, by - 0.02)], pn.grad(mix(c, '#ffffff', 0.25), mix(c, '#000000', 0.25), T(0, by - 1.0), T(0, by)), lw=0.03, clip=dm, n=6)
        for sd in (-1, 1):
            pn.line([T(sd * 0.5, by - 0.02), T(sd * 0.52, by - 0.62), T(sd * 0.3, by - 0.92)], 0.028, mix(c, '#000000', 0.35), clip=dm, opacity=0.7)
        pn.eblob(*T(-0.42, by - 0.68), 0.2, 0.1, '#ffffff', clip=dm, opacity=0.45, rot=-0.7 + tilt)
        arc = [T(1.3 * math.cos(a), by + 0.2 * math.sin(a) + 0.05) for a in np.linspace(0.06, math.pi - 0.06, 30)]
        pn.line(arc, 0.05, INK, n=0)
        return
    if k == 'beanie':
        by = -0.5
        bm = pn.shape([T(-1.02, by), T(-1.0, by - 0.55), T(-0.7, by - 1.0), T(0, by - 1.16), T(0.7, by - 1.0), T(1.0, by - 0.55), T(1.02, by)], pn.grad(mix(c, '#ffffff', 0.12), mix(c, '#000000', 0.25), T(0, by - 1.1), T(0, by)), lw=0.05, n=14)
        for x in np.linspace(-0.85, 0.85, 11):
            pn.line([T(x, by - 0.3), T(x * 0.75, by - 1.0)], 0.02, mix(c, '#000000', 0.3), clip=bm, opacity=0.55)
        cm = pn.shape([T(-1.06, by + 0.06), T(-1.05, by - 0.3), T(1.05, by - 0.3), T(1.06, by + 0.06)], pn.grad(mix(c, '#ffffff', 0.08), mix(c, '#000000', 0.3), T(0, by - 0.3), T(0, by + 0.06)), lw=0.045, n=8)
        for x in np.linspace(-0.95, 0.95, 16):
            pn.line([T(x, by - 0.27), T(x, by + 0.03)], 0.018, mix(c, '#000000', 0.35), clip=cm, opacity=0.6)
        return
    return _o_hat(pn, sp, tilt)
cast.hat = hat
for _m in (HC, HCd):
    if getattr(_m, 'hat', None) is _o_hat:
        _m.hat = hat
VIEWS = [('front', 0.0, 1, False, 'stand'), ('34', 0.5, 1, False, 'stand'), ('side', 1.0, 1, False, 'side'), ('back', 0.0, -1, True, 'stand')]
LEG = 2.05

def legs_pose(role, pose, d):
    sp = HC.ROLES[role]
    bx = sp.get('bodyx', 0.08)
    y1 = 0.78 + sp.get('bodyh', 2.05)
    hy = y1 - 0.2
    if pose == 'side':
        p = HCd.side_limbs(sp, d)
        for lg in p['legs']:
            lg[0] = (lg[0][0], hy)
            lg[1] = (lg[1][0], hy + LEG * 0.52)
            lg[2] = (lg[2][0], hy + LEG)
        return p
    return dict(legs=[[(bx - 0.28, hy), (bx - 0.36, hy + LEG * 0.52), (bx - 0.42, hy + LEG)], [(bx + 0.3, hy), (bx + 0.4, hy + LEG * 0.52), (bx + 0.5, hy + LEG)]])
