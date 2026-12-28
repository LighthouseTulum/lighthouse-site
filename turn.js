// THE CHURCH ALL ROUND, seen from one standing point. A cylinder: across the picture = degrees to the right of the sea arch; up and down = the tangent of the height over the eye.
//   where a point is in the picture:  x = (deg - U[0]) / (U[1] - U[0])      y = (V[1] - v) / (V[1] - V[0])      (parts of its width and height, from the top left)
//   on a flat screen turned to `a` degrees, f = half the screen's width / tan(half its field of view), in px:  X = middle + f*tan(deg - a)      Y = horizon - f*v / cos(deg - a)
//   for each place: at = the middle of its arch, in degrees      sign = corners of the clean wall for its name, open = corners of the opening: [deg, v] from top left round to bottom left      spring = where the round top of the opening begins
export const U=[-75.0, 75.0],V=[-1.0, 0.72],EYE=2.4 // metres over the floor
// the picture ends .72*f above the horizon and 1*f below it (in the middle of the screen): keep the horizon at most .72*f px from the top of the hero
export const TURN={
 watch:{at:-57.69,sign:[[-66.22,0.3569],[-49.63,0.3263],[-49.63,0.2457],[-66.22,0.2688]],open:[[-62.77,0.2035],[-52.61,0.1925],[-52.61,-0.1203],[-62.77,-0.1272]],spring:0.1055},
 expect:{at:-41.96,sign:[[-49.63,0.3263],[-34.74,0.2969],[-34.74,0.2236],[-49.63,0.2457]],open:[[-46.51,0.1856],[-37.41,0.1751],[-37.41,-0.1094],[-46.51,-0.116]],spring:0.096},
 sunday:{at:-28.2,sign:[[-34.74,0.2969],[-22.13,0.2645],[-22.13,0.1992],[-34.74,0.2236]],open:[[-32.05,0.1679],[-24.35,0.1564],[-24.35,-0.0977],[-32.05,-0.1049]],spring:0.0862},
 about:{at:-15.83,sign:[[-22.13,0.2645],[-9.71,0.2525],[-9.71,0.1902],[-22.13,0.1992]],open:[[-19.76,0.1517],[-11.9,0.1473],[-11.9,-0.0921],[-19.76,-0.0948]],spring:0.0796},
 leave:{at:0,sign:[[-5.2,0.7],[5.2,0.7],[5.2,0.56],[-5.2,0.56]],open:[[-6.39,0.2943],[6.39,0.2943],[6.39,-0.0917],[-6.39,-0.0917]],spring:0.1841},
 community:{at:15.83,sign:[[9.71,0.2525],[22.13,0.2645],[22.13,0.1992],[9.71,0.1902]],open:[[11.9,0.1473],[19.76,0.1517],[19.76,-0.0948],[11.9,-0.0921]],spring:0.0796},
 outreach:{at:28.2,sign:[[22.13,0.2645],[34.74,0.2969],[34.74,0.2236],[22.13,0.1992]],open:[[24.35,0.1564],[32.05,0.1679],[32.05,-0.1049],[24.35,-0.0977]],spring:0.0862},
 give:{at:41.96,sign:[[34.74,0.2969],[49.63,0.3263],[49.63,0.2457],[34.74,0.2236]],open:[[37.41,0.1751],[46.51,0.1856],[46.51,-0.116],[37.41,-0.1094]],spring:0.096},
 message:{at:57.69,sign:[[49.63,0.3263],[66.22,0.3569],[66.22,0.2688],[49.63,0.2457]],open:[[52.61,0.1925],[62.77,0.2035],[62.77,-0.1272],[52.61,-0.1203]],spring:0.1055},
}
// the turn may go this far each way before the plain wall
export const ENDS=[-60,60]
// the light from the sea arch on the floor: its left edge and its right edge, from the step towards you, [deg, v]. Everything between them is bright: dark words go there
export const LIGHT={left:[[-8.6,-.115],[-11,-.15],[-17,-.2],[-24.2,-.284],[-28.9,-.36],[-47.6,-.44],[-75,-.5]],right:[[6.8,-.115],[7.6,-.15],[8.9,-.2],[11,-.284],[13.1,-.36],[15.1,-.44],[17.3,-.55],[20.5,-.7],[25.9,-.88],[27.8,-.98]]}
