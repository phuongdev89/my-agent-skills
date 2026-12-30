# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
# Standing poses used to place shoulders and hips.
import os; import sys
from . import wear_c as V
from . import wear_a as W; from . import stance as HCd; from . import turn as HC; from . import vec as vec
from PIL import Image, ImageDraw
HC._face = lambda *a, **k: None
LEG = W.LEG
POSES = ['idle', 'talk', 'point', 'shock', 'hit', 'tumble', 'fallen', 'wave', 'cower', 'run_a', 'run_b']
VIEWS = [('front', 0.0, 1), ('34', 0.5, 1), ('side', 1.0, 1)]

def leg_len(role):
    return W.LEG * (0.62 if role.startswith('baby') else 1.0)

def _geo(role):
    sp = HC.ROLES[role]
    bx = sp.get('bodyx', 0.08)
    y1 = 0.78 + sp.get('bodyh', 2.05)
    return (sp, bx, y1 - 0.2)

def front_pose(role, pose):
    if pose.startswith('carry_'):
        return front_pose(role, 'walk_' + pose[-1])
    sp, bx, hy = _geo(role)
    LEG = leg_len(role)
    SL, SR = (HCd.SL, HCd.SR)
    L0 = [(bx - 0.28, hy), (bx - 0.36, hy + LEG * 0.52), (bx - 0.42, hy + LEG)]
    R0 = [(bx + 0.3, hy), (bx + 0.4, hy + LEG * 0.52), (bx + 0.5, hy + LEG)]
    wide_L = [(bx - 0.3, hy), (bx - 0.62, hy + LEG * 0.5), (bx - 0.8, hy + LEG)]
    wide_R = [(bx + 0.32, hy), (bx + 0.66, hy + LEG * 0.5), (bx + 0.86, hy + LEG)]
    hang_L = [SL, (-0.78, 1.95), (-0.82, 2.65)]
    hang_R = [SR, (0.95, 1.95), (0.98, 2.65)]
    p = dict(legs=[L0, R0])
    if pose == 'idle':
        p.update(arms=[hang_L, hang_R], front=[True, True])
    elif pose == 'talk':
        p.update(arms=[hang_L, [SR, (1.2, 1.7), (1.35, 1.15)]], front=[True, True])
    elif pose == 'point':
        p.update(arms=[hang_L, [SR, (1.15, 1.05), (1.8, 0.9)]], front=[True, True])
    elif pose == 'shock':
        p.update(arms=[[SL, (-1.05, 0.75), (-1.25, 0.05)], [SR, (1.2, 0.75), (1.4, 0.05)]], front=[True, True], legs=[wide_L, wide_R])
    elif pose == 'hit':
        p.update(arms=[[SL, (-1.15, 0.6), (-1.5, 0.1)], [SR, (1.3, 0.55), (1.65, 0.05)]], front=[False, False], lean=-0.3, legs=[L0, [(bx + 0.3, hy), (bx + 0.85, hy + LEG * 0.4), (bx + 1.25, hy + LEG * 0.62)]])
    elif pose == 'tumble':
        p.update(arms=[[SL, (-1.2, 0.85), (-1.7, 0.6)], [SR, (1.35, 0.85), (1.85, 0.6)]], front=[False, False], legs=[[(bx - 0.3, hy), (bx - 0.75, hy + LEG * 0.45), (bx - 1.15, hy + LEG * 0.8)], [(bx + 0.32, hy), (bx + 0.8, hy + LEG * 0.45), (bx + 1.2, hy + LEG * 0.8)]])
    elif pose == 'fallen':
        p.update(arms=[[SL, (-1.2, 0.5), (-1.6, -0.45)], [SR, (1.35, 0.4), (1.75, -0.5)]], front=[False, False], lean=-0.35, legs=[[(bx - 0.28, hy), (bx - 0.5, hy + LEG * 0.5), (bx - 0.8, hy + LEG)], [(bx + 0.3, hy), (bx + 0.95, hy + LEG * 0.25), (bx + 1.6, hy + LEG * 0.1)]])
    elif pose == 'wave':
        p.update(arms=[hang_L, [SR, (1.2, 0.7), (1.1, -0.05)]], front=[True, True])
    elif pose == 'cower':
        p.update(arms=[[SL, (-0.95, 0.75), (-0.2, 0.05)], [SR, (1.1, 0.75), (0.35, 0.05)]], front=[True, True], lean=0.12, legs=[[(bx - 0.3, hy), (bx - 0.75, hy + LEG * 0.45), (bx - 0.5, hy + LEG * 0.9)], [(bx + 0.32, hy), (bx + 0.8, hy + LEG * 0.45), (bx + 0.55, hy + LEG * 0.9)]])
    elif pose in ('run_a', 'run_b'):
        s = 1 if pose == 'run_a' else -1
        up = lambda side: [(bx + 0.31 * side, hy), (bx + 0.55 * side, hy + LEG * 0.38), (bx + 0.45 * side, hy + LEG * 0.7)]
        dn = lambda side: [(bx + 0.31 * side, hy), (bx + 0.45 * side, hy + LEG * 0.52), (bx + 0.55 * side, hy + LEG)]
        p.update(legs=[up(-1) if s > 0 else dn(-1), dn(1) if s > 0 else up(1)], arms=[[SL, (-0.95, 1.5 if s > 0 else 1.9), (-0.75, 1.0 if s > 0 else 2.4)], [SR, (1.1, 1.9 if s > 0 else 1.5), (0.95, 2.4 if s > 0 else 1.0)]], front=[True, True], lean=0.08)
    elif pose.startswith('walk_'):
        ph = 'abcd'.index(pose[-1])
        dn = lambda s: [(bx + 0.3 * s, hy), (bx + 0.4 * s, hy + LEG * 0.52), (bx + 0.48 * s, hy + LEG)]
        up = lambda s: [(bx + 0.3 * s, hy), (bx + 0.48 * s, hy + LEG * 0.42), (bx + 0.4 * s, hy + LEG * 0.86)]
        legs = [[dn(-1), dn(1)], [up(-1), dn(1)], [dn(-1), dn(1)], [dn(-1), up(1)]][ph]
        fwdL = [SL, (-0.82, 1.9), (-0.55, 2.45)]
        bckL = [SL, (-0.85, 1.95), (-0.95, 2.6)]
        fwdR = [SR, (1.0, 1.9), (0.75, 2.45)]
        bckR = [SR, (1.02, 1.95), (1.12, 2.6)]
        arms = [[bckL, fwdR], [hang_L, hang_R], [fwdL, bckR], [hang_L, hang_R]][ph]
        p.update(legs=legs, arms=arms, front=[True, True])
    elif pose == 'kneel':
        g = hy + LEG * 0.6
        p.update(legs=[[(bx - 0.28, hy), (bx - 0.55, g - 0.02), (bx - 1.05, g)], [(bx + 0.3, hy), (bx + 0.75, hy + LEG * 0.2), (bx + 0.8, g)]], arms=[[SL, (-1.0, 1.9), (-1.1, g - 0.05)], [SR, (1.05, 1.75), (0.85, hy + LEG * 0.22)]], front=[True, True])
    elif pose == 'raise_':
        p.update(arms=[[SL, (-1.25, 0.55), (-1.3, -0.55)], [SR, (1.4, 0.55), (1.45, -0.55)]], front=[True, True], legs=[wide_L, wide_R])
    elif pose == 'hold':
        p.update(arms=[[SL, (-0.95, 1.8), (-0.35, 2.1)], [SR, (1.1, 1.8), (0.5, 2.1)]], front=[True, True], legs=[wide_L, wide_R])
    elif pose in ('sit', 'ride'):
        p.update(legs=[[(bx - 0.28, hy), (bx - 0.4, hy + 0.15), (bx - 0.45, hy + LEG * 0.55)], [(bx + 0.3, hy), (bx + 0.45, hy + 0.15), (bx + 0.5, hy + LEG * 0.55)]], arms=[[SL, (-0.9, 1.8), (-0.3, 2.0)], [SR, (1.05, 1.8), (0.45, 2.0)]], front=[True, True])
    return p

def side_pose(role, pose):
    sp, bx, hy = _geo(role)
    LEG = leg_len(role)
    p = W.legs_pose(role, 'side', 1)
    if LEG != W.LEG:
        for lg in p['legs']:
            lg[1] = (lg[1][0], hy + LEG * 0.52)
            lg[2] = (lg[2][0], hy + LEG)
    sh = p['arms'][0][0]
    if pose == 'talk':
        p['arms'][1] = [sh, (sh[0] + 0.45, 1.75), (sh[0] + 0.85, 1.35)]
    elif pose == 'point':
        p['arms'][1] = [sh, (sh[0] + 0.55, 1.25), (sh[0] + 1.25, 1.1)]
    elif pose == 'shock':
        p['arms'] = [[sh, (sh[0] - 0.45, 0.8), (sh[0] - 0.35, 0.05)], [sh, (sh[0] + 0.45, 0.8), (sh[0] + 0.4, 0.05)]]
    elif pose == 'hit':
        p['arms'] = [[sh, (sh[0] - 0.6, 0.7), (sh[0] - 1.0, 0.25)], [sh, (sh[0] - 0.3, 0.6), (sh[0] - 0.75, 0.0)]]
        p['lean'] = -0.3
        p['legs'][1] = [p['legs'][1][0], (bx + 0.75, hy + LEG * 0.4), (bx + 1.15, hy + LEG * 0.6)]
    elif pose == 'tumble':
        p['arms'] = [[sh, (sh[0] - 0.6, 0.8), (sh[0] - 1.1, 0.6)], [sh, (sh[0] + 0.6, 0.8), (sh[0] + 1.1, 0.6)]]
        p['legs'] = [[p['legs'][0][0], (bx - 0.6, hy + LEG * 0.45), (bx - 1.0, hy + LEG * 0.75)], [p['legs'][1][0], (bx + 0.6, hy + LEG * 0.45), (bx + 1.0, hy + LEG * 0.75)]]
    elif pose == 'fallen':
        return front_pose(role, 'fallen')
    elif pose == 'wave':
        p['arms'][1] = [sh, (sh[0] + 0.5, 0.7), (sh[0] + 0.4, -0.05)]
    elif pose == 'cower':
        p['arms'] = [[sh, (sh[0] + 0.5, 0.75), (sh[0] + 0.05, 0.1)], [sh, (sh[0] + 0.65, 0.8), (sh[0] + 0.2, 0.1)]]
        p['lean'] = 0.15
    elif pose.startswith('walk_'):
        ph = 'abcd'.index(pose[-1])
        hip = p['legs'][0][0]
        F = hy + LEG
        fwd = [hip, (bx + 0.32, hy + LEG * 0.5), (bx + 0.52, F)]
        bck = [hip, (bx - 0.18, hy + LEG * 0.53), (bx - 0.48, F)]
        pln = [hip, (bx + 0.1, hy + LEG * 0.52), (bx + 0.04, F)]
        pas = [hip, (bx + 0.4, hy + LEG * 0.4), (bx + 0.12, hy + LEG * 0.84)]
        p['legs'] = [[bck, fwd], [pas, pln], [fwd, bck], [pln, pas]][ph]
        aF = [sh, (sh[0] + 0.1, 1.95), (sh[0] + 0.5, 2.45)]
        aB = [sh, (sh[0] - 0.32, 1.95), (sh[0] - 0.45, 2.55)]
        aH = [sh, (sh[0] - 0.08, 2.0), (sh[0] + 0.02, 2.7)]
        p['arms'] = [[aF, aB], [aH, aH], [aB, aF], [aH, aH]][ph]
    elif pose.startswith('carry_'):
        p = side_pose(role, 'walk_' + pose[-1])
        sh = p['arms'][0][0]
        ph = 'abcd'.index(pose[-1])
        aF = [sh, (sh[0] + 0.1, 1.95), (sh[0] + 0.5, 2.45)]
        aB = [sh, (sh[0] - 0.32, 1.95), (sh[0] - 0.45, 2.55)]
        aH = [sh, (sh[0] - 0.08, 2.0), (sh[0] + 0.02, 2.7)]
        up = [sh, (sh[0] + 0.55, sh[1] + 0.35), (sh[0] + 0.55, sh[1] - 0.22)]
        p['arms'] = [[aB, up], [aH, up], [aF, up], [aH, up]][ph]
        p['carry'] = True
        return p
    elif pose == 'hold':
        p['arms'] = [[sh, (sh[0] + 0.45, 1.6), (sh[0] + 1.05, 1.55)], [sh, (sh[0] + 0.5, 1.75), (sh[0] + 1.15, 1.7)]]
        hip = p['legs'][0][0]
        p['legs'] = [[hip, (bx - 0.35, hy + LEG * 0.5), (bx - 0.75, hy + LEG)], [hip, (bx + 0.45, hy + LEG * 0.48), (bx + 0.55, hy + LEG)]]
    elif pose in ('sit', 'ride'):
        hip = p['legs'][0][0]
        th = LEG * 0.5
        sn = LEG * 0.5
        ty = hy + 0.12
        fx = 0.05 if pose == 'sit' else 0.3

        def sl(dx, dy):
            k = (bx + th + dx, ty + dy)
            return [hip, (bx + 0.35 + dx, ty + dy), (k[0] - 0.12, k[1]), (k[0] + 0.02, k[1] + 0.12), (k[0] + fx, k[1] + sn)]
        p['legs'] = [sl(-0.08, -0.04), sl(0.0, 0.0)]
        if pose == 'sit':
            p['arms'] = [[sh, (sh[0] + 0.35, 1.85), (sh[0] + 1.0, 1.75)], [sh, (sh[0] + 0.4, 1.95), (sh[0] + 1.1, 1.85)]]
        else:
            p['arms'] = [[sh, (sh[0] + 0.5, 1.85), (sh[0] + 1.15, 2.1)], [sh, (sh[0] + 0.55, 1.95), (sh[0] + 1.25, 2.2)]]
    elif pose == 'kneel':
        hip = p['legs'][0][0]
        g = hy + LEG * 0.6
        p['legs'] = [[hip, (bx - 0.2, g - 0.02), (bx - 0.75, g)], [hip, (bx + 0.6, hy + LEG * 0.2), (bx + 0.6, g)]]
        p['arms'] = [[sh, (sh[0] + 0.3, 1.9), (sh[0] + 0.6, g - 0.05)], [sh, (sh[0] + 0.4, 1.8), (sh[0] + 0.55, hy + LEG * 0.2)]]
    elif pose == 'raise_':
        p['arms'] = [[sh, (sh[0] + 0.55, 0.65), (sh[0] + 1.0, -0.45)], [sh, (sh[0] + 0.7, 0.7), (sh[0] + 1.15, -0.35)]]
    elif pose in ('run_a', 'run_b'):
        s = 1 if pose == 'run_a' else -1
        hip = p['legs'][0][0]
        lift = [hip, (bx + 0.55, hy + LEG * 0.42), (bx + 0.35, hy + LEG * 0.85)]
        push = [hip, (bx - 0.25, hy + LEG * 0.55), (bx - 0.6, hy + LEG * 0.95)]
        p['legs'] = [lift, push] if s > 0 else [push, lift]
        p['arms'] = [[sh, (sh[0] - 0.4 * s, 1.75), (sh[0] - 0.15 * s, 2.2)], [sh, (sh[0] + 0.4 * s, 1.6), (sh[0] + 0.7 * s, 1.25)]]
        p['lean'] = 0.15
    return p
