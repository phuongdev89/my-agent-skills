# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
"""Draws one character once and keeps body, head, hair and limbs on separate transparent layers."""
import json, os
import numpy as np
from PIL import Image
from .ink import wear_d, poses, vec, figure, turn, stance   # noqa: F401  (order matters: each one adds hats and clothes)
ROLES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "roles.json"), encoding="utf-8"))
VIEWS = {"34": 0.5, "side": 1.0}
N = figure.__dict__; _part, _head = N["part"], N["head"]
LIMB = {k: N[k] for k in ("noodle", "hand", "foot", "_foot2")}; S = {}


def to(cv, name):
    S["lay"][S["cur"]] = cv.im; S["cur"] = name
    if name not in S["lay"]: S["lay"][name] = Image.new("RGBA", cv.im.size, (0, 0, 0, 0))
    cv.im = S["lay"][name]


def part(pn, name):
    _part(pn, name)
    if not S: return
    if name == "body": S["body"] = True
    if name in ("tails", "body"): to(pn.cv, "body")
    elif name == "head": to(pn.cv, "hair_back")


def head(pn, *a, **k):
    if S and S["cur"] == "hair_back": to(pn.cv, "head")
    return _head(pn, *a, **k)


def limb(fn):
    def f(pn, *a, **k):
        if not S or S["cur"] in ("head", "hair_back"): return fn(pn, *a, **k)
        keep = S["cur"]; to(pn.cv, "limbs_front" if S["body"] else "limbs_back")
        try: return fn(pn, *a, **k)
        finally: to(pn.cv, keep)
    return f


N.update(part=part, head=head, **{k: limb(v) for k, v in LIMB.items()})


def draw(role, view, R=200, specs=None):
    """-> {layer: picture}, joints. role = id in roles.json (or in specs)"""
    vec.SS = 2; t = VIEWS[view]; W, H = int(R * 6), int(R * 8.8); ox, oy = W / 2, R * 3.2; cv = vec.Canvas(W, H)
    turn.ROLES.clear(); turn.ROLES.update(ROLES); turn.ROLES.update(specs or {})
    pz = poses.side_pose(role, "idle") if t == 1.0 else poses.front_pose(role, "idle")
    sp = dict(turn.ROLES[role]); sp["bodyw"] = sp.get("bodyw", 0.62) * (1 - 0.2 * t)
    pz["face"] = figure.EXPR["smirk"]; pz["front"] = stance.far_behind(pz)
    S.clear(); S.update(lay={}, cur="body", body=False); turn.TURN.update(t=t, d=1, back=False)
    try: figure.person(cv, ox, oy, R, sp, pz)
    finally: turn.TURN.update(t=0.0, d=1, back=False)
    S["lay"][S["cur"]] = cv.im; L = dict(S["lay"]); S.clear()
    k = pz.get("shear", 0.0); yf = oy + R * 5.0; out = {}
    for n, im in L.items():
        if k: im = im.transform(im.size, Image.AFFINE, (1, k, -k * yf * vec.SS, 0, 1, 0), resample=Image.BICUBIC)
        cv.im = im; out[n] = cv.out().convert("RGBA")
    q = lambda p: (ox + p[0] * R - k * (oy + p[1] * R - yf), oy + p[1] * R)
    return out, dict(shoulder=q(pz["arms"][1 if view == "side" else 0][0]), shoulder_near=q(pz["arms"][1][0]), head=q((0, 0)), radius=R * sp.get("headk", 1.0))
