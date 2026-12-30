// Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
// Film registry. film.js pushes scenes here; run.js plays them.
const SCN=[],FAST=[],COVERS=[];
// SCN.push({a:start, z:end, draw(t){...}})   t is film time in seconds
// FAST.push([from,to])                       double motion blur for violent movement
// COVERS.push({t:cut time, c:['#dark','#light'], d:1|-1})   hides the cut at t
// Word times from words.json: at('word') = second of the first match, at('word',1) = second match, from = search after this second
const WORDS=FILM.words||[],norm=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const at=(word,n=0,from=0)=>{const q=WORDS.filter(x=>x[0]>=from&&norm(x[2])==norm(word));if(q.length<=n)throw Error('word not found in words.json: '+word+' #'+n);return q[n][0]};
// Sound cues: CUE(t,'name',gain,pan). "studio.mjs cues" writes them to cues.json and tools/sound.py mixes them. Names: sfx/sounds.json
const CUES=[],CUE=(t,name,g=1,pan=0)=>CUES.push({t:+t.toFixed(3),name,g,pan});
const BED=(a,z,name,g=1)=>CUES.push({t:a,z,name,g,bed:1});
// footsteps from a to z, one every dt seconds
const STEPS=(a,z,dt=.3,name='step_dirt',g=1,p0=0,p1=0)=>{let i=0;for(let t=a;t<z;t+=dt,i++)CUE(t,name,g*(i%2?1:.85),p0+(p1-p0)*(t-a)/Math.max(.01,z-a))};
