// Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
// Light and simple volume: cone, pool, halo, soft blur shapes, box extrusion, vignette.
const SCL=()=>{const T=b.getTransform();return Math.hypot(T.a,T.b)};
// cone(): light beam. pool(): light on the floor. halo(): glow around a lamp or the sun. Colour is "r,g,b"
const cone=(x,y,w0,x1,y1,w1,c,a=.55)=>glow(null,q=>{q.save();q.filter=`blur(${9*SCL()}px)`;q.fillStyle=LG(q,x,y,x1,y1,[[0,`rgba(${c},${a})`],[.6,`rgba(${c},${a*.38})`],[1,`rgba(${c},${a*.12})`]]);q.fill(poly([[x-w0,y],[x+w0,y],[x1+w1,y1],[x1-w1,y1]]));q.restore()});
const pool=(x,y,r,c,a=.7,sq=.24)=>glow(null,q=>{q.save();q.translate(x,y);q.scale(1,sq);q.fillStyle=RG(q,0,0,r*.1,r,[[0,`rgba(${c},${a})`],[.6,`rgba(${c},${a*.55})`],[1,`rgba(${c},0)`]]);q.beginPath();q.arc(0,0,r,0,7);q.fill();q.restore()});
const halo=(x,y,r,c,a=.7)=>glow(null,q=>{q.fillStyle=RG(q,x,y,0,r,[[0,`rgba(${c},${a})`],[.35,`rgba(${c},${a*.4})`],[1,`rgba(${c},0)`]]);BIG(q)});
const stk=(p,c,w,q=b)=>{q.save();q.lineJoin=q.lineCap='round';q.strokeStyle=c;q.lineWidth=w;q.stroke(p);q.restore()};
const ell=(x,y,a,c,r0=0,r1=7)=>{const p=new Path2D();p.ellipse(x,y,a,c,0,r0,r1);return p};
const circ=(x,y,rx,ry=rx,n=72)=>[...Array(n)].map((_,i)=>[x+Math.cos(i/n*6.2832)*rx,y+Math.sin(i/n*6.2832)*ry]);
const rrp=(x,y,w,h,r,m=8)=>{const o=[];for(const[cx,cy,a]of[[x+w-r,y+h-r,0],[x+r,y+h-r,1],[x+r,y+r,2],[x+w-r,y+r,3]])for(let i=0;i<=m;i++){const t=(a+i/m)*Math.PI/2;o.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r])}return o};
// ext(): give a flat outline depth in direction vx,vy
function ext(p,vx,vy,front,D,Wm,Lx=-.8,Ly=-.6){let A=0;p.forEach((q,i)=>{const n=p[(i+1)%p.length];A+=q[0]*n[1]-n[0]*q[1]});const sg=A>0?1:-1;
 p.forEach((q,i)=>{const n=p[(i+1)%p.length],dx=n[0]-q[0],dy=n[1]-q[1],m=Math.hypot(dx,dy)||1,nx=sg*dy/m,ny=-sg*dx/m;if(nx*vx+ny*vy<=0)return;const c=C(mixc(D,Wm,Math.pow(cl(nx*Lx+ny*Ly),1.4)));const f=poly([q,n,[n[0]+vx,n[1]+vy],[q[0]+vx,q[1]+vy]]);b.fillStyle=b.strokeStyle=c;b.lineWidth=1.5;b.fill(f);b.stroke(f);cut(f)});const f=poly(p);solid(f,front);return f}
const vign=(a=.8,x=CX,y=CY-20)=>{b.save();b.globalCompositeOperation='multiply';b.fillStyle=RG(b,x,y,380,1300,[[0,'#fff'],[1,C(mixc([255,255,255],[10,10,34],a))]]);BIG(b);b.restore()};
const G={ks:.22,kl:.2,noise:.028};
const soft=(p,c,bl,al=1,q=b)=>{q.save();q.filter=`blur(${bl*SCL()}px)`;q.globalAlpha=al;q.fillStyle=c;q.fill(p);q.restore()};
