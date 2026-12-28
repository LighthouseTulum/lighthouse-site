// The round church: a panorama on a cylinder, bent back to what the eye sees. It can turn, and one arch's light can gather and run down the floor.
// Plain WebGL. Without it the same view is drawn a column at a time on an ordinary canvas, and turning is a melt from one view to the next.
const D=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`
const FS=n=>`#version 300 es
precision highp float;uniform sampler2D pic,slab,sunny,lamps;uniform vec2 size;uniform vec3 eye;uniform vec4 span;uniform vec4 A[${n}];uniform vec4 L[${n}];uniform float dusk,edge,time,low,seam,small,wide,plain;uniform vec4 sea;out vec4 o;
float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
// the picture made small loses its joints to the blur of shrinking: four looks to a pixel, a sharper size of the picture, and the lost edge given back
vec3 crisp(vec2 st,vec2 X,vec2 Y){vec2 P=X*.5,Q=Y*.5;vec3 c=(textureGrad(pic,st+.125*X+.375*Y,P,Q).rgb+textureGrad(pic,st-.375*X+.125*Y,P,Q).rgb+textureGrad(pic,st+.375*X-.125*Y,P,Q).rgb+textureGrad(pic,st-.125*X-.375*Y,P,Q).rgb)*.25;
 if(small>0.){vec3 b=(textureGrad(pic,st+1.3*X,X,Y).rgb+textureGrad(pic,st-1.3*X,X,Y).rgb+textureGrad(pic,st+1.3*Y,X,Y).rgb+textureGrad(pic,st-1.3*Y,X,Y).rgb)*.25;c=clamp(c+small*clamp(c-b,-.16,.10),0.,1.);}return c;}
// through the sea arch: the picture's own pixels, moved. e: how deep inside the opening, so nothing of the stone ever moves
vec3 outside(float th,float v,vec2 st,float e,float in_,vec2 X,vec2 Y){vec2 u=vec2(1./(span.y-span.x),-1./(span.z+span.w)); // one radian, one height, as parts of the picture
 float up=ss(.05,.12,v)*min(1.,in_/.024);vec3 sky=vec3(0.);for(int k=0;k<2;k++){float p=fract(time/46.+.5*float(k)),w=1.-abs(2.*p-1.);sky+=w*textureGrad(pic,st+vec2((p-.5)*.034*up*u.x,0.),X,Y).rgb;} // clouds: two slow drifts, each fading where the other is strong
 float d=max(0.,-v),z=1./(d+.012),near=ss(.001,.03,d)*e,x=th*z;float roll=sin(z*1.15+time*.95+1.7*ns(vec2(x*.5,z*.35+time*.12)))+.6*sin(z*2.3+x*.6+time*1.5);
 vec3 c=mix(sky,textureGrad(pic,st+vec2(.0016*sin(z*1.9+time*.8+x)*near*u.x,.0030*roll*near*u.y),X,Y).rgb,ss(-.002,.002,-v));c=lin(c);
 float way=exp(-pow((th-.019)/(.020+.10*d),2.))*ss(.0,.006,d)*e,tw=ns(vec2(x*7.,z*4.2-time*1.1))*ns(vec2(x*5.+time*.7,z*7.+time*.5));c*=1.+near*.07*roll;c+=way*vec3(1.,.93,.80)*(.85*ss(.34,.80,tw)-.08);return c;}
// the floor in shade keeps the cooler tone of the large picture
vec3 shady(vec3 c){return mix(c,c*vec3(.72,.79,.93),1.-ss(.66,.86,pow(dot(c,vec3(.3,.6,.1)),.4545)));}
vec3 under(vec2 st){return shady(lin(textureLod(pic,st,6.6).rgb));}
void main(){vec2 q=vec2(gl_FragCoord.x-size.x*.5,gl_FragCoord.y-eye.z)/eye.y; // eye: turn, distance, height of the horizon from the foot of the picture
 float f=atan(q.x),th=eye.x+f,v=q.y*cos(f);vec2 st=vec2((th-span.x)/(span.y-span.x),(span.z-v)/(span.z+span.w));
 vec2 X=dFdx(st),Y=dFdy(st),t=vec2(q.x/wide+.5,(-q.y-seam)/wide/1.40625),tX=dFdx(t),tY=dFdy(t);vec3 c;float g=0.,sd=v>sea.w?length(vec2(th,(v-sea.w)*sea.x/(sea.y-sea.w)))-sea.x:abs(th)-sea.x; // sd: how far outside the opening of the sea arch
 if(time>0.&&sd<0.&&v>sea.z)c=outside(th,v,st,ss(.002,.016,-sd)*ss(.0,.012,v-sea.z),max(0.,-sd-.010),X,Y);else c=lin(crisp(st,X,Y));
 if(small>0.){ // on a phone the stone keeps the deeper, cooler tone it has in the large picture, and the wall falls into shade towards the sides
  float wall=ss(-.13,-.08,v)*step(0.,sd),dim=1.-ss(.42,.80,pow(dot(c,vec3(.3,.6,.1)),.4545));c=mix(c,c*vec3(.70,.84,1.16),wall*dim);c*=1.-wall*.34*ss(.82,1.05,abs(gl_FragCoord.x/size.x*2.-1.));c*=1.-wall*.16*ss(.34,.60,v);
  c=mix(c,shady(c),ss(-.10,-.13,v));}
 if(small>0.){ // on a phone the drawn joints fade out before the picture ends, the stone lies plain for a hand's breadth, and the slabs of the page come up out of it, faint: no line where one floor becomes the other
  float w=ss(-seam+.21,-seam+.03,q.y);if(w>0.){vec3 y=vec3(.3,.6,.1),mean=vec3(213.,198.,169.)/255.,k=under(vec2(st.x,(span.z+(seam-.05)*cos(f))/(span.z+span.w))),l=under(st);l=q.y<-seam+.05?mix(l,k*mix(1.,dot(l,y)/dot(k,y),.5),ss(-seam+.05,-seam-.02,q.y)):l;
   float a=ss(-seam-.72,-seam,q.y),p=mix(plain,1.,ss(-seam-.30,-seam-.05,q.y));vec3 b=lin(mix(textureGrad(slab,t,tX,tY).rgb,mean,p))*mix(vec3(1.),clamp(l/lin(mean),.15,2.5),a);b*=1.+.05*p*(ns(q*26.)+ns(q*61.)-1.);c=mix(c,b,w);}
 }else{if(q.y<-seam){ // past this joint the flat slabs of the page begin, still in the light and shade of the room
  float a=ss(-seam-.34,-seam,q.y);vec3 m=lin(textureLod(slab,t,9.).rgb),l=lin(textureLod(pic,st,5.).rgb);c=lin(mix(textureGrad(slab,t,tX,tY).rgb,textureLod(slab,t,6.).rgb,.45*a))*mix(vec3(1.),clamp(mix(vec3(dot(l,vec3(.3,.6,.1))/dot(m,vec3(.3,.6,.1))),l/m,.45),.2,1.6),a);}
 c*=1.-.42*exp(-pow((q.y+seam)/.0042,2.));}
 if(time>0.){ // the sun, now and then behind something thin: on the floor, on the stone round the sea arch, in the round window
  float slow=.5*sin(time*.61)+.32*sin(time*.97+1.3)+.28*sin(time*.37+.6)+.22*sin(time*1.73+2.);vec2 G=vec2(sin(th),cos(th))/max(.02,-v);
  float sun=textureLod(sunny,st,0.).r*ss(low,low*.72,-q.y),lamp=textureLod(lamps,st,0.).r*ss(low,low*.72,-q.y),leaf=v<-.1?ns(G*vec2(1.5,.7)+vec2(time*.10,-time*.06))-.5:0.; // sunny, lamps: which part of the light in each spot is the sun's, and which the arches'
  float own=0.;for(int i=0;i<${n};i++)own+=L[i].w*exp(-pow((th-A[i].x)/(A[i].y*1.7),2.));
  c*=1.+sun*(.11*slow+.34*leaf)+lamp*.13*(own-.5);c*=1.+.05*slow*(1.-ss(.040,.055,length(vec2(th,v-.448))));}
 for(int i=0;i<${n};i++){float on=L[i].x;if(on<=0.)continue;vec4 a=A[i];float x=th-a.x,R=a.y,sp=L[i].z;if(abs(x)>R*3.6)continue;
  float d=v>sp?length(vec2(x,(v-sp)*R/(a.z-sp)))-R:abs(x)-R,T=max(0.,(a.w-v)/.36),fl=ss(0.,.006,a.w-v); // d: how far outside the opening. T: how far down the floor
  float in_=(1.-ss(-.003,.003,d))*(1.-fl),spill=exp(-max(0.,d)/(R*.62))*(1.-ss(0.,.10,T))*(1.-in_)*ss(R*2.4,R*1.1,d);
  float half_=R*(1.05+1.1*T),pen=R*(.14+1.2*T),run=1.-ss(L[i].y-.35,L[i].y,T),ray=fl*(1.-ss(half_-pen*.5,half_+pen,abs(x)))*ss(R*3.5,R*2.4,abs(x))*mix(1.,.30,min(1.,T*.45))*run,soft=fl*.30*exp(-pow(x/(R*(1.7+min(T,.6))),2.))*run*ss(R*3.5,R*2.2,abs(x));
  vec3 w=c*(1.+3.6*spill);float m=max(w.r,max(w.g,w.b)),t=m<.6?m:.6+.4*(1.-exp(-(m-.6)/.4));w=mix(w*t/m,t*vec3(1.,.80,.50),min(.85,max(0.,(m-.35)*1.3))*spill); // bright stone turns to warm cream, never to yellow
  vec3 n=1.-pow(1.-c,vec3(3.,2.2,1.8));n.g=min(n.g,n.r*.87);n.b=min(n.b,n.r*.66);
  vec3 r=c+min(c,vec3(.2))*2.6*(ray+soft*.6)*vec3(1.1,.95,.85)+vec3(1.,.78,.5)*.17*ray;r=mix(r,min(r,r.r*vec3(1.,.83,.60)),ray);r=min(r,vec3(.97,.86,.68));
  vec3 lit=mix(mix(w,n,in_),r,fl);float cover=max(max(in_,ss(0.,.2,spill)),fl*ss(0.,.12,ray+soft));c=mix(c,lit,on*cover);g=max(g,on*max(max(in_,spill),max(ray,soft)));}
 c*=1.-dusk*(1.-g);
 float a=ss(-span.w,-span.w+.03,v)*ss(0.,edge,gl_FragCoord.y);c=pow(clamp(c,0.,1.),vec3(1./2.2))+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c*a,a);}`

export function round(canvas,ROUND,arches,{lost}){
 const S={yaw:0,f:600,hy:200,W:0,H:0,dpr:1,zoom:1,lift:0,light:arches.map(()=>0),glim:arches.map(()=>0),dusk:0,living:false},n=arches.length,span=[ROUND.from*D,ROUND.to*D,ROUND.up,ROUND.down]
 let gl=null,pr,tex={},U={},pic=null,dead=false,ctx=null
 const max=()=>gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):4096
 function start(){gl=window.__nogl?null:canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,preserveDrawingBuffer:true});if(!gl)return false
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS(n)));gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.info('stills only:',gl.getProgramInfoLog(pr));return false}
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
  for(const k of['pic','size','eye','span','A','L','dusk','edge','slab','time','low','seam','sea','small','plain','sunny','lamps','wide'])U[k]=gl.getUniformLocation(pr,k);gl.uniform1i(U.pic,0);gl.uniform1i(U.slab,1);gl.uniform1i(U.sunny,2);gl.uniform1i(U.lamps,3);gl.uniform1f(U.seam,ROUND.seam);{const a=arches.find(a=>a.out);gl.uniform4f(U.sea,a.w*D,a.top,a.foot,a.spring)}gl.uniform4f(U.span,...span);gl.uniform4fv(U.A,arches.flatMap(a=>[a.at*D,a.w*D,a.top,a.foot]));return true}
 const live=start();if(!live){ // the other way: an ordinary canvas. One that has been asked for WebGL cannot be used again
  if(gl||window.__nogl===undefined){const c=canvas.cloneNode();canvas.replaceWith(c);canvas=c}gl=null;ctx=canvas.getContext('2d')}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;lost?.()})
 function up(unit,src,mip,again){let t=tex[unit];if(!t)t=tex[unit]=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,unit>1?gl.NONE:gl.BROWSER_DEFAULT_WEBGL);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(again)for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.REPEAT);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)}
 const picture=im=>{pic=im;if(!gl)return;let s=im;if(im.naturalWidth>max()){s=document.createElement('canvas');s.width=max();s.height=im.naturalHeight*max()/im.naturalWidth;s.getContext('2d').drawImage(im,0,0,s.width,s.height)}up(0,s,true)}

 const floor=im=>{if(gl)up(1,im,true,true)},shares=(k,im)=>{if(gl)up(2+k,im)}
 // ---------- where things are ----------
 const focal=()=>S.f*S.zoom,horizon=()=>S.hy+S.lift
 const at=(deg,v)=>{const a=deg*D-S.yaw;if(Math.abs(a)>1.45)return[a>0?1e5:-1e5,0];return[S.W/2+Math.tan(a)*focal(),horizon()-v/Math.cos(a)*focal()]}
 // part: only the hero itself, for the small movements between two real changes
 function draw(part){if(!pic||!S.W||dead)return;const w=Math.round(S.W*S.dpr),h=Math.round(S.tall*S.dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  if(gl){const T=S.living?performance.now()/1000%5000+1:0;if(part){gl.enable(gl.SCISSOR_TEST);gl.scissor(0,h-Math.round(S.H*S.dpr),w,Math.round(S.H*S.dpr))}else gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,w,h);gl.uniform1f(U.time,T);gl.uniform1f(U.small,S.crisp||0);gl.uniform1f(U.wide,S.slab||2);gl.uniform1f(U.plain,S.plain||0);gl.uniform1f(U.low,(S.H-S.hy)/S.f);gl.uniform2f(U.size,w,h);gl.uniform3f(U.eye,S.yaw,focal()*S.dpr,h-horizon()*S.dpr);gl.uniform4fv(U.L,S.light.flatMap((u,i)=>[Math.max(smooth(0,.42,u),.36*S.glim[i]),u>=1?9:.05+Math.max(1.75*smooth(.22,1,u),u?0:.42*S.glim[i]),arches[i].spring,T&&!arches[i].out?.5+.5*Math.sin(T*(.52+.071*(i*5%7))+i*2.4):0]));gl.uniform1f(U.dusk,.18*S.dusk);gl.uniform1f(U.edge,(S.edge||90)*S.dpr);gl.drawArrays(gl.TRIANGLES,0,3);return}
  // a column at a time
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);const F=focal()*S.dpr,hy=horizon()*S.dpr,pw=pic.naturalWidth,ph=pic.naturalHeight,P=pw/(span[1]-span[0]),V=ph/(span[2]+span[3]),col=Math.max(1,Math.round(S.dpr))
  const strip=(im,p,topv,botv)=>{for(let i=0;i<w;i+=col){const a=Math.atan((i+col/2-w/2)/F),th=S.yaw+a-span[0],k=F/Math.cos(a);const sx=clamp(th*p,0,im.width-2||pw-2);ctx.drawImage(im,sx,0,Math.max(1,p*col*Math.cos(a)/k),im.naturalHeight||im.height,i,hy-topv*k,col,(topv-botv)*k)}}
  strip(pic,P,span[2],-span[3]);if(S.dusk){ctx.fillStyle=`rgba(20,12,4,${.14*S.dusk})`;ctx.fillRect(0,0,w,h)}
  arches.forEach((a,i)=>{const u=S.light[i];if(!u)return;const[l,t]=at(a.at-a.w,a.top).map(q=>q*S.dpr),[r,f]=at(a.at+a.w,a.foot).map(q=>q*S.dpr),R=(r-l)/2,cx=(l+r)/2;ctx.save();ctx.globalAlpha=smooth(0,.42,u);const glow=ctx.createRadialGradient(cx,t+R,R*.2,cx,t+R,R*3);glow.addColorStop(0,'#ffdf9acc');glow.addColorStop(.35,'#ffcf8060');glow.addColorStop(1,'#ffcf8000');ctx.globalCompositeOperation='soft-light';ctx.fillStyle=glow;ctx.fillRect(cx-R*3,t-R*2.2,R*6,f-t+R*2.2)
   ctx.beginPath();ctx.moveTo(l,f);ctx.lineTo(l,t+R);ctx.arc(cx,t+R,R,Math.PI,0);ctx.lineTo(r,f);ctx.closePath();ctx.fillStyle='#ffe9b8aa';ctx.fill();ctx.globalCompositeOperation='screen';const y2=f+(h-f)*smooth(.22,1,u),g=ctx.createLinearGradient(0,f,0,Math.max(f+1,y2));g.addColorStop(0,'#c8965ccc');g.addColorStop(1,u>=1?'#b0804a99':'#b0804a00');ctx.fillStyle=g;const[a2]=at(a.at-a.w*1.5,0),[b2]=at(a.at+a.w*1.5,0);ctx.filter=`blur(${R*.12}px)`;ctx.beginPath();ctx.moveTo(l,f);ctx.lineTo(r,f);const e=(b2-a2)*S.dpr;ctx.lineTo(cx+(cx-w/2)*.6+e/2,h);ctx.lineTo(cx+(cx-w/2)*.6-e/2,h);ctx.fill();ctx.restore()})
  ctx.globalCompositeOperation='destination-in';const m=ctx.createLinearGradient(0,h-(S.edge||90)*S.dpr,0,h);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');ctx.fillStyle=m;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over'}
 return{S,at,draw,picture,floor,shares,focal,get canvas(){return canvas},get live(){return!!gl&&!dead},get ready(){return!!pic}}}
