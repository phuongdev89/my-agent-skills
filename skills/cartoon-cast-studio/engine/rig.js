// Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
// Jointed rig. Head and body are pictures, arms and legs are drawn live with two-bone joints. Origin at the hips.
// draw one cast picture at its place; HEAD = blank head plus one hand-drawn face
const DI=(c,n)=>{const i=IM[n],q=BOX[n];if(i&&q)c.drawImage(i,q[0]-380,q[1]-640,q[2],q[3])};
const HEAD=(c,id,v,f)=>{DI(c,`${id}_${v}_h`);DI(c,`${id}_${v}_${f}`)};
const INK='#1d1824',R_=GLX.mk(),rr=R_.getContext('2d'),Y_=GLX.mk(),yy=Y_.getContext('2d');
// two-bone limb from A to B, each bone L long. B is pulled back when it is out of reach, so a limb never stretches
function limb(c,A,B,L,dir,w0,w1){let dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||1;if(d>2*L){B=[A[0]+dx/d*2*L,A[1]+dy/d*2*L];dx=B[0]-A[0];dy=B[1]-A[1];d=2*L}
 const h=Math.sqrt(Math.max(0,L*L-d*d/4)),px=-dy/d,py=dx/d,s=dir===1?1:dir.s!==undefined?dir.s:dir.soft?cl((px*dir.soft[0]+py*dir.soft[1])*3.2,-1,1):px*dir[0]+py*dir[1]>=0?1:-1,M=[(A[0]+B[0])/2+px*s*h,(A[1]+B[1])/2+py*s*h],Q=[2*M[0]-(A[0]+B[0])/2,2*M[1]-(A[1]+B[1])/2];
 c.strokeStyle=INK;c.lineCap='round';let p=A;const n=16;for(let i=1;i<=n;i++){const t=i/n,a=(1-t)*(1-t),e=2*t*(1-t),f=t*t;const cv=[a*A[0]+e*Q[0]+f*B[0],a*A[1]+e*Q[1]+f*B[1]],ln=t<.5?[lerp(A[0],M[0],t*2),lerp(A[1],M[1],t*2)]:[lerp(M[0],B[0],t*2-1),lerp(M[1],B[1],t*2-1)],q=[lerp(cv[0],ln[0],.45),lerp(cv[1],ln[1],.45)];c.lineWidth=lerp(w0,w1,t);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();p=q}B.m=M;return B}
// ARM([upper angle, elbow bend]) in degrees -> hand offset from the shoulder. 0 = hanging down, 90 = pointing forward
const ARM=([a,f])=>{const q=Math.PI/180,A=a*q,B=(a+Math.max(4,f))*q;return[73*(Math.sin(A)+Math.sin(B)),73*(Math.cos(A)+Math.cos(B))]};
// shoulder, hip and neck points for one character and view
const KIT=(c,v)=>{const m=CAST[c][v],w=m.w[1];return v=='side'?{sh:[[m.sh[0]-4,m.sh[1]-1],[m.sh[0],m.sh[1]]],hip:[[w*.27,-3],[-w*.2,-3]],nk:[0,m.chin-12]}:{sh:[[-w+5,m.sh[1]],[w-6,m.sh[1]]],hip:[[-w*.48,-4],[w*.5,-4]],nk:[0,m.chin-12]}};
// P: {c,v:"34"|"side",fl,hip,tilt,ht,feet:[[x,y],[x,y]],hands (offset from shoulder) or hw (world position, for holding real props),head,face,loc}. loc:1 = feet and hands follow the body (flying, falling)
function rig(c,P,k){if(P.fn)return P.fn(c,k);
 if(P.st&&P.v=='side'&&!P.loc&&P.feet&&Math.abs(P.feet[0][1]-P.feet[1][1])<4&&(P.feet[0][0]-P.feet[1][0])*(P.fl?-1:1)<0&&Math.abs(P.feet[0][0]-P.feet[1][0])<60*k)P={...P,feet:[P.feet[1],P.feet[0]]};const V=KIT(P.c,P.v),dir=P.fl?-1:1,T=P.tilt||0,cs=Math.cos(T),sn=Math.sin(T);c.save();c.translate(P.hip[0],P.hip[1]);c.scale(k*dir,k);
 const loc=f=>[(f[0]-P.hip[0])/k*dir,(f[1]-P.hip[1])/k],ro=p=>[p[0]*cs-p[1]*sn,p[0]*sn+p[1]*cs];
 const leg=i=>{{const h=V.hip[i],p=ro(h),u=ro([h[0]*.9,h[1]-26]);c.strokeStyle=INK;c.lineCap='round';c.lineWidth=11.5;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(u[0],u[1]);c.stroke()}const B=P.loc?ro(P.feet[i]):loc(P.feet[i]),q=P.v=='side'?(P.loc?ro([1,-.1]):[1,-.1]):[i?1:-1,0],e=limb(c,ro(V.hip[i]),[B[0],B[1]-3],82.6,q,11.5,8.5);if(c===rr&&window.GATE)gateLeg(P,i,ro(V.hip[i]),B,e,k,T);c.save();c.translate(e[0],e[1]);c.rotate((P.loc?T:0)+(P.rot?.[i]||0));c.fillStyle=INK;c.beginPath();c.ellipse(P.v=='side'?6:i?4:-4,2,15,6.2,0,0,7);c.fill();c.restore()};
 const arm=i=>{const S=ro(V.sh[i]),h=P.hw?.[i]?loc(P.hw[i]):(q=>[S[0]+q[0],S[1]+q[1]])(ro(P.hands[i])),e=limb(c,S,h,73,P.els?.[i]!==undefined?{s:P.els[i]}:P.v=='side'?1:{soft:[i?1:-1,1]},10,8.5);if(c===rr&&window.GATE)gateArm(P,i,S,h,e,k,!!P.hw?.[i],T);c.fillStyle=INK;c.beginPath();c.arc(e[0],e[1],11.5,0,7);c.fill()};
 if(!P.noL0)leg(0);if(P.v=='side'&&!P.noA0)arm(0);if(!P.noL1)leg(1);if(P.legs){c.restore();return}const hd=P.head||[0,0];
 c.save();c.rotate(T);DI(c,P.c+'_'+P.v+'_t');c.restore();if(P.v!='side')arm(0);if(!P.armTop)arm(1);
 c.save();c.rotate(T);c.translate(hd[0]+V.nk[0],hd[1]+V.nk[1]);c.rotate(P.ht||0);c.translate(-V.nk[0],-V.nk[1]);HEAD(c,P.c,P.v,P.face||'smile');c.restore();if(P.armTop)arm(1);c.restore()}
const yclr=()=>{yy.setTransform(1,0,0,1,0,0);yy.globalCompositeOperation='source-over';yy.globalAlpha=1;yy.filter='none';yy.clearRect(0,0,W,H)};
const stamp=(op,al=1,bl=0,c=b)=>{c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation=op;c.globalAlpha=al;if(bl)c.filter=`blur(${bl}px)`;c.drawImage(Y_,0,0);c.restore()};
// draw one lit character. k size, g floor y. Options: L light direction, warm "r,g,b" light colour, amb shade colour, sh [skewX,length,opacity,blur] floor shadow, wall [dx,dy,opacity,blur] shadow on a wall
function man(P,k,g,{L=[-.6,-.75],warm='255,232,190',amb='#8a3a5c',am=.7,wm=.5,rim=5,sh=0,wall=0,shc='#6a1838',clip=0,shp=0}={}){const T=b.getTransform(),S=SCL(),x=P.hip[0],h=516*k,w=190*k;
 rr.setTransform(1,0,0,1,0,0);rr.clearRect(0,0,W,H);rr.save();rr.setTransform(T);if(clip){rr.beginPath();clip(rr);rr.clip()}rig(rr,P,k);rr.restore();
 const put=(dx=0,dy=0)=>yy.drawImage(R_,dx,dy),inn=f=>{yy.globalCompositeOperation='source-in';yy.setTransform(T);yy.fillStyle=f;BIG(yy)};
 if(wall){yclr();put(wall[0]*S,wall[1]*S);inn(shc);stamp('source-over',wall[2],wall[3]*S)}
 if(sh){const[sx,sy,al,bl]=sh;yclr();yy.save();if(shp){yy.setTransform(T);yy.beginPath();shp(yy);yy.clip()}yy.setTransform(T);yy.transform(1,0,-sx,-sy,x,g);yy.translate(-x,-g);rig(yy,P,k);yy.globalCompositeOperation='source-in';yy.fillStyle=LG(yy,0,g,0,g-h*1.15,[[0,shc],[.45,shc+'bb'],[1,shc+'22']]);BIG(yy);stamp('source-over',al,bl*S);stamp('destination-out',al,bl*S,l);
  yclr();for(const f of P.loc?[]:P.feet){const q=cl(1-(g-f[1])/(190*k));if(q<=0)continue;yy.setTransform(T);yy.translate(f[0],g+2);yy.scale(1,.2);const r=(34+(1-q)*40)*k*1.3;yy.fillStyle=RG(yy,0,0,0,r,[[0,shc],[1,shc+'00']]);yy.globalAlpha=q;yy.beginPath();yy.arc(0,0,r,0,7);yy.fill()}yy.restore();stamp('source-over',.85)}
 for(const c of[s,l]){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-out';c.drawImage(R_,0,0);c.restore()}
 b.save();b.setTransform(1,0,0,1,0,0);b.drawImage(R_,0,0);b.restore();
 const ta=P.tilt||0,dr=P.fl?-1:1,cx=x+Math.sin(ta)*dr*130*k,cy=P.hip[1]-Math.cos(ta)*130*k,r=Math.abs(L[0])*w*.55+Math.abs(L[1])*h*.52,gx=[cx+L[0]*r,cy+L[1]*r,cx-L[0]*r,cy-L[1]*r];
 yclr();put();inn(LG(yy,...gx,[[0,'#ffffff'],[.38,'#fff4e0'],[.78,amb],[1,amb]]));stamp('multiply',am);
 yclr();put();inn(LG(yy,...gx,[[0,`rgba(${warm},1)`],[.5,`rgba(${warm},.15)`],[.7,`rgba(${warm},0)`]]));stamp('overlay',wm);
 yclr();put();yy.globalCompositeOperation='destination-out';put(-L[0]*rim*.6*S,-L[1]*rim*.6*S);inn(`rgb(${warm})`);stamp('source-over',.95)}
// joint gate: with window.GATE on, every joint fault is recorded
const GL_=[];let GT=0;const GPREV=new Map();
const inv=(p,T)=>[p[0]*Math.cos(T)+p[1]*Math.sin(T),-p[0]*Math.sin(T)+p[1]*Math.cos(T)];
function gateArm(P,i,S,h,e,k,held,T){const id=`${P.id||P.c}|${P.v}|arm${i}`,bad=(k_,v)=>GL_.push([+GT.toFixed(3),id,k_,Math.round(v)]);
 const s_=inv(S,T),h_=inv([e[0],e[1]],T),m=inv(e.m,T),dx=h_[0]-s_[0],dy=h_[1]-s_[1],u=Math.abs(dx)>1?cl((m[0]-s_[0])/dx):.5,up=(s_[1]+dy*u)-m[1];
 if(Math.abs(dx)>Math.abs(dy)*1.0&&dy<60&&up>10)bad('elbow_points_up',up);
 if(held){const d=Math.hypot(h[0]-e[0],h[1]-e[1])*k;if(d>5)bad('hand_misses_prop',d)}
 const q=GPREV.get(id);if(q&&GT-q.t<.02&&q.fl==!!P.fl){const j=Math.hypot(m[0]-q.m[0],m[1]-q.m[1]),hh=Math.hypot(h_[0]-q.h[0],h_[1]-q.h[1]);if(j>34&&j>hh*2.2+12)bad('elbow_jumps',j)}GPREV.set(id,{t:GT,m,h:h_,fl:!!P.fl})}
function gateLeg(P,i,H,B,e,k,T){const id=`${P.id||P.c}|${P.v}|leg${i}`,bad=(k_,v)=>GL_.push([+GT.toFixed(3),id,k_,Math.round(v)]);
 if(!P.loc&&P.v=='side'){const mx=(H[0]+e[0])/2;if(e.m[0]<mx-6&&Math.abs(e[1]-H[1])>60)bad('knee_backwards',mx-e.m[0])}
 if(P.gy!==undefined&&!P.loc&&P.feet[i][1]>P.gy+6)bad('foot_under_floor',P.feet[i][1]-P.gy);
 if(!P.loc&&!P.hang){const d=Math.hypot(B[0]-e[0],B[1]-3-e[1])*k;if(d>14)bad('foot_misses_floor',d)}}
