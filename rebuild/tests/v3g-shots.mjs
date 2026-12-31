// pictures of site-v3g. node tests/v3g-shots.mjs (pictures go to OUT, default ./out)  (one browser, WebKit, closes its own server)
import {open} from './site.mjs'
const O=(process.env.OUT||'out')+'/';(await import('fs')).mkdirSync(O,{recursive:true});let bad=0
for(const[w,h,d,l]of[[390,844,2,'en'],[390,844,2,'es'],[1440,900,1,'en']]){
 const s=await open({engine:'webkit',w,h,d,touch:w<1000,calm:true,path:'/'+(process.env.SITE||'site-v3g')+'/index.html'}),p=s.p,errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())})
 await p.addInitScript(l=>{try{localStorage.lhcLang=l}catch{}},l)
 await p.goto(s.url+'#hall');await p.waitForFunction(()=>document.body.dataset.at==='hall',null,{timeout:25000});await p.waitForTimeout(3500)
 const shot=n=>p.screenshot({path:`${O}${n}.png`}),h3=t=>p.evaluate(t=>{[...document.querySelectorAll('h3')].find(h=>h.textContent.includes(t)).scrollIntoView({block:'start'})},t).then(()=>p.waitForTimeout(600))
 const h3x=t=>p.evaluate(t=>{[...document.querySelectorAll('#p-expect h3')].find(h=>h.textContent.includes(t)).scrollIntoView({block:'start'});document.querySelector('#hall').scrollTop-=110},t).then(()=>p.waitForTimeout(600));const back=async()=>{await p.keyboard.press('Escape');await p.waitForTimeout(1500)}
 await p.click('.tag[data-p=expect]');await p.waitForTimeout(2200)
 if(l==='en'&&w===390){await h3x('Children');await shot('what-to-expect-390-en')}
 await h3(l==='es'?'Dónde':'Where we meet');await shot(`where-we-meet-${w}-${l}`)
 const map=await p.evaluate(()=>{const a=document.querySelector('.mapcard'),r=a.getBoundingClientRect(),l=[...document.querySelectorAll('a[href*="maps.app.goo.gl"]')];return{w:r.width,h:r.height,links:l.map(x=>[x.textContent.trim().slice(0,30),x.target,x.rel,x.getAttribute('aria-label')])}});console.log(w,l,'map',JSON.stringify(map))
 await back();await p.click('.tag[data-p=about]');await p.waitForTimeout(2600)
 await p.evaluate(()=>document.querySelector('#h-about').scrollIntoView({block:'start'}));await p.waitForTimeout(600);await shot(`who-we-are-${w}-${l}`)
 let n=0;for(const q of[0,1,2]){await p.evaluate(q=>document.querySelectorAll('#w-about img[src*="img/leadership/"]')[q].scrollIntoView({block:'start'}),q);await p.waitForTimeout(900);n++;if(w===390||n>0)await shot(`leaders-${w}-${l}-${n}`)}
 console.log(w,l,'errors:',errs.length?errs.join('|'):'none','404s:',s.log.filter(x=>!/GPU|GL Driver/i.test(x)).join(',')||'none');if(errs.length)bad++;await s.close()}
process.exit(bad?1:0)
