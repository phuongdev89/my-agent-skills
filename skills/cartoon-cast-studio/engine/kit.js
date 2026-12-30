// Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
// Drawing tools shared by every scene.
const[b,s,l]=GLX.cx,ALL=[b,s,l],X_=GLX.mk(),xx=X_.getContext('2d');
// maths and easing: cl clamp, lerp, P0(t,a,z) = progress 0..1 between two times, io ease in-out, eo ease out, ei ease in, back overshoot, hash = repeatable random
const cl=(x,a=0,c=1)=>Math.min(c,Math.max(a,x)),lerp=(a,c,k)=>a+(c-a)*k,P0=(t,a,c)=>cl((t-a)/(c-a));
const io=k=>k*k*(3-2*k),eo=k=>1-Math.pow(1-k,3),ei=k=>k*k*k;
const back=(k,c=1.9)=>1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const C=(a,al=1)=>`rgba(${a[0]|0},${a[1]|0},${a[2]|0},${al})`,mixc=(a,c,k)=>a.map((v,i)=>v+(c[i]-v)*cl(k));
// transform all 3 layers together: sv/rs save and restore, TR move, RO rotate, SC scale, VIEW camera
const sv=()=>ALL.forEach(c=>c.save()),rs=()=>ALL.forEach(c=>c.restore());
const TR=(x,y)=>ALL.forEach(c=>c.translate(x,y)),RO=a=>ALL.forEach(c=>c.rotate(a)),SC=(x,y=x)=>ALL.forEach(c=>c.scale(x,y));
const VIEW=(cx,cy,z)=>ALL.forEach(c=>{c.translate(CX,CY);c.scale(z,z);c.translate(-cx,-cy)});
// solid(): fill a shape on b and clear shadow and light under it, so nothing behind shines through
function cut(p){for(const c of[s,l]){c.save();c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.fill(p);c.restore()}}
function solid(p,fill){b.fillStyle=fill;b.fill(p);cut(p)}
function shade(p,fn){s.save();if(p)s.clip(p);fn(s);s.restore()}
function glow(p,fn){l.save();if(p)l.clip(p);fn(l);l.restore()}
// paint only inside what maskFn draws (used for text)
function masked(tg,maskFn,paintFn){xx.setTransform(1,0,0,1,0,0);xx.globalCompositeOperation='source-over';xx.globalAlpha=1;xx.clearRect(0,0,W,H);xx.save();xx.setTransform(b.getTransform());maskFn(xx);xx.globalCompositeOperation='source-in';paintFn(xx);xx.restore();tg.save();tg.setTransform(1,0,0,1,0,0);tg.drawImage(X_,0,0);tg.restore()}
const BIG=c=>c.fillRect(-6000,-6000,12000,12000);
// RG radial gradient, LG linear gradient, rrect rounded box, poly polygon, txt text
const RG=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach(([o,k])=>g.addColorStop(o,k));return g};
const LG=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,k])=>g.addColorStop(o,k));return g};
const rrect=(x,y,w,h,r)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p};
const poly=pts=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return p};
function txt(c,str,x,y,font,fill,{al='left',ls=0,n=1e9}={}){c.font=font;c.textAlign=al;c.textBaseline='alphabetic';c.letterSpacing=ls+'px';c.fillStyle=fill;c.fillText([...str].slice(0,n).join(''),x,y);c.letterSpacing='0px'}
