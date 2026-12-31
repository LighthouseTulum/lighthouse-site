# lens glow, a soft curve and film grain. Blender -b --python post.py -- in.png out.png
import bpy,sys,numpy as np
a,o=sys.argv[sys.argv.index('--')+1:][:2] # no darker corners, and half the glow: this picture is turned, not looked at whole
i=bpy.data.images.load(a);w,h=i.size;i.colorspace_settings.name='Non-Color';x=np.array(i.pixels[:],dtype=np.float32).reshape(h,w,4)[...,:3]
l=np.clip(x,0,1)**2.2
def blur(m,s):
    k=max(1,int(s*w));f=min(8,max(1,k//6));q=m[::f,::f].copy();r=max(1,k//f)
    for _ in range(3):
        for ax in(0,1):
            p=np.pad(q,[(r+1,r) if d==ax else (0,0) for d in range(3)],'edge');c=np.cumsum(p,ax,dtype=np.float64);n=q.shape[ax]
            q=((np.take(c,range(2*r+1,2*r+1+n),ax)-np.take(c,range(0,n),ax))/(2*r+1)).astype(np.float32)
    yy=np.clip(np.arange(h)/f,0,q.shape[0]-1.001);xx=np.clip(np.arange(w)/f,0,q.shape[1]-1.001);y0=yy.astype(int);x0=xx.astype(int);fy=(yy-y0)[:,None,None];fx=(xx-x0)[None,:,None]
    return (q[y0][:,x0]*(1-fy)*(1-fx)+q[y0+1][:,x0]*fy*(1-fx)+q[y0][:,x0+1]*(1-fy)*fx+q[y0+1][:,x0+1]*fy*fx)
long=.5
hi=np.clip(l-.62,0,1)*1.6
l=l+blur(hi,.006*long)*.30+blur(hi,.022*long)*.26+blur(l,.05*long)*.035
yy,xx=np.mgrid[0:h,0:w];r2=((xx/w-.5)**2+(yy/h-.5)**2);
y=np.clip(l,0,1)**(1/2.2);y=y+(.10)*(y-.42)*y*(1-y)*4
g=np.random.default_rng(1).normal(0,1,(h,w,1)).astype(np.float32);g=(g+np.roll(g,1,0)+np.roll(g,1,1))/1.7;c=np.random.default_rng(2).normal(0,1,(h,w,3)).astype(np.float32)
y=np.clip(y+(g*.0085+c*.004)*(1.15-y),0,1)
b=bpy.data.images.new('o',w,h);b.colorspace_settings.name='Non-Color';z=np.ones((h,w,4),np.float32);z[...,:3]=y;b.pixels.foreach_set(z.ravel());b.filepath_raw=o;b.file_format='PNG';b.save();print('POST',o)
