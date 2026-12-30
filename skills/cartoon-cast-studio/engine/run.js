// Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
// Plays the film. The picture is a pure function of time: the same t always gives the same frame.
const DUR=FILM.duration,LOOK={ks:.06,kl:.05,noise:.028,chroma:.0014,vig:.55};
function draw(t){GT=t;const q=SCN.find(q=>t>=q.a&&t<q.z);let r;if(q)r=q.draw(t);else{b.fillStyle='#000';BIG(b)}for(const e of COVERS)cover(t,e.t-.36,e.t+.36,...e.c,e.d||-1,18);return{...LOOK,...(r||{})}}
const slices=t=>FAST.some(([a,z])=>t>a&&t<z)?12:6;
window.render=(t,n)=>GLX.render(t+.0001,draw,{n:n||slices(t),shutter:.5,fps:FILM.fps});
window.frame=(t,q=.95)=>{render(t);const g=GLX.out.getContext('webgl2');if(g.isContextLost())throw Error('GPU context lost');return GLX.out.toDataURL('image/jpeg',q).slice(23)};
window.sheet=(ts,cols=4,w=480)=>{const h=Math.round(w*H/W),c=document.createElement('canvas');c.width=cols*w;c.height=Math.ceil(ts.length/cols)*h;const x=c.getContext('2d');ts.forEach((t,i)=>{render(t,4);const X=(i%cols)*w,Y=Math.floor(i/cols)*h;x.drawImage(GLX.out,X,Y,w,h);x.fillStyle='rgba(0,0,0,.6)';x.fillRect(X,Y+h-24,64,24);x.fillStyle='#fff';x.font='bold 16px sans-serif';x.fillText(t.toFixed(2),X+6,Y+h-7)});return c.toDataURL('image/jpeg',.9).slice(23)};
window.still_=t=>{render(t,16);return GLX.out.toDataURL('image/png').slice(22)};
// draw every frame without rendering and report joint faults
window.gate=(a,z,fps=FILM.fps)=>{window.GATE=true;GL_.length=0;GPREV.clear();for(let i=Math.round(a*fps);i<z*fps;i++){for(const c of ALL){c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H)}draw(i/fps+.0001);for(const c of ALL)c.restore()}window.GATE=false;const m={};for(const[t,id,k,v]of GL_){const q=m[id+' '+k]??={fault:k,who:id,n:0,max:0,at:t,from:t,to:t};q.n++;q.to=t;if(v>q.max){q.max=v;q.at=t}}return Object.values(m)};
window.ready=(async()=>{const ff=new FontFace('Display','url(/skill/fonts/BarlowCondensed-Black.ttf)');await ff.load();document.fonts.add(ff);
 const L=[];const load=(n,u)=>L.push(new Promise(r=>{const im=new Image();im.onload=r;im.onerror=()=>{ERRS.push('image missing: '+u);r()};im.src=u;IM[n]=im}));
 for(const id of FILM.cast||[]){if(!CAST[id]){ERRS.push('no character called '+id+' (see cast/CAST.md)');continue}for(const v of['34','side'])if(CAST[id][v])for(const p of PARTS)load(id+'_'+v+'_'+p,(CAST[id].own?'/film/cast/':'/skill/cast/')+id+'/'+v+'_'+p+'.webp')}
 for(const[n,f]of Object.entries(FILM.images||{}))load(n,'/film/'+f);
 await Promise.all(L);if(!SCN.length)ERRS.push('film.js has no scene');return 1})().catch(e=>{ERRS.push(String(e))});
