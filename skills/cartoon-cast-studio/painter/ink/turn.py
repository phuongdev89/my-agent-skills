# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
# Turning the head and body: t 0.5 three-quarter, 1 profile.
import os; import sys; import math
from . import vec as vec
vec.SS = 2
from .vec import Canvas
from . import figure as cast
from . import hair as HK
_face = cast.face
from PIL import Image as _Im
import numpy as _np
TURN = dict(t=0.0, d=1, back=False)

def warped(pn, fn, s, dx, clip=None):
    cv = pn.cv
    base = cv.im
    cv.im = _Im.new('RGBA', base.size, (0, 0, 0, 0))
    try:
        fn()
    finally:
        lay, cv.im = (cv.im, base)
    SS = cast.vec.SS if hasattr(cast, 'vec') else 2
    cx = pn.ox * SS
    sh = dx * pn.R * SS
    lay = lay.transform(lay.size, _Im.AFFINE, (1 / s, 0, cx - (cx + sh) / s, 0, 1, 0), resample=_Im.BICUBIC)
    if clip is not None:
        a = _np.minimum(_np.asarray(lay)[..., 3], _np.asarray(clip))
        lay = _Im.fromarray(_np.dstack([_np.asarray(lay)[..., :3], a]).astype(_np.uint8), 'RGBA')
    base.alpha_composite(lay)
SIDE_HAIR = {'shaggy': dict(n=7, amp=0.13, a0=315, a1=165, sb=(-0.5, 0.12), fr=(0.55, -0.62), ear=False, fringe=2), 'swept': dict(n=7, amp=0.2, a0=322, a1=168, sb=(-0.5, 0.18), fr=(0.7, -0.66), ear=True, fringe=2), 'short_sides': dict(n=7, amp=0.08, a0=315, a1=170, sb=(-0.55, 0.12), fr=(0.55, -0.66), ear=True, fringe=0)}
SAME_HAIR = {'short_sides': dict(line=[(0.92, -0.5), (0.3, -0.78), (-0.3, -0.8), (-0.92, -0.5)], n=7, amp=0.1, front=(1.0, -0.12), back=0.12, ear=True, seed=7), 'parted': dict(line=[(0.98, 0.0), (0.7, -0.46), (0.3, -0.72), (0.04, -0.82), (-0.3, -0.72), (-0.7, -0.46)], n=6, amp=0.06, front=(1.06, 0.3), back=0.55, ear=False, seed=31)}

def same_hair(pn, sp, d, t):
    k = SAME_HAIR[sp['hairfn']]
    col = sp['hair']
    F = lambda pts: [(d * x, y) for x, y in pts]
    fx = lambda x: x * (1 - 0.45 * t) + 0.42 * t
    a1 = 178 if k['ear'] else 160
    a0 = 360 + (4 if k['ear'] else 16)
    outer, t1, v1 = HK.locks(F(HK.arc(0, -0.04, 1.03, a0, a1, 34)), k['n'], k['amp'], sweep=-0.2 * d, curl=-0.2 * d, seed=k['seed'])
    ex = -0.97 + 0.42 * t
    line = [(min(fx(x), 1.0), y) for x, y in k['line']]
    back = [(ex + 0.16, -0.12), (ex + 0.13, k['back'] - 0.04), (ex - 0.06, k['back'] + 0.06), (-1.0, k['back'])]
    m = HK.paint_mass(pn, outer + F(back[::-1]) + F(line[::-1]) + F([k['front']]), col, t1, v1, hi_arc=F(HK.arc(0, 0, 0.9, 285, 235, 8)), seed=k['seed'])
    if sp['hairfn'] == 'parted':
        pn.line(F([(fx(0.04), -1.02), (fx(0.04), -0.8)]), 0.025, cast.mix(col, '#000000', 0.45) if hasattr(cast, 'mix') else col, clip=m)
    if k['ear']:
        pn.ell(d * (ex + 0.03), 0.2, 0.13, 0.18, '#f6e6dc', lw=0.045)
        pn.line(F([(ex + 0.01, 0.14), (ex + 0.07, 0.22), (ex + 0.02, 0.28)]), 0.02)

def side_hair(pn, sp, d):
    if sp['hairfn'] in SAME_HAIR:
        return same_hair(pn, sp, d, TURN['t'])
    k = SIDE_HAIR[sp['hairfn']]
    col = sp['hair']
    F = lambda pts: [(d * x, y) for x, y in pts]
    outer, t1, v1 = HK.locks(F(HK.arc(0, -0.03, 1.04, k['a0'], k['a1'], 36)), k['n'], k['amp'], sweep=-0.5 * d, curl=-0.6 * d, seed=5, amp_fn=lambda u: 0.6 + 0.7 * u)
    bx, by = k['sb']
    fx, fy = k['fr']
    inner = F([(bx - 0.08, by + 0.06), (bx + 0.06, by - 0.05), (bx + 0.12, -0.15), (-0.05, -0.5), (0.3, -0.6)])
    t2, v2 = ([], [])
    if k['fringe']:
        fr, t2, v2 = HK.locks(F([(0.1, -0.56), (0.38, -0.62), (fx, fy)]), k['fringe'], 0.12, sweep=0.6 * d, curl=0.8 * d, seed=8, normal=lambda p: _np.array([0.0, 1.0]))
        inner = inner[:-1] + fr
    else:
        inner += F([(fx, fy)])
    HK.paint_mass(pn, outer + inner[::-1] if False else outer + inner, col, t1 + t2, v1 + v2, hi_arc=F(HK.arc(0, -0.05, 0.82, 285, 215, 10)), seed=5, center=(-0.3 * d, -0.3))
    if k['ear']:
        pn.ell(d * (bx - 0.02), 0.2, 0.13, 0.18, '#f6e6dc', lw=0.045)
        pn.line(F([(bx - 0.04, 0.14), (bx + 0.02, 0.22), (bx - 0.03, 0.28)]), 0.02)

def side_beard(pn, col, d):
    F = lambda pts: [(d * x, y) for x, y in pts]
    outer, t1, v1 = HK.locks(F(HK.arc(0.08, 0.02, 1.0, 128, 12, 26, ry=1.04)), 5, 0.17, sweep=0.1 * d, curl=0.25 * d, seed=11, amp_fn=lambda u: 0.4 + 0.9 * math.sin(math.pi * min(1, u * 1.2)) ** 1.5)
    inner = F([(1.0, 0.25), (0.8, 0.5), (0.45, 0.52), (0.1, 0.44), (-0.2, 0.3), (-0.4, 0.1), (-0.5, 0.12), (-0.55, 0.82)])
    HK.paint_mass(pn, outer + inner, col, t1, v1, hi_arc=F([(-0.3, 0.6), (0.0, 0.8), (0.3, 0.9)]), strands=0.3, seed=11, center=(0.2 * d, 0.4))

def face2(pn, m, sp, fp):
    t, d, back = (TURN['t'], TURN['d'], TURN['back'])
    if fp.get('red'):
        pn.eblob(sp.get('eye_dx', 0.0) + d * 0.35 * t, 0.0, 0.95, 0.9, '#e8402a', clip=m, opacity=fp['red'], blur=0.3)
        fp = dict(fp, red=0)
    if back:
        if sp.get('beardfn'):
            HK.beard(pn, sp['hair'])
        if sp.get('hairfn'):
            col = sp['hair']
            full = sp['hairfn'] == 'shaggy'
            base = HK.arc(0, -0.04, 1.05, 160, 380, 36) if full else HK.arc(0, -0.05, 1.03, 175, 365, 30)
            outer, t1, v1 = HK.locks(base, 6 if full else 7, 0.22 if full else 0.1, sweep=-0.3, curl=-0.6, seed=4)
            nape = [(0.95, 0.55), (0.55, 0.78), (0.2, 0.92), (-0.2, 0.9), (-0.55, 0.8), (-0.95, 0.55)] if full else [(0.98, 0.3), (0.5, 0.5), (0.0, 0.56), (-0.5, 0.5), (-0.98, 0.3)]
            nl, t2, v2 = HK.locks(nape, 5 if full else 4, 0.14 if full else 0.07, sweep=0.2, curl=0.4, seed=6, normal=lambda p: _np.array([0.0, 1.0]))
            HK.paint_mass(pn, outer + nl, col, t1 + t2, v1 + v2, hi_arc=HK.arc(-0.05, -0.1, 0.75, 205, 300, 12), strands=0.32, seed=4, center=(0, 0.0))
        return
    if t <= 0:
        if sp.get('hairfn'):
            getattr(HK, sp['hairfn'])(pn, sp['hair'])
        if sp.get('beardfn'):
            HK.beard(pn, sp['hair'])
        _face(pn, m, sp, fp)
        if sp.get('stache'):
            HK.moustache(pn, sp['hair'])
        return
    if sp.get('hairfn'):
        side_hair(pn, sp, d)
    if sp.get('beardfn'):
        side_beard(pn, sp['hair'], d)

    def feat():
        _face(pn, m, sp, fp)
        if sp.get('stache'):
            HK.moustache(pn, sp['hair'])
    warped(pn, feat, 1 - 0.5 * t, d * 0.44 * t, clip=None if sp.get('stache') else m)
cast.face = face2
_hat = cast.hat

def hat2(pn, sp, tilt=0.0):
    t, d = (TURN['t'], TURN['d'])
    if t <= 0:
        return _hat(pn, sp, tilt)
    warped(pn, lambda: _hat(pn, sp, tilt + d * 0.04 * t), 1 - 0.15 * t, d * 0.05 * t)
cast.hat = hat2
from . import turned_body as _SB
cast.side_body = _SB.side_body
cast.back_body = _SB.back_body
cast.TURN = TURN
cast.side_body_silhouette = _SB.silhouette
from PIL import Image, ImageDraw, ImageFont
ROLES = {}
