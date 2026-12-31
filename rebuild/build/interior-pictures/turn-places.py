# numbers for the page from a render's json: python3 turn-places.py in.json > turn-places.js
import json,sys
J=json.load(open(sys.argv[1]));P=J['places'];o=['message','watch','expect','sunday','leave','about','community','give','outreach'];q=lambda c:'['+','.join('[%g,%g]'%tuple(x) for x in c)+']'
print('''// THE CHURCH ALL ROUND, seen from one standing point. A cylinder: across the picture = degrees to the right of the sea arch; up and down = the tangent of the height over the eye.
//   where a point is in the picture:  x = (deg - U[0]) / (U[1] - U[0])      y = (V[1] - v) / (V[1] - V[0])      (parts of its width and height, from the top left)
//   on a flat screen turned to `a` degrees, f = half the screen's width / tan(half its field of view), in px:  X = middle + f*tan(deg - a)      Y = horizon - f*v / cos(deg - a)
//   for each place: at = the middle of its arch, in degrees      sign = corners of the clean wall for its name, open = corners of the opening: [deg, v] from top left round to bottom left      spring = where the round top of the opening begins''')
print(f"export const U={json.dumps(J['u'])},V={json.dumps(J['v'])},EYE={J['eye']} // metres over the floor")
print("export const PICTURE={wide:'turn.webp',phone:'turn-p.webp'} // 4600x3022 and 3200x2102, the same view")
print('// the picture ends .72*f above the horizon and 1*f below it (in the middle of the screen): keep the horizon at most .72*f px from the top of the hero')
print('export const TURN={')
for k in o:
    p=P[k];s=p['name']
    if k=='leave':h=p['open'][0][1];s=[[-5.2,.7],[5.2,.7],[5.2,.56],[-5.2,.56]] # clean wall over the round window
    print(f" {k}:{{at:{(p['open'][0][0]+p['open'][1][0])/2:g},sign:{q(s)},open:{q(p['open'])},spring:{p['spring']}}},")
print('}\n// the turn may go this far each way before the plain wall\nexport const ENDS=[-60,60]')
print('''// the light from the sea arch on the floor: its left edge and its right edge, from the step towards you, [deg, v]. Everything between them is bright: dark words go there
export const LIGHT={left:[[-8.6,-.115],[-11,-.15],[-17,-.2],[-24.2,-.284],[-28.9,-.36],[-47.6,-.44],[-75,-.5]],right:[[6.8,-.115],[7.6,-.15],[8.9,-.2],[11,-.284],[13.1,-.36],[15.1,-.44],[17.3,-.55],[20.5,-.7],[25.9,-.88],[27.8,-.98]]}''')
print("""// THE FLOOR UNDER THE HERO. Both pictures are 2f wide with their middle under the sea arch (X = middle), whatever the screen; f as above. Heights follow from the pictures' own shape.
//   floor-join starts where the picture of the church ends: at horizon + f*1 px, 45 degrees down (cut the hero there, or show less of it and nothing below: never a gap).   floor-tile repeats right under it, end to end.
//   the join fits the middle view (turned to 0). When the visitor turns, fade the floor or let the hero end higher
// dark words (ink) read well from the lower half of floor-join on: on plain stone 8 to 9 to 1, on a joint 6 to 1. In the upper half keep them inside LIGHT
export const FLOOR={join:'floor-join.webp',tile:'floor-tile.webp',width:2,ink:'#10292f'}""")
