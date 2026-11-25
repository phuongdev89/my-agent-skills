"""tim_anh.py (dung chung moi ngach) — tim + tai ANH THAT (public domain / CC) tren Wikimedia Commons theo file danh sach anh (04-ANH-...),
luu vao <du an>/anh/<MA>.jpg va ghi nguon anh (de dan vao mo ta video). Dung cho moi ngach can anh that: lich su, chan dung, dia danh,
cong trinh, con vat, vu tru (NASA), ban do co... Ma anh bat ky dang 1 chu + 3 so (P001, R012, A003...).

  python tools/tim_anh.py --project projects/<ten> --list "<04-ANH-TULIEU-<slug>.txt>"            tim + tai (may co mang toi Wikimedia)
  python tools/tim_anh.py --project projects/<ten> --list "<04...>" --html "<thu muc>/TAI-ANH.html"  tao trang tai anh cho trinh duyet
  python tools/tim_anh.py --project projects/<ten> --zip "<anh-tulieu.zip>"                          nap zip tai tu trang HTML
  python tools/tim_anh.py --project projects/<ten> --credits                                          in lai nguon anh

File 04 gom cac khoi (dong dau giong file anh AI de import_anh / draft_shots dung chung):
  ### P001 | V003 | <cum chu neo trong 02-HIENTHI>
  tim: Oyama Iwao portrait            (tu khoa tieng Anh/Nhat de tim tren Commons; nhieu dong tim: = thu lan luot)
  file: File:Oyama Iwao.jpg           (tuy chon: ten file Commons chinh xac -> lay thang)
  khung: ngang | doc                  (tuy chon, uu tien huong anh)
  chu-thich: 大山巌                    (chip chu thich goc phai tren)
May cloud thuong bi Wikimedia chan (loi 403/429) -> dung --html: mo trang trong trinh duyet cua may nguoi dung, bam "Tai ZIP", roi --zip.
Chi lay anh Public domain / CC0 / CC BY / CC BY-SA. Anh CC BY(-SA) phai ghi tac gia trong mo ta (file NGUON-ANH.txt da ghi san).
"""
import argparse, io, json, os, re, sys, time, urllib.parse, urllib.request, zipfile

API = 'https://commons.wikimedia.org/w/api.php'
UA = 'H2SaishinStudio/1.0 (educational documentary tool; contact via plugin author)'
OK_LIC = re.compile(r'(public domain|^pd|cc0|no restrictions|cc[- ]by(?![- ]?nc)(-sa)?)', re.I)
BAD_WORDS = re.compile(r'(stamp|coin|banknote|signature|sign of|grave|tomb|statue|logo|flag of|coat of arms|icon|\.svg$|\.pdf$|\.tif$)', re.I)

def parse_list(path):
    txt = open(path, encoding='utf-8-sig').read(); out = []
    for m in re.finditer(r'^#{2,3}\s*([A-Z]\d{3})\s*\|\s*(V\d+)\s*\|\s*(.*?)\s*$\n(.*?)(?=^#{2,3}\s*[A-Z]\d{3}|\Z)', txt, re.M | re.S):
        body = m.group(4); it = {'id': m.group(1), 'block': m.group(2), 'text': m.group(3).strip().strip('"“”'), 'q': [], 'file': '', 'khung': '', 'cap': ''}
        for line in body.splitlines():
            k, _, v = line.partition(':'); k = k.strip().lower(); v = v.strip()
            if not v: continue
            if k in ('tim', 'search', 'q'): it['q'].append(v)
            elif k in ('file', 'goi-y'): it['file'] = v if v.lower().startswith('file:') else 'File:' + v
            elif k == 'khung': it['khung'] = v
            elif k in ('chu-thich', 'caption'): it['cap'] = v
        out.append(it)
    return out

def api(params, tries=4):
    params = {**params, 'format': 'json', 'formatversion': '2'}
    url = API + '?' + urllib.parse.urlencode(params)
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=30) as r: return json.loads(r.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and k < tries - 1: time.sleep(3 * (k + 1)); continue
            raise
    return {}

def candidates(it, width=2400):
    base = {'prop': 'imageinfo', 'iiprop': 'url|size|mime|extmetadata', 'iiurlwidth': str(width)}
    pages = []
    if it['file']:
        pages += api({**base, 'action': 'query', 'titles': it['file']}).get('query', {}).get('pages', [])
    for q in it['q']:
        if len(pages) >= 12: break
        pages += api({**base, 'action': 'query', 'generator': 'search', 'gsrsearch': q + ' filetype:bitmap', 'gsrnamespace': '6', 'gsrlimit': '12'}).get('query', {}).get('pages', [])
        time.sleep(0.8)
    out, seen = [], set()
    for rank, p in enumerate(pages):
        ii = (p.get('imageinfo') or [{}])[0]; t = p.get('title', '')
        if not ii or t in seen: continue
        seen.add(t); md = ii.get('extmetadata', {}); g = lambda k: re.sub(r'<[^>]+>', '', (md.get(k) or {}).get('value', '')).strip()
        lic = g('LicenseShortName') or g('License')
        if not OK_LIC.search(lic or ''): continue
        if ii.get('mime') not in ('image/jpeg', 'image/png', 'image/webp'): continue
        if BAD_WORDS.search(t) and t != it['file']: continue
        w, h = ii.get('width', 0), ii.get('height', 0)
        s = 0.0 if t == it['file'] else 0
        s += 6 if t == it['file'] else 0
        s += 3 if re.search(r'public domain|^pd|cc0|no restrictions', lic, re.I) else 0
        s += 2 if max(w, h) >= 1400 else (1 if max(w, h) >= 900 else -3)
        if it['khung'] == 'ngang': s += 1.5 if w >= h else -1
        if it['khung'] == 'doc': s += 1.5 if h > w else -0.5
        yr = re.search(r'(1[6-9]\d\d)', g('DateTimeOriginal') + ' ' + t)
        s += 1 if yr and int(yr.group(1)) < 1950 else 0
        s -= rank * 0.05
        out.append({'title': t, 'url': ii.get('thumburl') or ii.get('url'), 'page': ii.get('descriptionurl', ''), 'w': w, 'h': h, 'license': lic,
                    'artist': g('Artist')[:120], 'credit': g('Credit')[:160], 'date': g('DateTimeOriginal')[:40], 'score': round(s, 2)})
    out.sort(key=lambda x: -x['score']); return out

def download(url, dst):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r: data = r.read()
    try:
        from PIL import Image
        im = Image.open(io.BytesIO(data)).convert('RGB'); im.save(dst, quality=92)
    except Exception:
        open(dst, 'wb').write(data)

def credits_txt(P):
    src = json.load(open(os.path.join(P, 'anh', 'nguon.json'), encoding='utf-8')) if os.path.exists(os.path.join(P, 'anh', 'nguon.json')) else {}
    lines = ['【画像出典】', 'Wikimedia Commons（パブリックドメイン／CC0／CCライセンス）']
    for k in sorted(src):
        s = src[k]; lic = s.get('license', ''); by = s.get('artist', '')
        name = s.get('title', '').replace('File:', '')
        lines.append(f'・{name}' + (f'（{by}, {lic}）' if by and not re.search('public domain|^pd|cc0', lic, re.I) else f'（{lic}）'))
    out = os.path.join(P, 'out', 'NGUON-ANH.txt'); os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write('\n'.join(lines) + '\n'); return out, len(src)

def write_caps(P, items):
    if not items: return
    f = os.path.join(P, 'input', 'chu-thich.json'); os.makedirs(os.path.dirname(f), exist_ok=True)
    cur = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
    for it in items:
        if it.get('cap'): cur[it['id']] = it['cap']
    json.dump(cur, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

HTML = r'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>TẢI ẢNH TƯ LIỆU</title>
<style>body{font:14px system-ui,sans-serif;background:#1b1915;color:#eee;margin:20px}h1{font-size:20px}.it{border:1px solid #444;margin:10px 0;padding:10px;border-radius:6px}
.c{display:inline-block;margin:4px;cursor:pointer;border:3px solid transparent;vertical-align:top;width:200px}.c img{width:200px;height:130px;object-fit:cover;display:block}.c.on{border-color:#e0a83a}
.c small{display:block;color:#bbb;font-size:11px;word-break:break-all}button{font-size:16px;padding:10px 18px;background:#b23a2a;color:#fff;border:0;border-radius:6px;cursor:pointer}#st{margin-left:12px}</style></head>
<body><h1>Ảnh tư liệu (Wikimedia Commons, public domain / CC) — bấm ảnh để đổi lựa chọn, rồi bấm “Tải ZIP”</h1>
<button id="dl">Tải ZIP</button><span id="st"></span><div id="list"></div>
<script>
const ITEMS = __ITEMS__;
const API='https://commons.wikimedia.org/w/api.php';
const OK=/(public domain|^pd|cc0|no restrictions|cc[- ]by(?![- ]?nc)(-sa)?)/i, BAD=/(stamp|coin|banknote|signature|sign of|grave|tomb|statue|logo|flag of|coat of arms|icon|\.svg$|\.pdf$|\.tif$)/i;
const st=document.getElementById('st'), L=document.getElementById('list'); const pick={};
const strip=s=>(s||'').replace(/<[^>]+>/g,'').trim();
async function q(p){const u=API+'?'+new URLSearchParams({...p,format:'json',formatversion:'2',origin:'*'});const r=await fetch(u);return r.json();}
async function cands(it){const b={action:'query',prop:'imageinfo',iiprop:'url|size|mime|extmetadata',iiurlwidth:'2400'};let pages=[];
 if(it.file) pages=pages.concat((await q({...b,titles:it.file})).query?.pages||[]);
 for(const s of it.q){pages=pages.concat((await q({...b,generator:'search',gsrsearch:s+' filetype:bitmap',gsrnamespace:'6',gsrlimit:'12'})).query?.pages||[]);}
 const out=[],seen=new Set();pages.forEach((p,rank)=>{const ii=(p.imageinfo||[])[0];if(!ii||seen.has(p.title))return;seen.add(p.title);const md=ii.extmetadata||{},g=k=>strip(md[k]?.value);
  const lic=g('LicenseShortName')||g('License');if(!OK.test(lic))return;if(!['image/jpeg','image/png','image/webp'].includes(ii.mime))return;if(BAD.test(p.title)&&p.title!==it.file)return;
  let s=(p.title===it.file?6:0)+(/public domain|^pd|cc0|no restrictions/i.test(lic)?3:0)+(Math.max(ii.width,ii.height)>=1400?2:Math.max(ii.width,ii.height)>=900?1:-3);
  if(it.khung==='ngang')s+=ii.width>=ii.height?1.5:-1; if(it.khung==='doc')s+=ii.height>ii.width?1.5:-0.5; const y=(g('DateTimeOriginal')+' '+p.title).match(/1[6-9]\d\d/); if(y&&+y[0]<1950)s+=1; s-=rank*0.05;
  out.push({title:p.title,url:ii.thumburl||ii.url,page:ii.descriptionurl,w:ii.width,h:ii.height,license:lic,artist:g('Artist').slice(0,120),date:g('DateTimeOriginal').slice(0,40),score:s});});
 return out.sort((a,b)=>b.score-a.score).slice(0,8);}
(async()=>{for(const it of ITEMS){const d=document.createElement('div');d.className='it';d.innerHTML=`<b>${it.id}</b> | ${it.block} | ${it.text} <i>(${it.q.join(' / ')})</i><br>`;L.append(d);
 st.textContent='Đang tìm '+it.id+'...'; let cs=[];try{cs=await cands(it);}catch(e){d.append(' LỖI TÌM: '+e);} if(!cs.length)d.append(' — KHÔNG CÓ ẢNH, sửa từ khoá trong file 04');
 cs.forEach((c,i)=>{const e=document.createElement('div');e.className='c'+(i===0?' on':'');e.innerHTML=`<img src="${c.url.replace(/\/\d+px-/,'/400px-')}"><small>${c.title.replace('File:','')}<br>${c.w}×${c.h} · ${c.license}</small>`;
  e.onclick=()=>{d.querySelectorAll('.c').forEach(x=>x.classList.remove('on'));e.classList.add('on');pick[it.id]=c;};d.append(e);}); if(cs[0])pick[it.id]=cs[0];}
 st.textContent='Xong. Chọn ảnh rồi bấm Tải ZIP.';})();
// zip (store) trong trinh duyet
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;};})();
function zip(files){const enc=new TextEncoder();const parts=[],cent=[];let off=0;for(const f of files){const name=enc.encode(f.name),d=f.data,crc=CRC(d);
 const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,name.length,true);
 parts.push(new Uint8Array(h.buffer),name,d);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,name.length,true);c.setUint32(42,off,true);
 cent.push(new Uint8Array(c.buffer),name);off+=30+name.length+d.length;}const cs=cent.reduce((s,x)=>s+x.length,0);const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cent,new Uint8Array(e.buffer)],{type:'application/zip'});}
document.getElementById('dl').onclick=async()=>{const files=[],src={};for(const [id,c] of Object.entries(pick)){st.textContent='Tải '+id+'...';try{const r=await fetch(c.url);const b=new Uint8Array(await r.arrayBuffer());const ext=(c.url.split('?')[0].match(/\.(png|webp|jpe?g)$/i)||[,'jpg'])[1].toLowerCase();files.push({name:id+'.'+ext.replace('jpeg','jpg'),data:b});src[id]=c;}catch(e){st.textContent='Lỗi '+id+': '+e;}}
 files.push({name:'nguon.json',data:new TextEncoder().encode(JSON.stringify(src,null,1))});const a=document.createElement('a');a.href=URL.createObjectURL(zip(files));a.download='anh-tulieu.zip';a.click();st.textContent='Đã tải anh-tulieu.zip ('+(files.length-1)+' ảnh). Lưu vào thư mục dự án.';};
</script></body></html>'''

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--project', required=True); ap.add_argument('--list'); ap.add_argument('--html'); ap.add_argument('--zip')
    ap.add_argument('--force', action='store_true', help='tai lai ca anh da co'); ap.add_argument('--only', default='', help='chi cac ma, vd P003,P010')
    ap.add_argument('--credits', action='store_true'); ap.add_argument('--width', type=int, default=2400)
    a = ap.parse_args(); P = a.project; os.makedirs(os.path.join(P, 'anh'), exist_ok=True)
    nfile = os.path.join(P, 'anh', 'nguon.json'); src = json.load(open(nfile, encoding='utf-8')) if os.path.exists(nfile) else {}
    if a.zip:
        with zipfile.ZipFile(a.zip) as z:
            for n in z.namelist():
                b = os.path.basename(n)
                if b == 'nguon.json': src.update(json.loads(z.read(n).decode('utf-8'))); continue
                m = re.match(r'([A-Z]\d{3})\.(jpe?g|png|webp)$', b, re.I)
                if m: open(os.path.join(P, 'anh', m.group(1).upper() + '.' + m.group(2).lower().replace('jpeg', 'jpg')), 'wb').write(z.read(n))
        json.dump(src, open(nfile, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        out, n = credits_txt(P); print(f'Da nap zip. Nguon anh: {out} ({n} anh)'); return
    if a.credits: out, n = credits_txt(P); print(open(out, encoding='utf-8').read()); return
    if not a.list: sys.exit('Thieu --list <04-ANH-TULIEU>.')
    items = parse_list(a.list); write_caps(P, items)
    if not items: sys.exit('Khong doc duoc khoi nao. Dong dau moi anh: ### P001 | V003 | <cum chu neo>')
    only = {x.strip().upper() for x in a.only.split(',') if x.strip()}
    have = {os.path.splitext(f)[0].upper() for f in os.listdir(os.path.join(P, 'anh'))}
    todo = [it for it in items if (not only or it['id'] in only) and (a.force or it['id'] not in have)]
    if a.html:
        os.makedirs(os.path.dirname(os.path.abspath(a.html)), exist_ok=True)
        open(a.html, 'w', encoding='utf-8').write(HTML.replace('__ITEMS__', json.dumps(todo or items, ensure_ascii=False)))
        print(f'Trang tai anh: {a.html} ({len(todo or items)} anh). Mo bang trinh duyet, bam "Tai ZIP", roi: python tools/tim_anh.py --project {P} --zip <anh-tulieu.zip>'); return
    got, miss, blocked = 0, [], False
    for it in todo:
        try:
            cs = candidates(it, a.width)
        except Exception as e:
            print(f'{it["id"]}: loi mang ({e}).'); blocked = True; break
        if not cs: miss.append(it['id']); print(f'{it["id"]}: khong tim thay anh hop le ({" / ".join(it["q"])})'); continue
        c = cs[0]; dst = os.path.join(P, 'anh', it['id'] + '.jpg')
        try: download(c['url'], dst)
        except Exception as e: print(f'{it["id"]}: loi tai ({e})'); blocked = True; break
        src[it['id']] = c; got += 1; print(f'{it["id"]}: {c["title"]} ({c["w"]}x{c["h"]}, {c["license"]})')
        json.dump(src, open(nfile, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); time.sleep(0.6)
    out, n = credits_txt(P)
    print(f'Tai {got}/{len(todo)} anh. Thieu: {", ".join(miss) or "khong"}. Nguon anh: {out}')
    if blocked: print('May nay bi Wikimedia chan -> chay lai voi --html <file>.html de tai bang trinh duyet cua may nguoi dung.'); sys.exit(2)

if __name__ == '__main__': main()
