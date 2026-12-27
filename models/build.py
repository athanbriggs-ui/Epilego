# Run after changing a front or back picture: pip install numpy scipy scikit-image triangle opencv-python-headless pillow, then python models/build.py
# Builds the 3D clothes from the front and back pictures: outline -> hollow shape -> mesh, plus one texture per piece (front | back)
import numpy as np,cv2,triangle,json,sys
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from skimage import measure
import os
R_=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/site/'
I=R_+'img/'
# open edges (fractions of the front picture): capsules x0,y0,x1,y1,radius in px. depth = half thickness in px
G={'hoodie':dict(depth=122,back=.9,open=[(.255,.985,.73,.985,30,0,1),(0,.835,.085,.89,24,-.55,.83),(.915,.89,1,.835,24,.55,.83)]),
   'tee':dict(depth=120,back=.9,open=[(.135,.985,.87,.985,30,0,1),(0,.385,.145,.575,22,-.73,.68),(.855,.575,1,.385,22,.73,.68)]),
   'sweats':dict(depth=128,back=1.0,open=[(0,.985,.415,1,24,0,1),(.60,1,1,.985,24,0,1),(.25,.012,.77,.012,26,0,-1)])}
def load(n):
    a=np.asarray(Image.open(I+n+'.webp').convert('RGBA')).astype(np.float32);return a[...,:3],a[...,3]
def fill(rgb,al):   # carry the cloth outward past its edge so no background can show
    ok=nd.binary_erosion(al>250,iterations=3);i=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True)
    f=rgb[i[0],i[1]];b=cv2.GaussianBlur(f,(0,0),3);return np.where(ok[...,None],f,b)
def big(m):
    l,k=nd.label(m);return l==1+np.argmax(nd.sum(m,l,range(1,k+1)))
def sdf(m): return nd.distance_transform_edt(m)-nd.distance_transform_edt(~m)
def solve(m,op):
    # cloth pushed outward and held at its edges, except where the garment is open
    ys,xs=np.nonzero(m);n=len(ys);id_=-np.ones(m.shape,int);id_[ys,xs]=np.arange(n);H,W=m.shape
    d=np.zeros(n);r=[];c=[]
    for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
        y=ys+dy;x=xs+dx;inn=(y>=0)&(y<H)&(x>=0)&(x<W);j=np.where(inn,id_[y.clip(0,H-1),x.clip(0,W-1)],-1);k=j>=0
        r.append(np.nonzero(k)[0]);c.append(j[k]);d+=np.where(k,1,np.where(op[ys,xs],0,1.))
    r=np.concatenate(r);c=np.concatenate(c)
    A=coo_matrix((np.r_[-np.ones(len(r)),d],(np.r_[r,np.arange(n)],np.r_[c,np.arange(n)])),shape=(n,n)).tocsc()
    u=np.zeros(m.shape);u[ys,xs]=spsolve(A,np.ones(n));return np.sqrt(2*np.maximum(u,0))
def noise(sh,sx,sy,seed):
    z=nd.gaussian_filter(np.random.default_rng(seed).standard_normal(sh),(sy,sx));return z/z.std()
def build(g):
    P=G[g];F,fa=load(g+'-front');B,ba=load(g+'-back');B=B[:,::-1];ba=ba[:,::-1]
    pad=4;H,W=fa.shape
    fm=nd.binary_fill_holes(big(fa>128)) if g!='sweats' else big(fa>128)
    bm=big(ba>128)
    # line the back picture up with the front outline
    def bb(m):y,x=np.nonzero(m);return x.min(),x.max(),y.min(),y.max()
    a,b=bb(fm),bb(bm);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    mx=b[0]+(xx-a[0])*(b[1]-b[0])/(a[1]-a[0]);my=b[2]+(yy-a[2])*(b[3]-b[2])/(a[3]-a[2])
    sf=np.clip(sdf(fm),-60,60).astype(np.float32);sb=np.clip(sdf(bm),-60,60).astype(np.float32)
    for s in(40,28,20,14,10,8):
        for _ in range(40):
            w=cv2.remap(sb,mx.astype(np.float32),my.astype(np.float32),1,borderMode=cv2.BORDER_REPLICATE);e=sf-w;gy,gx=np.gradient(w);q=gx**2+gy**2+.4
            near=np.exp(-(sf/22)**2)
            mx+=cv2.GaussianBlur((e*gx/q*near).astype(np.float32),(0,0),s)*2.2;my+=cv2.GaussianBlur((e*gy/q*near).astype(np.float32),(0,0),s)*2.2
    wm=cv2.remap(ba,mx.astype(np.float32),my.astype(np.float32),1)>128
    iou=(wm&fm).sum()/(wm|fm).sum()
    Ft=fill(F,fa);Bt=cv2.remap(fill(B,ba),mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
    Image.fromarray(np.hstack([Ft,Bt]).astype(np.uint8)).save(I+f'{g}-3d.webp',quality=90,method=6)
    # where it's open
    op=np.zeros((H,W),bool)
    gs=nd.gaussian_filter(sdf(np.pad(fm,12,mode='constant')),2.2);gy,gx=np.gradient(gs);gy,gx=[-q[12:-12,12:-12] for q in(gy,gx)];gl=np.hypot(gx,gy)+1e-6
    for x0,y0,x1,y1,r,nx,ny in P['open']:
        p=np.array([x0*W,y0*H]);v=np.array([x1*W,y1*H])-p;t=np.clip(((xx-p[0])*v[0]+(yy-p[1])*v[1])/(v@v),0,1)
        o_=(np.hypot(xx-p[0]-t*v[0],yy-p[1]-t*v[1])<r)&((gx*nx+gy*ny)/gl>.68)
        l,k=nd.label(o_&fm&(sdf(fm)<4),np.ones((3,3)))
        if k:l=l==1+np.argmax(nd.sum(l>0,l,range(1,k+1)));op|=nd.binary_dilation(l,iterations=6)&o_
    if g=='tee':op|=((xx/W-.5)/.094)**2+((yy/H+.012)/.088)**2<1
    s=solve(fm,op);D=P['depth'];h=D*np.tanh(.85*s/D)
    soft=np.clip(h/26,0,1)
    op_soft=nd.gaussian_filter(op.astype(float),6)
    def folds(seed):return (noise((H,W),17,62,seed)*3.6+noise((H,W),50,44,seed+9)*5)*soft*np.clip(1-np.abs(op_soft),.35,1)
    # how a body fills it: v runs down the piece, away from the middle the sleeves come forward
    v=yy/H;u=np.abs(xx/W-.5)*2;bump=lambda c,w:np.exp(-((v-c)/w)**2)
    if g=='sweats':pf=1-.10*bump(0,.1)+.02*bump(.4,.3);pb=.95+.22*bump(.2,.13)-.08*bump(.62,.2);lean=9*np.sin((v-.1)*5)*np.clip(v*4,0,1)
    else:
        c=.42 if g=='hoodie' else .34
        pf=.94+.14*bump(c,.2);pb=1+.12*bump(c-.02,.16)-.12*bump(c+.38,.18)
        s0,s1=(.5,1.) if g=='hoodie' else (.72,1.)
        lean=(52 if g=='hoodie' else 26)*np.clip((u-s0)/(s1-s0),0,1)**1.4*np.clip((v-.2)*4,0,1)+10*bump(c-.05,.3)-(26*bump(0,.22) if g=='hoodie' else 12*bump(0,.12))
        if g=='tee':t=np.interp(v,[0,.12,.36,.7,1],[.74,.84,1,.95,.88]);pf*=t;pb*=t
        else:t=1-.34*bump(.315,.055)*np.clip((.42-u)*6,0,1);pf*=t;pb*=t
    hf=np.maximum(h*pf+folds(3),0);hb=np.maximum(h*pb*P['back']+folds(5),0)
    # outline points and rings of points that get closer together toward the edge
    sd=nd.gaussian_filter(sdf(np.pad(fm,pad)),1.1)
    ct=max(measure.find_contours(sd,.8),key=len)[:-1]-pad
    def every(c,st):
        L=np.r_[0,np.cumsum(np.hypot(*np.diff(np.vstack([c,c[:1]]),axis=0).T))];n=max(3,int(L[-1]/st));t=np.arange(n)*L[-1]/n;c=np.vstack([c,c[:1]]);return np.c_[np.interp(t,L,c[:,1]),np.interp(t,L,c[:,0])]
    smp0=lambda a,p:nd.map_coordinates(a,[p[:,1],p[:,0]],order=1,mode='nearest')
    edge=every(ct,3.6);ins=[]
    gy,gx=np.gradient(nd.gaussian_filter(sd,1.5));nn=np.c_[smp0(gx,edge+pad),smp0(gy,edge+pad)];nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-6
    for lv in(1.6,4):
        q=edge+nn*lv;ins.append(q[np.abs(smp0(sd,q+pad)-lv-.8)<.6])
    for lv,st in((9.5,7),(17,10),(28,13),(42,16),(58,18),(76,20),(96,20),(116,20),(136,20),(156,20),(176,20)):
        for c in measure.find_contours(sd,lv):
            if len(c)>12:ins.append(every(c[:-1]-pad,st))
    pts=np.vstack([edge]+ins);n=len(edge);seg=np.c_[np.arange(n),np.r_[np.arange(1,n),0]]
    neck=lambda x,y:((x/W-.5)/.094)**2+((y/H+.012)/.088)**2
    if g=='tee':
        q=np.linspace(0,np.pi,60);e=np.c_[(.5+.094*np.cos(q))*W,(-.012+.088*np.sin(q))*H];e=e[smp0(sd,e+pad)>2.5]
        rest=pts[n:];rest=rest[np.min(np.hypot(rest[:,None,0]-e[None,:,0],rest[:,None,1]-e[None,:,1]),1)>4]
        m=len(e);pts=np.vstack([edge,e,rest]);seg=np.vstack([seg,np.c_[np.arange(n,n+m-1),np.arange(n+1,n+m)]])
    T=triangle.triangulate(dict(vertices=pts,segments=seg),'pYY');V=T['vertices'];tri=T['triangles']
    smp=lambda a,p:nd.map_coordinates(a,[p[:,1],p[:,0]],order=1,mode='nearest')
    # outside the outline the height carries on from the nearest cloth, so open hems stay open right to the edge
    i=nd.distance_transform_edt(~nd.binary_erosion(fm),return_distances=False,return_indices=True)
    he=[a[i[0],i[1]] for a in(hf,hb)];oe=op
    on=np.zeros(len(V),bool);on[:n]=True;opn=smp(op.astype(float),V)>.5
    zf=smp(he[0],V);zb=smp(he[1],V);seam=on&~opn;zf[seam]=0;zb[seam]=0
    p,q=V[tri[:,1]]-V[tri[:,0]],V[tri[:,2]]-V[tri[:,0]];a0=p[:,0]*q[:,1]-p[:,1]*q[:,0];tri=np.where((a0<0)[:,None],tri[:,::-1],tri)
    tf=tri
    if g=='tee': # the neck: the front stops at the collar
        c=V[tri].mean(1);tf=tri[neck(c[:,0],c[:,1])>=1]
    N=len(V);ln=smp(lean,V);X=np.vstack([np.c_[V,zf+ln],np.c_[V,-zb+ln]]);TT=np.vstack([tf[:,::-1],tri+N])   # y is down here
    weld=np.arange(2*N);weld[N:][seam]=np.nonzero(seam)[0]
    fn=np.cross(X[TT[:,1]]-X[TT[:,0]],X[TT[:,2]]-X[TT[:,0]]);nr=np.zeros((2*N,3))
    for k in range(3):np.add.at(nr,weld[TT[:,k]],fn)
    nr=nr[weld];nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9
    if nr[:N][zf>30][:,2].mean()<0:nr=-nr
    else:TT=TT[:,::-1]
    oo=opn[:n].astype(int);print('openings',int(((oo-np.roll(oo,1))==1).sum()),end=' ');print(g,(W,H),'outline match %.3f'%iou,'verts',2*N,'tris',len(TT),'depth',zf.max()+zb.max())
    M=2*N;ys=np.linspace(H*.12,H*.93,60) if g!='sweats' else np.linspace(H*.02,H*.24,10)
    mid=np.c_[np.full(len(ys),W/2),ys];f,b,l=smp(he[0],mid)*.93,smp(he[1],mid)*.93,smp(lean,mid)
    X=np.vstack([X,np.c_[mid,f+l],np.c_[mid,-b+l]]);nr=np.vstack([nr,np.tile([1.,0,0],(2*len(ys),1))]);k=np.arange(len(ys)-1)+M;K=len(ys)
    TT=np.vstack([TT,np.c_[k,k+1,k+K],np.c_[k+1,k+K+1,k+K]]);wall=M;V0=N;N=(M+2*K)//2
    v=np.zeros(2*N,dtype=[('p','<i2',3),('n','i1',3),('s','i1')]);v['p']=np.round(np.c_[(X[:,0]-W/2)*8,-(X[:,1]-H/2)*8,X[:,2]*8]);v['n']=np.round(nr*[127,-127,127]);v['s'][V0:]=1;v['s'][wall:]=2
    med=float(np.median((np.vstack([Ft.reshape(-1,3),Bt.reshape(-1,3)])/255)**2));return dict(c=round(med,4),id=g,w=W,h=H,v=2*N,i=len(TT)*3),v.tobytes()+TT.astype('<u2').tobytes()
if __name__=='__main__':
    head=[];data=b''
    from concurrent.futures import ProcessPoolExecutor as PX
    R=list(PX().map(build,G))
    for g,(m,b) in zip(G,R):
        b+=b'\0'*(-len(b)%4);m['at']=len(data);head.append(m);data+=b
    j=json.dumps(head,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    open(R_+'clothes.bin','wb').write(len(j).to_bytes(4,'little')+j+data);print('bin',len(data)//1024,'KB')
