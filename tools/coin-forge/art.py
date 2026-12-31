"""Motif library: every function returns an SVG fragment (white = relief) in a -500..500 coin space."""
import json, math, os, random
ICONS=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'node_modules/@iconify-json/game-icons/icons.json')))['icons']
def ic(name,x=0,y=0,s=400,rot=0,flip=False,extra=''):
    b=ICONS[name]['body'];k=s/512
    return f'<g color="#fff" transform="translate({x},{y}) rotate({rot}) scale({-k if flip else k},{k}) translate(-256,-256)" {extra}>{b}</g>'
def P(d,**k):
    a=' '.join(f'{x.replace("_","-")}="{v}"' for x,v in k.items());return f'<path d="{d}" fill="#fff" {a}/>'
def L(d,w=8):return f'<path d="{d}" fill="none" stroke="#fff" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def C(x,y,r):return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="#fff"/>'
def ring(r,w,x=0,y=0):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#fff" stroke-width="{w}"/>'
def R(x,y,w,h,rx=0):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="#fff"/>'
def G(s,x=0,y=0,k=1,rot=0,flip=False):return f'<g transform="translate({x},{y}) rotate({rot}) scale({-k if flip else k},{k})">{s}</g>'
def dots(r,n,s,x=0,y=0):return ''.join(C(x+r*math.cos(2*math.pi*i/n),y+r*math.sin(2*math.pi*i/n),s) for i in range(n))
def T(t,x=0,y=0,s=80,f='Leg',w=700,a='middle',ls=0,extra=''):return f'<text x="{x}" y="{y}" font-family="{f}" font-size="{s}" font-weight="{w}" text-anchor="{a}" letter-spacing="{ls}" fill="#fff" stroke="#fff" stroke-width="{s*.035:.1f}" {extra}>{t}</text>'
def arc(t,r,a0,a1,s=70,f='Leg',w=700,inward=False):
    """letters from angle a0 to a1 (degrees, 0 = top, clockwise)"""
    n=len(t);o=''
    for i,c in enumerate(t):
        if c==' ':continue
        a=a0+(a1-a0)*(i/(max(n-1,1)));q=math.radians(a-90)
        x,y=r*math.cos(q),r*math.sin(q);rot=a+(180 if inward else 0)
        o+=f'<text transform="translate({x:.1f},{y:.1f}) rotate({rot:.1f})" y="{s*.36:.1f}" font-family="{f}" font-size="{s}" font-weight="{w}" text-anchor="middle" fill="#fff" stroke="#fff" stroke-width="{s*.035:.1f}">{c}</text>'
    return o
def spline(pts,n=14):
    p=[pts[0]]+list(pts)+[pts[-1]];o=[]
    for i in range(1,len(p)-2):
        a,b,c,d=p[i-1],p[i],p[i+1],p[i+2]
        for j in range(n):
            t=j/n;o.append(tuple(.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t**3) for k in range(len(b))))
    o.append(pts[-1]);return o
def tube(*pts):
    """pts: (x,y,r) — organic limb built of circles"""
    return ''.join(C(x,y,max(r,1)) for x,y,r in spline(pts,16))
def strands(paths,w=7):return ''.join(L(p,w) for p in paths)
def smooth(pts):
    q=spline(pts,8);return 'M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in q)

# ---------- profile head (faces right) ----------
FACE='M82,-160 C100,-120 108,-95 112,-66 C120,-40 140,-8 154,14 C160,26 148,34 124,36 C122,44 134,50 134,60 C132,66 120,66 118,68 C128,72 134,80 126,90 C118,96 112,98 114,104 C126,118 124,142 100,154 C78,160 52,156 34,146 C30,176 38,206 66,236 C20,268 -60,272 -104,250 C-92,206 -84,170 -88,130 C-150,90 -178,20 -172,-50 C-162,-140 -100,-200 -20,-206 C30,-208 66,-190 82,-160 Z'
EYE='M52,-34 C66,-50 88,-50 102,-38 C90,-24 68,-22 52,-34 Z'
def face_details():
    return [dict(s=P(EYE),H=.22,R=14),dict(s=L('M46,-58 C64,-76 90,-76 108,-62',11),H=.2,R=8),
            dict(s=C(82,-37,7),H=-.16,R=6),dict(s=L('M96,68 L120,67',6)+L('M126,30 C118,24 112,26 110,34',5),H=-.22,R=5),
            dict(s=L('M-34,-30 C-10,-46 6,-16 -10,8 C-18,22 -26,34 -30,34 C-40,14 -46,-14 -34,-30',10),H=.22,R=8)]
def hairlines(seed=1,style='waves',n=26):
    rnd=random.Random(seed);o=[]
    if style=='waves':
        for i in range(13):
            k=.34+i*.057;q=[]
            for j in range(15):
                t=math.radians(-38-(178+i*4)*j/14);w=1+.03*math.sin(j*1.9+i*1.3)
                q.append((-26+158*k*1.05*w*math.cos(t),-34+168*k*1.03*w*math.sin(t)))
            o.append(smooth(q))
    if style=='curls':
        for i in range(60):
            a=rnd.uniform(-math.pi*1.12,-.15);r=rnd.uniform(75,168);x,y=-22+r*math.cos(a),-34+r*math.sin(a);q=rnd.uniform(9,15)
            o.append(f'M{x-q:.0f},{y:.0f} a{q:.0f},{q:.0f} 0 1 1 {q*1.6:.0f},{q*.6:.0f}')
    return strands(o,6)
HAIR='M82,-160 C60,-140 40,-118 22,-96 C10,-76 4,-58 -4,-46 C-30,-50 -46,-30 -44,-4 C-42,20 -40,40 -52,66 C-66,96 -80,116 -88,130 C-150,90 -178,20 -172,-50 C-162,-140 -100,-200 -20,-206 C30,-208 66,-190 82,-160 Z'
BEARD='M-28,40 C-10,60 20,74 60,66 C84,56 104,48 120,46 C128,52 124,58 112,60 C100,64 98,72 112,74 C124,80 136,96 132,124 C140,160 118,196 84,198 C44,200 10,176 -8,140 C-26,110 -34,74 -28,40 Z'
def beardlines(seed=3,long=False):
    r=random.Random(seed);o=[]
    for i in range(24):
        x=r.uniform(-14,112);y=r.uniform(74,176);o.append(f'M{x:.0f},{y:.0f} q{r.uniform(4,14):.0f},{r.uniform(-8,8):.0f} {r.uniform(4,12):.0f},{r.uniform(18,32):.0f}')
    return strands(o,6)
def leaves(pts,s=26):
    o=''
    for x,y,a in pts:o+=f'<ellipse cx="0" cy="0" rx="{s}" ry="{s*.42:.1f}" fill="#fff" transform="translate({x},{y}) rotate({a})"/>'
    return o
WREATH=leaves([(74,-126,-60),(50,-108,-20),(56,-146,-70),(26,-92,-20),(30,-128,-60),(0,-76,-10),(4,-112,-50),(-26,-62,0),(-24,-98,-40),(-54,-46,10),(-54,-84,-30),(-82,-32,20),(-84,-70,-20),(-112,-16,30),(-114,-54,-10)],25)
RIBBON=L('M-140,0 C-168,24 -150,60 -176,96',13)+L('M-138,6 C-140,40 -120,70 -134,112',13)
DIADEM=L('M84,-134 C30,-96 -50,-50 -150,-14',17)
def head(kind='laureate',x=0,y=0,k=1,flip=False,hair='waves',beard=False,seed=1):
    g=lambda s:G(s,x,y,k,0,flip);o=[dict(s=g(P(FACE)),H=.62,R=70*k)]
    det=face_details()
    if kind=='attic':
        helm='M100,-128 C70,-116 40,-92 6,-84 C-20,-78 -40,-60 -62,-30 C-90,0 -110,60 -150,84 C-196,20 -200,-80 -160,-150 C-110,-222 0,-236 60,-196 C84,-178 96,-152 100,-128 Z'
        crest='M70,-196 C20,-262 -100,-262 -176,-176 C-226,-110 -222,0 -186,92 C-176,20 -190,-60 -158,-128 C-120,-206 -10,-226 60,-190 Z'
        loops=''.join(L(f'M{98-i*15},{-122+i*9} q-14,26 6,46',10) for i in range(9))
        o+=[dict(s=g(P(helm)),H=.34,R=60*k,over=1),dict(s=g(P(crest)),H=.24,R=26*k,over=1),
            dict(s=g(''.join(L(f'M{-40+150*math.cos(a):.0f},{-60+150*math.sin(a):.0f} L{-40+188*math.cos(a):.0f},{-60+188*math.sin(a):.0f}',6) for a in [math.radians(-300+i*6.5) for i in range(38)] )),H=-.13,R=5,clip=g(P(crest))),
            dict(s=g(leaves([(44,-150,-80),(18,-146,-80),(-8,-140,-80)],24)),H=.18,R=9*k),dict(s=g(L('M-60,-120 q-40,10 -46,50 q0,34 -34,40 M-104,-76 q-34,-6 -34,-32 M-104,-70 q10,30 34,24',9)),H=.18,R=7*k),
            dict(s=g(loops),H=.16,R=8*k),dict(s=g(C(-12,24,17)),H=.26,R=14*k),dict(s=g(L('M-20,196 C10,214 40,220 60,214',12)+dots(4,1,1)),H=.12,R=9)]
        det=[dict(d) for d in det[:4]]
        det[0]=dict(s=P('M44,-36 C62,-60 92,-58 108,-38 C92,-16 62,-14 44,-36 Z'),H=.24,R=13)
    elif kind=='corinthian':
        helm='M118,-150 C96,-120 60,-104 26,-76 C6,-58 -20,-50 -40,-24 C-60,10 -90,40 -128,56 C-180,10 -190,-80 -150,-146 C-104,-216 -10,-232 56,-210 C96,-196 116,-176 118,-150 Z'
        o+=[dict(s=g(P(helm)),H=.4,R=70*k,over=1),dict(s=g(L('M112,-146 C60,-160 10,-130 -10,-104 C-30,-80 -60,-50 -96,-44',10)),H=.16,R=8*k),dict(s=g(P('M66,-160 q-26,-6 -40,16 q24,8 40,-16')),H=-.2,R=9*k),
            dict(s=g(strands([f'M{-70+i*9},{20+i*2} q-26,50 -10,110 q6,30 -16,54' for i in range(-5,3)],9)),H=.16,R=8*k)]
        det=det[:4]
    elif kind=='lionskin':
        skin='M128,-128 C104,-118 80,-120 60,-104 C36,-84 20,-60 6,-40 C-6,-20 4,10 -2,40 C-10,80 -6,110 4,136 C30,160 30,200 6,214 C-30,236 -90,236 -120,190 C-170,120 -196,20 -176,-70 C-160,-160 -90,-222 -10,-226 C40,-228 110,-210 134,-176 C146,-156 142,-140 128,-128 Z'
        r=random.Random(5);mane=[]
        for i in range(46):
            t=r.uniform(0,1);xx=-150+90*r.random()+30*t;yy=-150+330*t;mane.append(f'M{xx:.0f},{yy:.0f} q{-10+r.uniform(-8,8):.0f},20 {-22+r.uniform(-10,10):.0f},{r.uniform(28,44):.0f}')
        o+=[dict(s=g(P(skin)),H=.36,R=52*k,over=1),dict(s=g(strands(mane,7)),H=-.17,R=6),dict(s=g(P('M40,-168 C52,-184 74,-182 84,-170 C70,-158 52,-156 40,-168 Z')),H=.2,R=9*k),dict(s=g(L('M112,-196 q14,18 -4,30 M56,-112 L70,-132 L84,-116 L98,-134 L114,-120',8)),H=-.2,R=6),
            dict(s=g(P('M-50,-196 C-70,-226 -40,-240 -16,-214 C-14,-196 -30,-184 -50,-196')),H=.26,R=14*k),dict(s=g(tube((10,150,20),(40,190,17),(70,210,15))+tube((40,176,8),(66,190,7))),H=.22,R=13*k)]
        det=det[:4]
    else:
        o+=[dict(s=g(P(HAIR)),H=.16,R=26*k,over=1),dict(s=g(hairlines(seed,hair)),H=-.15,R=6,clip=g(P(HAIR)))]
        if beard:o+=[dict(s=g(P(BEARD)),H=.14,R=22*k,over=1),dict(s=g(beardlines(seed)),H=-.15,R=6)]
        if kind=='laureate':o+=[dict(s=g(WREATH),H=.2,R=10*k,over=.6),dict(s=g(RIBBON),H=.18,R=7*k)]
        if kind=='diadem':o+=[dict(s=g(DIADEM),H=.17,R=9*k,over=.6),dict(s=g(RIBBON),H=.18,R=7*k)]
    for d in det:o.append(dict(d,s=g(d['s'])))
    return o

# ---------- frontal figures ----------
def folds(paths,w=8):return strands(paths,w)
def christ_bust(x=0,y=0,k=1,cross_in_halo=True,beard=True):
    g=lambda s:G(s,x,y,k);o=[]
    o+=[dict(s=g(ring(190,12,0,-90)),H=.22,R=8*k)]
    if cross_in_halo:o+=[dict(s=g(R(-22,-272,44,70)+R(-182,-112,64,44)+R(118,-112,64,44)),H=.18,R=12*k),dict(s=g(C(0,-236,8)+C(-152,-90,8)+C(152,-90,8)),H=-.1,R=6)]
    body='M-250,330 C-246,200 -190,120 -84,84 L84,84 C190,120 246,200 250,330 Z'
    o+=[dict(s=g(P(body)),H=.42,R=60*k),dict(s=g(folds(['M-200,300 C-190,200 -130,140 -60,110','M-160,320 C-150,230 -100,170 -30,130','M-116,326 C-100,250 -60,190 0,150','M200,300 C196,220 160,160 100,120','M160,320 C160,250 120,190 66,140','M-60,330 C-50,270 -20,220 10,190'],9)),H=-.16,R=7)]
    hair='M0,-226 C-84,-228 -122,-168 -116,-90 C-112,-20 -124,30 -96,76 L96,76 C124,30 112,-20 116,-90 C122,-168 84,-228 0,-226 Z'
    o+=[dict(s=g(P(hair)),H=.4,R=60*k,over=1),dict(s=g(strands([f'M{s*(18+i*13)},{-214+i*7} C{s*(70+i*9)},{-170} {s*(66+i*9)},{-40} {s*(62+i*8)},{66}' for s in(-1,1) for i in range(5)],6)),H=-.13,R=5)]
    face='M0,-176 C-58,-176 -74,-130 -70,-80 C-66,-20 -34,52 0,56 C34,52 66,-20 70,-80 C74,-130 58,-176 0,-176 Z'
    o+=[dict(s=g(P(face)),H=.3,R=46*k,over=1)]
    if beard:o+=[dict(s=g(P('M-58,-28 C-40,-14 -30,-22 0,-24 C30,-22 40,-14 58,-28 C54,40 26,92 0,98 C-26,92 -54,40 -58,-28 Z')),H=.12,R=18*k,over=.7),dict(s=g(strands([f'M{i*11},-6 q{i*2},40 {-i*3},{80-abs(i)*12}' for i in range(-4,5)],5)+L('M-18,-2 L18,-2',7)),H=-.14,R=5)]
    o+=[dict(s=g(P('M-9,-112 L9,-112 L16,-46 L-16,-46 Z')),H=.16,R=11*k),dict(s=g(P('M-54,-98 q18,-18 36,0 q-18,14 -36,0')+P('M54,-98 q-18,-18 -36,0 q18,14 36,0')),H=.18,R=9*k),dict(s=g(L('M-60,-118 q24,-18 44,-2 M60,-118 q-24,-18 -44,-2',8)),H=.14,R=6*k),dict(s=g(C(-36,-98,5)+C(36,-98,5)),H=-.14,R=5)]
    return o
def gospel_hand(x=0,y=0,k=1):
    g=lambda s:G(s,x,y,k)
    return [dict(s=g(P('M70,150 L206,130 L222,310 L86,326 Z')),H=.3,R=16*k,over=1),dict(s=g(L('M88,168 L190,152 L204,294 L102,308 Z',7)+''.join(C(120+i*30,190+j*48-i*3,8) for i in range(3) for j in range(3))),H=.12,R=6*k),
            dict(s=g(tube((-160,300,38),(-140,230,32),(-120,190,26))+tube((-128,180,11),(-134,130,10),(-132,96,8))+tube((-112,178,11),(-114,130,10),(-112,90,8))+tube((-98,190,10),(-88,160,9),(-98,140,8))),H=.34,R=22*k,over=1)]
def emperor_bust(x=0,y=0,k=1,beard=False,globe=True):
    g=lambda s:G(s,x,y,k);body='M-230,330 C-226,200 -170,110 -70,84 L70,84 C170,110 226,200 230,330 Z'
    o=[dict(s=g(P(body)),H=.42,R=60*k),dict(s=g(folds(['M-190,300 C-170,200 -100,130 0,120','M190,300 C170,200 100,130 0,120','M-120,320 C-100,240 -50,190 0,176','M120,320 C100,240 50,190 0,176','M0,176 L0,320','M-26,190 L-26,320','M26,190 L26,320'],9)),H=-.16,R=7),
       dict(s=g(P('M0,-170 C-70,-170 -92,-120 -88,-60 C-84,20 -44,78 0,82 C44,78 84,20 88,-60 C92,-120 70,-170 0,-170 Z')),H=.42,R=60*k,over=1),
       dict(s=g(P('M-100,-120 C-60,-140 60,-140 100,-120 L104,-190 C60,-214 -60,-214 -104,-190 Z')),H=.24,R=22*k,over=1),
       dict(s=g(''.join(C(-88+i*22,-152-6*math.cos((i-4)/4*1.5),7) for i in range(9))+R(-8,-270,16,62)+R(-26,-252,52,15)),H=.14,R=7*k),
       dict(s=g(tube((-100,-110,8),(-112,-40,7),(-108,20,7))+tube((100,-110,8),(112,-40,7),(108,20,7))+C(-108,34,12)+C(108,34,12)),H=.2,R=8*k),
       dict(s=g(P('M-10,-86 L10,-86 L18,-10 L-18,-10 Z')),H=.16,R=11*k),dict(s=g(P('M-60,-70 q20,-20 40,0 q-20,16 -40,0')+P('M60,-70 q-20,-20 -40,0 q20,16 40,0')),H=.18,R=9*k),dict(s=g(L('M-20,26 L20,26',7)+C(-40,-70,5)+C(40,-70,5)),H=-.14,R=5)]
    if globe:o+=[dict(s=g(C(-170,170,52)),H=.4,R=50*k,over=1),dict(s=g(R(-178,44,16,80)+R(-200,66,60,16)),H=.24,R=9*k)]
    return o
def standing(x=0,y=0,k=1,halo=False,crown=True,beard=True,loros=True,cross=None,arm='r',halocross=False):
    """full-length robed frontal figure, ~640 high, feet at y=+300"""
    g=lambda s:G(s,x,y,k);o=[]
    if halo:o+=[dict(s=g(ring(74,9,0,-250)),H=.2,R=7*k)]
    if halocross:o+=[dict(s=g(R(-7,-322,14,30)+R(-72,-257,28,14)+R(44,-257,28,14)),H=.18,R=7*k)]
    o+=[dict(s=g(P('M-60,-176 C-96,-160 -108,-60 -104,40 C-104,140 -112,230 -124,296 L124,296 C112,230 104,140 104,40 C108,-60 96,-160 60,-176 Z')),H=.4,R=50*k,over=1)]
    if loros:
        o+=[dict(s=g(R(-26,-170,52,466)),H=.12,R=12*k),dict(s=g(''.join(C(dx,-150+i*34,6) for i in range(13) for dx in(-14,14))),H=.12,R=5*k),dict(s=g(L('M-100,70 C-40,100 40,60 104,10',20)),H=.16,R=9*k),dict(s=g(L('M-106,288 L106,288',12)),H=.12,R=6*k),
            dict(s=g(folds(['M-70,-100 L-82,280','M-50,-120 L-54,280','M70,-100 L82,280','M50,-120 L54,280'],6)),H=-.12,R=5)]
    else:o+=[dict(s=g(folds(['M-70,-120 C-60,20 -80,160 -86,280','M-40,-150 C-20,0 -40,150 -46,286','M-6,-60 C20,60 0,180 0,286','M36,-150 C50,0 40,150 44,286','M70,-120 C80,20 78,160 86,280','M-96,-20 C-40,40 40,30 98,-40','M-98,20 C-40,80 40,70 100,0'],8)),H=-.15,R=6)]
    o+=[dict(s=g(tube((-30,300,18),(-36,316,20))+tube((30,300,18),(36,316,20))),H=.3,R=16*k)]
    o+=[dict(s=g(f'<ellipse cx="0" cy="-246" rx="42" ry="54" fill="#fff"/>'),H=.4,R=36*k,over=1),dict(s=g(C(-16,-256,5)+C(16,-256,5)+L('M-10,-222 L10,-222',5)),H=-.16,R=4),dict(s=g(L('M0,-256 L0,-236',6)),H=.12,R=4*k)]
    if beard:o+=[dict(s=g(P('M-36,-232 C-20,-222 20,-222 36,-232 C34,-190 14,-170 0,-168 C-14,-170 -34,-190 -36,-232Z')),H=.14,R=12*k),dict(s=g(L('M-10,-216 L10,-216',5)),H=-.16,R=4)]
    if crown:o+=[dict(s=g(P('M-46,-274 C-20,-286 20,-286 46,-274 L46,-306 C20,-320 -20,-320 -46,-306Z')),H=.24,R=12*k,over=1),dict(s=g(R(-5,-350,10,38)+R(-16,-340,32,9)+C(-50,-262,7)+C(50,-262,7)+C(-52,-242,7)+C(52,-242,7)),H=.2,R=6*k)]
    else:o+=[dict(s=g(P('M0,-306 C-44,-306 -56,-270 -52,-236 L-40,-226 C-42,-262 -30,-280 0,-280 C30,-280 42,-262 40,-226 L52,-236 C56,-270 44,-306 0,-306Z')),H=.16,R=10*k)]
    return o
def arm_out(x,y,k,side,hx,hy):
    s=1 if side=='r' else -1
    return [dict(s=G(tube((s*60,-140,28),(s*(60+hx)/2+s*10,(-140+hy)/2+26,24),(s*hx,hy,14)),x,y,k),H=.36,R=22*k,over=1)]
def staff(x,y0,y1,w=11,top='cross',s=44):
    o=L(f'M{x},{y0} L{x},{y1}',w)
    if top=='cross':o+=L(f'M{x-s/2},{y0+s*.7} L{x+s/2},{y0+s*.7}',w)+C(x-s/2,y0+s*.7,w*.7)+C(x+s/2,y0+s*.7,w*.7)+C(x,y0,w*.7)
    if top=='patri':o+=L(f'M{x-s/2},{y0+s*.6} L{x+s/2},{y0+s*.6} M{x-s*.75},{y0+s*1.3} L{x+s*.75},{y0+s*1.3}',w)
    if top=='labarum':o+=R(x-s*.6,y0,s*1.2,s*1.2,4)
    if top=='flag':o+=P(f'M{x},{y0} L{x+s*1.5},{y0+s*.3} L{x},{y0+s*1.2}Z')
    if top=='ball':o+=C(x,y0,w*1.5)
    return o
def enthroned(x=0,y=0,k=1,halo=True):
    """Christ enthroned facing"""
    g=lambda s:G(s,x,y,k)
    o=[dict(s=g(R(-190,-150,26,440,8)+R(164,-150,26,440,8)+R(-190,120,380,30)+L('M-177,-150 L177,-150',16)+C(-177,-168,18)+C(177,-168,18)),H=.2,R=12*k),dict(s=g(''.join(C(sx,-110+i*36,7) for i in range(11) for sx in(-177,177))),H=.14,R=6*k)]
    body='M-64,-160 C-120,-140 -140,-40 -136,60 C-150,110 -140,200 -116,290 L116,290 C140,200 150,110 136,60 C140,-40 120,-140 64,-160Z'
    o+=[dict(s=g(P(body)),H=.42,R=54*k,over=1),dict(s=g(tube((-96,96,50),(-84,180,42),(-72,280,36))+tube((96,96,50),(84,180,42),(72,280,36))),H=.2,R=40*k,over=.7),
        dict(s=g(folds(['M-90,-90 C-60,-20 -90,40 -110,80','M-50,-130 C-10,-40 -30,30 -50,80','M0,-100 C30,-10 20,60 0,130','M60,-120 C60,-30 50,20 80,70','M-90,110 C-70,170 -80,230 -84,280','M-50,110 C-20,170 -30,230 -40,284','M50,110 C30,170 40,230 50,284','M90,110 C90,170 90,230 90,280','M-30,150 C0,180 10,180 30,150','M-20,210 C0,236 10,236 22,210'],8)),H=-.15,R=6)]
    o+=[dict(s=g(ring(84,10,0,-236)),H=.2,R=7*k),dict(s=g(R(-8,-316,16,34)+R(-80,-244,30,16)+R(50,-244,30,16)),H=.18,R=7*k),dict(s=g('<ellipse cx="0" cy="-232" rx="50" ry="62" fill="#fff"/>'),H=.4,R=42*k,over=1),dict(s=g(P('M-42,-216 C-20,-206 20,-206 42,-216 C38,-168 14,-146 0,-144 C-14,-146 -38,-168 -42,-216Z')),H=.14,R=12*k),dict(s=g(C(-18,-244,6)+C(18,-244,6)+L('M-11,-196 L11,-196',5)),H=-.16,R=4),
        dict(s=g(P('M30,-60 L104,-74 L114,24 L40,34Z')),H=.3,R=12*k,over=1),dict(s=g(tube((-90,-40,24),(-70,-10,20),(-50,-50,14))+tube((-52,-54,8),(-52,-92,6))+tube((-40,-52,8),(-38,-86,6))),H=.3,R=14*k,over=1)]
    return o

# ---------- animals / things ----------
def horse(pose='walk'):
    body=tube((-130,-10,62),(-60,0,62),(30,-6,64),(100,-20,58))+tube((90,-50,52),(140,-120,40),(172,-190,32))+tube((165,-196,32),(205,-176,24),(244,-146,17))+P('M150,-214 L166,-252 L182,-212Z')
    if pose=='gallop':legs=tube((104,20,32),(170,50,19),(170,110,12),(196,126,13))+tube((80,20,30),(130,90,18),(190,120,11),(214,110,12))+tube((-140,10,42),(-170,80,22),(-140,150,13),(-120,190,13))+tube((-120,20,40),(-200,90,20),(-226,150,12),(-250,170,13))
    else:legs=tube((104,20,34),(110,110,18),(106,190,12),(122,204,14))+tube((76,30,30),(140,90,18),(130,160,12),(146,172,13))+tube((-140,10,44),(-160,100,22),(-140,190,13),(-122,204,14))+tube((-110,20,40),(-110,110,20),(-86,190,12),(-70,204,14))
    tail=tube((-186,-30,16),(-226,10,17),(-230,80,14),(-214,130,6))
    mane=strands([f'M{128+i*7},{-100-i*17} q-30,-4 -44,22' for i in range(8)],9)
    return body,legs,tail,mane
def pegasus(x,y,k,flip=False):
    b,l,t,m=horse('gallop');g=lambda s:G(s,x,y,k,-6,flip)
    wing=P('M60,-30 C40,-90 0,-140 -30,-230 C-60,-190 -90,-210 -90,-240 C-120,-200 -150,-200 -160,-220 C-170,-180 -190,-170 -206,-180 C-200,-140 -210,-120 -226,-110 C-180,-60 -90,0 10,20 C40,20 60,0 60,-30Z')
    return [dict(s=g(l+t),H=.34,R=24*k),dict(s=g(b),H=.5,R=56*k,over=1),dict(s=g(m),H=.14,R=7*k),dict(s=g(wing),H=.26,R=22*k,over=1),dict(s=g(strands(['M40,-10 C0,-60 -30,-130 -44,-190','M20,0 C-30,-60 -70,-130 -96,-196','M0,6 C-60,-50 -110,-120 -146,-180','M-20,8 C-80,-40 -140,-100 -186,-146','M-40,0 C-100,-30 -150,-70 -196,-104','M44,-26 C-10,-40 -60,-30 -110,-44'],8)),H=-.16,R=6),dict(s=g(C(206,-184,5)),H=-.2,R=5)]
def rider(x,y,k,flip=False,cape=True,spear=False,pose='walk'):
    b,l,t,m=horse(pose);g=lambda s:G(s,x,y,k,0,flip)
    man=tube((0,-60,36),(6,-130,34),(14,-180,28))+tube((14,-226,28),(18,-236,28))
    leg=tube((-4,-50,30),(50,-10,24),(40,60,17),(62,84,12))
    arm=tube((14,-170,20),(60,-130,16),(104,-136,12))
    o=[dict(s=g(l+t),H=.34,R=24*k),dict(s=g(b),H=.48,R=56*k,over=1),dict(s=g(m),H=.14,R=7*k)]
    if cape:o+=[dict(s=g(tube((0,-190,22),(-70,-170,28),(-130,-130,18),(-180,-130,6))),H=.26,R=18*k)]
    o+=[dict(s=g(man),H=.42,R=30*k,over=1),dict(s=g(leg+arm),H=.32,R=20*k,over=1)]
    if spear:o+=[dict(s=g(L('M-90,-220 L250,60',10)),H=.24,R=6*k)]
    return o
def ox(x,y,k,flip=False):
    g=lambda s:G(s,x,y,k,0,flip)
    b=tube((-150,0,70),(-40,8,72),(70,-10,78),(120,-40,70))+tube((120,-40,62),(180,-40,48),(214,-20,36),(236,20,26))
    l=tube((96,40,36),(104,120,20),(100,190,15),(112,200,18))+tube((60,50,30),(56,130,18),(50,196,16))+tube((-160,30,46),(-170,120,22),(-156,192,15),(-144,200,18))+tube((-120,40,40),(-116,130,20),(-104,196,16))
    return [dict(s=g(l),H=.34,R=24*k),dict(s=g(b),H=.5,R=60*k,over=1),dict(s=g(tube((200,-66,12),(236,-110,10),(222,-150,4))+tube((186,-70,12),(176,-120,10),(150,-140,4))+tube((-216,-20,10),(-240,60,9),(-232,120,12))),H=.3,R=9*k),dict(s=g(C(206,-24,7)+L('M130,-90 C150,-40 150,10 130,50',8)+L('M20,60 C60,90 100,80 130,46',7)),H=-.16,R=6)]
def owl(x,y,k):
    g=lambda s:G(s,x,y,k)
    return [dict(s=g(tube((-10,120,20),(-10,196,13))+tube((34,120,20),(36,196,13))+L('M-34,206 L20,206 M12,208 L70,206',15)),H=.3,R=12*k),
      dict(s=g(P('M60,-90 C96,-10 100,80 52,140 C10,176 -60,190 -146,236 C-150,170 -140,60 -104,-20 C-90,-60 -80,-90 -60,-110Z')),H=.5,R=66*k),
      dict(s=g('<ellipse cx="6" cy="-128" rx="104" ry="90" fill="#fff"/>'),H=.46,R=60*k,over=1),
      dict(s=g(C(-36,-134,38)+C(46,-134,38)),H=.12,R=20*k),dict(s=g(ring(38,7,-36,-134)+ring(38,7,46,-134)+C(-36,-134,12)+C(46,-134,12)),H=-.17,R=6),dict(s=g(P('M-8,-128 L18,-128 L5,-84Z')),H=.24,R=9*k),
      dict(s=g(P('M-104,-20 C-60,-30 -20,20 -30,90 C-50,140 -110,180 -146,236 C-150,170 -140,60 -104,-20Z')),H=.16,R=22*k,over=.8),dict(s=g(strands([f'M{-96+i*10},{20+i*22} C{-80+i*8},{70+i*18} {-110+i*4},{130+i*12} {-138+i*3},{196+i*4}' for i in range(5)],7)),H=-.16,R=6),
      dict(s=g(''.join(C(-6+i*20+(j%2)*10,-24+j*24,6) for i in range(4) for j in range(6))+''.join(C(-60+i*18,-190+abs(i-3.5)*6,5) for i in range(8))),H=.12,R=5*k)]
def prow():
    return [dict(s=P('M-330,60 L170,60 C240,60 290,30 330,-40 C330,60 300,150 220,180 L-330,180Z'),H=.4,R=50),dict(s=P('M200,60 C220,-20 230,-110 190,-170 C250,-160 280,-90 262,60Z'),H=.34,R=26,over=1),dict(s=R(-330,20,470,38,6)+R(-250,-70,190,90,6),H=.3,R=18,over=1),dict(s=L('M-330,96 L230,96 M-330,136 L240,136',10),H=-.18,R=8),dict(s=P('M220,120 L390,110 L390,136 L330,140 L390,150 L390,172 L220,176Z'),H=.3,R=14,over=1),dict(s=C(212,20,16),H=.2,R=12)]
def gorgon(k=1):
    r=random.Random(9);h=[]
    for i in range(17):
        a=math.radians(-205+i*230/16);x,y=170*math.cos(a),-10+170*math.sin(a);X,Y=268*math.cos(a+.12),-10+268*math.sin(a+.12);h.append(tube((x,y,24),((x+X)/2+14*math.sin(i*2),(y+Y)/2,20),(X,Y,17)))
    g=lambda s:G(s,0,0,k)
    return [dict(s=g(''.join(h)),H=.34,R=20*k),dict(s=g(P('M0,-190 C-140,-190 -196,-90 -180,20 C-166,140 -90,210 0,214 C90,210 166,140 180,20 C196,-90 140,-190 0,-190Z')),H=.5,R=90*k,over=1),
      dict(s=g(''.join(C(-140+i*28,-124-34*math.cos((i-5)/5*1.4),15) for i in range(11))),H=.2,R=11*k),dict(s=g('<ellipse cx="-72" cy="-30" rx="44" ry="28" fill="#fff"/><ellipse cx="72" cy="-30" rx="44" ry="28" fill="#fff"/>'),H=.22,R=18*k),dict(s=g(ring(12,6,-72,-30)+ring(12,6,72,-30)+L('M-126,-70 q50,-30 96,0 M126,-70 q-50,-30 -96,0',11)),H=-.16,R=6),
      dict(s=g(P('M-18,-50 L18,-50 L46,44 C20,60 -20,60 -46,44Z')),H=.26,R=22*k),dict(s=g(P('M-112,84 C-60,66 60,66 112,84 C96,140 60,150 0,150 C-60,150 -96,140 -112,84Z')),H=-.24,R=14*k),dict(s=g(P('M-36,112 C-36,196 -20,220 0,222 C20,220 36,196 36,112Z')),H=.3,R=18*k),dict(s=g(''.join(R(-96+i*22,86,17,20,4) for i in range(9))+P('M-70,140 l10,-34 l12,34Z M70,140 l-10,-34 l-12,34Z')),H=.2,R=6*k),dict(s=g(L('M0,130 L0,210',6)),H=-.1,R=5)]
def triskeles():
    leg=tube((0,0,36),(90,-60,56),(190,-90,44))+tube((190,-90,42),(210,10,40),(180,100,24))+tube((180,100,24),(220,130,20),(258,128,12))
    return [dict(s=''.join(G(leg,rot=a) for a in(0,120,240))+C(0,0,54),H=.5,R=44),dict(s=ring(20,8),H=-.15,R=6)]
def bee():
    g='';
    wing=lambda s:P(f'M{s*40},-70 C{s*120},-150 {s*230},-120 {s*250},-30 C{s*250},30 {s*200},90 {s*120},110 C{s*90},40 {s*60},-20 {s*40},-70Z')
    return [dict(s=wing(1)+wing(-1),H=.24,R=30),dict(s=strands([f'M{s*50},-60 C{s*120},-90 {s*190},-70 {s*230},-20' for s in(1,-1)]+[f'M{s*56},-40 C{s*110},-30 {s*170},20 {s*180},70' for s in(1,-1)]+[f'M{s*52},-20 C{s*90},10 {s*130},60 {s*130},96' for s in(1,-1)],8),H=.12,R=6),
      dict(s='<ellipse cx="0" cy="-70" rx="62" ry="76" fill="#fff"/><ellipse cx="0" cy="110" rx="70" ry="140" fill="#fff"/>',H=.5,R=60,over=1),dict(s='<ellipse cx="0" cy="-168" rx="56" ry="44" fill="#fff"/>',H=.42,R=40,over=1),
      dict(s=strands([f'M-70,{40+i*36} Q0,{66+i*36} 70,{40+i*36}' for i in range(6)],11),H=-.17,R=8),dict(s=L('M-24,-204 C-40,-250 -70,-262 -96,-256 M24,-204 C40,-250 70,-262 96,-256',10)+L('M-50,-120 C-96,-140 -120,-180 -118,-206 M50,-120 C96,-140 120,-180 118,-206 M-56,40 C-110,120 -110,170 -96,206 M56,40 C110,120 110,170 96,206',11),H=.24,R=7),dict(s=C(-36,-172,15)+C(36,-172,15),H=.16,R=12)]
def lily(k=1,y=0):
    g=lambda s:G(s,0,y,k)
    return [dict(s=g(P('M0,-300 C-50,-220 -66,-150 -50,-70 C-40,-20 -26,20 -22,60 L22,60 C26,20 40,-20 50,-70 C66,-150 50,-220 0,-300Z')),H=.46,R=40*k),
      dict(s=g(''.join(P(f'M{s*28},60 C{s*50},-30 {s*90},-150 {s*190},-170 C{s*270},-176 {s*290},-90 {s*230},-60 C{s*250},-110 {s*200},-124 {s*160},-90 C{s*110},-50 {s*90},20 {s*70},60Z') for s in(1,-1))),H=.42,R=32*k),
      dict(s=g(''.join(P(f'M{s*26},96 C{s*40},150 {s*80},200 {s*140},180 C{s*170},160 {s*150},130 {s*130},140 C{s*110},150 {s*84},130 {s*70},96Z') for s in(1,-1))+P('M-24,96 L24,96 L30,170 L0,250 L-30,170Z')),H=.4,R=24*k),
      dict(s=g(''.join(L(f'M{s*48},40 C{s*70},-60 {s*80},-160 {s*110},-240',9)+tube((s*110,-240,9),(s*116,-262,18),(s*124,-290,8)) for s in(1,-1))),H=.24,R=9*k),dict(s=g(R(-84,60,168,36,10)),H=.5,R=16*k,over=1),dict(s=g(L('M0,-240 L0,40',8)),H=-.12,R=6)]
def lion_shield(x=0,y=0,k=1):
    """rampant lion, original drawing"""
    g=lambda s:G(s,x,y,k)
    lion=tube((-6,96,40),(-14,30,42),(0,-50,46),(16,-96,44))+tube((16,-120,40),(20,-146,38))+tube((44,-136,22),(66,-128,17))
    limbs=tube((30,-70,22),(80,-84,16),(116,-112,14))+tube((26,-30,20),(84,-26,15),(120,-46,14))+tube((-10,100,34),(40,130,20),(30,190,13),(62,200,13))+tube((-30,110,30),(-60,160,18),(-70,206,14),(-40,212,12))
    tail=tube((-40,90,12),(-100,70,11),(-110,0,10),(-80,-50,10),(-110,-100,16))
    return [dict(s=g(tail+limbs),H=.32,R=16*k),dict(s=g(lion),H=.46,R=40*k,over=1),dict(s=g(strands([f'M{-20+8*i},{-160+i*2} q-20,30 {-14+i*3},{50+i*6}' for i in range(7)],6)+C(34,-150,5)),H=-.15,R=5),dict(s=g(P('M-22,-184 L-26,-222 L-6,-200 L10,-226 L24,-200 L46,-218 L38,-182Z')),H=.26,R=8*k)]
def wreath(r=330,n=15,s=46,gap=20,fruit=True):
    o='';f=''
    for sd in(1,-1):
        for i in range(n):
            a=180-sd*0+sd*0;ang=math.radians(90+sd*(gap*.5+i*(160-gap)/n))
            x,y=r*math.cos(ang),r*math.sin(ang);d=math.degrees(ang)+ (sd*90)
            for off,q in((-26,-28),(26,28)):
                xx,yy=(r+off)*math.cos(ang),(r+off)*math.sin(ang)
                o+=f'<ellipse rx="{s}" ry="{s*.36:.0f}" fill="#fff" transform="translate({xx:.0f},{yy:.0f}) rotate({d+q*sd:.0f})"/>'
            if fruit and i%3==1:f+=C((r-52)*math.cos(ang+.05),(r-52)*math.sin(ang+.05),9)
    stem=f'<path d="M{r*math.cos(math.radians(95)):.0f},{r*math.sin(math.radians(95)):.0f} A{r},{r} 0 0 1 {r*math.cos(math.radians(245)):.0f},{r*math.sin(math.radians(245)):.0f}" fill="none" stroke="#fff" stroke-width="9"/><path d="M{r*math.cos(math.radians(85)):.0f},{r*math.sin(math.radians(85)):.0f} A{r},{r} 0 0 0 {r*math.cos(math.radians(-65)):.0f},{r*math.sin(math.radians(-65)):.0f}" fill="none" stroke="#fff" stroke-width="9"/>'
    return [dict(s=stem,H=.14,R=6),dict(s=o,H=.26,R=14),dict(s=f+L(f'M-40,{r+30} Q0,{r-14} 40,{r+30} M-46,{r-26} Q0,{r+14} 46,{r-26}',12),H=.24,R=8)]
def cross_pattee(k=1):return P(f'M-16,-16 L-46,-150 L46,-150 L16,-16 L150,-46 L150,46 L16,16 L46,150 L-46,150 L-16,16 L-150,46 L-150,-46Z',transform=f'scale({k})')
