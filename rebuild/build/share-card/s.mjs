// draft/final share frames: node s.mjs out w h '[{name,P,yaw,hh,fx,fy,beam,o}]'  (camera given by hand, nothing in build/ changed)
import {world} from './w.mjs';import fs from 'fs'
const[out,w,h,js]=process.argv.slice(2);const r=await world(+w,+h,true)
try{for(const a of JSON.parse(js)){const u=await r.p.evaluate(async a=>{const asp=innerWidth&&a.w/a.h,hh=a.hh,hw=hh*asp,L=a.at||[1.1,57.9,-105.7],d=[0,1,2].map(i=>L[i]-a.P[i]),c=Math.cos(-a.yaw),s=Math.sin(-a.yaw),vx=d[0]*c-d[2]*s,vz=d[0]*s+d[2]*c,tx=vx/-vz,ty=d[1]/-vz
 window.CAM={P:a.P,yaw:a.yaw,hf:[hw,hh],pan:[tx-(a.fx-.5)*2*hw,ty-(.5-a.fy)*2*hh],e:a.e||0,D:60};return frame(0,{beam:a.beam,glow:a.glow||1.4,shut:0,...a.o})},{...a,w:+w,h:+h});fs.writeFileSync(`${out}/${a.name}.png`,Buffer.from(u.split(',')[1],'base64'));console.log(a.name)}}finally{await r.close()}
