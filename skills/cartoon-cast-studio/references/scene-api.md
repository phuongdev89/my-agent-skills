# Writing scenes in film.js

`film.js` is plain JavaScript that runs after the engine. No imports. Everything below is a global.

## film.json
```json
{"w":1920,"h":1080,"fps":60,"duration":12.5,"cast":["clerk","king"],"images":{"map":"img/map.png"}}
```
`cast`: ids to load. `images`: own pictures inside the film folder, then `IM.map`. Vertical: 1080 x 1920, `new --vertical` does it.

## Scenes and time
```js
SCN.push({a:0,z:4,draw(t){ ... }})      // scene from second 0 to 4. t is film time, not scene time
FAST.push([1.9,2.3])                    // more motion blur during a violent movement
COVERS.push({t:4,c:['#1a2a4a','#6a86c0'],d:1})   // a blurred shape sweeps past and hides the cut at 4 s
```
- `draw` must depend on `t` only. No Math.random, no Date, no counters between frames. Use `hash(n)` for random numbers.
- Scenes must touch: the `z` of one is the `a` of the next. A gap is black.
- `at('word')`, `at('word',1)`, `at('word',0,12.5)`: time of a spoken word from words.json (first, second, first after 12.5 s).

## Order inside draw(t)
Sky, far layers, camera, ground, things behind, characters, things in front, `rs()`, vignette, text. Later calls cover earlier ones.
Three canvases: `b` colour, `s` shadow, `l` light. `ALL` is all three. Move them together with `sv() TR(x,y) RO(angle) SC(k) rs()`.

| call | what it does |
|---|---|
| `VIEW(cx,cy,zoom)` | camera: looks at cx,cy. Call after `sv()`, before the ground and characters, end with `rs()` |
| `LYR(cam,f)` | parallax layer, `cam={x,y,z}`, f 0 = does not move, 1 = moves like the characters |
| `BIG(b)` | fill everything with the current `b.fillStyle` |
| `solid(path,fill)` | filled shape that also covers shadow and light behind it. Use it for everything solid |
| `glow(path,q=>{...})`, `shade(path,q=>{...})` | draw on the light or shadow layer |
| `poly(points)`, `rrect(x,y,w,h,r)`, `ell(x,y,rx,ry)` | paths |
| `LG(b,x0,y0,x1,y1,[[0,'#..'],[1,'#..']])`, `RG(b,x,y,r0,r1,stops)` | gradients |
| `line(path,colour,width)`, `stk(path,colour,width)` | strokes |
| `soft(path,colour,blur,alpha)` | blurred shape |
| `ext(points,vx,vy,front,[r,g,b] dark,[r,g,b] light)` | gives a flat outline depth: boxes, signs, steps |
| `halo(x,y,r,'r,g,b',a)`, `cone(x,y,w0,x1,y1,w1,'r,g,b',a)`, `pool(x,y,r,'r,g,b',a)` | glow, light beam, light on the floor |
| `sheen(x,y,r,'r,g,b',a)`, `vg(strength,colour)` | soft bright spot, dark corners |
| `fist(point,k,angle)` | closed hand, draw after the prop |
| `POOF(x,y,r,t,T0)` | puff of smoke that hides a swap at T0 |
| `dizzy(x,y,t)` | stars around a head |
| `FCURT(open,t)` | stage curtain, 0 closed, 1 open |
| `pic(image,x,y,w,h,r)` | picture in a rounded frame |
| `grab(1,()=>{...})` | draws a scene off screen and gives a picture. Call it before anything else in draw |
| `still('key',()=>{...})` | like grab, drawn once and kept |
| `xfade(k,()=>A,()=>B)` | cross fade, k 0..1 |

## Time helpers
`P0(t,a,z)` progress 0..1. `KF(t,[[0,0],[1,100],[1.4,90,eo]])` keyframes, value can be `[x,y]`; third item is the easing: `io` (default) `eo` `ei` `back` `lin` `eio`. `MS(t,keys)` one smooth curve through all keys, best for the camera. `spr(t-T)` spring that dies out, `pul(t,T)` quick up and slow down, `lerp cl hash mixc`.

## Characters
A character is a plain object `P`, drawn by `man(P,k,g,light)`. `k` size (1 = about 500 to 580 px tall, hats and crowns count), `g` y of the floor.

```js
stand({c:'king',x:900,g:880,k:.9,v:'34',fl:0,t})                  // stands and breathes. v '34' or 'side', fl:1 faces left
goer({c:'clerk',x,g:880,k:.9,d:distance,S:110,run:0,fl:0,am:1})   // walks. d = distance walked so far, S step length, run 0..1, am 0 = stops
```
Both return `P`. Change it before drawing:

| field | meaning |
|---|---|
| `P.face` | `smile talk mad shock panic dead` |
| `P.hands[i]` | hand offset from its shoulder. Use `ARM([angle,bend])`: 0 hangs down, 90 points forward, 150 up. `i` 1 = near arm in side view, right arm in 34 view |
| `P.hw=[p0,p1]` | hand at a point of the scene, for holding a prop. Use null for the free hand |
| `P.els=[s0,s1]` | side of the elbow, 1 or -1, when the gate says elbow_points_up |
| `P.feet=[[x,y],[x,y]]` | feet in the scene |
| `P.hip=[x,y]` | centre of the hips. Lower y value = higher. Standing is g-165*k |
| `P.tilt` | lean of the body in radians, forward is positive |
| `P.head=[dx,dy]`, `P.ht` | head offset and head turn |
| `P.loc=1` | hands and feet follow the body: flying, falling, lying. `P.feet` is then measured from the hip, before size: `[14,162]` = 14 forward, 162 down |
| `P.hang=1` | feet may leave the floor on purpose, the gate accepts it |
| `P.armTop=1` | near arm in front of the head. Set it when the hand goes above the shoulder |
| `P.rot=[r0,r1]` | angle of each foot in radians, negative = toes up |
| `P.gy=g` | height of the floor, so that the gate can report foot_under_floor. `stand` sets it |
| `P.noL0` `P.noL1` `P.noA0` | leave out a leg or the far arm, for example behind a table |
| `P.id` | own name in the gate report when one character is used twice |

`stand` and `goer` also take `sq` 0..1 (stand) for bent knees. Body measures: `KIT(c,v)` gives `sh` shoulders, `hip` leg roots, `nk` neck, measured from the hip before size; `handAt` and `headAt` give them in the scene.

Reach: an arm is 146*k long, a leg 165*k. A target farther away is missed and the gate reports it.

Light, the same for every character of a scene:
```js
const LT={L:[.7,-.55],warm:'255,214,150',amb:'#5a3a7a',am:.72,wm:.5,rim:5,sh:[-1.1,.32,.5,7],shc:'#2a1c4a'};
```
`L` direction to the light, `warm` light colour, `amb` shade colour, `am` `wm` strength, `rim` bright edge in px, `sh` floor shadow [slant, length, opacity, blur], `shc` its colour, `wall:[dx,dy,opacity,blur]` shadow on a wall behind.
`crowd([P,P,...],k,y0,y1,{amb,warm,dark})` draws many at once without floor shadows. `handAt(P,i,k)` and `headAt(P,k)` give scene positions.

## Backgrounds
```js
SET.city('id',palette,{sd:3}); SET.row('id',x0,count,y,size)     // row of houses, drawn once
SET.house('h1','g',200,240,palette,1); SET.put('h1',x,y,size)     // one house: g gable, l long, t tower
SET.cloud('c1',light,mid,shade,1); SET.cput('c1',x,y,size)
SET.mesa('m1',palette); SET.row('m1',x0,1,y,size)                 // table mountains
SET.mist(x0,x1,y,height,colour,alpha)
GRASS.row(['m0','m1','m2'],x0,x1,y,size,t)     // ids f0-2 far, m0-2 middle, n0-2 near, d0-2 dark
GRASS.put('p0',x,y,height,t)                   // tree: p0-2 tall, r0-2 round
GRASS.fput('F0',x,y,size,t)                    // plant for the foreground: F0-2
```
Trees are painted with light from the LEFT. Sun on the right: mirror them, `sv();TR(x,0);b.scale(-1,1);GRASS.put('p0',0,y,height,t);rs()`. `ext` also takes light from the left unless you add `,.8,-.6` at the end.
Palette: `{shd,mid,lit,rf:[dark,mid,light roof],win:[top,bottom],glow:'rgba()',hz:haze colour,fog:'99'}`.

## Text, on top of everything
```js
HUD(()=>{
  TXT.label(t,1,4,'BREAD',110,110,{small:'the first one'});
  TXT.list(t,1,6,'PLAN',[{at:1.5,s:'flour'},{at:2.5,s:'water'}],110,110);
  TXT.bars(t,1,6,'PRICE',[{s:'2020',v:.3,n:'3'},{s:'2026',v:.9,n:'9'}],110,110);
  TXT.chart(t,1,6,'SALES','per year',u=>u*u,110,110);
  TXT.chat(t,1,6,[{at:1.4,s:'make me a cartoon'}],430,800);
});
```
Chapter cards fill the frame: `TXT.cardPaper(t-a,'PART 1','LINE ONE','LINE TWO')`, `TXT.cardMist(t-a,'part one','WORD')`. Fonts: `FD(size)` display, `FB(size,weight)` text.

## Sound
`CUE(t,'step_wood',gain,pan)` one sound, `STEPS(from,to,dt,'step_grass')`, `BED(from,to,'amb_wind')`. Call them at the top level of film.js, not inside draw. For `riser` and `tension`, t is the moment they lead to: the sound is at its top there, then it is gone in a third of a second.

## Joint gate
It checks arms and legs only. Look yourself for: feet that slide while they stand, a hand prop that floats or cuts through a body, someone sitting in the air, a thing without a shadow, a face covered by a prop.

| message | usual cause |
|---|---|
| elbow_points_up | hand target too close to the shoulder, or set `P.els` |
| hand_misses_prop | the prop is out of reach, move the body closer |
| elbow_jumps | the hand passes the shoulder line, move it around |
| knee_backwards | body moves against `fl`, or the foot is too far behind |
| foot_under_floor, foot_misses_floor | hip too high or too low, or jump without `P.hang` |
