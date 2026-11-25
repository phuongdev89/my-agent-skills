#!/usr/bin/env python3
"""da_dang.py — kiem tra + tu sua do DA DANG cua video (chong lap canh, lap khung, lap chu).

  python tools/da_dang.py --project projects/<slug>            # chi bao cao
  python tools/da_dang.py --project projects/<slug> --fix      # tu sua roi bao cao lai

Luat kiem (theo kenh doi thu: ~20-28 canh/phut, bối cảnh đổi liên tục, khung hình luôn khác nhau):
  1. So boi canh khac nhau >= 1 boi canh / 1 phut video (toi thieu 8). Khong qua 6 canh lien cung 1 boi canh.
  2. Khong 2 canh lien nhau trung khung (cung mau + boi canh + so nguoi + cung may quay).
  3. Moi dong chu tren hinh (vang/nhan/lon/sticker/viettay/so_lon/tieude...) chi xuat hien 1 lan ca video.
  4. Kieu chu khong qua 3 canh lien cung 1 kieu.
  5. >= 20% canh 'canh' co chuyen dong (walk/run/jump/bay/poseAt/faceAt) hoac may quay lia ro.
--fix lam:
  a. Xoay khung may quay theo vong: RONG -> TRUNG (nguoi noi) -> CAN MAT (mat) -> QUA VAI (vaitruoc) -> CAN 2 NGUOI, khong lap khung lien nhau.
  b. Xoa dong chu trung lap (giu lan dau).
  c. Doi kieu chu khi 1 kieu lap > 3 canh lien (vang -> sticker -> viettay ...).
  d. Them lia ngang trai/phai xen ke cho canh rong dung yen.
"""
import argparse, json, copy, collections

CHU = {'vang', 'nhan', 'lon', 'sticker', 'viettay', 'so_lon', 'tieude', 'nho', 'chimui', 'gachxoa', 'goChu', 'bong'}
KIEU_XOAY = ['vang', 'sticker', 'viettay', 'vang', 'sticker']
MAU_STK = ['vang', 'do', 'xanh', 'hong', 'trang', 'cam']

def norm(t): return ' '.join(str(t).upper().replace('…', '...').split())

def khung(s):
    a = s.get('args', {}); cam = a.get('cam') or {}
    return (s.get('tpl'), a.get('set'), len(a.get('actors', []) or []), tuple(round(v, 1) for v in (cam.get('to') or [0.5, 0.5, 1.05])), a.get('who'))

def co_dong(s):
    a = s.get('args', {})
    if a.get('cam') and abs(((a['cam'].get('to') or [0, 0, 1])[0]) - ((a['cam'].get('from') or [0, 0, 1])[0])) > 0.04: return True
    for ac in a.get('actors', []) or []:
        if any(k in ac for k in ('walk', 'run', 'jump', 'poseAt', 'faceAt', 'ghostAt', 'lookAt')): return True
    return any('bay' in v for v in a.get('vat', []) or [])

def nguoi_chinh(a):
    acts = a.get('actors') or []
    tk = [x for x in acts if x.get('talk')]
    return (tk or acts or [None])[0]

def bao_cao(D):
    sh = D['shots']; dur = D.get('duration') or (sh[-1]['end'] if sh else 0)
    sets = [s.get('args', {}).get('set') for s in sh if s.get('tpl') in ('canh', 'mat')]
    ds = collections.Counter(x for x in sets if x)
    run, best, cur = 1, (1, None), None
    for i in range(1, len(sh)):
        a, b = sh[i - 1].get('args', {}).get('set'), sh[i].get('args', {}).get('set')
        run = run + 1 if a and a == b else 1
        if run > best[0]: best = (run, sh[i]['id'])
    lapkhung = [sh[i]['id'] for i in range(1, len(sh)) if sh[i].get('tpl') == 'canh' and khung(sh[i]) == khung(sh[i - 1])]
    seen, trung = {}, []
    for s in sh:
        for t in s.get('args', {}).get('texts', []) or []:
            if t.get('kind') in CHU and t.get('t'):
                k = norm(t['t'])
                if k in seen: trung.append((s['id'], t['t'], seen[k]))
                else: seen[k] = s['id']
    canh = [s for s in sh if s.get('tpl') == 'canh']
    dong = sum(1 for s in canh if co_dong(s)) / max(1, len(canh))
    tpl = collections.Counter(s.get('tpl') for s in sh)
    can = max(round(dur / 60), 8) if dur >= 300 else max(1, round(dur / 30))
    print(f'— {len(sh)} canh, {dur/60:.1f} phut, {len(sh)/max(1,dur/60):.0f} canh/phut')
    print(f'— Boi canh khac nhau: {len(ds)} (can >= {can})', '' if len(ds) >= can else '  << THIEU: them boi canh trong 03-HINH / bible (xem thu vien boi canh)')
    print(f'— Chuoi dai nhat cung boi canh: {best[0]} canh (toi {best[1]})', '' if best[0] <= 6 else '  << QUA DAI: chen canh can vat / zalo / giaynote / hoi tuong / ngoai troi')
    print(f'— Canh trung khung voi canh truoc: {len(lapkhung)}', ' '.join(lapkhung[:20]))
    print(f'— Chu bi lap: {len(trung)}', '; '.join(f'{i} "{t}" (da co o {j})' for i, t, j in trung[:15]))
    print(f'— Canh co chuyen dong: {dong*100:.0f}%', '' if dong >= 0.2 else '  << IT: them walk/run/poseAt/faceAt, vat bay, lia may')
    print('— Mau canh:', ', '.join(f'{k} {v}' for k, v in tpl.most_common()))
    print('— Top boi canh:', ', '.join(f'{k} {v}' for k, v in ds.most_common(12)))
    return len(trung), len(lapkhung)

def sua(D):
    sh = D['shots']; vong = ['rong', 'trung', 'can', 'quavai', 'hai']; idx = 0; trai = True
    prev_set = None
    for s in sh:
        a = s.setdefault('args', {})
        if s.get('tpl') != 'canh' or a.get('cam') or a.get('khoa'): prev_set = a.get('set'); continue
        acts = a.get('actors') or []
        if a.get('set') != prev_set: idx = 0  # boi canh moi: mo bang canh rong
        prev_set = a.get('set')
        nam = any(x.get('pose') == 'lie' or (isinstance(x.get('y'), (int, float)) and x['y'] < 0.7) for x in acts)
        loai = vong[idx % len(vong)]; idx += 1
        if not acts or nam: loai = 'rong'
        p = nguoi_chinh(a); px = p['x'] if p and isinstance(p.get('x'), (int, float)) else 0.5
        if loai == 'rong':
            a['cam'] = {'from': [0.46 if trai else 0.54, 0.5, 1.0], 'to': [0.54 if trai else 0.46, 0.5, 1.06]}; trai = not trai
        elif loai == 'trung':
            a['cam'] = {'from': [px, 0.55, 1.28], 'to': [px, 0.53, 1.36]}
        elif loai == 'can' and p and not any(t.get('kind') in ('led', 'nghi') for t in a.get('texts', []) or []):
            s['tpl'] = 'mat'; keep = {k: p[k] for k in ('face', 'faceAt', 'blush', 'tears', 'sweat', 'outfit', 'hold', 'talk', 'look') if k in p}
            na = {'who': p['who'], 'set': a.get('set'), 'setArgs': a.get('setArgs', {}), 'texts': a.get('texts', []), 'fx': [f for f in a.get('fx', []) if f.get('kind') in ('tim', 'vong', 'sao', 'mua', 'bui')], 'x': 0.5 if len(acts) < 2 else (0.42 if px < 0.5 else 0.58)}
            na.update(keep)
            yy = 0.22
            for t in na['texts']:
                if t.get('kind') in CHU and 0.12 < (t.get('y') or 0.2) < 0.85: t['x'], t['y'] = (0.22 if na['x'] >= 0.5 else 0.78), yy; yy += 0.1
            s['args'] = na
        elif loai == 'quavai' and len(acts) >= 2 and p:
            other = [x for x in acts if x is not p][0]; ben = -1 if other.get('x', 0.5) < px else 1
            a.setdefault('vat', []).append({'kind': 'vaitruoc', 'x': 0.13 if ben < 0 else 0.87, 'y': 1.12, 's': 1.2, 'front': True, 'mau': {'ban': '#2f5fe0', 'crush': '#f2b230'}.get(other.get('who'), '#555'), 'toc': other.get('who') in ('crush', 'bangai', 'me')})
            other['alpha'] = 0
            a['cam'] = {'from': [px, 0.52, 1.3], 'to': [px, 0.5, 1.38]}
        else:
            if len(acts) >= 2:
                xs = [x['x'] for x in acts if isinstance(x.get('x'), (int, float))][:2]; cx = sum(xs) / len(xs)
                a['cam'] = {'from': [cx, 0.55, 1.45], 'to': [cx, 0.53, 1.55]}
            else: a['cam'] = {'from': [px, 0.5, 1.15], 'to': [px, 0.5, 1.22]}
    # nen: trong chuoi dai cung boi canh, doi goc may cua nen moi 3 canh (zoom vao goc khac cua cung dia diem)
    GOC = [{}, {'zoom': 1.35, 'zx': 0.28, 'zy': 0.45}, {'zoom': 1.35, 'zx': 0.72, 'zy': 0.45}, {'zoom': 1.6, 'zx': 0.5, 'zy': 0.35}, {'zoom': 1.25, 'zx': 0.5, 'zy': 0.6}]
    run_set, n = None, 0
    for s in sh:
        a = s.get('args', {}); st = a.get('set')
        if not st or s.get('tpl') not in ('canh', 'mat'): continue
        n = n + 1 if st == run_set else 0; run_set = st
        sa = a.setdefault('setArgs', {})
        if n >= 3 and 'zoom' not in sa and not a.get('khoa'): sa.update(GOC[(n // 3) % len(GOC)])
    # chu: bo trung + doi kieu
    seen, run_k, run_n, n_doi = set(), None, 0, 0
    for s in sh:
        ts = s.get('args', {}).get('texts')
        if not ts: continue
        keep = []
        for t in ts:
            if t.get('kind') in CHU and t.get('t'):
                k = norm(t['t'])
                if k in seen: continue
                seen.add(k)
                if t['kind'] == run_k: run_n += 1
                else: run_k, run_n = t['kind'], 1
                if t['kind'] == 'vang' and run_n > 3 and not t.get('color'):
                    nk = KIEU_XOAY[n_doi % len(KIEU_XOAY) + 1 if n_doi % len(KIEU_XOAY) + 1 < len(KIEU_XOAY) else 1]; n_doi += 1
                    t['kind'] = nk
                    if nk == 'sticker': t['mau'] = MAU_STK[n_doi % len(MAU_STK)]; t['size'] = min(t.get('size', 46), 46)
                    run_k, run_n = nk, 1
            keep.append(t)
        s['args']['texts'] = keep

ap = argparse.ArgumentParser(); ap.add_argument('--project', required=True); ap.add_argument('--fix', action='store_true'); A = ap.parse_args()
P = A.project.rstrip('/') + '/story/shots.json'; D = json.load(open(P, encoding='utf-8'))
if A.fix:
    json.dump(D, open(P.replace('shots.json', 'shots.truoc-da-dang.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    sua(D); json.dump(D, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('Da sua (ban cu: story/shots.truoc-da-dang.json)')
bao_cao(D)
