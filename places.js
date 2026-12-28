// INSIDE, in one place: the round church, its arches, and what stands in each. The arches, the names on the wall, the menu and the foot of the page are all made from this one list, left to right.
// To add an arch: one entry here, its place in the picture in turn.js (the picture and its numbers are drawn together), and its words in index.html (<div class="open" id="p-yourname">).
import {U,V,TURN} from './turn.js'
export const ROUND={src:{wide:'img/round.webp',phone:'img/round-p.webp'},from:U[0],to:U[1],up:V[1],down:-V[0],seam:.638} // seam: the crosswise joint of the floor where the flat slabs of the page take over
// name: as it stands on the wall, <br> between lines. line: the same in one line. group: its column at the foot of the page
export const ARCHES=[
 {id:'watch',name:'Watch<br>sermons',line:'Watch sermons',group:0},
 {id:'expect',name:'What to<br>expect',line:'What to expect',group:0},
 {id:'sunday',name:'Sunday<br>service',line:'Sunday service',group:0},
 {id:'about',name:'Who<br>we are',line:'Who we are',group:1},
 {id:'go',in:'leave',out:true,name:'Go, and be<br>the church.',line:'Go, and be the church.'}, // the sea arch: the way out. Its name lies on the floor in the sun
 {id:'community',name:'Community<br>groups',line:'Community groups',group:1},
 {id:'outreach',name:'Community<br>outreach',line:'Community outreach',group:1},
 {id:'give',name:'Give',line:'Give',group:2},
 {id:'message',name:'Send a<br>message',line:'Send a message',group:2}
].map(a=>{const{sign:s,open:o,spring}=TURN[a.in||a.id],l=(o[0][0]+o[3][0])/2,r=(o[1][0]+o[2][0])/2 // at, w: middle and half width of the opening, in degrees. top, foot, spring, sign: heights, as in turn.js. edge: where its own stretch of wall ends. low: the foot of the clean wall over its arch, left and right: its name stands on that line
 return{...a,at:(l+r)/2,w:(r-l)/2,top:(o[0][1]+o[1][1])/2,foot:(o[2][1]+o[3][1])/2,spring,edge:Math.max(Math.abs(s[0][0]),Math.abs(s[1][0])),sign:a.out?0:(s[2][1]+s[3][1])/2,low:[s[3],s[2]]}})
export const GROUPS=['Sunday','Our church','Take part'] // the columns at the foot of the page
export const FLOOR=-.211 // height of the middle of the words on the floor before the sea arch
// GIVING is switched off. When the church has a donation page, put its address here: the button appears by itself under Give.
export const GIVING={href:'',label:'Give'}
