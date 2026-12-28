// Waves, wind and palms, made here from filtered noise. No recordings. Starts on the first touch, fades in over two seconds, follows the picture.
const PERIOD=8.38 // seconds between the waves in the picture (2*pi/.75)
const MIX={vast:{sea:.62,break:.16,wind:.50,palm:0,room:0,open:7000},cove:{sea:.50,break:.76,wind:.30,palm:.16,room:0,open:9000},stairs:{sea:.34,break:.34,wind:.40,palm:.34,room:0,open:6500},door:{sea:.25,break:.20,wind:.42,palm:.28,room:0,open:4800},light:{sea:.14,break:.09,wind:.22,palm:.06,room:.25,open:1100},hall:{sea:.10,break:.05,wind:.07,palm:.01,room:.42,open:420},leave:{sea:.50,break:.74,wind:.24,palm:.18,room:0,open:9000}}
const PARTS=['sea','break','wind','palm','room']
let ac=null,out,tone,part={},where='vast',quiet=false,timer=0,nextWave=0,nextGust=0
const read=()=>{try{return localStorage.lhcQuiet==='1'}catch{return false}},keep=v=>{try{localStorage.lhcQuiet=v?'1':'0'}catch{}}
quiet=read()
const to=(p,v,s)=>{const t=ac.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(v,t,s/3)}
function noise(seconds,kind){const n=ac.sampleRate*seconds|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0,p=[0,0,0];for(let i=0;i<n;i++){const w=Math.random()*2-1;if(kind==='deep'){l=(l+.02*w)/1.02;d[i]=l*3.2}else{p[0]=.997*p[0]+.029*w;p[1]=.985*p[1]+.032*w;p[2]=.95*p[2]+.048*w;d[i]=(p[0]+p[1]+p[2]+w*.05)*.9}}
 const f=ac.sampleRate*.5|0;for(let i=0;i<f;i++){const k=i/f;d[i]=d[i]*Math.sqrt(k)+d[n-f+i]*Math.sqrt(1-k)}} // the end is folded into the start, so the loop has no seam
 return b}
const loop=(b,rate=1)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=b.duration-.5;s.playbackRate.value=rate;s.start(0,Math.random()*(b.duration-1));return s}
const filt=(type,f,q=.7)=>{const n=ac.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;return n},gain=v=>{const g=ac.createGain();g.gain.value=v;return g},chain=(...n)=>{for(let i=1;i<n.length;i++)n[i-1].connect(n[i]);return n[n.length-1]}
let deep,soft
function build(){deep=noise(9,'deep');soft=noise(7,'soft');out=gain(0);tone=filt('lowpass',MIX[where].open,.3);const lim=ac.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=5;chain(tone,out,lim,ac.destination)
 for(const k of PARTS){part[k]=gain(MIX[where][k]);part[k].connect(k==='room'?out:tone)}
 // the air of a warm room at evening: low, close, almost nothing
 chain(loop(deep,.5),filt('highpass',60),filt('lowpass',230),gain(.42),part.room);chain(loop(soft,.45),filt('bandpass',520,.4),gain(.07),part.room)
 // the open water: it swells and settles with the waves, and keeps clear of the very low rumble that only sounds like traffic
 part.swell=gain(.5);chain(loop(deep,.9),filt('highpass',85),filt('lowpass',620),gain(.80),part.swell,part.sea);chain(loop(soft,.7),filt('bandpass',760,.5),gain(.34),part.swell)
 part.windF=filt('bandpass',340,1.6);part.windG=gain(.55);chain(loop(soft,.6),part.windF,gain(1.7),part.windG,part.wind);part.windH=filt('bandpass',980,3);chain(loop(soft,.8),part.windH,gain(.42),part.windG)
 part.palmG=gain(.12);chain(loop(soft,1.3),filt('highpass',2300),filt('peaking',4300,.8),part.palmG,part.palm)}
// one wave: it gathers, breaks and runs back over the stones
function wave(t,size){const s=loop(soft,.85+Math.random()*.3),f=filt('bandpass',260,.55),g=gain(0),p=ac.createStereoPanner?ac.createStereoPanner():gain(1);if(p.pan)p.pan.value=Math.random()*1.1-.5
 const rise=1.7+Math.random()*.7,end=rise+4.2+Math.random()*1.4;f.frequency.setValueAtTime(240,t);f.frequency.exponentialRampToValueAtTime(1150*size,t+rise);f.frequency.exponentialRampToValueAtTime(2100*size,t+rise+.5);f.frequency.exponentialRampToValueAtTime(620,t+end)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.28*size,t+rise);g.gain.exponentialRampToValueAtTime(.95*size,t+rise+.22);g.gain.exponentialRampToValueAtTime(.26*size,t+rise+1.7);g.gain.exponentialRampToValueAtTime(.0001,t+end);part.swell.gain.setTargetAtTime(.55+.65*size,t,.75);part.swell.gain.setTargetAtTime(.42,t+rise+.6,1.7);chain(s,f,g,p,gain(1.5),part.break);s.stop(t+end+.1);s.onended=()=>p.disconnect()}
function gust(t){const len=3+Math.random()*4,k=.35+Math.random()*.65;part.windG.gain.setTargetAtTime(.35+.75*k,t,len*.3);part.windF.frequency.setTargetAtTime(260+330*k,t,len*.35);part.windH.frequency.setTargetAtTime(760+620*k,t,len*.4);part.palmG.gain.setTargetAtTime(.05+.42*k*k,t+.35,len*.25);part.windG.gain.setTargetAtTime(.40,t+len,1.6);part.windF.frequency.setTargetAtTime(300,t+len,1.8);part.windH.frequency.setTargetAtTime(820,t+len,2);part.palmG.gain.setTargetAtTime(.07,t+len,1.2)}
let clock=()=>ac?ac.currentTime:0
function tend(){const t=ac.currentTime;while(nextWave<t+1.2){const late=Math.max(t+.02,nextWave);wave(late,.62+Math.random()*.5);if(Math.random()<.45)wave(late+2.4+Math.random()*1.8,.35+Math.random()*.25);nextWave+=PERIOD+(Math.random()-.5)*.8}if(nextGust<t+.5){gust(t+.1);nextGust=t+5+Math.random()*8}}
export const sound={get quiet(){return quiet},get on(){return !!ac&&!quiet},
 // call from a touch, click or key: browsers allow sound only then. pictureTime() lets the breaks land with the waves you see
 start(pictureTime){if(quiet)return;if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();build();const p=pictureTime?pictureTime():0;nextWave=ac.currentTime+Math.max(.3,PERIOD-(p%PERIOD)-1.9);nextGust=ac.currentTime+1.5;tend();timer=setInterval(tend,400)}ac.resume?.();to(out.gain,.9,2)},
 scene(n,s=2.2){where=n;if(!ac)return;const m=MIX[n];for(const k of PARTS)to(part[k].gain,m[k],s);to(tone.frequency,m.open,s)},
 mute(v,pictureTime){quiet=v;keep(v);if(v){if(ac){to(out.gain,0,.4);setTimeout(()=>quiet&&ac.suspend(),700)}}else this.start(pictureTime)}}
document.addEventListener('visibilitychange',()=>{if(!ac||quiet)return;document.hidden?ac.suspend():ac.resume()})
