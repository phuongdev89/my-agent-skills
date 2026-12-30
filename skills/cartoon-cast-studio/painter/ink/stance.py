# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
# Side stance.
import os; import sys; import json
from . import turn as HC
import numpy as np; from . import vec as vec; from . import figure as cast
from .vec import Canvas
from .pen import Pen
R = 200
SL, SR, HL, HR = ((-0.39, 1.18), (0.55, 1.18), (-0.2, 2.63), (0.38, 2.63))
STAND_LEGS = [[HL, (-0.28, 3.83), (-0.34, 4.88)], [HR, (0.46, 3.83), (0.56, 4.88)]]
POSES = {'stand': dict(), 'fall_back': dict(arms=[[SL, (-1.2, 0.5), (-1.6, -0.45)], [SR, (1.35, 0.4), (1.75, -0.5)]], front=[False, False], lean=-0.35, legs=[[HL, (-0.5, 3.8), (-0.8, 4.85)], [HR, (1.2, 3.1), (2.2, 2.7)]]), 'dig': dict(arms=[[SL, (-0.3, 1.9), (0.5, 2.3)], [SR, (1.0, 1.6), (0.75, 2.0)]], front=[True, True], lean=0.2)}

def finish(cv, out, oy, extra=None):
    im = cv.out()
    a = np.asarray(im, float)[..., 3] / 255.0
    ys, xs = np.nonzero(a > 0.05)
    m = 6
    y0, y1, x0, x1 = (max(0, ys.min() - m), ys.max(), max(0, xs.min() - m), xs.max() + m)
    im = im.crop((x0, y0, x1 + 1, y1 + 1))
    im.save(out)
    normal_map(np.asarray(im, float)[..., 3] / 255.0, out[:-4] + '_n.png', rad=0.08 * R)
    meta = dict(w=im.size[0], h=im.size[1], R=R, feet=float(y1 - y0), head_top=float(oy - R * 1.05 - y0), **extra or {})
    json.dump(meta, open(out[:-4] + '.json', 'w'))
    print('card', os.path.basename(out), meta['w'], meta['h'])
    return meta

def side_limbs(sp, d, stride=0.35):
    bx = sp.get('bodyx', 0.08)
    bw = sp.get('bodyw', 0.62) * 0.8
    y1 = 0.78 + sp.get('bodyh', 2.05)
    hip = (bx + d * 0.05, y1 - 0.25)
    sh = (bx + d * bw * 0.6, 1.25)
    legs = [[hip, (bx - d * (0.12 + stride * 0.4), y1 + 1.15), (bx - d * (0.15 + stride), y1 + 2.25)], [hip, (bx + d * (0.32 + stride * 0.3), y1 + 1.05), (bx + d * (0.2 + stride), y1 + 2.25)]]
    arms = [[sh, (sh[0] - d * 0.32, 2.0), (sh[0] - d * 0.25, 2.7)], [sh, (sh[0] + d * 0.18, 1.95), (sh[0] + d * 0.12, 2.65)]]
    return dict(legs=legs, arms=arms, front=[False, True], feet_d=d, shear=0.025 * d, tail_swing=-d * 0.28)
FAR_TURN = 0.3

def far_behind(pz):
    po = pz.get('posed') or [False, False]
    near = (0 if po[0] else 1) if po[0] != po[1] else 1
    fr = list(pz.get('front', [True, True]))
    fr[1 - near] = False
    return fr

def person(name, role, expr, pose, turn=0.0, d=1, back=False):
    W, H = (int(R * 9), int(R * 9.6))
    ox, oy = (W / 2, R * 3.2)
    cv = Canvas(W, H)
    sp = dict(HC.ROLES[role])
    sp['bodyw'] = sp.get('bodyw', 0.62) * (1 - 0.2 * max(turn, 1.0 if back else 0.0))
    pz = dict(POSES[pose]) if isinstance(pose, str) else dict(pose)
    if pz.pop('side', False):
        pz.update(side_limbs(sp, d))
    pz['face'] = cast.EXPR[expr] if isinstance(expr, str) else expr
    pz.setdefault('legs', STAND_LEGS)
    if back:
        pz['front'] = [False, False]
    elif turn >= FAR_TURN:
        pz['front'] = far_behind(pz)
    HC.TURN.update(t=turn, d=d, back=back)
    try:
        cast.person(cv, ox, oy, R, sp, pz)
    finally:
        HC.TURN.update(t=0.0, d=1, back=False)
    k = pz.get('shear', 0.0)
    if k:
        S = vec.SS
        yf = (oy + R * 5.0) * S
        cv.im = cv.im.transform(cv.im.size, HC._Im.AFFINE, (1, k, -k * yf, 0, 1, 0), resample=HC._Im.BICUBIC)
    return finish(cv, os.path.join(OUT, name + '.png'), oy, dict(units=5.93))
POSES['side'] = dict(side=True)
