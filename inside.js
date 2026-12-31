// Inside: the round church is the menu. Turn, and more arches come into view. Touch one: its light gathers and runs down the floor, and the crooked note that lies there straightens, widens to both sides and grows down, with the words on it. Touch it again and it is a note once more.
import {start} from './words.js'
import {ROUND,ARCHES,GROUPS,FLOOR,GIVING} from './places.js'
import {round,flat,bend} from './round.js'
import {t,words,onLang} from './lang.js'
const root=document.querySelector('#hall'),$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],b=document.body,doc=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)')
const hero=$('.hero'),head=$('header'),panels=$('.panels'),lay=$('.lay'),leaf=[$('.paper'),$('.under')],ask=$('.ask'),say=$('.say'),foot=$('.foot'),melt=$('.melt'),onfloor=$('.onfloor'),left=$('.turn.left'),right=$('.turn.right'),url=n=>window.__files?.[n]||n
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
// The room fills the screen under the top row, on the phone and on the computer: the wall runs on up, the floor runs on down to the edge
function stage(W,H,T){const sea=ARCHES.find(a=>a.out),side=q=>ARCHES.filter(a=>!a.out&&Math.sign(a.at)===q).sort((x,y)=>Math.abs(x.at)-Math.abs(y.at)),R=side(1),L=side(-1),half=sea.w*.3 // a little more than half of the sea arch stays in view, to keep the bearings
 const h=big?H:H-T,low=H-86,f=big?Math.min(W/2/Math.tan(36.3*D),(low-T)/.58,H<520?low:(H-245)/.525):W*.73,hy=big?Math.min(f*(ROUND.up-.02),T+f*.53,Math.max(T+f*.36,H<520?0:low-f*.27)):Math.min(f*1.12,h*.405),h2=Math.atan(W/2/f)/D,room=ROUND.to-h2
 const walk=list=>{const o=[];let yaw=h2-half;for(;;){o.push(yaw);const last=list.at(-1);if(outer(last)<=yaw+h2+.6)break;const seen=list.filter(a=>outer(a)<=yaw+h2+.6).at(-1)||list[0];const next=Math.min(Math.abs(seen.at)+h2,outer(last)+.5-h2);if(next<=yaw+1)break;yaw=next}return o.map(y=>clamp(y,-room,room))}
 const r=walk(R),l=walk(L).map(y=>-y).reverse();return{h,f,hy,mid:l.length,stops:[...l,0,...r]}}
function frame(){const W=root.clientWidth,H=b.clientHeight,s=S();big=W/H>=1.15&&(W>=800||H<520);doc.classList.toggle('big',big);doc.classList.toggle('small',!big)
 const g=stage(W,H,head.offsetHeight),h=Math.round(g.h),f=g.f;s.crisp=big?0:.55;s.hy=g.hy;s.f=f;s.W=W;s.H=h;s.full=(h-g.hy)/f;s.dpr=Math.min(devicePixelRatio||1,3,Math.sqrt(9e6/W/h));hero.style.height=h+'px';onfloor.style.fontSize=f*.0305+'px';root.style.setProperty('--h',h+'px')
 const from=stop-mid;stops=g.stops;mid=g.mid;stop=clamp(mid+from,0,stops.length-1);return`${W}x${h}x${Math.round(f)}x${s.dpr}`}
const seen=(k,y=stops[stop])=>{const a=ARCHES[IX[k]],h2=Math.atan(S().W/2/S().f)/D;return Math.abs(a.at-y)+a.w<=h2+.3}
const stopFor=k=>seen(k)?stop:stops.map((y,i)=>i).filter(i=>seen(k,stops[i])).sort((x,y)=>Math.abs(x-stop)-Math.abs(y-stop))[0]??stop
// the parts to touch lie over the arches and turn with them
// a name is there only when its arch is whole and it stands clear of the top row
// an arch right behind the visitor has no slope (both ends of its wall clamp to the same side), so o is not a number: that must hide the name, not leave it where it last stood
function put(){const s=S();const yaw=s.yaw/D;for(const a of ARCHES){if(a.out)continue;const e=tab[a.id],p=pose(a,yaw),x=s.W/2+p.x,w=a.half*p.k,y=big?s.hy+p.y-s.f*.0605*p.k-Math.abs(p.m)*w-head.offsetHeight+30:9,o=clamp((Math.min(y,V.at(a.at-a.w,0)[0],s.W-V.at(a.at+a.w,0)[0],x-w,s.W-x-w)+3)/8,0,1);e.hidden=!(o>0);if(o>0){e.style.opacity=o;e.style.transform=`translate(${x}px,${s.hy+p.y}px) translate(-50%,-100%) matrix(${p.k},${p.m*p.k},0,${p.k},0,0)`}}
 const still=!turning
 hero.classList.toggle('turning',!still||!!sw?.on);for(const a of ARCHES){const e=tag[a.id],l=a.at-a.w*1.35,r=a.at+a.w*1.35,[x0]=V.at(l,0),[x1]=V.at(r,0),y0=Math.min(V.at(l,a.sign?a.sign+.09:a.top+.05)[1],V.at(r,a.sign?a.sign+.09:a.top+.05)[1]),y1=a.out?V.at(a.at,FLOOR-.055)[1]:V.at(a.at,a.foot-.03)[1],grow=Math.max(0,46-(x1-x0))/2,X0=Math.max(0,x0-grow),X1=Math.min(s.W,x1+grow),away=X1-X0<30
  e.classList.toggle('away',away);e.style.cssText=away?'':`left:${X0}px;top:${Math.max(0,y0)}px;width:${X1-X0}px;height:${Math.min(s.H,y1)-Math.max(0,y0)}px`}
 const[x,y]=V.at(0,FLOOR);const cut=onfloor.offsetWidth/2;onfloor.style.opacity=clamp((Math.min(x,s.W-x)-cut)/30+.5,0,1)*clamp(2.4-Math.abs(s.yaw/D)/8,0,1);onfloor.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`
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
function place(){const k=frame();if(k!==sized){sized=k;names();rest()}if(!turning)S().yaw=stops[stop]*D;put();V.draw();paint()}

// ---------- the note on the floor ----------
// at rest: w, h: its size. x, y: its middle. a: how crooked. k: a little smaller where the floor is short. top: where the sheet begins once it lies straight
// the note lies on the floor: tipped back like the floor itself (a: degrees at rest, d: the eye's distance), and it comes upright as it opens
const LIE={a:+(new URLSearchParams(location.search).get('lie')??0),d:640} // round 2: the paper faces the viewer, no lean-back; ?lie=20 brings the tilt back
const CROOK={phone:+(new URLSearchParams(location.search).get('crook')??5),wide:+(new URLSearchParams(location.search).get('crookw')??2.6)} // how crooked the note lies at rest, degrees; 0 = dead straight
const note={w:0,h:0,x:0,y:0,a:-5,k:1,top:0}
function rest(){const s=S(),W=s.W,H_=b.clientHeight,words=s.hy-FLOOR*s.f+onfloor.offsetHeight/2+8,btn=right.offsetHeight,end=s.H-(H_<520?6:10)-(parseFloat(getComputedStyle(foot).getPropertyValue('--safe'))||0),half=onfloor.offsetWidth/2;let x0=8,x1=W-8,y0=words,up=''
 if(big){x0=W/2+half+22;x1=W-Math.max(right.offsetWidth,left.offsetWidth)-(parseFloat(getComputedStyle(right).right)||0)-12;y0=s.hy+Math.max(...ARCHES.filter(a=>!a.out&&Math.tan((a.at+a.w*1.35)*D)*s.f>x0-W/2&&Math.tan((a.at-a.w*1.35)*D)*s.f<x1-W/2).map(a=>(.03-a.foot)/Math.cos(a.at*D)))*s.f+2}
 let FS=1,tilt=big?CROOK.wide:CROOK.phone;const sin=()=>Math.sin(tilt*D),size=w=>{const px=big?clamp(W*.0118,13,19):clamp(W*.0392,14,19);ask.style.cssText=`width:${w}px;font-size:${px*FS}px`;return ask.offsetHeight},need=(w,h)=>h*Math.cos(tilt*D)+w*sin()+8
 const fit1=(room,wide)=>{let o=null;for(const w of wide||(big?[.65,.8,.9,1].map(v=>v*Math.min(x1-x0-20,clamp(W*.35,300,560))):[.86,.82,.78,.72,.66,.6,.54].map(v=>Math.min(W*v,420)))){const h=size(w),k=Math.min(1,room/need(w,h));if(!o||k>o.k+.01)o={w,h,k};if(k>=.94)break}return o}
 // when the note must be shrunk to fit, set it in smaller letters instead (they come out larger than the shrunk ones): try smaller type until it fits whole
 const fit=(room,wide)=>{let b=null;for(let f=1;f>.58;f-=.03){f=Math.round(f*100)/100;FS=f;const o=fit1(room,wide);o.f=f;if(!b||f*o.k>b.f*b.k+.004)b=o;if(o.k>=.97)break}FS=b.f;return b}
 // a phone: the two buttons in a row of their own under the words; where that leaves no room for the note, beside the words
 hero.classList.remove('tight');let best=fit(end-y0-(big?0:btn-6)),beside=false;if(!big&&best.f*best.k<.92){beside=true;tilt=3.5;hero.classList.add('tight');best=fit(end-y0)}
 // a small phone on its side: no room beside the words for letters that can be read, so a low, wide note under them, between the two buttons
 if(big&&H_<520&&best.f*best.k<.95){const t0=tilt;tilt=1.5;const eo=parseFloat(getComputedStyle(right).right)||0,l=left.offsetWidth+eo-4,r=W-right.offsetWidth-eo+4,low=fit(end-words+4,[.62,.7,.78,.86,.94].map(v=>v*(r-l)));if(low.f*low.k>best.f*best.k){best=low;x0=l;x1=r;y0=words-4}else tilt=t0}
 FS=best.f;size(best.w);Object.assign(note,best,{a:-tilt});const tall=need(best.w,best.h)*best.k
 if(big){note.x=(x0+x1)/2;note.y=(y0+end)/2;note.top=s.H-8}
 else{const free=Math.max(0,end-y0-tall-btn),row=beside?s.hy-FLOOR*s.f-btn/2:y0-4+free*.34;up=row+'px';note.x=W*.515;note.y=beside?(y0+end)/2:(row+btn+end)/2+free*.08;note.top=Math.max(note.y-note.h/2,row+btn+6)}
 for(const t of[left,right])t.style.cssText=up&&`top:${up};bottom:auto`;hero.dataset.note=`${Math.round(best.w)}x${Math.round(best.h)} ${best.k.toFixed(2)}`
 root.style.setProperty('--top',Math.round(note.top)+'px');lay.style.setProperty('--note',note.h+'px');lay.style.setProperty('--half',note.w/2+'px');const[l1,l2]=ask.querySelectorAll('li');lay.style.setProperty('--fold',(l1.offsetTop+l1.offsetHeight+l2.offsetTop)/2+'px');full=0}
// where a spot of the floor, seen at (x, y) with the church at rest, has gone when the view has turned by d. It moves as the painted floor does
function slide(x,y,d){const s=S();let a=(x-s.W/2)/s.f,q=(y-s.hy)/s.f;const p=flat(q,s.full);a*=p/q;const z=a*Math.sin(d)+Math.cos(d);if(z<.2)return[1e5*-Math.sign(d),y];const r=bend(p/z,s.full);return[s.W/2+(a*Math.cos(d)-Math.sin(d))/z*r/(p/z)*s.f,s.hy+r*s.f]}
// where the note of stop i lies just now: how far from the middle of the straight sheet, how crooked, how large
function lying(i){const s=S(),d=s.yaw-stops[i]*D,[x,y]=slide(note.x,note.y,d),[x2,y2]=slide(note.x+20,note.y,d);return{x:x-s.W/2,y:y-note.top-note.h/2,a:note.a+Math.atan2(y2-y,x2-x)/D,k:note.k*clamp(Math.hypot(x2-x,y2-y)/20,.5,1.3)}}
// every stop has its own note on the floor: while the church turns, the one fades as it leaves, and the next is there when the view has come round. from: how it lay when its arch was touched. It opens from there, whatever the view does meanwhile
let from=null
function notes(o){const y=S().yaw/D,[a,b]=stops.map((v,i)=>i).sort((a,b)=>Math.abs(stops[a]-y)-Math.abs(stops[b]-y));if(!shown||q>=1)from=null;else if(want)from||=lying(a);const p=from||lying(a),x=1-widen(),w=big?1-past(0,.56):1-o,c=1-o
 lay.style.transform=`translate(${p.x*x}px,${p.y*w}px) rotate(${p.a*c}deg) scale(${1+(p.k-1)*c}) perspective(${Math.max(LIE.d,note.w*3)}px) rotateX(${(big?LIE.a*.4:LIE.a)*c}deg)`;lay.style.opacity=shown||b===undefined?1:1-ease((Math.abs((stops[a]-y)/(stops[a]-stops[b]))-.32)/.18)}

// ---------- turning: slow and heavy, like a person ----------
let turning=0,held=null
addEventListener('focusin',e=>{if(e.target!==held)held=null})
const regain=()=>{const h=held;held=null;if(!h)return;const t=h.classList.contains('none')?(h===left?right:left):h;if(!t.classList.contains('none'))quiet(t)}
const heavy=k=>{k=k**.92;return k*k*k*(k*(k*6-15)+10)}
function fadeTo(change){const c=V.canvas;if(c.width){melt.width=c.width;melt.height=c.height;melt.getContext('2d').drawImage(c,0,0);change();melt.animate([{opacity:1},{opacity:0}],{duration:calm.matches?320:700,easing:'ease-in-out'})}else change()}
// the end of a turn is read from the stops each frame: a resize in the middle (a phone turned over) moves them
function turnTo(i,o={}){calmly();look=null;i=clamp(i,0,stops.length-1);const a=S().yaw,z=stops[i]*D;stop=i;cancelAnimationFrame(turning);turning=0;hero.dataset.stop=i-mid
 if(Math.abs(z-a)<.0005){S().yaw=z;put();V.draw();return}
 if(o.now){S().yaw=z;put();V.draw();return}
 if(calm.matches||!V.live){fadeTo(()=>{S().yaw=z;put();V.draw();paint()});return}
 {const ae=document.activeElement;if(ae===left||ae===right)held=ae} // both buttons go while the room turns: the one that had focus gets it back when the turn is done
 left.classList.add('none');right.classList.add('none')
 const ms=o.ms||clamp(1250+Math.abs(z-a)*700,1400,1800),t0=performance.now(),f=n=>{const k=clamp((n-t0)/ms,0,1);S().yaw=a+(stops[stop]*D-a)*heavy(k);turning=k<1?requestAnimationFrame(f):0;put();V.draw();paint();if(!turning)regain()};turning=requestAnimationFrame(f)}
const step=d=>turnTo(stop+d)
left.onclick=()=>{step(-1);if(stop===0&&!held)quiet(right)};right.onclick=()=>{step(1);if(stop===stops.length-1&&!held)quiet(left)}
for(const k in tag)tag[k].addEventListener('focus',()=>{if(tag[k].classList.contains('away')||(ring(k)&&!seen(k)))turnTo(stopFor(k))})
// a sideways swipe turns too; up and down stays with the page
let sw=null,ate=0;hero.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;sw={x:e.clientX,x0:e.clientX,y:e.clientY,id:e.pointerId,on:false,yaw:S().yaw,t:performance.now()}})
addEventListener('pointermove',e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(!sw.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){sw=null;return}if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy)*1.2)return;sw.on=true;calmly();cancelAnimationFrame(turning);turning=0;sw.yaw=S().yaw;sw.x=e.clientX;hero.classList.add('held');return}
 if(calm.matches||!V.live)return;const lo=stops[0]*D,hi=stops.at(-1)*D;let y=sw.yaw-dx/S().f*.9;if(y<lo)y=lo-(lo-y)*.25;if(y>hi)y=hi+(y-hi)*.25;const lim=(ROUND.to-.5)*D-Math.atan(S().W/2/S().f);S().yaw=clamp(y,-lim,lim);put();V.draw();paint()})
const let_=e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x0,on=sw.on;sw=null;if(!on)return;hero.classList.remove('held');ate=performance.now();turnTo(e.type==='pointercancel'?stop:Math.abs(dx)>28?stop-Math.sign(dx):stop,{ms:1300})};addEventListener('pointerup',let_);addEventListener('pointercancel',let_)
hero.addEventListener('click',e=>{if(performance.now()-ate<350){e.preventDefault();e.stopPropagation()}},true);hero.addEventListener('dragstart',e=>e.preventDefault())
// Keep the browser's focus ring except on the arch picked by pointer.
let pointed=null
const clearPointed=()=>{pointed?.classList.remove('pointed');pointed=null}
const ring=k=>tag[k]!==pointed&&tag[k].matches(':focus-visible')
for(const k in tag){
 const point=()=>{if(ring(k)&&document.activeElement===tag[k])return;clearPointed();pointed=tag[k];pointed.classList.add('pointed')}
 tag[k].addEventListener('pointerdown',point)
 tab[k]?.addEventListener('pointerdown',point)}
addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.ctrlKey&&!e.metaKey)clearPointed()},true)
addEventListener('keydown',e=>{if(root.hidden||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest?.('form'))return;const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();step(d);const a=document.activeElement;if(a?.classList?.contains('tag')&&!seen(a.dataset.p))a.blur()}})

// ---------- the light ----------
// want: the arch that is asked for. shown: the arch whose words are on the sheet. u: how far each arch's light has come. q: how far the note has opened, from crooked and closed to straight and whole. m: the words themselves, when one arch follows another. e: the foot of the page
// full: how long the whole sheet is. reach: how much of it is ever in sight while it moves; the rest needs no film. was: its length before the last change of words
let want=null,shown=null,u=Object.fromEntries(OPEN.map(k=>[k,0])),q=0,m=1,e=1,full=0,reach=0,was=0,deep=false,raf=0,last=0,after=null,rise=0
function paint(){if(!V)return;const H=b.clientHeight,W=S().W||1,done=q>=1||calm.matches;for(const k of OPEN){const on=u[k]>.5;tag[k].classList.toggle('lit',on);tab[k].classList.toggle('lit',on)}
 panels.classList.toggle('done',done&&m>=1);hero.classList.toggle('open',!!shown);say.style.opacity=ease(m)*(calm.matches?1:ease((q-.45)/.2));panels.style.opacity=calm.matches&&shown?q:1;foot.style.opacity=e;sheet()}
// straight, then wide, then long, each beginning before the last has ended. Only moves, cuts and fades: the paper and the letters are never stretched
const past=(a,b)=>calm.matches?+!!shown:ease((q-a)/(b-a)),hand=()=>0 // the edges of the sheet are straight (round 2: the old hand-wobble made the edge look jagged)
const widen=()=>big?past(.18,.66):past(.10,.62)
// the outline of the sheet: x0 to x1, and cut px short of its full length. The 6 is the room round .paper
function outline(x0,x1,h,cut){const o=[],w=x1-x0,n=Math.ceil(w/12),v=Math.ceil(h/12),px=(x,y,e)=>o.push(`${x.toFixed(2)}px ${e?`calc(100% - ${(6+cut-y).toFixed(2)}px)`:(6+y).toFixed(2)+'px'}`);for(let i=0;i<=n;i++){const x=clamp(x0+w*i/n,x0+1.2,x1-1.2);px(x,hand(x-w/2-x0,1),0)}
 if(x0>-20){for(let i=1;i<v;i++)px(x1+hand(h*i/v,2),h*i/v,0)}for(let i=n;i>=0;i--){const x=clamp(x0+w*i/n,x0+1.2,x1-1.2);px(x,hand(x-w/2-x0,4),1)}if(x0>-20){for(let i=v-1;i>0;i--)px(x0+hand(h*i/v,5),h*i/v,0)}return`polygon(${o})`}
function sheet(){const W=S().W,h=note.h,o=past(0,.36),wide=note.w+(W+60-note.w)*widen(),d=past(.50,1);if(shown&&!full){full=panels.offsetHeight;reach||=full}const whole=shown&&q>=1&&!was,now=!shown?h:m<1&&was?was+(Math.min(full,sight())-was)*ease(m):q>=1?full:h+(Math.min(reach,full)-h)*d
 const base=shown?Math.max(full,was):h,cut=whole?0:base-now,x0=(W-wide)/2;lay.style.height=whole?'100%':base+'px';notes(o);const line=outline(x0,W-x0,h,cut);for(const e of leaf)e.style.clipPath=line
 for(const[k,v]of[['--wide',Math.min(1.2,wide/W)],['--shut',1-past(0,.2)],['--shut2',1-past(.44,.60)],['--open',past(.44,.60)],['--foot',-cut+'px']])lay.style.setProperty(k,v);root.style.setProperty('--join',(big&&shown?Math.min(root.scrollTop,120)*(1-past(.62,.9)):0)+'px')
 say.style.clipPath=cut>0?`inset(0 0 ${cut+4}px)`:'';ask.style.opacity=1-past(.02,.20);ask.style.visibility=o>=1?'hidden':''}
// how much of the sheet the screen can show from where the page stands, or is going to stand
const sight=(y=root.scrollTop)=>Math.max(note.h,y+b.clientHeight-(big?0:head.offsetHeight)-note.top+50)
function light(){const s=S();ARCHES.forEach((a,i)=>s.light[i]=u[a.id]||0);s.dusk=ease(Math.max(...OPEN.map(k=>u[k]))/.6);V.draw()}
const hold=l=>panels.style.setProperty('--hold',l+'px')
function swap(k){for(const a of OPEN)$('#p-'+a).hidden=a!==k;shown=k;say.hidden=!k;hold(0);if(k){full=0;reach=sight(seat())}else{was=full=reach=0;if(calm.matches)lay.animate([{opacity:0},{opacity:1}],260)}const f=after;after=null;f?.()}
function tick(now){const d=Math.min(150,now-last);last=now;let more=false;const to=(v,z,ms)=>{const n=z>v?Math.min(z,v+d/ms):Math.max(z,v-d/ms);if(n!==z)more=true;return n},c=calm.matches
 if(shown!==want&&shown&&want&&!c){m=to(m,0,240);e=to(e,0,240);more=true;if(m<=0){const l=Math.min(full,sight());swap(want);full=panels.offsetHeight;hold(was=l)}} // one arch after another: only the words change, and the length of the sheet follows them
 else if(shown!==want){e=to(e,0,150);more=true
  if(deep&&!c){m=to(m,0,160);if(m<=0){deep=false;root.scrollTop=note.top+(big?-head.offsetHeight:0);glide(0,1000)}} // far down the sheet: the words fade, and it closes from its head
  else{if(q>=1)reach=sight();if(!deep&&m>0)m=to(m,1,200);q=to(q,0,c?160:760)}if(q<=0&&e<=0){m=1;swap(want)}}
 else if(want){if(c||u[want]>.2){q=to(q,1,c?260:1150);if(rise&&q>=(big?.02:.5)){rise=0;glide(seat,big?780:680)}}more||=q<1;m=to(m,1,480);if(m>=1&&was)hold(was=full=0);e=q>.75?to(e,1,300):e;if(e<1)more=true}
 else{e=to(e,1,380);m=1}
 for(const k of OPEN)if(k===want)u[k]=to(u[k],1,c?260:720);else if(want||q<.55)u[k]=to(u[k],0,c?200:430);else if(u[k])more=true
 light();paint();raf=more?requestAnimationFrame(tick):0}
const go=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function now(){cancelAnimationFrame(raf);raf=0;for(const k of OPEN)u[k]=k===want?1:0;if(shown!==want)swap(want);q=want?1:0;e=1;m=1;hold(was=full=0);deep=false;after?.();after=null;light();paint()}

// ---------- the invitation: one arch, then another across the room, swells a little brighter and settles ----------
// It rests while an arch is open, while the church turns and while nobody is looking. A pointer or the keyboard on an arch: that one brightens, the others rest
let near=null,swell=[],before=[],wait=0,seenAt=0,going=false;const g=Object.fromEntries(OPEN.map(k=>[k,0])),SWELL=3000,NEXT=2150
let slow=0,frames=0
// ---------- the look round: now and then the view drifts to one side, far enough to show part of the next arch, waits, and comes back; the next time to the other side ----------
// It takes turns with the invitation, and ends for good with the first touch, key or turn. t: ms into one look. a: where to
const LOOK=[1500,900,1500],REST=6500;let look=null,looked=false,side=1,idle=0
const beyond=q=>{const y=stops[stop],h2=Math.atan(S().W/2/S().f)/D,n=ARCHES.filter(a=>!a.out&&(q>0?a.at+a.w>y+h2+.3:a.at-a.w<y-h2-.3)).sort((x,z)=>q*(x.at-z.at))[0];return n?clamp(q*(n.at-y)-h2+1,3.5,10)*q:0}
function calmly(){looked=true;if(look&&!look.back){look.back=S().yaw/D-stops[stop];look.t=0}if(turning||sw?.on)look=null}
function gaze(d){if(look){look.t+=d;const[o,w,i]=LOOK,x=look.back!==undefined?look.back*(1-ease(look.t/500)):look.a*(look.t<o+w?ease(look.t/o):1-ease((look.t-o-w)/i));if(turning){look=null;return}const end=look.t>=(look.back!==undefined?500:o+w+i);S().yaw=(stops[stop]+(end?0:x))*D;if(end){look=null;idle=0}put();notes(shown?past(0,.36):0);return true}
 idle+=d;if(!looked&&idle>REST){let a=beyond(side);if(!a)a=beyond(side=-side);if(a)look={a,t:0};side=-side;idle=0}}
for(const e of['pointerdown','touchstart','wheel','keydown'])addEventListener(e,()=>root.hidden||calmly(),{passive:true})
function invite(now){if(root.hidden){going=false;return}if(going&&now-seenAt<(look?12:30))return void requestAnimationFrame(invite);if(!going){going=true;seenAt=now}const d=now-seenAt;seenAt=now;requestAnimationFrame(invite);if(!V?.live||calm.matches){look=null;if(V?.S.living){V.S.living=false;V.draw()}return}
 if(d<900&&frames<90){frames++;slow+=d>75;if(slow>30)V.S.living=false}if(slow<=30)V.S.living=true // a machine that cannot keep up gets the still room
 const busy=turning||sw?.on,rest=want||shown||busy||near||d>900,seen_=rest?(idle=0,look&&gaze(d)):gaze(Math.min(d,60));if(rest||look){swell=[];wait=now+(want||shown?3200:1300)}else if(!wait)wait=now+2600
 if(!rest&&!look&&(looked||idle<REST-SWELL)&&now>wait&&(!swell.length||now-swell.at(-1).t>NEXT)){const v=OPEN.filter(k=>seen(k)),i=v.indexOf(before[0]),far=v.filter(k=>!before.includes(k)&&(i<0||Math.abs(v.indexOf(k)-i)>1)),c=far.length?far:v.filter(k=>k!==before[0]),k=c[Math.floor(Math.random()*c.length)];if(k){swell.push({k,t:now});before=[k,before[0]]}}
 swell=swell.filter(w=>now-w.t<SWELL);let moved=false;for(const k of OPEN){const w=swell.find(w=>w.k===k),z=near&&!busy?+(k===near&&k!==want):w?Math.sin(Math.PI*(now-w.t)/SWELL)**2:0,n=clamp(z,g[k]-d/420,g[k]+d/420);if(n!==g[k]){g[k]=n;moved=true;S().glim[IX[k]]=n}}hero.dataset.living=S().living
 if((moved||seen_||S().living)&&!raf&&!turning&&root.scrollTop<S().H)V.draw()}
for(const k of OPEN)for(const e of[tag[k],tab[k]]){e.addEventListener('pointerenter',v=>{if(v.pointerType==='mouse')near=k});e.addEventListener('pointerleave',()=>{if(near===k)near=null})}
for(const k of OPEN){tag[k].addEventListener('focus',()=>{if(ring(k))near=k});tag[k].addEventListener('blur',()=>{if(near===k)near=null})}

// ---------- moving down the page, gently; a hand on the page always wins ----------
let roll=0;const halt=()=>{cancelAnimationFrame(roll);roll=0};for(const n of['wheel','touchstart','pointerdown','keydown'])root.addEventListener(n,halt,{passive:true})
function glide(y,ms=900){halt();const Y=()=>clamp(typeof y==='function'?y():y,0,root.scrollHeight-root.clientHeight);if(calm.matches||!ms){root.scrollTop=Y();return}const a=root.scrollTop,t0=performance.now();const f=n=>{const k=ease((n-t0)/ms),z=Y();if(Math.abs(z-a)<2)return;root.scrollTop=a+(z-a)*k;roll=k<1?requestAnimationFrame(f):0};roll=requestAnimationFrame(f)}
// where to stand so that the arch is still above and the first words are below it
const seat=()=>{const T=head.offsetHeight,s=S();if(!(want||shown))return 0;return Math.max(0,Math.min(note.top+(big?0:T)-b.clientHeight*(big?.6:.42),big?s.hy-s.f*(b.clientHeight<520?.02:.17)-T-10:s.hy-s.top-4))}
// where the reader is in an open sheet is kept for the tab, so a reload comes back to the same place
let scroll=0;const resume=()=>{try{const r=JSON.parse(sessionStorage.lhcRead||'null');if(r&&r.h===location.hash&&performance.getEntriesByType('navigation')[0]?.type==='reload')return r.y}catch{}return null}
root.addEventListener('scroll',()=>{if(root.hidden)return;scroll=root.scrollTop;head.classList.toggle('solid',scroll>24);if(b.dataset.place)try{sessionStorage.lhcRead=JSON.stringify({h:location.hash,y:scroll})}catch{}},{passive:true})

// ---------- showing ----------
let keep=0,keepStop=0;const read={}
const im=new Image();im.decoding='async';let asked=0,have=''
const share=['sun','glow'].map(()=>new Image()),shared=()=>share.forEach((m,k)=>m.naturalWidth&&V?.shares(k,m)) // whose light it is, spot by spot
function fetchPicture(){const k=innerWidth>=800||have==='wide'?'wide':'phone';if(k!==have){have=k;im.src=url(ROUND.src[k])}} // one view in two sizes: a phone gets the small one
function preload(){if(asked)return;asked=1;im.onload=()=>{make();V.picture(im);shared();if(!root.hidden){place();light()}};fetchPicture();['img/sun.webp','img/glow.webp'].forEach((n,k)=>{share[k].onload=shared;share[k].src=url(n)})}
function make(){if(V)return;V=round($('.round'),ROUND,ARCHES,{lost:()=>{window.__nogl=true;V=null;make();V.picture(im);shared();sized='';place();light()}})}
// n: a place. part: what the message is about. o.tap: a finger on the arch. o.enter: coming in from outside. o.back: coming in again, to where the visitor was. o.pop: the Back button
function show(n,part,o={}){n={visit:'sunday'}[n]||n;preload();make();if(!o.enter)calmly();full=0
 if(o.enter){stop=mid;sized='';wait=0;requestAnimationFrame(invite);place();if(!o.back)root.scrollTop=0}
 if(part)start(part);else if(n==='message'&&want!=='message'&&!o.pop)start('') // a general link to the form starts it on "A question", not on the topic of the last link
 const arch=has(n)?n:null,was=want;if(was&&o.leave)read[was]=root.scrollTop
 want=arch;rise=0;for(const k of OPEN)tag[k].setAttribute('aria-expanded',k===arch);if(arch)b.dataset.place=arch;else delete b.dataset.place
 titled(arch?name(n):t('Main hall'))
 if(o.enter){if(o.back){stop=keepStop;turnTo(stop,{now:1})}if(arch)turnTo(stopFor(arch),{now:1});now();if(o.back)root.scrollTop=keep;else if(arch){root.scrollTop=resume()??seat();quiet($('#h-'+n))}else{quiet($('h1'));if(!calm.matches&&V.live)approach()}return}
 if(arch&&!seen(arch))turnTo(stopFor(arch))
 if(arch===was){if(!arch)glide(0,600);else if(!o.tap){glide(seat,700);quiet($('#h-'+n))}return go()}
 if(!arch){deep=root.scrollTop>note.top+(big?0:head.offsetHeight);if(deep&&calm.matches)after=()=>{root.scrollTop=0};else if(!deep)glide(0,760);if(!root.contains(document.activeElement)||document.activeElement.closest('.panels')||document.activeElement===root)quiet(tag[was])}
 else if(was&&o.tap)after=()=>{const y=$('#h-'+n).getBoundingClientRect().top;if(y>b.clientHeight-70||y<head.offsetHeight)glide(seat,900)} // another arch, touched: the page stays where it is, unless the new words would be out of sight
 else after=()=>{const y=o.pop&&read[arch];if(y!=null&&y!==false&&o.pop){root.scrollTop=y;delete read[arch]}else{const s0=root.scrollTop;if(s0>S().H)root.scrollTop=note.top;rise=1}if(!o.tap)quiet($('#h-'+n))}
 go()}
function approach(){const t0=performance.now(),f=n=>{const k=clamp((n-t0)/3000,0,1);S().zoom=1.05-.05*(1-(1-k)**3);if(root.hidden||turning||k>=1)S().zoom=1;put();V.draw();if(S().zoom!==1)requestAnimationFrame(f)};requestAnimationFrame(f)}
// out through the sea arch: the church turns to it, and the visitor walks through
async function leave(){keep=scroll;keepStop=stop;if(calm.matches||!V?.live||scroll>S().H*.5)return;b.style.setProperty('--dx','50%');b.style.setProperty('--dy',((big?0:head.offsetHeight)+S().hy-S().f*.1)/b.clientHeight*100+'%');cancelAnimationFrame(turning);const s=S(),a=s.yaw,t0=performance.now(),hy=s.hy;hero.classList.add('out')
 const f=n=>{const k=clamp((n-t0)/2300,0,1);s.yaw=a*(1-ease(k/.7));s.zoom=1+3.6*(k**2.6);s.lift=(s.H*.5-hy+s.f*.08*s.zoom)*ease(k)*.8;put();V.draw();if(k<1&&!root.hidden)requestAnimationFrame(f);else{turning=0;s.zoom=1;s.lift=0;hero.classList.remove('out')}};turning=requestAnimationFrame(f)}
function refit(){if(asked)fetchPicture();if(root.hidden||!V)return;place()}
onLang(()=>{if(root.hidden||!V)return;names();rest();place();titled(want?name(want):t('Main hall'))})
export const hall={show,leave,preload,fit:refit,holds:has,get open(){return want},turn:turnTo,
 seat(m){head.insertBefore(m,$('header .lang'))}, // the sound button stands in the top row, beside the languages
 rows(f){for(const k of OPEN)tag[k].onclick=()=>f(k,want===k);$$('.shut').forEach(s=>s.onclick=()=>f(want,true))}}

// the note's lettering: ?hand=a|b|c picks the voice (a book face, b a pen, c carved capitals); the page is measured again once its face has come
{const h=new URLSearchParams(location.search).get('hand');doc.dataset.hand=h&&/^[abc]$/.test(h)?h:'b';const nf=getComputedStyle(ask).fontFamily.split(',')[0].replace(/["']/g,'');document.fonts?.load(`16px "${nf}"`).then(()=>{if(!root.hidden&&typeof V!=='undefined'&&V){rest();place()}}).catch(()=>{})}
