import {open} from './site.mjs'
// GO_URL: the address the page's Navigate / Como llegar button must open (read it from the page's own words)
const GO=process.env.GO_URL;if(!GO){console.error('set GO_URL to the directions address the page should open');process.exit(2)}
const OUT=process.env.OUT||'out';(await import('fs')).mkdirSync(OUT,{recursive:true})
let bad=0;const say=(t,v,x='')=>{console.log(v?'ok  ':'BAD ',t,v?'':x);if(!v)bad++}
for(const[w,h]of[[390,844],[320,640],[844,390],[1440,900]])for(const l of['en','es']){
 const s=await open({engine:'webkit',w,h,d:1,touch:w<800,calm:true,path:'/'+(process.env.SITE||'site-v3g')+'/index.html'}),p=s.p,id=`${w}-${l}`
 await p.addInitScript(l=>{try{localStorage.lhcLang=l}catch{}},l)
 try{await p.goto(s.url+'#hall');await p.waitForFunction(()=>document.body.dataset.at==='hall',null,{timeout:25000});await p.waitForTimeout(1500)
 await p.click('.tag[data-p=go]');await p.waitForFunction(()=>document.body.dataset.at==='go',null,{timeout:25000});await p.waitForTimeout(2500)
 const m=()=>p.evaluate(()=>{const r=e=>{const b=e?.getBoundingClientRect();return b&&{l:b.left,t:b.top,r:b.right,b:b.bottom}},q=s=>document.querySelector(s),more=[...document.querySelectorAll('#go .more a')];return{btn:more.map(r),txt:more.map(a=>a.textContent.trim()),href:more[1]?.href,tg:more[1]?.target,rel:more[1]?.rel,svg:!!more[1]?.querySelector('svg'),span:more[1]?.querySelector('span')?.textContent,h1:r(q('#go h1')),when:r(q('#go .when')),mute:r(q('.mute')),draft:r(q('.draft')),hs:document.documentElement.scrollWidth-innerWidth,vis:more.map(a=>getComputedStyle(a).visibility+getComputedStyle(a).opacity),vw:innerWidth,vh:innerHeight}})
 let o=await m();const [a,b,c]=o.btn
 say(id+' both visible',o.vis[0]==='visible1'&&o.vis[1]==='visible1',o.vis)
 say(id+' href',o.href===GO&&o.tg==='_blank'&&o.rel==='noopener',o.href)
 say(id+' icon',o.svg&&o.span===(l==='es'?'Cómo llegar':'Navigate'),o.span)
 say(id+' same height',Math.abs((a.b-a.t)-(b.b-b.t))<1,JSON.stringify([a,b]))
 if(w===390)say(id+' same row, back below',Math.abs(a.t-b.t)<2&&c.t>a.b-1,JSON.stringify(o.btn))
 say(id+' no h-scroll',o.hs<=0,o.hs)
 const ov=(x,y)=>x&&y&&x.l<y.r&&y.l<x.r&&x.t<y.b&&y.t<x.b
 for(const n of['h1','when','mute','draft'])for(const k of o.btn)say(id+' no overlap '+n,!ov(k,o[n]),JSON.stringify([k,o[n]]))
 say(id+' on screen',o.btn.every(k=>k.l>=-1&&k.r<=o.vw+1&&k.t>=0&&k.b<=o.vh+1),JSON.stringify(o.btn))
 await p.screenshot({path:`${OUT}/go-${id}.png`})
 for(const x of[l==='es'?'en':'es',l]){await p.click(`#go [data-l=${x}]`);await p.waitForTimeout(600)}
 o=await m();say(id+' icon after 2 switches',o.svg&&o.span===(l==='es'?'Cómo llegar':'Navigate'),o.span)
 }catch(e){say(id+' STOP',0,e.message.slice(0,300))}
 const g=s.log.filter(x=>!/GPU|GL Driver|stills only/i.test(x));say(id+' 0 console errors',!g.length,g.join('|').slice(0,300));await s.close()}
console.log(bad?'PROBLEMS '+bad:'all ok')
