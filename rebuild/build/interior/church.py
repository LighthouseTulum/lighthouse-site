# our own stone church, from the outside's limestone and the outside door's proportions. Metres. x right, y away, z up.
# view=turn: the same church seen all round from one point, as a cylinder (u = degrees, v = tangent of the height); part=floor: its floor from above
# Blender -b --disable-autoexec --python church.py -- view=wide|door|end scale=.5 spp=64 out=x.png
import sys,os,json,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kit.py')).read())
arg=dict(a.split('=',1) for a in sys.argv[sys.argv.index('--')+1:]);VIEW=arg['view'];S=bpy.context.scene
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
SAND=(1.,.86,.62)
def varied(m,lo=.78,hi=1.12,pits=.006,brick=None,worn=False):
    """per-block colour, coral pits, and (for walls and floors) cut blocks"""
    t=m.node_tree
    if t.get('done'):return m
    t['done']=1;L=t.links.new;b=t.nodes['Principled BSDF'];src=b.inputs['Base Color'].links[0].from_socket;geo=N(t,'NewGeometry')
    oi=N(t,'ObjectInfo');r=N(t,'MapRange');r.inputs['To Min'].default_value=lo;r.inputs['To Max'].default_value=hi;L(oi.outputs['Random'],r.inputs['Value'])
    def mul(a,f):x=N(t,'Mix',data_type='RGBA',blend_type='MULTIPLY');x.inputs[0].default_value=1;L(a,x.inputs[6]);L(f,x.inputs[7]);return x.outputs[2]
    col=mul(src,r.outputs[0]);prev=b.inputs['Normal'].links[0].from_socket if b.inputs['Normal'].links else None
    def bump(h,d):
        nonlocal prev
        u=N(t,'Bump');u.inputs['Distance'].default_value=d;L(h,u.inputs['Height'])
        if prev:L(prev,u.inputs['Normal'])
        prev=u.outputs[0]
    n=N(t,'TexNoise');n.inputs['Scale'].default_value=9;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.72;L(geo.outputs['Position'],n.inputs['Vector'])
    p=N(t,'MapRange');p.inputs['From Min'].default_value=.30;p.inputs['From Max'].default_value=.47;L(n.outputs[0],p.inputs['Value']);bump(p.outputs[0],pits)
    q=N(t,'MapRange');q.inputs['To Min'].default_value=.66;L(p.outputs[0],q.inputs['Value']);col=mul(col,q.outputs[0])
    if brick:
        c=N(t,'TexCoord');w,h,mo,vary=brick;wn=N(t,'TexNoise');wn.inputs['Scale'].default_value=1.3;L(geo.outputs['Position'],wn.inputs['Vector']);ad=N(t,'VectorMath',operation='MULTIPLY_ADD');L(wn.outputs[1],ad.inputs[0]);ad.inputs[1].default_value=(.30,.16,0) if worn else (.05,.035,0);L(c.outputs['UV'],ad.inputs[2])
        k=N(t,'TexBrick');k.inputs['Scale'].default_value=1;k.inputs['Brick Width'].default_value=w;k.inputs['Row Height'].default_value=h;k.inputs['Mortar Size'].default_value=mo;k.inputs['Mortar Smooth'].default_value=.55;k.inputs['Color1'].default_value=(vary,)*3+(1,);k.inputs['Color2'].default_value=(1.06,1.04,1.0,1);k.inputs['Mortar'].default_value=(.50,.44,.36,1);k.offset=.5;L(ad.outputs[0],k.inputs['Vector'])
        mk=N(t,'TexNoise');mk.inputs['Scale'].default_value=.55 if worn else .2;mk.inputs['Detail'].default_value=5;mk.inputs['Roughness'].default_value=.65;L(geo.outputs['Position'],mk.inputs['Vector']);mr=N(t,'MapRange');mr.inputs['From Min'].default_value=.40;mr.inputs['From Max'].default_value=.60;mr.inputs['To Min'].default_value=.10 if worn else 1.;mr.inputs['To Max'].default_value=1.;L(mk.outputs[0],mr.inputs['Value'])
        x=N(t,'Mix',data_type='RGBA',blend_type='MULTIPLY');L(mr.outputs[0],x.inputs[0]);L(col,x.inputs[6]);L(k.outputs[0],x.inputs[7]);col=x.outputs[2]
        iv=N(t,'Math',operation='MULTIPLY');L(k.outputs[1],iv.inputs[0]);L(mr.outputs[0],iv.inputs[1]);iv2=N(t,'Math',operation='SUBTRACT');iv2.inputs[0].default_value=1;L(iv.outputs[0],iv2.inputs[1]);bump(iv2.outputs[0],.026)
        if worn: # the tower's rough coat
            for sc,ds in((3.2,.075),(14,.022)):
                rn=N(t,'TexNoise');rn.inputs['Scale'].default_value=sc;rn.inputs['Detail'].default_value=8;rn.inputs['Roughness'].default_value=.68;rn.inputs['Distortion'].default_value=.6;L(geo.outputs['Position'],rn.inputs['Vector']);bump(rn.outputs[0],ds)
    L(col,b.inputs['Base Color']);L(prev,b.inputs['Normal']);return m
STONE=varied(pbr('stone','plastered_wall',1.25,val=1.5,sat=.95,tint=SAND,rmin=.7,rmax=1,bump=.010,space='BOX',cloud=.28,wob=.010))
WALL=varied(pbr('ash','plastered_wall',1.7,val=1.55,sat=.95,tint=SAND,rmin=.75,rmax=1,bump=.010,space='BOX',cloud=.30,wob=.02),1,1,brick=(1.2,.60,.016,.84),worn=True)
FLOOR=varied(pbr('flags','plastered_wall',1.5,val=1.4,sat=.9,tint=SAND,rmin=.34,rmax=.72,bump=.006,space='BOX',cloud=.34,wob=.006),1,1,.003,brick=(1.9,1.25,.012,.82))
RR=random.Random(3);MORT=flat('mortar',(.20,.155,.10),.95,bump=.004,bscale=40)
def prism(pts,y0,y1,mat,mw,bev=.014,uv=False,name='stone'):
    """an outline in the wall's plane (x,z), pushed from y0 to y1"""
    bm=bmesh.new();a=[bm.verts.new((x,y0,z)) for x,z in pts];b=[bm.verts.new((x,y1,z)) for x,z in pts];n=len(pts);bm.faces.new(a);bm.faces.new(b[::-1])
    for i in range(n):bm.faces.new((a[(i+1)%n],a[i],b[i],b[(i+1)%n]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    u=bm.loops.layers.uv.new()
    for f in bm.faces:
        for l in f.loops:l[u].uv=(l.vert.co.x+(l.vert.co.y if abs(f.normal.x)>.5 else 0)+50,l.vert.co.z+(l.vert.co.y if abs(f.normal.z)>.5 else 0)+50.)
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=add(name,me,mat,mw)
    if bev:bevel(o,bev,3)
    return o
def ring(cx,cz,r0,r1,a0,a1,n,y0,y1,mw,gap=.008,mat=STONE):
    for i in range(n):
        a,b=a0+(a1-a0)*i/n,a0+(a1-a0)*(i+1)/n;g0,g1=gap/r0,gap/r1;m=max(2,int(24/n)+2);j=RR.uniform(-.03,.03)
        prism([(cx+cos(a+g0+(b-a-2*g0)*k/m)*r0,cz+sin(a+g0+(b-a-2*g0)*k/m)*r0) for k in range(m+1)]+[(cx+cos(b-g1-(b-a-2*g1)*k/m)*(r1+j),cz+sin(b-g1-(b-a-2*g1)*k/m)*(r1+j)) for k in range(m+1)],y0+RR.uniform(-.014,.014),y1,mat,mw,.024)
def block(x0,x1,z0,z1,y0,y1,mw,g=.008,b=.028):prism([(x0+g,z0+g),(x1-g,z0+g),(x1-g,z1-g),(x0+g,z1-g)],y0+RR.uniform(-.016,.016),y1,STONE,mw,b)
def arch(HW,DH,s,mw,deep=1.4):
    """the outside door: two orders of dressed stone, imposts, feet, a keystone"""
    sp=DH-HW;i0,i1,o1=HW,HW+.42*s,HW+.80*s;yi,yo=.16*s,-.12*s
    for a0,a1,y0,y1 in((i0+.022*s,i1+.05,yi+.03,deep-.02),(i1+.02,o1-.02,yo+.035,.5)): # the bed the stones lie in, so no light shows between them
        k=40;pts=[(a1,0),(a1,sp)]+[(cos(pi*j/k)*a1,sp+sin(pi*j/k)*a1) for j in range(1,k)]+[(-a1,sp),(-a1,0),(-a0,0),(-a0,sp)]+[(cos(pi-pi*j/k)*a0,sp+sin(pi*j/k)*a0) for j in range(1,k)]+[(a0,sp),(a0,0)];prism(pts,y0,y1,MORT,mw,0)
    ring(0,sp,i0,i1,0,pi,13,yi,deep,mw);ring(0,sp,i1,o1,0,pi/2-.115,7,yo,.5,mw);ring(0,sp,i1,o1,pi/2+.115,pi,7,yo,.5,mw)
    ring(0,sp,i0+.05*s,o1+.13*s,pi/2-.115,pi/2+.115,1,yo-.09*s,.6,mw)
    for q in(-1,1):
        f=lambda a,b:(a,b) if q>0 else (-b,-a)
        n=round((sp-.30*s-.42*s)/(.50*s));c=(sp-.72*s)/n
        for(a,b,y0,y1) in((i0,i1,yi,deep),(i1,o1,yo,.5)): # courses of uneven height
            zs=[.42*s]+[.42*s+(k+RR.uniform(-.17,.17))*c for k in range(1,n)]+[sp-.30*s]
            for z,z2 in zip(zs,zs[1:]):block(*f(a,b),z,z2,y0,y1,mw)
        block(*f(i0-.035*s,o1+.12*s),sp-.30*s,sp,yo-.10*s,.62,mw,0,.022);block(*f(i0-.0*s,o1+.10*s),0,.42*s,yo-.10*s,.62,mw,0,.022)
        block(*f(i0,i1),sp-.30*s,sp,.5,deep,mw);block(*f(i0,i1),0,.42*s,.5,deep,mw)
def hole(HW,DH,s,n=40):R=HW+.36*s;c=DH-HW;return[(-R,0)]+[(cos(pi-pi*k/n)*R,c+sin(pi*k/n)*R) for k in range(n+1)]+[(R,0)]
AMB=(1.,.79,.21)
def area(p,to,sz,e,col,mw=M(),shape=None,sy=None,cam=False):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.color=col;l.size=sz
    if sy:l.shape='RECTANGLE';l.size_y=sy
    p=mw@V(p);to=mw@V(to);o=add('a',l,mw=M.Translation(p)@(to-p).to_track_quat('-Z','Y').to_matrix().to_4x4());o.visible_camera=cam;return o
def niche(HW,DH,s,mw,e=1.):
    R=HW+1.0*s;d=2.9*s;h=DH+.7*s;n=32;vs=[];fs=[];e*=float(arg.get('lamps',1)) # lamps=0: the arches without their light
    pts=[(cos(pi*k/n)*R,1.38+sin(pi*k/n)*d) for k in range(n+1)]
    for z in(0,h):vs+=[(x,y,z) for x,y in pts]
    fs=[(k,k+1,n+2+k,n+1+k) for k in range(n)];o=poly(vs,fs,pbr('inside','painted_plaster_wall',2.6,val=1.6,sat=.4,gam=.6,tint=(1,.86,.46),rmin=.7,rmax=1,bump=.006,space='BOX',cloud=.12,wob=.03),mw,'niche');smooth(o)
    poly([(-R,1.3,h),(R,1.3,h),(R,1.4+d,h),(-R,1.4+d,h)],[(0,1,2,3)],STONE,mw)
    area((0,1.5+d*.35,h-.1),(0,1.4+d*.9,0),HW*1.5,430*s*s*e,AMB,mw);area((0,1.5,DH*.55),(0,-6,0),HW*1.5,150*s*s*e,AMB,mw,sy=DH*.8);area((0,1.3+d*.2,.35),(0,1.4+d,DH*.6),HW*1.2,70*s*s*e,(1.,.84,.30),mw);area((0,-2.6*s,.12),(0,.3,DH*.86),HW*2.2,75*s*s*e,AMB,mw)
def heap(m,w,d,items,n,sz,seed):
    rr=random.Random(seed);z=0;L=0
    while n>0 and L<2:
        nx=max(1,int((w-L*sz*.9)/(sz*1.02)));ny=max(1,int((d-L*sz*.9)/(sz*1.02)))
        for i in range(nx):
            for j in range(ny):
                if n<=0:return
                if L and rr.random()<.16:continue
                ph(rr.choice(items),m@T((i-(nx-1)/2)*sz*1.02+rr.uniform(-.006,.006),(j-(ny-1)/2)*sz*1.02+rr.uniform(-.006,.006),z+rr.uniform(-.004,.006),rz=rr.uniform(0,6),rx=rr.uniform(-.7,.7),ry=rr.uniform(-.7,.7)),scale=sz/.09*rr.uniform(.9,1.06),center=False);n-=1
        z+=sz*.72;L+=1
def sea(cam,d=150,k=.8,gain=2.2,sunx=0,hz=2.4):
    i=img(A+'sea94.png');w=2*.8163*k*d;h=w/1.6;m=emit('sea',(1,1,1),gain);t=m.node_tree;n=N(t,'TexImage');n.image=i;t.links.new(n.outputs[0],[x for x in t.nodes if x.type=='EMISSION'][0].inputs[0])
    o=plane(w,h,m,T(cam[0]+(.5-.758)*w+sunx,cam[1]+d,hz+(.618-.5)*h));o.visible_shadow=False;return o
def sun(e,el,az,col=(1.,.70,.40)):
    l=bpy.data.lights.new('sun','SUN');l.energy=e;l.color=col;l.angle=rad(1.2);v=V((sin(rad(az))*cos(rad(el)),-cos(rad(az))*cos(rad(el)),-sin(rad(el))));add('sun',l,mw=v.to_track_quat('-Z','Y').to_matrix().to_4x4())
def world(col,s):w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(*col,1);b.inputs[1].default_value=s
def floor(x0,x1,y0,y1,z=0):
    o=poly([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],FLOOR,name='floor');u=o.data.uv_layers.new()
    for l,q in zip(u.data,((x0,y0),(x1,y0),(x1,y1),(x0,y1))):l.uv=(q[0]+60.9,q[1]+60)
PLACES={}
TURN=VIEW=='turn'
if VIEW in('wide','turn'):
    D,HT=26.,24. if TURN else 19.;sa,sc=1.2,1.942;CUT=float(arg.get('cut',0));W1,W2=float(arg.get('w1',5.7-CUT)),float(arg.get('w2',5.9-CUT));hz=2.4;cw=float(arg.get('cw',8.9));PIER0=float(arg.get('pier0',.52));PIER=.52-.25*CUT # the door's wall (cw) and the corner pier beside it (PIER0) keep the thick cut=0 size; the bays and the other piers (PIER) take cut # cut: metres taken out of the wall between two arches; the slim piers narrow with it. 0 = as it was until site-v3d
    C0=T(0,D,0);AR=lambda s:(1.5*s,5.2*s,s)
    def side(q):
        a=rad(28);j=V((cw/2,D,0));d1=V((cos(a),-sin(a),0));c1=j+d1*W1/2;j2=j+d1*W1;d2=V((cos(2*a),-sin(2*a),0));c2=j2+d2*W2/2
        bays=[(T(q*c1.x,c1.y,0,rz=-q*a),W1,0),(T(q*c2.x,c2.y,0,rz=-q*2*a),W2,0 if TURN else q)];js=[(T(q*j.x,j.y,0,rz=-q*a/2)),T(q*j2.x,j2.y,0,rz=-q*a*1.5)]
        if TURN: # two more bays on each side, then plain wall round to the viewer's back
            p=j2+d2*W2;b0=2*a
            for k,b1 in enumerate((rad(62),rad(75))):
                d=V((cos(b1),-sin(b1),0));c=p+d*W2/2;js.append(T(q*p.x,p.y,0,rz=-q*(b0+b1)/2));bays.append((T(q*c.x,c.y,0,rz=-q*b1),W2,q if k else 0));p=p+d*W2;b0=b1
        return bays,js
    for q,names in((-1,('sunday','expect','watch','message')),(1,('about','community','give','outreach'))):
        ps,js=side(q)
        for(mw,w,ex),nm in zip(ps,names):
            HW,DH,s=AR(sa);h=hole(HW,DH,s);X_=16 if TURN else 6;xl,xr=-w/2-(X_ if ex<0 else 0),w/2+(X_ if ex>0 else 0)
            prism([(xl,0)]+h+[(xr,0),(xr,HT),(xl,HT)],0,1.38,WALL,mw,0);arch(HW,DH,s,mw);niche(HW,DH,s,mw,.70)
            PLACES[nm]=(mw,HW,DH,s,w)
        for ji,mw in enumerate(js): # js[0] = the corner beside the door: thick; the rest slim
            z=0;k=0;PW=PIER0 if ji==0 else PIER
            while z<HT:hh=.56*(1.5 if k%2 else 1);block(-PW,PW,z,z+hh,-.42,.5,mw,.006,.03);z+=hh;k+=1
    HW,DH,s=AR(sc);zw=DH+.80*s+2.55;rw=1.45;n=28
    lo=[(-cw/2,0)]+hole(HW,DH,s)+[(cw/2,0),(cw/2,zw)]+[(cos(-pi*k/n)*rw,zw+sin(-pi*k/n)*rw) for k in range(n+1)]+[(-cw/2,zw)]
    up=[(-cw/2,zw)]+[(cos(pi-pi*k/n)*rw,zw+sin(pi*k/n)*rw) for k in range(n+1)]+[(cw/2,zw),(cw/2,HT),(-cw/2,HT)]
    prism(lo,0,1.38,WALL,C0,0);prism(up,0,1.38,WALL,C0,0);arch(HW,DH,s,C0,1.7);PLACES['leave']=(C0,HW,DH,s,cw)
    ring(0,zw,rw-.10,rw+.38,0,2*pi,18,-.12,.7,C0) # their round window: ring, six spokes, inner ring
    wd=MT.red
    for i in range(48):
        for r0,r1 in((rw-.24,rw-.08),(.58,.74)):a,b=2*pi*i/48,2*pi*(i+1)/48;prism([(cos(a)*r0,zw+sin(a)*r0),(cos(b)*r0,zw+sin(b)*r0),(cos(b)*r1,zw+sin(b)*r1),(cos(a)*r1,zw+sin(a)*r1)],.30,.46,wd,C0,0)
    for i in range(6):a=pi/6+i*pi/3;board((rw-.8,.14,.15),wd,C0@T(cos(a)*(rw+.5)/2,.38,zw+sin(a)*(rw+.5)/2)@M.Rotation(-a,4,'Y'),.01)
    gl=emit('pane',(1.,.72,.36),3.2);prism([(cos(2*pi*k/48)*rw,zw+sin(2*pi*k/48)*rw) for k in range(48)],.60,.62,gl,C0,0)
    floor(-26,26,-34 if TURN else -6,D+4)
    for k,(e,z) in enumerate(((3.4,.17),(2.5,.34))): # two broad steps up to the way out
        for i in range(-3,3):block(i*(1.62-.16*k)-.0,(i+1)*(1.62-.16*k),(.17*k),z,-e,.3,C0,.004,.02)
    # one quiet thing in the light of each arch, set where the eye meets it through the opening
    def seen(nm,y,z=0,k=.55):mw=PLACES[nm][0];e=mw.inverted()@V((0,0,hz));return mw@T(e.x*y/e.y*k,y,z)
    cx=MT.red;CR=seen('sunday',2.2) # their plain wooden cross
    block(-.62,.62,0,.38,-.42,.42,CR);board((.27,.17,3.9),cx,CR@T(0,0,.38+1.95),.012);board((2.1,.17,.27),cx,CR@T(0,-.012,.38+2.75),.012)
    P_=A+'photos/' # the church's own framed photos
    for n,x,z,w,h in(('frame-1',-.50,2.9,1.45,1.10),('frame-2',.92,2.9,1.02,1.36)):
        q=seen('about',4.35);stamp(q@T(x,-.30-.10*x*x*0,z)@M.Scale(1.0,4),frame,w,h,P_+n+'.jpg','red',.06)
    q=seen('community',2.6);k=1.55;ph('round_wooden_table_01',q,scale=k);tz=float(arg.get('tz',1.0))*k # a table with open books
    for x,y,rz,sc in((-.44,-.14,.16,3.5),(.60,.06,-.22,3.0)):stamp(q@T(x,y,tz+.20*sc/2)@M.Rotation(rz,4,'Z')@M.Rotation(rad(52),4,'X')@M.Scale(sc,4),bible)
    q=seen('outreach',2.5) # something planted: "our desire is to plant Lighthouse Churches throughout the area"
    pl=arg.get('plant','potted_plant_01');ph(pl,q@T(-.1,0,0,rz=.5),scale=float(arg.get('ps',2.9)))
    if TURN: # four more quiet things: a stand and a microphone, folding chairs, the giving box, paper and a pen
        q=seen('watch',2.4);stamp(q@T(-.55,.1,0,rz=.25)@M.Scale(2.5,4),music_stand,1.12,True);stamp(q@T(.62,-.05,0,rz=pi+1.15)@M.Scale(2.3,4),mic_stand)
        q=seen('expect',2.2,k=.60);MT.hdpe,MT.steel=MT.black,MT.blackm # their own folding chairs are black; white ones were lost in the light
        for x,y,rz in((-.98,.15,.42),(.05,.42,0.),(1.05,.1,-.45)):stamp(q@T(x,y,0,rz=rz)@M.Scale(2.0,4),chair)
        stamp(seen('give',2.3)@M.Scale(2.5,4),bin_)
        q=seen('message',2.5);k=1.45;ph('round_wooden_table_01',q,scale=k);tz=1.0*k;pp=flat('sheet',(.90,.86,.76),.8)
        sl=q@T(0,-.02,tz+.30)@M.Rotation(rad(40),4,'X');board((1.36,.98,.05),MT.dark,sl,.012);board((1.36,.05,.10),MT.dark,sl@T(0,-.47,.04),.008) # a writing slope, so the paper can be seen
        for i,(x,y,rz) in enumerate(((-.17,.02,.09),(-.13,.03,-.05),(-.15,.01,.015))):board((.62,.84,.005),pp,sl@T(x,y,.031+.006*i,rz=rz),.001)
        tube([(.36,-.26,.05),(.46,.24,.05)],.020,MT.red,sl);tube([(.36,-.26,.05),(.345,-.335,.045)],.010,MT.brass,sl)
        for x in(-.6,.6):board((.05,.05,.56),MT.dark,q@T(x,.34,tz+.28),.006)
    sea((0,0),sunx=3.);sun(5.5*float(arg.get("sun",1)),11.5,-4,(1.,.78,.46));world((.20,.42,.62),.32)
    area((0,6,17),(0,16,0),14,620,(.50,.68,.88));area((0,4,17),(0,20,3),12,420,(1.,.80,.52)) # the last of the night, from the open sky
    RX,RY,tanx,hor,eye=1440,900,.735,.632,(0,0,hz);EV=.55
else:
    world((.24,.42,.55),.35);HW,DH,s=1.5,5.2,1.;mw=T(0,16 if VIEW=='door' else 8,0);arch(HW,DH,s,mw);hx=hole(HW,DH,s);prism([(-11,0)]+hx+[(11,0),(11,14),(-11,14)],0,1.38,WALL,mw,0)
    for x in range(-3,3):block(x*1.5,(x+1)*1.5,-.32,0,-.5,1.4,mw,.004,.02)
    y_=mw.translation.y;area((-3.4,y_-5,8.5),(0,y_,3.2),3.0,420,(1.,.80,.56));area((4,y_-6,7),(0,y_,3),4,150,(.5,.72,.95));area((0,y_-2.4,.1),(0,y_+.2,4.4),3.4,130,AMB)
    if VIEW=='door':
        niche(HW,DH,s,mw,1.5);floor(-13,13,-3,21);RX,RY=int(arg.get('rx',390)),700;EV=.30
    else:
        floor(-13,13,-4,9.6);sea((0,0),k=.62,gain=2.4,hz=1.75,sunx=2.5);sun(6,13,-5);area((0,9.4,3.6),(0,5,1.5),2.4,70,AMB,sy=4);FL=int(arg.get('floor',0));RX,RY=int(arg.get('rx',390)),600+FL;EV=.45 # floor: so many more px of floor under the same picture
cam=bpy.data.cameras.new('cam');cam.sensor_width=cam.sensor_height=36
if TURN and arg.get('part')=='floor': # straight down on the floor, x from -w/2 to w/2, y from y0 down to y1
    y0_,y1_,w_=float(arg.get('y0',2.6)),float(arg.get('y1',-13.4)),float(arg.get('w',4.8));RX,RY=1000,round(1000*(y0_-y1_)/w_);cam.type='ORTHO';cam.sensor_fit='HORIZONTAL';cam.ortho_scale=max(w_,y0_-y1_) if 0 else w_;co=add('cam',cam,mw=T(0,(y0_+y1_)/2,2.2))
elif TURN:
    U,V0,V1=float(arg.get('u',75)),float(arg.get('v0',-1.)),float(arg.get('v1',.72));RX,RY=1000,round(1000*(V1-V0)/(2*rad(U)));cam.type='PANO';h_=cam if hasattr(cam,'panorama_type') else cam.cycles
    h_.panorama_type='CENTRAL_CYLINDRICAL';h_.central_cylindrical_range_u_min=-rad(U);h_.central_cylindrical_range_u_max=rad(U);h_.central_cylindrical_range_v_min=V0;h_.central_cylindrical_range_v_max=V1;h_.central_cylindrical_radius=1.;co=add('cam',cam,mw=T(*eye,rx=pi/2))
elif VIEW=='wide':cam.sensor_fit='HORIZONTAL';cam.lens=18/tanx;cam.shift_y=-(.5-hor)*RY/RX;co=add('cam',cam,mw=T(*eye,rx=pi/2))
elif VIEW=='door':cam.sensor_fit='HORIZONTAL';cam.lens=18*16.16/(3.55/2)*390/RX;cam.shift_y=.2521*390/RX;co=add('cam',cam,mw=T(0,0,2.0,rx=pi/2))
else:tx=.262;cam.sensor_fit='HORIZONTAL';cam.lens=18/tx*390/RX;cam.shift_y=(420-RY/2)/RX;co=add('cam',cam,mw=T(0,0,1.75,rx=pi/2))
S.camera=co;sc_=float(arg.get('scale',.5));spp=int(arg.get('spp',64));S.render.engine='CYCLES';p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='METAL';p.kernel_optimization_level='OFF';p.get_devices()
for d in p.devices:d.use=d.type!='CPU'
c=S.cycles;c.device='GPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.02 if spp>200 else .05;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL';c.max_bounces=8;c.diffuse_bounces=5;c.glossy_bounces=3;c.sample_clamp_indirect=4;c.caustics_reflective=c.caustics_refractive=False;c.use_light_tree=True;c.blur_glossy=.5
S.render.resolution_x=int(RX*sc_);S.render.resolution_y=int(RY*sc_);S.render.resolution_percentage=100
if arg.get('strip'):
    i_,n_=map(int,arg['strip'].split('/'));w_=int(RX*sc_);S.render.use_border=S.render.use_crop_to_border=True;S.render.border_min_y=0;S.render.border_max_y=1;S.render.border_min_x=max(0,(w_*i_//n_-64)/w_);S.render.border_max_x=min(1,(w_*(i_+1)//n_+64)/w_)
S.view_settings.view_transform='AgX'
try:S.view_settings.look='AgX - Medium High Contrast'
except Exception as e:print('LOOK',e)
S.view_settings.exposure=float(arg.get('ev',EV));S.render.image_settings.color_depth='16';S.render.filepath=arg['out'];bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view as wc
def pr(mw,x,z,y=0):q=wc(S,co,mw@V((x,y,z)));return[round(q.x,5),round(1-q.y,5)]
json.dump({k:{'name':[pr(mw,-w/2,DH+2.35*s),pr(mw,w/2,DH+2.35*s),pr(mw,w/2,DH+.98*s),pr(mw,-w/2,DH+.98*s)],'open':[pr(mw,-HW,DH),pr(mw,HW,DH),pr(mw,HW,0),pr(mw,-HW,0)]} for k,(mw,HW,DH,s,w) in PLACES.items()},open(arg['out']+'.json','w'),indent=0)
if TURN: # degrees to the right of the middle, and the tangent of the height over the eye
    def pa(mw,x,z,y=0):p=mw@V((x,y,z));return[round(math.degrees(math.atan2(p.x-eye[0],p.y-eye[1])),2),round((p.z-eye[2])/math.hypot(p.x-eye[0],p.y-eye[1]),4)]
    json.dump(dict(eye=hz,u=[-float(arg.get('u',75)),float(arg.get('u',75))],v=[float(arg.get('v0',-1.)),float(arg.get('v1',.72))],places={k:dict(name=[pa(mw,-w/2,DH+2.35*s),pa(mw,w/2,DH+2.35*s),pa(mw,w/2,DH+.98*s),pa(mw,-w/2,DH+.98*s)],open=[pa(mw,-HW,DH),pa(mw,HW,DH),pa(mw,HW,0),pa(mw,-HW,0)],spring=pa(mw,0,DH-HW)[1]) for k,(mw,HW,DH,s,w) in PLACES.items()}),open(arg['out']+'.json','w'),indent=0)
t0=time.time();bpy.ops.render.render(write_still=True);print('RENDER %.0f s'%(time.time()-t0))
