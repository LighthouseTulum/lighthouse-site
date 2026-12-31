// One path: the opening, the walk, the door, into the light, the hall, and out again. One page, one move.
// The place outside is alive (scene.js). Where it cannot be, or the visitor asks for less motion, finished stills take its place and every step still works.
import {hall} from './inside.js'
import {t,set as speak,now as tongue,onLang} from './lang.js'
import {dated} from './words.js'
import {sound} from './sound.js'
const $=s=>document.querySelector(s),b=document.body,doc=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)'),tall=matchMedia('(max-aspect-ratio:1/1)'),touch=matchMedia('(pointer:coarse)').matches
const url=n=>window.__files?.[n]||n,door=$('.door'),bright=$('.bright'),mid=$('.mid'),into=$('.in'),cv=$('canvas.live'),snap=$('.snap'),light=$('.light'),out=$('#out'),inHall=$('#hall'),go=$('#go'),sleep=ms=>new Promise(r=>setTimeout(r,ms))
// where the opening of the door is in the two pictures, in parts of their width and height (from bake/r3: doorBox)
const BOX={p:{size:[1290,2484],l:.263,r:.737,t:.384,b:.81},l:{size:[2560,1600],l:.378,r:.622,t:.147,b:.826}} // BOX
const k=()=>tall.matches?'p':'l'
function place(){const B=BOX[k()],W=b.clientWidth,H=b.clientHeight,s=Math.max(W/B.size[0],H/B.size[1]),w=B.size[0]*s,h=B.size[1]*s,x=(W-w)/2,y=(H-h)/2,set=(n,v)=>b.style.setProperty(n,v+'px')
 set('--x',x+B.l*w);set('--y',y+B.t*h);set('--w',(B.r-B.l)*w);set('--h',(B.b-B.t)*h);set('--dx',x+(B.l+B.r)/2*w);set('--dy',y+(B.t+B.b)/2*h)}
const load=(im,n)=>new Promise(ok=>{const u=url(n),same=im.getAttribute('src')===u;if(same&&im.complete)return ok();im.onload=im.onerror=ok;if(!same)im.src=u}).then(()=>im.decode?.().catch(()=>{}))
const stills=()=>Promise.all([load(door,`img/door-${k()}.webp`),load(bright,`img/bright-${k()}.webp`)])
let lateT=0
const at=s=>{b.dataset.at=s;clearTimeout(lateT);b.classList.remove('late');if(s==='walk')lateT=setTimeout(()=>b.classList.add('late'),4400);if(s!=='hall')delete b.dataset.place;s==='hall'?hall.seat($('.mute')):b.insertBefore($('.mute'),$('.light'));out.hidden=s==='hall'||s==='go';inHall.hidden=s!=='hall';go.hidden=s!=='go'}
const DAWN=68 // outside it stays night until the visitor has been in; they leave into the last minutes before sunrise, and the day comes (seconds, see AT in scene.js)

// ---------- the living place ----------
let L=null,film=null,asked=false,run=0,timer=0
const alive=()=>L&&!L.dead&&cv.classList.contains('on')
async function wake(){if(calm.matches)return;try{const m=await import(window.__scene||'./scene.js');const l=await m.living(cv,{url,touch,lost:()=>{cv.classList.remove('on');L=null;settle()}});if(!l)return;L=l;L.S.tick=tick;if(window.__film!==undefined)window.__L=L;await ready()}catch(e){console.info('stills only:',e.message);L=null;cv.classList.remove('on')}finally{asked=true;prime()}}
const view=()=>({door:'door',in:'door',go:'open',hall:'open'})[b.dataset.at]||'vast'
async function ready(){const kk=k(),v=view();cv.classList.remove('on');L.S.k=kk;await L.need(v,kk);if(!L||L.S.k!==kk)return;if(view()!==v)return ready();L.S.at=v;if(b.dataset.at==='go')dawn();if(L.draw()&&b.dataset.at!=='hall'){L.play();cv.classList.add('on');delete doc.dataset.still}
 L.need('door',kk);if(!film||film.dataset.k!==kk){film=document.createElement('video');Object.assign(film,{muted:true,playsInline:true,preload:'auto',disableRemotePlayback:true,src:url(`live/walk-${kk}.mp4`)});film.setAttribute('playsinline','');film.dataset.k=kk;film.load()}}
// without the living scene the finished stills carry the step the visitor is on
function settle(){if(view()==='door')stills();prime()}
let primed=''
function prime(){const n=k();if(primed===n||L||!(calm.matches||asked)||b.dataset.at!=='hall'||navigator.connection?.saveData)return;primed=n;const pick=()=>{if(b.dataset.at!=='hall'||L||k()!==n)return primed='';if(!$('.hero').dataset.sign)return setTimeout(pick,300);(window.requestIdleCallback||setTimeout)(()=>{if(b.dataset.at!=='hall'||L||k()!==n)return primed='';mid.fetchPriority='low';load(mid,`img/morning-${n}.webp`).then(()=>{mid.fetchPriority='auto'})})};pick()}
// the door breathes by itself; it answers the hand; and once, for a first-time visitor who hangs back, it calls
let warm=0,call=0,enterT=-1,part='';
// what is heard along the way: the open sea, the cove, the stair with the water behind you, the door
const WAY=[[0,'vast',2],[.26,'cove',3],[.50,'stairs',4],[.84,'door',3]];
function tick(d){const S=L.S;if(S.walk){let n;for(const w of WAY)if(S.walk.e>=w[0])n=w;if(n[1]!==part){part=n[1];sound.scene(part,n[2])}}else part='';S.heat+=((warm?1:0)+call-S.heat)*Math.min(1,d*4.5);if(enterT>=0){enterT+=d;const u=Math.min(1,enterT/3);S.push=u*u*.8;S.zoom=1+2.1*u*u*u*(.4+.6*u)+.22*u}}
const still=()=>{const c=snap.getContext('2d');snap.width=cv.width;snap.height=cv.height;L.draw();c.drawImage(cv,0,0)}
function melt(change,ms){still();change();L.draw();snap.animate([{opacity:1},{opacity:0}],{duration:ms,easing:'ease-in-out'})}

// ---------- the opening, the walk, the door ----------
let first=doc.classList.contains('back')
function seen(){try{localStorage.lhc='seen'}catch{}}
async function arrive(slow){const n=++run;clearTimeout(timer);const had=document.activeElement===$('.skip')
 if(alive()){L.S.stop?.();await L.need('door',k());if(n!==run)return;if(L.S.at!=='door'||L.S.walk)melt(()=>{L.S.walk=null;L.S.at='door'},slow?1500:500);at('door')}
 else{b.classList.toggle('slow',!!slow);await load(door,`img/door-${k()}.webp`);if(n!==run)return;at('door')}
 landed(had)}
function landed(had){if(!history.state)history[first?'replaceState':'pushState']({at:'door'},'');first=false;seen();if(had)into.focus();sound.scene('door');hall.preload();if(!alive())load(bright,`img/bright-${k()}.webp`);hang()}
async function walk(){const n=++run;clearTimeout(timer);if(!alive())return arrive(1);const kk=k();for(let i=0;i<100&&(!L.has('door',kk)||!film||film.readyState<4);i++){await sleep(150);if(n!==run||!alive())return}
 if(!L.has('door',kk)||film.readyState<3)return arrive(1);const had=document.activeElement===$('.skip');at('walk');const ok=await L.walk(film);if(n!==run)return;if(!ok)return arrive(1);at('door');landed(had)}
const LOOK=1300 // how long the open sea holds before the move begins
function approach(){doc.classList.remove('back');run++;clearTimeout(timer);at('far');sound.scene('vast');if(!calm.matches&&!L)stillsLater();const n=run,t0=performance.now();const wait=()=>{if(n!==run)return;const up=alive(),gone=performance.now()-t0;if(up){timer=setTimeout(()=>n===run&&walk(),LOOK);return}if((asked&&gone>2600)||gone>12000)return pictures();timer=setTimeout(wait,120)};wait()}
// no living scene: three finished pictures, one melting into the next
async function pictures(){const n=run;await load(mid,`img/open-${k()}.webp`);if(n!==run)return;b.classList.add('half');load(door,`img/door-${k()}.webp`);timer=setTimeout(()=>n===run&&arrive(1),4200)}
const stillsLater=()=>setTimeout(()=>{if(!alive())stills()},4000)
$('.skip').onclick=()=>arrive(1)
$('#out .logo').onclick=e=>{e.preventDefault();if(b.dataset.at!=='far')far(1)}
function far(){run++;clearTimeout(timer);const n=run,go=()=>n===run&&approach();b.classList.remove('half');if(alive()){L.S.stop?.();at('far');L.need('vast',k()).then(()=>{if(n!==run||!L)return;melt(()=>{L.S.walk=null;L.S.at='vast';L.S.zoom=1;L.S.push=0},1200);go()})}else go()}
let nudged=false,waitT=0;const isFirst=!doc.classList.contains('back');function hang(){clearTimeout(waitT);if(!nudged&&isFirst&&!calm.matches)waitT=setTimeout(()=>{if(b.dataset.at!=='door'||warm||$('dialog[open]'))return;nudged=true;call=1.5;b.classList.add('call');setTimeout(()=>{call=0},1300);setTimeout(()=>b.classList.remove('call'),2700)},6000)}
for(const[e,on]of[['pointerenter',1],['pointerleave',0],['focus',1],['blur',0],['pointerdown',1]])into.addEventListener(e,()=>{warm=on;b.classList.toggle('warm',!!on)})

// ---------- through the light ----------
const fade=(a,z,ms,o={})=>{light.style.opacity=z;return light.animate([{opacity:a},{opacity:z}],{duration:calm.matches?Math.min(ms,400):ms,easing:o.ease||'ease-in-out',delay:calm.matches?0:o.delay||0,fill:'backwards'}).finished.catch(()=>{})}
let moving=0
async function through(before,change,ms=900){const n=++moving;run++;clearTimeout(timer);L?.S.stop?.();await before();if(n!==moving)return;change();await sleep(60);if(n!==moving)return;await fade(1,0,ms+700,{ease:'cubic-bezier(.3,0,.4,1)'})}
const rest=()=>{if(L){L.pause();enterT=-1;L.S.zoom=1;L.S.push=0}}
into.onclick=()=>{if(b.dataset.at!=='door'||into.dataset.busy)return;into.dataset.busy=1;sound.scene('light',1.6);b.dataset.at='in';clearTimeout(waitT)
 if(alive()){const R=L.S,B=BOX[k()];const W=b.clientWidth,H=b.clientHeight,s=Math.max(W/B.size[0],H/B.size[1]);R.zc=[(B.l+B.r)/2,1-(B.t+B.b*2)/3];enterT=0}
 through(()=>fade(0,1,alive()?1700:900,{delay:alive()?1050:0,ease:'cubic-bezier(.5,0,.8,.6)'}),()=>{delete into.dataset.busy;history.pushState({at:'hall'},'','#hall');inside('hall')},1200)}
function inside(name,part,o){at('hall');b.classList.remove('half');rest();hall.show(name,part,{...o,enter:1});sound.scene('hall');L?.need('open',k());prime()}
const dawn=()=>{L.S.cap=1e9;L.S.pace=1.4;L.seconds=Math.max(L.seconds,DAWN)}
function outAgain(){at('go');document.title=t('Go, and be the church.')+' · Lighthouse Church Tulum';sound.scene('leave');if(L){L.S.walk=null;L.S.at='open';dawn();L.need('open',k()).then(()=>{if(b.dataset.at!=='go')return;L.draw();L.play();cv.classList.add('on')})}else load(mid,`img/morning-${k()}.webp`).then(()=>b.dataset.at==='go'&&b.classList.add('half'));$('#go h1').focus({preventScroll:true})}

// ---------- one address for each place; Back always goes back ----------
const PLACES=['hall','sunday','outreach','community','about','visit','watch','expect','give','message']
let tap=0
function route(e){const[name,part]=location.hash.slice(1).split('/'),now=b.dataset.at
 if(PLACES.includes(name)){if(now==='hall'){hall.show(name,part,{tap,pop:e?.type==='popstate'});tap=0;return}return through(()=>now==='boot'||e===null?0:fade(0,1,700),()=>inside(name,part,{back:now==='go'}))}
 if(name==='go'){if(now==='go')return;if(now==='hall')return through(()=>Promise.all([hall.leave(),fade(0,1,1500,{delay:500})]),outAgain,1500);if(e===null)return outAgain();return through(()=>fade(0,1,700),outAgain)}
 document.title='Lighthouse Church Tulum';const S=history.state?.at,back=()=>{b.classList.remove('half');if(L){if(L.S.cap>99){L.S.cap=28;L.S.pace=1;L.seconds=20}L.S.zoom=1;L.S.push=0;enterT=-1;L.play()}}
 if(now==='hall'||now==='go')return through(()=>fade(0,1,700),()=>{back();if(L)L.S.at='door';at('door');L?.need('door',k()).then(()=>{L.draw();cv.classList.add('on')});if(!alive())stills();sound.scene('door');into.focus({preventScroll:true})})
 moving++;light.style.opacity=0;delete into.dataset.busy;back();if(S==='door'||S==='hall')arrive(1);else far()}
addEventListener('popstate',route)
// an arch: opening it is one step, so Back closes it again
// a link among the words ("I'd like to join") is a step of its own, so Back returns to where the reading was
// an arch that was the first page of the visit (a direct link) has no row of its own: going on from it is a step from the words, so Close goes to the hall, not Back
const open=(n,o,part='')=>{const lv=o.leave||(b.dataset.place&&!history.state?.row),step=lv||!history.state?.row;history[step?'pushState':'replaceState']({at:'hall',row:lv?2:history.state?.row||1},'','#'+n+(part&&'/'+part));hall.show(n,part,o)},shut=()=>{if(history.state?.row===1){tap=1;history.back()}else{history.replaceState({at:'hall'},'','#hall');hall.show('hall','',{tap:1})}}
hall.rows((n,is)=>is?shut():open(n,{tap:1}))
// the church's name at the top always leads back to the opening: the open sea, and the walk again
function home(){history.pushState({at:'far'},'',location.pathname+location.search);document.title='Lighthouse Church Tulum'
 through(()=>fade(0,1,700),()=>{b.classList.remove('half');delete into.dataset.busy;if(L){if(L.S.cap>99){L.S.cap=28;L.S.pace=1;L.seconds=20}L.S.walk=null;L.S.at='vast';L.S.zoom=1;L.S.push=0;enterT=-1;L.play();L.need('vast',k()).then(()=>{if(b.dataset.at!=='far')return;L.draw();cv.classList.add('on')})}approach();$('#out h1').focus({preventScroll:true})})}
// links inside the page all go through one door, so the light always has its moment
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"],a[href="./"]');if(!a||a.closest('#out')||e.metaKey||e.ctrlKey)return;e.preventDefault();if(a.classList.contains('logo'))return home();const h=a.getAttribute('href'),[n,part]=h.slice(1).split('/');if(b.dataset.at==='hall'&&hall.holds(n))return open(n,{leave:!!a.closest('.panels')},part);if(h===location.hash){if(b.dataset.at==='hall')hall.show(n);return}history.pushState({at:h==='./'?'door':h.slice(1)},'',h==='./'?location.pathname+location.search:h);route(e)})
addEventListener('keydown',e=>{if(e.key==='Escape'&&b.dataset.place&&!$('dialog[open]')&&!e.target.closest('form'))shut()})

// ---------- sound: starts with the first touch, follows the picture, and remembers being turned off ----------
const mute=$('.mute'),showMute=()=>{mute.setAttribute('aria-pressed',sound.on);$('[data-mute]').textContent=t(sound.on?'Sound on':'Sound off')},clock=()=>L?.time||0;showMute();mute.onclick=e=>{e.stopPropagation();sound.mute(sound.on,clock);showMute()}
for(const e of['click','keydown','touchend'])addEventListener(e,ev=>{if(!mute.contains(ev.target)){sound.start(clock);showMute()}},{capture:true,passive:true})
let was=k();const fit=()=>{place();hall.fit();if(k()!==was){was=k();if(L){L.S.stop?.();L.S.walk=null;if(b.dataset.at==='walk'||b.dataset.at==='far')at('far');ready().then(()=>{if(b.dataset.at==='far')approach()})}else if(view()==='door')stills()}};addEventListener('resize',fit);place()
document.addEventListener('visibilitychange',()=>{if(!L||b.dataset.at==='hall')return;document.hidden?L.pause():L.play()})

// ---------- come this Sunday. Tulum keeps UTC-5 all year ----------
const MAP='https://maps.app.goo.gl/ivwbzbEe8w4eDNXG7',PLACE='Na’at Paal Comunidad Educativa, Carretera Tulum–Cobá km 7, Colonia Tankah, Predio Fracción Dos, 77797 Tulum, Q.R.'
function sunday(){const n=new Date((window.__now??Date.now())-5*36e5);let add=(7-n.getUTCDay())%7;if(!add&&n.getUTCHours()>=10)add=7;return{add,d:new Date((Math.floor(n/864e5)+add)*864e5)}}
const dlg=$('#come');function dates(){const{add,d}=sunday();document.querySelectorAll('[data-sunday]').forEach(e=>{const l=(add?'':tongue()==='es'?'hoy, ':'Today, ')+dated(d);e.textContent=l[0].toUpperCase()+l.slice(1)})}dates()
document.querySelectorAll('.sunday').forEach(e=>e.onclick=()=>{dates();dlg.showModal()});dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
for(const e of document.querySelectorAll('[data-ics]'))e.onclick=()=>{const{d}=sunday(),day=d.toISOString().slice(0,10).replace(/-/g,''),x=v=>v.replace(/([,;\\])/g,'\\$1'),ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lighthouse Church Tulum//Website//EN','BEGIN:VTIMEZONE','TZID:America/Cancun','BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:-0500','TZOFFSETTO:-0500','TZNAME:EST','END:STANDARD','END:VTIMEZONE','BEGIN:VEVENT','UID:sunday-service@lighthouse-church-tulum',`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART;TZID=America/Cancun:${day}T100000`,'RRULE:FREQ=WEEKLY;BYDAY=SU','SUMMARY:Lighthouse Church Tulum',`LOCATION:${x(PLACE)}`,`DESCRIPTION:${x(t('Doors open 9:30. Head to the classroom furthest from the parking lot. Map: ')+MAP)}`,`URL:${MAP}`,'END:VEVENT','END:VCALENDAR'].map(l=>{let o='',n=0;for(const c of l){const q=new TextEncoder().encode(c).length;if(n+q>73){o+='\r\n ';n=1}o+=c;n+=q}return o}).join('\r\n')+'\r\n'
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='lighthouse-church-sundays.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}

onLang(()=>{dates();showMute();if(b.dataset.at==='go')document.title=t('Go, and be the church.')+' · Lighthouse Church Tulum'});speak(tongue(),false)

if(location.hash.length>1&&(PLACES.includes(location.hash.slice(1).split('/')[0])||location.hash==='#go')){route(null);wake()}
else if(doc.classList.contains('back')){arrive();wake()}else{approach();wake()}
