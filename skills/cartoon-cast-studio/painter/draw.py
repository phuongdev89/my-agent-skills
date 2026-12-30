# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
"""Draw your own characters for one film.
  python painter/draw.py <film folder> my_people.json     adds every character in the json to <film>/cast
  python painter/draw.py --options                        lists the ids you can copy from and every setting
my_people.json:  {"my_hero": {"like": "clerk", "shirt": "#d8324a", "hat": "cap", "hat_col": "#2a6ad8"}}
"like" copies a character of the pack; everything else overrides it."""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import ConvexHull
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
U = 2.222                      # layer pixels per rig unit
FACES = ["smile", "panic", "dead", "shock", "mad", "talk"]
LINE = np.array([46, 30, 24], np.float32)
MARK = b"Cartoon Cast Studio free edition CCS-FREE-1. Free for your own videos. Not for resale."


def exif():
    e = Image.Exif(); e[0x8298] = MARK.decode(); e[0x010E] = "CCS-FREE-1"; return e.tobytes()


def save(im, path, cx, hy):
    """crop, shrink to 2 px per unit, write webp; returns the box in the 760 frame (hips at 380,640)"""
    A = im[..., 3]; ys, xs = np.where(A > 2)
    y0, y1, x0, x1 = max(0, ys.min() - 6), min(im.shape[0], ys.max() + 7), max(0, xs.min() - 6), min(im.shape[1], xs.max() + 7)
    p = Image.fromarray(im[y0:y1, x0:x1].clip(0, 255).astype(np.uint8), "RGBA")
    p = p.convert("RGBa").resize((max(1, round((x1 - x0) * 2 / U)), max(1, round((y1 - y0) * 2 / U))), Image.LANCZOS).convert("RGBA")
    p.save(path, "WEBP", quality=88, method=6, exif=exif())
    return [round((x0 - cx) / U + 380, 2), round((y0 - hy) / U + 640, 2), round((x1 - x0) / U, 2), round((y1 - y0) / U, 2)]


def pictures(cid, v, L, J, O, F=os.path.join(HERE, "faces")):
    """layers -> webp files + the numbers the rig needs"""
    arr = lambda n: np.asarray(L[n].convert("RGBA")).astype(np.float32)
    body, head = arr("body"), arr("head"); out = os.path.join(O, cid); os.makedirs(out, exist_ok=True)
    al = body[..., 3] > 128; sy = int(J["shoulder_near"][1]); hy = (np.where(al[sy:].sum(1) > 90)[0] + sy).max() + 1
    W = [np.where(al[y])[0] for y in range(sy + 30, hy - 30)]; W = [w for w in W if len(w)]
    x0, x1 = np.median([w.min() for w in W]), np.median([w.max() for w in W]); cx = (x0 + x1) / 2
    q = lambda x, y: [round((x - cx) / U), round((y - hy) / U)]
    box = {"t": save(body, f"{out}/{v}_t.webp", cx, hy)}
    # skin = the big bright patch around the head centre
    hx, hY = J["head"]; H, Wd = head.shape[:2]; yy, xx = np.mgrid[:H, :Wd]; R = J["radius"]
    mn, mx = head[..., :3].min(2), head[..., :3].max(2)
    br = (mn > 175) & (mx - mn < 45) & (head[..., 3] > 200) & ((xx - hx) ** 2 + (yy - hY) ** 2 < (R * 1.12) ** 2)
    lb, n = nd.label(br, np.ones((3, 3))); k = 1 + np.argmax(np.bincount(lb.ravel())[1:]); py, px = np.where(lb == k)
    pts = np.stack([px, py], 1); hu = pts[ConvexHull(pts).vertices]; f = Image.new("L", (Wd, H), 0); ImageDraw.Draw(f).polygon([tuple(map(int, a)) for a in hu], fill=1, outline=1); fill = np.asarray(f) > 0
    x, y, w, h = hu[:, 0].min(), hu[:, 1].min(), hu[:, 0].max() - hu[:, 0].min() + 1, hu[:, 1].max() - hu[:, 1].min() + 1
    dk = ((mn < 185) | (mx - mn > 45)) & fill; skin = fill & ~nd.binary_dilation(dk, np.ones((5, 5)))
    sk = nd.uniform_filter(skin.astype(np.float32), 3)
    full = head
    if "hair_back" in L: full = np.asarray(Image.alpha_composite(L["hair_back"], L["head"])).astype(np.float32)
    box["h"] = save(full, f"{out}/{v}_h.webp", cx, hy)
    for e in FACES:
        im = Image.open(f"{F}/{e}.png").convert("RGBA"); fw = w * {"34": .92, "side": .86}[v]; fh = int(fw * im.height / im.width)
        fi = np.asarray(im.convert("RGBa").resize((int(fw * {"34": .88, "side": .78}[v]), fh), Image.LANCZOS).convert("RGBA")).astype(np.float32)
        ox, oy = int(x + w / 2 - fi.shape[1] / 2), int(y + h * .46 - 207 / 574 * fh); lay = np.zeros_like(head)
        X0, Y0, X1, Y1 = max(0, ox), max(0, oy), min(Wd, ox + fi.shape[1]), min(H, oy + fh); s = fi[Y0 - oy:Y1 - oy, X0 - ox:X1 - ox]
        lay[Y0:Y1, X0:X1, :3] = np.where(s[..., :3].mean(2, keepdims=True) < 90, LINE, s[..., :3]); lay[Y0:Y1, X0:X1, 3] = s[..., 3] * sk[Y0:Y1, X0:X1]
        box[e] = save(lay, f"{out}/{v}_{e}.webp", cx, hy)
    m = dict(sh=q(*J["shoulder"]), w=[round((x0 - cx) / U), round((x1 - cx) / U)], chin=round((y + h - hy) / U), top=round((np.where(head[..., 3] > 60)[0].min() - hy) / U), box=box)
    return m


def make(cid, spec, O):
    from painter import layers
    specs = {cid: spec}; m = {}
    for v in ("34", "side"):
        L, J = layers.draw(cid, v, 200, specs); m[v] = pictures(cid, v, L, J, O)
    return m


def job(a): return a[0], make(*a)


def main():
    from painter import layers
    if len(sys.argv) < 3:
        keys = {}
        for s in layers.ROLES.values():
            for k, v in s.items(): keys.setdefault(k, []).append(v)
        print("CHARACTERS:", ", ".join(layers.ROLES)); print("\nSETTINGS:")
        for k, v in sorted(keys.items()):
            u = sorted({json.dumps(x) for x in v if not isinstance(x, (list, dict))}); print("  %-14s %s" % (k, ", ".join(u[:40] if k in ("hat", "hairfn", "coat_kind") else u[:5])))
        return
    film, src = sys.argv[1:3]; O = os.path.join(film, "cast"); os.makedirs(O, exist_ok=True); idx = os.path.join(O, "own.json")
    own = json.load(open(idx, encoding="utf-8")) if os.path.exists(idx) else {}; todo = []
    for cid, s in json.load(open(src, encoding="utf-8")).items():
        if not cid.replace("_", "").isalnum() or cid in layers.ROLES: sys.exit("choose another id: " + cid)
        s = dict(s); like = s.pop("like", "clerk")
        if like not in layers.ROLES: sys.exit("unknown character in \"like\": " + like)
        todo.append((cid, {**layers.ROLES[like], **s}, O))
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(min(3, len(todo))) as P:
        for cid, m in P.map(job, todo): own[cid] = {"own": 1, **m}; print("drawn:", cid)
    json.dump(own, open(idx, "w", encoding="utf-8")); open(os.path.join(O, "own.js"), "w", encoding="utf-8").write("Object.assign(CASTDATA," + json.dumps(own) + ");\n")


if __name__ == "__main__": main()
