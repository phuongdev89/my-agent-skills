# Title package — Newton (sample, English channel)

## 10 titles
1. ★ The Apple Never Fell on Newton's Head. The Truth Is Stranger.
2. ★ 20 Years to Prove One Falling Apple — The Life of Newton
3. The Left-Behind Child Who Weighed the Universe
4. Why Did Newton Hide His Greatest Discovery for 20 Years?
5. Newton vs Leibniz: The Dirtiest War in Science
6. The Genius Who Trusted No One: Newton's Dark Side
7. He Hunted Counterfeiters to the Gallows
8. Plague Closed His University. Science Changed Forever.
9. "Shoulders of Giants": Humility, or an Insult?
10. Newton (1642–1727): From a Small Farm to the Laws of the Universe

## 3 thumbnails (drawn in code, pack danhnhan)
A — ban the myth (recommended):
```js
import { thumb } from '/packs/danhnhan/pack.js';
thumb({
  bg: 'field', time: 'golden', bgOpts: { trees: 3 }, blur: 7,
  hero: { preset: 'newtonYoung', x: 0.76, y: 0.52, R: 0.23, face: 'think', pose: 'think' },
  symbols: [{ kind: 'ban', x: 0.3, y: 0.62, r: 0.19, thing: { kind: 'apple' } }],
  title: ['IT NEVER', 'HIT HIM!'], tx: 0.31, ty: 0.14, tsize: 0.125,
});
```
B — apple and Moon:
```js
thumb({
  bg: 'field', time: 'dusk', bgOpts: { trees: 2 }, blur: 7,
  hero: { preset: 'newtonOld', x: 0.24, y: 0.52, R: 0.23, face: 'determined', pose: 'pointUp' },
  symbols: [{ kind: 'apple', x: 0.62, y: 0.68, r: 0.16 }, { kind: 'moon', x: 0.85, y: 0.3, r: 0.13 },
            { kind: 'arrow', x: 0.66, y: 0.6, to: [0.82, 0.38], r: 0.1 }],
  title: ['20 YEARS', 'LATER...'], tx: 0.68, ty: 0.14, tsize: 0.13,
});
```
C — young vs old:
```js
thumb({
  split: { left: { bg: 'field', time: 'golden' }, right: { bg: 'hall', time: 'dusk' } },
  heroes: [
    { preset: 'newtonYoung', x: 0.26, y: 0.55, R: 0.2, face: 'surprised', pose: 'present' },
    { preset: 'newtonOld', x: 0.74, y: 0.55, R: 0.2, face: 'smug', pose: 'cross' },
  ],
  overSymbols: [{ kind: 'q', x: 0.5, y: 0.3, r: 0.09 }],
  title: ['WHO LIED?'], tx: 0.5, ty: 0.13, tsize: 0.12,
});
```

## YouTube description
The apple never fell on Newton's head. He told the story himself in his eighties — and the idea he had under that tree took about twenty years to prove. This is the life of Isaac Newton (1642–1727): the left-behind child of Woolsthorpe, the two miracle plague years, the feud with Hooke, the Principia that rewrote the laws of the universe, and the dark side few people tell.

Chapters (adjust to the real voice):
00:00 The apple never hit him
00:25 The left-behind child
01:20 The two miracle years
02:00 The real apple and the Moon
02:50 Fame and the grudge
03:30 Halley and the Principia
04:10 The dark side: counterfeiters and Leibniz
04:40 Shoulders of giants

Main sources: Britannica; Royal Society (Stukeley manuscript); Stanford Encyclopedia of Philosophy; National Trust — Woolsthorpe Manor; History.com.

Which apple do you believe: the bonk on the head, or the twenty-year question?

Tags: newton, isaac newton, newton biography, life of newton, newton apple, gravity, universal gravitation, principia, famous scientists, biography, stickman animation, history animation, science history, hooke, leibniz, halley, woolsthorpe, cambridge, royal society
