# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
"""Places and mixes the sound of a film.
  node tools/studio.mjs cues <film>                 writes cues.json from the CUE / STEPS / BED calls in film.js
  python tools/sound.py missing <film>              which sound files this film still needs
  python tools/sound.py mix <film> [out.wav]        voice + sound effects + music -> mix.wav
Optional files in the film folder: voice.wav (or .mp3 .m4a), music.mp3 (or .wav .m4a), sfx/<name>.wav or sfx/<name>/"""
import json, os, random, shutil, subprocess, sys, wave
import numpy as np
SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000; EXT = (".wav", ".mp3", ".m4a", ".ogg", ".flac")
FF = os.environ.get("FFMPEG") or shutil.which("ffmpeg"); CACHE = {}


def dec(p):
    if p not in CACHE:
        r = subprocess.run([FF, "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True)
        x = np.frombuffer(r.stdout, "<f4").reshape(-1, 2)
        if not len(x): sys.exit("cannot read " + p)
        CACHE[p] = x
    return CACHE[p]


def files(film, name):
    for root in (os.path.join(film, "sfx"), os.environ.get("CCS_SFX"), os.path.join(SK, "sfx")):
        if not root: continue
        d = os.path.join(root, name)
        if os.path.isdir(d):
            f = sorted(os.path.join(d, x) for x in os.listdir(d) if x.lower().endswith(EXT) and x[0] != ".")
            if f: return f
        for e in EXT:
            if os.path.isfile(d + e): return [d + e]
    return []


def one(film, stem):
    return next((os.path.join(film, stem + e) for e in EXT if os.path.isfile(os.path.join(film, stem + e))), None)


def rms(x): return 20 * np.log10(np.sqrt((x.astype(np.float64) ** 2).mean()) + 1e-9)


def fade(x, a, b):
    x = x.copy(); n, m = min(len(x) // 2, int(a * SR)), min(len(x) // 2, int(b * SR))
    if n: x[:n] *= np.linspace(0, 1, n, dtype=np.float32)[:, None]
    if m: x[-m:] *= np.linspace(1, 0, m, dtype=np.float32)[:, None]
    return x


def start(x):
    """skip the silence before the hit, so the sound lands on the frame"""
    if len(x) < 2400: return 0
    y = np.abs(x[:6 * SR]).max(1); e = np.convolve(y, np.ones(480) / 480, "same"); return max(0, int(np.argmax(e > .3 * e.max())) - 600)


def top(x):
    """the end of the loudest part: the moment a riser or a tension sound leads to"""
    y = np.abs(x).max(1); n = 2400; e = np.convolve(y, np.ones(n) / n, "same"); return int(np.nonzero(e > .7 * e.max())[0][-1])


def main():
    if len(sys.argv) < 3 or sys.argv[1] not in ("mix", "missing"): sys.exit(__doc__)
    cmd, film = sys.argv[1:3]; cj = os.path.join(film, "cues.json")
    if not os.path.exists(cj): sys.exit("no cues.json: run  node tools/studio.mjs cues " + film)
    J = json.load(open(cj, encoding="utf-8")); T = json.load(open(os.path.join(SK, "sfx", "sounds.json"), encoding="utf-8")); cues = sorted(J["cues"], key=lambda c: c["t"])
    bad = sorted({c["name"] for c in cues} - set(T)); F = {n: files(film, n) for n in {c["name"] for c in cues}}
    if bad: print("not in sfx/sounds.json (level -22 dB is used):", ", ".join(bad))
    miss = sorted(n for n, f in F.items() if not f)
    for n in miss: print("MISSING  %-16s used %d times, search for: %s" % (n, sum(c["name"] == n for c in cues), T.get(n, {}).get("find", n)))
    print("%d cues, %d sound names, %d with a file" % (len(cues), len(F), len(F) - len(miss)))
    if cmd == "missing": return
    if not FF: sys.exit("ffmpeg not found")
    N = int(J["duration"] * SR); random.seed(4); fx = np.zeros((N, 2), np.float32); last = {}; turn = {}; V = 10 ** (-6 / 20)
    for c in cues:
        n = c["name"]; f = F[n]
        if not f or c["t"] >= J["duration"]: continue
        s = T.get(n, dict(db=-22, len=.6)); i = max(0, int(c["t"] * SR)); g = float(c.get("g", 1))
        if c.get("bed"):
            m = min(N, int(c["z"] * SR)) - i; x = dec(f[0])
            if m <= 0: continue
            x = np.tile(x, (m // len(x) + 1, 1))[:m]; x = fade(x, .8, .8); fx[i:i + m] += x * 10 ** ((s["db"] - rms(x)) / 20) * g; continue
        k = turn.get(n, -1) + 1; turn[n] = k; x = dec(f[k % len(f)])
        if n in ("riser", "tension"):                      # these lead INTO a moment: c.t = the moment they are at the top, then a short tail
            e = top(x); m = min(e, int(s["len"] * SR), i); x = fade(x[e - m:e + int(.35 * SR)], .3, .35); i -= m
        else:
            a = start(x); x = fade(x[a:a + int(s["len"] * SR)], .004, s["len"] * .45)
        if not len(x): continue
        if c["t"] - last.get(n, -9) < 1.2: g *= .78       # the same sound again so soon: quieter
        last[n] = c["t"]; x = x / (np.abs(x).max() + 1e-6) * V * 10 ** (s["db"] / 20) * g * random.uniform(.9, 1.08); x = x[:N - i]
        p = float(c.get("pan", 0)); fx[i:i + len(x)] += x * np.array([1 - max(0, p), 1 + min(0, p)], np.float32)
    voice = np.zeros((N, 2), np.float32); vf = one(film, "voice")
    if vf:
        x = dec(vf)[:N]; loud = x[np.abs(x).max(1) > .02]; voice[:len(x)] = x * 10 ** ((-19 - rms(loud if len(loud) else x)) / 20)
    mus = np.zeros((N, 2), np.float32); mf = one(film, "music")
    if mf:
        x = dec(mf); x = np.tile(x, (N // len(x) + 1, 1))[:N]; x = fade(x, .5, 1.4); x *= 10 ** (((-46 if vf else -28) - rms(x)) / 20)
        if vf:                                             # music stays under the voice and rises in gaps longer than 1.6 s
            h = SR // 50; n = N // h + 1; idx = [i for i in range(n) if len(voice[i * h:(i + 1) * h]) and np.abs(voice[i * h:(i + 1) * h]).max() > .02]; up = np.zeros(n)
            for a, z in zip([-1] + idx, idx + [n]):
                if (z - a) * h / SR > 1.6: up[a + 1:z] = 1
            k = np.hanning(60); up = np.convolve(up, k / k.sum(), "same")[:n]; x *= np.interp(np.arange(N), np.arange(n) * h, 1 + 1.4 * up).astype(np.float32)[:, None]
        mus = x
    m = voice + mus + fx; y = np.abs(m); t = .8; m = np.where(y > t, np.sign(m) * (t + (1 - t) * .75 * np.tanh((y - t) / ((1 - t) * .75))), m)
    out = sys.argv[3] if len(sys.argv) > 3 else os.path.join(film, "mix.wav")
    with wave.open(out, "wb") as o: o.setparams((2, 2, SR, 0, "NONE", "")); o.writeframes((np.clip(m, -1, 1) * 32767).astype("<i2").tobytes())
    print("%s  %.2f s, peak %.2f%s%s" % (out, N / SR, np.abs(m).max(), "" if vf else ", no voice file", "" if mf else ", no music file"))
    if any(c["name"] in ("riser", "tension") and F[c["name"]] and "PlayOnLoop" in (open(os.path.join(SK, "sfx", "CREDITS.txt")).read()) for c in cues): print("Credit line for your description: Sound effects by PlayOnLoop.com, licensed under CC BY 4.0")


if __name__ == "__main__": main()
