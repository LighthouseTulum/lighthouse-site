// Clouds (marched as real volumes, lit once from low on the left and once from high), a tile of sea waves, and a tile of soft noise.
const png=(W,H,f)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H);for(let y=0;y<H;y++)for(let u=0;u<W;u++){const v=f(u,y),t=(y*W+u)*4;im.data[t]=v[0]*255+.5;im.data[t+1]=v[1]*255+.5;im.data[t+2]=v[2]*255+.5;im.data[t+3]=255}x.putImageData(im,0,0);return c.toDataURL('image/png')}
const FS=`#version 300 es
precision highp float;uniform vec2 R;uniform float X0,SPAN;out vec4 o;
float h3(vec3 p){uvec3 q=uvec3(ivec3(p)+20000);uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>15u))*2246822519u;n^=n>>13u;return float(n)/4294967295.;}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bil(vec3 p,int n){float s=0.,a=.5,t=0.;for(int i=0;i<n;i++){s+=a*(1.-abs(vn(p)*2.-1.));t+=a;p=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64)*p*2.13+vec3(3.1,1.7,5.3);a*=.52;}return s/t;}
const float B=620.,T=2300.;
float dens(vec3 p,int n){float h=(p.y-B)/(T-B);if(h<0.||h>1.)return 0.;vec2 wq=vec2(vn(vec3(p.xz/1500.,9.)),vn(vec3(p.xz/1500.,21.)))-.5;vec2 q=mat2(.8,.6,-.6,.8)*p.xz/2000.+wq*.9;float big=vn(vec3(q,1.3))*.55+vn(vec3(q*2.3,7.))*.45,zone=vn(vec3(p.xz/9000.,4.));float dist=length(p.xz);float cov=mix(1.02,.50,smoothstep(4500.,12500.,dist))+.18*(.5-zone);
 float top=clamp((big-cov)*4.6,0.,1.);if(top<=0.)return 0.;float shape=top*(1.-pow(clamp(h/(.10+.90*top),0.,1.),1.7))*smoothstep(0.,.07,h);shape=pow(shape,.62);
 float d=bil(mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*p/760.+vec3(0,0,3),n);float er=(1.-d)*1.36;return clamp((shape-er)/(1.-er*.8)*2.2,0.,1.);}
float shade(vec3 p,vec3 L){float s=0.,st=70.;for(int i=0;i<9;i++){p+=L*st;s+=dens(p,4)*st;st*=1.35;}float t=s*.0072;return exp(-t)*.72+exp(-t*.22)*.28;}
void main(){vec2 uv=gl_FragCoord.xy/R;vec3 d=normalize(vec3(X0+uv.x*SPAN,uv.y*.8+.004,-1.));vec3 L1=normalize(vec3(-.93,.16,-.30)),L2=normalize(vec3(-.58,.70,.42));
 float t0=B/d.y,t1=min(T/d.y,60000.);float a=1.;vec2 c=vec2(0);if(t0<60000.){float n=220.,st=(t1-t0)/n,j=h3(vec3(gl_FragCoord.xy,1));for(float i=0.;i<n;i++){float t=t0+(i+j)*st;vec3 p=d*t;float q=dens(p,6);if(q>.004){float e=q*.011*st,k=1.-exp(-e);float am=.0;c+=a*k*vec2(shade(p,L1),shade(p,L2));a*=1.-k;if(a<.01)break;}}}
 float al=1.-a;al*=1.-.55*smoothstep(9000.,52000.,t0);o=vec4(c/max(1.-a,1e-3),al,1);}`
const W=2048,H=640,EX=512,c=document.createElement('canvas');c.width=W+EX;c.height=H;const g=c.getContext('webgl2',{preserveDrawingBuffer:true})
const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))window.ERR=g.getShaderInfoLog(x);return x},pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,'#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}'));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)
g.uniform2f(g.getUniformLocation(pr,'R'),W+EX,H);const SP=2.6;g.uniform1f(g.getUniformLocation(pr,'SPAN'),SP*(W+EX)/W);g.uniform1f(g.getUniformLocation(pr,'X0'),-1.7);g.enable(g.SCISSOR_TEST)
for(let y=0;y<H;y+=16)for(let x=0;x<W+EX;x+=256){g.scissor(x,y,256,16);g.drawArrays(g.TRIANGLES,0,3);g.finish()}
const px=new Uint8Array((W+EX)*H*4);g.readPixels(0,0,W+EX,H,g.RGBA,g.UNSIGNED_BYTE,px)
const at=(x,y)=>{const t=((H-1-y)*(W+EX)+x)*4;return[px[t]/255,px[t+1]/255,px[t+2]/255]}
window.OUT={}
OUT.clouds=png(W,H,(x,y)=>{const a=at(x,y);if(x>=EX)return a;const b=at(x+W,y),k=x/EX,s=k*k*(3-2*k),wa=a[2]*s+1e-3,wb=b[2]*(1-s)+1e-3;return[(a[0]*wa+b[0]*wb)/(wa+wb),(a[1]*wa+b[1]*wb)/(wa+wb),a[2]*s+b[2]*(1-s)]})
// ---- waves
let sd=11;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296}
{const N=512,wv=[];for(let i=0;i<190;i++){const k=2.2*Math.pow(38,Math.pow(R(),.8)),a=(R()+R()+R()-1.5)*1.5+.35;const kx=Math.round(k*Math.cos(a)),kz=Math.round(k*Math.sin(a));if(!kx&&!kz)continue;const kk=Math.hypot(kx,kz);wv.push([kx,kz,Math.pow(kk,-1.85),R()*6.283])}
 const h=new Float32Array(N*N),X=new Float32Array(N*N),Z=new Float32Array(N*N);for(const[kx,kz,A,ph]of wv)for(let j=0;j<N;j++)for(let i=0;i<N;i++){const t=(kx*i+kz*j)/N*6.28318+ph,s=Math.sin(t),c=Math.cos(t),q=j*N+i,e=Math.exp(s*.9-.9);h[q]+=A*(e*1.3);const de=A*e*1.17*c;X[q]+=de*kx;Z[q]+=de*kz}
 let a=1e9,b=-1e9,m=0;for(let q=0;q<N*N;q++){a=Math.min(a,h[q]);b=Math.max(b,h[q]);m+=X[q]*X[q]+Z[q]*Z[q]}m=Math.sqrt(m/N/N)*6;OUT.water=png(N,N,(x,y)=>{const q=y*N+x;return[(h[q]-a)/(b-a),Math.min(1,Math.max(0,X[q]/m+.5)),Math.min(1,Math.max(0,Z[q]/m+.5))]})}
// ---- noise tile
{const N=256,oct=(p0,s0,n)=>{const out=new Float32Array(N*N);let a=1,tot=0;for(let o=0,p=p0;o<n;o++,p*=2){const g=Array.from({length:p*p},R);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*p,v=y/N*p,i=u|0,j=v|0,f=t=>t*t*(3-2*t),fu=f(u-i),fv=f(v-j),G=(a,b)=>g[(b%p)*p+a%p];out[y*N+x]+=a*((G(i,j)*(1-fu)+G(i+1,j)*fu)*(1-fv)+(G(i,j+1)*(1-fu)+G(i+1,j+1)*fu)*fv)}tot+=a;a*=.55}let lo=9,hi=-9;for(const v of out){lo=Math.min(lo,v);hi=Math.max(hi,v)}return out.map(v=>(v-lo)/(hi-lo))};const A=oct(4,0,6),B=oct(4,1,5),C=oct(16,1,4);OUT.noise=png(N,N,(x,y)=>[A[y*N+x],B[y*N+x],C[y*N+x]])}
window.DONE={ok:1}
