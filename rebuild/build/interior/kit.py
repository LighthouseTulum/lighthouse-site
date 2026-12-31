# shared pieces for the scene: materials, small builders, furniture
import bpy,bmesh,math,os,random
from math import pi,sin,cos,radians as rad
from mathutils import Vector as V,Matrix as M
# the pictures and models the scene reads: LH_ASSETS, or the assets folder beside this file
A=os.path.join(os.environ.get('LH_ASSETS') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'assets'),'')
R=random.Random(7);GREY=False
def coll():return bpy.context.scene.collection
def add(name,data,mat=None,mw=None):
    o=bpy.data.objects.new(name,data);coll().objects.link(o)
    if mat and hasattr(data,'materials') and not len(data.materials):data.materials.append(mat)
    if mw is not None:o.matrix_world=mw
    return o
def T(x=0,y=0,z=0,rz=0,rx=0,ry=0):return M.Translation((x,y,z))@M.Rotation(rz,4,'Z')@M.Rotation(ry,4,'Y')@M.Rotation(rx,4,'X')
# ---------- materials
def nt(name):
    m=bpy.data.materials.get(name)
    if m:return m,None
    m=bpy.data.materials.new(name);m.use_nodes=True;return m,m.node_tree
def N(t,ty,**k):
    n=t.nodes.new('ShaderNode'+ty)
    for a,b in k.items():
        if a.startswith('i_'):n.inputs[a[2:].replace('_',' ')].default_value=b
        else:setattr(n,a,b)
    return n
def img(p,raw=False):
    i=bpy.data.images.load(p,check_existing=True)
    if raw:i.colorspace_settings.name='Non-Color'
    return i
def flat(name,col,rough=.5,metal=0,coat=0,bump=0,bscale=60,emit=0,spec=.5,sheen=0,var=0):
    m,t=nt(name)
    if not t:return m
    b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Specular IOR Level'].default_value=spec;b.inputs['Sheen Weight'].default_value=sheen
    if emit:b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=emit
    c=N(t,'TexCoord')
    if bump:
        n=N(t,'TexNoise');n.inputs['Scale'].default_value=bscale;n.inputs['Detail'].default_value=6;t.links.new(c.outputs['Object'],n.inputs['Vector'])
        u=N(t,'Bump');u.inputs['Strength'].default_value=1;u.inputs['Distance'].default_value=bump;t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal'])
    if var:
        n=N(t,'TexNoise');n.inputs['Scale'].default_value=9;n.inputs['Detail'].default_value=8;n.inputs['Roughness'].default_value=.7;t.links.new(c.outputs['Object'],n.inputs['Vector'])
        r=N(t,'MapRange');r.inputs['From Min'].default_value=.3;r.inputs['From Max'].default_value=.7;r.inputs['To Min'].default_value=max(.03,rough-var);r.inputs['To Max'].default_value=min(1,rough+var);t.links.new(n.outputs[0],r.inputs['Value']);t.links.new(r.outputs[0],b.inputs['Roughness'])
    return m
def pbr(name,tex,scale=1,val=1,sat=1,hue=.5,tint=None,rmin=0,rmax=1,bump=.002,space='UV',cloud=0,coat=0,wob=0,world=True,gam=1):
    """photographed material. space='UV' or 'BOX' (metres, world or object)"""
    m,t=nt(name)
    if not t:return m
    L=t.links.new;b=t.nodes['Principled BSDF'];c=N(t,'TexCoord');mp=N(t,'Mapping');mp.inputs['Scale'].default_value=(1/scale,)*3
    geo=N(t,'NewGeometry')
    L((geo.outputs['Position'] if world else c.outputs['Object']) if space=='BOX' else c.outputs['UV'],mp.inputs[0])
    def im(k):
        n=N(t,'TexImage');p=[A+'tex/'+tex+'_'+k+e for e in('.jpg','.png')];p=[q for q in p if os.path.exists(q)]
        if not p:return None
        n.image=img(p[0],k!='Diffuse')
        if space=='BOX':n.projection='BOX';n.projection_blend=.25
        L(mp.outputs[0],n.inputs[0]);return n
    d=im('Diffuse');h=N(t,'HueSaturation');h.inputs['Hue'].default_value=hue;h.inputs['Saturation'].default_value=sat;h.inputs['Value'].default_value=val;L(d.outputs[0],h.inputs['Color']);col=h.outputs[0]
    if gam!=1:
        g=N(t,'Gamma');g.inputs[1].default_value=gam;L(col,g.inputs[0]);col=g.outputs[0]
    if tint:
        x=N(t,'Mix',data_type='RGBA',blend_type='MULTIPLY');x.inputs[0].default_value=1;L(col,x.inputs[6]);x.inputs[7].default_value=(*tint,1);col=x.outputs[2]
    if cloud:
        n=N(t,'TexNoise');n.inputs['Scale'].default_value=.55;n.inputs['Detail'].default_value=7;n.inputs['Roughness'].default_value=.62;L(geo.outputs['Position'],n.inputs['Vector'])
        r=N(t,'MapRange');r.inputs['From Min'].default_value=.32;r.inputs['From Max'].default_value=.68;r.inputs['To Min'].default_value=1-cloud;r.inputs['To Max'].default_value=1;L(n.outputs[0],r.inputs['Value'])
        x=N(t,'Mix',data_type='RGBA',blend_type='MULTIPLY');x.inputs[0].default_value=1;L(col,x.inputs[6]);L(r.outputs[0],x.inputs[7]);col=x.outputs[2]
    L(col,b.inputs['Base Color'])
    q=im('Rough')
    if q:
        r=N(t,'MapRange');r.inputs['To Min'].default_value=rmin;r.inputs['To Max'].default_value=rmax;L(q.outputs[0],r.inputs['Value']);L(r.outputs[0],b.inputs['Roughness'])
    s=im('Displacement');last=None
    if wob:
        n=N(t,'TexNoise');n.inputs['Scale'].default_value=1.7;n.inputs['Detail'].default_value=3;L(geo.outputs['Position'],n.inputs['Vector'])
        u=N(t,'Bump');u.inputs['Distance'].default_value=wob;L(n.outputs[0],u.inputs['Height']);last=u
    if s and bump:
        u=N(t,'Bump');u.inputs['Distance'].default_value=bump;L(s.outputs[0],u.inputs['Height'])
        if last:L(last.outputs[0],u.inputs['Normal'])
        last=u
    if last:L(last.outputs[0],b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12
    return m
def emit(name,col,s):
    m,t=nt(name)
    if not t:return m
    t.nodes.clear();e=N(t,'Emission');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=s;o=N(t,'OutputMaterial');t.links.new(e.outputs[0],o.inputs[0]);return m
def picture(name,path,s=0,rough=.35,gain=1,sat=1):
    m,t=nt(name)
    if not t:return m
    b=t.nodes['Principled BSDF'];n=N(t,'TexImage');n.image=img(path);h=N(t,'HueSaturation');h.inputs['Value'].default_value=gain;h.inputs['Saturation'].default_value=sat;t.links.new(n.outputs[0],h.inputs['Color']);t.links.new(h.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough
    if s:t.links.new(h.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=s
    return m
def glass(name='glass',tint=(1,1,1),boost=0):
    m,t=nt(name)
    if not t:return m
    t.nodes.clear();a=N(t,'BsdfTransparent');a.inputs[0].default_value=(*tint,1);g=N(t,'BsdfGlossy');g.inputs['Roughness'].default_value=.02;f=N(t,'Fresnel');f.inputs[0].default_value=1.5;x=N(t,'MixShader');ma=N(t,'Math',operation='ADD');ma.inputs[1].default_value=boost;t.links.new(f.outputs[0],ma.inputs[0]);ge=N(t,'NewGeometry');inv=N(t,'Math',operation='SUBTRACT');inv.inputs[0].default_value=1;t.links.new(ge.outputs['Backfacing'],inv.inputs[1]);mu=N(t,'Math',operation='MULTIPLY');t.links.new(ma.outputs[0],mu.inputs[0]);t.links.new(inv.outputs[0],mu.inputs[1]);t.links.new(mu.outputs[0],x.inputs[0]);t.links.new(a.outputs[0],x.inputs[1]);t.links.new(g.outputs[0],x.inputs[2]);o=N(t,'OutputMaterial');t.links.new(x.outputs[0],o.inputs[0]);return m
class Mat:
    def __getattr__(s,k):
        # Not shipped: the surfaces garage_floor, wood_table_worn, denim_fabric and rough_linen (floor, oak, denim, linen, linen2, linen3, black_cloth below). Only helper functions that church.py never calls use them; the church scene does not.
        f={
        'wall':lambda:pbr('wall','painted_plaster_wall',2.6,val=1.75,sat=.2,gam=.55,tint=(.86,.845,.81),rmin=.6,rmax=1,bump=.004,space='BOX',cloud=.05,wob=.03),
        'ceil':lambda:pbr('ceil','painted_plaster_wall',3.1,val=1.75,sat=.15,gam=.55,tint=(.85,.84,.81),rmin=.7,rmax=1,bump=.004,space='BOX',cloud=.06,wob=.02),
        'conc':lambda:pbr('conc','plastered_wall',1.4,val=1.12,sat=.4,rmin=.7,rmax=1,bump=.006,space='BOX',cloud=.2),
        'floor':lambda:pbr('floor','garage_floor',3.4,val=1.95,sat=.25,gam=.8,tint=(.80,.80,.785),rmin=.05,rmax=.50,bump=.0012,space='BOX',cloud=.22,wob=.003,coat=.25),
        'flag':lambda:pbr('flag','plastered_wall',1.1,val=.80,sat=1.1,tint=(1,.80,.56),rmin=.55,rmax=1,bump=.012,space='BOX',cloud=.45,wob=.012),
        'red':lambda:pbr('red','rosewood_veneer1',1.5,val=.62,sat=1.0,rmin=.22,rmax=.6,bump=.0008),
        'dark':lambda:pbr('dark','wood_table_001',1.1,val=.8,sat=.9,rmin=.3,rmax=.75,bump=.001),
        'oak':lambda:pbr('oak','wood_table_worn',1.0,val=1.35,sat=.85,rmin=.3,rmax=.8,bump=.001),
        'ply':lambda:pbr('ply','rosewood_veneer1',1.0,val=1.25,sat=.62,rmin=.3,rmax=.6,bump=.0004),
        'denim':lambda:pbr('denim','denim_fabric',.5,val=.7,sat=.8,rmin=.7,rmax=1,bump=.003,space='BOX',world=False),
        'linen':lambda:pbr('linen','rough_linen',.35,val=1.1,sat=.12,rmin=.7,rmax=1,bump=.002,space='BOX',world=False),
        'linen2':lambda:pbr('linen2','rough_linen',.35,val=.75,sat=.7,hue=.93,rmin=.7,rmax=1,bump=.002,space='BOX',world=False),
        'linen3':lambda:pbr('linen3','rough_linen',.35,val=.8,sat=1.1,hue=.02,rmin=.7,rmax=1,bump=.002,space='BOX',world=False),
        'black_cloth':lambda:pbr('black_cloth','rough_linen',.35,val=.06,sat=.2,rmin=.8,rmax=1,bump=.002,space='BOX',world=False),
        'leather':lambda:pbr('leather','fabric_leather_01',.4,val=.35,sat=.7,rmin=.4,rmax=.8,bump=.001,space='BOX',world=False),
        'hdpe':lambda:flat('hdpe',(.74,.73,.69),.42,bump=.00025,bscale=420,var=.08),
        'steel':lambda:flat('steel',(.055,.057,.062),.38,metal=.3,var=.1,coat=.2),
        'black':lambda:flat('black',(.012,.012,.013),.42,var=.1),
        'blackm':lambda:flat('blackm',(.02,.02,.021),.32,metal=.2,var=.08),
        'chrome':lambda:flat('chrome',(.75,.75,.76),.16,metal=1,var=.08),
        'inox':lambda:flat('inox',(.62,.61,.6),.26,metal=1,var=.1),
        'brass':lambda:flat('brass',(.72,.5,.2),.24,metal=1,var=.1,bump=.0003,bscale=200),
        'bronze':lambda:flat('bronze',(.12,.085,.05),.38,metal=.8,var=.1),
        'white':lambda:flat('white',(.76,.76,.74),.4,var=.08),
        'paper':lambda:flat('paper',(.78,.75,.68),.8),
        'cer':lambda:flat('cer',(.72,.69,.62),.22,coat=.4,var=.05),
        'cer2':lambda:flat('cer2',(.06,.16,.19),.25,coat=.4,var=.05),
        'coffee':lambda:flat('coffee',(.02,.009,.004),.08),
        'wax':lambda:flat('wax',(.85,.52,.24),.5,emit=.55),
        'label':lambda:flat('label',(.02,.03,.05),.35),
        'ribbon':lambda:flat('ribbon',(.02,.06,.32),.5),
        'gred':lambda:flat('gred',(.32,.008,.01),.18,coat=1),
        'skin':lambda:flat('skin',(.75,.73,.68),.5),
        'glass':lambda:glass('glass'),'pane':lambda:glass('pane',(.75,.8,.82),.04)}[k]
        return GREYM() if GREY and k not in('glass','pane') else f()
MT=Mat()
def GREYM():return flat('greybox',(.6,.6,.6),.8)
# ---------- builders
def smooth(o,ang=35):
    for p in o.data.polygons:p.use_smooth=True
    bpy.context.view_layer.objects.active=o
    try:
        with bpy.context.temp_override(object=o,active_object=o,selected_objects=[o],selected_editable_objects=[o]):bpy.ops.object.shade_smooth_by_angle(angle=rad(ang))
    except Exception:pass
def bevel(o,w,seg=3):
    b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=rad(40);b.harden_normals=False
    for p in o.data.polygons:p.use_smooth=True
    w=o.modifiers.new('w','WEIGHTED_NORMAL');w.keep_sharp=True;return o
_mesh={}
def boxmesh(s,sc=1.4):
    x,y,z=[a/2 for a in s];me=bpy.data.meshes.new('box');bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:v.co=V((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))
    uv=bm.loops.layers.uv.new();L=max(range(3),key=lambda i:s[i]);ou,ov=R.random(),R.random()
    for f in bm.faces:
        n=max(range(3),key=lambda i:abs(f.normal[i]));ax=[i for i in range(3) if i!=n]
        g=L if L!=n else ax[1];u=[i for i in ax if i!=g][0]
        for l in f.loops:l[uv].uv=(l.vert.co[u]/sc+ou+n*.31,l.vert.co[g]/sc+ov)
    bm.to_mesh(me);bm.free();return me
def board(s,mat,mw=M(),bev=.004,seg=3,name='board'):
    o=add(name,boxmesh(s),mat,mw)
    if bev:bevel(o,min(bev,min(s)*.45),seg)
    return o
def tube(pts,r,mat,mw=M(),cyc=False,smoothc=False,name='tube',res=3,rs=None):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;c.use_fill_caps=True;c.resolution_u=8
    if smoothc:
        s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
        for p,q in zip(s.bezier_points,pts):p.co=q;p.handle_left_type=p.handle_right_type='AUTO'
    else:
        s=c.splines.new('POLY');s.points.add(len(pts)-1)
        for p,q in zip(s.points,pts):p.co=(*q,1)
    if rs:
        for p,q in zip(s.bezier_points if smoothc else s.points,rs):p.radius=q
    s.use_cyclic_u=cyc;s.use_smooth=True;return add(name,c,mat,mw)
def lathe(prof,mat,mw=M(),n=48,name='lathe',wave=None):
    bm=bmesh.new();rings=[]
    for r,z in prof:
        rings.append([bm.verts.new(((r*(1+(wave(2*pi*i/n,z) if wave else 0)))*cos(2*pi*i/n),(r*(1+(wave(2*pi*i/n,z) if wave else 0)))*sin(2*pi*i/n),z)) for i in range(n)])
    uv=bm.loops.layers.uv.new()
    for j in range(len(rings)-1):
        for i in range(n):
            f=bm.faces.new((rings[j][i],rings[j][(i+1)%n],rings[j+1][(i+1)%n],rings[j+1][i]))
            for l,q in zip(f.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))):l[uv].uv=(q[0]/n,q[1]/len(rings))
    me=bpy.data.meshes.new(name);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=add(name,me,mat,mw);smooth(o,40);return o
def plane(w,h,mat,mw=M(),name='plane',cover=None):
    """upright picture plane, x across, z up, facing -y"""
    me=bpy.data.meshes.new(name);me.from_pydata([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[],[(0,1,2,3)]);u=me.uv_layers.new()
    a=b=0
    if cover:
        i=img(cover);k=(i.size[0]/i.size[1])/(w/h)
        if k>1:a=.5-.5/k
        else:b=.5-.5*k
    for l,q in zip(u.data,((a,b),(1-a,b),(1-a,1-b),(a,1-b))):l.uv=q
    return add(name,me,mat,mw)
def poly(verts,faces,mat,mw=M(),name='poly'):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();return add(name,me,mat,mw)
def join(f,*a,**k):
    """run a builder once, keep its objects under one empty, and stamp linked copies"""
    key=f.__name__+repr(a)+repr(k);mw=None
    if key not in _mesh:
        c=bpy.data.collections.new(key);before=set(bpy.data.objects);f(*a,**k)
        for o in [o for o in coll().objects if o not in before]:
            for q in list(o.users_collection):q.objects.unlink(o)
            c.objects.link(o)
        _mesh[key]=c
    return _mesh[key]
def stamp(mw,f,*a,**k):
    e=bpy.data.objects.new(f.__name__,None);e.instance_type='COLLECTION';e.instance_collection=join(f,*a,**k);coll().objects.link(e);e.matrix_world=mw;return e
_ph={}
def ph(name,mw=M(),only=None,scale=1,center=False):
    """a Poly Haven model as a linked collection"""
    key=name+repr(only)
    if key not in _ph:
        c=bpy.data.collections.new('ph '+key)
        with bpy.data.libraries.load(A+name+'/'+name+'.blend',link=False) as(a,b):b.objects=[o for o in a.objects if only is None or any(q==o or (q.endswith('*') and o.startswith(q[:-1])) for q in only)]
        obs=[o for o in b.objects if o and o.type=='MESH']
        for o in obs:
            c.objects.link(o)
            if GREY:
                o.data.materials.clear();o.data.materials.append(GREYM())
        bpy.context.view_layer.update()
        if center:
            pts=[o.matrix_basis@V(q) for o in obs if not o.parent for q in o.bound_box];cx=(min(p.x for p in pts)+max(p.x for p in pts))/2;cy=(min(p.y for p in pts)+max(p.y for p in pts))/2;cz=min(p.z for p in pts);c.instance_offset=(cx,cy,cz)
        _ph[key]=c
    e=bpy.data.objects.new(name,None);e.instance_type='COLLECTION';e.instance_collection=_ph[key];coll().objects.link(e);e.matrix_world=mw@M.Scale(scale,4);return e
# ---------- furniture
def pan(w,d,mat,mw,dish,roll,thick,curve=0,recess=0,n=26,k=7,name='pan'):
    vs=[];fs=[]
    for j in range(n+1):
        for i in range(n+1):
            u=2*i/n-1;v=2*j/n-1;m=max(abs(u),abs(v),1e-6);s=m/((abs(u)**k+abs(v)**k)**(1/k)+1e-9);e=max(0,(m-.86)/.14)
            z=-dish*(1-min(1,m/.86)**2)-roll*e**2
            if recess:
                a=min(1,max(0,(.80-abs(u))/.06))*min(1,max(0,(.62-abs(v))/.12));z-=recess*a*a*(3-2*a)
            x=u*s*w/2;y=v*s*d/2;vs.append((x,y,z-curve*(1-(x/(w/2))**2)))
    for j in range(n):
        for i in range(n):a=j*(n+1)+i;fs.append((a,a+1,a+n+2,a+n+1))
    o=poly(vs,fs,mat,mw,name);s=o.modifiers.new('s','SOLIDIFY');s.thickness=thick;s.offset=-1;b=o.modifiers.new('u','SUBSURF');b.levels=b.render_levels=1
    for p in o.data.polygons:p.use_smooth=True
    return o
def chair():
    """white moulded folding chair, faces +y"""
    H=MT.hdpe;S=MT.steel;w=.215
    pan(.455,.40,H,T(0,.02,.452,rx=rad(3)),.012,.022,.012)
    pan(.47,.255,H,T(0,-.205,.725,rx=rad(90-12))@M.Rotation(pi,4,'Y')@M.Rotation(pi,4,'Z'),.0,.014,.018,curve=.035,recess=.006)
    for x in(-w,w):
        tube([(x,.27,.012),(x,.26,.03),(x*.995,-.09,.50),(x*.98,-.155,.60),(x*.96,-.20,.72),(x*.94,-.222,.80)],.0125,S,smoothc=True)
        tube([(x*.90,.17,.425),(x*.90,.12,.38),(x*.9,-.255,.035),(x*.9,-.268,.012)],.0115,S,smoothc=True)
        for q in((x,.27),(x*.9,-.268)):lathe([(0,0),(.016,0),(.0165,.012),(.015,.03),(0,.03)],MT.black,T(q[0],q[1],0),n=14)
        lathe([(0,-.018),(.008,-.018),(.008,.018),(0,.018)],MT.chrome,T(x*.95,.035,.29,ry=pi/2),n=10)
        board((.02,.34,.022),S,T(x*.93,.0,.428,rx=rad(3)),.004)
    tube([(-w,.205,.10),(w,.205,.10)],.009,S);tube([(-w*.9,-.19,.10),(w*.9,-.19,.10)],.009,S);tube([(-w*.9,.165,.42),(w*.9,.165,.42)],.009,S)
    plane(.085,.022,MT.label,T(0,-.262,.765,rx=rad(-12)))
def tripod(h,spread=.27,r=.009):
    B=MT.blackm;tube([(0,0,.12),(0,0,h)],r,B);tube([(0,0,.12),(0,0,h*.55)],r*1.45,B)
    for i in range(3):
        a=2*pi*i/3+.4;c,s=cos(a),sin(a);tube([(0,0,.30),(c*spread,s*spread,.012)],r*.8,B);tube([(0,0,.16),(c*spread*.5,s*spread*.5,.155)],r*.6,B);lathe([(0,0),(.013,0),(.013,.03),(0,.03)],MT.black,T(c*spread,s*spread,0),n=10)
    lathe([(0,0),(.02,0),(.02,.05),(0,.05)],MT.black,T(0,0,h*.55),n=14)
def holes():
    p=A+'holes.png'
    if not os.path.exists(p):
        import numpy as np
        W,Hh=720,460;y,x=np.mgrid[0:Hh,0:W];a=np.ones((Hh,W))
        for r in range(3):
            for c in range(10):
                cx=60+c*(W-120)/9;cy=95+r*135;a=np.minimum(a,np.clip(np.hypot(x-cx,y-cy)-19,0,1))
        i=bpy.data.images.new('holes',W,Hh);q=np.ones((Hh,W,4));q[...,0]=q[...,1]=q[...,2]=a;i.pixels=q.ravel().tolist();i.filepath_raw=p;i.file_format='PNG';i.save()
    return p
def music_stand(h=1.12,sheet=True):
    tripod(h);m,t=nt('desk')
    if t:
        b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.014,.014,.015,1);b.inputs['Roughness'].default_value=.38;n=N(t,'TexImage');n.image=img(holes(),True);t.links.new(n.outputs[0],b.inputs['Alpha'])
    k=T(0,-.03,h+.10,rx=rad(-24));plane(.50,.33,GREYM() if GREY else m,k,'desk');board((.50,.045,.006),MT.black,k@T(0,-.02,-.165),.002);board((.50,.006,.01),MT.black,k@T(0,-.042,-.155),.002)
    for x in(-.25,.25):board((.008,.012,.33),MT.black,k@T(x,0,0),.002)
    if sheet:
        for x,r in((-.105,.02),(.108,-.03)):plane(.205,.285,MT.paper,k@T(x,-.012,-.012,ry=r))
def mic_stand(h=1.35,boom=True,ry=0):
    tripod(h,.30)
    if boom:
        a=V((0,.32,h-.14));e=V((0,-.42,h+.13));tube([a,e],.007,MT.blackm);lathe([(0,0),(.02,0),(.02,.05),(0,.05)],MT.black,T(0,.0,h-.03),n=12);d=(e-a).normalized();p=e
    else:p=V((0,0,h+.02));d=V((0,-.8,.6))
    q=M.Translation(p)@d.to_track_quat('Z','Y').to_matrix().to_4x4()
    lathe([(0,-.05),(.011,-.05),(.012,.05),(.017,.115),(.017,.12)],MT.blackm,q,n=20);lathe([(.017,.12),(.026,.13),(.0275,.15),(.024,.168),(.012,.18),(0,.182)],MT.inox,q,n=20)
    tube([p-d*.05,(.03,p.y*.6,h-.25),(.02,.02,h*.55),(.05,.06,.3),(.12,.12,.006),(.4,.25,.006)],.0035,MT.black,smoothc=True)
def drum(r,h,mat):
    lathe([(0,0),(r*.98,0),(r,.004),(r,h-.004),(r*.98,h)],mat,n=56);lathe([(r*.98,h),(0,h+.001)],MT.skin,n=56)
    for z in(.012,h-.012):lathe([(r,z-.013),(r+.012,z-.012),(r+.012,z+.014),(r-.002,z+.016)],MT.chrome,n=56)
    for i in range(8):
        a=2*pi*i/8;board((.016,.016,h*.45),MT.chrome,T((r+.012)*cos(a),(r+.012)*sin(a),h/2,rz=a),.004);tube([((r+.014)*cos(a),(r+.014)*sin(a),.01),((r+.014)*cos(a),(r+.014)*sin(a),h-.01)],.003,MT.chrome)
def cymbal(r):lathe([(0,.022),(.02,.022),(.035,.012),(.05,.004),(r*.6,-.006),(r,-.018),(r,-.0195),(r*.6,-.0075),(.05,.002),(0,.018)],MT.brass,n=72)
def drums():
    D=flat('shell',(.03,.008,.008),.22,coat=.8)if not GREY else GREYM()
    stamp(T(0,.2,.29,rx=pi/2),drum,.27,.40,D and MT.gred if False else D);stamp(T(-.30,.40,.52,rx=rad(-6)),drum,.175,.14,MT.chrome);stamp(T(.40,.42,.24),drum,.20,.36,D);stamp(T(-.16,.02,.66,rx=rad(18)),drum,.135,.2,D);stamp(T(.17,.02,.66,rx=rad(18)),drum,.15,.22,D)
    for x,y,z,r,t in((-.58,.22,.86,.175,4),(-.42,-.12,1.12,.21,14),(.55,-.05,1.05,.255,12)):
        stamp(T(x,y,z,rx=rad(t)),cymbal,r);stamp(T(x,y,0),tripod,z+.02,.24,.008)
    stamp(T(-.58,.22,.885,rx=rad(184)),cymbal,.175);stamp(T(-.3,.40,0),tripod,.5,.2);stamp(T(0,.78,0),tripod,.46,.22);lathe([(0,0),(.16,0),(.175,.02),(.175,.06),(.15,.085),(0,.09)],MT.black,T(0,.78,.46))
def cajon():
    board((.30,.30,.44),MT.ply,T(0,0,.245),.012);plane(.295,.445,pbr('cajf','rosewood_veneer1',.6,val=.8,rmin=.2,rmax=.5) if not GREY else GREYM(),T(0,-.152,.245))
    lathe([(0,0),(.056,0)],MT.black,T(0,.1515,.29,rx=-pi/2),n=32)
    for x in(-.12,.12):
        for y in(-.12,.12):lathe([(0,0),(.015,0),(.015,.025),(0,.025)],MT.black,T(x,y,0),n=12)
def guitar():
    """acoustic, stands upright, faces -y, bottom at 0"""
    def w(t):return .5*(.40*max(0,1-((t-.19)/.2)**4)**.5) if t<.24 else 0
    pr=[(0,.0),(.10,.006),(.155,.03),(.19,.08),(.2,.14),(.192,.2),(.165,.255),(.138,.295),(.13,.325),(.136,.36),(.145,.40),(.142,.44),(.115,.475),(.06,.492),(0,.495)]
    # smooth the outline
    pts=[]
    for i in range(len(pr)-1):
        p0,p1,p2,p3=[V(pr[max(0,min(len(pr)-1,j))]) for j in(i-1,i,i+1,i+2)]
        for q in range(5):
            t=q/5;pts.append(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    out=[(p.x,p.y) for p in pts]+[(-p.x,p.y) for p in reversed(pts[1:])];n=len(out)
    vs=[(x,-.045,z) for x,z in out]+[(x,.05,z) for x,z in out];o=poly(vs,[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],MT.gred,name='gtr');bmx=o.data;bm=bmesh.new();bm.from_mesh(bmx);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(bmx);bm.free();bevel(o,.006,2)
    tube([(x*.985,-.0465,.247+(z-.247)*.985) for x,z in out],.0028,MT.white,cyc=True)
    lathe([(0,0),(.05,0)],MT.black,T(0,-.0465,.335,rx=pi/2),n=40);lathe([(.052,0),(.062,.001)],MT.white,T(0,-.0465,.335,rx=pi/2),n=40)
    board((.16,.012,.03),MT.black,T(0,-.05,.165),.004);board((.05,.02,.62),MT.dark,T(0,-.052,.66),.006);board((.046,.006,.60),MT.black,T(0,-.064,.67),.002);board((.075,.016,.17),MT.black,T(0,-.045,1.045,rx=rad(10)),.006)
    for i in range(6):tube([(-.018+i*.0072,-.068,.165),(-.016+i*.0064,-.070,.97)],.0007,MT.chrome,res=1)
    for s in(-1,1):
        for i in range(3):lathe([(0,0),(.008,0),(.008,.02),(0,.02)],MT.chrome,T(s*.04,-.045,1.0+i*.045,ry=s*pi/2),n=10)
def guitar_stand():
    S=MT.blackm;mw=T(0,0,.16,rx=rad(-14));o=bpy.data.objects.new('g',None);stamp(mw,guitar)
    tube([(0,.12,.02),(0,.19,.75)],.009,S)
    for x in(-.17,.17):tube([(0,.13,.22),(x,.02,.17),(x*1.1,-.16,.012)],.009,S,smoothc=True)
    tube([(0,.15,.4),(0,.38,.012)],.009,S)
def keys():
    B=MT.black;board((1.30,.32,.085),B,T(0,0,.86),.012);n=52;w=1.18/n
    for i in range(n):board((w*.93,.15,.012),MT.white,T(-.59+w*(i+.5),-.075,.905),.0015,1)
    for i in range(n):
        if i%7 in(0,1,3,4,5) and i<n-1:board((w*.5,.09,.014),MT.black,T(-.59+w*(i+1),-.045,.916),.002,1)
    for y in(-.12,.12):
        for s in(-1,1):tube([(-.38*s,y,.012),(.38*s,y,.815)],.014,MT.blackm)
    for x in(-.38,.38):
        tube([(x,-.22,.02),(x,.22,.02)],.014,MT.blackm);tube([(x,-.16,.815),(x,.16,.815)],.012,MT.blackm)
    stamp(T(0,.02,1.02),lathe_nop) if False else None
    plane(.3,.21,MT.paper,T(-.2,.13,1.03,rx=rad(-14)));board((.5,.004,.22),B,T(0,.145,1.02,rx=rad(-14)),.002)
def speaker(h=1.25):
    tripod(h,.45,.017);B=flat('spk',(.018,.018,.019),.6,bump=.0004,bscale=260)if not GREY else GREYM();board((.37,.34,.62),B,T(0,0,h+.31),.035,5);g=flat('grille',(.006,.006,.007),.5,bump=.002,bscale=300)if not GREY else GREYM();board((.32,.012,.54),g,T(0,-.172,h+.31),.006)
    lathe([(0,0),(.012,0),(.012,.004),(0,.004)],MT.chrome,T(0,-.179,h+.08,rx=pi/2),n=16)
def amp():
    board((.5,.27,.42),flat('tolex',(.02,.02,.021),.65,bump=.0008,bscale=300)if not GREY else GREYM(),T(0,0,.225),.015);board((.45,.01,.28),flat('cloth',(.05,.045,.035),.85,bump=.001,bscale=500)if not GREY else GREYM(),T(0,-.136,.18),.004);board((.45,.01,.055),MT.inox,T(0,-.136,.375),.003)
    for i in range(6):lathe([(0,0),(.011,0),(.009,.014),(0,.014)],MT.black,T(-.18+.06*i,-.141,.375,rx=pi/2),n=14)
def lamp():
    B=MT.bronze;lathe([(0,0),(.15,0),(.155,.012),(.13,.03),(.05,.045),(.022,.07),(.018,.12),(.03,.15),(.018,.18),(.014,.3),(.014,.7),(.024,.73),(.014,.76),(.013,1.18),(.026,1.21),(.03,1.25),(.014,1.30),(.012,1.40),(0,1.40)],B,n=32)
    m,t=nt('shade')
    if t:
        t.nodes.clear();a=N(t,'BsdfTranslucent');a.inputs[0].default_value=(.80,.42,.16,1);d=N(t,'BsdfDiffuse');d.inputs[0].default_value=(.75,.50,.27,1);x=N(t,'MixShader');x.inputs[0].default_value=.35;t.links.new(a.outputs[0],x.inputs[1]);t.links.new(d.outputs[0],x.inputs[2]);o=N(t,'OutputMaterial');t.links.new(x.outputs[0],o.inputs[0])
    lathe([(.20,1.30),(.185,1.34),(.15,1.42),(.105,1.51),(.085,1.545)],GREYM() if GREY else m,n=360,wave=lambda a,z:.018*sin(a*60))
    for r,z in((.2,1.30),(.085,1.545)):tube([(r*cos(a*pi/24),r*sin(a*pi/24),z) for a in range(48)],.004,B,cyc=True)
    lathe([(0,1.56),(.008,1.57),(.012,1.585),(0,1.60)],B,n=16)
def mug(mat='cer'):
    lathe([(0,.004),(.030,.0),(.037,.006),(.0405,.03),(.041,.092),(.0385,.094),(.0375,.09),(.036,.01),(0,.008)],getattr(MT,mat),n=36);lathe([(0,.075),(.037,.075)],MT.coffee,n=36);tube([(.039,0,.078),(.062,0,.076),(.07,0,.052),(.058,0,.028),(.039,0,.024)],.005,getattr(MT,mat),smoothc=True)
def papercup():lathe([(0,.004),(.027,0),(.029,.004),(.039,.095),(.041,.097),(.041,.1),(.038,.099),(.028,.008),(0,.008)],MT.paper,n=30)
def flame():
    m,t=nt('flame')
    if t:
        t.nodes.clear();e=N(t,'Emission');e.inputs[0].default_value=(1,.52,.16,1);e.inputs[1].default_value=26;o=N(t,'OutputMaterial');t.links.new(e.outputs[0],o.inputs[0])
    lathe([(0,0),(.0035,.004),(.005,.011),(.0036,.021),(.0014,.031),(0,.037)],m,n=14)
def candle(h=.07,jar=True):
    r=.034;lathe([(0,.004),(r-.003,.004),(r-.002,h-.004),(r-.006,h),(.008,h-.004),(0,h-.004)],MT.wax if not GREY else GREYM(),n=30);tube([(0,0,h-.005),(.001,0,h+.008)],.0009,MT.black,res=1);stamp(T(0,0,h+.004),flame)
    if jar:lathe([(0,0),(r+.004,0),(r+.006,.006),(r+.006,h+.045),(r+.004,h+.047)],MT.glass,n=36)
    l=bpy.data.lights.new('candle','POINT');l.energy=.9;l.color=(1,.5,.17);l.shadow_soft_size=.012;add('candle',l,mw=T(0,0,h+.03))
def urn():
    I=MT.inox;B=MT.black;lathe([(0,0),(.13,0),(.14,.01),(.14,.04),(.125,.05)],B);lathe([(.125,.05),(.13,.055),(.13,.12),(.127,.13),(.13,.14),(.13,.40),(.126,.42),(.12,.43)],I);lathe([(.134,.415),(.136,.43),(.12,.455),(.07,.475),(.03,.48),(.03,.5),(.02,.515),(0,.517)],B)
    for s in(-1,1):tube([(s*.13,0,.36),(s*.185,0,.355),(s*.185,0,.28),(s*.13,0,.27)],.011,B,smoothc=True)
    tube([(0,-.125,.09),(0,-.18,.09)],.011,B);tube([(0,-.17,.12),(0,-.17,.06)],.012,B);board((.02,.05,.008),B,T(0,-.165,.125),.003)
def pages():
    p=A+'pages.png'
    if not os.path.exists(p):
        import numpy as np
        rs=np.random.default_rng(3);W,Hh=900,640;a=np.full((Hh,W),.86)
        for pg in(0,1):
            for c in(0,1):
                x0=45+pg*450+c*188;
                for r in range(46):
                    y=40+r*12.2;x=x0
                    while x<x0+168:
                        w=rs.integers(6,26);
                        if x+w<x0+172 and not(r%11==10 and x>x0+80):a[int(y):int(y)+5,int(x):int(x+w)]=.30+.25*rs.random()
                        x+=w+5
        i=bpy.data.images.new('pages',W,Hh);q=np.ones((Hh,W,4));q[...,0]=a;q[...,1]=a*.965;q[...,2]=a*.89;i.pixels=q[::-1].ravel().tolist();i.filepath_raw=p;i.file_format='PNG';i.save()
    return p
def bible():
    """open Bible lying flat, 0.30 x 0.21"""
    n=30;vs=[];fs=[];uv=[]
    prof=lambda x:.006+.021*(1-abs(x)**2.2)*min(1,(abs(x)/.10)**.55)
    for j in(0,1):
        for i in range(n+1):
            x=2*i/n-1;vs.append((x*.145,(-.103,.103)[j],prof(x)));uv.append((i/n,j))
    for i in range(n):fs.append((i,i+1,i+n+2,i+n+1))
    o=poly(vs,fs,GREYM() if GREY else picture('pages',pages(),rough=.8),name='pages');l=o.data.uv_layers.new()
    for q in o.data.loops:l.data[q.index].uv=uv[q.vertex_index]
    for p in o.data.polygons:p.use_smooth=True
    for j in(0,1):
        y=(-.103,.103)[j];m=len(range(n+1));poly([(2*i/n*.145-.145,y,prof(2*i/n-1)) for i in range(n+1)]+[(2*i/n*.145-.145,y,.004) for i in range(n+1)],[(i,i+1,i+n+2,i+n+1) for i in range(n)],MT.paper)
    for s in(-1,1):poly([(s*.145,-.103,.0062),(s*.145,.103,.0062),(s*.145,.103,.004),(s*.145,-.103,.004)],[(0,1,2,3)],MT.paper)
    board((.305,.222,.004),MT.leather,T(0,0,.002),.0018);tube([(.0,.1,.02),(.004,.02,.024),(.006,-.1,.022),(.012,-.135,.004)],.0015,MT.ribbon,smoothc=True)
def bible_shut():
    board((.145,.21,.026),MT.paper,T(0,0,.017),.002);
    for z in(.002,.032):board((.152,.217,.004),MT.leather,T(-.001,0,z),.0018)
    board((.006,.217,.034),MT.leather,T(-.075,0,.017),.0025)
def bookmark():
    plane(.05,.15,MT.label,T(0,0,.0025,rx=-pi/2));o=bpy.data.objects
    for d in(-.008,.006):tube([(0,-.07,.003),(d,-.095,.006),(d*3,-.12,.002),(d*4,-.15,.002)],.0013,MT.ribbon,smoothc=True)
def folded(mat,w=.30,d=.24,n=4,seed=1):
    r=random.Random(seed)
    for i in range(n):
        q=add('fold',boxmesh((w,d,.028)),mat[i%len(mat)],T(r.uniform(-.01,.01),r.uniform(-.01,.01),.016+.030*i,rz=r.uniform(-.06,.06)));b=q.modifiers.new('b','BEVEL');b.width=.0125;b.segments=4;s=q.modifiers.new('s','SUBSURF');s.subdivision_type='SIMPLE';s.levels=s.render_levels=4
        t=bpy.data.textures.new('w%d%d'%(seed,i),'CLOUDS');t.noise_scale=.09;p=q.modifiers.new('d','DISPLACE');p.texture=t;p.strength=.012;p.mid_level=.5;p.texture_coords='GLOBAL'
        for f in q.data.polygons:f.use_smooth=True
def bin_():
    """giving box: a plain wooden post box with a slot"""
    W=MT.red;s=.30;h=.98
    for x,y,a,b in((0,-s/2,s,.018),(0,s/2,s,.018),(-s/2,0,.018,s-.018),(s/2,0,.018,s-.018)):board((a,b,h-.06),W,T(x,y,h/2+.02),.003)
    for x in(-1,1):board((.05,.022,h-.04),W,T(x*(s/2-.02),-s/2-.006,h/2+.02),.004)
    board((s+.06,s+.06,.05),W,T(0,0,.03),.008)
    q=T(0,0,h,rx=0)
    for y,d in((-.105,.14),(.105,.14)):board((s+.05,d,.026),W,q@T(0,y,0),.006)
    for x in(-.12,.12):board((s*.36,.08,.0255),W,q@T(x*1.02,0,0),.004)
    board((.2,.2,.005),MT.black,q@T(0,0,-.012),0)
    for x,y,a,b in((0,-.017,.155,.012),(0,.017,.155,.012),(-.072,0,.012,.03),(.072,0,.012,.03)):board((a,b,.004),MT.brass,q@T(x,y,.0145),.0015)
    lathe([(0,0),(.016,0),(.014,.005),(0,.006)],MT.brass,T(0,-s/2-.011,.80,rx=pi/2),n=20)
def frame(w,h,path,mat='red',mt=.05):
    F=getattr(MT,mat);b=.028
    for s in(-1,1):board((w+b,.026,b),F,T(0,-.013,s*h/2),.004);board((b,.026,h-b),F,T(s*w/2,-.013,0),.004)
    plane(w,h,MT.paper,T(0,-.006,0));plane(w-2*mt-b,h-2*mt-b,GREYM() if GREY else picture(os.path.basename(path),path,rough=.5,gain=1.25,sat=.95),T(0,-.008,0),cover=None if GREY else path);plane(w-b,h-b,MT.glass,T(0,-.014,0))
def window(w,h,cols,rows=(.62,),tall=False):
    """red-brown sliding window; centred, y=0 is the room face"""
    W=MT.red;f=.065
    for s in(-1,1):board((w,.13,f),W,T(0,.04,s*(h-f)/2),.005);board((f,.13,h-2*f),W,T(s*(w-f)/2,.04,0),.005)
    ys=[-h/2+f]+[-h/2+h*(1-r) for r in rows]+[h/2-f]
    for r in rows:board((w-2*f,.12,.055),W,T(0,.04,-h/2+h*(1-r)),.005)
    cw=(w-2*f)/cols
    for j in range(len(ys)-1):
        a,b=ys[j]+(.027 if j else 0),ys[j+1]-(.027 if j<len(ys)-2 else 0)
        for i in range(cols):
            x=-w/2+f+cw*(i+.5);y=.03 if i%2 else .065;g=.045
            for s in(-1,1):board((g,.03,b-a),W,T(x+s*(cw/2-g/2+.004),y,(a+b)/2),.004);board((cw-g,.03,g),W,T(x,y,(a+b)/2+s*((b-a)/2-g/2)),.004)
            plane(cw-g,b-a-g,MT.pane,T(x,y,(a+b)/2))
def ac():
    board((.86,.21,.29),MT.white,T(0,-.105,0),.035,5);board((.80,.02,.035),MT.black,T(0,-.195,-.115,rx=rad(30)),.004);board((.05,.004,.018),emit('acl',(.5,.9,1),2),T(.33,-.212,-.04),.001)
def projector():
    lathe([(0,0),(.022,0),(.022,.52),(0,.52)],flat('pole',(.30,.30,.29),.5) if not GREY else GREYM(),T(0,0,.10),n=20);lathe([(0,0),(.07,0),(.07,.012),(0,.012)],MT.white,T(0,0,.61),n=24);board((.10,.10,.02),MT.white,T(0,0,.10),.004)
    board((.34,.25,.105),MT.white,T(0,0,.03),.02,4);lathe([(0,0),(.036,0),(.036,.02),(.03,.022),(.028,.01),(0,.006)],MT.black,T(-.08,-.125,.035,rx=pi/2),n=28);lathe([(0,0),(.022,0)],emit('beam',(.8,.93,1),14),T(-.08,-.139,.035,rx=pi/2),n=20)
    for i in range(7):board((.006,.004,.05),MT.black,T(.04+i*.014,-.1262,.03),0)
def downlight(on=1.,col=(1,.62,.3)):
    lathe([(.085,0),(.083,-.006),(.066,-.007),(.063,.004)],MT.white,n=36);lathe([(0,.003),(.063,.003)],emit('dl%s'%on,col,on),n=36)
def cl(name,sc,st,seed=0):
    t=bpy.data.textures.get(name) or bpy.data.textures.new(name,'CLOUDS');t.noise_scale=sc;t.noise_depth=2;return t
def jacket(mat='denim'):
    """a jacket hung over the chair back (chair space)"""
    mt=getattr(MT,mat);n=70;fs=[];vs=[];top=V((-.237,.862));tl=rad(12);dn=V((sin(tl),-cos(tl)));L0,L1=.24,.50;m=90
    for j in range(m+1):
        s=-L0+(L0+L1)*j/m
        for i in range(n+1):
            x=2*i/n-1;k=max(0,s)/L1;kf=max(0,-s)/L0;w=.262+.022*k-.02*kf*0
            fold=(.013*sin(x*9+.7+k*1.5)+.009*sin(x*17+2.1-k*2)+.005*sin(x*31+s*9))
            sag=.016*(1-x*x)*0+.02*abs(x)**3
            if s<0:p=top+dn*(-s)*.93+V((.034+fold*kf*.35,0));z=p.y-sag*.5;y=p.x
            else:
                y=top.x-.046-.022*k+fold*(.25+k)*.9;z=top.y-s-sag-.010*sin(x*5+1)*k
            a=max(0,1-abs(s)/.035);z+=.018*(1-(1-a)**2) if a>0 else 0
            if abs(s)<.035:y=top.x+(.034 if s<0 else -.046)*(abs(s)/.035)**.6+ (0 if s<0 else fold*.25*(abs(s)/.035))
            vs.append((x*w+.006*sin(s*23),y,z))
    for j in range(m):
        for i in range(n):a=j*(n+1)+i;fs.append((a,a+1,a+n+2,a+n+1))
    o=poly(vs,fs,mt,name='jacket')
    def fin(o,st=.009,th=.006):
        for p in o.data.polygons:p.use_smooth=True
        d=o.modifiers.new('d','DISPLACE');d.texture=cl('wr',.07,1);d.strength=st;d.mid_level=.5;q=o.modifiers.new('s','SOLIDIFY');q.thickness=th;b=o.modifiers.new('u','SUBSURF');b.levels=b.render_levels=1
    fin(o)
    for sd in(-1,1): # sleeves
        c=[V((sd*.245,-.245,.845)),V((sd*.292,-.262,.76)),V((sd*.300,-.262,.62)),V((sd*(.288 if sd>0 else .31),-.235,.48)),V((sd*(.262 if sd>0 else .30),-.195,.345))];rg=[];N_=40
        for j in range(N_+1):
            t=j/N_*4;i=min(3,int(t));u=t-i;p0,p1,p2,p3=[c[max(0,min(4,q))] for q in(i-1,i,i+1,i+2)]
            p=.5*((2*p1)+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3);r1=.030-.004*j/N_;r2=.066-.018*j/N_
            rg.append([(p.x+r1*cos(q*pi/12)*(1+.12*sin(j*.9+q)),p.y+r2*sin(q*pi/12)*(1+.06*sin(j*1.3)),p.z) for q in range(24)])
        v=[q for r_ in rg for q in r_];f=[(j*24+i,j*24+(i+1)%24,(j+1)*24+(i+1)%24,(j+1)*24+i) for j in range(N_) for i in range(24)];fin(poly(v,f,mt,name='sleeve'),.02,.004)
    tube([(-.09,-.262,.872),(-.05,-.275,.885),(.05,-.275,.885),(.09,-.262,.872)],.013,mt,smoothc=True)
def tote():
    n=16;vs=[];fs=[];H_=.36;m=24
    for j in range(m+1):
        k=j/m;w=.19*(1+.05*sin(k*pi));d=.075*(1-k*.75)+.012
        for i in range(64):
            a=2*pi*i/64;c,s=cos(a),sin(a);q=1/((abs(c)**5+abs(s)**5)**.2);vs.append((w*c*q,d*s*q,k*H_*(1-.03*abs(c*q)*k)))
    for j in range(m):
        for i in range(64):fs.append((j*64+i,j*64+(i+1)%64,(j+1)*64+(i+1)%64,(j+1)*64+i))
    fs.append(tuple(reversed(range(64))));o=poly(vs,fs,MT.linen,name='tote')
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    d=o.modifiers.new('d','DISPLACE');d.texture=cl('wr2',.12,1);d.strength=.035;q=o.modifiers.new('s','SOLIDIFY');q.thickness=.003
    for s,y in((-1,-.02),(1,.02)):tube([(-.09,y*1.4,.33),(-.085,y*2.4,.42),(-.03,y*4.5,.50),(.03,y*4.5,.49),(.085,y*2.4,.42),(.09,y*1.4,.33)],.007,MT.linen,smoothc=True)
def bottle():
    lathe([(0,0),(.034,0),(.037,.004),(.037,.17),(.03,.19),(.022,.2),(0,.2)],flat('btl',(.03,.12,.13),.35,metal=.4,var=.1) if not GREY else GREYM(),n=36);lathe([(.024,.2),(.024,.235),(.02,.24),(0,.24)],MT.black,n=28)
