// Inside: the round church is the menu. Turn, and more arches come into view. Touch one: its light gathers, runs down the floor, and the words come up out of it. Touch it again and the light goes home.
import {start} from './words.js'
import {ROUND,ARCHES,GROUPS,FLOOR,GIVING} from './places.js'
import {round} from './round.js'
import {t,words,onLang} from './lang.js'
const root=document.querySelector('#hall'),$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],b=document.body,doc=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)')
const hero=$('.hero'),head=$('header'),panels=$('.panels'),glow=$('.glow b'),say=$('.say'),foot=$('.foot'),melt=$('.melt'),onfloor=$('.onfloor'),left=$('.turn.left'),right=$('.turn.right'),url=n=>window.__files?.[n]||n
const D=Math.PI/180,clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)}
if(GIVING.href){const a=$('[data-give]');a.href=GIVING.href;a.closest('.acts').hidden=false;$('[data-nogive]').hidden=true}

// ---------- everything that is made from the list of arches ----------
const el=(n,a={},...k)=>{const e=document.createElement(n);for(const i in a)e.setAttribute(i,a[i]);e.append(...k);return e},said=(n,s,a={})=>{const e=el(n,{...a,'data-i':''});e.innerHTML=s;return e}
const tag={},IX={};ARCHES.forEach((a,i)=>{IX[a.id]=i;const e=a.out?el('a',{class:'tag',href:'#go','data-p':a.id}):el('button',{class:'tag',type:'button','data-p':a.id,'aria-expanded':'false','aria-controls':'p-'+a.id});e.append(said('span',a.line));$('.arches').append(tag[a.id]=e);
 if(!a.out){$('#p-'+a.id).setAttribute('role','region');$('#p-'+a.id).setAttribute('aria-labelledby','h-'+a.id)}})
GROUPS.forEach((g,k)=>$('.cols').append(el('section',{},said('h2',g),el('ul',{},...ARCHES.filter(a=>a.group===k).map(a=>el('li',{},said('a',a.line,{href:'#'+a.id})))))))
const OPEN=ARCHES.filter(a=>!a.out).map(a=>a.id),has=n=>OPEN.includes(n)
const name=k=>$(`#h-${k}`)?.textContent.trim()||'',titled=n=>document.title=(n?n+' · ':'')+'Lighthouse Church Tulum',quiet=e=>e?.focus({preventScroll:true})

// ---------- the view ----------
let V=null,big=false,stops=[0],mid=0,stop=0,sized=''
const S=()=>V.S
const outer=a=>a.edge
// how the church is framed, and where the turning stops. All in degrees, worked out from the list, so a new arch brings its own stop
// There is one stage, the computer's. A phone shows the stage of a 1440 screen, made smaller whole: the same angles, stops, names. Only its height is cut, from the round window to a little floor under the words
function stage(W,H,T){const sea=ARCHES.find(a=>a.out),side=q=>ARCHES.filter(a=>!a.out&&Math.sign(a.at)===q).sort((x,y)=>Math.abs(x.at)-Math.abs(y.at)),R=side(1),L=side(-1),half=sea.w*.3 // a little more than half of the sea arch stays in view, to keep the bearings
 const h=H-86,f=Math.min(W/2/Math.tan((Math.max(outer(R[1]),outer(L[1]))+1.6)*D),(h-T)/.58),hy=Math.min(f*(ROUND.up-.02),T+f*.53,Math.max(T+f*.36,h-f*.255)),h2=Math.atan(W/2/f)/D,room=ROUND.to-h2
 const walk=list=>{const o=[];let yaw=h2-half;for(;;){o.push(yaw);const last=list.at(-1);if(outer(last)<=yaw+h2+.6)break;const seen=list.filter(a=>outer(a)<=yaw+h2+.6).at(-1)||list[0];const next=Math.min(Math.abs(seen.at)+h2,outer(last)+.5-h2);if(next<=yaw+1)break;yaw=next}return o.map(y=>clamp(y,-room,room))}
 const r=walk(R),l=walk(L).map(y=>-y).reverse();return{h,f,hy,mid:l.length,stops:[...l,0,...r]}}
function frame(){const W=root.clientWidth,H=b.clientHeight,s=S();big=W>=800&&W/H>=1.15;doc.classList.toggle('big',big);doc.classList.toggle('small',!big)
 let g;if(big)g=stage(W,H,head.offsetHeight);else{g=stage(1440,900,76);const f=g.f*W/1440;Object.assign(g,{f,hy:f*.565,h:f*.885+26})}
 const h=Math.round(g.h),f=g.f;s.crisp=big?0:.55;s.slab=big?2:1; // one slab tile, in viewing distances: on the low phone picture the next row is only a little larger than the last
 s.hy=g.hy;s.f=f;s.W=W;s.H=h;s.tall=Math.round(s.hy+f*ROUND.down);s.dpr=Math.min(devicePixelRatio||1,3,Math.sqrt(9e6/W/s.tall));hero.style.height=h+'px';for(const[k,v]of[['--h',h],['--tall',s.tall],['--slab',s.slab*f],['--seam',s.hy+f*ROUND.seam]])root.style.setProperty(k,Math.round(v)+'px')
 const from=stop-mid;stops=g.stops;mid=g.mid;stop=clamp(mid+from,0,stops.length-1);return`${W}x${h}x${Math.round(f)}x${s.dpr}`}
const seen=(k,y=stops[stop])=>{const a=ARCHES[IX[k]],h2=Math.atan(S().W/2/S().f)/D;return Math.abs(a.at-y)+a.w<=h2+.3}
const stopFor=k=>seen(k)?stop:stops.map((y,i)=>i).filter(i=>seen(k,stops[i])).sort((x,y)=>Math.abs(x-stop)-Math.abs(y-stop))[0]??stop
// the parts to touch lie over the arches and turn with them
function put(){const s=S();const yaw=s.yaw/D;for(const a of ARCHES){if(a.out)continue;const e=tab[a.id],p=pose(a,yaw),x=s.W/2+p.x,w=a.half*p.k,o=clamp((Math.min(V.at(a.at-a.w,0)[0],s.W-V.at(a.at+a.w,0)[0],x-w,s.W-x-w)+3)/8,0,1);e.hidden=o<=0;if(o>0){e.style.opacity=o;e.style.transform=`translate(${x}px,${s.hy+p.y}px) translate(-50%,-100%) matrix(${p.k},${p.m*p.k},0,${p.k},0,0)`}}
 const still=!turning;s.edge=Math.min(260,s.f*.4) // the foot of the picture melts into the slabs that carry the floor on down
 hero.classList.toggle('turning',!still||!!sw?.on);for(const a of ARCHES){const e=tag[a.id],l=a.at-a.w*1.35,r=a.at+a.w*1.35,[x0]=V.at(l,0),[x1]=V.at(r,0),y0=Math.min(V.at(l,a.sign?a.sign+.09:a.top+.05)[1],V.at(r,a.sign?a.sign+.09:a.top+.05)[1]),y1=a.out?V.at(a.at,FLOOR-.055)[1]:V.at(a.at,a.foot-.03)[1],grow=Math.max(0,46-(x1-x0))/2,X0=Math.max(0,x0-grow),X1=Math.min(s.W,x1+grow),away=X1-X0<Math.min(30,(x1-x0)*.25)
  e.classList.toggle('away',away);e.style.cssText=away?'':`left:${X0}px;top:${Math.max(0,y0)}px;width:${X1-X0}px;height:${Math.min(s.H,y1)-Math.max(0,y0)}px`}
 const[x,y]=V.at(0,FLOOR);onfloor.style.fontSize=s.f*.0305+'px';const cut=onfloor.offsetWidth/2;onfloor.style.opacity=clamp((Math.min(x,s.W-x)-cut)/30+.5,0,1)*clamp(1.6-Math.abs(s.yaw/D)/8,0,1);onfloor.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`
 if(still){left.classList.toggle('none',stop===0);right.classList.toggle('none',stop===stops.length-1)}}
// each name stands just over its own arch and leans with the wall, as a painted word would: left and right mirror each other, and the letters grow with their arch. All of it in parts of the viewing distance, so it is the same picture at every size
const wall=$('.wall'),tab={};ARCHES.forEach(a=>{if(a.out)return;const e=el('span');e.onclick=()=>tag[a.id].click();wall.append(tab[a.id]=e)})
const INNER=ARCHES.find(a=>!a.out&&a.at>0),tall=(a,y)=>(a.top-a.foot)/Math.cos((a.at-y)*D)
function pose(a,y){const f=S().f,[l,r]=a.low.map(([d,v])=>{const q=clamp((d-y)*D,-1.4,1.4);return[Math.tan(q)*f,-v*f/Math.cos(q)]}),x=Math.tan(clamp((a.at-y)*D,-1.4,1.4))*f,m=(r[1]-l[1])/(r[0]-l[0]);return{x,y:l[1]+m*(x-l[0])+f*.008,m,k:clamp(tall(a,y)/tall(INNER,0),.9,1.7)**.7}}
function names(){const s=S(),px=s.f*.0252,face=getComputedStyle(b).fontFamily,c=names.c||=document.createElement('canvas').getContext('2d');c.font=`700 100px ${face}`
 const A=ARCHES.filter(a=>!a.out),side=q=>A.filter(a=>Math.sign(a.at)===q).sort((x,y)=>Math.abs(x.at)-Math.abs(y.at)),views=[1,-1].flatMap(q=>[[0,side(q).slice(0,2)],[q>0?stops.at(-1):stops[0],side(q)]])
 const fits=tr=>{for(const a of A)a.half=Math.max(...t(a.name).split('<br>').map(l=>c.measureText(l.toUpperCase()).width/100+(l.length-1)*tr))*px/2;return views.every(([y,l])=>l.every((a,i)=>{if(!i)return true;const p=pose(l[i-1],y),q=pose(a,y);return Math.abs(q.x-p.x)-a.half*q.k-l[i-1].half*p.k>px*.4}))}
 const tr=[.06,.03,0].find(fits)??0;for(const a of A)tab[a.id].innerHTML=t(a.name);Object.assign(wall.style,{fontSize:px+'px',letterSpacing:tr+'em',lineHeight:1.17})
 s.top=Math.max(...views.flatMap(([y,l])=>l.map(a=>{const p=pose(a,y);return-p.y+2.4*px*p.k+Math.abs(p.m)*a.half})));hero.dataset.sign=`${px.toFixed(1)} track ${tr}`}
function place(){const k=frame();if(k!==sized){sized=k;names()}if(!turning)S().yaw=stops[stop]*D;put();V.draw();paint()}

// ---------- turning: slow and heavy, like a person ----------
let turning=0
const heavy=k=>{k=k**.92;return k*k*k*(k*(k*6-15)+10)}
function fadeTo(change){const c=V.canvas;if(c.width){melt.width=c.width;melt.height=c.height;melt.getContext('2d').drawImage(c,0,0);change();melt.animate([{opacity:1},{opacity:0}],{duration:calm.matches?320:700,easing:'ease-in-out'})}else change()}
function turnTo(i,o={}){i=clamp(i,0,stops.length-1);const a=S().yaw,z=stops[i]*D;stop=i;cancelAnimationFrame(turning);turning=0;hero.dataset.stop=i-mid
 if(Math.abs(z-a)<.0005){S().yaw=z;put();V.draw();return}
 if(o.now){S().yaw=z;put();V.draw();return}
 if(calm.matches||!V.live){fadeTo(()=>{S().yaw=z;put();V.draw();paint()});return}
 left.classList.add('none');right.classList.add('none')
 const ms=o.ms||clamp(1250+Math.abs(z-a)*700,1400,1800),t0=performance.now(),f=n=>{const k=clamp((n-t0)/ms,0,1);S().yaw=a+(z-a)*heavy(k);turning=k<1?requestAnimationFrame(f):0;put();V.draw();paint()};turning=requestAnimationFrame(f)}
const step=d=>turnTo(stop+d)
left.onclick=()=>{step(-1);if(stop===0)quiet(right)};right.onclick=()=>{step(1);if(stop===stops.length-1)quiet(left)}
for(const k in tag)tag[k].addEventListener('focus',()=>{if(tag[k].classList.contains('away')||(tag[k].matches(':focus-visible')&&!seen(k)))turnTo(stopFor(k))})
// a sideways swipe turns too; up and down stays with the page
let sw=null,ate=0;hero.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;sw={x:e.clientX,y:e.clientY,id:e.pointerId,on:false,yaw:S().yaw,t:performance.now()}})
addEventListener('pointermove',e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(!sw.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){sw=null;return}if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy)*1.2)return;sw.on=true;cancelAnimationFrame(turning);turning=0;sw.yaw=S().yaw;sw.x=e.clientX;hero.classList.add('held');return}
 if(calm.matches||!V.live)return;const lo=stops[0]*D,hi=stops.at(-1)*D;let y=sw.yaw-dx/S().f*.9;if(y<lo)y=lo-(lo-y)*.25;if(y>hi)y=hi+(y-hi)*.25;const lim=(ROUND.to-.5)*D-Math.atan(S().W/2/S().f);S().yaw=clamp(y,-lim,lim);put();V.draw();paint()})
const let_=e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,on=sw.on;sw=null;if(!on)return;hero.classList.remove('held');ate=performance.now();turnTo(e.type==='pointercancel'?stop:Math.abs(dx)>28?stop-Math.sign(dx):stop,{ms:1300})};addEventListener('pointerup',let_);addEventListener('pointercancel',let_)
hero.addEventListener('click',e=>{if(performance.now()-ate<350){e.preventDefault();e.stopPropagation()}},true);hero.addEventListener('dragstart',e=>e.preventDefault())
addEventListener('keydown',e=>{if(root.hidden||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest?.('form'))return;const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();step(d)}})

// ---------- the light ----------
// want: the arch that is asked for. shown: the arch whose words are on the floor. u: how far each arch's light has come. q: how far the light and the words have come over the floor. m: the words themselves, when one arch follows another. e: the foot of the page
let want=null,shown=null,u=Object.fromEntries(OPEN.map(k=>[k,0])),q=0,m=1,e=1,from=null,raf=0,last=0,after=null
function paint(){if(!V)return;const H=b.clientHeight,W=S().W||1,done=q>=1||calm.matches;for(const k of OPEN){const on=u[k]>.5;tag[k].classList.toggle('lit',on);tab[k].classList.toggle('lit',on)}
 panels.classList.toggle('done',done);hero.classList.toggle('day',!!shown&&q>.35);panels.style.opacity=calm.matches?q:q>0?1:0
 say.style.opacity=ease(m);if(shown){const a=ARCHES[IX[shown]],[x]=V.at(a.at,0),to=clamp(x,-W*.1,W*1.1),ax=from==null||m>=1?to:from+(to-from)*ease(m);glow.style.setProperty('--ax',(turning||(q>=1&&m>=1)?glow.dataset.ax??ax:glow.dataset.ax=ax)+'px');if(!done){glow.style.setProperty('--r',ease(q/.85)*(Math.hypot(W,H)+300)+'px');say.style.setProperty('--say',ease((q-.12)/.88)*(H+220)+'px')}}
 root.style.setProperty('--q',shown?ease(q):0);foot.style.opacity=e;}
function light(){const s=S();s.plain=big?0:.6*(1-(shown?ease(q):0));ARCHES.forEach((a,i)=>s.light[i]=u[a.id]||0);s.dusk=ease(Math.max(...OPEN.map(k=>u[k]))/.6);V.draw()}
function swap(k){for(const a of OPEN)$('#p-'+a).hidden=a!==k;shown=k;panels.hidden=!k;const f=after;after=null;f?.()}
function tick(now){const d=Math.min(150,now-last);last=now;let more=false;const to=(v,z,ms)=>{const n=z>v?Math.min(z,v+d/ms):Math.max(z,v-d/ms);if(n!==z)more=true;return n},c=calm.matches
 // words first when it closes, light first when it opens
 if(shown!==want&&shown&&want&&!c){m=to(m,0,240);e=to(e,0,240);more=true;if(m<=0){from=+glow.dataset.ax||null;swap(want)}} // one arch after another: the light stays on the floor, only the words change
 else if(shown!==want){m=to(m,1,200);q=to(q,0,c?160:want?230:400);e=to(e,0,150);more=true;if(q<=0&&e<=0)swap(want)}
 else if(want){if(c||u[want]>.72)q=to(q,1,c?260:820);more||=q<1;m=to(m,1,480);e=q>.75?to(e,1,300):e;if(e<1)more=true}
 else{e=to(e,1,380);m=1}
 for(const k of OPEN)if(k===want)u[k]=to(u[k],1,c?260:720);else if(want||q<.55)u[k]=to(u[k],0,c?200:430);else if(u[k])more=true
 light();paint();raf=more?requestAnimationFrame(tick):0}
const go=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function now(){cancelAnimationFrame(raf);raf=0;for(const k of OPEN)u[k]=k===want?1:0;if(shown!==want)swap(want);q=want?1:0;e=1;m=1;from=null;after?.();after=null;delete glow.dataset.ax;light();paint()}

// ---------- the invitation: one arch, then another across the room, swells a little brighter and settles ----------
// It rests while an arch is open, while the church turns and while nobody is looking. A pointer or the keyboard on an arch: that one brightens, the others rest
let near=null,swell=[],before=[],wait=0,seenAt=0,going=false;const g=Object.fromEntries(OPEN.map(k=>[k,0])),SWELL=3000,NEXT=2150
let slow=0,frames=0
function invite(now){if(root.hidden){going=false;return}if(going&&now-seenAt<30)return void requestAnimationFrame(invite);if(!going){going=true;seenAt=now}const d=now-seenAt;seenAt=now;requestAnimationFrame(invite);if(!V?.live||calm.matches){if(V?.S.living){V.S.living=false;V.draw()}return}
 if(d<900&&frames<90){frames++;slow+=d>75;if(slow>30)V.S.living=false}if(slow<=30)V.S.living=true // a machine that cannot keep up gets the still room
 const busy=turning||sw?.on,rest=want||shown||busy||near||d>900;if(rest){swell=[];wait=now+(want||shown?3200:1300)}else if(!wait)wait=now+2600
 if(!rest&&now>wait&&(!swell.length||now-swell.at(-1).t>NEXT)){const v=OPEN.filter(k=>seen(k)),i=v.indexOf(before[0]),far=v.filter(k=>!before.includes(k)&&(i<0||Math.abs(v.indexOf(k)-i)>1)),c=far.length?far:v.filter(k=>k!==before[0]),k=c[Math.floor(Math.random()*c.length)];if(k){swell.push({k,t:now});before=[k,before[0]]}}
 swell=swell.filter(w=>now-w.t<SWELL);let moved=false;for(const k of OPEN){const w=swell.find(w=>w.k===k),z=near&&!busy?+(k===near&&k!==want):w?Math.sin(Math.PI*(now-w.t)/SWELL)**2:0,n=clamp(z,g[k]-d/420,g[k]+d/420);if(n!==g[k]){g[k]=n;moved=true;S().glim[IX[k]]=n}}hero.dataset.living=S().living
 if((moved||S().living)&&!raf&&!turning&&root.scrollTop<S().H)V.draw(!moved)}
for(const k of OPEN)for(const e of[tag[k],tab[k]]){e.addEventListener('pointerenter',v=>{if(v.pointerType==='mouse')near=k});e.addEventListener('pointerleave',()=>{if(near===k)near=null})}
for(const k of OPEN){tag[k].addEventListener('focus',()=>{if(tag[k].matches(':focus-visible'))near=k});tag[k].addEventListener('blur',()=>{if(near===k)near=null})}

// ---------- moving down the page, gently; a hand on the page always wins ----------
let roll=0;const halt=()=>{cancelAnimationFrame(roll);roll=0};for(const n of['wheel','touchstart','pointerdown','keydown'])root.addEventListener(n,halt,{passive:true})
function glide(y,ms=900){halt();const Y=()=>clamp(typeof y==='function'?y():y,0,root.scrollHeight-root.clientHeight);if(calm.matches||!ms){root.scrollTop=Y();return}const a=root.scrollTop,t0=performance.now();const f=n=>{const k=ease((n-t0)/ms),z=Y();if(Math.abs(z-a)<2)return;root.scrollTop=a+(z-a)*k;roll=k<1?requestAnimationFrame(f):0};roll=requestAnimationFrame(f)}
// where to stand so that the arch is still above and the first words are below it
const seat=()=>{const T=head.offsetHeight,s=S(),a=ARCHES[IX[want||shown]];if(!a)return 0;const h0=big?0:T;if(!big)return Math.max(0,Math.min(h0+s.H-b.clientHeight*.55,40));const up=s.hy-s.top,z=h0+s.H-b.clientHeight;return Math.max(0,Math.min(z+b.clientHeight*.38,Math.max(h0+up-T-16,z+b.clientHeight*.2)))}
let scroll=0;root.addEventListener('scroll',()=>{if(root.hidden)return;scroll=root.scrollTop;head.classList.toggle('solid',scroll>24)},{passive:true})

// ---------- showing ----------
let keep=0,keepStop=0;const read={}
const slabs=new Image(),im=new Image();im.decoding='async';let asked=0,have=''
const share=['sun','glow'].map(()=>new Image()),shared=()=>share.forEach((m,k)=>m.naturalWidth&&V?.shares(k,m)) // whose light it is, spot by spot
function fetchPicture(){const k=innerWidth>=800||have==='wide'?'wide':'phone';if(k!==have){have=k;im.src=url(ROUND.src[k])}} // one view in two sizes: a phone gets the small one
function preload(){if(asked)return;asked=1;im.onload=()=>{make();V.picture(im);V.floor(slabs);shared();if(!root.hidden){place();light()}};slabs.onload=()=>fetchPicture();slabs.onerror=slabs.onload;slabs.src=url('img/floor.webp');['img/sun.webp','img/glow.webp'].forEach((n,k)=>{share[k].onload=shared;share[k].src=url(n)})}
function make(){if(V)return;V=round($('.round'),ROUND,ARCHES,{lost:()=>{window.__nogl=true;V=null;make();V.picture(im);V.floor(slabs);shared();sized='';place();light()}})}
// n: a place. part: what the message is about. o.tap: a finger on the arch. o.enter: coming in from outside. o.back: coming in again, to where the visitor was. o.pop: the Back button
function show(n,part,o={}){n={visit:'sunday'}[n]||n;preload();make()
 if(o.enter){stop=mid;sized='';wait=0;requestAnimationFrame(invite);place();if(!o.back)root.scrollTop=0}
 if(part)start(part)
 const arch=has(n)?n:null,was=want;if(was&&o.leave)read[was]=root.scrollTop
 want=arch;for(const k of OPEN)tag[k].setAttribute('aria-expanded',k===arch);if(arch)b.dataset.place=arch;else delete b.dataset.place
 titled(arch?name(n):t('Main hall'));if(arch!==was)delete glow.dataset.ax
 if(o.enter){if(o.back){stop=keepStop;turnTo(stop,{now:1})}if(arch)turnTo(stopFor(arch),{now:1});now();if(o.back)root.scrollTop=keep;else if(arch){root.scrollTop=seat();quiet($('#h-'+n))}else{quiet($('h1'));if(!calm.matches&&V.live)approach()}return}
 if(arch&&!seen(arch))turnTo(stopFor(arch))
 if(arch===was){if(!arch)glide(0,600);else if(!o.tap){glide(seat,700);quiet($('#h-'+n))}return go()}
 if(!arch){const deep=root.scrollTop;if(deep>S().H*1.6)after=()=>{root.scrollTop=Math.min(S().H,root.scrollTop)};else glide(0,620);if(deep>S().H*1.6){const f=after;after=()=>{f();glide(0,700)}}if(!root.contains(document.activeElement)||document.activeElement.closest('.panels')||document.activeElement===root)quiet(tag[was])}
 else if(was&&o.tap)after=()=>{const y=$('#h-'+n).getBoundingClientRect().top;if(y>b.clientHeight-70||y<head.offsetHeight)glide(seat,900)} // another arch, touched: the page stays where it is, unless the new words would be out of sight
 else after=()=>{const y=o.pop&&read[arch];if(y!=null&&y!==false&&o.pop){root.scrollTop=y;delete read[arch]}else{const s0=root.scrollTop;if(s0>seat()+S().H*.5)root.scrollTop=Math.min(s0,seat()+S().H*.3);glide(seat,1000)}if(!o.tap)quiet($('#h-'+n))}
 go()}
function approach(){const t0=performance.now(),f=n=>{const k=clamp((n-t0)/3000,0,1);S().zoom=1.05-.05*(1-(1-k)**3);if(root.hidden||turning||k>=1)S().zoom=1;put();V.draw();if(S().zoom!==1)requestAnimationFrame(f)};requestAnimationFrame(f)}
// out through the sea arch: the church turns to it, and the visitor walks through
async function leave(){keep=scroll;keepStop=stop;if(calm.matches||!V?.live||scroll>S().H*.5)return;b.style.setProperty('--dx','50%');b.style.setProperty('--dy',(big?50:32)+'%');cancelAnimationFrame(turning);const s=S(),a=s.yaw,t0=performance.now(),hy=s.hy;hero.classList.add('out')
 const f=n=>{const k=clamp((n-t0)/2300,0,1);s.yaw=a*(1-ease(k/.7));s.zoom=1+3.6*(k**2.6);s.lift=(s.H*.5-hy+s.f*.08*s.zoom)*ease(k)*.8;put();V.draw();if(k<1&&!root.hidden)requestAnimationFrame(f);else{turning=0;s.zoom=1;s.lift=0;hero.classList.remove('out')}};turning=requestAnimationFrame(f)}
function refit(){if(asked)fetchPicture();if(root.hidden||!V)return;place()}
onLang(()=>{if(root.hidden||!V)return;names();place();titled(want?name(want):t('Main hall'))})
export const hall={show,leave,preload,fit:refit,holds:has,get open(){return want},turn:turnTo,
 seat(m){head.insertBefore(m,$('header .lang'))}, // the sound button stands in the top row, beside the languages
 rows(f){for(const k of OPEN)tag[k].onclick=()=>f(k,want===k);$$('.shut').forEach(s=>s.onclick=()=>f(want,true))}}
