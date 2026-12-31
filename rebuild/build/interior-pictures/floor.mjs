// the floor that carries on under the hero, from the floor seen straight down and the turn itself.
// NOSUN=same-floor-without-the-sun.png node floor.mjs above.png y0 y1 turn.png outdir width quality   -> floor-join.webp (goes right under the hero) and floor-tile.webp (repeats under it)
// Units: f = half the screen's width / tan(half its field of view). Both pictures are 2f wide, their middle under the middle of the sea arch.
import {execFileSync as X} from 'child_process';const[,,a,y0_,y1_,tn,O,w_,q_]=process.argv,Y0=+y0_,Y1=+y1_,W=+w_,Q=q_||'78',m='magick',EYE=2.4,HW=2.4
const load=(a,ex=[])=>{const d=X(m,[a,...ex,'-depth','8','ppm:-'],{maxBuffer:6e8});let p=0,t=[];while(t.length<4){let e=p;while(d[e]>32)e++;t.push(d.subarray(p,e).toString());p=e+1}return{w:+t[1],h:+t[2],d:d.subarray(p)}},lin=v=>((v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4),L8=Float64Array.from({length:256},(_,i)=>lin(i)),srgb=v=>Math.min(254,255*(v<=.0031308?v*12.92:1.055*Math.max(v,0)**(1/2.4)-.055)),quiet=r=>r**.42 // softer marks in the stone, so words read easily
const A=load(a),px=A.w/(2*HW) // px a metre
const get=(P,x,y,k)=>{x=Math.min(P.w-1.001,Math.max(0,x));y=Math.min(P.h-1.001,Math.max(0,y));const i=y|0,j=x|0,p=y-i,q=x-j,g=(i,j)=>L8[P.d[(i*P.w+j)*3+k]];return g(i,j)*(1-p)*(1-q)+g(i,j+1)*(1-p)*q+g(i+1,j)*p*(1-q)+g(i+1,j+1)*p*q}
// the light on it, without the stone: shrunk to about 25 px a metre and blurred over half a metre
const S=6,lw=Math.round(2*HW*25),lh=Math.round((Y0-Y1)*25),SH=process.env.NOSUN||a,N=load(SH),I=load(SH,['-colorspace','RGB','-resize',`${lw}x${lh}!`,'-virtual-pixel','edge','-blur','0x11','-colorspace','sRGB'])
const light=(x,y,k)=>get(I,(x+HW)*25-.5,(Y0-y)*25-.5,k),lit=(x,y,k)=>get(A,(x+HW)*px-.5,(Y0-y)*px-.5,k),stone=(x,y,k)=>get(N,(x+HW)*px-.5,(Y0-y)*px-.5,k) // lit = in the sun, for the meeting with the hero; stone = without it, for the calm part
// the rows of slabs: where the long joints are (every 1.25 m), found column by column
const cols=240,joint=(x,y)=>{let b=9,at=y;for(let d=-.06;d<=.06;d+=.004){let s=0;for(const e of[-.03,0,.03])s+=stone(x+e,y+d,1);if(s<b){b=s;at=y+d}}return at}
let j0=0,best=9;for(let y=.5;y>-.75;y-=.01){let s=0;for(let x=-2.2;x<2.2;x+=.1)s+=stone(x,y,1)/light(x,y,1);if(s/44<best){best=s/44;j0=y}}
const path=y=>{const p=Array.from({length:cols+1},(_,i)=>joint(-HW+2*HW*i/cols,y)-y),s=p.map((_,i)=>{const w=p.slice(Math.max(0,i-3),i+4).sort((a,b)=>a-b);return w[w.length>>1]});return x=>{const u=Math.min(cols-.001,Math.max(0,(x+HW)/(2*HW)*cols)),i=u|0;return s[i]+(s[i+1]-s[i])*(u-i)}}
// the bottom row of the turn: the light the floor must start with
const T=load(tn),row=(s,k)=>{const t=Math.atan(s),v=-Math.cos(t);let c=0;for(let e=0;e<6;e++)c+=get(T,(t*180/Math.PI+75)/150*T.w-.5,Math.min(T.h-1,(.72-v)/1.72*T.h-.5)-e*T.h/900,k)/6;return c}
const CALM=[215,199,170].map(lin),G=.35,g=r=>1+G*(1-Math.exp(-r/G)),end=1+G,sm=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
// how far down the floor is reached, y(r), until the scale has settled and a joint is met
const dr=2/W;let y=EYE,r=0,ys=[y],last;while(1){const jn=j0-1.25*Math.ceil((j0-(y-.9))/1.25);if(r>1.35&&last===undefined)last=jn;if(last!==undefined&&y<=last)break;y-=EYE/g(r)*dr;r+=dr;ys.push(y)}
const h1=ys.length-1,pB=path(last),B=Buffer.alloc(W*h1*3)
// first the difference between the floor from above and the turn's last row, softened, so the two meet
const rs=Array.from({length:81},(_,i)=>[0,1,2].map(k=>{const s=-1+i/40;let a=0,n=0;for(let e=-.05;e<=.051;e+=.025)for(let d=0;d<.12;d+=.03){a+=lit(s*EYE+e,EYE-d,k);n++}let b=0;for(const e of[-.02,0,.02])b+=row(s+e,k)/3;return b/(a/n)})),rs2=rs.map((_,i)=>[0,1,2].map(k=>{let a=0,n=0;for(let d=-3;d<=3;d++){const q=rs[i+d];if(q){a+=q[k];n++}}return a/n})),gain=(s,k)=>{const u=Math.min(79.999,Math.max(0,(s+1)*40)),i=u|0;return rs2[i][k]+(rs2[i+1][k]-rs2[i][k])*(u-i)}
for(let j=0;j<h1;j++){const r=j*dr,c=sm(r/1.15),sh=sm((ys[j]-last>.9?0:1-(ys[j]-last)/.9));for(let i=0;i<W;i++){const s=(i+.5)/W*2-1,x=s*EYE/g(r),yy=ys[j]+pB(x)*sh;for(let k=0;k<3;k++){const v=stone(x,yy,k),hero=lit(x,yy,k)*gain(s,k),calm=quiet(v/light(x,yy,k))*CALM[k];B[(j*W+i)*3+k]=srgb(hero*(1-c)+calm*c)+.5+(Math.random()-.5)*.8}}}
const rows=+(process.env.ROWS||4),y2=last-rows*1.25,h2=Math.round(rows*1.25*end/EYE*W/2),pT=pB,pE=path(y2),B2=Buffer.alloc(W*h2*3)
for(let j=0;j<h2;j++){const t=(j+.5)/h2;for(let i=0;i<W;i++){const x=((i+.5)/W*2-1)*EYE/end,y=last+(y2-last)*t,yy=y+pT(x)*sm(1-t*rows)+pE(x)*sm(1-(1-t)*rows);for(let k=0;k<3;k++)B2[(j*W+i)*3+k]=srgb(quiet(stone(x,yy,k)/light(x,yy,k))*CALM[k])+.5}}
const out=(b,h,n)=>X(m,['-size',`${W}x${h}`,'-depth','8','rgb:-','-quality',Q,`${O}/${n}`],{input:b});out(B,h1,'floor-join.webp');out(B2,h2,'floor-tile.webp');console.log(JSON.stringify({joint:j0,last,join:[W,h1],tile:[W,h2],joinInF:h1*dr,tileInF:h2*dr}))
