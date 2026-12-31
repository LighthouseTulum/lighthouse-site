# joins strips: Blender -b --python stitch.py -- out.png width i/n:a.png i/n:b.png ...  (strips in order; their widths may differ)
import bpy,sys,numpy as np
o,W,*fs=sys.argv[sys.argv.index('--')+1:];W=int(W);n=len(fs);out=wt=None
for e,f in enumerate(fs):
    k_,f=f.split(':',1);i,n=map(int,k_.split('/'))
    im=bpy.data.images.load(f);im.colorspace_settings.name='Non-Color';w,h=im.size;x=np.empty(w*h*4,np.float32);im.pixels.foreach_get(x);x=x.reshape(h,w,4)
    if out is None:out=np.zeros((h,W,4),np.float32);wt=np.zeros((1,W,1),np.float32)
    a=max(0,W*i//n-64);a=min(a,W-w);r=np.ones(w,np.float32);k=np.linspace(0,1,130)[1:-1]
    if i:r[:128]=k
    if i<n-1:r[-128:]=k[::-1]
    out[:,a:a+w]+=x*r[None,:,None];wt[:,a:a+w]+=r[None,:,None];bpy.data.images.remove(im)
out/=wt;out[...,3]=1;S=bpy.context.scene;b=bpy.data.images.new('o',W,h,float_buffer=True);b.colorspace_settings.name='Non-Color';b.pixels.foreach_set(out.ravel());S.render.image_settings.file_format='PNG';S.render.image_settings.color_depth='16';S.view_settings.view_transform='Raw';b.filepath_raw=o;b.file_format='PNG';b.save();print('JOINED',o)
