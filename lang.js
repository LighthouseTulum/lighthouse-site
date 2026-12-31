// English and Spanish. The English stands in the page; es.js holds its Spanish, line by line. What has no Spanish yet stays English and says so.
const doc=document.documentElement,html=e=>e.innerHTML.trim().replace(/\s+/g,' '),was=new WeakMap(),told=[]
let ES=null,lang=doc.lang==='es'?'es':'en'
export const t=s=>{if(lang!=='es'||!ES)return s;if(!(s in ES))(window.__miss??=[]).push(s);return ES[s]??s}
export const now=()=>lang,onLang=f=>{told.push(f)}
export function words(root=document){for(const e of root.querySelectorAll('[data-i],[data-ia]')){let m=was.get(e);if(!m){m={a:{}};if(e.dataset.i!==undefined)m.h=html(e);for(const a of(e.dataset.ia||'').split(' ').filter(Boolean))m.a[a]=e.getAttribute(a);was.set(e,m)}
 if(m.h!==undefined&&!(m.l===undefined&&lang==='en')&&m.l!==lang)e.innerHTML=t(m.h);for(const a in m.a)e.setAttribute(a,t(m.a[a]));m.l=lang}}
let asked=0 // the last choice wins: a slow first download of the Spanish must not undo a later choice
export async function set(l,keep=true){const mine=++asked;if(l==='es'&&!ES)try{ES=(await import('./es.js')).ES}catch(e){l='en'}if(mine!==asked)return;lang=l;doc.lang=l;words();document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));if(keep)try{localStorage.lhcLang=l}catch{}for(const f of told)f();doc.classList.remove('wait')}
document.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>set(b.dataset.l)))
