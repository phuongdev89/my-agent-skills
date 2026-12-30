# Recipes

Short pieces that work. `g` floor, `k` size, `LT` the light, see scene-api.md.

**Walk in and stop.** Body and legs use the same distance.
```js
const x=KF(t,[[0,0],[2,600,lin],[2.3,640,eo]]),P=goer({c:'clerk',x:300+x,g,k,d:x,S:118,am:1-P0(t,2.05,2.3)});
```

**Run.** `run:1`, step length 150 to 190, speed 500 to 800 px per second, dust with `POOF` on a hard stop.

**Talk.** Change the mouth only while the voice speaks.
```js
const says=(t,a,z)=>t>a&&t<z&&hash(Math.floor(t*7))>.35?'talk':'smile';
P.face=says(t,1.2,3.4); P.ht=.03*Math.sin(t*5);
```

**Wave, point, scratch.** Only the angle moves.
```js
P.hands[1]=ARM([122+12*Math.sin(t*13),16]); P.armTop=1;   // wave
P.hands[1]=ARM([88,6]);                         // point forward
```

**Hold a prop.** First place the prop, then the hands on it, then the fists over it.
```js
const p=[P.hip[0]+105*k,g-250*k]; P.hw=[null,p]; man(P,k,g,LT); solid(rrect(p[0]-30,p[1]-60,60,60,8),'#d8a24a'); fist(p,k);
```

**Pick up or put down.** The body goes down first (`P.hip[1]` plus 40 to 70, `P.tilt` .25), then the hand reaches, then the prop follows the hand, then the body rises.

**Jump.** Go down 6 frames, up with `P.hip[1]-=h*4*u*(1-u)` and the same for both feet, `P.hang=1`, down again, press the knees on landing: hip plus 18*k for 5 frames.

**Fall over.** Sound `body_fall` on the frame where f reaches 1.
```js
const f=P0(t,.4,.8),Q=stand({c:'king',x:1200,g,k,v:'side',t});
if(f>0){Q.loc=1;Q.feet=[[14,162],[-14,162]];Q.tilt=-1.5*ei(f);Q.hip=[1200-60*f,lerp(g-165*k,g-40*k,ei(f))];Q.face=f<1?'shock':'dead'}
man(Q,k,g,LT); if(f==1)dizzy(Q.hip[0]-230*k,g-110*k,t);
```

**Sit on the floor, legs forward.** Side view. The hip goes almost to the floor, the feet slide forward, the toes point up. `f` 0 = standing, 1 = sitting. Sound `body_fall` when it comes from a fall.
```js
const f=ei(P0(t,1,1.5)),S=stand({c:'king',x:700,g,k,v:'side',t}); S.gy=g; S.hang=f>0?1:0;
S.hip=[700,lerp(g-165*k,g-12*k,f)+6*k*pul(t,1.5)]; S.feet=[[700+lerp(14,150,f)*k,g-5*f],[700+lerp(-14,136,f)*k,g-5*f]]; S.rot=[-1.1*f,-.95*f]; S.tilt=-.12*f;
man(S,k,g,LT);
```

**Sit on a chair.** Side view, seat at g-88*k: `hip=[x,g-90*k]`, both feet at `x+72*k` and `x+60*k`, `hang=1`, then draw the seat after the character so that it covers the hips.

**Trip and catch yourself.** The walk stops being even: the foot sticks, the body goes on and leans, two quick long steps, then a stop. Give the feet by hand after the hit at T.
```js
const T=1.2,u=P0(t,T,T+.7),X=MS(t,[[0,300],[T,536],[T+.35,700],[T+.7,796]]),W=goer({c:'clerk',x:X,g,k,d:X-300,S:118});
if(u>0){const st=(a,z,x0,x1)=>{const q=P0(t,a,z);return[lerp(x0,x1,io(q)),g-46*k*Math.sin(PI*q)]};
  W.feet=[st(T,T+.3,477,810),st(T+.3,T+.62,595,782)]; W.hip=[X,g-(165-22*Math.sin(PI*u))*k]; W.tilt=.42*Math.sin(PI*cl(u*1.15)); W.head=[0,0]; W.hang=1;
  const h=Math.sin(PI*u);W.hands=[ARM([4+110*h,18]),ARM([-4+140*h,16])]; W.face=t<T+.12?'smile':'shock'}
man(W,k,g,LT);
```
The feet start where the walk left them, so nothing jumps: after 2 steps (236 px at S 118) they stand at X-59 and X+59.

**A thing falls, bounces and lies still.** Real gravity: 2400 px per second squared for a character of about 460 px. `s` = seconds since it was let go.
```js
const G=2400,drop=(s,y0,y1,vy=0)=>{if(s<0)return y0;const T=(-vy+Math.sqrt(vy*vy+2*G*(y1-y0)))/G;if(s<T)return y0+vy*s+G/2*s*s;let q=s-T;for(const b of[.22,.12]){if(q<b)return y1-G/2*q*(b-q);q-=b}return y1};
const s=t-2,y=drop(s,g-420,g-20,-120),x=1100+90*cl(s/.7),a=.5*Math.sin(cl(s/.7)*PI);
soft(ell(x,g+2,46,8),'#2a1c4a',6,.5*cl(1-(g-y)/400));           // its own floor shadow, man() draws one only for characters
sv();TR(x,y);RO(a);solid(rrect(-60,-20,120,40,6),'#b8503a');stk(rrect(-60,-20,120,40,6),INK,5);rs();
```
Sound on the frame it touches the floor, quieter on each bounce.

**A leaning pile.** Each piece sits on the one below and leans a little more. A late reaction at the top makes it look heavy.
```js
let p=[1500,g];for(let i=0;i<9;i++){const h=30+8*hash(i),a=.03*i*Math.sin((t-.03*i)*2.2);p=[p[0]+Math.sin(a)*h,p[1]-Math.cos(a)*h];
  sv();TR(p[0],p[1]);RO(a);solid(rrect(-62,0,124,h,5),['#9c2f3a','#2f7a78','#d8973a'][i%3]);stk(rrect(-62,0,124,h,5),INK,5);rs()}
```
When the pile falls, every piece gets its own `drop` with another start time, 9 to 20 ms apart, and it keeps the speed it had in the pile.

**Hit.** Two frames of contact, then the other one moves. The face changes 2 to 4 frames after the contact.

**Two characters at one object.** Give both the same point for the object as a function of t. Each hand gets `hw` from that point. The bodies lean by the same function, with 2 to 4 frames delay.

**Crowd.** Three rows. Far row: small, `dark:.4`, drawn first. Use `crowd()` and give every person another `t` offset: `t:t+hash(i)*3`.

**Depth in one shot.** Sky, sun with `halo`, `SET.row` far at LYR .15, `SET.mist`, `SET.row` or trees at LYR .4, ground, people, `GRASS.row` near, one `GRASS.fput` in a corner at LYR 1.3.

**Day to evening.** Keep the drawing, change the sky gradient with `ramp(t,[[0,'#88b8e8'],[4,'#f08a78']])`, the light side, the windows and `amb`.

**Close shot.** Same scene, `VIEW(headAt(P,k)[0],headAt(P,k)[1]+60,2.2)`. Compute it before `sv()`. Hide the near grass.

**Cut on movement.** End scene A in the middle of a fast arm or turn, start scene B with the same movement in the same direction, closer.

**Hide a cut.** `COVERS.push(...)`, or let someone walk past the lens as a dark blurred shape.

**Vertical 9:16.** One or two characters, k 1.3 to 1.9, floor at y 1330 to 1450, sky and ground fill the rest. Text at the top inside `SAFE`. Turn on `safeZone()` while you build, delete it before the render.

**Thumbnail.** Make its own scene in a second film folder, not a frame of the video. One big face, one action, at most two characters, strong light against a darker ground, at most three words. `node tools/studio.mjs still <film> thumb.png 0`. Look at it 168 pixels wide.

**Fast hook for a short.** 0.0 s action is already running, 0.3 to 0.5 s the problem is visible, 1.2 s first change of shot, 2.5 s the question of the video is clear.
