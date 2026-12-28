// The living scene. The coast, tower and door were modelled once (bake/r3) and saved as what things are made of and which light can reach them, never as a finished hour.
// Here they are lit live: sky, stars, clouds, sea, surf, beam and sun are drawn new every frame. Plain WebGL2, no library.
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`
// what both passes share: where a pixel looks, the sky, and how the saved pictures are read
const HEAD=`#version 300 es
precision highp float;precision highp sampler2D;
uniform vec2 R,uHf,uPan,uFit,uOff,uZc;uniform float uBig,uYaw,uS,uT,uVid,uZoom,uStars,uExp,uLamp,uFlash,uHaze,uCloudX,uGl,uBeam,uCalm;
uniform vec3 uC,uB,uSun,uZen,uMid,uHor,uGlow,uSunC,uAmb,uLow,uClA,uClL,uClH,uDeep,uShal;
uniform sampler2D sAlb,sSky,sLow,sAlp,sDep,sGlo,sSwa,tV,tCl,tWa,tNo,tSh;
const vec3 LAMP=vec3(1.10192,57.9,-105.72293),DR=vec3(-.93,14.0,-97.0),DO=vec3(-.2272,0.,.9738),GOLD=vec3(1.,.53,.20),WARM=vec3(1.,.72,.38);
vec3 rY(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x*c-v.z*s,v.y,v.x*s+v.z*c);}
vec2 pl(vec3 d){return d.xy/max(-d.z,.22);}
vec2 view(vec2 fc){vec2 u=uOff+fc/R*uFit;return uZc+(u-uZc)/uZoom;} // place in the picture, from its bottom left
vec2 cell(vec2 u,vec2 o,float k){return(o+clamp(vec2(u.x,1.-u.y),vec2(.002),vec2(.998))*k)/vec2(3.,2.);}
vec3 lit(vec3 c,vec2 l){return c*(uAmb*l.x+uLow*l.y);}
float edge(vec2 u){vec2 q=vec2(u.x,1.-u.y);float a=0.;if(uVid<1.)a=texture(sAlp,q).r;if(uVid>0.)a=mix(a,smoothstep(.05,.95,texture(tV,cell(u,vec2(0,1),1.)).r),uVid);return a;}
float dist(vec2 u){vec2 q=vec2(u.x,1.-u.y);float a=0.;if(uVid<1.)a=textureLod(sDep,q,0.).r;if(uVid>0.)a=mix(a,texture(tV,cell(u,vec2(1.+uBig,1),.5)).r,uVid);return exp(a*8.29405);}
void stuff(vec2 u,out vec3 c,out vec2 l){vec2 q=vec2(u.x,1.-u.y);c=vec3(0);l=vec2(0);if(uVid<1.){c=texture(sAlb,q).rgb;l=vec2(texture(sSky,q).r,texture(sLow,q).r);}
 if(uVid>0.){c=mix(c,texture(tV,cell(u,vec2(0,0),1.)).rgb,uVid);l=mix(l,vec2(texture(tV,cell(u,vec2(1,0),1.)).r,texture(tV,cell(u,vec2(2,0),1.)).r),uVid);}c=pow(c,vec3(2.2));l*=l*vec2(2.4,1.2);}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hash2(vec2 p){float n=hash(p);return vec2(n,hash(p+n*91.7));}
float cloud(vec2 t){return textureLod(tCl,vec2(t.x/2.6+uCloudX,1.-clamp(t.y/.8,.004,.985)),1.).b;}
vec3 sky(vec2 t,float lod){float y=max(t.y,0.);float e=1.-exp(-y*3.1);vec3 c=mix(uHor,uMid,smoothstep(0.,.30,e));c=mix(c,uZen,smoothstep(.18,.95,e));
 vec2 s=t-uSun.xy;c+=uGlow*(.62*exp(-length(s*vec2(.62,3.3))*3.0)+.42*exp(-y*15.)*exp(-abs(s.x)*.8));
 float dz=length(s*vec2(1.,1.12));c+=uSunC*(uSun.z*smoothstep(.026,.021,dz)*3.2+smoothstep(0.,1.,uSun.z)*(.55*exp(-dz*22.)+.13*exp(-dz*6.)));
 vec2 cu=vec2(t.x/2.6+uCloudX,1.-clamp(y/.8,.004,.985));float wx=uCloudX*3.;cu+=vec2(texture(tNo,cu*1.7+vec2(wx,0.)).r-.5,texture(tNo,cu*1.3-vec2(0.,wx)).r-.5)*vec2(.018,.010)*smoothstep(0.,.05,y);
 vec4 q=textureLod(tCl,cu,lod);float a=smoothstep(.02,.95,q.b)*smoothstep(.80,.45,y*1.02)*smoothstep(-.005,.02,t.y);
 vec3 cl=uClA*(.55+.6*q.g)+uClL*q.r*q.r*(1.9*exp(-y*17.)+.006+uClH.r*.5)*(.05+1.15*exp(-abs(s.x)*1.5))+uClH*q.g*q.g;cl=mix(cl,c,.55*exp(-y*9.)+.08);
 return mix(c,cl,a);}
`
// ---- first pass, soft things at a size the phone can keep up with: sky, sea, surf, and the light that hangs in the air
const AIR=HEAD+`layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
float glint(vec2 sl,vec3 v,vec3 l,float s2){vec3 h=normalize(l+v);vec2 k=-h.xz/max(h.y,.02);vec2 d=k-sl;return exp(-dot(d,d)/(2.*s2))/(s2*12.566)/max(pow(h.y,4.),.05);}
void main(){vec2 uv=view(gl_FragCoord.xy),t=(uv-.5)*2.*uHf+uPan;vec3 wd=rY(vec3(t,-1.),uYaw);float vl=length(wd);vec3 vn=wd/vl;vec2 st=pl(wd);float al=edge(uv),lz=dist(uv);vec3 c;float cv0=0.;
 if(wd.y>0.){c=sky(st,0.);cv0=cloud(st);}
 else if(al>.995)c=vec3(0);
 else{float z=min(uC.y/max(-wd.y,1e-5),2.4e4);vec3 P=uC+wd*z;vec2 g=P.xz;
  vec3 w1=texture(tWa,g/67.+vec2(-.0065,.0032)*uT).rgb,w2=texture(tWa,g.yx/19.3+vec2(.011,.017)*uT).rgb,w3=texture(tWa,g/5.7+vec2(-.041,.023)*uT).rgb,w4=texture(tWa,g/420.+vec2(-.0016,.0008)*uT).rgb;
  float near=exp(-z/70.);
  vec2 su=vec2((g.x+130.)/220.,(g.y+20.)/-170.);float shr=60.;if(su.x>0.&&su.y>0.&&su.x<1.&&su.y<1.){shr=texture(tSh,su).r;shr=60.*shr*shr;}shr=mix(60.,shr,smoothstep(0.,.10,min(min(su.x,1.-su.x),min(su.y,1.-su.y))));
  // the swell: rolls in, stands up in the shallows, breaks, and its foam thins behind it
  float w0=texture(tNo,g/74.).r,ph=shr*.62+uT*.75+w0*7.,f=fract(ph/6.28318-.25),big=.62+.38*sin(floor(ph/6.28318-.25)*2.4+w0*9.),up=smoothstep(26.,5.,shr);
  float crest=exp(-f*f*220.)+exp(-(1.-f)*(1.-f)*160.);
  vec2 sl=((w1.gb-.5)*.34+(w2.bg-.5)*.24+(w3.gb-.5)*.24*near+(w4.gb-.5)*.30)*uCalm;sl+=(w2.rb-.5)*crest*up*.5;
  float s2=(.0016+.0105*(1.-exp(-z/190.)))*uCalm;vec3 n=normalize(vec3(-sl.x,1.,-sl.y));float cv=max(dot(n,-vn),.04);float fr=.02+.98*pow(1.-cv,5.)/(1.+26.*sqrt(s2)*.55);
  vec3 r=reflect(vn,n);r.y=abs(r.y)+.02+.9*sqrt(s2)*.6;vec3 rc=sky(min(pl(r),vec2(3.,1.2)),2.2);
  // the land in the water: walk along the mirrored ray until it meets something
  if(shr<58.||z<60.){vec3 q=rY(vec3(r.x,r.y*.92,r.z),-uYaw),e=rY(P-uC,-uYaw);float s=max(shr*.5,.8)*(.8+.5*w1.r);for(int i=0;i<11;i++){vec3 a=e+q*s;if(a.z>-.6)break;vec2 h=((a.xy/-a.z-uPan)/uHf+1.)*.5;if(h.x<0.||h.x>1.||h.y>1.)break;if(edge(h)>.6){float d=dist(h);if(-a.z>d-1.5&&-a.z<d+45.){vec3 k;vec2 l;stuff(h,k,l);vec2 m=smoothstep(vec2(0.),vec2(.06),h)*smoothstep(vec2(1.),vec2(.94),h);rc=mix(rc,lit(k,l)*.9,.92*m.x*m.y*smoothstep(45.,24.,-a.z-d));break;}}s*=1.42;}}
  float shoal=exp(-shr/15.),reef=texture(tNo,g/210.).r;vec3 body=mix(uDeep,uShal,clamp(shoal*.80+.30*smoothstep(.45,.75,reef)*exp(-z/420.)+.12*exp(-z/60.),0.,1.));body*=.82+.45*w1.r*near+.25*w2.r*near;body*=1.+.55*crest*up*smoothstep(3.,8.,shr);
  c=mix(body,rc,clamp(fr,0.,1.));
  float id=floor(ph/6.28318-.25),brk=smoothstep(.34,.62,textureLod(tNo,g/46.+id*vec2(.37,.61),0.).r),fo=texture(tNo,g/6.3+uT*.010).b,la=texture(tNo,g/1.9-uT*.008).b,fine=texture(tNo,g/.62+uT*.015).b,lace=fo*.42+la*.36+fine*.22;
  float roll=smoothstep(12.,4.,shr+w0*5.)*big*brk,age=f;
  float tex=la*.5+fine*.5,face=exp(-f*f*70.)+exp(-(1.-f)*(1.-f)*260.);
  float front=face*roll*smoothstep(.36,.52,lace+.12*roll); // the breaking edge itself
  float trail=exp(-age*2.6)*roll*smoothstep(.40+.20*age,.50+.24*age,lace); // what it leaves behind, opening into lace
  float reach=1.1+2.6*exp(-f*2.2)*big,wash=smoothstep(reach,.0,shr+(lace-.45)*5.)*smoothstep(.40+.10*f,.52+.12*f,tex+.10*exp(-f*3.)+.10*smoothstep(1.2,0.,shr)); // water running up the stones and back
  float foam=clamp(max(max(front*1.25,trail*.8),wash*.9),0.,1.)*exp(-z/340.);c=mix(c,(uAmb*.72+uLow*.44)*1.02,foam*.94);
  vec3 ls=normalize(vec3(uSun.x,max(uSun.y,.045),-1.));c+=uSunC*glint(sl,-vn,ls,s2*1.25)*fr*.46;
  vec3 q=LAMP-P;float m=length(q);vec3 l=q/m;float gg=glint(sl,-vn,l,s2)*(.02+.98*pow(1.-max(dot(normalize(l-vn),-vn),0.),5.));c+=WARM*uLamp*gg*(230./(m*m+900.));
  float ab=dot(-q,uB);vec3 of=-q-uB*ab;float w=1.2+ab*.040;float be=step(0.,ab)*exp(-dot(of,of)/(w*w))*exp(-ab/2600.);c+=WARM*uLamp*be*(gg*24./(1.+ab*.022)+(.030+.75*foam)*7./(1.+ab*.030));
  c=mix(c,uHor+uGlow*.25*exp(-abs(st.x-uSun.x)*1.6),(1.-exp(-z/(uHaze*1.5)))*.9);}
 // ---- light in the air, in front of everything: the beam, the lit glass, the lamp, the glow at the door
 vec3 a=vec3(0);{vec3 w0=uC-LAMP;for(int k=0;k<2;k++){vec3 bd=k==0?uB:vec3(-uB.x,uB.y,-uB.z);float b=dot(vn,bd),dd=dot(vn,w0),ee=dot(bd,w0),den=max(1.-b*b,1e-5);float tc=(b*ee-dd)/den,sc=ee+b*max(tc,0.);tc=max(tc,0.);if(sc<0.){sc=0.;tc=max(-dd,0.);}
   sc=min(sc,2600.);tc=max(dot(LAMP+bd*sc-uC,vn),0.);vec3 q=uC+vn*tc-LAMP-bd*sc;float w=.42+sc*.021,q2=dot(q,q);float sn=max(sqrt(den),.10+.25*w/(w+tc+1.));
   vec3 hp=(uC+vn*tc)*.0085;float nz=texture(tNo,hp.xy*vec2(.55,1.6)+hp.z*.31+vec2(uT*.0035,0.)).r*.6+texture(tNo,hp.xy*vec2(2.3,5.)-hp.z*.7+vec2(uT*.009,0.)).g*.4;nz=smoothstep(.22,.82,nz);
   float g=.52,ph=(1.-g*g)/pow(1.+g*g-2.*g*dot(bd,-vn),1.5);ph=min(ph,4.)*(k==0?1.:.10);float core=exp(-q2/(w*w)*1.6),skirt=exp(-sqrt(q2+.02)/w*1.15)*.30;
   float I=(core+skirt)/(w*sn)*exp(-sc/170.)*(.30+1.25*nz)*ph;float vis=mix(1.,smoothstep(-3.,3.,lz*vl-tc+(sc<4.?6.:0.)),al);if(wd.y<0.&&al<.5){float ds=uC.y/max(-wd.y,1e-4)*vl;vis*=smoothstep(-.6,.7,(ds-tc)/(ds+30.));}a+=WARM*uLamp*uBeam*min(I,6.)*vis*.80;
   if(wd.y>0.&&al<.6){float a2=acos(clamp(b,-1.,1.));a+=WARM*uLamp*uBeam*(k==0?1.:.1)*(1.-al)*cv0*.085*exp(-a2*a2/.045);}}
  {vec3 lo=w0;float a0=dot(vn.xz,vn.xz),b0=dot(lo.xz,vn.xz),c0=dot(lo.xz,lo.xz)-4.80*4.80,di=b0*b0-a0*c0;if(di>0.){float sq=sqrt(di),t0=(-b0-sq)/a0,t1=(-b0+sq)/a0;if(t0>0.){float yy=lo.y+vn.y*(t0+t1)*.5,in1=smoothstep(-4.35,-4.15,yy)*(1.-smoothstep(4.0,4.15,yy));float tm=max(-dot(lo,vn),0.);float d2=length(lo+vn*tm);float fr=smoothstep(.12,.4,lz*vl-t0);fr=mix(fr,.45,uVid);float vs=mix(1.,fr,al);
   a+=WARM*uLamp*in1*vs*(t1-t0)/9.6*(.26+.85*exp(-d2*d2*.09)+.7*exp(-d2*1.1));}}}
  vec3 q=rY(-w0,-uYaw);if(-q.z>0.){vec2 lp=q.xy/-q.z,d=t-lp;float r=length(d),dist=length(q),g0=.0022+.40/dist;a+=WARM*uLamp*(6.*exp(-r*r/(g0*g0))+.10*g0/(r+g0*.6)*exp(-r*6.)+.050*exp(-r*13.)+.018*exp(-r*4.2));float an=atan(d.y,d.x),ray=.6+.4*texture(tNo,vec2(an*.9,.1)).b;a+=WARM*uFlash*(2.6*exp(-r*r*900.)+.30*exp(-r*11.)*ray+.062*exp(-r*3.1)+.004+.28*exp(-abs(d.y)*90.)*exp(-abs(d.x)*3.2));}
  q=rY(DR-uC,-uYaw);if(-q.z>0.){vec2 d=(t-q.xy/-q.z)*-q.z;float face=max(dot(normalize(uC-DR),DO),0.);d.y*=.62;float r=length(d);a+=GOLD*uGl*face*(.12*exp(-r*r*.22)+.040*exp(-r*.40));}}
 o0=vec4(min(c,vec3(60.)),cv0);o1=vec4(min(a,vec3(60.)),1.);}`
// ---- second pass, sharp: the land lit for this moment, stars, spray, and everything put together
const TOP=HEAD+`uniform sampler2D a0,a1;out vec4 o;
vec3 stars(vec2 t){vec3 c=vec3(0);vec2 r=mat2(.83,.56,-.56,.83)*t;
 float mw=exp(-pow((r.x*1.0+r.y*.38-.20)*3.6,2.));vec4 n=texture(tNo,r*.9+.2),m=texture(tNo,r*2.7);float mk=mw*smoothstep(.16,.80,n.r*.6+m.g*.4)*(1.-.75*smoothstep(.45,.75,m.r)*mw);c+=vec3(.55,.68,.80)*mk*.085+vec3(1.,.66,.40)*mk*mk*.17;
 for(int i=0;i<3;i++){float k=i==0?46.:i==1?95.:170.;vec2 g=r*k,f=fract(g)-.5,id=floor(g)+float(i)*77.;vec2 h=hash2(id);float th=(i==0?.945:i==1?.925:.90)-mw*.16-(i==0?0.:i==1?.10:.52)*mk;if(h.x>th){vec2 d=f-(vec2(h.y,fract(h.x*57.))-.5)*.7;float px=uS*k,s=max(px*.55,k*(i==0?.00080:.00062));float b=(h.x-th)/(1.-th);b=b*b*(i==0?2.6:i==1?1.3:.6);float tw=.74+.26*sin(uT*(1.2+h.y*2.5)+h.x*60.);c+=mix(vec3(1.,.86,.70),vec3(.78,.90,1.),h.y)*b*tw*exp(-dot(d,d)/(s*s))*min(1.,.0011/uS+.12);}}
 return c*uStars*smoothstep(.015,.22,t.y);}
float grain(vec2 u){float a=texture(tV,cell(u,vec2(0,0),1.)).g,b=texture(tV,cell(u,vec2(1,0),1.)).r;return a*a*(.25+b);}
float soft(vec2 u){return textureLod(sAlp,vec2(u.x,1.-u.y),2.6).r;}
void main(){vec2 uv=view(gl_FragCoord.xy),t=(uv-.5)*2.*uHf+uPan;vec3 wd=rY(vec3(t,-1.),uYaw);vec2 st=pl(wd);
 // wind: gusts cross the picture; leaves and low scrub answer, stone does not
 vec2 q=vec2(uv.x,1.-uv.y);float sw=0.;if(uVid<1.)sw=texture(sSwa,q).r;if(uVid>0.)sw=mix(sw,texture(tV,cell(uv,vec2(1.+uBig,1.5),.5)).r,uVid);
 // in the film the sway map is small and soft: near stone must not catch the edge of a leaf, nor the picture its own border
 if(uVid>0.){vec2 bd=min(uv,1.-uv);sw=mix(sw,smoothstep(.3,.75,sw)*smoothstep(0.,.03,min(bd.x,bd.y)),uVid);}vec2 wv=vec2(0);
 if(sw>.02){float d0=max(dist(uv),mix(4.,12.,uVid));vec2 p=t*d0;float gu=.35+.9*texture(tNo,vec2(p.x/160.-uT*.017,p.y/210.+uT*.003)).r;wv=vec2(sin(uT*1.13+p.x*.42+p.y*.10)*.60+sin(uT*2.17+p.x*.9-p.y*.5)*.25+sin(uT*4.3+p.x*2.9+p.y*3.7)*.10+gu*.8-.55,sin(uT*1.7+p.x*.63)*.16+sin(uT*3.6+p.x*2.2-p.y*2.6)*.07)*gu*sw*.42/d0;}
 vec2 u2=uv+wv/(2.*uHf);vec3 bg=texture(a0,gl_FragCoord.xy/R).rgb;float cl=texture(a0,gl_FragCoord.xy/R).a;vec3 air=texture(a1,gl_FragCoord.xy/R).rgb;float al=edge(u2);
 vec3 c=bg;if(uStars>.01&&wd.y>0.&&al<.99)c+=stars(st)*(1.-smoothstep(0.,.5,cl));
 if(al>.003){vec3 k,gl=vec3(0);vec2 l;stuff(u2,k,l);float lz=dist(u2);vec2 q2=vec2(u2.x,1.-u2.y);if(uVid<1.)gl=texture(sGlo,q2).rgb;if(uVid>0.)gl=mix(gl,texture(tV,cell(u2,vec2(1.5-.5*uBig,1.),.5+.5*uBig)).rgb,uVid);gl*=gl*5.2;if(uVid>0.){gl.g=max(gl.g,gl.r*.43*uVid);gl.b=mix(gl.b,min(gl.b,gl.g*.50),uVid);
   // and it keeps lamplight softly: the grain and edges of the stone, which it keeps sharp, are laid back into it
   if(gl.r>.012){vec2 px=vec2(1.8)/vec2(textureSize(tV,0))*vec2(3.,2.);float hr=grain(u2),lo=0.;for(int i=0;i<8;i++){float an=float(i)*.785;lo+=grain(u2+vec2(cos(an),sin(an))*px*(i%2==0?1.2:2.6));}gl*=mix(1.,clamp(pow(hr/max(lo*.125,.01),1.25-.8*uBig),.45,1.7),uVid*smoothstep(1.6,.9,gl.r));}} // the film keeps colour coarsely; lamplight is never pink
  vec3 r=lit(k,l);vec3 pw=uC+wd*lz;
  r+=gl*mix(uGl,uLamp,smoothstep(24.,38.,pw.y));
  vec3 of=pw-LAMP;float ab=dot(of,uB);of-=uB*ab;float w2=.7+ab*.040;if(ab>0.)r+=k*WARM*uLamp*exp(-dot(of,of)/(w2*w2))*.55*30./(1.+ab*.10); // the beam as it passes over leaf and stone
  // the sea on the rocks: wet stone at the waterline, white where a wave has just broken
  if(uVid<.5&&pw.y<8.&&lz<400.&&wd.y<0.){float k1=1./(lz*2.*uHf.y),up=0.;for(int i=0;i<4;i++){float h=i==0?.35:i==1?.9:i==2?1.8:3.;up+=soft(u2-vec2(0.,h*k1))*(i==0?.35:i==1?.55:i==2?.9:1.2);} // metres above the water, near enough
   if(up<2.95){float w0=texture(tNo,pw.xz/74.).r,ph=uT*.75+w0*7.,f=fract(ph/6.28318-.25),id=floor(ph/6.28318-.25),big=.62+.38*sin(id*2.4+w0*9.);vec2 a=vec2(t.x*95.,up);float n1=textureLod(tNo,vec2(a.x/11.+id*.31,.3),0.).g,n2=textureLod(tNo,vec2(a.x*.21,a.y*.17-uT*.03+id*.4),0.).b,n3=textureLod(tNo,vec2(a.x*.55+a.y*.2,a.y*.5-uT*.16),1.).b;
    r*=1.-.42*smoothstep(1.5,.25,up);float hi=.25+3.6*big*smoothstep(.32,.62,n1)*smoothstep(0.,.05,f)*exp(-f*5.);float sp=smoothstep(hi,hi*.2,up)*smoothstep(.42,.62,n2*.55+n3*.45+.12*(1.-up/hi));r=mix(r,(uAmb*.72+uLow*.44)*1.02,clamp(sp,0.,.88)*(.25+.75*exp(-f*3.)));}}
  float hz=(1.-exp(-min(lz,9000.)/(uHaze*.62)))*.94;vec3 far=mix(uHor*.62+uMid*.30,uHor*.9+uGlow*.55,exp(-abs(st.x-uSun.x)*1.8));c=mix(c,mix(r,far,hz),al);}
 c+=air;c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.10);
 o=vec4(c+(hash(gl_FragCoord.xy+fract(uT)*61.)-.5)*.012,1.);}`

// ---------- the hours. 0 the last of the night (the approved opening), 1 first light, 2 sunrise, 3 early morning, where it rests ----------
const hex=(h,k)=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)*k)
export const HOURS=[
 {Zen:hex('#0b2f38',.95),Mid:hex('#1f5a60',.80),Hor:hex('#a08a5c',.55),Glow:hex('#ffa64e',.95),SunC:hex('#ffb060',.30),Sun:[.45,.004,0],Amb:hex('#74a0a6',.62),Low:hex('#f2bd86',.62),ClA:hex('#0f3640',.46),ClL:hex('#ffab58',.95),ClH:[0,0,0],Deep:hex('#07333f',.62),Shal:hex('#2d9c94',.42),Stars:1.25,Exp:1.16,Lamp:1,Haze:5200},
 {Zen:hex('#12475c',.95),Mid:hex('#3d7f88',.85),Hor:hex('#dba270',.62),Glow:hex('#ff994c',1.0),SunC:hex('#ffb060',.40),Sun:[.45,-.012,0],Amb:hex('#7fa6b4',.74),Low:hex('#f2b088',.78),ClA:hex('#2c4c5a',.55),ClL:hex('#ff9f60',1.0),ClH:hex('#ff9f70',.02),Deep:hex('#0a3f4c',.64),Shal:hex('#2f9f98',.50),Stars:.30,Exp:1.14,Lamp:.92,Haze:5000},
 {Zen:hex('#2f6c8c',.88),Mid:hex('#8fb3b4',.74),Hor:hex('#ffc894',.80),Glow:hex('#ff9f55',.75),SunC:hex('#ffcf90',1.0),Sun:[.45,.050,1],Amb:hex('#8fa9b8',.82),Low:hex('#ffba84',1.55),ClA:hex('#7a8c9e',.60),ClL:hex('#ffb283',1.1),ClH:hex('#ffd0a8',.12),Deep:hex('#125a6b',.68),Shal:hex('#46b7ad',.62),Stars:0,Exp:1.06,Lamp:.55,Haze:4600},
 {Zen:hex('#3f8db0',.86),Mid:hex('#8fc6d0',.86),Hor:hex('#f6dcb8',.88),Glow:hex('#ffcf95',.26),SunC:hex('#fff0d2',1.0),Sun:[.47,.235,1],Amb:hex('#a9c3d0',.92),Low:hex('#ffd6a2',1.95),ClA:hex('#b3c4cf',.70),ClL:hex('#ffdcb8',.60),ClH:hex('#fff1dd',.42),Deep:hex('#0f7488',.78),Shal:hex('#5fd3c4',.78),Stars:0,Exp:.98,Lamp:.26,Haze:6200}]
const AT=[14,58,104,156] // seconds on the page at which each hour is reached
const mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
export const hourAt=s=>s<=AT[0]?0:s>=AT[3]?3:s<AT[1]?sm(AT[0]-8,AT[1]+8,s)*0+(s-AT[0])/(AT[1]-AT[0]):s<AT[2]?1+(s-AT[1])/(AT[2]-AT[1]):2+(s-AT[2])/(AT[3]-AT[2])
// a soft curve through the four hours, so the light never changes speed all at once
const blend=h=>{const o={};for(const k in HOURS[0]){const g=x=>{const i=clamp(Math.floor(x),0,2);return mix(HOURS[i][k],HOURS[i+1][k],clamp(x-i))};const a=g(clamp(h-.22,0,3)),b=g(h),c=g(clamp(h+.22,0,3));o[k]=Array.isArray(a)?a.map((v,i)=>(v+2*b[i]+c[i])/4):(a+2*b+c)/4}if(h<.01)for(const k in o)o[k]=HOURS[0][k];return o}
const NAMES=['albedo','sky','low','alpha','depth','glow','sway'],SLOT=['sAlb','sSky','sLow','sAlp','sDep','sGlo','sSwa']

export async function living(canvas,{url,touch=false,lost=()=>{}}){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null
 const shader=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},prog=f=>{const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,VS));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);return p}
 const P=[prog(AIR),prog(TOP)],par=gl.getExtension('KHR_parallel_shader_compile') // the phone builds these while the still picture shows
 const wait=ms=>new Promise(r=>setTimeout(r,ms));if(par)for(let i=0;i<200&&!P.every(p=>gl.getProgramParameter(p,par.COMPLETION_STATUS_KHR));i++)await wait(30)
 const L=P.map(p=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('scene: '+(gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join(' ')||gl.getProgramInfoLog(p)));const l={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);l[a.name]=gl.getUniformLocation(p,a.name)}return l})
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
 let dead=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;cancelAnimationFrame(raf);lost()})
 const an=gl.getExtension('EXT_texture_filter_anisotropic');const params=(w,m)=>{if(w===2&&an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,m?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w===2?gl.REPEAT:gl.CLAMP_TO_EDGE)}
 const img=n=>new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=async()=>{try{await i.decode?.()}catch{}ok(i)};i.onerror=()=>no(Error('missing '+n));i.src=url(n)})
 const tex=async(n,{wrap=0,mip=0,one=1}={})=>{const i=await img(n);if(dead)throw Error('lost');const t=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);one?gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,i):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);if(mip)gl.generateMipmap(gl.TEXTURE_2D);params(wrap,mip);return t}
 const blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));params(0,0)
 const sets={},asked={},table={},vt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,vt);params(0,0)
 const A=Promise.all([tex('live/clouds.jpg',{wrap:1,mip:1,one:0}),tex('live/water.jpg',{wrap:2,mip:1,one:0}),tex('live/noise.jpg',{wrap:2,mip:1,one:0}),tex('live/shore.png')])
 const need=(at,k)=>asked[at+k]??=Promise.all([...NAMES.map(n=>tex(`live/${at}-${k}-${n}.webp`,{one:n==='albedo'||n==='glow'?0:1,mip:n!=='depth'})),fetch(url(`live/way-${k}.json`)).then(r=>r.json()).then(j=>table[k]=j)]).then(t=>{sets[at+k]=t.slice(0,7)})
 let raf=0,on=false,T=0,sec=0,last=0,q=touch?.55:1,cap=touch?2:1.6,slow=0,quick=0,W=0,H=0,air=null,want={},say=()=>{}
 const S={at:'vast',cap:28,pace:1,k:'p',walk:null,vid:0,glow:1,heat:0,push:0,zoom:1,yaw:1.86,rate:.20,still:false}
 let V=null
 function pose(e){const R=table[S.k].rows;if(!S.walk&&S.at==='open')return table[S.k].open;const x=clamp(e,0,1)*(R.length-1),i=Math.min(R.length-2,Math.floor(x)),f=x-i;return R[i].map((v,n)=>v+(R[i+1][n]-v)*f)}
 function size(){const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,cap),a=Math.round(w*d),b=Math.round(h*d);if(!w||!h)return false;if(canvas.width!==a||canvas.height!==b){canvas.width=a;canvas.height=b}W=a;H=b
  const m=Math.sqrt(Math.min(1,9e5/(a*b)))*Math.min(1,q),aw=Math.max(8,Math.round(a*Math.min(1,q*(touch?.72:m)))),ah=Math.max(8,Math.round(b*aw/a));if(!air||air.w!==aw||air.h!==ah){if(air){air.t.forEach(t=>gl.deleteTexture(t));gl.deleteFramebuffer(air.f)}const f=gl.createFramebuffer(),t=[0,1].map(()=>gl.createTexture());gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach((x,i)=>{gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,aw,ah,0,gl.RGBA,gl.HALF_FLOAT,null);params(0,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0)});gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);air={f,t,w:aw,h:ah}}return true}
 function draw(){if(dead||!size()||!env)return false;const w=S.walk,set=sets[(w?(w.e<.5?'vast':'door'):S.at)+S.k];if(!set||!table[S.k])return false
  const e=w?w.e:S.at==='door'?1:0,[x,y,z,yaw,hx,hy,px,py,ee]=pose(e),h=blend(S.still?0:hourAt(sec)),pa=table[S.k].asp,ca=W/H,top=mix(S.k==='p'?.22:.45,.5,ee) // when the screen is not the picture's shape, the coast keeps the lantern in view
  const fit=ca>pa?[1,pa/ca]:[ca/pa,1],off=[(1-fit[0])/2,(1-fit[1])*(1-top)],C=[x,y,z],LA=table[S.k].LAMP,ti=.05,B=[Math.sin(S.yaw)*Math.cos(ti),-Math.sin(ti),Math.cos(S.yaw)*Math.cos(ti)]
  const to=C.map((v,i)=>v-LA[i]),n=Math.hypot(...to),an=Math.acos(clamp((to[0]*B[0]+to[1]*B[1]+to[2]*B[2])/n,-1,1)),fl=(Math.exp(-((an/.055)**2))+.30*Math.exp(-((an/.20)**2))+.05*Math.exp(-((an/.5)**2)))*h.Lamp*(1-ee)
  const br=S.still?0:.5-.5*Math.cos(T*Math.PI/2),glow=mix(.55,1,sm(.35,.9,ee))*(1+.26*br*sm(.3,1,ee)+.55*S.heat)+S.push*2.2
  const val={uBig:table[S.k].big?1:0,uHf:[hx,hy],uPan:[px,py],uFit:fit,uOff:off,uZc:S.zc||[.5,.4],uYaw:yaw,uT:3+T,uVid:w?w.mix:0,uZoom:S.zoom,uStars:h.Stars,uExp:h.Exp,uLamp:h.Lamp,uFlash:fl,uHaze:h.Haze,uCloudX:.12+T*.0011,uGl:glow,uBeam:(1-.88*sm(.42,.74,ee))*(S.still?1:mix(1,.26,sm(.6,2.6,hourAt(sec)))),uCalm:.8,uC:C,uB:B,uSun:h.Sun,uZen:h.Zen,uMid:h.Mid,uHor:h.Hor,uGlow:h.Glow,uSunC:h.SunC,uAmb:h.Amb,uLow:h.Low,uClA:h.ClA,uClL:h.ClL,uClH:h.ClH,uDeep:h.Deep,uShal:h.Shal}
  const T0=[...set,w&&V?vt:blank,...env,air.t[0],air.t[1]],TN=[...SLOT,'tV','tCl','tWa','tNo','tSh','a0','a1']
  for(let i=0;i<2;i++){gl.useProgram(P[i]);gl.bindFramebuffer(gl.FRAMEBUFFER,i?null:air.f);const rw=i?W:air.w,rh=i?H:air.h;gl.viewport(0,0,rw,rh);const l=L[i],n=i?14:12;for(let j=0;j<14;j++){if(j>=n||!l[TN[j]])continue;gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(gl.TEXTURE_2D,T0[j]);gl.uniform1i(l[TN[j]],j)}if(!i){gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,null)}
   if(l.R)gl.uniform2f(l.R,rw,rh);if(l.uS)gl.uniform1f(l.uS,2*hy*fit[1]/rh/S.zoom);for(const k in val){const u=l[k],v=val[k];if(!u)continue;Array.isArray(v)?v.length===2?gl.uniform2fv(u,v):gl.uniform3fv(u,v):gl.uniform1f(u,v)}gl.drawArrays(gl.TRIANGLES,0,3)}
  return true}
 function frame(now){raf=0;if(!on||dead)return;raf=requestAnimationFrame(frame);const dt=last?(now-last)/1000:.016;last=now;const d=Math.min(dt,.1);T+=d;age(d);S.yaw-=d*S.rate;S.rate+=(.36-S.rate)*Math.min(1,d*.6);S.tick?.(d)
  draw() // keep up with the hand-held: give away picture size before giving away frames
  if(!document.hidden&&dt<.25){if(dt>.024)slow+=dt;else slow=Math.max(0,slow-dt*.7);if(dt<.0185)quick+=dt;else quick=0;if(slow>.9&&(q>(touch?.36:.5)||cap>1.5)){if(q>(touch?.42:.56))q=Math.max(touch?.36:.5,q*.84);else if(touch)cap=1.5;else q=.5;slow=0;quick=-6}else if(quick>5&&q<(touch?.8:1)){q=Math.min(touch?.8:1,q*1.12);quick=0}}}
 // the night holds (cap) until the visitor has been inside; then the day may come
 function age(d){if(sec<S.cap)sec=Math.min(S.cap,sec+d*S.pace)}
 let env=null;A.then(t=>env=t)
 const api={need:(at,k)=>Promise.all([A,need(at,k)]),S,draw,get time(){return T},get seconds(){return sec},set seconds(v){sec=v},step(d){T+=d;age(d);S.yaw-=d*S.rate;S.rate+=(.36-S.rate)*Math.min(1,d*.6);S.tick?.(d);return draw()},get quality(){return[q,cap,air?.w,air?.h,W,H]},get dead(){return dead},
  has:(at,k)=>!!(sets[at+k]&&env&&table[k]),
  play(){if(on||dead)return;on=true;last=0;slow=quick=0;raf=requestAnimationFrame(frame)},pause(){on=false;cancelAnimationFrame(raf);raf=0},
  // the walk to the door: a film of colour and light, lit here for the hour it is now. Every film frame says which moment of the walk it is, so sea and sky stay with the land
  async walk(v){if(dead)return false;const D=(table[S.k].rows.length-1)/30;V=v;v.currentTime=0;const take=m=>{gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,vt);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v);const e=clamp(m/D),a=m,b=D-m;S.walk={e,mix:Math.min(sm(.0,.35,a),sm(.0,.5,b))}}
   try{await v.play()}catch{V=null;return false}
   return new Promise(ok=>{let end=false;const done=r=>{if(end)return;end=true;clearInterval(guard);v.pause();S.walk=null;if(r)S.at='door';V=null;ok(r)};let seen=performance.now(),was=-1;S.stop=()=>done(false);const guard=setInterval(()=>{if(v.currentTime!==was){was=v.currentTime;seen=performance.now()}else if(performance.now()-seen>1800&&!document.hidden)done(v.currentTime>D-.3)},200)
    v.onended=()=>done(true);const go=(n,m)=>{if(end||dead)return done(false);take(m?m.mediaTime:v.currentTime);if((m?m.mediaTime:v.currentTime)>=D-.02)return done(true);v.requestVideoFrameCallback?v.requestVideoFrameCallback(go):requestAnimationFrame(go)};v.requestVideoFrameCallback?v.requestVideoFrameCallback(go):requestAnimationFrame(go)})},
  // where the lamp is, in parts of the screen (for tests)
  drop(at,k){const s=sets[at+k];if(s){s.forEach(t=>gl.deleteTexture(t));delete sets[at+k];delete asked[at+k]}}}
 return api}
