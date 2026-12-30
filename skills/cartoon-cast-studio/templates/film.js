// Example film, 4 seconds. Replace it with your own scenes. Helpers are explained in references/scene-api.md
const LTX={L:[.7,-.55],warm:'255,214,150',amb:'#5a3a7a',am:.72,wm:.5,rim:5,sh:[-1.1,.32,.5,7],shc:'#2a1c4a'};   // one strong light, from the right
const TOWN={shd:'#5a3a6e',mid:'#b06a72',lit:'#ffc890',rf:['#4a2848','#8a3f50','#e08a62'],win:['#fff0b8','#ffb45a'],glow:'rgba(255,190,90,.35)',hz:'#e8a08a',fog:'99'};
SCN.push({a:0,z:4,draw(t){
  const g=880,k=.9,walk=KF(t,[[0,0],[1.7,460,lin],[1.95,500,eo]]),cam={x:KF(t,[[0,900],[4,1010,lin]]),y:560,z:KF(t,[[0,1],[1.9,1.04],[2.7,1.16]])};
  // far to near: sky, sun, town, grass, people, grass in front
  b.fillStyle=LG(b,0,0,0,900,[[0,'#6a4a9a'],[.55,'#f08a78'],[1,'#ffd6a0']]);BIG(b);
  sv();LYR(cam,.08);halo(1420,430,620,'255,220,150',.8);b.fillStyle='#fff2c8';b.fill(ell(1420,430,92,92));rs();
  sv();LYR(cam,.3);SET.city('town',TOWN,{sd:3});SET.row('town',-260,2,850,.8);SET.mist(-600,3000,830,110,'#ffcfa8',.8);rs();
  sv();VIEW(cam.x,cam.y,cam.z);
  solid(poly([[-900,g-60],[2900,g-60],[2900,1700],[-900,1700]]),LG(b,0,g-60,0,1300,[[0,'#d8b070'],[.25,'#8a8a58'],[1,'#22403e']]));
  GRASS.row(['m0','m1','m2'],-400,2500,g-34,.7,t);
  const hi=KF(t,[[2.1,0],[2.35,1,eo]]),P=goer({c:'clerk',x:360+walk,g,k,d:walk,S:118,am:1-P0(t,1.75,1.95)});
  if(hi>0){P.hands[1]=ARM([lerp(0,122,hi)+12*Math.sin(t*13)*hi,lerp(14,16,hi)]);P.face='talk';P.armTop=1}
  const Q=stand({c:'king',x:1300,g,k,v:'side',fl:1,t});Q.face=t>2.4?'smile':'shock';Q.head=[0,6*pul(t,2.4)];Q.ht=.06*pul(t,2.4);
  man(Q,k,g,LTX);man(P,k,g,LTX);
  GRASS.row(['n0','n1','n2'],-400,2500,g+190,1.35,t);rs();
  vg(.35,'#2a1440');
  HUD(()=>TXT.label(t,2.5,3.9,'XIN CHÀO',110,110,{small:'4 seconds, 2 characters'}));
}});
for(let i=0;i<7;i++)CUE(.12+i*.26,'step_grass',.7,-.4+i*.05);
CUE(2.1,'cloth_move',.8,-.2);CUE(2.5,'pop_small',.6,-.4);BED(0,4,'amb_birds_morning');
