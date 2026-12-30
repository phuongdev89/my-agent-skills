# Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
"""Turns the transcript of your voice into word times, so film.js can use at('word').
  python tools/words.py <film> transcript.(json|srt|vtt)
json: the word level output of Whisper and most speech tools (any list of items with start, end and word/text).
srt / vtt: no word times inside, so the words of a line are spread by length: good to about 0.2 s. Prefer json."""
import json, os, re, sys


def walk(o, out):
    if isinstance(o, dict):
        w = next((o[k] for k in ("word", "text", "punctuated_word") if isinstance(o.get(k), str)), None); a = o.get("start", o.get("start_time")); z = o.get("end", o.get("end_time"))
        if w and w.strip() and " " not in w.strip() and isinstance(a, (int, float)) and isinstance(z, (int, float)): out.append([a, z, w.strip()]); return
        for v in o.values(): walk(v, out)
    elif isinstance(o, list):
        for v in o: walk(v, out)


def main():
    if len(sys.argv) != 3: sys.exit(__doc__)
    film, src = sys.argv[1:]; raw = open(src, encoding="utf-8-sig").read(); W = []
    if src.lower().endswith(".json"): walk(json.loads(raw), W)
    else:
        s = lambda x: sum(float(p) * 60 ** i for i, p in enumerate(reversed(x.replace(",", ".").split(":"))))
        for m in re.finditer(r"([\d:.,]+)\s*-->\s*([\d:.,]+)[^\n]*\n(.+?)(?:\n\s*\n|\Z)", raw.replace("\r", ""), re.S):
            a, z = s(m[1]), s(m[2]); ws = re.sub(r"<[^>]+>", "", m[3]).split(); n = sum(len(w) + 1 for w in ws); t = a
            for w in ws: d = (z - a) * (len(w) + 1) / n; W.append([t, t + d, w]); t += d
    if not W: sys.exit("no word times found in " + src)
    W = sorted([round(a, 3), round(z, 3), w] for a, z, w in W); json.dump(W, open(os.path.join(film, "words.json"), "w", encoding="utf-8"), ensure_ascii=False)
    gap = [(round(b[0] - a[1], 2), a[2], b[2]) for a, b in zip(W, W[1:]) if b[0] - a[1] > .8]
    print(len(W), "words, last one ends at", W[-1][1], "s"); print("pauses over 0.8 s:", gap[:20])


if __name__ == "__main__": main()
