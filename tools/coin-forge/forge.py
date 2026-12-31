"""Coin forge: SVG relief layers -> height field -> normals -> studio-lit coin + normal map."""
import sys,os,io,json,math
import numpy as np
from scipy import ndimage as nd
from PIL import Image
from playwright.sync_api import sync_playwright
from coins import coins
from shade import shade,ss
S=760;OUT=os.environ.get('OUT','out');os.makedirs(OUT,exist_ok=True)
F='file://'+os.path.dirname(os.path.abspath(__file__))+'/node_modules/@fontsource/'
css=''.join(f"@font-face{{font-family:'{n}';src:url('{F}{p}');font-weight:{w}}}" for n,p,w in[('Leg','forum/files/forum-latin-400-normal.woff2','100 900'),('LegC','forum/files/forum-cyrillic-400-normal.woff2','100 900'),('Amiri','amiri/files/amiri-arabic-700-normal.woff2','100 900'),('Reem Kufi','reem-kufi/files/reem-kufi-arabic-700-normal.woff2','100 900')])
def main(only=None):
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page(viewport={'width':S,'height':S})
        open('page.html','w').write(f'<meta charset="utf8"><style>{css}body{{margin:0;background:#000}}</style><span style="font-family:Leg">AЯ</span><span style="font-family:LegC">Я</span><span style="font-family:Amiri">ا</span><span style="font-family:Reem Kufi">ا</span>')
        pg.goto(f'file://{os.getcwd()}/page.html');pg.evaluate('document.fonts.ready');pg.wait_for_timeout(300)
        def mask(frag):
            frag=frag.replace('font-family="Leg"','font-family="Leg, LegC, FreeSerif"')
            pg.evaluate('h=>{document.body.innerHTML=h}',f'<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="-500 -500 1000 1000" style="display:block">{frag}</svg>')
            return np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert('L'),float)/255
        yy,xx=np.mgrid[0:S,0:S];u=(xx+.5)/S*1000-500;v=(yy+.5)/S*1000-500;rr=np.hypot(u,v);th=np.arctan2(v,u);px=1000/S
        for id,c in coins.items():
            if only and id not in only:continue
            rng=np.random.default_rng(c['seed'])
            flan=np.full_like(rr,482.)
            for k in range(2,9):flan+=c['irr']*482*rng.normal()*.8/k**1.35*np.cos(k*th+rng.uniform(0,6.28))-(c['irr']*60 if k==2 else 0)
            for side in('obv','rev'):
                ls=c[side]
                fl=flan if side=='obv' else flan[:,::-1]
                if c['shape'] in('dolphin','arrow'):
                    ls=ls or c['obv'];sil=mask(ls[0]['s']);sil=sil if side=='obv' else sil[:,::-1];dd=(nd.distance_transform_edt(sil>.5)-nd.distance_transform_edt(sil<=.5)-.5)*px
                else:dd=fl-rr
                if c['shape']=='holed':
                    q=np.maximum(np.abs(u),np.abs(v))-112;dd=np.minimum(dd,q)
                h=np.zeros_like(rr)
                for l in ls:
                    if not l['s'] or not l['H']:continue
                    m=mask(l['s'])
                    if 'clip' in l:m=m*mask(l['clip'])
                    if c['shape'] in('dolphin','arrow') and side=='rev':m=m[:,::-1]
                    d=nd.distance_transform_edt(m>.5)*px;t=np.clip(d/max(l['R'],2),0,1);pr=np.sqrt(np.clip(1-(1-t)**2,0,1));pr=nd.gaussian_filter(pr,.8)
                    if l.get('over'):
                        ov=l['over'];out=nd.distance_transform_edt(m<=.5)*px
                        h=h*(1-ov*.42*np.exp(-(out/9)**2)*(m<=.5))
                        ms=nd.gaussian_filter((m>.5).astype(float),1.2);hs=nd.gaussian_filter(h,18)
                        h=h*(1-ms*ov)+(h*(.35)+hs*.45)*ms*ov
                    h=h+pr*l['H']
                scale=62.0*(1.25 if c['irr']>.03 else 1) # height units per relief unit
                wear=c['wear'];hi=np.percentile(h,99.2)+1e-3
                cap=hi*(1.02-.28*wear);h=np.where(h>cap,cap+(h-cap)*.35,h)
                h=nd.gaussian_filter(h,.7+1.2*wear)
                edge=np.clip(dd/26,0,1);rim=np.sqrt(np.clip(1-(1-edge)**2,0,1))
                n1=nd.gaussian_filter(rng.normal(size=rr.shape),1.1);n1/=n1.std();n2=nd.gaussian_filter(rng.normal(size=rr.shape),9);n2/=n2.std();n3=nd.gaussian_filter(rng.normal(size=rr.shape),38);n3/=n3.std()
                anc=1 if c['irr']>0 or c['shape']!='round' else .15
                H=h*scale+rim*24+anc*(n1*.10+n2*.34+n3*3.0)
                if c['dish']:H+=c['dish']*(rr/482)**2*70*(1 if side=='rev' else -1)*(-1 if side=='obv' else 1)*.8*(-1)
                # scratches
                scr=np.zeros_like(rr)
                for _ in range(int(26*(.3+wear))):
                    a=rng.uniform(0,3.14);o=rng.uniform(-430,430);w=rng.uniform(.8,1.8);s=np.cos(a)*u+np.sin(a)*v-o;t=-np.sin(a)*u+np.cos(a)*v;t0=rng.uniform(-400,400);ln=rng.uniform(30,170)
                    scr+=np.exp(-(s/w)**2)*np.exp(-((t-t0)/ln)**4)*rng.uniform(.2,.9)
                H-=scr*.9
                gy,gx=np.gradient(H,px);k=1.0;nx,ny=-gx*k,-gy*k;nz=1/np.sqrt(1+nx*nx+ny*ny);nx,ny=nx*nz,ny*nz
                low=nd.gaussian_filter(H,10);cav=np.clip((low-H)/9,0,1)*.62;low2=nd.gaussian_filter(H,3.2);cav=np.clip(cav+np.clip((low2-H)/3.2,0,1)*.42,0,1);we=np.clip((H-low)/9,0,1)
                noise=np.clip(.5+.22*n2+.24*n3,0,1)*c.get('patina',1) if c['metal']!='gold' else np.clip(.5+.2*n3,0,1)
                bi=None
                if c.get('bi'):
                    r0,w=c['bi'];ring=ss(r0-2,r0+2,rr);bi=1-ring if w=='in' else ring # gold core or gold ring
                rgb=shade(nx,ny,nz,cav,we,c['metal'],noise,bi)
                rgb*=(1-.5*np.exp(-np.clip(dd,0,None)/7))[...,None]
                al=np.clip(dd/px+.5,0,1)
                im=Image.fromarray((np.dstack([rgb,al])*255).astype('uint8'),'RGBA');im.resize((400,400),Image.LANCZOS).save(f'{OUT}/{id}-{side}.webp',quality=84,method=6);im.resize((200,200),Image.LANCZOS).save(f'{OUT}/{id}-{side}-s.webp',quality=80,method=6)
                if os.environ.get('N','1')=='1':
                    nm=np.dstack([nx*.5+.5,ny*.5+.5,1-np.clip(cav*1.0+noise*.0,0,1)]);bg=al[...,None];nm=nm*bg+np.array([.5,.5,1])*(1-bg)
                    Image.fromarray((nm*255).astype('uint8')).resize((512,512),Image.LANCZOS).save(f'{OUT}/{id}-{side}-n.jpg',quality=84,subsampling=0)
            print(id,flush=True)
        b.close()
main(sys.argv[1:] or None)
