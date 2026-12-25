#!/usr/bin/env python3
"""Build us-states-simplified.geojson from Natural Earth Admin-1 (public domain).

Filters adm0_a3 == USA (50 states + DC), keeps a minimal property set,
simplifies rings with Douglas-Peucker and rounds coordinates to 4 decimals.
Stdlib only; runs on Windows/macOS/Linux.

Usage:
  python build_us_states.py                 # download source, rebuild, rewrite manifest
  python build_us_states.py --source PATH   # use an already-downloaded source GeoJSON
  python build_us_states.py --check         # verify output checksum against manifest.json
"""
import argparse
import hashlib
import json
import math
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOURCE_URL = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/"
    "geojson/ne_10m_admin_1_states_provinces.geojson"
)
SOURCE_HOMEPAGE = (
    "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/"
    "10m-admin-1-states-provinces/"
)
OUT_NAME = "us-states-simplified.geojson"
TOLERANCE_DEG = 0.01
KEEP_PROPS = ("name", "postal", "iso_3166_2", "type_en", "region", "latitude", "longitude")
# Small eastern states/DC: never drop their polygon parts as "specks".
SMALL_POSTAL = {"DC", "RI", "DE", "CT", "NJ", "MA", "VT", "NH", "MD", "HI"}


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _perp_dist(pt, a, b):
    if a == b:
        return math.hypot(pt[0] - a[0], pt[1] - a[1])
    num = abs((b[1] - a[1]) * pt[0] - (b[0] - a[0]) * pt[1] + b[0] * a[1] - b[1] * a[0])
    return num / math.hypot(b[1] - a[1], b[0] - a[0])


def simplify_ring(ring, tol=TOLERANCE_DEG):
    if len(ring) <= 4:
        return ring
    keep = [False] * len(ring)
    keep[0] = keep[-1] = True
    stack = [(0, len(ring) - 1)]
    while stack:
        lo, hi = stack.pop()
        if hi <= lo + 1:
            continue
        dmax, idx = -1.0, -1
        for i in range(lo + 1, hi):
            d = _perp_dist(ring[i], ring[lo], ring[hi])
            if d > dmax:
                dmax, idx = d, i
        if dmax > tol:
            keep[idx] = True
            stack.append((lo, idx))
            stack.append((idx, hi))
    out = [ring[i] for i in range(len(ring)) if keep[i]]
    if len(out) < 4:  # degenerate after simplify: keep original
        return ring
    if out[0] != out[-1]:
        out.append(out[0])
    return out


def _bbox_diag(ring):
    xs = [p[0] for p in ring]
    ys = [p[1] for p in ring]
    return math.hypot(max(xs) - min(xs), max(ys) - min(ys))


def simplify_geometry(geom, postal):
    def clean_ring(ring):
        ring = simplify_ring([(float(x), float(y)) for x, y in ring])
        rounded = []
        for x, y in ring:
            pt = [round(x, 4), round(y, 4)]
            if not rounded or rounded[-1] != pt:
                rounded.append(pt)
        if rounded and rounded[0] != rounded[-1]:
            rounded.append(rounded[0])
        return rounded if len(rounded) >= 4 else None

    def clean_polygon(poly):
        rings = [r for r in (clean_ring(r) for r in poly) if r]
        return rings or None

    if geom["type"] == "Polygon":
        poly = clean_polygon(geom["coordinates"])
        return {"type": "Polygon", "coordinates": poly} if poly else None
    if geom["type"] == "MultiPolygon":
        parts = [p for p in (clean_polygon(p) for p in geom["coordinates"]) if p]
        if not parts:
            return None
        if postal not in SMALL_POSTAL and len(parts) > 1:
            biggest = max(parts, key=lambda p: _bbox_diag(p[0]))
            parts = [p for p in parts if p is biggest or _bbox_diag(p[0]) >= 0.06]
        if len(parts) == 1:
            return {"type": "Polygon", "coordinates": parts[0]}
        return {"type": "MultiPolygon", "coordinates": parts}
    return None


def build(source_bytes: bytes) -> tuple[bytes, dict]:
    src = json.loads(source_bytes.decode("utf-8"))
    features = []
    for feat in src["features"]:
        props = feat.get("properties") or {}
        if props.get("adm0_a3") != "USA":
            continue
        geom = simplify_geometry(feat["geometry"], props.get("postal", ""))
        if geom is None:
            continue
        features.append(
            {
                "type": "Feature",
                "properties": {k: props.get(k) for k in KEEP_PROPS},
                "geometry": geom,
            }
        )
    features.sort(key=lambda f: f["properties"]["postal"] or "")
    collection = {"type": "FeatureCollection", "features": features}
    payload = json.dumps(collection, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    manifest = {
        "dataset": "Natural Earth 1:10m Admin-1 States/Provinces, filtered to USA (50 states + DC), simplified",
        "source_url": SOURCE_URL,
        "source_homepage": SOURCE_HOMEPAGE,
        "source_sha256": sha256_bytes(source_bytes),
        "license": "Public domain (Natural Earth terms of use); no permission or credit required, optional credit: 'Made with Natural Earth.'",
        "license_url": "https://www.naturalearthdata.com/about/terms-of-use/",
        "output": OUT_NAME,
        "output_sha256": sha256_bytes(payload),
        "output_bytes": len(payload),
        "feature_count": len(features),
        "postal_codes": [f["properties"]["postal"] for f in features],
        "simplify": f"Douglas-Peucker tolerance {TOLERANCE_DEG} degrees, coordinates rounded to 4 decimals, tiny offshore parts dropped (except small eastern states/DC/HI)",
        "properties_kept": list(KEEP_PROPS),
        "caveat": "Modern (present-day) state boundaries, not historical boundaries. Suitable for 1920x1080 editorial maps, not surveying/legal use.",
    }
    return payload, manifest


def check() -> int:
    manifest_path = HERE / "manifest.json"
    out_path = HERE / OUT_NAME
    if not manifest_path.exists() or not out_path.exists():
        print("MISSING manifest.json or " + OUT_NAME)
        return 1
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    digest = sha256_bytes(out_path.read_bytes())
    ok = digest == manifest.get("output_sha256")
    print(("OK " if ok else "MISMATCH ") + f"{OUT_NAME} sha256={digest}")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--source", help="path to downloaded ne_10m_admin_1 geojson")
    ap.add_argument("--check", action="store_true", help="verify checksum only, write nothing")
    args = ap.parse_args(argv)
    if args.check:
        return check()
    if args.source:
        source_bytes = Path(args.source).read_bytes()
    else:
        print(f"Downloading {SOURCE_URL} ...")
        with urllib.request.urlopen(SOURCE_URL, timeout=180) as resp:  # noqa: S310 - fixed public URL
            source_bytes = resp.read()
    payload, manifest = build(source_bytes)
    (HERE / OUT_NAME).write_bytes(payload)
    (HERE / "manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(
        f"Wrote {OUT_NAME}: {manifest['feature_count']} features, "
        f"{manifest['output_bytes']} bytes, sha256={manifest['output_sha256']}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
