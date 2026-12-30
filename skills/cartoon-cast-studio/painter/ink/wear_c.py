# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
# Hats and clothes, set C.
import os; import sys; import math
from . import wear_b as WB
from . import wear_a as W
from . import turn as HC; from . import stance as HCd; from . import figure as cast
from . import hair as HK
import numpy as np
from .pen import GOLD, GOLD_D, GOLD_L, bow
INK = getattr(cast, 'INK', '#1b1622')
mix = W.mix
SKIN = '#f6e4d6'
BRONZE, BRONZE_D = ('#b8843a', '#6a4418')
_prev_hat = HC._hat

def zigzag(pn, x0, x1, y, h, col, clip=None, n=9, w=0.025):
    xs = np.linspace(x0, x1, n * 2 + 1)
    pn.line([(x, y + (h if i % 2 else -h)) for i, x in enumerate(xs)], w, col, clip=clip)

def feathers(pn, T, base_y, n, spread, length, cols, tilt=0.0, lean=-0.25):
    order = sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2))
    for i in order:
        u = i / (n - 1) - 0.5 if n > 1 else 0.0
        a = -math.pi / 2 + u * spread + lean
        L = length * (1 - 0.25 * abs(u) * 2)
        bx, by = (u * 1.1, base_y)
        tx, ty = (bx + L * math.cos(a), by + L * math.sin(a))
        nx, ny = (-math.sin(a) * 0.13, math.cos(a) * 0.13)
        mx, my = (bx + 0.55 * L * math.cos(a), by + 0.55 * L * math.sin(a))
        c = cols[i % len(cols)]
        vm = pn.shape([T(bx, by), T(mx + nx, my + ny), T(tx, ty), T(mx - nx, my - ny)], pn.grad(mix(c, '#ffffff', 0.25), mix(c, '#000000', 0.2), T(bx, by), T(tx, ty)), lw=0.03, n=10)
        pn.blob([T(mx + 0.25 * L * math.cos(a) + nx, my + 0.25 * L * math.sin(a) + ny), T(tx, ty), T(mx + 0.25 * L * math.cos(a) - nx, my + 0.25 * L * math.sin(a) - ny)], '#2a2024', clip=vm, n=0, opacity=0.85)
        pn.line([T(bx, by), T(tx, ty)], 0.018, mix(c, '#000000', 0.45), clip=vm, opacity=0.8)

def hat_c(pn, sp, tilt=0.0):
    k = sp.get('hat')
    c = sp.get('hat_col', GOLD)
    ca, sa = (math.cos(tilt), math.sin(tilt))

    def T(x, y):
        return (x * ca - y * sa, x * sa + y * ca)
    back = HC.TURN['back']
    if k == 'tuft':
        if not back:
            pn.eblob(*T(-0.42, -0.58), 0.26, 0.13, '#ffffff', opacity=0.55, rot=-0.7 + tilt)
        hc = sp.get('hair', '#1e1a1e')
        tf = [T(-0.2, -0.98), T(-0.32, -1.22), T(-0.18, -1.16), T(-0.16, -1.42), T(0.0, -1.2), T(0.1, -1.46), T(0.16, -1.18), T(0.34, -1.3), T(0.22, -0.98), T(0.0, -1.03)]
        tm = pn.shape(tf, pn.grad(mix(hc, '#ffffff', 0.18), hc, T(0, -1.4), T(0, -1.0)), lw=0.04, n=14)
        pn.line([T(-0.02, -1.04), T(0.04, -1.32)], 0.015, mix(hc, '#ffffff', 0.35), clip=tm, opacity=0.6)
        return
    if k == 'dragon':
        by = -0.62
        for sd in (-1, 1):
            hx = sd * 0.5
            main = [T(hx, by - 0.1), T(hx + sd * 0.12, by - 0.55), T(hx + sd * 0.35, by - 0.95), T(hx + sd * 0.55, by - 1.25)]
            pn.line(main, 0.16, INK)
            pn.line(main, 0.11, '#e8d6a8')
            br = [T(hx + sd * 0.2, by - 0.7), T(hx + sd * 0.5, by - 0.78), T(hx + sd * 0.72, by - 0.7)]
            pn.line(br, 0.12, INK)
            pn.line(br, 0.075, '#e8d6a8')
            pn.line([T(hx + sd * 0.05, by - 0.3), T(hx + sd * 0.4, by - 1.1)], 0.02, '#ffffff', opacity=0.5)
        bm = pn.shape([T(-1.0, by + 0.12), T(-1.02, by - 0.22), T(-0.4, by - 0.34), T(0.0, by - 0.5), T(0.4, by - 0.34), T(1.02, by - 0.22), T(1.0, by + 0.12), T(0, by + 0.04)], pn.grad(GOLD_L, GOLD_D, T(0, by - 0.5), T(0, by + 0.12)), lw=0.045, n=14)
        for x in np.linspace(-0.8, 0.8, 9):
            pn.ell(*T(x, by - 0.06), 0.05, 0.04, mix(GOLD_D, '#000000', 0.2), lw=0.0, clip=bm, rot=tilt)
        pn.ell(*T(0.0, by - 0.26), 0.13, 0.13, pn.radial('#ff8a6a', '#a8201a', T(-0.04, by - 0.31), 0.15), lw=0.03, rot=tilt)
        pn.eblob(*T(-0.04, by - 0.3), 0.04, 0.03, '#ffffff', opacity=0.8)
        return
    if k == 'feather':
        by = -0.66
        n = sp.get('feathers', 5)
        cols = sp.get('feather_cols', ['#f2ece0', '#c8a46a', '#f2ece0', '#8a5a32'])
        feathers(pn, T, by - 0.08, n, sp.get('spread', 1.3), sp.get('flen', 1.25), cols, lean=-0.15 if not back else 0.15)
        bm = pn.shape([T(-1.04, by + 0.1), T(-1.04, by - 0.18), T(1.04, by - 0.18), T(1.04, by + 0.1), T(0, by + 0.16)], pn.grad(mix(BRONZE, '#ffffff', 0.2), BRONZE_D, T(0, by - 0.18), T(0, by + 0.12)), lw=0.045, n=8)
        zigzag(pn, -1.0, 1.0, by - 0.04, 0.05, mix(BRONZE_D, '#000000', 0.3), clip=bm, n=10)
        for x in (-0.6, 0.0, 0.6):
            pn.ell(*T(x, by - 0.04), 0.045, 0.045, GOLD_L, lw=0.015, clip=bm, rot=tilt)
        return
    if k == 'crown_burma':
        by = -0.62
        tiers = [(0.92, 0.0), (0.74, -0.34), (0.56, -0.66), (0.38, -0.96), (0.22, -1.22)]
        for i, (w, y) in enumerate(tiers):
            w2 = tiers[i + 1][0] if i + 1 < len(tiers) else 0.06
            y2 = tiers[i + 1][1] if i + 1 < len(tiers) else -1.4
            tm = pn.shape([T(-w, by + y + 0.08), T(-w2 * 1.08, by + y2 + 0.04), T(w2 * 1.08, by + y2 + 0.04), T(w, by + y + 0.08)], pn.grad(GOLD_L, GOLD_D, T(-w, by + y2), T(w, by + y)), lw=0.04, n=8)
            pn.line([T(-w * 0.95, by + y + 0.04), T(w * 0.95, by + y + 0.04)], 0.03, GOLD_D, clip=tm)
        spire = [T(-0.06, by - 1.36), T(0.0, by - 1.9), T(0.06, by - 1.36)]
        pn.shape(spire, GOLD_L, lw=0.035, n=4)
        for sd in (-1, 1):
            pn.shape([T(sd * 0.86, by - 0.05), T(sd * 1.28, by - 0.42), T(sd * 1.2, by - 0.6), T(sd * 0.74, by - 0.3)], pn.grad(GOLD_L, GOLD_D, T(sd * 0.8, by - 0.5), T(sd * 1.2, by)), lw=0.035, n=6)
        for x in (-0.5, 0.0, 0.5):
            pn.ell(*T(x, by + 0.02), 0.07, 0.06, '#c8201a', lw=0.015, rot=tilt)
        return
    if k == 'crown_aulac':
        by = -0.62
        feathers(pn, T, by - 0.7, 3, 0.7, 0.55, ['#d8382a', '#f2ece0', '#d8382a'])
        cm = pn.shape([T(-0.9, by + 0.12), T(-0.78, by - 0.78), T(0.0, by - 0.92), T(0.78, by - 0.78), T(0.9, by + 0.12), T(0, by + 0.06)], pn.grad(GOLD_L, GOLD_D, T(-0.5, by - 0.9), T(0.6, by + 0.1)), lw=0.05, n=14)
        sx, sy = T(0.0, by - 0.42)
        for j in range(14):
            a = j * 2 * math.pi / 14
            pn.line([(sx + 0.08 * math.cos(a), sy + 0.08 * math.sin(a)), (sx + 0.26 * math.cos(a), sy + 0.26 * math.sin(a))], 0.025, GOLD_D, clip=cm)
        pn.ell(sx, sy, 0.09, 0.09, pn.radial(GOLD_L, GOLD_D, (sx - 0.02, sy - 0.02), 0.1), lw=0.02, clip=cm)
        zigzag(pn, -0.86, 0.86, by - 0.02, 0.045, GOLD_D, clip=cm, n=9)
        pn.eblob(*T(-0.45, by - 0.5), 0.1, 0.25, '#ffffff', clip=cm, opacity=0.35, rot=0.2 + tilt)
        return
    if k == 'guan':
        hc = sp.get('hair', '#1e1a1e')
        if back:
            pn.shape([T(1.05 * math.cos(a), -0.04 + 1.07 * math.sin(a)) for a in np.linspace(math.pi * 0.92, math.pi * 2.08, 34)] + [T(0.7, 0.62), T(0, 0.74), T(-0.7, 0.62)], pn.grad(mix(hc, '#ffffff', 0.15), hc, T(0, -1), T(0, 0.7)), lw=0.045, n=16)
            for x in np.linspace(-0.6, 0.6, 6):
                pn.line([T(x * 1.1, 0.5), T(x * 0.3, -0.95)], 0.015, mix(hc, '#ffffff', 0.3), opacity=0.5)
        elif HC.TURN['t'] > 0.3:
            d_ = HC.TURN['d']
            pn.shape([T(-d_ * 1.04, 0.45), T(-d_ * 1.08, -0.2), T(-d_ * 0.8, -0.8), T(0.0, -1.06), T(d_ * 0.6, -0.86), T(d_ * 0.7, -0.6), T(d_ * 0.1, -0.62), T(-d_ * 0.45, -0.3), T(-d_ * 0.55, 0.3)], pn.grad(mix(hc, '#ffffff', 0.15), hc, T(0, -1), T(0, 0.4)), lw=0.04, n=14)
        else:
            pn.shape([T(-0.98, -0.2), T(-0.9, -0.7), T(-0.4, -1.0), T(0.4, -1.0), T(0.9, -0.7), T(0.98, -0.2), T(0.6, -0.55), T(0, -0.62), T(-0.6, -0.55)], pn.grad(mix(hc, '#ffffff', 0.15), hc, T(0, -1), T(0, -0.3)), lw=0.04, n=14)
        cm = pn.shape([T(-0.32, -0.95), T(-0.36, -1.42), T(0.0, -1.52), T(0.36, -1.42), T(0.32, -0.95)], pn.grad('#3a3640', '#0c0a10', T(-0.3, -1.4), T(0.3, -1.0)), lw=0.04, n=10)
        pn.line([T(-0.62, -1.24), T(0.62, -1.24)], 0.06, INK)
        pn.line([T(-0.6, -1.24), T(0.6, -1.24)], 0.035, sp.get('pin', '#7ac8a0'))
        pn.eblob(*T(-0.14, -1.32), 0.05, 0.1, '#ffffff', clip=cm, opacity=0.4)
        if sp.get('cap_strings'):
            for sd in (-1, 1):
                pn.line([T(sd * 0.3, -1.0), T(sd * 0.92, -0.2), T(sd * 0.86, 0.5)], 0.02, '#1a1418', opacity=0.9)
        return
    if k == 'bun':
        hc = sp.get('hair', '#1e1a1e')
        bm = pn.shape([T(0.32 * math.cos(a) + 0.05, -1.12 + 0.28 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 28, endpoint=False)], pn.radial(mix(hc, '#ffffff', 0.22), hc, T(-0.05, -1.22), 0.4), lw=0.04, n=0)
        for a in np.linspace(0.5, 2.6, 4):
            pn.line([T(0.05 + 0.1 * math.cos(a), -1.12 - 0.08), T(0.05 + 0.3 * math.cos(a), -1.12 + 0.24 * math.sin(a))], 0.012, mix(hc, '#ffffff', 0.3), clip=bm, opacity=0.5)
        pin = [T(-0.5, -1.0), T(0.55, -1.28)]
        pn.line(pin, 0.07, INK)
        pn.line(pin, 0.04, GOLD_L)
        pn.ell(*T(0.58, -1.29), 0.07, 0.07, pn.radial(GOLD_L, GOLD_D, T(0.56, -1.31), 0.08), lw=0.02, rot=tilt)
        pn.line([T(0.58, -1.24), T(0.6, -1.0)], 0.012, GOLD_D)
        pn.ell(*T(0.6, -0.97), 0.045, 0.045, sp.get('bead', '#d8324a'), lw=0.015, rot=tilt)
        return
    if k == 'flower':
        pn.line([T(-0.96, -0.36), T(-0.5, -0.76), T(0.0, -0.86), T(0.5, -0.76), T(0.96, -0.36)], 0.045, GOLD_D)
        pn.line([T(-0.94, -0.37), T(-0.5, -0.76), T(0.0, -0.86), T(0.5, -0.76), T(0.94, -0.37)], 0.022, GOLD_L)
        fx, fy = (-0.88, -0.46) if HC.TURN['d'] > 0 or HC.TURN['t'] <= 0 else (0.88, -0.46)
        for j, a in enumerate(np.linspace(-2.6, -0.5, 5)):
            px, py = (fx + 0.2 * math.cos(a), fy + 0.2 * math.sin(a))
            pn.shape([T(fx, fy), T(px - 0.08 * math.sin(a), py + 0.08 * math.cos(a)), T(fx + 0.34 * math.cos(a), fy + 0.34 * math.sin(a)), T(px + 0.08 * math.sin(a), py - 0.08 * math.cos(a))], pn.grad('#ffe0ec', '#e86a9a', T(fx, fy), T(fx + 0.34 * math.cos(a), fy + 0.34 * math.sin(a))), lw=0.025, n=8)
        pn.ell(*T(fx, fy + 0.02), 0.07, 0.05, GOLD_L, lw=0.015, rot=tilt)
        return
    if k == 'helmet':
        by = -0.42
        dm = pn.shape([T(-1.06, by)] + [T(1.06 * math.cos(a), by - 0.82 * math.sin(a)) for a in np.linspace(math.pi, 0, 28)] + [T(1.06, by), T(0, by + 0.06)], pn.radial(mix(c, '#ffffff', 0.45), mix(c, '#000000', 0.2), T(-0.35, by - 0.6), 1.3), lw=0.05, n=14)
        pn.shape([T(-0.9, by - 0.02), T(-0.95, by + 0.16), T(-0.2, by + 0.22), T(0.2, by + 0.2), T(0.2, by + 0.02)], pn.grad('#3a3a40', '#0e0e12', T(0, by), T(0, by + 0.2)), lw=0.035, n=8)
        pn.blob([T(-1.04, by - 0.08), T(1.04, by - 0.08), T(1.04, by + 0.02), T(-1.04, by + 0.02)], mix(c, '#000000', 0.35), clip=dm, n=0)
        if not back:
            pn.ell(*T(0.45, by - 0.45), 0.13, 0.09, sp.get('sticker', '#f2d24a'), lw=0.018, clip=dm, rot=0.3 + tilt)
        pn.eblob(*T(-0.45, by - 0.55), 0.24, 0.1, '#ffffff', clip=dm, opacity=0.5, rot=-0.6 + tilt)
        for sd in (-1, 1):
            pn.line([T(sd * 0.98, by + 0.02), T(sd * 0.84, 0.55), T(sd * 0.45, 0.9)], 0.03, '#2a2a2a', opacity=0.9)
        return
    if k == 'nonla':
        by = -0.5
        cm = pn.shape([T(-1.7, by + 0.12), T(0.0, by - 1.15), T(1.7, by + 0.12), T(0.0, by + 0.26)], pn.grad(mix(c, '#ffffff', 0.2), mix(c, '#000000', 0.2), T(-0.6, by - 0.8), T(0.8, by + 0.2)), lw=0.05, n=0)
        for x in np.linspace(-1.5, 1.5, 9):
            pn.line([T(0, by - 1.1), T(x, by + 0.16)], 0.014, mix(c, '#000000', 0.3), clip=cm, opacity=0.7)
        for f in (0.35, 0.65):
            pn.line([T(-1.7 * f, by - 1.15 * (1 - f) + 0.12 * f), T(1.7 * f, by - 1.15 * (1 - f) + 0.12 * f)], 0.014, mix(c, '#000000', 0.3), clip=cm, opacity=0.6)
        for sd in (-1, 1):
            pn.line([T(sd * 0.9, by + 0.1), T(sd * 0.7, 0.6), T(0.0, 1.0)], 0.02, '#3a2a1a', opacity=0.8)
        return
    return _prev_hat(pn, sp, tilt)
HC._hat = hat_c

def _hat2(pn, sp, tilt=0.0):
    t, d = (HC.TURN['t'], HC.TURN['d'])
    if t <= 0 or sp.get('hat') in ('hard', 'beanie', 'tuft'):
        return hat_c(pn, sp, tilt)
    HC.warped(pn, lambda: hat_c(pn, sp, tilt + d * 0.04 * t), 1 - 0.15 * t, d * 0.05 * t)
cast.hat = _hat2
HC.hat2 = _hat2

def parted(pn, col, seed=31):
    outer, t1, v1 = HK.locks(HK.arc(0, -0.02, 1.06, 160, 380, 34), 6, 0.06, sweep=-0.1, curl=0.1, seed=seed)
    pts = outer + [(1.06, 0.55), (0.96, 0.05), (0.7, -0.46), (0.3, -0.72), (0.04, -0.82), (-0.3, -0.72), (-0.7, -0.46), (-0.96, 0.05), (-1.06, 0.55)]
    m = HK.paint_mass(pn, pts, col, t1, v1, hi_arc=HK.arc(0, 0, 0.92, 210, 255, 8), seed=seed)
    pn.line([(0.04, -1.04), (0.04, -0.8)], 0.025, mix(col, '#000000', 0.45), clip=m)
    return m
HK.parted = parted
HC.SIDE_HAIR['parted'] = dict(n=6, amp=0.06, a0=318, a1=150, sb=(-0.6, 0.5), fr=(0.5, -0.66), ear=False, fringe=0)
LONG_BACK = [(-1.1, -0.45), (-0.8, -0.95), (0.0, -1.12), (0.8, -0.95), (1.1, -0.45), (1.22, 0.4), (1.3, 1.4), (1.2, 2.35), (0.82, 2.4), (0.86, 1.2), (0.8, 0.6), (-0.8, 0.6), (-0.86, 1.2), (-0.82, 2.4), (-1.2, 2.35), (-1.3, 1.4), (-1.22, 0.4)]

def decor_c(pn, mb, sp, x0, x1, y0, y1, cx, back=False, d=1, t=0.0):
    sh = (lambda x: x) if t <= 0 else lambda x: cx + (x - cx) * (1 - 0.45 * t) + d * 0.35 * t
    side = t > 0.6
    if sp.get('scales'):
        c2 = sp['scales']
        for r_, yy in enumerate(np.arange(y0 + 0.05, y1 + 0.2, 0.17)):
            o = 0.1 if r_ % 2 else 0.0
            for xx in np.arange(x0 - 0.3 + o, x1 + 0.3, 0.2):
                pn.line([(xx - 0.1, yy), (xx - 0.05, yy + 0.08), (xx + 0.05, yy + 0.08), (xx + 0.1, yy)], 0.02, c2, clip=mb, opacity=0.7)
    if sp.get('feather_cloak'):
        fc = sp['feather_cloak']
        for r_, yy in enumerate(np.arange(y0 - 0.05, y1 + 0.2, 0.2)):
            o = 0.12 if r_ % 2 else 0.0
            for xx in np.arange(x0 - 0.3 + o, x1 + 0.3, 0.24):
                pn.shape([(xx - 0.13, yy), (xx + 0.13, yy), (xx + 0.1, yy + 0.2), (xx, yy + 0.26), (xx - 0.1, yy + 0.2)], pn.grad('#ffffff', fc, (xx, yy), (xx, yy + 0.26)), lw=0.016, clip=mb, n=10)
                pn.line([(xx, yy + 0.02), (xx, yy + 0.22)], 0.01, mix(fc, '#000000', 0.35), clip=mb, opacity=0.6)
    if sp.get('armor'):
        a = sp['armor']
        for r_, yy in enumerate(np.arange(y0 + 0.15, y1 - 0.45, 0.17)):
            o = 0.06 if r_ % 2 else 0.0
            for xx in np.arange(x0 - 0.2 + o, x1 + 0.2, 0.13):
                pn.shape([(xx, yy), (xx + 0.11, yy), (xx + 0.11, yy + 0.15), (xx, yy + 0.15)], pn.grad(mix(a, '#ffffff', 0.25), mix(a, '#000000', 0.25), (xx, yy), (xx, yy + 0.15)), lw=0.012, clip=mb, n=0)
            pn.line(bow(x0 - 0.3, x1 + 0.3, yy + 0.075, 0.03), 0.014, sp.get('lacing', '#a8302a'), clip=mb, opacity=0.8)
    if sp.get('kho'):
        k = sp['kho']
        wy = y1 - sp.get('kho_y', 0.58)
        kh = sp.get('kho_h', 0.24)
        fw = sp.get('kho_w', 0.22)
        pn.blob(bow(x0 - 0.3, x1 + 0.3, wy, 0.06) + bow(x1 + 0.3, x0 - 0.3, wy + kh, 0.06), pn.grad(mix(k, '#ffffff', 0.15), mix(k, '#000000', 0.25), (0, wy), (0, wy + kh)), clip=mb, n=0)
        pn.line(bow(x0 - 0.3, x1 + 0.3, wy, 0.06), 0.03, INK, clip=mb, opacity=0.7)
        pn.line(bow(x0 - 0.3, x1 + 0.3, wy + kh, 0.06), 0.025, INK, clip=mb, opacity=0.6)
        if sp.get('kho_trim'):
            zigzag(pn, x0 - 0.2, x1 + 0.2, wy + kh / 2, 0.05, sp['kho_trim'], clip=mb, n=8, w=0.022)
        fx = sh(cx)
        if not back:
            fm = pn.shape([(fx - fw, wy + kh - 0.04), (fx + fw, wy + kh - 0.04), (fx + fw + 0.05, y1 + 0.2), (fx - fw - 0.05, y1 + 0.2)], pn.grad(mix(k, '#ffffff', 0.1), mix(k, '#000000', 0.3), (fx, wy), (fx, y1)), lw=0.03, clip=mb, n=0)
            if sp.get('kho_trim'):
                for yy in np.arange(wy + kh + 0.12, y1, 0.16):
                    zigzag(pn, fx - fw + 0.03, fx + fw - 0.03, yy, 0.03, sp['kho_trim'], clip=fm, n=3, w=0.018)
        else:
            for sd in (-1, 1):
                pn.shape([(cx, wy + 0.12), (cx + sd * 0.22, wy - 0.02), (cx + sd * 0.2, wy + 0.3)], k, lw=0.022, clip=mb, n=6)
    if sp.get('belly') and (not back):
        bx_ = sh(cx + 0.02)
        by_ = y0 + (y1 - y0) * 0.55
        pn.line([(bx_ - 0.62, by_ - 0.25), (bx_ - 0.4, by_ + 0.25), (bx_, by_ + 0.38), (bx_ + 0.4, by_ + 0.25), (bx_ + 0.62, by_ - 0.25)], 0.028, mix(SKIN, '#7a3a2a', 0.55), clip=mb, opacity=0.7)
        pn.ell(bx_ + 0.03, by_ + 0.05, 0.05, 0.035, mix(SKIN, '#5a2a1a', 0.6), lw=0.0, clip=mb)
        for sd in (-1, 1):
            if side and sd == -d:
                continue
            pn.ell(sh(cx + sd * 0.34), y0 + 0.42, 0.035, 0.035, '#e89a8a', lw=0.0, clip=mb)
        pn.eblob(bx_ - 0.3, by_ - 0.35, 0.16, 0.36, '#ffffff', clip=mb, opacity=0.45, rot=0.35)
    if sp.get('robe_x'):
        tc = sp['robe_x']
        if not back:
            if not side:
                for p in ([(sh(cx - 0.42), y0 - 0.05), (sh(cx + 0.3), y0 + 1.05)], [(sh(cx + 0.42), y0 - 0.05), (sh(cx - 0.05), y0 + 0.62)]):
                    pn.line(p, 0.2, INK, clip=mb)
                    pn.line(p, 0.15, tc, clip=mb)
                    if sp.get('trim_pat'):
                        pn.line(p, 0.03, sp['trim_pat'], clip=mb, opacity=0.8)
            else:
                p = [(sh(cx), y0 - 0.05), (sh(cx) + d * 0.32, y0 + 1.0)]
                pn.line(p, 0.2, INK, clip=mb)
                pn.line(p, 0.15, tc, clip=mb)
        else:
            pn.blob(bow(x0 - 0.3, x1 + 0.3, y0 + 0.05, 0.04) + bow(x1 + 0.3, x0 - 0.3, y0 + 0.2, 0.04), tc, clip=mb, n=0)
    if sp.get('yem') and (not back):
        yc = sp['yem']
        ycx = sh(cx)
        pn.shape([(ycx, y0 + 0.05), (ycx + 0.5 * (1 - 0.4 * t), y0 + 0.6), (ycx, y0 + 1.25), (ycx - 0.5 * (1 - 0.4 * t), y0 + 0.6)], pn.grad(mix(yc, '#ffffff', 0.2), mix(yc, '#000000', 0.2), (ycx, y0), (ycx, y0 + 1.2)), lw=0.03, clip=mb, n=0)
        for sd in (-1, 1):
            pn.line([(ycx + sd * 0.18, y0 + 0.24), (ycx + sd * 0.5, y0 - 0.1)], 0.02, mix(yc, '#000000', 0.4), clip=mb)
    if sp.get('sash'):
        s_ = sp['sash']
        wy = y0 + (y1 - y0) * 0.55
        pn.blob(bow(x0 - 0.3, x1 + 0.3, wy, 0.04) + bow(x1 + 0.3, x0 - 0.3, wy + 0.18, 0.04), pn.grad(mix(s_, '#ffffff', 0.15), mix(s_, '#000000', 0.25), (0, wy), (0, wy + 0.18)), clip=mb, n=0)
        if not back:
            kx = sh(cx + 0.18)
            for dx_, L in ((-0.04, 0.75), (0.08, 0.6)):
                pn.shape([(kx + dx_ - 0.06, wy + 0.14), (kx + dx_ + 0.06, wy + 0.14), (kx + dx_ + 0.08, wy + L), (kx + dx_ - 0.05, wy + L)], s_, lw=0.02, clip=mb, n=0)
    if sp.get('hem_band'):
        hb = sp['hem_band']
        pn.blob(bow(x0 - 0.3, x1 + 0.3, y1 - 0.3, 0.05) + bow(x1 + 0.3, x0 - 0.3, y1 + 0.3, 0.05), hb, clip=mb, n=0)
        zigzag(pn, x0 - 0.2, x1 + 0.2, y1 - 0.15, 0.05, mix(hb, '#000000', 0.4), clip=mb, n=8, w=0.02)
    if sp.get('tee') and (not back):
        pn.line([(sh(cx - 0.3), y0 + 0.02), (sh(cx), y0 + 0.2), (sh(cx + 0.3), y0 + 0.02)], 0.03, mix(sp['shirt'], '#000000', 0.4), clip=mb)
        if not side:
            pn.ell(sh(cx + 0.25), y0 + 0.65, 0.12, 0.12, sp['tee'], lw=0.018, clip=mb)
_os, _sb, _bb, _ct = (cast.overalls_shirt, cast.side_body, cast.back_body, cast.coat)

def _overalls(pn, mb, sp, x0, x1, y0, y1):
    r = _os(pn, mb, sp, x0, x1, y0, y1)
    decor_c(pn, mb, sp, x0, x1, y0, y1, (x0 + x1) / 2 + 0.05)
    return r

def _coat(pn, mb, sp, x0, x1, y0, y1):
    r = _ct(pn, mb, sp, x0, x1, y0, y1)
    decor_c(pn, mb, sp, x0, x1, y0, y1, (x0 + x1) / 2 + 0.05)
    return r

def _skin(pn, mb, sp, x0, x1, y0, y1):
    col = sp['shirt']
    pn.blob([(x0 - 0.4, y0 - 0.3), (x1 + 0.4, y0 - 0.3), (x1 + 0.4, y1 + 0.4), (x0 - 0.4, y1 + 0.4)], pn.grad(mix(col, '#ffffff', 0.1), mix(col, '#000000', 0.12), (0, y0), (0, y1)), clip=mb, n=0)

def _side(pn, sp, x0, x1, y0, y1, d, t):
    mb = _sb(pn, sp, x0, x1, y0, y1, d, t)
    if sp.get('bare') or (sp.get('plain') and (not sp.get('coat'))):
        _skin(pn, mb, sp, x0, x1, y0, y1)
    decor_c(pn, mb, sp, x0, x1, y0, y1, (x0 + x1) / 2, d=d, t=t)
    return mb

def _back(pn, sp, x0, x1, y0, y1):
    mb = _bb(pn, sp, x0, x1, y0, y1)
    if sp.get('bare') or (sp.get('plain') and (not sp.get('coat'))):
        _skin(pn, mb, sp, x0, x1, y0, y1)
    decor_c(pn, mb, sp, x0, x1, y0, y1, (x0 + x1) / 2, back=True)
    return mb
cast.overalls_shirt = _overalls
cast.coat = _coat
cast.side_body = _side
cast.back_body = _back

def _no_placket(fn):

    def wrap(pn, mb, sp, x0, x1, y0, y1):
        if sp.get('bare') or sp.get('plain'):
            col = sp['shirt']
            pn.blob([(x0 - 0.3, y0 - 0.2), (x1 + 0.3, y0 - 0.2), (x1 + 0.3, y1 + 0.3), (x0 - 0.3, y1 + 0.3)], pn.grad(mix(col, '#ffffff', 0.1), mix(col, '#000000', 0.12), (0, y0), (0, y1)), clip=mb, n=0)
            decor_c(pn, mb, sp, x0, x1, y0, y1, (x0 + x1) / 2 + 0.05)
            return None
        return fn(pn, mb, sp, x0, x1, y0, y1)
    return wrap
cast.overalls_shirt = _no_placket(cast.overalls_shirt)
INDIGO, EARTH, RUST, SILK = ('#3a4a7a', '#8a5a32', '#a8402a', '#f4eee4')
RED, YEL, JADE, NAVY, OLIVE = ('#b8302a', '#e8b830', '#3a8a6a', '#2a3a6a', '#5a6a3a')
