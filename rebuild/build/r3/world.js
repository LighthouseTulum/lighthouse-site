import * as THREE from 'three'
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
let seed=7;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},RR=(a,b)=>a+(b-a)*R()
const P=new Uint8Array(512);{const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=R()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P[i]=p[i&255]}
const f5=t=>t*t*t*(t*(t*6-15)+10),gr=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:h===12||h===14?x:z;return((h&1)?-u:u)+((h&2)?-v:v)}
const N=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const a=X&255,b=Y&255,c=Z&255,u=f5(x),v=f5(y),w=f5(z),A=P[a]+b,AA=P[A&255]+c,AB=P[(A+1)&255]+c,B=P[a+1&255]+b,BA=P[B&255]+c,BB=P[(B+1)&255]+c
  return lerp(lerp(lerp(gr(P[AA&255],x,y,z),gr(P[BA&255],x-1,y,z),u),lerp(gr(P[AB&255],x,y-1,z),gr(P[BB&255],x-1,y-1,z),u),v),lerp(lerp(gr(P[AA+1&255],x,y,z-1),gr(P[BA+1&255],x-1,y,z-1),u),lerp(gr(P[AB+1&255],x,y-1,z-1),gr(P[BB+1&255],x-1,y-1,z-1),u),v),w)}
const fbm=(x,y,z,o=5)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*N(x,y,z);x*=2.03;y*=2.03;z*=2.03;a*=.5}return s}
const ridge=(x,y,z,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*(1-Math.abs(N(x,y,z))*2);x*=2.1;y*=2.1;z*=2.1;a*=.5}return s}
// ---------- the coast, seen from above: right end near us, the point running out to the left ----------
const CP=[[-150,8],[-80,4],[-40,-4],[-16,-16],[-3,-28],[1.5,-38],[0,-47],[-6,-56],[-11.5,-65],[-9.5,-77],[-4,-82.5],[5,-83.5],[17,-81],[28,-83],[37,-89],[42,-98],[40,-110],[30,-122],[12,-134],[-20,-148],[-60,-164],[-120,-176]].map(([x,z])=>[x>12?12+(x-12)*.74:x,z])
const curve=new THREE.CatmullRomCurve3(CP.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),CN=700,coast=[]
for(let i=0;i<=CN;i++){const p=curve.getPointAt(i/CN),t=curve.getTangentAt(i/CN),n=[-t.z,t.x],w=fbm(p.x*.09,3.1,p.z*.09,4)*5.5+N(p.x*.35,9,p.z*.35)*.9;coast.push({x:p.x+n[0]*w*-1,z:p.z+n[1]*w*-1})}
coast.forEach((c,i)=>{const a=coast[Math.max(0,i-3)],b=coast[Math.min(CN,i+3)],l=Math.hypot(b.x-a.x,b.z-a.z);c.nx=(b.z-a.z)/l*-1;c.nz=(b.x-a.x)/l;})
const edgeH=x=>lerp(1.6,8.2,sm(35,13,x))+N(x*.06,2,5)*1.6*sm(28,10,x) // height of the cliff edge
const near=(x,z)=>{let b=1e9,k=0;for(let i=0;i<=CN;i+=3){const c=coast[i],d=(c.x-x)**2+(c.z-z)**2;if(d<b){b=d;k=i}}const c=coast[k];return{d:Math.sqrt(b)*(((x-c.x)*c.nx+(z-c.z)*c.nz)<0?1:-1),c}} // + is inland
const ground0=(x,z)=>{const {d,c}=near(x,z);const e=edgeH(c.x);return e+sm(0,26,d)*lerp(.6,5.2,sm(33,10,x))+fbm(x*.13,1,z*.13,3)*1.1}
const OX=0,OZ=-101,TY=11.6,R0=8.35,TX=OX-.2272*(3.5-R0)*-1*-1,TZ=OZ+.9738*(3.5-R0)
// the path from the cliff edge up to the door
const DA=1.80,DOOR=[OX+Math.cos(DA)*3.9,OZ+Math.sin(DA)*3.9],PS=[-3.9,-86.0],PE=[DOOR[0]+Math.cos(DA)*6.0,DOOR[1]+Math.sin(DA)*6.0],PSY=8.55
let ROUGH=1;const HW=1.5,DH=5.2,WY=8.32,LR=9.8,LW=5.2,landXY=(x,z)=>{const X=x-OX,Z=z-OZ,c=Math.cos(DA),s=Math.sin(DA);return[X*c+Z*s,-X*s+Z*c]},onLand=(x,z,m=0)=>{const[r,s]=landXY(x,z);return r>2&&r<LR+m&&Math.abs(s)<LW+m}
const LB=[-5.9,-75.0],LBY=1.0,low=(x,z)=>{const dx=PS[0]-LB[0],dz=PS[1]-LB[1],L=dx*dx+dz*dz,t=((x-LB[0])*dx+(z-LB[1])*dz)/L;return{t,d:t<-.12||t>1.1?99:Math.abs(((x-LB[0])*dz-(z-LB[1])*dx)/Math.sqrt(L)),y:LBY+(PSY-LBY)*t}}
const onPath=(x,z)=>{const dx=PE[0]-PS[0],dz=PE[1]-PS[1],L=dx*dx+dz*dz,t=clamp(((x-PS[0])*dx+(z-PS[1])*dz)/L,-.15,1);const bx=PS[0]+dx*t,bz=PS[1]+dz*t;return{t,d:Math.hypot(x-bx,z-bz)}}
const groundY=(x,z)=>{const g=ground0(x,z),p=onPath(x,z),b=lerp(PSY,TY,clamp(p.t));const g1=lerp(b,g,sm(1.2,4.5,p.d));const[lr,ls]=landXY(x,z),off=Math.max(2-lr,lr-LR,Math.abs(ls)-LW);return lerp(TY-.75,lerp(TY-.05,g1,sm(R0+.9,R0+7,Math.hypot(x-TX,z-TZ))),lr>0?sm(-.2,1.6,off):1)}
const LAMP=[TX,TY+46.3,TZ];window.LAMP=LAMP
// ---------- one big bag of triangles ----------
class Bag{constructor(){this.p=[];this.n=[];this.c=[];this.k=[];this.i=[]}
  v(x,y,z,nx,ny,nz,r,g,b,kind,sway=0){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(r,g,b);this.k.push(kind,sway);return this.p.length/3-1}
  tri(a,b,c){this.i.push(a,b,c)}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('k',new THREE.Float32BufferAttribute(this.k,2));g.setIndex(this.i);return g}}
const bags=[]
// ---------- the limestone face ----------
{const b=new Bag(),NS=1500,NT=300
 const prof=[[-7,1.10],[-3.2,1.03],[-1.0,1.0],[.25,.93],[.75,.80],[.55,.66],[.9,.52],[.5,.40],[.35,.30],[-.7,.20],[-1.9,.12],[-2.0,0],[-1.2,-.12],[1.0,-.3]]
 const pt=t=>{const f=t*(prof.length-1),i=Math.min(prof.length-2,f|0),u=f-i,g=j=>prof[clamp(j,0,prof.length-1)],h=k=>{const a=g(i-1)[k],c=g(i)[k],d=g(i+1)[k],e=g(i+2)[k];return .5*((2*c)+(-a+d)*u+(2*a-5*c+4*d-e)*u*u+(-a+3*c-3*d+e)*u*u*u)};return[h(0),h(1)]}
 const s0=.03,s1=.80
 for(let i=0;i<=NS;i++){const f=lerp(s0,s1,i/NS)*CN,q=Math.min(CN-1,f|0),u=f-q,A=coast[q],B=coast[q+1],cx=lerp(A.x,B.x,u),cz=lerp(A.z,B.z,u),nx=lerp(A.nx,B.nx,u),nz=lerp(A.nz,B.nz,u),e=edgeH(cx)
  for(let j=0;j<=NT;j++){const t=j/NT,[o,yy]=pt(t);let y=yy*e;const face=sm(.12,.26,t)
   const w=sm(1.5,6,e),but=fbm(cx*.16,y*.05,cz*.16,3)*3.4*w,bed=N(cx*.05,y*1.35+N(cx*.12,0,cz*.12)*1.2,cz*.05)*.62*face+N(cx*.1,y*3.1,cz*.1)*.22*face
   const crack=-Math.pow(clamp(1-Math.abs(N(cx*.33,y*.07,cz*.33))*7),2)*1.5*face*w
   const pit=(ridge(cx*.55,y*.8,cz*.55,4)-.62)*1.5*(.35+.65*face),fine=fbm(cx*1.9,y*2.3,cz*1.9,4)*.55
   const d=o+but+bed+crack+pit*.8+fine
   y+=(1-face)*(fbm(cx*.5,4,(cz+o)*.5,4)*1.1+(ridge(cx*.9+o,4,cz*.9-o,3)-.5)*.6)+N(cx*.4,y*.7,cz*.4)*.35*face
   b.v(cx+nx*d,y,cz+nz*d,0,1,0,1,1,1,0)}}
 for(let i=0;i<NS;i++)for(let j=0;j<NT;j++){const a=i*(NT+1)+j,c=a+NT+1;b.i.push(a,a+1,c,a+1,c+1,c)}
 const g=b.geo();g.computeVertexNormals();bags.push(g)}
// ---------- the ground behind the edge ----------
{const b=new Bag(),nx=300,nz=200;for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const x=lerp(-130,60,i/nx),z=lerp(8,-178,j/nz),q=near(x,z);b.v(x,groundY(x,z)-.25,z,0,1,0,.30,.28,.19,7)}
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=i*(nz+1)+j,c=a+nz+1;b.i.push(a,c,a+1,a+1,c,c+1)}b.i=b.i.filter((_,q)=>{const t=q-q%3;return[0,1,2].every(e=>{const v=b.i[t+e]*3;return near(b.p[v],b.p[v+2]).d>(onPath(b.p[v],b.p[v+2]).d<3?1.1:2.2)})});const g=b.geo();g.computeVertexNormals();bags.push(g)}
// ---------- fallen rocks at the waterline ----------
const rocks=[]
{const ico=new THREE.IcosahedronGeometry(1,14),ip=ico.attributes.position,b=new Bag()
 const put=(x,z,r,sy,yy)=>{const o=R()*90;if(z<-30&&(x-15)/(-6-z)>.20)return;rocks.push([x,z,r]);for(let i=0;i<ip.count;i++){const a=ip.getX(i),h=ip.getY(i),c=ip.getZ(i),d=1+fbm(a*1.1+o,h*1.1,c*1.1,4)*.95+(ridge(a*2+o,h*2,c*2,3)-.6)*.32;b.v(x+a*r*d,yy+h*r*sy*d,z+c*r*d,0,1,0,1,1,1,0);b.i.push(b.p.length/3-1)}}
 for(let i=0;i<74;i++){const f=Math.floor(RR(.10,.62)*CN),c=coast[f],o=RR(.5,6.5)*(1+.6*sm(20,40,c.x)),r=RR(.35,1.5)*(R()<.15?1.7:1);put(c.x+c.nx*o,c.z+c.nz*o,r,RR(.45,.8),RR(-.35,.25)*r)}
 for(const[x,z,r]of[[35.6,-96,1.5],[36.8,-93.6,.8],[33.6,-90,1.2],[29.5,-84.6,1.3]])put(x,z,r,.55,.05*r)
 for(const[x,z,r,y]of[[-4,-84.9,1.9,7.5],[-2.2,-84.5,1.7,7.5],[-5.8,-85.2,1.7,7.3],[-.5,-84.4,1.6,7.4],[1.2,-84.6,1.5,7.3],[-7.4,-86.0,1.5,6.9]]){put(x,z,r,.75,y);rocks.pop()}
 const g=b.geo();g.deleteAttribute('normal');const m=new Map(),pos=g.attributes.position,idx=[];/* weld */for(let i=0;i<pos.count;i++){const k=pos.getX(i).toFixed(3)+','+pos.getY(i).toFixed(3)+','+pos.getZ(i).toFixed(3);if(!m.has(k))m.set(k,i);idx.push(m.get(k))}g.setIndex(idx);g.computeVertexNormals();bags.push(g)}
// ---------- low sea-grape and scrub, leaf by leaf ----------
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
{const b=new Bag();let n=0
 const bush=(x,z,r,h,tint)=>{const y0=groundY(x,z)-.35,dC=Math.min(Math.hypot(x+3.5,z+83.6),Math.hypot(x+2.7,z+91.3)-1),cl=sm(17,7,dC),L=Math.floor((210+r*r*150)*(1+6*cl)),big=R()<.35*(1-cl*.4),kS=1-.68*cl
  for(let i=0;i<L;i++){const a=R()*6.283,e=Math.acos(1-R()*1.15),q=Math.pow(R(),.35),dx=Math.sin(e)*Math.cos(a),dy=Math.cos(e),dz=Math.sin(e)*Math.sin(a),lump=1+.38*N(dx*2.2+x,dy*2.2,dz*2.2+z)
   const cx=x+dx*r*q*lump,cy=y0+Math.max(.05,dy)*h*q*lump,cz=z+dz*r*q*lump,s=kS*(big?RR(.12,.22):RR(.07,.15)),nn=V(dx+RR(-.7,.7),dy*1.1+RR(-.4,.9),dz+RR(-.7,.7)).normalize(),t=V(RR(-1,1),RR(-.5,.8),RR(-1,1)).cross(nn).normalize(),u=nn.clone().cross(t)
   const g=tint*RR(.62,1.25),c=[.150*g+RR(0,.05),.205*g,.075*g],sw=.10*q,el=big?1.05:2.1
   const A=b.v(cx-t.x*s*el,cy-t.y*s*el,cz-t.z*s*el,nn.x,nn.y,nn.z,...c,1,sw),B=b.v(cx+u.x*s*.6,cy+u.y*s*.6,cz+u.z*s*.6,nn.x,nn.y,nn.z,...c,1,sw),C=b.v(cx+t.x*s*el,cy+t.y*s*el,cz+t.z*s*el,nn.x,nn.y,nn.z,...c,1,sw),D=b.v(cx-u.x*s*.6,cy-u.y*s*.6,cz-u.z*s*.6,nn.x,nn.y,nn.z,...c,1,sw);b.i.push(A,B,C,A,C,D)}n++}
 for(let i=0;i<8000&&n<2300;i++){const x=RR(-72,30),z=RR(-14,-128),{d}=near(x,z);const lim=1.6+3.2*(fbm(x*.12,7,z*.12,3)+.5)+4*sm(22,38,x);if(d<lim||d>30)continue;if(Math.hypot(x-TX,z-TZ)<R0+1.5)continue;const pp=onPath(x,z);if(onLand(x,z,.9)||pp.d<2.5||low(x,z).d<2.9||Math.hypot(x-DOOR[0]-.3,z-DOOR[1]-1)<2.9||(pp.d<3.4&&R()<.45)||Math.hypot(x+3.5,z+83.6)<2.6)continue
  if(R()>1.1-.03*d)continue;const tall=sm(2,14,d)*sm(40,14,x)*sm(1.5,6.5,pp.d)*sm(R0+1.5,R0+7,Math.hypot(x-TX,z-TZ));bush(x,z,RR(.7,1.5)+tall*.7,RR(.6,1.2)+tall*RR(.6,2.0),RR(.75,1.2))}
 window.bushes=n;bags.push(b.geo())}
// ---------- coconut palms ----------
{const b=new Bag()
 const palm=(x,z,h,lx,lz,sc=1,y0=null)=>{const base=V(x,(y0??groundY(x,z))-.4,z),top=V(x+lx,base.y+h,z+lz),mid=base.clone().lerp(top,.5).add(V(-lx*.28,0,-lz*.28)),cv=new THREE.QuadraticBezierCurve3(base,mid,top)
  const SEG=26,RAD=8;for(let i=0;i<=SEG;i++){const t=i/SEG,p=cv.getPoint(t),r=(lerp(.24,.12,Math.pow(t,.6))+.16*Math.exp(-t*14)+(i%2)*.012)*sc;for(let j=0;j<=RAD;j++){const a=j/RAD*6.283;b.v(p.x+Math.cos(a)*r,p.y,p.z+Math.sin(a)*r,Math.cos(a),0,Math.sin(a),.34,.30,.25,6,.18*t*t)}}
  const o=b.p.length/3-(SEG+1)*(RAD+1);for(let i=0;i<SEG;i++)for(let j=0;j<RAD;j++){const a=o+i*(RAD+1)+j,c=a+RAD+1;b.i.push(a,c,a+1,a+1,c,c+1)}
  const NF=Math.floor(RR(21,28));for(let f=0;f<NF;f++){const age=f/NF,az=f*2.39996+RR(-.25,.25),el=lerp(1.35,-.55,Math.pow(age,.85))+RR(-.12,.12),len=RR(3.3,4.5)*sc*(age<.12?.7:1),dry=age>.93?1:0
   let p=top.clone(),dir=V(Math.cos(az)*Math.cos(el)+.34,Math.sin(el),Math.sin(az)*Math.cos(el)*.95).normalize();const M=30,st=len/M;const pts=[],dirs=[];for(let i=0;i<=M;i++){pts.push(p.clone());dirs.push(dir.clone());p.addScaledVector(dir,st);dir.y-=(.030+.045*(i/M))*(1+.3*R());dir.x+=.010;dir.normalize()}
   const tw=RR(-.5,.5),col=dry?[.33,.25,.13]:[.155*RR(.8,1.25),.225*RR(.85,1.15),.075]
   // the rib
   for(let i=0;i<M;i++){const q=pts[i],q2=pts[i+1],r=lerp(.035,.008,i/M)*sc,A=b.v(q.x,q.y+r,q.z,0,1,0,col[0]*1.5,col[1]*1.25,col[2]*1.3,1,.25+.75*i/M),B=b.v(q.x,q.y-r,q.z,0,1,0,...col,1,.25+.75*i/M),C=b.v(q2.x,q2.y+r,q2.z,0,1,0,col[0]*1.5,col[1]*1.25,col[2]*1.3,1,.25+.75*(i+1)/M);b.i.push(A,B,C)}
   const LN=62;for(let k=3;k<LN;k++){const t=k/LN,fi=t*M,i=Math.min(M-1,fi|0),q=pts[i].clone().lerp(pts[i+1],fi-i),d=dirs[i],side=d.clone().cross(V(0,1,0)).normalize(),up=side.clone().cross(d);side.applyAxisAngle(d,tw*t);if(R()<.05)continue
    for(const s of[-1,1]){const L=(.30+.75*Math.sin(Math.PI*Math.pow(t,.75)))*.92*sc*RR(.8,1.1),ld=d.clone().multiplyScalar(.62+.5*t).addScaledVector(side,s).addScaledVector(up,.22).normalize(),w=.034*sc,nn=up.clone().addScaledVector(side,s*.55).normalize(),wv=ld.clone().cross(nn).normalize()
     const m=q.clone().addScaledVector(ld,L*.5);m.y-=.10*L;const e=q.clone().addScaledVector(ld,L*.92);e.y-=(.34+.25*R())*L;e.x+=.08*L;const g=RR(.75,1.25),c=[col[0]*g,col[1]*g,col[2]*g],sw=.25+.75*t
     const A=b.v(q.x,q.y,q.z,nn.x,nn.y,nn.z,...c,1,sw),B=b.v(m.x+wv.x*w,m.y+wv.y*w,m.z+wv.z*w,nn.x,nn.y,nn.z,...c,1,sw),C=b.v(m.x-wv.x*w,m.y-wv.y*w,m.z-wv.z*w,nn.x,nn.y,nn.z,...c,1,sw),D=b.v(e.x,e.y,e.z,nn.x,nn.y,nn.z,...c,1,sw+.05);b.i.push(A,B,C,B,D,C)}}}
  for(let i=0;i<7;i++){const a=R()*6.28,c=top.clone().add(V(Math.cos(a)*.22,-.25,Math.sin(a)*.22));const o=b.p.length/3;for(let u=0;u<=6;u++)for(let v=0;v<=6;v++){const A=u/6*6.283,E=v/6*3.1416,X=Math.sin(E)*Math.cos(A),Y=Math.cos(E),Z=Math.sin(E)*Math.sin(A);b.v(c.x+X*.14,c.y+Y*.17,c.z+Z*.14,X,Y,Z,.20,.17,.07,6,.2)}for(let u=0;u<6;u++)for(let v=0;v<6;v++){const a=o+u*7+v;b.i.push(a,a+7,a+1,a+1,a+7,a+8)}}}
 const L=[[-7.5,-99,9.6,-1.2,.6],[-10.8,-97,7.4,-1.7,1],[-12.2,-104,10.6,.3,0],[-16.5,-101,6.4,-1.9,.8],[-20.5,-104,7.9,-.9,.2],[-25,-103,5.0,-1.5,.6],[6.8,-97,7.2,1.0,.6],[9.4,-104,11.2,1.2,0],[12.6,-98,8.4,.5,.7],[16.4,-103,9.8,1.8,.2],[19.5,-95,6.6,.9,.6],[23.6,-101,10.6,-.6,.4],[28,-97,8.0,1.4,.4],[31,-105,11.4,.8,0],[35.5,-95,7.4,-.9,.6],[39,-100,10.2,1.5,0],[45,-94,8.6,.7,.5],[49,-101,11.5,1.2,0],[54,-92,7.6,-.4,.6],[59,-97,10,1.4,0],[66,-92,9,.8,0],[73,-95,11,1,0],[80,-90,8,1,0],[-4.6,-110,8.4,-1,0],[4.2,-112,9.2,1.4,0],[-15,-111,9.0,-.8,0],[-29.5,-107,6.2,-1.1,0]]
 L.concat([[14,-99,6.5,1,.3],[18,-95,8.2,-1.2,.4],[24,-91,6,1.3,.5],[31,-88,7,-.8,.5],[36,-82,6.2,1,.6],[29,-79,4.6,.8,.5],[-8.5,-95,4.4,1.1,.5],[-14,-93,5.4,1.4,.4],[-18.5,-98,8.6,1.2,.2],[-23,-95,5.2,1,.4],[38,-74,4.4,.7,.5]]).map(([x,z,h,a,c])=>[-x,z,h,Math.abs(a)*.9+.3,c]).filter(([x,z])=>x<32&&near(x,z).d>3.5&&Math.hypot(x-TX,z-TZ)>R0+2.2&&!onLand(x,z,1.6)).forEach(([x,z,h,a,c])=>palm(x,z,h,a,c,RR(.86,1.06)))
 // small thatch palms in the scrub
 for(let i=0;i<46;i++){const x=RR(-66,34),z=RR(-24,-108),{d}=near(x,z);if(d<5||Math.hypot(x-TX,z-TZ)<6||onPath(x,z).d<3.4)continue;palm(x,z,RR(1.3,3.0),RR(-.4,.4),RR(-.2,.4),RR(.36,.5))}
 bags.push(b.geo())}
// ---------- the tower ----------
{const b=new Bag(),lathe=(pts,seg,col,kind,sq)=>{const o=b.p.length/3,m=pts.length;for(let i=0;i<=seg;i++){const a=i/seg*6.283185;for(let j=0;j<m;j++){const[r,y]=pts[j],p0=pts[Math.max(0,j-1)],p1=pts[Math.min(m-1,j+1)],dx=p1[1]-p0[1],dy=-(p1[0]-p0[0]),l=Math.hypot(dx,dy)||1;b.v(TX+Math.cos(a)*r,TY+y,TZ+Math.sin(a)*r,Math.cos(a)*dx/l,dy/l,Math.sin(a)*dx/l,...(typeof col==='function'?col(y):col),kind)}}
  for(let i=0;i<seg;i++)for(let j=0;j<m-1;j++){const a=o+i*m+j,c=a+m;b.i.push(a,a+1,c,c,a+1,c+1)}}
 const room=(pts,seg,c,kind)=>{const n0=b.p.length;lathe(pts,seg,c,kind);for(let i=n0;i<b.p.length;i+=3){b.p[i]+=OX-TX;b.p[i+2]+=OZ-TZ}}
 const ring=(r,y,h,w,col,kind)=>{const P=(a,c)=>lathe([a,c],72,col,kind);P([r,y],[r,y+h]);P([r,y+h],[r-w,y+h]);P([r-w,y],[r,y])}
 const white=[.80,.77,.70],black=[.045,.047,.05],SH=38.4,rad=y=>R0-2.15*Math.pow(clamp(y/44.1),.86)+.35*Math.exp(-y*1.6)
 const bands=y=>y<17.0?white:y<27.5?black:y<34.0?white:y<38.0?black:white
 const dirA=[Math.cos(DA),Math.sin(DA)],sideA=[-Math.sin(DA),Math.cos(DA)]
 const col=[];for(let i=0;i<=700;i++){const y=i/700*SH;col.push([rad(y),y])}lathe(col,420,bands,9)
 ring(R0+.43,-.9,1.15,.8,[.62,.59,.52],2)
 // stone string courses where the bands meet, and the corbelled gallery
 for(const y of[17.0,27.5,34.0])ring(rad(y)+.10,y-.16,.32,.3,[.62,.59,.52],2)
 const RG=8.25;lathe([[6.45,38.0],[6.68,38.2],[6.68,38.5],[6.95,38.95],[7.6,39.55],[7.95,39.85],[8.05,40.1]],160,white,2);ring(RG,40.1,.34,8.0,black,3)
 for(let i=0;i<34;i++){const a=i/34*6.283,ca=Math.cos(a),sa=Math.sin(a);box(TX+ca*7.2,TY+39.3,TZ+sa*7.2,.36,1.25,1.25,a,[.70,.67,.60],2)}
 function box(x,y,z,w,h,d,a,c,kind){const ca=Math.cos(a),sa=Math.sin(a);for(const[nx,ny,nz]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const u=Math.abs(ny)?[1,0,0]:[0,1,0],v=[ny*u[2]-nz*u[1],nz*u[0]-nx*u[2],nx*u[1]-ny*u[0]],q=[];for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const X=(nx+u[0]*s+v[0]*t)*d/2,Y=(ny+u[1]*s+v[1]*t)*h/2,Z=(nz+u[2]*s+v[2]*t)*w/2;q.push(b.v(x+X*ca-Z*sa,y+Y,z+X*sa+Z*ca,nx*ca-nz*sa,ny,nx*sa+nz*ca,...c,kind))}b.i.push(q[0],q[1],q[2],q[0],q[2],q[3])}}
 // rail, at the height of a person's waist
 for(let i=0;i<64;i++){const a=i/64*6.283;box(TX+Math.cos(a)*8.1,TY+40.99,TZ+Math.sin(a)*8.1,.07,1.12,.07,a,black,3)}
 for(const y of[40.75,41.13,41.51])lathe([[8.14,y],[8.14,y+.07],[8.07,y+.07],[8.07,y]],160,black,3)
 // the lamp room: a low white wall, tall glass all round with thin bars, the great lens inside, a domed roof
 lathe([[5.05,40.2],[5.0,41.7],[5.22,41.8],[5.22,42.05],[4.3,42.05]],120,white,2);lathe([[4.9,42.0],[0,42.0]],64,[.5,.46,.38],3)
 {const p=[[.4,43.6]];for(let i=0;i<=96;i++){const y=lerp(43.7,48.9,i/96),m=Math.abs(i/96-.5)*2,ba=lerp(1.75,1.10,m*m);p.push([ba+(i%2?.07:0)*(m>.14?1:0),y])}p.push([.4,49.0]);lathe(p,96,[.80,.84,.78],4);lathe([[1.3,42.0],[1.2,42.5],[.6,42.8],[.55,43.6]],40,black,3)}
 const LG=4.85;for(let i=0;i<18;i++){const a=(i+.5)/18*6.283;box(TX+Math.cos(a)*LG,TY+46.25,TZ+Math.sin(a)*LG,.10,8.5,.13,a,black,3)}
 for(const y of[44.1,46.2,48.3])lathe([[LG+.05,y],[LG+.05,y+.08],[LG-.05,y+.08]],96,black,3)
 const dome=[[4.7,50.4],[5.45,50.45],[5.5,50.75],[5.05,50.95]];for(let i=0;i<=28;i++){const a=i/28*1.45;dome.push([4.95*Math.cos(a),51.0+3.75*Math.sin(a)])}lathe(dome,144,[.07,.072,.075],3)
 for(let i=0;i<18;i++){const a=(i+.5)/18*6.283;for(let q=0;q<10;q++){const t=(q+.5)/10*1.4;box(TX+Math.cos(a)*4.95*Math.cos(t),TY+51.05+3.75*Math.sin(t),TZ+Math.sin(a)*4.95*Math.cos(t),.10,.62,.12,a,[.05,.052,.055],3)}}
 lathe([[.62,54.6],[.74,54.8],[.6,55.0],[.7,55.15],[.7,55.4],[.45,55.65],[.09,55.8],[.05,56.8],[0,56.85]],24,[.07,.072,.075],3)
 // windows and the door face the sea; stone sills
 const win=(y,a,w,h)=>{const r=rad(y)+.01;box(TX+Math.cos(a)*r,TY+y,TZ+Math.sin(a)*r,w,h,.16,a,[.02,.022,.025],3);box(TX+Math.cos(a)*(r+.05),TY+y-h/2-.06,TZ+Math.sin(a)*(r+.05),w+.3,.12,.3,a,[.62,.6,.54],2);box(TX+Math.cos(a)*(r+.03),TY+y+h/2+.05,TZ+Math.sin(a)*(r+.03),w+.24,.10,.24,a,[.62,.6,.54],2);box(TX+Math.cos(a)*(r+.09),TY+y,TZ+Math.sin(a)*(r+.09),.05,h,.05,a,[.5,.48,.42],2)}
 for(const[y,a]of[[13.4,1.95],[22.2,1.95],[31.0,1.95],[7.6,.98],[12.6,.92],[20.2,.86],[30.2,.80]])win(y,a,.72,1.25)
 // inside: a round room of old plaster, and a stone floor
 { room([[0,.02],[2.95,.02]],96,[.50,.46,.39],8);room([[2.95,.02],[2.95,5.7],[2.25,5.9],[2.25,10.0]],160,[.74,.69,.60],10);room([[2.25,10.0],[0,10.0]],48,[.30,.20,.12],8)}
 const at=(r,s,y)=>[OX+dirA[0]*r+sideA[0]*s,TY+y,OZ+dirA[1]*r+sideA[1]*s]
 // a strip of stone or wood that follows a line in the plane of the door (s across, y up), from depth r0 to r1, w wide
 const trim=(pts,r0,r1,w,c,kind,closed)=>{const n=pts.length,o=[];for(let i=0;i<n;i++){const p=pts[i],a=pts[closed?(i-1+n)%n:Math.max(0,i-1)],d=pts[closed?(i+1)%n:Math.min(n-1,i+1)],l=Math.hypot(d[0]-a[0],d[1]-a[1])||1,nx=(d[1]-a[1])/l,ny=-(d[0]-a[0])/l;o.push([p,[p[0]+nx*w,p[1]+ny*w],[nx,ny]])}
  const m=closed?n:n-1;for(let i=0;i<m;i++){const A=o[i],B=o[(i+1)%n];const q4=(P1,P2,P3,P4,nn)=>{const v=[P1,P2,P3,P4].map(p=>b.v(...p,...nn,...c,kind));b.i.push(v[0],v[1],v[2],v[0],v[2],v[3])},N3=(s,y,r=0)=>[dirA[0]*r+sideA[0]*s,y,dirA[1]*r+sideA[1]*s]
   q4(at(r1,...A[0]),at(r1,...B[0]),at(r1,...B[1]),at(r1,...A[1]),N3(0,0,1));q4(at(r0,...A[0]),at(r0,...B[0]),at(r0,...B[1]),at(r0,...A[1]),N3(0,0,-1));q4(at(r0,...A[0]),at(r1,...A[0]),at(r1,...B[0]),at(r0,...B[0]),N3(-A[2][0],-A[2][1]));q4(at(r0,...A[1]),at(r1,...A[1]),at(r1,...B[1]),at(r0,...B[1]),N3(...A[2]))}}
 const arch=(hw,h)=>{const p=[[hw,0],[hw,h-hw]];for(let i=1;i<24;i++){const a=i/24*3.14159;p.push([Math.cos(a)*hw,h-hw+Math.sin(a)*hw])}p.push([-hw,h-hw],[-hw,0]);return p}
 // two orders of dressed stone, one stepped behind the other, with imposts, feet and a keystone
 {const st=[.66,.62,.54],st2=[.62,.585,.51];trim(arch(HW,DH),2.70,4.16,.42,st,2);trim(arch(HW+.42,DH+.42),3.0,3.90,.36,st2,2)
  for(const q of[-1,1]){const s=q*(HW+.40);box(...at(3.62,s,DH-HW),.98,.24,1.24,DA,st2,2);box(...at(3.62,s,.22),1.0,.44,1.26,DA,st2,2)}
  box(...at(3.68,0,DH+.27),.54,.74,1.12,DA,st,2)}
 // the round window over the door: their own window, ring and six spokes
 {const circ=(r)=>Array.from({length:72},(_,i)=>[Math.cos(i/72*6.28318)*r,WY+Math.sin(i/72*6.28318)*r]);trim(circ(.80),2.30,3.12,.175,[.66,.62,.54],2,1);trim(circ(.715),2.86,3.01,.09,[.27,.125,.055],11,1);trim(circ(.37),2.86,3.0,.072,[.27,.125,.055],11,1)
  for(const a of[90,28,-28,-90,-152,152]){const r=a*Math.PI/180;trim([[Math.cos(r)*.43,WY+Math.sin(r)*.43],[Math.cos(r)*.73,WY+Math.sin(r)*.73]],2.86,2.99,.062,[.27,.125,.055],11)}}
 // steps of rough limestone
 {const N=33,dx=PS[0]-LB[0],dz=PS[1]-LB[1],a=Math.atan2(dz,dx);ROUGH=.55;for(let i=0;i<N;i++){const t=(i+.5)/N;slab(LB[0]+dx*t,lerp(LBY,PSY,t)-.26,LB[1]+dz*t,RR(3.35,3.75),.62,Math.hypot(dx,dz)/N*1.34,a+RR(-.025,.025))}ROUGH=1}
 const NSt=15;ROUGH=.55;for(let i=0;i<NSt;i++){const t=(i+.5)/NSt,dx=PE[0]-PS[0],dz=PE[1]-PS[1],x=PS[0]+dx*t+0,z=PS[1]+dz*t,y=lerp(PSY,TY,t),a=Math.atan2(dz,dx)+RR(-.03,.03);slab(x,y-.26,z,RR(3.35,3.75),.60,Math.hypot(dx,dz)/NSt*1.28,a)}ROUGH=1;
 // the landing: broad level slabs, one low sill at the door
 ROUGH=.2;{const rows=[[3.2,1.7],[4.9,1.65],[6.55,1.65],[8.2,1.62]];rows.forEach(([r0,d],i)=>{let s=-LW;const ws=i%2?[2.3,2.9,2.7,2.5]:[2.9,2.2,3.0,2.3];for(const w of ws){slab(...at(r0+d/2,s+w/2,-.20),w*.988,.40,d*.982,DA);s+=w}})}
 slab(...at(3.55,0,-.06),3.3,.30,1.0,DA);ROUGH=1
 function slab(x,y,z,w,h,d,a){const o=b.p.length/3,n=56,ca=Math.cos(a),sa=Math.sin(a),sd=R()*50,V3=(u,v)=>{let X=u,Z=v;const e=Math.max(Math.abs(u),Math.abs(v)),drop=sm(ROUGH<1?.978:.93,1,e)*(ROUGH<1?.12:1);const wob=1+N(u*2+sd,v*2,1)*.13*ROUGH*(ROUGH<1?.25:1);const side=ROUGH<1&&e>.99999;return[X*d/2*wob,h/2-(side?h*.98:0)-drop*drop*h*1.2+(N(u*3+sd,v*3,4)*.05+fbm(u*8+sd,v*8,2,4)*.05*(1-drop))*ROUGH,Z*w/2*wob]};for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const f=t=>{const s=t*2-1;const g=Math.pow(Math.abs(s),.55),q=Math.round(Math.min(t,1-t)*n);return Math.sign(s)*(ROUGH<1&&q<3&&q?[0,.9996,.9985][q]:g)},p=V3(f(i/n),f(j/n));const e=.01,nn=[0,1,0],s=Math.max(Math.abs(f(i/n)),Math.abs(f(j/n)));if(s>(ROUGH<1?.9993:.985)){const q=Math.abs(f(i/n))>Math.abs(f(j/n));nn[0]=q?Math.sign(i-n/2):0;nn[2]=q?0:Math.sign(j-n/2);nn[1]=.25}b.v(x+p[0]*ca-p[2]*sa,y+p[1],z+p[0]*sa+p[2]*ca,nn[0]*ca-nn[2]*sa,nn[1],nn[0]*sa+nn[2]*ca,1,1,1,12)}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const q=o+i*(n+1)+j,c=q+n+1;b.i.push(q,q+1,c,c,q+1,c+1)}}
 bags.push(b.geo())}
// ---------- what round 2 adds: a sand cove, a wall of stacked limestone, a stair inside ----------
const sandY=(x,z)=>{const m=Math.exp(-(((x+2.5)/11)**2+((z+75)/8.5)**2));if(m<.05)return -9;const d=-near(x,z).d;return lerp(-2.4,1.55-.15*d+N(x*.35,4,z*.35)*.16,sm(.10,.55,m))}
{const b=new Bag(),n=110;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=lerp(-20,18,i/n),z=lerp(-86,-54,j/n);b.v(x,Math.max(-3,sandY(x,z)),z,0,1,0,.66,.56,.41,16)}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,c=a+n+1;b.i.push(a,c,a+1,a+1,c,c+1)}const g=b.geo();g.computeVertexNormals();bags.push(g)}
// one squared, hand-cut block
const block=(b,x,y,z,w,h,d,a,sd)=>{const n=7,ca=Math.cos(a),sa=Math.sin(a),f=t=>{const s=t*2-1;return Math.sign(s)*(1-Math.pow(1-Math.abs(s),1.8))};for(const[u,v,q]of[[0,1,2],[1,2,0],[2,0,1]])for(const sg of[-1,1]){const o=b.p.length/3;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const p=[0,0,0];p[u]=f(i/n);p[v]=f(j/n);p[q]=sg;const l=Math.pow(Math.abs(p[0])**9+Math.abs(p[1])**9+Math.abs(p[2])**9,1/9),k=(1+.10*N(p[0]*1.4+sd,p[1]*1.4,p[2]*1.4)+.05*N(p[0]*4+sd,p[1]*4,p[2]*4))/l,X=p[0]*w/2*k,Y=p[1]*h/2*k,Z=p[2]*d/2*k;b.v(x+X*ca-Z*sa,y+Y,z+X*sa+Z*ca,0,1,0,1,1,1,12)}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const e=o+i*(n+1)+j,c=e+n+1;sg>0?b.i.push(e,c,e+1,e+1,c,c+1):b.i.push(e,e+1,c,e+1,c+1,c)}}}
// inside, seen through the open door: the stair winding up the wall, and an arch in the far wall [taken out 26 Dec: the room inside is the church's own hall now, so the doorway shows only a warm floor and wall]
// the lantern the room is lit by [taken out 26 Dec: the room inside is the church's own hall now, so the doorway shows only a warm floor and wall]
// the landing's sides: rough courses of the same stone
{const b=new Bag(),c=Math.cos(DA),s=Math.sin(DA),P=(r,q)=>[OX+c*r-s*q,OZ+s*r+c*q];let sd=700;const run=(r0,q0,r1,q1)=>{const L=Math.hypot(r1-r0,q1-q0);for(let row=0;row<5;row++){let t=row%2*-.25;while(t<L){const len=RR(.55,1.05),m=(t+len/2)/L,[x,z]=P(lerp(r0,r1,m),lerp(q0,q1,m)),[x0,z0]=P(r0,q0),[x1,z1]=P(r1,q1);block(b,x,TY-.52-row*.36,z,len*1.01,.37,.55+RR(-.04,.05),Math.atan2(z1-z0,x1-x0)+RR(-.02,.02),sd+=2.3);t+=len}}}
 run(3.6,-LW+.1,LR,-LW+.1);run(3.6,LW-.1,LR,LW-.1);run(LR-.1,-LW,LR-.1,LW);const g=b.geo();g.computeVertexNormals();bags.push(g)}

// the long stair's two walls: courses of the same hand-cut stone, climbing with it to the landing. Small lamps stand in them, by twos, to light the way up
const STEPS=[[LB,LBY,PS,PSY],[PS,PSY,PE,TY]],LAMPS=[]
{const b=new Bag();let sd=1400;STEPS.forEach(([A,ya,Z,yz],n)=>{const dx=Z[0]-A[0],dz=Z[1]-A[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l,T1=n?.90:1.01;for(const q of[-1,1])for(let row=0;row<12;row++){let t=row%2*.03-.02;while(t<T1){const len=RR(.42,.86)/l,m=t+len/2,y=lerp(ya,yz,m)-2.91+row*.29,cap=row===11;block(b,A[0]+dx*m+nx*2.12*q,y,A[1]+dz*m+nz*2.12*q,len*l*1.03,cap?.20:.295,(cap?.62:.52)+RR(-.04,.05),Math.atan2(dz,dx)+RR(-.03,.03),sd+=2.9);t+=len}}
  for(const t of n?[.42]:[.14,.42,.70,.97])for(const q of[-1,1])LAMPS.push([A[0]+dx*t+nx*2.12*q,lerp(ya,yz,t)+.62,A[1]+dz*t+nz*2.12*q])})
 // a solid backing under the treads, so nothing shows between them
 for(const[A,ya,Z,yz]of STEPS){const dx=Z[0]-A[0],dz=Z[1]-A[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l,o=b.p.length/3;for(let i=0;i<=20;i++)for(let j=0;j<=6;j++){const t=lerp(-.02,1.02,i/20),q=lerp(-2.2,2.2,j/6);b.v(A[0]+dx*t+nx*q,lerp(ya,yz,t)-.36,A[1]+dz*t+nz*q,0,1,0,1,1,1,12)}for(let i=0;i<20;i++)for(let j=0;j<6;j++){const e=o+i*7+j,c=e+7;b.i.push(e,e+1,c,e+1,c+1,c)}}
 const g=b.geo();g.computeVertexNormals();bags.push(g)
 const k=new Bag(),bx=(x,y,z,w,h,d,c,kind)=>{for(const[u,v,q]of[[0,1,2],[1,2,0],[2,0,1]])for(const g of[-1,1]){const o=k.p.length/3;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0],m=[0,0,0];p[u]=i;p[v]=j;p[q]=g;m[q]=g;k.v(x+p[0]*w/2,y+p[1]*h/2,z+p[2]*d/2,...m,...c,kind)}g>0?k.i.push(o,o+1,o+2,o,o+2,o+3):k.i.push(o,o+2,o+1,o,o+3,o+2)}}
 for(const[x,y,z]of LAMPS){bx(x,y-.17,z,.22,.05,.22,[.05,.045,.04],3);bx(x,y+.19,z,.24,.05,.24,[.05,.045,.04],3);bx(x,y+.24,z,.12,.05,.12,[.05,.045,.04],3);for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]])bx(x+a*.095,y,z+c*.095,.018,.32,.018,[.05,.045,.04],3);bx(x,y-.02,z,.10,.22,.10,[1,.8,.5],15)}
 bags.push(k.geo())}
const CUT=`bool cut(vec3 W){vec2 d=vec2(${(PS[0]-LB[0]).toFixed(4)},${(PS[1]-LB[1]).toFixed(4)}),p=W.xz-vec2(${LB[0].toFixed(4)},${LB[1].toFixed(4)});float t=dot(p,d)/dot(d,d),r=(p.x*d.y-p.y*d.x)/length(d),s=abs(r);float l=mix(${LBY.toFixed(3)},${PSY.toFixed(3)},t);return t>-.03&&t<1.10&&((s<2.05&&W.y>l-.62)||((r<0.?s<5.5:s<3.9&&t>.66)&&t<1.04&&W.y>l+(r<0.?.10:.95)+.55*max(s-2.3,0.)));}`
// ---------- how the coast looks from above, so the sea knows how near the land is ----------
const SN=512,SX=[-130,90],SZ=[-20,-190],shore=new Float32Array(SN*SN)
for(let j=0;j<SN;j++)for(let i=0;i<SN;i++){const x=lerp(...SX,i/(SN-1)),z=lerp(...SZ,j/(SN-1));let d=-near(x,z).d-1.0;for(const[a,c,r]of rocks)if(r>.6)d=Math.min(d,Math.hypot(x-a,z-c)-r*.95);{const h=sandY(x,z);if(h>-3)d=Math.min(d,Math.max(0,-h/.13))}shore[j*SN+i]=Math.max(0,d)}
const shoreT=new THREE.DataTexture(shore,SN,SN,THREE.RedFormat,THREE.FloatType);shoreT.magFilter=shoreT.minFilter=THREE.LinearFilter;shoreT.needsUpdate=true
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.07+3.1;a*=.5;}return s;}`
const HOLE=`bool hole(vec3 p){vec2 d=vec2(${Math.cos(DA).toFixed(5)},${Math.sin(DA).toFixed(5)}),q=p.xz-vec2(0,-101);float r=dot(q,d),s=dot(q,vec2(-d.y,d.x)),y=p.y-11.6;if(r<2.)return false;float a=y<3.70?abs(s):length(vec2(s,y-3.70));return (y>.0&&a<1.50)||length(vec2(s,y-8.32))<.80;}`
export const FRAG0=''
const SKY=`float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hash2(vec2 p){float n=hash(p);return vec2(n,hash(p+n*91.7));}
vec3 lin(vec3 c){return c*c*(c*.305+.682)+c*.0125;}
// ---- the sky, by direction in the view (x across, y up, z=-1 ahead)
vec3 sky(vec2 t,float lod){float y=max(t.y,0.);float e=1.-exp(-y*3.1);vec3 c=mix(uHor,uMid,smoothstep(0.,.30,e));c=mix(c,uZen,smoothstep(.18,.95,e));
 vec2 s=t-uSun.xy;float g=exp(-length(s*vec2(.75,2.1))*2.1);c+=uGlow*(.62*exp(-length(s*vec2(.62,3.3))*3.0)+.42*exp(-y*15.)*exp(-abs(s.x)*.8));
 float dz=length(s*vec2(1.,1.12));c+=uSunC*(uSun.z>0.?smoothstep(.030,.024,dz)*3.2+.55*exp(-dz*22.)+.13*exp(-dz*6.):0.);
 vec4 q=textureLod(tCl,vec2(t.x/2.6+uCloudX,1.-clamp(y/.8,.004,.985)),lod);float a=smoothstep(.02,.95,q.b)*smoothstep(.80,.45,y*1.02)*smoothstep(-.005,.02,t.y);
 vec3 cl=uClA*(.55+.6*q.g)+uClL*q.r*q.r*(1.9*exp(-y*17.)+.006)*(.05+1.15*exp(-abs(s.x)*1.5))+uClH*q.g*q.g;cl=mix(cl,c,.55*exp(-y*9.)+.08);
 return mix(c,cl,a);}
vec3 stars(vec2 t){if(uStars<.01||t.y<0.)return vec3(0);vec3 c=vec3(0);vec2 r=mat2(.83,.56,-.56,.83)*t;
 float mw=exp(-pow((r.x*1.0+r.y*.38-.20)*3.6,2.));vec4 n=texture(tNo,r*.9+.2),m=texture(tNo,r*2.7);float mk=mw*smoothstep(.16,.80,n.r*.6+m.g*.4)*(1.-.75*smoothstep(.45,.75,m.r)*mw);c+=vec3(.55,.68,.80)*mk*.085+vec3(1.,.66,.40)*mk*mk*.17;
 for(int i=0;i<3;i++){float k=i==0?46.:i==1?95.:170.;vec2 g=r*k,f=fract(g)-.5,id=floor(g)+float(i)*77.;vec2 h=hash2(id);float th=(i==0?.945:i==1?.925:.90)-mw*.16-(i==0?0.:i==1?.10:.52)*mk;if(h.x>th){vec2 d=f-(vec2(h.y,fract(h.x*57.))-.5)*.7;float px=uS*k,s=max(px*.50,k*(i==0?.00080:.00062));float b=(h.x-th)/(1.-th);b=b*b*(i==0?2.6:i==1?1.3:.6);float tw=.78+.22*sin(uT*(1.2+h.y*2.5)+h.x*60.);c+=mix(vec3(1.,.86,.70),vec3(.78,.90,1.),h.y)*b*tw*exp(-dot(d,d)/(s*s))*min(1.,.0016/(uS*1.2)+.35);}}
 return c*uStars*smoothstep(.015,.22,t.y);}
float glint(vec2 sl,vec3 v,vec3 l,float s2){vec3 h=normalize(l+v);vec2 k=-h.xz/max(h.y,.02);vec2 d=k-sl;return exp(-dot(d,d)/(2.*s2))/(s2*12.566)/max(pow(h.y,4.),.05);}
`
{const g=new THREE.PlaneGeometry(30000,30000);g.rotateX(-Math.PI/2);const n=g.attributes.position.count;g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));const k=new Float32Array(n*2);for(let i=0;i<n;i++)k[i*2]=5;g.setAttribute('k',new THREE.Float32BufferAttribute(k,2));bags.push(g)}
// ---------- one frame of the film: the solid things first (many passes, each with its own sun, sky direction and moment), then sea, sky and light ----------
const Q=new URLSearchParams(location.search),W=+Q.get('w'),H=+Q.get('h'),asp=W/H,tall=asp<1
const re=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});re.setSize(W,H,false);const gl=re.getContext();gl.getExtension('OES_texture_float_linear');gl.getExtension('EXT_float_blend');document.body.append(re.domElement);re.autoClear=false;re.outputColorSpace=THREE.LinearSRGBColorSpace
const SM=4096,mkd=()=>new THREE.WebGLRenderTarget(SM,SM,{type:THREE.FloatType,format:THREE.RedFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),dA=mkd(),dB=mkd()
const U={L:{value:V(0,1,0)},M:{value:new THREE.Matrix4()},M2:{value:new THREE.Matrix4()},S:{value:dA.texture},S2:{value:dB.texture},sh:{value:shoreT},w:{value:V(0,0,0)},E:{value:V(0,0,0)},F:{value:V(0,0,-1)},IP:{value:1},mir:{value:0}}
let fr=`precision highp float;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;layout(location=3)out vec4 o3;in vec3 C,N,W;in vec2 K;uniform vec3 L,w;uniform mat4 M;uniform float sb,IP;uniform sampler2D S,sh;uniform vec3 E;uniform float FW;${NOISE}${HOLE}
 float lit(vec3 p){vec4 q=M*vec4(p,1.);vec3 s=q.xyz/q.w*.5+.5;if(any(lessThan(s.xy,vec2(0)))||any(greaterThan(s.xy,vec2(1))))return 1.;return step(s.z-sb,texture(S,s.xy).r);}
 float rockH(vec3 p){return fb(p*vec3(1.3,2.,1.3))*.55+fb(p*vec3(4.,5.5,4.))*.22-smoothstep(.55,.75,vn(p*3.3))*.10-smoothstep(.6,.8,vn(p*8.))*.05;}
 void main(){int k=int(K.x+.5);vec3 n=normalize(N),v=normalize(E-W),c=C;float em=0.,tr=0.;
  if((k==9||k==10)&&hole(W))discard;int k0=k;if(k==9)k=2;if(k==5){vec2 u=vec2((W.x+130.)/220.,(W.z+20.)/-170.);float d=any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1)))?60.:texture(sh,u).r;o0=vec4(0);o1=vec4(0);o2=vec4(0);o3=vec4(0,0,d,1);return;}
  if(!gl_FrontFacing&&(k==1||k==0||k==6||k==7))n=-n;
  if(dot(n,v)<-.15&&(k==0||k==8||k==10||k==12||k==11))n=-n;
  if(k==0){vec3 e=vec3(.05,0,0);float h=rockH(W);vec3 g=vec3(rockH(W+e.xyy)-h,rockH(W+e.yxy)-h,rockH(W+e.yyx)-h)/.05;n=normalize(n-(g-dot(g,n)*n)*.62);
   float a=fb(W*vec3(.35,.5,.35)),b=fb(W*vec3(.9,.25,.9)+7.),f=fb(W*3.1);c=mix(vec3(.50,.455,.375),vec3(.70,.655,.565),smoothstep(.3,.65,f));c=mix(c,vec3(.52,.40,.25),smoothstep(.5,.72,b)*.5);
   float crust=smoothstep(.42,.62,a+.16*smoothstep(2.,8.,W.y));c=mix(c,vec3(.225,.215,.195),crust*.62*(.5+.8*f));c*=.62+.55*smoothstep(.2,.55,h);
   float wet=1.-smoothstep(.25,1.5,W.y+(f-.5)*1.4);c=mix(c,c*vec3(.36,.36,.33),wet);c=mix(c,vec3(.16,.17,.09),(1.-smoothstep(.1,.8,W.y))*.5);}
  if(k==7)c*=.6+.8*fb(W*1.5);
  if(k==2||k==3){float ang=atan(W.z-(${TZ.toFixed(4)}),W.x-(${TX.toFixed(4)})),y=W.y-11.6;float streak=fb(vec3(ang*21.,y*.22,1.)),blot=fb(W*vec3(.8,.6,.8)),fine=fb(W*vec3(6.,4.,6.));
   if(k==2){float wh=step(.3,c.r);float run=smoothstep(.50,.74,streak)*(.35+.65*smoothstep(26.,44.,y)+.5*smoothstep(3.5,0.,y));c=mix(c,mix(vec3(.10,.10,.098),vec3(.40,.31,.21),wh),run*mix(.35,.55,wh));c*=mix(vec3(1.),vec3(.93,.90,.84),smoothstep(.35,.7,blot));c+=(1.-wh)*vec3(.075,.073,.068)*smoothstep(.40,.72,blot*.6+fine*.5);c*=.88+.22*fine;c=mix(c,vec3(.34,.32,.24),smoothstep(2.2,-.4,y+blot*2.)*.55*wh);
     float course=smoothstep(.0,.06,abs(fract(y/.62)-.5)-.44);n.y+=course*.16;vec3 e=vec3(.07,0,0);float h=fb(W*2.4);n=normalize(n-vec3(fb((W+e.xyy)*2.4)-h,fb((W+e.yxy)*2.4)-h,fb((W+e.yyx)*2.4)-h)*1.6);}
   else c+=vec3(.05,.035,.02)*smoothstep(.45,.7,fine);}
  if(k==4){em=1.;c*=.55+.5*max(dot(n,v),0.);}
  if(k==8||k==10){em=.5;float f=fb(W*vec3(2.,1.4,2.)),g=fb(W*9.);c*=.72+.42*f+.12*g;c=mix(c,c*vec3(.75,.70,.60),smoothstep(1.4,.0,W.y-11.6+f));vec3 e=vec3(.06,0,0);float h=fb(W*3.4);n=normalize(n-vec3(fb((W+e.xyy)*3.4)-h,fb((W+e.yxy)*3.4)-h,fb((W+e.yyx)*3.4)-h)*.55);}
  if(k==11){float g=fb(vec3(W.xz*14.,W.y*1.6).xzy);c*=.55+.95*g;}
  if(k==12){float f=fb(W*1.7),g=rockH(W*1.3);vec3 e=vec3(.03,0,0);vec3 gg=vec3(rockH((W+e.xyy)*1.3)-g,rockH((W+e.yxy)*1.3)-g,rockH((W+e.yyx)*1.3)-g)/.03;n=normalize(n-(gg-dot(gg,n)*n)*.16);c=mix(vec3(.46,.42,.35),vec3(.68,.63,.54),smoothstep(.3,.65,f))*(.55+.75*smoothstep(.15,.5,g));c=mix(c,vec3(.20,.21,.13),smoothstep(.55,.75,fb(W*2.6+9.))*.5);}
  if(k==1)tr=.55;
  float ind=0.;if(k==8||k==10||k==11||k==2){vec3 dp=vec3(-.95,13.2,-97.);vec3 q=dp-W;float dd=dot(q,q);if(length(W.xz-vec2(0,-101))<3.6)if(k0!=9)ind=(.11+1.7*max(dot(n,normalize(q)),0.)/(.8+dd*.32)+.05*fb(W*1.1));}
  float nl=dot(n,L),s=lit(W+normalize(N)*(k==1?.02:.07)*sign(dot(normalize(N),L)+1e-4)+L*.05);float li=max(nl,0.)*s;if(k==1)li=(max(nl,0.)*.75+max(-nl,0.)*tr+.12)*s;
  o0=vec4(c,1);o1=vec4(li*w+vec3(ind*IP,0,0),1);o2=vec4(n*.5+.5,em);o3=vec4((W.z-E.z)*FW,K.y,0,1);}`
const rp=(a,b)=>{if(!fr.includes(a))throw Error('shader text moved: '+a.slice(0,50));fr=fr.replace(a,b)}
rp('uniform float sb,IP;','uniform float IP,mir;uniform mat4 M2;uniform sampler2D S2;');rp('uniform vec3 E;uniform float FW;','uniform vec3 E,F;');
rp(fr.match(/ float lit\(vec3 p\)\{.*\n/)[0],` float lit(vec3 p){vec4 q=M2*vec4(p,1.);vec3 s=q.xyz/q.w*.5+.5;if(all(greaterThan(s.xy,vec2(.002)))&&all(lessThan(s.xy,vec2(.998))))return step(s.z-.00005,texture(S2,s.xy).r);q=M*vec4(p,1.);s=q.xyz/q.w*.5+.5;if(any(lessThan(s.xy,vec2(0)))||any(greaterThan(s.xy,vec2(1))))return 1.;return step(s.z-.00045,texture(S,s.xy).r);}
`)
rp('if((k==9||k==10)&&hole(W))discard;','if((k==9||k==10)&&hole(W))discard;if(mir>.5&&W.y<.02&&k!=5)discard;')
rp('if(k==5){','if(k==5&&mir>.5)discard;if(k==5){');rp('if(!gl_FrontFacing&&','if((gl_FrontFacing==(mir>.5))&&')
rp('n=normalize(n-(g-dot(g,n)*n)*.62);','n=normalize(n-(g-dot(g,n)*n)*.62);{vec3 e=vec3(.018,0,0),P=W*5.;float h=fb(P);vec3 g=vec3(fb(P+e.xyy*5.)-h,fb(P+e.yxy*5.)-h,fb(P+e.yyx*5.)-h)/.018;n=normalize(n-(g-dot(g,n)*n)*.10);c*=.62+.76*smoothstep(.22,.55,fb(W*9.));}')
rp('if(k==7)c*=.6+.8*fb(W*1.5);','if(k==7){float h=rockH(W*1.6),f=fb(W*1.5);vec3 e=vec3(.04,0,0);vec3 g=vec3(rockH((W+e.xyy)*1.6)-h,0.,rockH((W+e.yyx)*1.6)-h)/.04;n=normalize(n-(g-dot(g,n)*n)*.16);c=mix(vec3(.30,.26,.17),vec3(.55,.49,.38),smoothstep(.35,.62,fb(W*6.)))*(.55+.8*f);c=mix(c,vec3(.13,.16,.06),smoothstep(.45,.62,fb(W*.9+4.))*.75);}')
rp('if(k==1)tr=.55;',`if(k==1){tr=.55;em=.15;}
  if(k==12||(k==2&&K.x<2.5&&c.r>.25&&k0==2&&C.r<.72&&C.r>.5)){ // cut stone, seen from close by: joints, pits, grain
   vec2 dd=vec2(${Math.cos(DA).toFixed(5)},${Math.sin(DA).toFixed(5)}),qq=W.xz-vec2(0,-101);float s=dot(qq,vec2(-dd.y,dd.x)),y=W.y-11.6,rr=dot(qq,dd),jo=0.;
   if(k==2&&rr>2.8){float a=atan(y-3.70,s),wy=y-8.32;float g=y<3.70?abs(fract(y/.455+.02)-.5)*.455:abs(fract(a/.2244+.5)-.5)*.2244*length(vec2(s,y-3.70));if(length(vec2(s,wy))<.95)g=abs(fract(atan(wy,s)/.5236)-.5)*.5236*length(vec2(s,wy));jo=1.-smoothstep(.004,.017,(g-0.)+.006*(vn(W*30.)-.5));}
   float g1=fb(W*9.),g2=fb(W*38.),pit=smoothstep(.60,.80,vn(W*21.))*.7+smoothstep(.62,.8,vn(W*52.))*.6;vec3 e=vec3(.006,0,0);
   #define SH(p) (fb((p)*9.)*.030+fb((p)*38.)*.011-smoothstep(.60,.80,vn((p)*21.))*.010-smoothstep(.62,.8,vn((p)*52.))*.005)
   float h=SH(W);vec3 gr=vec3(SH(W+e.xyy)-h,SH(W+e.yxy)-h,SH(W+e.yyx)-h)/.006;n=normalize(n-(gr-dot(gr,n)*n)*(k==12?.38:.40));
   vec3 warm=mix(vec3(.60,.54,.43),vec3(.80,.74,.62),smoothstep(.25,.7,g1));c=k==12?mix(c,c*warm*1.75,.8):warm*.92;c*=(.78+.42*g2)*(1.-(k==12?.20:.32)*pit);c=mix(c,c*.28,jo*.85);if(k==12)c=mix(c,vec3(.15,.17,.08),smoothstep(.60,.78,fb(W*1.9+2.))*.55*(1.-.5*g2));}
  if(k==2&&k0==9&&c.r>.5){float g=fb(W*16.);vec3 e=vec3(.01,0,0);float h=fb(W*16.)*.02+fb(W*4.)*.05;vec3 gr=vec3(fb((W+e.xyy)*16.)*.02+fb((W+e.xyy)*4.)*.05-h,fb((W+e.yxy)*16.)*.02+fb((W+e.yxy)*4.)*.05-h,fb((W+e.yyx)*16.)*.02+fb((W+e.yyx)*4.)*.05-h)/.01;n=normalize(n-(gr-dot(gr,n)*n)*.7);c*=.88+.2*g;}
  if(k==13){float dE=length(W-E),st=1.-smoothstep(.62,.86,n.y+.10*(fb(W*.02)-.5));vec3 e=vec3(1.2+dE*.0015,0,0);float s=.030;
   float h=fb(W*vec3(s,s*2.2,s))*22.+fb(W*vec3(.11,.3,.11))*5.;vec3 g=vec3(fb((W+e.xyy)*vec3(s,s*2.2,s))*22.+fb((W+e.xyy)*vec3(.11,.3,.11))*5.-h,0.,fb((W+e.yyx)*vec3(s,s*2.2,s))*22.+fb((W+e.yyx)*vec3(.11,.3,.11))*5.-h)/e.x;n=normalize(n-(g-dot(g,n)*n)*.55);
   float bed=fb(vec3(W.x*.004,W.y*.13+fb(W*.012)*3.,W.z*.004)),f=fb(W*.21),p=fb(W*.055+3.);vec3 rock=mix(vec3(.50,.445,.36),vec3(.74,.68,.58),smoothstep(.3,.7,bed*.6+f*.4)),scr=mix(vec3(.13,.145,.075),vec3(.24,.215,.12),f);
   c=mix(mix(scr,vec3(.42,.36,.24),smoothstep(.5,.72,p)*.6),rock*.80,clamp(st*.85+smoothstep(.58,.74,f)*.35,0.,1.));c*=.50+.35*smoothstep(.35,.7,bed);c=mix(c,rock*1.05,smoothstep(7.,1.5,W.y+f*3.)*.8);}
  if(k==16){float f=fb(W*1.3),g=fb(W*14.);c*=.80+.22*f+.10*g;c=mix(c,c*vec3(.42,.42,.44),smoothstep(.42,.10,W.y+(f-.5)*.25));vec3 e=vec3(.05,0,0);float h=fb(W*2.6)*.10;n=normalize(n-vec3(fb((W+e.xyy)*2.6)*.10-h,0.,fb((W+e.yyx)*2.6)*.10-h)/.05*.5);}
  if(k==14){float f=fb(W*1.1),g=fb(W*7.);if(c.r>.5){c*=.86+.16*f+.05*g;c=mix(c,vec3(.45,.42,.33),smoothstep(.62,.80,f)*.25);}}`)
rp(' o0=vec4(c,1);',' if(k==15)em=.75;if(k>12)ind=0.;\n o0=vec4(c,1);');rp('o3=vec4((W.z-E.z)*FW,','o3=vec4(dot(W-E,F),')
const vs=`in vec3 color;in vec2 k;out vec3 C,N,W;out vec2 K;void main(){C=color;K=k;N=normal;W=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`
fr=fr.replace('void main(){',CUT+'\nvoid main(){');rp('int k0=k;','if((k==0||k==7||k==6)&&cut(W))discard;int k0=k;')
const mat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:U,vertexShader:vs,fragmentShader:fr})
const dmat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,vertexShader:`in vec2 k;out float z,q;out vec3 W;void main(){W=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);z=gl_Position.z*.5+.5;q=k.x;}`,fragmentShader:`precision highp float;in float z,q;in vec3 W;${HOLE}${CUT}out vec4 o;void main(){if((q<.5||(q>5.5&&q<7.5))&&cut(W))discard;if(((q>8.5&&q<9.5)||(q>9.5&&q<10.5))&&hole(W))discard;if(q>4.5&&q<5.5)discard;if(q>3.5&&q<4.5)discard;o=vec4(z,0,0,1);}`})
const sc=new THREE.Scene();bags.forEach(g=>{const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;sc.add(m)});bags.length=0
const mrt=(w,h,t)=>new THREE.WebGLMultipleRenderTargets(w,h,4,{type:t,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),tmp=mrt(W,H,THREE.HalfFloatType),acc=mrt(W,H,THREE.FloatType),rw=W>>1,rh=H>>1,tmpR=mrt(rw,rh,THREE.HalfFloatType),accR=mrt(rw,rh,THREE.FloatType)
const addM=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,uniforms:{a:{value:null},b:{value:null},c:{value:null},d:{value:null}},vertexShader:`void main(){gl_Position=vec4(position.xy,0,1);}`,fragmentShader:`precision highp float;uniform sampler2D a,b,c,d;layout(location=0)out vec4 A;layout(location=1)out vec4 B;layout(location=2)out vec4 C;layout(location=3)out vec4 D;void main(){ivec2 p=ivec2(gl_FragCoord.xy);A=texelFetch(a,p,0);B=texelFetch(b,p,0);C=texelFetch(c,p,0);D=texelFetch(d,p,0);}`})
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),addM);quad.frustumCulled=false;const qs=new THREE.Scene();qs.add(quad)
const tl=n=>new Promise((ok,no)=>new THREE.TextureLoader().load('/build/textures/'+n+'.jpg',t=>{t.flipY=false;t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(n==='clouds'||n==='shore')t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;ok(t)},undefined,no))
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)),v3=(h,k)=>{const a=hex(h);return V(a[0]*k,a[1]*k,a[2]*k)}
export const LOOK={uZen:v3('#0b2f38',.95),uMid:v3('#1f5a60',.80),uHor:v3('#a08a5c',.55),uGlow:v3('#ffa64e',.95),uSunC:v3('#ffb060',.30),uSun:V(.45,.004,0),uAmb:v3('#74a0a6',.62),uLow:v3('#f2bd86',.62),uHigh:V(0,0,0),uClA:v3('#0f3640',.46),uClL:v3('#ffab58',.95),uClH:v3('#ffd9b8',.0),uDeep:v3('#07333f',.62),uShal:v3('#2d9c94',.42),uWarm:V(1,.72,.38)}
const NUM={uStars:1.25,uExp:1.16,uLamp:1,uHaze:5200,uCalm:.80,uCloudX:.12,uT:3,uGl:1,uDeepn:.74,uFar:.55}
const LU={...Object.fromEntries(Object.entries(LOOK).map(([k,v])=>[k,{value:v}])),...Object.fromEntries(Object.entries(NUM).map(([k,v])=>[k,{value:v}])),R:{value:new THREE.Vector2(W,H)},hf:{value:new THREE.Vector2()},pan:{value:new THREE.Vector2()},jit:{value:new THREE.Vector2()},yaw:{value:0},uS:{value:1},uC:{value:V(0,0,0)},uB:{value:V(0,0,1)},uFlash:{value:0},IP:{value:1},rs:{value:1},uBeam:{value:1},gA:{value:acc.texture[0]},gB:{value:acc.texture[1]},gC:{value:acc.texture[2]},gD:{value:acc.texture[3]},rA:{value:accR.texture[0]},rB:{value:accR.texture[1]},tCl:{value:null},tWa:{value:null},tNo:{value:null},tSh:{value:null}}
const look=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:LU,vertexShader:`void main(){gl_Position=vec4(position.xy,0,1);}`,fragmentShader:`precision highp float;out vec4 o;
uniform float uDeepn,uFar;uniform vec2 R,hf,pan,jit;uniform float yaw,uS,uT,uStars,uExp,uLamp,uFlash,uHaze,uCalm,uCloudX,uGl,IP,rs,uBeam;uniform vec3 uC,uB,uSun,uZen,uMid,uHor,uGlow,uSunC,uAmb,uLow,uHigh,uClA,uClL,uClH,uDeep,uShal,uWarm;uniform sampler2D gA,gB,gC,gD,rA,rB,tCl,tWa,tNo,tSh;
const vec3 LAMP=vec3(${LAMP.map(v=>v.toFixed(4)).join()}),DR=vec3(-.93,14.0,-97.0),DO=vec3(-.2272,0.,.9738),GOLD=vec3(1.,.53,.20);
${SKY}
vec3 rY(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x*c-v.z*s,v.y,v.x*s+v.z*c);}
vec2 pl(vec3 d){return d.xy/max(-d.z,.22);}
vec3 lit3(vec3 c,vec3 l){return c*(uAmb*l.r+uLow*l.g+uHigh*l.b);}
void main(){vec2 fc=gl_FragCoord.xy+jit;vec2 t=(fc/R-.5)*2.*hf+pan;vec3 v=vec3(t,-1.),wd=rY(v,yaw);float vl=length(v);vec3 vn=wd/vl;vec2 st=pl(wd);
 ivec2 ip=ivec2(gl_FragCoord.xy);vec4 A=texelFetch(gA,ip,0)*IP,B=texelFetch(gB,ip,0),C4=texelFetch(gC,ip,0)*IP,D=texelFetch(gD,ip,0)*IP;float al=clamp(A.a,0.,1.),lz=1e5;vec3 L=vec3(0);
 if(al>.003){vec3 c=A.rgb/al,l=B.rgb/al,nn=normalize(C4.rgb/al*2.-1.);float em=C4.a/al;lz=D.x/al;vec3 r=lit3(c,l);vec3 pw=uC+wd*lz;if(length(pw.xz-vec2(0.,-101.))<3.3&&dot(pw-vec3(0.,0.,-101.),DO)<3.25-.055*(pw.y-11.6)&&pw.y<21.8&&al>.9&&em<.6)em=.5;
  vec3 q=LAMP-pw;float m=dot(q,q),r1=sqrt(m);vec3 ld=q/r1;float nl=max(dot(nn,ld),0.)*.75+.25;r+=c*uWarm*uLamp*nl*(2.2/(m*.05+1.8)+.9/(1.+m*.02))*smoothstep(-52.,-6.,-abs(q.y))*.9;
  float ab=dot(-q,uB);vec3 of=-q-uB*ab;float w2=.7+ab*.040;r+=c*uWarm*uLamp*step(0.,ab)*exp(-dot(of,of)/(w2*w2))*(max(dot(nn,ld),0.)*.9+.1)*30./(1.+ab*.10);
  float ln=smoothstep(.85,.98,em),wi=smoothstep(.62,.72,em)*(1.-smoothstep(.78,.86,em)),inn=smoothstep(.27,.42,em)*(1.-smoothstep(.55,.62,em));r=mix(r,uWarm*uLamp*(1.8+3.4*c.g),ln);r=mix(r,vec3(1.,.55,.20)*1.5,wi);
  // NLAMP: the small lamps up the stair
  {const vec3 LP[${LAMPS.length}]=vec3[${LAMPS.length}](${LAMPS.map(p=>'vec3('+p.map(v=>v.toFixed(3)).join()+')').join()});for(int i=0;i<${LAMPS.length};i++){vec3 q=LP[i]-pw;float m=dot(q,q);r+=c*GOLD*(max(dot(nn,q/sqrt(m)),0.)*.8+.2)*.60/(.12+m*.75)*smoothstep(60.,20.,m);if(m<.035&&em>.70&&em<.80)r=vec3(1.,.66,.28)*2.2;}}
  // the open door: light standing in it, and falling out over the threshold and the steps
  vec3 dq=DR-pw;float dd=dot(dq,dq);vec3 dl=dq/sqrt(dd);float fw=max(dot(-dl,DO),0.);r+=c*GOLD*uGl*(1.-inn)*(max(dot(nn,dl),0.)*1.0+.10)*(.12+.88*fw)*4.4/(1.0+dd*.30);
  vec3 pc=uC-vec3(0.,0.,-101.);float kt=(3.6-dot(pc,DO))/dot(wd,DO);vec3 hp=pc+wd*kt;vec2 ds=vec2(dot(hp,vec3(-DO.z,0.,DO.x)),hp.y-11.6);vec3 hw=pc+wd*((2.96-dot(pc,DO))/dot(wd,DO));vec2 dw=vec2(dot(hw,vec3(-DO.z,0.,DO.x)),hw.y-11.6);
  float up=smoothstep(5.6,5.9,ds.y),e=length(up>.5?(dw-vec2(0.,8.32))/vec2(.81):vec2(ds.x/1.6,max(ds.y-3.6,0.)/1.7+max(.5-ds.y,0.)*.4));float room=.80+.35*smoothstep(.2,.8,c.g);
  // the room beyond: lit by its own lamp, seen through warm air
  if(ds.y>5.8&&length(dw-vec2(0.,8.32))<.79&&dot(pw-vec3(0.,0.,-101.),DO)<2.855)inn=1.;if(ds.y>5.8&&length(dw-vec2(0.,8.32))>.84)inn=0.;if((ds.y<3.7?abs(ds.x):length(ds-vec2(0.,3.7)))<1.5&&ds.y>0.&&dot(pw-vec3(0.,0.,-101.),DO)<2.4){inn=1.;r=vec3(0.);}vec3 rl=vec3(.35,16.6,-101.6)-pw;float rd=dot(rl,rl);vec3 rm=c*vec3(1.,.55,.22)*(max(dot(nn,rl/sqrt(rd)),0.)*.85+.15)*(up>.5?6.5:3.4)/(1.0+rd*.62);{vec3 bl=normalize(vec3(-.55,16.15,-101.5)-uC);float b2=max(1.-dot(bl,normalize(wd)),0.)*2.*dot(uC-vec3(-.55,16.15,-101.5),uC-vec3(-.55,16.15,-101.5));rm+=up>.5?vec3(0.):vec3(1.,.62,.27)*0.;}
  vec3 gl=mix(vec3(1.,.60,.23)*(up>.5?1.0:.62),vec3(.95,.36,.07)*(up>.5?.42:.30),smoothstep(.05,1.10,e));float thick=up>.5?mix(.55,.80,smoothstep(.2,1.,e)):mix(.26,.14,smoothstep(.2,1.1,e));r=mix(r,mix(rm,gl,thick)*uGl,inn);{float ed=max(length(vec2(ds.x,max(ds.y-3.70,0.)))-1.52,0.),ew=max(length(dw-vec2(0.,8.32))-.82,0.);r+=c*GOLD*uGl*(1.-inn)*(1.05*exp(-ed*1.7)+.34*exp(-ew*3.4)*smoothstep(-.12,.10,length(dw-vec2(0.,8.32))-.82))*smoothstep(-.3,.1,ds.y)*smoothstep(2.55,3.35,dot(pw-vec3(0.,0.,-101.),DO))*smoothstep(4.9,4.3,dot(pw-vec3(0.,0.,-101.),DO));}if(up<.5&&inn>.01){float hd=length(vec2(ds.x*.58,(ds.y-2.4)*.40));vec3 heart=mix(vec3(1.,.80,.43)*1.62,vec3(1.,.56,.19)*.86,smoothstep(.0,1.05,hd));float dp=2.4-dot(pw-vec3(0.,0.,-101.),DO),far=smoothstep(.3,4.6,dp),fl=smoothstep(.35,.0,pw.y-11.75)*(1.-far);vec3 room=mix(rm,gl,.10)*2.1*(up>.5?mix(1.,uFar,far):1.+.30*exp(-max(pw.y-11.7,0.)*1.6));room=mix(room,vec3(1.,.66,.28)*(1.25+.5*exp(-dot(ds.xy,ds.xy)*.25)),fl*.62);vec3 g3=heart*1.06*uGl;g3*=1.-.30*smoothstep(.55,1.45,length(vec2(ds.x,max(ds.y-3.7,0.))))*(1.-.6*fl);r=mix(r,mix(g3,room*uGl,uDeepn),inn);}L=r;}
 vec3 c;
 if(wd.y>0.){float cl=textureLod(tCl,vec2(st.x/2.6+uCloudX,1.-clamp(st.y/.8,.004,.985)),0.).b;c=sky(st,0.)+stars(st)*(1.-smoothstep(0.,.5,cl));}
 else{float z=min(uC.y/max(-wd.y,1e-5),2.4e4);vec3 P=uC+wd*z;vec2 g=P.xz;
  vec3 w1=texture(tWa,g/67.+vec2(-.0065,.0032)*uT).rgb,w2=texture(tWa,g.yx/19.3+vec2(.011,.017)*uT).rgb,w3=texture(tWa,g/5.7+vec2(-.041,.023)*uT).rgb,w4=texture(tWa,g/420.+vec2(-.0016,.0008)*uT).rgb;
  float near=exp(-z/70.);vec2 sl=((w1.gb-.5)*.34+(w2.bg-.5)*.24+(w3.gb-.5)*.24*near+(w4.gb-.5)*.30)*uCalm;float s2=(.0016+.0105*(1.-exp(-z/190.)))*uCalm;vec3 n=normalize(vec3(-sl.x,1.,-sl.y));float cv=max(dot(n,-vn),.04);float fr=.02+.98*pow(1.-cv,5.)/(1.+26.*sqrt(s2)*.55);
  vec3 r=reflect(vn,n);r.y=abs(r.y)+.02+.9*sqrt(s2)*.6;vec3 rc=sky(min(pl(r),vec2(3.,1.2)),2.2);
  vec3 sv=rY(vec3(sl.x,0.,sl.y),-yaw);vec2 ru=fc/R+vec2(sv.x*.55,-abs(sv.z)*.55-.004)/(2.*hf)*vec2(1.,1.);vec4 ra=vec4(0),rb=vec4(0);for(int i=0;i<4;i++){vec2 k=ru+vec2(0.,-(float(i)+hash(fc+float(i)*7.+uT))*.010/hf.y*(.3+z/300.));ra+=texture(rA,k)*IP*rs*.25;rb+=texture(rB,k)*rs*.25;}rc=mix(rc,lit3(ra.rgb/max(ra.a,1e-3),rb.rgb/max(ra.a,1e-3))*.9,clamp(ra.a,0.,1.)*.92);
  vec2 su=vec2((g.x+130.)/220.,(g.y+20.)/-170.);float shr=(all(greaterThan(su,vec2(0)))&&all(lessThan(su,vec2(1))))?texture(tSh,su).r:60.;shr=mix(60.,shr,smoothstep(0.,.10,min(min(su.x,1.-su.x),min(su.y,1.-su.y))));
  float shoal=exp(-shr/15.);float reef=texture(tNo,g/210.).r;vec3 body=mix(uDeep,uShal,clamp(shoal*.80+.30*smoothstep(.45,.75,reef)*exp(-z/420.)+.12*exp(-z/60.),0.,1.));body*=.82+.45*w1.r*near+.25*w2.r*near;c=mix(body,rc,clamp(fr,0.,1.));
  float fo=texture(tNo,g/7.+uT*.012).b,wv=sin(shr*1.05+uT*.75+texture(tNo,g/31.).r*6.);float lace=texture(tNo,g/2.3-uT*.01).b*.6+fo*.4;float foam=smoothstep(1.5,.1,shr+lace*2.4-.6)*.6+smoothstep(.80,1.,wv)*smoothstep(7.,1.5,shr)*smoothstep(.52,.70,lace)*.42;foam*=exp(-z/260.);c=mix(c,(uAmb*.62+uLow*.30)*.62,clamp(foam,0.,.9));
  vec3 ls=normalize(vec3(uSun.x,max(uSun.y,.045),-1.));c+=uSunC*glint(sl,-vn,ls,s2*1.25)*fr*.46;
  vec3 q=LAMP-P;float m=length(q);vec3 l=q/m;float gg=glint(sl,-vn,l,s2)*(.02+.98*pow(1.-max(dot(normalize(l-vn),-vn),0.),5.));c+=uWarm*uLamp*gg*(230./(m*m+900.));
  float ab=dot(-q,uB);vec3 of=-q-uB*ab;float w=1.2+ab*.040;float be=step(0.,ab)*exp(-dot(of,of)/(w*w))*exp(-ab/2600.);c+=uWarm*uLamp*be*(gg*24./(1.+ab*.022)+(.030+.75*foam)*7./(1.+ab*.030));
  c=mix(c,uHor+uGlow*.25*exp(-abs(st.x-uSun.x)*1.6),(1.-exp(-z/(uHaze*1.5)))*.9);}
 float hz=1.-exp(-min(lz,9000.)/(uHaze*.62));hz*=.94;vec3 air=mix(uHor*.62+uMid*.30,uHor*.9+uGlow*.55,exp(-abs(st.x-uSun.x)*1.8));vec3 lc=al>.003?L:vec3(0);c=mix(c,mix(lc,air,hz),al);
 // the beam: light scattered by haze. Tight at the lens, spreading a little, dying away with distance; bright when it swings toward you, thin from the side
 {vec3 w0=uC-LAMP;for(int k=0;k<2;k++){vec3 bd=k==0?uB:vec3(-uB.x,uB.y,-uB.z);float b=dot(vn,bd),dd=dot(vn,w0),ee=dot(bd,w0),den=max(1.-b*b,1e-5);float tc=(b*ee-dd)/den,sc=ee+b*max(tc,0.);tc=max(tc,0.);if(sc<0.){sc=0.;tc=max(-dd,0.);}
   sc=min(sc,2600.);tc=max(dot(LAMP+bd*sc-uC,vn),0.);vec3 q=uC+vn*tc-LAMP-bd*sc;float w=.42+sc*.021,q2=dot(q,q);float sn=max(sqrt(den),.10+.25*w/(w+tc+1.));
   vec3 hp=(uC+vn*tc)*.0085;float nz=texture(tNo,hp.xy*vec2(.55,1.6)+hp.z*.31+vec2(uT*.0035,0.)).r*.6+texture(tNo,hp.xy*vec2(2.3,5.)-hp.z*.7+vec2(uT*.009,0.)).g*.4;nz=smoothstep(.22,.82,nz);
   float g=.52,ph=(1.-g*g)/pow(1.+g*g-2.*g*dot(bd,-vn),1.5);ph=min(ph,4.)*(k==0?1.:.10);
   float core=exp(-q2/(w*w)*1.6),skirt=exp(-sqrt(q2+.02)/w*1.15)*.30;
   float I=(core+skirt)/(w*sn)*exp(-sc/170.)*(.30+1.25*nz)*ph;float vis=mix(1.,smoothstep(-3.,3.,lz*vl-tc+(sc<4.?6.:0.)),al);if(wd.y<0.&&al<.5){float ds=uC.y/max(-wd.y,1e-4)*vl;vis*=smoothstep(-.6,.7,(ds-tc)/(ds+30.));}c+=uWarm*uLamp*uBeam*I*vis*.80;
   if(wd.y>0.&&al<.6){float cl=textureLod(tCl,vec2(st.x/2.6+uCloudX,1.-clamp(st.y/.8,.004,.985)),1.).b,a2=acos(clamp(b,-1.,1.));c+=uWarm*uLamp*uBeam*(k==0?1.:.1)*(1.-al)*cl*.085*exp(-a2*a2/.045);}} // far off, it brushes the clouds
  // the lit glass all round: warm air inside the lamp room, seen through the bars
  {vec3 lo=uC-LAMP;float a0=dot(vn.xz,vn.xz),b0=dot(lo.xz,vn.xz),c0=dot(lo.xz,lo.xz)-4.80*4.80,di=b0*b0-a0*c0;if(di>0.){float sq=sqrt(di),t0=(-b0-sq)/a0,t1=(-b0+sq)/a0;if(t0>0.){float yy=lo.y+vn.y*(t0+t1)*.5,in1=smoothstep(-4.35,-4.15,yy)*(1.-smoothstep(4.0,4.15,yy));float tm=max(-dot(lo,vn),0.);float d2=length(lo+vn*tm);float vs=mix(1.,smoothstep(.12,.4,lz*vl-t0),al);c+=uWarm*uLamp*in1*vs*(t1-t0)/9.6*(.26+.85*exp(-d2*d2*.09)+.7*exp(-d2*1.1));}}}
  vec3 q=rY(LAMP-uC,-yaw);if(-q.z>0.){vec2 lp=q.xy/-q.z,d=t-lp;float r=length(d),dist=length(q),g0=.0022+.40/dist;c+=uWarm*uLamp*(6.*exp(-r*r/(g0*g0))+.10*g0/(r+g0*.6)*exp(-r*6.)+.050*exp(-r*13.)+.018*exp(-r*4.2));float an=atan(d.y,d.x),ray=.6+.4*texture(tNo,vec2(an*.9,.1)).b;c+=uWarm*uFlash*(2.6*exp(-r*r*900.)+.30*exp(-r*11.)*ray+.062*exp(-r*3.1)+.004+.28*exp(-abs(d.y)*90.)*exp(-abs(d.x)*3.2));}
  // the glow that hangs in the air in front of the door
  q=rY(DR-uC,-yaw);if(-q.z>0.){vec2 d=(t-q.xy/-q.z)*-q.z;float face=max(dot(normalize(uC-DR),DO),0.);d.y*=.62;float r=length(d);c+=GOLD*uGl*face*(.12*exp(-r*r*.22)+.040*exp(-r*.40));}}
 c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);o=vec4(clamp(c,0.,1.),1.);}`})
const outT=new THREE.WebGLRenderTarget(W,H,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter})
const fin=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,uniforms:{a:{value:outT.texture},k:{value:1},s:{value:0}},vertexShader:`void main(){gl_Position=vec4(position.xy,0,1);}`,fragmentShader:`precision highp float;uniform sampler2D a;uniform float k,s;out vec4 o;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}vec3 g(ivec2 p){return pow(clamp(texelFetch(a,clamp(p,ivec2(0),textureSize(a,0)-1),0).rgb*k,0.,1.),vec3(1./2.2));}
 void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 c=g(p);c+=s*(c-(g(p+ivec2(1,0))+g(p-ivec2(1,0))+g(p+ivec2(0,1))+g(p-ivec2(0,1)))*.25);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.10);o=vec4(c+(h(gl_FragCoord.xy)-.5)*.007,1);}`})
// ---------- the move ----------
const lookAtYaw=(p,q)=>Math.atan2(q[0]-p[0],-(q[2]-p[2]))
// Two views, kept to the letter: OPEN (the tower stands over you) and DOOR (at rest before the archway). The move passes through the first and ends on the second.
const VIEW=(P,yaw,zoom,k)=>{const hh=.5/zoom,hw=hh*asp,far=[TX,30,TZ],dr=[OX+Math.cos(DA)*4.1,TY,OZ+Math.sin(DA)*4.1],T=[0,1,2].map(i=>lerp(far[i],dr[i],k)),d=[T[0]-P[0],T[1]-P[1],T[2]-P[2]],c=Math.cos(-yaw),s=Math.sin(-yaw),vx=d[0]*c-d[2]*s,vz=d[0]*s+d[2]*c,tx=vx/-vz,ty=d[1]/-vz,fx=tall?lerp(.44,.5,k):lerp(.382,.5,k),fy=tall?.19:.174
 return{P,yaw,hf:[hw,hh],pan:[tx-(fx-.5)*2*hw,lerp(.236*hh,ty-(fy-.5)*2*hh,k)]}}
const DUR=18,HOLD=0
// the way in: far out on the dark sea, in over the water, across the cove, and up the stair
const st=(z,h=1.85)=>{if(z>-86){const t=(z-LB[1])/(PS[1]-LB[1]);return[lerp(LB[0],PS[0],t),lerp(LBY,PSY,t)+h,z]}const t=(z-PS[1])/(PE[1]-PS[1]);return[lerp(PS[0],PE[0],t),lerp(PSY,TY,t)+h,z]}
const PATH=[[128,7.5,800],[72,9.5,400],[38,12,160],[22,13.4,46],[15,13.5,-6],[8.4,11.6,-34],[1.6,9.0,-57],[-3.4,7.6,-71],[-5.0,7.9,-78.2],st(-82.4,2.25),st(-85.6,2.15),st(-88.4,1.95),[-2.62,12.98,-90.6],[-2.18,13.25,-91.65]]
const curve2=new THREE.CatmullRomCurve3(PATH.map(p=>V(...p)),false,'centripetal');curve2.arcLengthDivisions=6000;const LEN=curve2.getLength()
const togo=(()=>{const n=6000;let best=0,bd=1e9;for(let i=0;i<=n;i++){const p=curve2.getPointAt(i/n),d=Math.hypot(p.x-15,p.y-13.5,p.z+6);if(d<bd){bd=d;best=i/n}}return LEN*(1-best)})()
// how far is still to go at each moment (s, m). Between them a smooth curve, even to the eye: far things come slowly, near things slower still
const KEY=[[0,LEN],[2.0,LEN*.93],[6.9,togo],[10.8,20.5],[12.6,13.9],[15.6,5.0],[18,0]]
const goal=(()=>{const c=4,X=KEY.map(k=>k[0]),Y=KEY.map(k=>Math.asinh(k[1]/c)),n=X.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((Y[i+1]-Y[i])/(X[i+1]-X[i]));m[0]=0;m[n-1]=0;for(let i=1;i<n-1;i++){const h0=X[i]-X[i-1],h1=X[i+1]-X[i];m[i]=d[i-1]*d[i]<=0?0:3*(h0+h1)/((2*h1+h0)/d[i-1]+(h1+2*h0)/d[i])}
 return t=>{t=clamp(t,0,X[n-1]);let i=0;while(i<n-2&&t>X[i+1])i++;const h=X[i+1]-X[i],u=(t-X[i])/h,a=u*u*(3-2*u),b=u*(1-u)*(1-u),e=u*u*(u-1);return c*Math.sinh(Y[i]*(1-a)+Y[i+1]*a+h*(b*m[i]+e*m[i+1]))}})()
export function pose(t){const D=Math.max(0,goal(t)),p=curve2.getPointAt(clamp(1-D/LEN)),P=[p.x,p.y,p.z];
 // e: 0 while we come in over the sea, 1 at the door. The gaze sinks from the tower to the door as we near the stair
 const e=1-Math.min(1,D/togo),k=sm(.42,.965,e),far=[TX,30,TZ],yaw0=lookAtYaw(P,far)*.62,yaw1=DA-Math.PI/2,yaw=lerp(yaw0,yaw1,sm(.52,1,e)),zoom=tall?lerp(.97,.446,sm(.45,1,e)):lerp(.98,.71,sm(.40,1,e))
 // a walker's step on the stair: a couple of centimetres, no more
 const w=sm(17,13,D)*sm(.2,2.6,D),ph=t*Math.PI*2*.85;P[1]+=w*.020*(Math.abs(Math.sin(ph))*2-1.27);P[0]+=w*.010*Math.sin(ph)
 return{...VIEW(P,yaw,zoom,k),e,D}}
const OPEN=()=>{const P=[15,13.5,-6];return{...VIEW(P,lookAtYaw(P,[TX,30,TZ])*.62,tall?.97:.98,0),e:0,D:togo}}
const cam=new THREE.PerspectiveCamera(),lc=new THREE.OrthographicCamera(-1,1,1,-1,1,900);cam.matrixAutoUpdate=false
const halton=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=i/b|0}return r}
const LOW=V(.86,.30,.16).normalize(),clr=(t,c,a)=>{re.setRenderTarget(t);re.setClearColor(c,a);re.clear()}
function setCam(o,w,h,jx,jy,mir){const n=lerp(3,.35,sm(.3,.85,o.e)),f=14000;cam.projectionMatrix.makePerspective((o.pan[0]-o.hf[0]+jx*2*o.hf[0]/w)*n,(o.pan[0]+o.hf[0]+jx*2*o.hf[0]/w)*n,(o.pan[1]+o.hf[1]+jy*2*o.hf[1]/h)*n,(o.pan[1]-o.hf[1]+jy*2*o.hf[1]/h)*n,n,f,THREE.WebGLCoordinateSystem)
 cam.matrixWorld.makeRotationY(-o.yaw).setPosition(...o.P);if(mir)cam.matrixWorld.premultiply(new THREE.Matrix4().makeScale(1,-1,1));cam.matrixWorldInverse.copy(cam.matrixWorld).invert();cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
const T0=await Promise.all(['clouds','water','noise'].map(tl));['tCl','tWa','tNo'].forEach((k,i)=>LU[k].value=T0[i]);LU.tSh.value=shoreT
let last=null
const at=t=>t<0?OPEN():pose(t) // t below 0: the opening view
async function gather(t,pass,shut,mirror=1,rest=25){const nL=Math.round(pass*.45),nA=pass-nL
 clr(acc,0,0);clr(accR,0,0);let nr=0;const o0=at(t)
 for(let i=0;i<pass;i++){const o=at(t+(halton(i+1,3)-.5)*shut),amb=i%pass<nA,k=amb?i:i-nA,D=V(0,0,0);
  if(amb){const u=(k+.5)/nA,v=halton(k+1,2),e=Math.asin(Math.pow(u,.8)),a=v*6.2832;D.set(Math.cos(a)*Math.cos(e),Math.max(.06,Math.sin(e)),Math.sin(a)*Math.cos(e)).normalize();U.w.value.set(1.9/nA,0,0)}else{D.copy(LOW).add(V(halton(k+1,5)-.5,halton(k+1,7)-.5,halton(k+1,11)-.5).multiplyScalar(.42)).normalize();U.w.value.set(0,1/nL,0)}
  U.L.value.copy(D);sc.overrideMaterial=dmat;for(const[tg,sz,at,M]of[[dA,100,[22,8,-105],U.M],[dB,19,[-1,14,-95],U.M2]]){lc.left=-sz;lc.right=sz;lc.top=sz*.9;lc.bottom=-sz*.9;const c=V(...at);lc.position.copy(c).addScaledVector(D,260);lc.up.set(0,Math.abs(D.y)>.97?0:1,Math.abs(D.y)>.97?1:0);lc.lookAt(c);lc.updateMatrixWorld();lc.updateProjectionMatrix();M.value.multiplyMatrices(lc.projectionMatrix,lc.matrixWorldInverse);clr(tg,0xffffff,1);re.render(sc,lc)}
  sc.overrideMaterial=null;const jx=halton(i+1,2)-.5,jy=halton(i+1,3)-.5;U.IP.value=1/pass;
  const go=(tg,ac,w,h,mir)=>{setCam(o,w,h,jx,jy,mir);U.mir.value=mir;U.E.value.set(o.P[0],mir?-o.P[1]:o.P[1],o.P[2]);U.F.value.set(Math.sin(o.yaw),0,-Math.cos(o.yaw));clr(tg,0,0);re.render(sc,cam);addM.uniforms.a.value=tg.texture[0];addM.uniforms.b.value=tg.texture[1];addM.uniforms.c.value=tg.texture[2];addM.uniforms.d.value=tg.texture[3];quad.material=addM;re.setRenderTarget(ac);re.render(qs,cam)}
  go(tmp,acc,W,H,0);if(mirror&&i%3===0&&o0.e<.9){go(tmpR,accR,rw,rh,1);nr++}gl.finish();await new Promise(r=>setTimeout(r,rest))}
return{o0,nr}}
window.frame=async(t,{pass=40,sub=6,beam=null,glow=1,shut=.36/30,sharp=.18,set={},name='f'}={})=>{
 for(const k in set){const v=set[k];if(Array.isArray(v))LU[k].value.set(...v);else LU[k].value=v}
 const yb=beam??(1.86+t*.30),bd=V(Math.sin(yb)*Math.cos(.05),-Math.sin(.05),Math.cos(yb)*Math.cos(.05)),{o0,nr}=await gather(t,pass,shut)
 LU.rs.value=nr?pass/nr:1 // the mirror has fewer passes: weigh it up to match
 quad.material=look;clr(outT,0,0);LU.IP.value=1/pass;LU.uB.value.copy(bd);LU.uGl.value=glow*lerp(.55,1,sm(.35,.9,o0.e));LU.uHaze.value=set.uHaze??NUM.uHaze
 for(let j=0;j<sub;j++){const dt=((j+.5)/sub-.5)*shut,o=at(t+dt);LU.uT.value=NUM.uT+t+dt;LU.jit.value.set(halton(j+1,2)-.5,halton(j+1,3)-.5);LU.yaw.value=o.yaw;LU.hf.value.set(...o.hf);LU.pan.value.set(...o.pan);LU.uS.value=2*o.hf[1]/H;LU.uC.value.set(...o.P)
  const to=V(...o.P).sub(V(...LAMP)).normalize(),an=Math.acos(clamp(to.dot(bd),-1,1));LU.uBeam.value=1-.88*sm(.42,.74,o0.e);LU.uFlash.value=(Math.exp(-((an/.055)**2))+.30*Math.exp(-((an/.20)**2))+.05*Math.exp(-((an/.5)**2)))*LU.uLamp.value;const NS=Math.max(2,Math.ceil(W*H/4e5));outT.scissorTest=true;for(let n=0;n<NS;n++){const y0=Math.floor(H*n/NS),y1=Math.floor(H*(n+1)/NS);outT.scissor.set(0,y0,W,y1-y0);re.setRenderTarget(outT);re.render(qs,cam);gl.finish();await new Promise(r=>setTimeout(r,15))}outT.scissorTest=false} // in strips: no long graphics job
 quad.material=fin;fin.uniforms.k.value=1/sub;fin.uniforms.s.value=sharp;re.setRenderTarget(null);re.render(qs,cam);gl.finish();last=o0;return re.domElement.toDataURL('image/png')}
// where the opening of the door sits in the picture, in parts of its width and height
window.doorBox=t=>{const o=pose(t),pr=(s,y)=>{const r=4.16,x=OX+Math.cos(DA)*r-Math.sin(DA)*s-o.P[0],z=OZ+Math.sin(DA)*r+Math.cos(DA)*s-o.P[2],Y=TY+y-o.P[1],c=Math.cos(-o.yaw),q=Math.sin(-o.yaw),vx=x*c-z*q,vz=x*q+z*c;return[((vx/-vz-o.pan[0])/o.hf[0]+1)/2,1-((Y/-vz-o.pan[1])/o.hf[1]+1)/2]};return{a:pr(-1.5,0),b:pr(1.5,0),top:pr(0,5.2)}}
window.DUR=DUR;window.READY=1

// ---------- pictures for the living scene: what things are made of and what light can reach them, without choosing an hour. the site's scene.js lights them live ----------
{const F=look.fragmentShader,a=F.indexOf(' if(al>.003){vec3 c='),z=F.indexOf('L=r;}',a),m=F.indexOf('void main(){');let blk=F.slice(a,z);const q=(x,y)=>{if(!blk.includes(x))throw Error('live: text moved '+x);blk=blk.replace(x,y)}
q('vec3 r=lit3(c,l);','vec3 r=vec3(0);SW=smoothstep(.05,.12,em)*(1.-smoothstep(.18,.26,em));C=c;LI=l.rg;');blk=blk.replace(/r\+=c\*uWarm\*uLamp\*step\(0\.,ab\).*?;\n/,'\n')
const gm=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,uniforms:{...LU,mode:{value:0},pre:{value:null}},vertexShader:look.vertexShader,fragmentShader:F.slice(0,m).replace('uniform vec2 R','uniform int mode;uniform sampler2D pre;uniform vec2 R')+
`vec4 fill(vec2 u){vec4 s=vec4(0);for(int l=0;l<9;l++){vec4 p=textureLod(pre,u,float(l));s+=(1.-s.a)*p;if(s.a>.995)break;}return s/max(s.a,1e-4);}
void main(){vec2 fc=gl_FragCoord.xy;vec2 t=(fc/R-.5)*2.*hf+pan;vec3 v=vec3(t,-1.),wd=rY(v,yaw);
 ivec2 ip=ivec2(fc);vec4 A=texelFetch(gA,ip,0)*IP,B=texelFetch(gB,ip,0),C4=texelFetch(gC,ip,0)*IP,D=texelFetch(gD,ip,0)*IP;float al=clamp(A.a,0.,1.),lz=1.,KEEP=1.,SW=0.;vec3 C=vec3(0),L=vec3(0);vec2 LI=vec2(0);
 ${blk} KEEP=(1.-ln)*(1.-wi)*(1.-inn);L=r;}
 if(mode==0)o=vec4(C,1.)*al;else if(mode==1)o=vec4(LI*KEEP,log(max(lz,1.))/log(4000.),1.)*al;else if(mode==2)o=vec4(min(L,vec3(5.2)),1.)*al;
 else if(mode==3)o=vec4(vec3(al),1.);else if(mode==4)o=vec4(vec3(SW*al),1.);
 else{vec4 f=fill(fc/R);if(mode==10)o=vec4(pow(max(f.rgb,0.),vec3(1./2.2)),1.);if(mode==11)o=vec4(vec3(sqrt(f.r/2.4)),1.);if(mode==12)o=vec4(vec3(sqrt(f.g/1.2)),1.);if(mode==13)o=vec4(vec3(f.b),1.);if(mode==14)o=vec4(sqrt(max(f.rgb,0.)/5.2),1.);}}`})
const pre=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true})
const c2=document.createElement('canvas');
// atlas: the same pictures side by side for the walk film. three by two cells: colour, sky light, low sun / edge, [distance glow sway at half size]
// on wide screens the glow gets a full cell, so lanterns and lit stone stay sharp
const CELL=tall?{albedo:[0,0,1],sky:[1,0,1],low:[2,0,1],alpha:[0,1,1],depth:[1,1,.5],glow:[1.5,1,.5],sway:[1,1.5,.5]}:{albedo:[0,0,1],sky:[1,0,1],low:[2,0,1],alpha:[0,1,1],glow:[1,1,1],depth:[2,1,.5],sway:[2,1.5,.5]}
window.live=async(t,{pass=40,shut=0,rest=25,atlas=0}={})=>{let cx=null;if(atlas){if(c2.width!==3*W||c2.height!==2*H){c2.width=3*W;c2.height=2*H}cx=c2.getContext('2d');cx.imageSmoothingQuality='high'}const{o0}=await gather(t,pass,shut,0,rest),o=at(t);LU.IP.value=1/pass;LU.uB.value.set(0,1,0);LU.uGl.value=1;LU.yaw.value=o.yaw;LU.hf.value.set(...o.hf);LU.pan.value.set(...o.pan);LU.uC.value.set(...o.P);LU.jit.value.set(0,0);const out={}
 quad.material=gm;for(const[src,l]of[[0,[['albedo',10]]],[1,[['sky',11],['low',12],['depth',13]]],[2,[['glow',14]]],[null,[['alpha',3],['sway',4]]]]){if(src!==null){gm.uniforms.pre.value=null;gm.uniforms.mode.value=src;clr(pre,0,0);re.render(qs,cam);gm.uniforms.pre.value=pre.texture}for(const[n,m]of l){gm.uniforms.mode.value=m;re.setRenderTarget(null);re.render(qs,cam);if(cx){const[x,y,k]=CELL[n];cx.drawImage(re.domElement,x*W,y*H,k*W,k*H)}else out[n]=re.domElement.toDataURL('image/png')}}
 gl.finish();return cx?c2.toDataURL('image/png'):out}
window.shoreMap=()=>{const im=shoreT.image,n=im.width,h=im.height;c2.width=n;c2.height=h;const x=c2.getContext('2d'),d=x.createImageData(n,h);const st=im.data.length/(n*h);let mx=0;for(let i=0;i<n*h;i++){const v=im.data[i*st];mx=Math.max(mx,v);d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=Math.round(255*Math.sqrt(Math.min(1,v/60)));d.data[i*4+3]=255}x.putImageData(d,0,0);return{n,h,mx,png:c2.toDataURL('image/png')}}
window.poseTable=()=>{const f=o=>[...o.P,o.yaw,...o.hf,...o.pan,o.e,o.D].map(v=>+v.toFixed(4)),a=[];for(let i=0;i<=DUR*30;i++)a.push(f(pose(i/30)));return{asp,LAMP,big:!tall,open:f(OPEN()),rows:a}}}
