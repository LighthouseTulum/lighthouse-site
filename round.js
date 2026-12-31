// The round church: a panorama on a cylinder, bent back to what the eye sees. It can turn, and one arch's light can gather and run down the floor.
// Plain WebGL. Without it the same view is drawn a column at a time on an ordinary canvas, and turning is a melt from one view to the next.
const D=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
// Notes for the shader. eye: turn, distance, height of the horizon from the foot of the picture. full: how far the floor runs below the horizon, in viewing distances; from .34 on it is drawn out to reach the foot of the screen (bend() says the same for things that lie on it). Over the top of the picture the wall's own courses come again.
// crisp: the picture made small loses its joints, so four looks to a pixel and the lost edge given back. shady: the floor in shade keeps the cooler tone. outside: the sea and clouds are the picture's own pixels, moved; nothing of the stone moves
// small: on a phone the stone is deeper and cooler, and the wall falls into shade towards the sides. sunny, lamps: which part of the light in each spot is the sun's, and which the arches'
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`
const FS=n=>`#version 300 es
precision highp float;uniform sampler2D pic,sunny,lamps;uniform vec2 size;uniform vec3 eye;uniform vec4 span;uniform vec4 A[${n}];uniform vec4 L[${n}];uniform float dusk,time,small,full;uniform vec4 sea;out vec4 o;
float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 crisp(vec2 st,vec2 X,vec2 Y){vec2 P=X*.5,Q=Y*.5;vec3 c=(textureGrad(pic,st+.125*X+.375*Y,P,Q).rgb+textureGrad(pic,st-.375*X+.125*Y,P,Q).rgb+textureGrad(pic,st+.375*X-.125*Y,P,Q).rgb+textureGrad(pic,st-.125*X-.375*Y,P,Q).rgb)*.25;
 if(small>0.){vec3 b=(textureGrad(pic,st+1.3*X,X,Y).rgb+textureGrad(pic,st-1.3*X,X,Y).rgb+textureGrad(pic,st+1.3*Y,X,Y).rgb+textureGrad(pic,st-1.3*Y,X,Y).rgb)*.25;c=clamp(c+small*clamp(c-b,-.16,.10),0.,1.);}return c;}
vec3 outside(float th,float v,vec2 st,float e,float in_,vec2 X,vec2 Y){vec2 u=vec2(1./(span.y-span.x),-1./(span.z+span.w));
 float up=ss(.05,.12,v)*min(1.,in_/.024);vec3 sky=vec3(0.);for(int k=0;k<2;k++){float p=fract(time/46.+.5*float(k)),w=1.-abs(2.*p-1.);sky+=w*textureGrad(pic,st+vec2((p-.5)*.034*up*u.x,0.),X,Y).rgb;}
 float d=max(0.,-v),z=1./(d+.012),near=ss(.001,.03,d)*e,x=th*z;float roll=sin(z*1.15+time*.95+1.7*ns(vec2(x*.5,z*.35+time*.12)))+.6*sin(z*2.3+x*.6+time*1.5);
 vec3 c=mix(sky,textureGrad(pic,st+vec2(.0016*sin(z*1.9+time*.8+x)*near*u.x,.0030*roll*near*u.y),X,Y).rgb,ss(-.002,.002,-v));c=lin(c);
 float way=exp(-pow((th-.019)/(.020+.10*d),2.))*ss(.0,.006,d)*e,tw=ns(vec2(x*7.,z*4.2-time*1.1))*ns(vec2(x*5.+time*.7,z*7.+time*.5));c*=1.+near*.07*roll;c+=way*vec3(1.,.93,.80)*(.85*ss(.34,.80,tw)-.08);return c;}
vec3 shady(vec3 c){return mix(c,c*vec3(.72,.79,.93),1.-ss(.66,.86,pow(dot(c,vec3(.3,.6,.1)),.4545)));}
void main(){vec2 q=vec2(gl_FragCoord.x-size.x*.5,gl_FragCoord.y-eye.z)/eye.y;
 if(q.y<-.34){float y=-q.y,d=y-.34,k=max(0.,1./.60-1./(full-.34)),p=.34+d/(1.+k*d);q*=p/y;}
 float f=atan(q.x),th=eye.x+f,v=q.y*cos(f);vec2 st=vec2((th-span.x)/(span.y-span.x),(span.z-v)/(span.z+span.w));
 if(st.y<0.)st.y=.09-abs(mod(-st.y,.18)-.09);
 vec2 X=dFdx(st),Y=dFdy(st);vec3 c;float g=0.,sd=v>sea.w?length(vec2(th,(v-sea.w)*sea.x/(sea.y-sea.w)))-sea.x:abs(th)-sea.x;
 if(time>0.&&sd<0.&&v>sea.z)c=outside(th,v,st,ss(.002,.016,-sd)*ss(.0,.012,v-sea.z),max(0.,-sd-.010),X,Y);else c=lin(crisp(st,X,Y));
 if(small>0.){
  float wall=ss(-.13,-.08,v)*step(0.,sd),dim=1.-ss(.42,.80,pow(dot(c,vec3(.3,.6,.1)),.4545));c=mix(c,c*vec3(.70,.84,1.16),wall*dim);c*=1.-wall*.34*ss(.82,1.05,abs(gl_FragCoord.x/size.x*2.-1.));c*=1.-wall*.16*ss(.34,.60,v);
  c=mix(c,shady(c),ss(-.10,-.13,v));}
 float deep=ss(-.34,-.60,v);if(deep>0.)c=mix(c,shady(lin(textureGrad(pic,st,X*3.,Y*3.).rgb)),.8*deep);c*=1.-.62*ss(.50,1.15,v);c*=1.-.36*ss(.75,1.25,-(gl_FragCoord.y-eye.z)/eye.y/full*1.2);
 if(time>0.){
  float slow=.5*sin(time*.61)+.32*sin(time*.97+1.3)+.28*sin(time*.37+.6)+.22*sin(time*1.73+2.);vec2 G=vec2(sin(th),cos(th))/max(.02,-v);
  float sun=textureLod(sunny,st,0.).r,lamp=textureLod(lamps,st,0.).r,leaf=v<-.1?ns(G*vec2(1.5,.7)+vec2(time*.10,-time*.06))-.5:0.;
  float own=0.;for(int i=0;i<${n};i++)own+=L[i].w*exp(-pow((th-A[i].x)/(A[i].y*1.7),2.));
  c*=1.+sun*(.11*slow+.34*leaf)+lamp*.13*(own-.5);c*=1.+.05*slow*(1.-ss(.040,.055,length(vec2(th,v-.448))));}
 for(int i=0;i<${n};i++){float on=L[i].x;if(on<=0.)continue;vec4 a=A[i];float x=th-a.x,R=a.y,sp=L[i].z;if(abs(x)>R*3.6)continue;
  float d=v>sp?length(vec2(x,(v-sp)*R/(a.z-sp)))-R:abs(x)-R,T=max(0.,(a.w-v)/.36),fl=ss(0.,.006,a.w-v);
  float in_=(1.-ss(-.003,.003,d))*(1.-fl),spill=exp(-max(0.,d)/(R*.62))*(1.-ss(0.,.10,T))*(1.-in_)*ss(R*2.4,R*1.1,d);
  float half_=R*(1.05+1.1*T),pen=R*(.14+1.2*T),run=1.-ss(L[i].y-.35,L[i].y,T),ray=fl*(1.-ss(half_-pen*.5,half_+pen,abs(x)))*ss(R*3.5,R*2.4,abs(x))*mix(1.,.30,min(1.,T*.45))*run,soft=fl*.30*exp(-pow(x/(R*(1.7+min(T,.6))),2.))*run*ss(R*3.5,R*2.2,abs(x));
  vec3 w=c*(1.+3.6*spill);float m=max(w.r,max(w.g,w.b)),t=m<.6?m:.6+.4*(1.-exp(-(m-.6)/.4));w=mix(w*t/m,t*vec3(1.,.80,.50),min(.85,max(0.,(m-.35)*1.3))*spill);
  vec3 n=1.-pow(1.-c,vec3(3.,2.2,1.8));n.g=min(n.g,n.r*.87);n.b=min(n.b,n.r*.66);
  vec3 r=c+min(c,vec3(.2))*2.6*(ray+soft*.6)*vec3(1.1,.95,.85)+vec3(1.,.78,.5)*.17*ray;r=mix(r,min(r,r.r*vec3(1.,.83,.60)),ray);r=min(r,vec3(.97,.86,.68));
  vec3 lit=mix(mix(w,n,in_),r,fl);float cover=max(max(in_,ss(0.,.2,spill)),fl*ss(0.,.12,ray+soft));c=mix(c,lit,on*cover);g=max(g,on*max(max(in_,spill),max(ray,soft)));}
 c*=1.-dusk*(1.-g);
 c=pow(clamp(c,0.,1.),vec3(1./2.2))+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c,1.);}`

// from the screen to the flat floor and back, in viewing distances below the horizon
const K=full=>Math.max(0,1/.60-1/(full-.34))
export const flat=(y,full)=>y>.34?.34+(y-.34)/(1+K(full)*(y-.34)):y
export const bend=(p,full)=>{const d=p-.34,k=1-K(full)*d;return d>0?k>.02?.34+d/k:99:p}

export function round(canvas,ROUND,arches,{lost}){
 const S={yaw:0,f:600,hy:200,W:0,H:0,dpr:1,zoom:1,lift:0,light:arches.map(()=>0),glim:arches.map(()=>0),dusk:0,living:false},n=arches.length,span=[ROUND.from*D,ROUND.to*D,ROUND.up,ROUND.down]
 let gl=null,pr,tex={},U={},pic=null,wall=null,dead=false,ctx=null
 const max=()=>gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):4096
 function start(){if(!window.__nogl)canvas.dataset.asked=1;gl=window.__nogl?null:canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,preserveDrawingBuffer:true});if(!gl)return false
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS(n)));gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.info('stills only:',gl.getProgramInfoLog(pr));return false}
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
  for(const k of['pic','size','eye','span','A','L','dusk','time','sea','small','full','sunny','lamps'])U[k]=gl.getUniformLocation(pr,k);gl.uniform1i(U.pic,0);gl.uniform1i(U.sunny,1);gl.uniform1i(U.lamps,2);{const a=arches.find(a=>a.out);gl.uniform4f(U.sea,a.w*D,a.top,a.foot,a.spring)}gl.uniform4f(U.span,...span);gl.uniform4fv(U.A,arches.flatMap(a=>[a.at*D,a.w*D,a.top,a.foot]));return true}
 const live=start();if(!live){ // the other way: an ordinary canvas. One that has been asked for WebGL cannot be used again
  if(canvas.dataset.asked){const c=canvas.cloneNode();delete c.dataset.asked;canvas.replaceWith(c);canvas=c}gl=null;ctx=canvas.getContext('2d')}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;lost?.()})
 function up(unit,src,mip){let t=tex[unit];if(!t)t=tex[unit]=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,unit?gl.NONE:gl.BROWSER_DEFAULT_WEBGL);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)}
 const picture=im=>{pic=im;if(!gl){wall=document.createElement('canvas');const h=Math.round(1600*im.naturalHeight/im.naturalWidth),u=Math.round(h*span[2]/(span[2]+span[3])),c=wall.getContext('2d');wall.width=1600;wall.height=h+u;c.drawImage(im,0,u,1600,h);const b=Math.round(h*.09);for(let y=u,k=1;y>0;y-=b,k=-k){c.save();c.translate(0,k>0?y:y-b);c.scale(1,-k);c.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*.09,0,0,1600,b);c.restore()}return}let s=im;if(im.naturalWidth>max()){s=document.createElement('canvas');s.width=max();s.height=im.naturalHeight*max()/im.naturalWidth;s.getContext('2d').drawImage(im,0,0,s.width,s.height)}up(0,s,true)}
 const shares=(k,im)=>{if(gl)up(1+k,im)}
 // ---------- where things are ----------
 const focal=()=>S.f*S.zoom,horizon=()=>S.hy+S.lift
 const at=(deg,v)=>{const a=deg*D-S.yaw;if(Math.abs(a)>1.45)return[a>0?1e5:-1e5,0];return[S.W/2+Math.tan(a)*focal(),horizon()-v/Math.cos(a)*focal()]}
 function draw(){if(!pic||!S.W||dead)return;const w=Math.round(S.W*S.dpr),h=Math.round(S.H*S.dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  if(gl){const T=S.living?performance.now()/1000%5000+1:0;gl.viewport(0,0,w,h);gl.uniform1f(U.time,T);gl.uniform1f(U.small,S.crisp||0);gl.uniform1f(U.full,S.full);gl.uniform2f(U.size,w,h);gl.uniform3f(U.eye,S.yaw,focal()*S.dpr,h-horizon()*S.dpr);gl.uniform4fv(U.L,S.light.flatMap((u,i)=>[Math.max(smooth(0,.42,u),.36*S.glim[i]),u>=1?9:.05+Math.max(1.75*smooth(.22,1,u),u?0:.42*S.glim[i]),arches[i].spring,T&&!arches[i].out?.5+.5*Math.sin(T*(.52+.071*(i*5%7))+i*2.4):0]));gl.uniform1f(U.dusk,.18*S.dusk);gl.drawArrays(gl.TRIANGLES,0,3);return}
  // a column at a time, flat; then the floor again, row by row, drawn out as in the shader
  ctx.setTransform(1,0,0,1,0,0);const F=focal()*S.dpr,hy=horizon()*S.dpr,P=wall.width/(span[1]-span[0]),V=wall.height/(span[2]*2+span[3]),low=Math.min(h,Math.round(hy+.34*F)),col=Math.max(1,Math.round(S.dpr)),fl=document.createElement('canvas');fl.width=w;fl.height=Math.max(1,Math.min(h,Math.ceil(hy+flat(S.full,S.full)*F)+2));const c=fl.getContext('2d')
  for(let i=0;i<w;i+=col){const a=Math.atan((i+col/2-w/2)/F),k=F/Math.cos(a);c.drawImage(wall,clamp((S.yaw+a-span[0])*P,0,wall.width-2),0,Math.max(1,P*col*Math.cos(a)/k),wall.height,i,hy-2*span[2]*k,col,wall.height/V*k)}
  ctx.drawImage(fl,0,0);for(let y=low;y<h;y++){const q=(y-hy)/F,p=flat(q,S.full),r=p/q;ctx.drawImage(fl,w/2*(1-r),Math.min(fl.height-1,hy+p*F),w*r,1,0,y,w,1)}
  const m=ctx.createLinearGradient(0,0,0,h);m.addColorStop(0,'#1a120899');m.addColorStop(clamp((hy-.55*F)/h,0,1),'#1a120800');m.addColorStop(.7,'#1a120800');m.addColorStop(1,'#1a120850');ctx.fillStyle=m;ctx.fillRect(0,0,w,h);if(S.dusk){ctx.fillStyle=`rgba(20,12,4,${.14*S.dusk})`;ctx.fillRect(0,0,w,h)}
  arches.forEach((a,i)=>{const u=S.light[i];if(!u)return;const[l,t]=at(a.at-a.w,a.top).map(q=>q*S.dpr),[r,f]=at(a.at+a.w,a.foot).map(q=>q*S.dpr),R=(r-l)/2,cx=(l+r)/2;ctx.save();ctx.globalAlpha=smooth(0,.42,u);const glow=ctx.createRadialGradient(cx,t+R,R*.2,cx,t+R,R*3);glow.addColorStop(0,'#ffdf9acc');glow.addColorStop(.35,'#ffcf8060');glow.addColorStop(1,'#ffcf8000');ctx.globalCompositeOperation='soft-light';ctx.fillStyle=glow;ctx.fillRect(cx-R*3,t-R*2.2,R*6,f-t+R*2.2)
   ctx.beginPath();ctx.moveTo(l,f);ctx.lineTo(l,t+R);ctx.arc(cx,t+R,R,Math.PI,0);ctx.lineTo(r,f);ctx.closePath();ctx.fillStyle='#ffe9b8aa';ctx.fill();ctx.globalCompositeOperation='screen';const y2=f+(h-f)*smooth(.22,1,u),g=ctx.createLinearGradient(0,f,0,Math.max(f+1,y2));g.addColorStop(0,'#c8965ccc');g.addColorStop(1,u>=1?'#b0804a99':'#b0804a00');ctx.fillStyle=g;const[a2]=at(a.at-a.w*1.5,0),[b2]=at(a.at+a.w*1.5,0);ctx.filter=`blur(${R*.12}px)`;ctx.beginPath();ctx.moveTo(l,f);ctx.lineTo(r,f);const e=(b2-a2)*S.dpr;ctx.lineTo(cx+(cx-w/2)*.6+e/2,h);ctx.lineTo(cx+(cx-w/2)*.6-e/2,h);ctx.fill();ctx.restore()})}
 return{S,at,draw,picture,shares,focal,get canvas(){return canvas},get live(){return!!gl&&!dead},get ready(){return!!pic}}}
