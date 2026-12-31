import numpy as np
from scipy import ndimage as nd
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
METAL={'silver':((1.06,1.04,1.0),(.115,.11,.12)),'gold':((1.0,.77,.36),(.30,.15,.035)),'electrum':((.97,.85,.55),(.24,.17,.07)),'bronze':((.62,.50,.30),(.105,.115,.075)),'copper':((.80,.50,.33),(.15,.07,.045)),'nickel':((.84,.83,.80),(.13,.125,.12)),'bimetal':((.84,.83,.80),(.13,.125,.12))}
def env(rx,ry,rz,rough=.0,lx=-.42,ly=-.58):
    """dark studio with one large softbox, a strip on the right and a dim overhead dome"""
    e=.08+.22*ss(-.4,1,rz)+.10*ss(0,-1,ry)
    d=np.sqrt((rx-lx)**2+(ry-ly)**2);e+=1.75*np.exp(-(d/.34)**2)+.55*np.exp(-(d/.72)**2)
    e+=.55*np.exp(-((rx-.72)/.16)**2)*ss(-.9,-.1,ry)*ss(.9,.1,ry)
    e+=.30*np.exp(-(((rx-.1)/.5)**2+((ry-.75)/.18)**2))
    return e
def shade(nx,ny,nz,cav,wear,metal,noise,bi=None,**k):
    rx,ry,rz=2*nz*nx,2*nz*ny,2*nz*nz-1
    n=nx.shape[0];g=(np.arange(n)/n-.5);rx=rx+g[None,:]*.42;ry=ry+g[:,None]*.42
    e=env(rx,ry,rz,**k)
    M,Tn=[np.array(v) for v in METAL[metal]]
    M=np.broadcast_to(M,nx.shape+(3,)).copy();
    if bi is not None:M=M*(1-bi[...,None])+np.array(METAL['gold'][0])*np.array([.96,1.0,1.15])*bi[...,None]
    pat={'bronze':.62,'silver':.22,'copper':.36,'gold':.10,'electrum':.16,'nickel':.10,'bimetal':.05}[metal]
    p=np.clip(pat*(.55+.9*noise)+cav*1.55-wear*.6,0,.95)
    diff=np.clip(-.45*nx-.62*ny+.64*nz,0,1)
    base=Tn*(0.55+1.5*diff[...,None])
    c=M*e[...,None]*(1-p[...,None])+base*p[...,None]+M*.10*diff[...,None]
    c=c/(1+.32*c);return np.clip(c,0,1)**(1/1.52)
