// node v3d-tap.mjs site-folder-name engine WxH entry(direct|walk) calm(1|0) [log]
import {open} from './site.mjs'
const [SITE,E,WH,ENTRY,CALM,LOG]=process.argv.slice(2),[w,h]=WH.split('x').map(Number),DELAY=+process.env.DELAY||400
const s=await open({engine:E,w,h,d:1,touch:w<800,soft:E==='chromium',calm:CALM==='1',path:`/${SITE}/index.html`}),p=s.p
const t0=Date.now(),T=()=>Date.now()-t0,reqs=[];let tap=0
await s.c.route('**/*',async r=>{await new Promise(k=>setTimeout(k,DELAY));r.continue()})
p.on('request',q=>reqs.push([T(),q.url().replace(/^.*127\.0\.0\.1:\d+/,'')]))
const at=x=>p.waitForFunction(a=>document.body.dataset.at===a,x,{timeout:60000})
const seen=()=>p.evaluate(()=>{const b=document.body;return b.dataset.at==='go'&&(b.classList.contains('half')&&document.querySelector('.mid').complete||document.querySelector('canvas.live').classList.contains('on'))})
let res
const turned=async p=>{try{await p.click('.menu,.foot a[href=\"#hall\"],#go .ln[href=\"#hall\"]');await at('hall');await p.waitForTimeout(1500);const a=await p.evaluate(()=>document.querySelector('.hero').dataset.stop||'0');await p.click('.turn:not(.none)');await p.waitForTimeout(1200);const b=await p.evaluate(()=>document.querySelector('.hero').dataset.stop||'0');return a+'->'+b}catch(e){return 'ERR '+e.message.slice(0,80)}}
try{
 if(ENTRY==='direct'){await p.goto(s.url+'#hall');await at('hall')}else{await p.goto(s.url);await at('door');await p.waitForTimeout(1500);await p.click('.in');await at('hall')}
 const hall=T();await p.waitForTimeout(2500)
 // let the hall's own background work (if any) settle, as a visitor on a slow link would not
 tap=T();await p.click('.tag[data-p=go]');await at('go')
 while(!await seen()&&T()-tap<40000){await p.waitForTimeout(50)}
 const vis=T()-tap,ok=await seen()
 const dup={};for(const[,u]of reqs)dup[u]=(dup[u]||0)+1
 res={site:SITE,E,WH,ENTRY,calm:CALM,hallAt:hall,tapToPicture:ok?vis:'NEVER',tapAt:tap,morning:reqs.filter(([,u])=>/morning/.test(u)).length,dups:Object.entries(dup).filter(([,c])=>c>1).map(([u])=>u),after:reqs.filter(([t])=>t>=tap).map(([t,u])=>(t-tap)+' '+u).filter(x=>/webp|json|jpg/.test(x)),before:reqs.filter(([t])=>t<tap).filter(([,u])=>/live\/|morning/.test(u)).map(([t,u])=>t+' '+u)}
 // turning still works
 await p.click('.in,.tag[data-p=go]',{timeout:500}).catch(()=>{})
 res.turn=await turned(p)
}catch(e){res={site:SITE,E,WH,ENTRY,err:e.message.slice(0,200)}}
const g=s.log.filter(x=>!/GPU|GL Driver|stills only/i.test(x));res.errors=g.length?g.slice(0,3):0
await s.close()
console.log(LOG?JSON.stringify(res,null,1):JSON.stringify({...res,after:res.after?.length,before:res.before?.length}));process.exitCode=res.err||res.errors||res.tapToPicture==='NEVER'?1:0 // 1 = a page error, a script error, or the picture never showed; the timings themselves are not pass/fail
