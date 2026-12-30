// Cartoon Cast Studio, free edition CCS-FREE-1. Free to use in your own videos. Do not sell or repackage. See LICENSE.txt
// Renderer. A scene draws into 3 canvases (b colour, s shadow, l light); the GPU merges them, averages time slices into motion blur, adds light grain.
const W=FILM.w,H=FILM.h,CX=W/2,CY=H/2;
const GLX=(()=>{
const out=document.getElementById('c'),gl=out.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});
if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('WebGL2 is required');
const VS=`#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}`,HEAD=`#version 300 es
precision highp float;in vec2 u;out vec4 o;
float h2(vec2 p){uvec2 q=floatBitsToUint(p+vec2(1031.7,517.3));uint n=q.x*1597334677u^q.y*3812015801u;n=(n^(n>>16))*2654435769u;n^=n>>15;n*=2246822519u;n^=n>>13;return float(n>>8)/16777216.;}`;
const prog=fs=>{const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,HEAD+fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(P,h)}gl.bindAttribLocation(P,0,'p');gl.linkProgram(P);const L={};return{P,l:n=>L[n]??=gl.getUniformLocation(P,n)}};
// merge the 3 layers of one time slice, in linear light
const CMP=prog(`uniform sampler2D B,S,L;uniform float w,seed,ks,kl;
void main(){vec3 c=texture(B,u).rgb;vec4 s=texture(S,u),l=texture(L,u);
 vec2 g=floor(gl_FragCoord.xy/1.15);float n=h2(g+seed*13.7),n2=h2(g*1.31+seed*7.1+50.);
 float sa=s.a;vec3 sc=sa>.002?s.rgb/sa:vec3(0.);float sd=mix(sa,step(n,sa*1.02-.01),ks);c=mix(c,sc,sd);
 float la=l.a;vec3 lc=la>.002?l.rgb/la:vec3(0.);float ld=mix(la,step(n2,la*1.02-.01),kl);vec3 a=lc*ld;c=1.-(1.-c)*(1.-a);
 o=vec4(c*c*w,w);}`);
// final pass: small colour fringe at the edges, vignette, grain, dither
const FIN=prog(`uniform sampler2D A;uniform float t,ns,ch,vk;
vec3 S(vec2 p){vec4 c=texture(A,p);return sqrt(max(c.rgb/max(c.a,1e-4),0.));}
void main(){vec2 d=u-.5;float l=dot(d,d);vec3 c;float am=ch*(.3+l*3.);c.r=S(u-d*am).r;c.g=S(u).g;c.b=S(u+d*am).b;
 c*=1.-l*vk;
 vec2 g=floor(gl_FragCoord.xy/1.5);float f=floor(t*12.);float n=h2(g+f*17.13)+h2(g*1.37+f*5.7+40.)-1.;
 float lum=dot(c,vec3(.3,.59,.11));c+=n*ns*(.55+.45*(1.-lum));
 c+=(h2(gl_FragCoord.xy+t)-.5)/255.;o=vec4(c,1.);}`);
const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const tex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
const AK=(()=>{const t=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,W,H,0,gl.RGBA,gl.HALF_FLOAT,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f}})();
const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const cv=[mk(),mk(),mk()],cx=cv.map(c=>c.getContext('2d')),tx=[tex(),tex(),tex()];
const bind=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};
const up=(i)=>{bind(i,tx[i]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv[i])};
const go=f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,W,H);gl.drawArrays(gl.TRIANGLES,0,3)};
const clean=x=>{x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.filter='none';x.globalCompositeOperation='source-over';x.shadowColor='transparent';x.shadowBlur=0;x.clearRect(0,0,W,H)};
return{out,cx,mk,
 render(t,draw,{n=8,shutter=.6,fps=60}={}){
  gl.bindFramebuffer(gl.FRAMEBUFFER,AK.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);let look={};
  for(let i=0;i<n;i++){const s=Math.max(0,t+(n>1?(i+.5)/n*shutter/fps:0));cx.forEach(x=>{clean(x);x.save()});look=draw(s)||{};cx.forEach(x=>x.restore());
   up(0);up(1);up(2);gl.useProgram(CMP.P);gl.uniform1i(CMP.l('B'),0);gl.uniform1i(CMP.l('S'),1);gl.uniform1i(CMP.l('L'),2);
   gl.uniform1f(CMP.l('w'),1/n);gl.uniform1f(CMP.l('seed'),Math.floor(t*12+.001));gl.uniform1f(CMP.l('ks'),look.ks??.85);gl.uniform1f(CMP.l('kl'),look.kl??.62);
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);go(AK.f);gl.disable(gl.BLEND)}
  gl.useProgram(FIN.P);bind(0,AK.t);gl.uniform1i(FIN.l('A'),0);gl.uniform1f(FIN.l('t'),t);gl.uniform1f(FIN.l('ns'),look.noise??.085);gl.uniform1f(FIN.l('ch'),look.chroma??.004);gl.uniform1f(FIN.l('vk'),look.vig??.55);go(null)}}})();
