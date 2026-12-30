# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
# Hats and clothes, set B.
import os; import sys; import math
from . import wear_a as W
from . import turn as HC; from . import stance as HCd; from . import figure as cast
from . import hair as HK
import numpy as np
from .pen import GOLD, GOLD_D, GOLD_L, bow
INK = getattr(cast, 'INK', '#1b1622')
mix = W.mix
_prev_hat = HC._hat

def hat_b(pn, sp, tilt=0.0):
    k = sp.get('hat')
    c = sp.get('hat_col', '#e8e6e0')
    ca, sa = (math.cos(tilt), math.sin(tilt))

    def T(x, y):
        return (x * ca - y * sa, x * sa + y * ca)
    if k == 'flight' and HC.TURN['back']:
        nh = pn.shape([T(-0.9, 0.25), T(0.9, 0.25), T(0.78, 0.62), T(0.3, 0.72), T(-0.3, 0.72), T(-0.78, 0.62)], pn.grad(mix(sp.get('hair', '#3a2a20'), '#ffffff', 0.1), mix(sp.get('hair', '#3a2a20'), '#000000', 0.3), T(0, 0.25), T(0, 0.7)), lw=0.035, n=12)
        for x in np.linspace(-0.6, 0.6, 7):
            pn.line([T(x, 0.4), T(x * 1.05, 0.66)], 0.02, mix(sp.get('hair', '#3a2a20'), '#000000', 0.45), clip=nh, opacity=0.6)
        dm = pn.shape([T(-1.12, 0.3), T(-1.14, -0.4)] + [T(1.1 * math.cos(a), -0.42 - 0.74 * math.sin(a)) for a in np.linspace(math.pi, 0, 30)] + [T(1.14, -0.4), T(1.12, 0.3), T(0.6, 0.42), T(0.0, 0.45), T(-0.6, 0.42)], pn.radial(mix(c, '#ffffff', 0.45), mix(c, '#000000', 0.25), T(0.3, -0.9), 1.7), lw=0.055, n=16)
        if sp.get('hat_stripe'):
            pn.shape([T(-0.16, 0.45), T(-0.2, -1.1), T(0.0, -1.16), T(0.2, -1.1), T(0.16, 0.45)], sp['hat_stripe'], lw=0.025, clip=dm, n=6)
        pn.line([T(-1.05, 0.18), T(0.0, 0.3), T(1.05, 0.18)], 0.03, mix(c, '#000000', 0.4), clip=dm, opacity=0.7)
        for sd in (-1, 1):
            pn.ell(*T(sd * 1.02, 0.0), 0.2, 0.27, pn.radial(mix(c, '#ffffff', 0.2), mix(c, '#000000', 0.35), T(sd * 0.95, -0.08), 0.3), lw=0.04, rot=tilt)
        if sp.get('mask'):
            mc = '#5a6448'
            pn.shape([T(-1.02, 0.3), T(-1.32, 0.26), T(-1.42, 0.55), T(-1.26, 0.78), T(-1.02, 0.66)], pn.grad(mix(mc, '#ffffff', 0.2), mix(mc, '#000000', 0.3), T(-1.1, 0.3), T(-1.3, 0.75)), lw=0.04, n=10)
            hose = [T(-1.2, 0.76), T(-1.3, 1.05), T(-1.18, 1.3), T(-1.26, 1.55)]
            pn.line(hose, 0.11, INK)
            pn.line(hose, 0.075, '#6a7058')
        return
    if k == 'flight':
        dome = [T(-1.1, 0.12), T(-1.13, -0.4)] + [T(1.08 * math.cos(a), -0.42 - 0.72 * math.sin(a)) for a in np.linspace(math.pi, 0, 30)] + [T(1.13, -0.4), T(1.1, 0.12), T(0.95, 0.16), T(0.86, -0.22), T(0.0, -0.36), T(-0.86, -0.22), T(-0.95, 0.16)]
        dm = pn.shape(dome, pn.radial(mix(c, '#ffffff', 0.5), mix(c, '#000000', 0.22), T(-0.35, -0.95), 1.6), lw=0.055, n=16)
        if sp.get('hat_stripe'):
            pn.shape([T(-0.16, -0.3), T(-0.2, -1.1), T(0.0, -1.16), T(0.2, -1.1), T(0.16, -0.3)], sp['hat_stripe'], lw=0.025, clip=dm, n=6)
        vh = sp.get('visor_col', '#4a5058')
        pn.shape([T(-0.92, -0.34), T(-0.86, -0.62), T(0.0, -0.74), T(0.86, -0.62), T(0.92, -0.34), T(0.0, -0.44)], pn.grad(mix(vh, '#ffffff', 0.25), mix(vh, '#000000', 0.25), T(0, -0.74), T(0, -0.34)), lw=0.04, clip=dm, n=12)
        pn.ell(*T(0.0, -0.8), 0.09, 0.06, mix(vh, '#000000', 0.2), lw=0.025, rot=tilt)
        for sd in (-1, 1):
            pn.ell(*T(sd * 1.0, 0.0), 0.2, 0.27, pn.radial(mix(c, '#ffffff', 0.2), mix(c, '#000000', 0.35), T(sd * 0.95, -0.08), 0.3), lw=0.04, rot=tilt)
            pn.line([T(sd * 0.98, 0.22), T(sd * 0.82, 0.62), T(sd * 0.5, 0.92)], 0.035, '#3a3a34', opacity=0.9)
        pn.eblob(*T(-0.5, -1.0), 0.22, 0.09, '#ffffff', clip=dm, opacity=0.55, rot=-0.6 + tilt)
        if sp.get('mask'):
            mc = '#5a6448'
            pn.shape([T(1.02, 0.3), T(1.32, 0.26), T(1.42, 0.55), T(1.26, 0.78), T(1.02, 0.66)], pn.grad(mix(mc, '#ffffff', 0.2), mix(mc, '#000000', 0.3), T(1.1, 0.3), T(1.3, 0.75)), lw=0.04, n=10)
            hose = [T(1.2, 0.76), T(1.3, 1.05), T(1.18, 1.3), T(1.26, 1.55)]
            pn.line(hose, 0.11, INK)
            pn.line(hose, 0.075, '#6a7058')
            for t in np.linspace(0.1, 0.9, 6):
                i = min(2, int(t * 3))
                f = t * 3 - i
                p = (hose[i][0] + (hose[i + 1][0] - hose[i][0]) * f, hose[i][1] + (hose[i + 1][1] - hose[i][1]) * f)
                pn.line([(p[0] - 0.05, p[1]), (p[0] + 0.05, p[1])], 0.018, INK, opacity=0.6)
        return
    if k == 'service':
        by = -0.66
        pn.shape([T(-0.98, by + 0.1), T(0.98, by + 0.1), T(0.8, by + 0.34), T(0.0, by + 0.42), T(-0.8, by + 0.34)], pn.grad('#3a3a40', '#0e0e12', T(0, by + 0.1), T(0, by + 0.4)), lw=0.045, n=8)
        cr = pn.shape([T(-0.92, by + 0.1), T(-1.25, by - 0.5), T(-0.6, by - 0.72), T(0.0, by - 0.62), T(0.6, by - 0.72), T(1.25, by - 0.5), T(0.92, by + 0.1)], pn.grad(mix(c, '#ffffff', 0.18), mix(c, '#000000', 0.25), T(0, by - 0.7), T(0, by + 0.1)), lw=0.05, n=16)
        pn.blob([T(-1.0, by - 0.12), T(1.0, by - 0.12), T(1.0, by + 0.12), T(-1.0, by + 0.12)], mix(c, '#000000', 0.4), clip=cr, n=0)
        pn.line([T(-0.85, by + 0.05), T(0.85, by + 0.05)], 0.035, '#c8ccd4', opacity=0.9)
        pn.ell(*T(0.0, by - 0.3), 0.2, 0.17, pn.radial('#f4f6fa', '#8a9098', T(-0.05, by - 0.36), 0.22), lw=0.025, rot=tilt)
        for sd in (-1, 1):
            pn.line([T(sd * 0.08, by - 0.3), T(sd * 0.3, by - 0.42), T(sd * 0.42, by - 0.36)], 0.03, '#c8ccd4')
        return
    if k in ('hard', 'beanie'):
        return W.hat(pn, sp, tilt)
    return _prev_hat(pn, sp, tilt)
HC._hat = hat_b

def _hat2(pn, sp, tilt=0.0):
    t, d = (HC.TURN['t'], HC.TURN['d'])
    if t <= 0 or sp.get('hat') in ('hard', 'beanie'):
        return hat_b(pn, sp, tilt)
    HC.warped(pn, lambda: hat_b(pn, sp, tilt + d * 0.04 * t), 1 - 0.15 * t, d * 0.05 * t)
cast.hat = _hat2
HC.hat2 = _hat2

def curls(pn, col, seed=21):
    outer, t1, v1 = HK.locks(HK.arc(0, 0.02, 1.12, 140, 400, 42), 9, 0.2, sweep=-0.2, curl=1.3, seed=seed, amp_fn=lambda u: 1.3 if u < 0.14 or u > 0.86 else 0.9)
    side_r = [(1.06, 0.55), (1.0, 0.1), (0.9, -0.42)]
    bangs, t2, v2 = HK.locks([(0.86, -0.5), (0.35, -0.74), (-0.3, -0.8), (-0.86, -0.5)], 3, 0.16, sweep=0.4, curl=1.4, seed=seed + 1, normal=lambda p: np.array([0.0, 1.0]))
    side_l = [(-0.92, -0.42), (-1.02, 0.1), (-1.08, 0.55)]
    return HK.paint_mass(pn, outer + side_r + bangs + side_l, col, t1 + t2, v1 + v2, hi_arc=HK.arc(-0.05, 0.0, 0.92, 205, 290, 12), seed=seed, center=(0, -0.1))
RIBBON = {'c': '#d8324a'}

def pigtails(pn, col, seed=23):
    for sd in (-1, 1):
        bx, by = (sd * 1.2, 0.12)
        tu, tt, tv = HK.locks(HK.arc(bx, by, 0.32, 0, 360, 22), 4, 0.12, sweep=0.3 * sd, curl=0.6, seed=seed + (sd > 0))
        HK.paint_mass(pn, tu, col, tt, tv, seed=seed, center=(bx, by))
        rc = RIBBON['c']
        for a in (-0.5, 0.5):
            pn.shape([(sd * 0.92, by - 0.02), (sd * 0.92 + 0.18 * math.cos(a + (0 if sd > 0 else math.pi)), by - 0.22), (sd * 0.92 + 0.22 * math.cos(a + (0 if sd > 0 else math.pi)), by + 0.16)], rc, lw=0.03, n=6)
        pn.ell(sd * 0.92, by - 0.02, 0.07, 0.07, mix(rc, '#000000', 0.2), lw=0.025)
    outer, t1, v1 = HK.locks(HK.arc(0, -0.05, 1.03, 175, 365, 30), 7, 0.09, sweep=-0.2, curl=-0.2, seed=seed)
    pts = outer + [(1.0, -0.05), (0.92, -0.5), (0.3, -0.76), (0.04, -0.84), (-0.3, -0.78), (-0.92, -0.5), (-1.0, -0.05)]
    m = HK.paint_mass(pn, pts, col, t1, v1, hi_arc=HK.arc(0, 0, 0.9, 215, 260, 8), seed=seed)
    pn.line([(0.04, -0.98), (0.03, -0.74)], 0.025, mix(col, '#000000', 0.45), clip=m)
    return m
HK.curls = curls
HK.pigtails = pigtails
HC.SIDE_HAIR['curls'] = dict(n=8, amp=0.18, a0=322, a1=150, sb=(-0.55, 0.45), fr=(0.6, -0.6), ear=False, fringe=2)
HC.SIDE_HAIR['pigtails'] = dict(n=7, amp=0.08, a0=315, a1=170, sb=(-0.55, 0.12), fr=(0.55, -0.66), ear=True, fringe=0)
_face2 = cast.face

def face_b(pn, m, sp, fp):
    hf = sp.get('hairfn')
    if HC.TURN['back'] and hf in ('curls', 'pigtails'):
        _face2(pn, m, dict(sp, hairfn='shaggy' if hf == 'curls' else 'short_sides'), fp)
        if hf == 'pigtails':
            for sd in (-1, 1):
                pn.ell(sd * 1.15, 0.12, 0.28, 0.3, sp['hair'], lw=0.045)
                pn.ell(sd * 0.92, 0.1, 0.07, 0.07, RIBBON['c'], lw=0.025)
        return
    if HC.TURN['t'] > 0 and hf == 'pigtails' and (not HC.TURN['back']):
        d = HC.TURN['d']
        pn.ell(-d * 1.15, 0.1, 0.3, 0.3, sp['hair'], lw=0.045)
        pn.ell(-d * 0.92, 0.08, 0.07, 0.07, RIBBON['c'], lw=0.025)
    return _face2(pn, m, sp, fp)
cast.face = face_b

def decor(pn, mb, sp, x0, x1, y0, y1, cx, back=False, d=1, t=0.0):
    sh = (lambda x: x) if t <= 0 else lambda x: cx + (x - cx) * (1 - 0.45 * t) + d * 0.35 * t
    if sp.get('plaid') and (back or t > 0):
        c2 = sp['plaid']
        for xx in np.arange(x0 - 0.2, x1 + 0.2, 0.22):
            pn.line([(xx, y0 - 0.1), (xx + 0.02, y1 + 0.2)], 0.07, c2, clip=mb, opacity=0.5)
        for yy in np.arange(y0, y1 + 0.2, 0.22):
            pn.line(bow(x0 - 0.3, x1 + 0.3, yy, 0.04), 0.07, c2, clip=mb, opacity=0.5)
    if sp.get('dots'):
        r = np.random.RandomState(sp.get('seed', 1))
        for yy in np.arange(y0 + 0.1, y1 + 0.2, 0.24):
            for xx in np.arange(x0 - 0.3, x1 + 0.3, 0.26):
                o = 0.13 if int((yy - y0) / 0.24) % 2 else 0.0
                pn.eblob(xx + o, yy, 0.045, 0.045, sp['dots'], clip=mb, opacity=0.9)
    if sp.get('stripes'):
        for yy in np.arange(y0 + 0.25, y1 + 0.1, 0.26):
            pn.blob(bow(x0 - 0.3, x1 + 0.3, yy, 0.04) + bow(x1 + 0.3, x0 - 0.3, yy + 0.11, 0.04), sp['stripes'], clip=mb, n=0, opacity=0.95)
    if sp.get('hem'):
        pn.blob(bow(x0 - 0.3, x1 + 0.3, y1 - 0.32, 0.06) + bow(x1 + 0.3, x0 - 0.3, y1 + 0.3, 0.06), sp['hem'], clip=mb, n=0)
        pn.line(bow(x0 - 0.3, x1 + 0.3, y1 - 0.32, 0.06), 0.025, INK, clip=mb, opacity=0.7)
    if sp.get('collar') and (not back):
        for sd in (-1, 1):
            if t > 0.6 and sd == -d:
                continue
            pn.shape([(sh(cx), y0 + 0.24), (sh(cx + sd * 0.44), y0 + 0.24), (sh(cx + sd * 0.42), y0 + 0.46), (sh(cx + sd * 0.1), y0 + 0.5)], sp['collar'], lw=0.03, clip=mb, n=12)
    if sp.get('apron'):
        a = sp['apron']
        ax0, ax1 = (sh(cx - 0.42), sh(cx + 0.42))
        if back:
            pn.blob(bow(x0 - 0.3, x1 + 0.3, y0 + 1.0, 0.03) + bow(x1 + 0.3, x0 - 0.3, y0 + 1.1, 0.03), a, clip=mb, n=0)
            for sd in (-1, 1):
                pn.shape([(cx, y0 + 1.05), (cx + sd * 0.25, y0 + 0.92), (cx + sd * 0.25, y0 + 1.2)], a, lw=0.025, clip=mb, n=6)
        else:
            am = pn.shape([(ax0, y0 + 1.02), (ax1, y0 + 1.02), (ax1 + 0.12, y1 + 0.05), (ax0 - 0.12, y1 + 0.05)], pn.grad(a, mix(a, '#8a8a9a', 0.25), (0, y0 + 1.0), (0, y1)), lw=0.035, clip=mb, n=6)
            for xx in np.linspace(ax0 - 0.1, ax1 + 0.1, 8):
                pn.ell(xx, y1 + 0.03, 0.065, 0.05, a, lw=0.025, clip=mb)
            pn.blob(bow(x0 - 0.3, x1 + 0.3, y0 + 0.96, 0.03) + bow(x1 + 0.3, x0 - 0.3, y0 + 1.07, 0.03), mix(a, '#000000', 0.08), clip=mb, n=0)
            px = (ax0 + ax1) / 2 + 0.12
            pn.shape([(px - 0.17, y0 + 1.35), (px + 0.17, y0 + 1.35), (px + 0.15, y0 + 1.62), (px - 0.15, y0 + 1.62)], mix(a, '#d8324a', 0.15), lw=0.025, clip=am, n=6)
    if sp.get('flightsuit'):
        z = sh(cx + 0.02)
        if not back:
            pn.line([(z, y0 - 0.05), (z + 0.01, y1 - 0.1)], 0.05, INK, clip=mb, opacity=0.75)
            pn.line([(z, y0 - 0.05), (z + 0.01, y1 - 0.1)], 0.022, '#c8ccd0', clip=mb)
            for sd in (-1, 1):
                if t > 0.6 and sd == -d:
                    continue
                p = [(sh(cx + sd * 0.18), y0 + 0.42), (sh(cx + sd * 0.48), y0 + 0.62)]
                pn.line(p, 0.04, INK, clip=mb, opacity=0.7)
                pn.line(p, 0.016, '#b8bcc0', clip=mb)
            nx = sh(cx - 0.36)
            pn.shape([(nx - 0.2, y0 + 0.2), (nx + 0.2, y0 + 0.2), (nx + 0.2, y0 + 0.36), (nx - 0.2, y0 + 0.36)], '#6a4428', lw=0.022, clip=mb, n=0)
            pn.line([(nx - 0.14, y0 + 0.25), (nx - 0.03, y0 + 0.29), (nx + 0.03, y0 + 0.29), (nx + 0.14, y0 + 0.25)], 0.02, '#e8d8a8', clip=mb)
            if t < 0.7:
                px = sh(cx + 0.42)
                py = y0 + 0.3
                pn.ell(px, py, 0.15, 0.15, '#3a6ab8', lw=0.022, clip=mb)
                pn.line([(px - 0.1, py + 0.06), (px + 0.0, py - 0.03), (px - 0.02, py + 0.03), (px + 0.1, py - 0.07)], 0.025, '#f2d24a', clip=mb)
        else:
            pn.line([(cx, y0 + 0.4), (cx, y1)], 0.022, INK, clip=mb, opacity=0.4)
        if sp.get('harness'):
            hc = sp['harness']
            for sd in (-1, 1):
                p = [(sh(cx + sd * 0.5), y0 - 0.1), (sh(cx + sd * 0.32), y0 + 0.8), (sh(cx + sd * 0.42), y1 + 0.2)]
                if t > 0.6 and sd == -d:
                    continue
                pn.line(p, 0.15, INK, clip=mb)
                pn.line(p, 0.11, hc, clip=mb)
                pn.line([(q[0] + 0.03, q[1]) for q in p], 0.012, mix(hc, '#ffffff', 0.4), clip=mb, opacity=0.6)
            if not back:
                pn.line([(sh(cx - 0.5), y0 + 0.78), (sh(cx + 0.5), y0 + 0.78)], 0.13, INK, clip=mb)
                pn.line([(sh(cx - 0.5), y0 + 0.78), (sh(cx + 0.5), y0 + 0.78)], 0.09, hc, clip=mb)
                bx_ = sh(cx + 0.02)
                pn.shape([(bx_ - 0.13, y0 + 0.66), (bx_ + 0.13, y0 + 0.66), (bx_ + 0.13, y0 + 0.9), (bx_ - 0.13, y0 + 0.9)], pn.grad('#e8ecf0', '#7a8088', (bx_, y0 + 0.66), (bx_, y0 + 0.9)), lw=0.025, clip=mb, n=0)
                for sd in (-1, 1):
                    pn.ell(sh(cx + sd * 0.32), y0 + 0.78, 0.06, 0.05, pn.radial('#f0f2f4', '#7a8088', (sh(cx + sd * 0.32) - 0.02, y0 + 0.76), 0.06), lw=0.02, clip=mb)
    if sp.get('ribbons') and (not back) and (t < 0.7):
        rx = sh(cx - 0.45)
        ry = y0 + 0.42
        for i, rc in enumerate(sp['ribbons']):
            xx = rx - 0.2 + i % 3 * 0.14
            yy = ry + i // 3 * 0.09
            pn.shape([(xx, yy), (xx + 0.13, yy), (xx + 0.13, yy + 0.08), (xx, yy + 0.08)], rc, lw=0.012, clip=mb, n=0)
        pn.line([(rx - 0.25, ry - 0.08), (rx - 0.05, ry - 0.05), (rx + 0.05, ry - 0.05), (rx + 0.25, ry - 0.08)], 0.035, '#c8ccd4', clip=mb)
        for yy in np.arange(y0 + 0.75, y1 - 0.3, 0.32):
            pn.ell(sh(cx + 0.12), yy, 0.04, 0.04, pn.radial('#f0f2f4', '#7a8088', (sh(cx + 0.11), yy - 0.01), 0.05), lw=0.015, clip=mb)
_os, _sb, _bb, _ct = (cast.overalls_shirt, cast.side_body, cast.back_body, cast.coat)

def _overalls(pn, mb, sp, x0, x1, y0, y1):
    r = _os(pn, mb, sp, x0, x1, y0, y1)
    decor(pn, mb, sp, x0, x1, y0, y1, (x0 + x1) / 2 + 0.05)
    return r

def _coat(pn, mb, sp, x0, x1, y0, y1):
    r = _ct(pn, mb, sp, x0, x1, y0, y1)
    decor(pn, mb, sp, x0, x1, y0, y1, (x0 + x1) / 2 + 0.05)
    return r

def _side(pn, sp, x0, x1, y0, y1, d, t):
    mb = _sb(pn, sp, x0, x1, y0, y1, d, t)
    decor(pn, mb, sp, x0, x1, y0, y1, (x0 + x1) / 2, d=d, t=t)
    return mb

def _back(pn, sp, x0, x1, y0, y1):
    mb = _bb(pn, sp, x0, x1, y0, y1)
    decor(pn, mb, sp, x0, x1, y0, y1, (x0 + x1) / 2, back=True)
    return mb
cast.overalls_shirt = _overalls
cast.coat = _coat
cast.side_body = _side
cast.back_body = _back
