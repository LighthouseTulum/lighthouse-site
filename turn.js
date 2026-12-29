// THE CHURCH ALL ROUND, seen from one standing point. A cylinder: across the picture = degrees to the right of the sea arch; up and down = the tangent of the height over the eye.
//   where a point is in the picture:  x = (deg - U[0]) / (U[1] - U[0])      y = (V[1] - v) / (V[1] - V[0])      (parts of its width and height, from the top left)
//   on a flat screen turned to `a` degrees, f = half the screen's width / tan(half its field of view), in px:  X = middle + f*tan(deg - a)      Y = horizon - f*v / cos(deg - a)
//   for each place: at = the middle of its arch, in degrees      sign = corners of the clean wall for its name, open = corners of the opening: [deg, v] from top left round to bottom left      spring = where the round top of the opening begins
export const U=[-75.0, 75.0],V=[-1.0, 0.72],EYE=2.4 // metres over the floor
// the picture ends .72*f above the horizon and 1*f below it (in the middle of the screen): keep the horizon at most .72*f px from the top of the hero
export const TURN={
 message:{at:-51.22,sign:[[-58.04,0.3549],[-44.73,0.3205],[-44.73,0.2414],[-58.04,0.2673]],open:[[-56.01,0.2023],[-46.43,0.1879],[-46.43,-0.1174],[-56.01,-0.1264]],spring:0.1039},
 watch:{at:-38.55,sign:[[-44.73,0.3205],[-32.63,0.2925],[-32.63,0.2203],[-44.73,0.2414]],open:[[-42.91,0.1829],[-34.19,0.1711],[-34.19,-0.107],[-42.91,-0.1143]],spring:0.0942},
 expect:{at:-27.25,sign:[[-32.63,0.2925],[-22.13,0.2645],[-22.13,0.1992],[-32.63,0.2203]],open:[[-31.03,0.1665],[-23.47,0.1549],[-23.47,-0.0968],[-31.03,-0.1041]],spring:0.0854},
 sunday:{at:-15.83,sign:[[-22.13,0.2645],[-9.71,0.2525],[-9.71,0.1902],[-22.13,0.1992]],open:[[-19.76,0.1517],[-11.9,0.1473],[-11.9,-0.0921],[-19.76,-0.0948]],spring:0.0796},
 leave:{at:0,sign:[[-5.2,0.7],[5.2,0.7],[5.2,0.56],[-5.2,0.56]],open:[[-6.39,0.2943],[6.39,0.2943],[6.39,-0.0917],[-6.39,-0.0917]],spring:0.1841},
 about:{at:15.83,sign:[[9.71,0.2525],[22.13,0.2645],[22.13,0.1992],[9.71,0.1902]],open:[[11.9,0.1473],[19.76,0.1517],[19.76,-0.0948],[11.9,-0.0921]],spring:0.0796},
 community:{at:27.25,sign:[[22.13,0.2645],[32.63,0.2925],[32.63,0.2203],[22.13,0.1992]],open:[[23.47,0.1549],[31.03,0.1665],[31.03,-0.1041],[23.47,-0.0968]],spring:0.0854},
 give:{at:38.55,sign:[[32.63,0.2925],[44.73,0.3205],[44.73,0.2414],[32.63,0.2203]],open:[[34.19,0.1711],[42.91,0.1829],[42.91,-0.1143],[34.19,-0.107]],spring:0.0942},
 outreach:{at:51.22,sign:[[44.73,0.3205],[58.04,0.3549],[58.04,0.2673],[44.73,0.2414]],open:[[46.43,0.1879],[56.01,0.2023],[56.01,-0.1264],[46.43,-0.1174]],spring:0.1039},
}
// the turn may go this far each way before the plain wall
export const ENDS=[-60,60]
// the light from the sea arch on the floor: its left edge and its right edge, from the step towards you, [deg, v]. Everything between them is bright: dark words go there
export const LIGHT={left:[[-8.6,-.115],[-11,-.15],[-17,-.2],[-24.2,-.284],[-28.9,-.36],[-47.6,-.44],[-75,-.5]],right:[[6.8,-.115],[7.6,-.15],[8.9,-.2],[11,-.284],[13.1,-.36],[15.1,-.44],[17.3,-.55],[20.5,-.7],[25.9,-.88],[27.8,-.98]]}
