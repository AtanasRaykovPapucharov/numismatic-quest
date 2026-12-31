"""Engraved plates: tonal vector scene -> line-engraving (intaglio) alpha mask."""
import io,math,random,os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from playwright.sync_api import sync_playwright
W,Hh=1600,720
def g(v):v=int(max(0,min(255,v)));return f'rgb({v},{v},{v})'
def poly(p,v):return f'<polygon points="{" ".join(f"{x:.0f},{y:.0f}" for x,y in p)}" fill="{g(v)}"/>'
def rect(x,y,w,h,v,rx=0):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{g(v)}"/>'
def path(d,v,extra=''):return f'<path d="{d}" fill="{g(v)}" {extra}/>'
def circ(x,y,r,v):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{g(v)}"/>'
def ell(x,y,a,b,v):return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{g(v)}"/>'
def grad(id,a,b,x2=0,y2=1):return f'<linearGradient id="{id}" x1="0" y1="0" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{g(a)}"/><stop offset="1" stop-color="{g(b)}"/></linearGradient>'
def sky(a=150,b=245,sun=None):
    o=f'<defs>{grad("sk",a,b)}<radialGradient id="su"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="{W}" height="{Hh}" fill="url(#sk)"/>'
    if sun:o+=f'<circle cx="{sun[0]}" cy="{sun[1]}" r="{sun[2]*3}" fill="url(#su)"/>'
    return o
def clouds(seed,y0,y1,n=7,v=250):
    r=random.Random(seed);o=''
    for _ in range(n):
        x,y=r.uniform(0,W),r.uniform(y0,y1);w=r.uniform(90,260)
        for k in range(7):o+=ell(x+(k-3)*w/5,y+r.uniform(-8,8),w/4*r.uniform(.6,1.1),r.uniform(9,24),v-r.uniform(0,18))
        o+=ell(x,y+16,w*.7,8,215)
    return f'<filter id="cb" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="13 6"/></filter><g filter="url(#cb)" opacity=".8">{o}</g>'
def ridge(seed,base,amp,v,v2,step=22,x0=0,x1=W,rough=.5,bottom=Hh):
    r=random.Random(seed);n=int((x1-x0)/step)+1;h=[0]*(n+1)
    for o,a in((.004,1),(.011,.5),(.027,.25),(.07,.12*rough*2)):
        ph=r.uniform(0,9)
        for i in range(n+1):h[i]+=a*math.sin((x0+i*step)*o+ph)
    pts=[(x0+i*step,base-amp*(.5+h[i]*.5)) for i in range(n+1)]
    o=poly([(x0,bottom)]+pts+[(x1+step,bottom)],v)
    # lit/shadow facets
    for i in range(n):
        (a,b),(c,d)=pts[i],pts[i+1];L=r.uniform(.35,1)*(bottom-min(b,d))*.26
        o+=poly([(a,b),(c,d),(c+r.uniform(-30,30),d+L),(a+r.uniform(-30,20),b+L*.8)],v2 if d>b else v+(v2-v)*.25)
    return o
def sea(y,a=120,b=190,seed=1):
    r=random.Random(seed);o=rect(0,y,W,Hh-y,a)
    for i in range(240):
        yy=y+(Hh-y)*r.random()**1.5;k=(yy-y)/(Hh-y);w=(30+220*k)*r.uniform(.4,1);o+=ell(r.uniform(0,W),yy,w,1.5+5*k,r.choice([b,b+30,a-50,a-30]))
    return o
def column(x,y,w,h,v=235,sh=110,order='doric'):
    o=rect(x-w*.08,y,w*1.16,h*.03,v-20)+rect(x,y+h*.03,w,h*.95,v)
    for i in range(5):o+=rect(x+w*(.12+.17*i),y+h*.05,w*.05,h*.9,sh+20*(4-i))
    o+=rect(x+w*.72,y+h*.03,w*.28,h*.95,sh);o+=rect(x-w*.18,y-h*.045,w*1.36,h*.05,v)+rect(x-w*.1,y+h*.96,w*1.2,h*.04,v-60)
    return o
def temple(x,y,w,h,n=6,v=238,sh=95):
    o=poly([(x-20,y+h),(x+w+20,y+h),(x+w+44,y+h+26),(x-44,y+h+26)],170)+rect(x-10,y+h*.28,w+20,h*.72,60)
    cw=w/(n*2-1)
    for i in range(n):o+=column(x+i*2*cw,y+h*.32,cw,h*.68,v,sh)
    o+=rect(x-14,y+h*.2,w+28,h*.09,v-15)+rect(x-14,y+h*.265,w+28,h*.02,sh)
    for i in range(n*2):o+=rect(x+i*w/(n*2)+6,y+h*.215,w/(n*5),h*.045,sh+20)
    o+=poly([(x-26,y+h*.2),(x+w+26,y+h*.2),(x+w/2,y)],v)+poly([(x+20,y+h*.185),(x+w-20,y+h*.185),(x+w/2,y+h*.04)],sh+35)
    return o
def tree(x,y,h,seed=1,v=60,kind='cypress'):
    r=random.Random(seed);o=''
    if kind=='cypress':
        o=path(f'M{x},{y-h} C{x+h*.13},{y-h*.6} {x+h*.13},{y-h*.2} {x},{y} C{x-h*.13},{y-h*.2} {x-h*.13},{y-h*.6} {x},{y-h}Z',v)
        for i in range(12):yy=y-h*r.uniform(.1,.85);o+=ell(x-h*.03,yy,h*.02,h*.05,v+70)
        return o
    o=path(f'M{x-h*.04},{y} C{x-h*.02},{y-h*.3} {x-h*.06},{y-h*.4} {x-h*.12},{y-h*.6} L{x},{y-h*.45} L{x+h*.12},{y-h*.62} C{x+h*.05},{y-h*.4} {x+h*.03},{y-h*.3} {x+h*.05},{y}Z',50)
    for i in range(46):
        a=r.uniform(0,6.28);q=r.random()**.5;xx=x+math.cos(a)*q*h*.42;yy=y-h*.7+math.sin(a)*q*h*.3;o+=ell(xx,yy,h*.09,h*.055,v+ (90 if (xx<x and yy<y-h*.68) else r.uniform(0,45)))
    return o
def house(x,y,w,h,over=.14,v=235,sh=130,win=3,roof=90):
    o=rect(x,y-h*.5,w,h*.5,v-25)+rect(x+w*.7,y-h*.5,w*.3,h*.5,sh)
    X=x-w*over;WW=w*(1+2*over);o+=rect(X,y-h,WW,h*.5,v)+rect(X+WW*.72,y-h,WW*.28,h*.5,sh+15)+rect(X,y-h*.5,WW,h*.03,60)
    for i in range(6):o+=poly([(X+i*WW/6+4,y-h*.5),(X+i*WW/6+14,y-h*.5),(x+i*w/6+8,y-h*.36),(x+i*w/6+4,y-h*.36)],70)
    for i in range(win*2):o+=rect(X+WW*(.07+i*.9/(win*2)),y-h*.9,WW*.09,h*.27,45)+rect(X+WW*(.07+i*.9/(win*2))+WW*.04,y-h*.9,2.5,h*.27,220)
    for i in range(win-1):o+=rect(x+w*(.12+i*.3),y-h*.38,w*.1,h*.2,45)
    o+=rect(x+w*.62,y-h*.34,w*.16,h*.34,40)
    o+=poly([(X-w*.06,y-h),(X+WW+w*.06,y-h),(X+WW*.84,y-h*1.3),(X+WW*.16,y-h*1.3)],roof)
    for i in range(16):o+=poly([(X-w*.04+i*(WW+w*.08)/16,y-h),(X-w*.04+i*(WW+w*.08)/16+3,y-h),(X+WW*.17+i*WW*.68/16+2,y-h*1.3),(X+WW*.17+i*WW*.68/16,y-h*1.3)],roof+90)
    return o
def dome(x,y,r,v=230,sh=110,cross=True,drum=True):
    o=''
    if drum:
        o+=rect(x-r,y,2*r,r*.45,v-20)
        for i in range(9):o+=rect(x-r+r*.07+i*r*.215,y+r*.08,r*.09,r*.3,50)
        o+=rect(x+r*.5,y,r*.5,r*.45,sh-10,0).replace('/>',' opacity=".55"/>')
    o+=path(f'M{x-r},{y} A{r},{r*.86} 0 0 1 {x+r},{y}Z',v)+path(f'M{x+r*.25},{y} C{x+r*.45},{y-r*.4} {x+r*.3},{y-r*.8} {x},{y-r*.86} A{r},{r*.86} 0 0 1 {x+r},{y}Z',sh)
    for i in range(-4,5):o+=f'<path d="M{x+i*r*.22},{y} Q{x+i*r*.2},{y-r*.6} {x},{y-r*.86}" fill="none" stroke="{g(sh+30)}" stroke-width="2"/>'
    if cross:o+=rect(x-2.5,y-r*.86-r*.32,5,r*.32,30)+rect(x-r*.09,y-r*.86-r*.24,r*.18,5,30)
    return o
def tower(x,y,w,h,v=225,sh=110,cren=True,win=2):
    o=rect(x,y-h,w,h,v)+rect(x+w*.62,y-h,w*.38,h,sh)
    r=random.Random(int(x+h))
    for i in range(int(h*w/900)):
        a,b=r.uniform(x+3,x+w-16),r.uniform(y-h+8,y-8);o+=rect(a,b,r.uniform(8,16),3,sh+40 if a<x+w*.6 else sh-40)
    for i in range(win):o+=rect(x+w*.42,y-h*(.84-.34*i),w*.13,h*.1,30)
    if cren:
        for i in range(4):o+=rect(x-w*.06+i*w*.295,y-h-w*.2,w*.18,w*.22,v if i<3 else sh)
        o+=rect(x-w*.06,y-h,w*1.12,w*.08,sh)
    return o
def wall(x0,y0,x1,y1,h,v=205,sh=120):
    o=poly([(x0,y0),(x1,y1),(x1,y1-h),(x0,y0-h)],v);n=int(abs(x1-x0)/22)
    for i in range(n):
        t=i/n;x=x0+(x1-x0)*t;y=y0+(y1-y0)*t-h;o+=rect(x,y-12,12,14,v)
    r=random.Random(int(x0+h))
    for i in range(int(abs(x1-x0)*h/420)):
        t=r.random();o+=rect(x0+(x1-x0)*t,y0+(y1-y0)*t-r.uniform(5,h-4),r.uniform(7,16),2.6,sh)
    return o
def man(x,y,h,v=40,arm=0,lean=0):
    return ell(x+lean*h*.2,y-h*.9,h*.07,h*.09,v)+path(f'M{x-h*.1},{y-h*.8} C{x-h*.18},{y-h*.4} {x-h*.17},{y-h*.2} {x-h*.18},{y} L{x+h*.16},{y} C{x+h*.15},{y-h*.3} {x+h*.18},{y-h*.5} {x+h*.1},{y-h*.8}Z',v)+(f'<path d="M{x},{y-h*.72} L{x+arm*h*.3},{y-h*.55}" stroke="{g(v)}" stroke-width="{h*.07}" stroke-linecap="round"/>' if arm else '')
def ship(x,y,k,v=60):
    o=path(f'M{x-150*k},{y-30*k} C{x-100*k},{y+30*k} {x+110*k},{y+30*k} {x+170*k},{y-50*k} L{x+150*k},{y-34*k} C{x+60*k},{y-10*k} {x-80*k},{y-10*k} {x-150*k},{y-30*k}Z',v)+rect(x-4*k,y-190*k,8*k,170*k,v)
    o+=path(f'M{x-90*k},{y-176*k} C{x-70*k},{y-110*k} {x-80*k},{y-80*k} {x-94*k},{y-50*k} L{x+96*k},{y-50*k} C{x+110*k},{y-90*k} {x+112*k},{y-130*k} {x+92*k},{y-176*k}Z',235)+path(f'M{x+30*k},{y-176*k} C{x+40*k},{y-110*k} {x+36*k},{y-80*k} {x+30*k},{y-50*k} L{x+96*k},{y-50*k} C{x+110*k},{y-90*k} {x+112*k},{y-130*k} {x+92*k},{y-176*k}Z',150)
    for i in range(11):o+=f'<path d="M{x-110*k+i*22*k},{y-2*k} l{-16*k},{34*k}" stroke="{g(v)}" stroke-width="{3*k}"/>'
    return o
def frame_floor(y,v=190):return rect(0,y,W,Hh-y,v)
S={}
def s_desk():
    o=f'<defs>{grad("w",70,28)}<radialGradient id="la" cx=".62" cy=".34" r=".62"><stop offset="0" stop-color="{g(250)}"/><stop offset=".5" stop-color="{g(150)}"/><stop offset="1" stop-color="{g(48)}"/></radialGradient></defs><rect width="{W}" height="{Hh}" fill="url(#la)"/>'
    r=random.Random(4)
    for sh in range(3):
        y=60+sh*140;o+=rect(0,y+112,620,12,40);x=16
        while x<590:
            w=r.uniform(16,40);h=r.uniform(76,106);v=r.choice([70,100,140,185]);o+=rect(x,y+112-h,w,h,v)+rect(x+w*.7,y+112-h,w*.3,h,v*.5)+rect(x+3,y+126-h,w-6,4,220);x+=w+2
    o+=rect(0,520,W,200,120)+rect(0,520,W,10,225)+''.join(ell(r.uniform(0,W),r.uniform(540,710),r.uniform(100,300),2,80) for _ in range(40))
    o+=poly([(560,560),(840,520),(880,640),(560,690)],240)+poly([(840,520),(1130,556),(1170,684),(880,640)],220)+poly([(560,690),(880,640),(1170,684),(1170,696),(880,654),(560,704)],90)
    for i in range(9):o+=poly([(590,578+i*11),(820-(i%3)*30,545+i*10),(820-(i%3)*30,548+i*10),(590,581+i*11)],110)
    for i,(x,y) in enumerate([(930,570),(1000,580),(1070,590),(945,615),(1022,627),(1100,640)]):o+=ell(x,y,26,15,60 if i%2 else 130)+ell(x-2,y-2,20,11,190 if i%2 else 60)
    o+=path('M1010,210 C1040,150 1130,130 1190,176 L1250,250 L960,250Z',70)+path('M1010,210 C1030,170 1080,146 1120,150 L1060,250 L960,250Z',190)+ell(1105,252,146,16,255)+f'<path d="M1160,170 C1290,180 1310,330 1290,520" fill="none" stroke="{g(40)}" stroke-width="13"/>'+ell(1290,526,84,17,45)
    o+=ell(740,470+20,0,0,0)+f'<circle cx="1330" cy="600" r="50" fill="{g(210)}" stroke="{g(40)}" stroke-width="13"/><path d="M1368,636 L1440,700" stroke="{g(40)}" stroke-width="20" stroke-linecap="round"/>'
    return o
S['desk']=s_desk
def s_athens():
    o=sky(140,250,(1240,170,60))+clouds(2,60,240,6)+ridge(3,420,130,205,235)+ridge(8,470,90,165,215)
    o+=poly([(260,520),(330,400),(420,372),(1080,366),(1180,410),(1290,520),(1420,720),(140,720)],150)+ridge(12,560,90,110,190,18,180,1380)
    o+=temple(560,170,430,200,8)+temple(370,300,110,76,4)+rect(1010,310,130,64,215)+rect(1100,310,40,64,110)+wall(300,430,1230,440,42)
    o+=rect(0,600,W,120,80)+ridge(20,660,70,60,130,20)
    for i,x in enumerate((60,120,200,1380,1450,1540)):o+=tree(x,690,190-i%3*30,i,45)
    o+=house(1200,690,120,90,0,225,120,2,130)+house(230,700,130,80,0,225,120,2,130)
    return o
S['athens']=s_athens
def s_rome():
    o=sky(130,250,(300,190,70))+clouds(5,50,220,8)+ridge(4,430,90,190,225)
    for t,(y,h,w) in enumerate(((250,130,110),(380,170,110))):
        for i in range(15):
            x=20+i*w;o+=rect(x,y,26,h,215)+rect(x+17,y,9,h,100)+path(f'M{x+26},{y+h*.5} A{(w-26)/2},{(w-26)/2} 0 0 1 {x+w},{y+h*.5} L{x+w},{y} L{x+26},{y}Z',200)
        o+=rect(0,y-16,W,18,230)+rect(0,y+2,W,5,90)
    o+=rect(0,550,W,170,175)+ridge(9,590,40,130,190,20)
    o+=column(1180,170,62,440)+column(1330,250,62,360)+column(1470,130,62,480)+rect(1160,120,400,36,225)+rect(1160,150,400,10,90)+poly([(1160,610),(1560,610),(1600,650),(1120,650)],200)
    for x,h,a in((430,120,1),(500,126,-1),(560,118,0),(760,112,1),(815,116,0)):o+=man(x,680,h,45,a)
    o+=rect(610,640,110,52,60)+ell(665,640,55,9,230)
    return o
S['rome']=s_rome
def s_thrace():
    o=sky(120,245,(820,250,80))+clouds(12,50,200,6)+ridge(31,430,190,190,235)+ridge(35,480,130,150,215)
    o+=ell(800,650,620,250,120)+ell(740,640,520,220,175)
    r=random.Random(3)
    for i in range(420):
        x=r.uniform(210,1390);y=r.uniform(440,700);
        if ((x-800)/600)**2+((y-650)/240)**2<1:o+=poly([(x,y),(x+3,y-r.uniform(8,18)),(x+5,y)],r.choice([70,90,220]))
    o+=rect(640,500,320,220,200)+poly([(610,500),(990,500),(800,400)],215)+poly([(660,488),(940,488),(800,418)],120)+rect(735,540,130,180,20)+rect(700,530,30,190,225)+rect(870,530,30,190,225)+rect(890,530,10,190,100)+rect(690,516,220,16,225)
    for i in range(6):o+=rect(646,512+i*34,50,3,110)+rect(904,512+i*34,50,3,110)
    o+=rect(0,690,W,30,60)
    for i,x in enumerate((90,190,1420,1530)):o+=tree(x,700,240,i+5,50,'oak')
    o+=man(560,712,120,40,1)+man(1050,712,116,40,-1)
    return o
S['thrace']=s_thrace
def s_byz():
    o=sky(125,250,(1180,150,60))+clouds(21,40,200,7)+sea(560,110,200,4)+ridge(41,540,40,190,220,bottom=570)
    o+=rect(420,330,760,220,215)+rect(980,330,200,220,115)
    for i in range(12):o+=path(f'M{446+i*60},{520} v-50 a14,16 0 0 1 28,0 v50Z',45)+path(f'M{446+i*60},{430} v-36 a12,14 0 0 1 24,0 v36Z',55)
    o+=dome(560,330,120,220,120,False)+dome(1040,330,120,210,100,False)+rect(640,215,320,80,215)+rect(860,215,100,80,115)+dome(800,215,175,238,110)
    o+=rect(395,250,54,300,205)+rect(430,250,20,300,110)+rect(1160,250,54,300,190)+rect(1190,250,24,300,95)
    o+=wall(0,590,W,590,54,200,110)
    for x in range(60,W,190):o+=tower(x,592,58,104,220,105,True,1)
    o+=ship(260,690,.7)+ship(1330,700,.55)
    return o
S['constantinople']=s_byz
def s_tarnovo():
    o=sky(130,248,(380,160,60))+clouds(27,40,190,6)+ridge(51,400,130,200,232)+ridge(55,470,110,170,215)
    o+=poly([(330,560),(420,380),(560,300),(760,230),(980,226),(1180,320),(1300,430),(1400,580),(1500,720),(200,720)],145)+ridge(58,560,120,105,190,18,260,1440)
    o+=wall(390,440,700,318,46)+wall(980,300,1330,480,46)+wall(330,560,1390,560,46,195,110)
    o+=tower(470,410,64,150)+tower(1080,360,70,150)+tower(1280,480,64,130)+tower(330,560,74,170)
    o+=rect(740,190,210,110,222)+rect(880,190,70,110,115)+poly([(724,192),(966,192),(930,150),(760,150)],110)+rect(930,90,54,210,228)+rect(964,90,20,210,110)+poly([(922,92),(992,92),(957,36)],90)+rect(948,120,16,44,35)
    for i in range(4):o+=path(f'M{764+i*42},{276} v-34 a10,12 0 0 1 20,0 v34Z',45)
    o+=house(560,420,80,60,.05,230,130,2,110)+house(660,400,76,56,.05,230,130,2,110)+house(820,420,90,60,.05,230,130,2,110)+house(960,440,80,56,.05,230,130,2,110)
    o+=path('M0,640 C260,600 420,690 700,650 C980,610 1200,700 1600,640 L1600,720 L0,720Z',215)+''.join(ell(x*97%1600,650+(x*37%60),70,2.4,90) for x in range(30))
    for i,x in enumerate((60,150,1480,1560)):o+=tree(x,660,170,i+9,50,'oak')
    return o
S['tarnovo']=s_tarnovo
def s_medieval():
    o=sky(130,248,(1300,150,50))+clouds(33,40,180,6)+sea(570,100,205,7)
    for x,w,h in((60,130,210),(200,110,250),(320,140,200),(1080,130,240),(1220,120,200),(1350,140,260),(1500,120,210)):
        o+=rect(x,570-h,w,h,228)+rect(x+w*.7,570-h,w*.3,h,125)
        for a in range(3):
            for b in range(3):o+=path(f'M{x+w*(.12+a*.28)},{570-h*(.72-b*.28)} v{-h*.1:.0f} q{w*.07:.0f},{-w*.14:.0f} {w*.14:.0f},0 v{h*.1:.0f}Z',45)
        o+=poly([(x-6,570-h),(x+w+6,570-h),(x+w-12,570-h-26),(x+12,570-h-26)],100)
    o+=rect(500,300,520,270,232)+rect(860,300,160,270,130)
    for i in range(9):o+=path(f'M{512+i*56},{570} v-92 a22,26 0 0 1 44,0 v92Z',35)+path(f'M{514+i*56},{452} v-46 q20,-34 40,0 v46Z',70)
    for i in range(17):o+=poly([(500+i*31,300),(516+i*31,266),(530+i*31,300)],215)
    o+=rect(590,60,64,240,225)+rect(630,60,24,240,115)+poly([(584,60),(660,60),(622,-20)],80)+rect(606,90,32,50,40)
    o+=''.join(dome(740+i*86,300-10,40,225,120) for i in range(3))
    o+=ship(420,680,.8)+ship(1140,690,.9)+rect(0,566,W,8,60)
    for i in range(9):o+=rect(90+i*180,560,9,70,50)
    return o
S['medieval']=s_medieval
def s_ottoman():
    o=sky(120,248,(800,190,90))+clouds(43,40,150,5)+ridge(61,440,90,200,230)+rect(0,520,W,200,150)
    def minaret(x,h,w=22):return rect(x,540-h,w,h,230)+rect(x+w*.65,540-h,w*.35,h,100)+poly([(x-2,540-h),(x+w+2,540-h),(x+w/2,540-h-70)],70)+rect(x-7,540-h*.72,w+14,9,190)+rect(x-7,540-h*.72+9,w+14,4,60)
    o+=minaret(420,390)+minaret(1140,390)+minaret(320,300,20)+minaret(1240,300,20)
    o+=rect(500,360,580,180,225)+rect(900,360,180,180,115)+dome(560,360,60,225,120,False,False)+dome(1020,360,60,205,100,False,False)+rect(610,270,360,96,220)+rect(870,270,100,96,110)+dome(660,275,58,225,120,False,False)+dome(920,275,58,205,100,False,False)+dome(790,232,150,238,108,False)
    for i in range(10):o+=path(f'M{520+i*56},{540} v-60 q14,-28 30,0 v60Z',40)
    for i in range(13):
        x=20+i*126
        if i%2==0:o+=poly([(x,600),(x+112,600),(x+96,560),(x+16,560)],210)+poly([(x+60,600),(x+112,600),(x+96,560),(x+60,560)],110)+rect(x+6,600,5,80,50)+rect(x+102,600,5,80,50)+rect(x+4,640,106,40,130)+''.join(ell(x+16+j*18,640,9,7,220) for j in range(6))
    for i,x in enumerate((160,300,420,560,680,820,940,1090,1190,1330,1450)):o+=man(x,708,96+i*7%16,40 if i%3 else 90,(i%3)-1)
    return o
S['ottoman']=s_ottoman
def s_revival():
    o=sky(135,250,(1220,140,55))+clouds(53,40,170,6)+ridge(71,420,220,205,240)+ridge(75,480,150,165,220)+ridge(79,540,80,100,170,18)
    o+=rect(0,600,W,120,200)
    for x in range(0,W,26):o+=ell(x+(x//26%3)*5,620+(x*31%90),15,6,150 if x%52 else 230)
    o+=house(120,640,230,250,.16,238,130,3)+house(420,630,190,210,.18,232,125,3)+house(1000,630,200,220,.18,236,130,3)+house(1270,645,240,260,.15,238,130,3)
    o+=rect(740,280,100,340,228)+rect(806,280,34,340,115)+rect(728,268,124,16,90)+rect(752,190,76,80,225)+rect(804,190,24,80,110)+poly([(740,192),(840,192),(790,110)],80)+rect(787,80,6,34,40)+rect(778,90,24,5,40)+circ(790,330,30,250)+f'<circle cx="790" cy="330" r="30" fill="none" stroke="{g(40)}" stroke-width="5"/><path d="M790,330 L790,310 M790,330 L804,336" stroke="{g(30)}" stroke-width="4"/>'+path('M768,226 v-14 a10,12 0 0 1 20,0 v14Z',40)+path('M768,620 v-70 a22,26 0 0 1 44,0 v70Z',40)
    for x,h,a in((660,112,1),(700,106,-1),(890,110,0),(935,118,1)):o+=man(x,706,h,45,a)
    o+=tree(60,650,220,3,50,'oak')+tree(1560,660,220,4,50,'oak')
    return o
S['revival']=s_revival
def s_modern():
    o=sky(120,248,(280,150,50))+clouds(63,40,190,6)
    o+=ridge(81,440,120,195,228)+rect(0,560,W,160,175)
    x=430;w=740;o+=rect(x,240,w,330,232)+rect(x+w*.8,240,w*.2,330,125)+rect(x-16,226,w+32,18,240)+rect(x-16,242,w+32,6,80)+rect(x+30,180,w-60,48,215)+rect(x-10,560,w+20,14,120)
    for i in range(10):o+=column(x+118+i*56,280,24,280,240,110) if 1<=i<=8 else ''
    for i in range(12):
        o+=rect(x+18+i*61,262,26,0,50)
    for i in (0,1,10,11):
        for j in range(3):o+=rect(x+20+i*61,268+j*96,30,62,45)+rect(x+33+i*61,268+j*96,3,62,220)
    o+=rect(x+330,430,80,132,35)
    for dx,ww,h in((40,150,200),(210,180,250),(1200,170,240),(1390,180,190)):
        o+=rect(dx,570-h,ww,h,215)+rect(dx+ww*.72,570-h,ww*.28,h,120)
        for a in range(4):
            for b in range(4):o+=rect(dx+14+a*ww/4.4,570-h+20+b*h/4.4,ww/9,h/8,60)
        o+=poly([(dx-6,570-h),(dx+ww+6,570-h),(dx+ww-14,570-h-22),(dx+14,570-h-22)],90)
    o+=rect(0,606,W,4,60)+rect(0,640,W,4,60)+rect(560,596,250,66,215)+rect(560,596,250,14,90)+''.join(rect(574+i*40,616,28,24,50) for i in range(6))+circ(600,664,9,30)+circ(770,664,9,30)
    for i,xx in enumerate((300,360,880,930,1010,1260,1420)):o+=man(xx,700,92,45,(i%3)-1)
    return o
S['modern']=s_modern
def s_museum():
    o=f'<defs>{grad("m",60,150)}<radialGradient id="l2" cx=".5" cy=".2" r=".7"><stop offset="0" stop-color="{g(255)}"/><stop offset=".6" stop-color="{g(150)}"/><stop offset="1" stop-color="{g(60)}"/></radialGradient></defs><rect width="{W}" height="{Hh}" fill="url(#l2)"/>'
    for k in range(5):
        t=k/5;x0=80+t*560;y0=40+t*170;yb=720-t*230;w=70*(1-t*.62)
        for x in(x0,W-x0-w):o+=rect(x,y0,w,yb-y0,225-k*8)+rect(x+w*.65,y0,w*.35,yb-y0,95+k*12)+rect(x-w*.15,y0-12,w*1.3,16*(1-t*.5),210)
        o+=f'<path d="M{x0+w*.5},{y0} Q{W/2},{y0-190*(1-t*.5)} {W-x0-w*.5},{y0}" fill="none" stroke="{g(80+k*25)}" stroke-width="{24*(1-t*.6):.0f}"/>'
    o+=poly([(640,490),(960,490),(1500,720),(100,720)],205)
    for i in range(-6,7):o+=poly([(W/2+i*26,490),(W/2+i*26+2,490),(W/2+i*120+6,720),(W/2+i*120,720)],110)
    for j in range(6):yy=490+230*(j/6)**1.7;o+=rect(0,yy,W,2+j*.5,120)
    for x,y,k in((330,640,1.2),(1130,640,1.2),(520,560,.8),(1000,560,.8)):o+=rect(x-10*k,y-70*k,150*k,56*k,235)+rect(x-10*k,y-70*k,150*k,56*k,120).replace('/>',' opacity=".25"/>')+rect(x,y-16*k,130*k,80*k,90)+''.join(ell(x+16*k+i*32*k,y-30*k,12*k,8*k,50) for i in range(4))+rect(x-10*k,y-74*k,150*k,4*k,40)
    o+=man(760,640,130,35)+man(815,642,122,50,1)
    return o
S['museum']=s_museum
def s_mint():
    o=f'<defs><radialGradient id="f" cx=".22" cy=".62" r=".75"><stop offset="0" stop-color="{g(255)}"/><stop offset=".3" stop-color="{g(200)}"/><stop offset="1" stop-color="{g(40)}"/></radialGradient></defs><rect width="{W}" height="{Hh}" fill="url(#f)"/>'
    for i in range(9):o+=rect(0,i*62,W,3,60)
    o+=path('M120,640 v-250 a150,160 0 0 1 300,0 v250Z',70)+path('M165,640 v-220 a105,120 0 0 1 210,0 v220Z',250)+path('M200,640 C190,560 240,560 250,480 C290,540 350,560 340,640Z',255)+path('M220,640 C240,590 262,590 270,540 C300,590 310,600 316,640Z',150)+rect(90,640,370,24,110)
    o+=rect(760,520,170,200,75)+rect(740,500,210,26,130)+rect(810,440,70,62,170)+rect(858,440,22,62,80)+rect(826,372,38,68,190)+rect(850,372,14,68,90)
    o+=man(1010,720,360,40)+f'<path d="M985,470 L880,360 L846,330" stroke="{g(45)}" stroke-width="40" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M985,470 L1000,330 L900,230" stroke="{g(55)}" stroke-width="38" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M960,280 L850,190" stroke="{g(120)}" stroke-width="13"/>'+poly([(800,170),(850,130),(900,196),(850,236)],150)+man(610,720,330,55,1)
    for i in range(26):o+=ell(1160+(i*47)%330,690-(i*29)%52,24,9,220 if i%3 else 90)
    o+=rect(1180,420,320,14,70)+''.join(rect(1200+i*60,380-(i%3)*12,34,42+(i%3)*12,140) for i in range(5))
    return o
S['mint']=s_mint
def engrave(L,seed=1):
    """variable-width burin lines; direction bends with tone"""
    h,w=L.shape;y,x=np.mgrid[0:h,0:w].astype(float);G=nd.gaussian_filter(L,1.0);B=nd.gaussian_filter(L,16)
    tone=np.clip((1-G)*1.02,0,1)
    gx=nd.gaussian_filter(L,3,order=(0,1));gy=nd.gaussian_filter(L,3,order=(1,0));edge=np.clip(np.hypot(gx,gy)*16-.12,0,1)
    P1=6.2
    ph=(y+ (B-.5)*26 + 5*np.sin(x/170.+B*4))/P1*2*np.pi
    a=.5+.5*np.cos(ph);t1=np.clip((tone-.05)*1.0,0,1)
    l1=1/(1+np.exp(-(a-(1-t1*.80))*11))*(tone>.07)
    ph2=((x*.82+y*.57)+(B-.5)*22)/P1*2*np.pi;a2=.5+.5*np.cos(ph2);t2=np.clip((tone-.50)*1.7,0,1);l2=1/(1+np.exp(-(a2-(1-t2*.72))*11))*np.clip((tone-.48)*9,0,1)
    ink=np.clip(np.maximum(l1,l2)+edge*.75,0,1)
    v=np.minimum(np.minimum(x,w-x)/46,np.minimum(y,h-y)/30);n=nd.gaussian_filter(np.random.default_rng(seed).normal(size=(h,w)),14);n/=n.std()
    return ink*np.clip(v-.25+.18*n,0,1)
if __name__=='__main__':
    os.makedirs('plates',exist_ok=True);only=sys.argv[1:]
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page(viewport={'width':W,'height':Hh})
        for i,(k,f) in enumerate(S.items()):
            if only and k not in only:continue
            pg.set_content(f'<body style="margin:0;background:#fff"><svg width="{W}" height="{Hh}" viewBox="0 0 {W} {Hh}" style="display:block">{f()}</svg>')
            L=np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert('L'),float)/255
            ink=engrave(L,i);A=Image.fromarray((ink*255).astype('uint8'));z=Image.new('L',A.size,0)
            Image.merge('RGBA',(z,z,z,A)).save(f'plates/{k}.webp',quality=40,alpha_quality=70,method=6)
            I2=np.clip(1-L,0,1)**.85;I2=I2*.86+.06;A2=Image.fromarray((engrave(I2,i)*255).astype('uint8'));Image.merge('RGBA',(z,z,z,A2)).save(f'plates/{k}-light.webp',quality=40,alpha_quality=66,method=6)
        b.close()
