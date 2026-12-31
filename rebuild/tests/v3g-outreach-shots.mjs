// outreach section pictures of site-v3g. node tests/v3g-outreach-shots.mjs (pictures go to OUT, default ./out) (one browser, WebKit)
import {open} from './site.mjs'
const O=(process.env.OUT||'out')+'/';(await import('fs')).mkdirSync(O,{recursive:true});let bad=0
for(const[w,h,d,l]of[[390,844,2,'en'],[390,844,2,'es'],[1440,900,1,'en']]){
 const s=await open({engine:'webkit',w,h,d,touch:w<1000,calm:true,path:'/'+(process.env.SITE||'site-v3g')+'/index.html'}),p=s.p,errs=[];p.on('pageerror',e=>errs.push(String(e)))
 await p.addInitScript(l=>{try{localStorage.lhcLang=l}catch{}},l)
 await p.goto(s.url+'#hall');await p.waitForFunction(()=>document.body.dataset.at==='hall',null,{timeout:25000});await p.waitForTimeout(3500)
 await p.evaluate(()=>{document.querySelector('#hall').scrollTop=0;document.querySelector('.tag[data-p=outreach]').focus()});await p.waitForTimeout(500);await p.click('.tag[data-p=outreach]');await p.waitForTimeout(2600)
 await p.evaluate(()=>document.querySelector('#h-outreach').scrollIntoView({block:'start'}));await p.waitForTimeout(700)
 await p.screenshot({path:`${O}outreach-${w}-${l}.png`})
 const ex=await p.evaluate(()=>{const e=document.querySelector('#w-outreach');return e.scrollWidth<=e.clientWidth+1})
 console.log(w,l,'errors:',errs.join('|')||'none','fits:',ex);if(errs.length)bad++;await s.close()}
process.exit(bad?1:0)
