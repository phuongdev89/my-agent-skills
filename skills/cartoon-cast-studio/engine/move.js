// Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
// Movement: keyframes, walking, standing, gripping hands, crowds, scene changes.
// KF(t,[[time,value],[time,value,easing],...]) value can be a number or [x,y]
const KF=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const u=(t-k[i-1][0])/(k[i][0]-k[i-1][0]),e=(k[i][2]||io)(u),A=k[i-1][1],B=k[i][1];return Array.isArray(A)?A.map((v,j)=>lerp(v,B[j],e)):lerp(A,B,e)}return k[k.length-1][1]};
const lin=u=>u,eio=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,fr=x=>x-Math.floor(x),PI=Math.PI;
// parallax layer: LYR(camera, 0..1). Far layers use small numbers
const LYR=(c,f,fz=f,ax=CX,ay=CY)=>ALL.forEach(q=>{const z=1+(c.z-1)*fz;q.translate(CX,CY);q.scale(z,z);q.translate(-(CX+(c.x-ax)*f),-(CY+(c.y-ay)*f))});
// closed hand over a prop; draw it AFTER the prop
function fist(p,k,a=0,r=13){b.save();b.translate(p[0],p[1]);b.rotate(a);b.scale(k,k);b.fillStyle=INK;b.beginPath();b.ellipse(0,0,r*1.12,r,0,0,7);b.fill();b.strokeStyle='#55496a';b.lineWidth=2.4;b.lineCap='round';for(const x of[-5.5,0,5.5]){b.beginPath();b.moveTo(x,-r*.62);b.quadraticCurveTo(x+2.4,0,x,r*.6);b.stroke()}b.restore()}
// foot positions of a walk; feet stay planted, so they never slide
const wk=(d,S,lift)=>[0,1].map(i=>{const u=fr(d/(2*S)+(i?0:.5)),rel=u<.5?S/2-2*u*S:-S/2+io(2*u-1)*S,up=u<.5?0:Math.sin(PI*(2*u-1))*lift;return[rel,-up]});
// walk or run. d = distance already walked (tie it to x), S step length, run 0..1
function goer({c,x,g,k,d=0,S=99,lift=32,fl=0,run=0,am=1,sq=0,...o}){const D=fl?-1:1,q=d/S*PI,hop=run*am*Math.abs(Math.sin(q))*24*k,F=wk(d,S,lift*(1+run)).map((p,i)=>[x+D*lerp([12,-12][i]*k*1.3,p[0],am),g+p[1]*am-hop*.55]),sw=-Math.cos(q)*am,bob=(1-Math.abs(Math.cos(q)))*-5*k*am*(1-run);
 return{c,v:'side',fl,gy:g,hip:[x,g-165*k+(run*9+3)*k*am+62*k*sq-hop+bob],feet:F,hands:[1,-1].map(i=>ARM([-4+(30+16*run)*sw*i,14+(run?66*am:16*Math.max(0,sw*i))])),tilt:run*.13*am,head:[(4+run*5)*am+sw*2,Math.abs(sw)*3*run],face:'smile',...o}}
// stand still with breathing
const stand=({c,x,g,k,v='34',fl=0,sq=0,t=0,w=30,...o})=>({c,v,fl,st:1,gy:g,hip:[x,g-165*k+(62*sq+Math.sin(t*3+x)*1.6)*k],feet:v=='34'?[[x-w*k,g],[x+w*k,g]]:[[x+(fl?-14:14)*k,g],[x-(fl?-14:14)*k,g]],hands:v=='34'?[[-38,131],[36,131]]:[ARM([-3,14]),ARM([-6,14])],face:'smile',...o});
// many characters lit in one go (cheap)
function crowd(Ps,k,y0,y1,{amb='#5a4a9a',am=.7,warm='255,226,180',wm=.45,dark=0,dc='#0a1c24',dir=1}={}){const T=b.getTransform();rr.setTransform(1,0,0,1,0,0);rr.clearRect(0,0,W,H);rr.save();rr.setTransform(T);for(const P of Ps)rig(rr,P,k);rr.restore();
 for(const c of[s,l]){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-out';c.drawImage(R_,0,0);c.restore()}
 b.save();b.setTransform(1,0,0,1,0,0);b.drawImage(R_,0,0);b.restore();const lay=(f,op,a)=>{yclr();yy.drawImage(R_,0,0);yy.globalCompositeOperation='source-in';yy.setTransform(T);yy.fillStyle=f;BIG(yy);stamp(op,a)};
 lay(LG(yy,0,y0,0,y1,[[0,'#fff'],[.35,'#fff2dc'],[1,amb]]),'multiply',am);lay(LG(yy,0,y0,0,y1,[[0,`rgba(${warm},1)`],[.6,`rgba(${warm},0)`]]),'overlay',wm);if(dark>0)lay(dc,'source-over',dark)}
// a blurred shape sweeps past the lens and hides the cut. Full cover in the middle of [a,z]
function cover(t,a,z,c0,c1,dir=-1,bl=14){if(t<a||t>z)return 0;const m=(a+z)/2,L=W+900,e=t<m?lerp(L,-460,io(P0(t,a,m-.02))):-460,f=t<m?L+2600:lerp(L-420,-460,io(P0(t,m+.02,z)));const p=new Path2D(),X=x=>dir<0?x:W-x;const hs=(H+200)/8;p.moveTo(X(e),-100);for(let i=1;i<=8;i++)p.lineTo(X(e+Math.sin(i*1.1+t*14)*70),-100+i*hs);for(let i=8;i>=0;i--)p.lineTo(X(f+Math.sin(i*1.3+t*12+1)*70),-100+i*hs);p.closePath();
 b.save();b.setTransform(1,0,0,1,0,0);const G0=LG(b,X(e),0,X(e+1300),0,[[0,c0],[.2,c1],[.42,c0],[.62,c1],[.85,c0],[1,c1]]);b.filter=`blur(${bl}px)`;b.fillStyle=G0;b.fill(p);b.restore();for(const c of[s,l]){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-out';c.fill(p);c.restore()}return t>=m}
// cross-dissolve, only when both scenes share something in the same place
const XF_=GLX.mk(),xf=XF_.getContext('2d');function xfade(k,A,B){A();xf.globalCompositeOperation='copy';xf.drawImage(b.canvas,0,0);for(const c of ALL){c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.restore()}B();b.save();b.setTransform(1,0,0,1,0,0);b.globalAlpha=1-k;b.drawImage(XF_,0,0);b.restore()}
// vignette
const vg=(a=.4,c='#0a0a22')=>{b.save();b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='multiply';b.globalAlpha=a;b.fillStyle=RG(b,CX,CY,Math.min(W,H)*.46,Math.hypot(W,H)*.58,[[0,'#fff'],[1,c]]);b.fillRect(0,0,W,H);b.restore()};
const line=(p,c,w)=>{b.save();b.lineCap=b.lineJoin='round';b.strokeStyle=c;b.lineWidth=w;b.stroke(p);b.restore()};
