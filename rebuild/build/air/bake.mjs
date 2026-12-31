// the clouds, sea-wave and noise pictures: node bake.mjs air 0 0 outdir   (then ./air.sh)
import {createRequire} from 'module';import fs from 'fs';import http from 'http';import path from 'path';import {fileURLToPath} from 'url'
const {chromium}=createRequire(import.meta.url)('playwright')
const [page='air',w='1280',n='60',out='out',v='',set='']=process.argv.slice(2),dir=path.dirname(fileURLToPath(import.meta.url))
// serves only inside the root: a number = the status to answer (400 bad %-encoding, 404 outside the root, after following symlinks), a string = the file to read
const RR=fs.realpathSync(dir),safe=u=>{let d;try{d=decodeURIComponent(u.split('?')[0])}catch{return 400}if(d.includes('\0'))return 400;const f=path.resolve(RR,'.'+(d[0]==='/'?d:'/'+d)),ok=x=>x===RR||x.startsWith(RR+path.sep);if(!ok(f))return 404;try{if(!ok(fs.realpathSync(f)))return 404}catch{}return f}
const s=http.createServer((q,r)=>{const f=safe(q.url);if(typeof f==='number'||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(typeof f==='number'?f:404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});r.end(fs.readFileSync(f))}).listen(0,'127.0.0.1')
const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>{console.log('ERR',e.message);p.evaluate(m=>{window.ERR=m},e.message).catch(()=>{})})
try{await p.goto(`http://127.0.0.1:${s.address().port}/${page}.html?w=${w}&n=${n}&v=${v}&set=${set}`);const t=Date.now();await p.waitForFunction(()=>window.DONE||window.ERR,null,{timeout:1500000,polling:1000});console.log(await p.evaluate(()=>window.ERR||JSON.stringify(window.DONE)),(Date.now()-t)/1000+'s')
fs.mkdirSync(out,{recursive:true});for(const k of await p.evaluate(()=>Object.keys(window.OUT||{})))fs.writeFileSync(`${out}/${set}${v||page}-${k}.png`,Buffer.from((await p.evaluate(k=>OUT[k],k)).split(',')[1],'base64'))
}finally{await b.close();s.close()}
