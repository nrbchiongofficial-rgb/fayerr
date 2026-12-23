from lib3d import *
import random,json
which,mode=sys.argv[1],sys.argv[2];F=mode=='final'
W,H=(1254,1035) if F else (498,411);SP=48 if F else 14;SPR=1 if F else .45;ONLY=set(sys.argv[3].split(',')) if len(sys.argv)>3 else None
R=random.Random(3);META={}
def sp(n,w,h,spp=None,**k):
    if ONLY is None or n in ONLY:shoot(n,int(w),int(h),spp or SP,**k)
WHITE=lambda r=.35:mat('white',(236,239,240),r,coat=.3)
STEEL=lambda r=.28:mat('steel',(176,182,188),r,1)
CR=.0145
def coin(x,y,z,m,j=.0006):return cyl(CR,.0021,(x+R.uniform(-j,j),y+R.uniform(-j,j),z),m,bev=.0003,v=48)
if which=='A':
    s=reset('autoshop_01',1.35,200);w=WHITE();nv=mat('nv',NAVY,.35,coat=.5);gr=mat('gr',GREEN,.35,coat=.5);st=STEEL();dk=mat('dk',(24,27,32),.6);fl=mat('fl',(120,126,130),.45,.7,bump=60)
    Z=.78;OW=2.16;OH=2.12
    box((.16,.1,2.5),(-OW/2-.08,0,Z+1.13),w,.02);box((.16,.1,2.5),(OW/2+.08,0,Z+1.13),w,.02);box((OW+.32,.1,.32),(0,0,Z+OH+.16),w,.02);box((OW+.32,.12,.14),(0,0,Z-.07),w,.015)
    box((OW+.36,4.4,.05),(0,2.2,Z-.02),fl,0);[box((.04,4.4,OH+.2),(x,2.2,Z+OH/2),w,0) for x in(-OW/2-.05,OW/2+.05)];box((OW+.2,.04,OH+.2),(0,4.4,Z+OH/2),w,0);box((OW+.2,4.4,.04),(0,2.2,Z+OH+.08),w,0)
    [box((.07,3.6,.02),(x,2.2,Z+OH+.05),emat((255,250,240),9),0) for x in(-.55,.55)]
    box((OW+.5,.34,.1),(0,-.2,Z-.24),mat('bump',(30,34,40),.5,.6),.02);box((OW+.36,.05,.03),(0,-.36,Z-.18),gr,.005)
    for x in(-1,1):
        box((.1,.04,.26),(x*(OW/2+.08),-.06,Z+.28),mat('tl',(190,16,14),.15,coat=1),.02);box((.1,.04,.1),(x*(OW/2+.08),-.06,Z+.52),mat('am',(240,140,20),.15,coat=1),.02)
        cyl(.42,.26,(x*.98,1.3,.42),mat('ty',(16,17,19),.8),(0,90,0),.03)
    plane(.62,.253,(0,-.056,Z+OH+.165),mat('lg',(255,255,255),.4,img='logo',alpha=True),(90,0,0))
    # stock
    navy=(.62,1.05,.42);H1=(.62,1.1,.34)
    for x,rz in((-.78,90),(.78,-90)):
        for y in(.75,1.75,2.75):
            asset('worn_metal_rack',(x,y,Z),(0,0,rz),1.0,tint=(.5,.12,1.25))
            for lv in(.5,.97,1.43,1.92):
                for k in range(4):
                    a=R.choice(['metal_toolbox','plastic_crate_01','Drill_01','Drill_01','spray_paint_bottles','measuring_tape_01','cardboard_box_01','metal_toolbox']);
                    if lv>1.8 and a in('cardboard_box_01',):a='metal_toolbox'
                    sc={'Drill_01':1.25,'cardboard_box_01':.62,'metal_toolbox':.78,'plastic_crate_01':.8}.get(a,1.2)
                    asset(a,(x-.02*x,y-.34+k*.23,Z+lv-.02),(0,0,(-90 if x<0 else 90)*-1+R.uniform(-14,14)+(0 if a!='Drill_01' else 90)),sc,tint={'metal_toolbox':(.56,1.5,.7),'plastic_crate_01':(.86,1.25,1.3)}.get(a))
    for i,(x,z) in enumerate([(-.34,0),(.34,0)]):
        for k in range(1):
            c=asset('metal_tool_chest',(x,3.2,Z+.42),(0,0,0),1.0,tint=(.11,1.0,.75));box((.68,.42,.42),(x,3.2,Z+.21),nv,.01)
            for d in range(3):box((.62,.02,.022),(x,2.985,Z+.1+d*.12),st,.004)
    asset('metal_toolbox',(-.22,.42,Z),(0,0,18),1.05,tint=(.56,1.5,.7));asset('Drill_01',(.2,.36,Z),(0,0,-160),1.25);asset('cardboard_box_01',(.42,1.2,Z),(0,0,-20),.8)
    box((30,30,.02),(0,0,-.01),mat('as',(92,95,98),.55,bump=300),0)
    door=[];n=24;hh=OH/n
    for i in range(n):door.append(box((OW,.035,hh*.94),(0,.09,Z+hh*(i+.5)),w,.012))
    lg=plane(1.6,.654,(0,.068,Z+OH*.56),mat('lg2',(255,255,255),.4,img='logo',alpha=True),(90,0,0));hd=box((.34,.05,.05),(0,.05,Z+.14),dk,.015);door+=[lg,hd]
    area((0,-4,5),(0,0,1.5),3,260);area((0,.6,Z+OH-.05),(0,1.5,Z),1.2,110);area((0,2.6,Z+OH-.05),(0,2.8,Z),1.2,90)
    cam((.5,-6.1,1.5),(0,0,1.74),58,(0,.6,1.5),5)
    META['door']=proj([(-OW/2,.07,Z+OH),(OW/2,.07,Z+OH),(OW/2,.07,Z),(-OW/2,.07,Z)],W,H)
    sp('A_open',W,H,hide=door);sp('A_shut',W,H)
if which=='B':
    s=reset('small_workshop',1.0,60);bench=mat('b',(150,157,164),.36,.7,bump=140);box((1.6,1.1,.05),(0,0,-.025),bench,.01)
    pap=lambda n:mat(n,(255,255,255),.75,img=n)
    asset('ratchet_wrench',(.4,.27,.018),(90,0,-62),1.1);asset('combination_wrench',(.33,.3,.006),(0,0,-38),1);asset('screwdriver',(-.47,.24,.014),(90,0,40),1);asset('metal_toolbox',(-.5,.62,0),(0,0,14),1,tint=(.56,1.5,.7));asset('Drill_01',(.42,.62,0),(0,0,200),1.15)
    asset('pliers',(.14,.33,.009),(90,0,30),1.1);asset('measuring_tape_01',(-.16,.4,0),(0,0,60),1.1)
    area((-1,-.6,1.6),(0,0,0),1.2,40);area((1.2,.6,1.2),(0,0,0),.8,16)
    cam((0,-.80,.72),(0,.09,.02),50,(0,.0,.02),5)
    # one tidy stack at the end
    stack=[plane(.215,.28,(R.uniform(-.003,.003),.03+R.uniform(-.003,.003),.002+i*.0016),pap(['sheet1','sheet2','receipt'][i%2]),(0,0,R.uniform(-1,1))) for i in range(12)]
    clip=[box((.235,.31,.004),(0,.03,.0),mat('cb',NAVY,.4,coat=.4),.003),box((.1,.03,.012),(0,.18,.026),STEEL(.2),.004)]
    clip.append(plane(.13,.053,(0,.05,.0225),mat('lgx',(255,255,255),.6,img='logo',alpha=True)));cov=plane(.215,.28,(0,.03,.0215),mat('cv',(250,250,250),.6));clip.append(cov)
    sp('B_bare',W,H,hide=stack+clip);sp('B_tidy',W,H)
    for o in stack+clip:bpy.data.objects.remove(o)
if which=='Bs':
    s=reset('small_workshop',1.0,60);area((-1,-.6,1.6),(0,0,0),1.2,22);area((1,-1,1),(0,0,0),.8,8);pap=lambda n:mat(n,(255,255,255),.75,img=n)
    cam((0,-.6,.0),(0,0,0),50)
    L=[('sheet1',.215,.28,(74,8,-9),.22,1),('sheet2',.215,.28,(108,-14,12),.26,2),('note',.15,.193,(80,-10,8),.16,3),('slip1',.1,.077,(78,12,-10),.35,4),('slip2',.1,.077,(104,-10,12),.35,5),('receipt',.08,.19,(76,14,14),.5,6),('invoice',.215,.278,(86,6,6),.14,7)]
    for n,w,h,rt,c,sd in L:
        o=plane(w,h,(0,0,0),pap(n),rt,c,seed=sd);k=max(w,h)*1.25;bpy.context.scene.camera.data.lens=36*.6/k;sp('s_'+n,760*SPR,760*SPR,24,transp=True);bpy.data.objects.remove(o)
    b=box((.076,.159,.009),(0,0,0),mat('ph',(22,25,30),.25,.9),.004,(80,-12,14),5);g=plane(.0695,.1525,(0,0,.0047),mat('scr',(0,0,0),.4,img='phone',emit=1.1));g.parent=b
    bv=[m for m in b.modifiers if m.type=='BEVEL'][0]
    bpy.context.scene.camera.data.lens=36*.6/.2;sp('s_phone',760*SPR,760*SPR,40,transp=True)
if which in 'CV':
    s=reset('small_workshop',1.0,100);tb=mat('t',(226,230,232),.4,coat=.2,bump=200);box((3,2,.05),(0,.3,-.025),tb,0)
    w=mat('w',(240,242,243),.22,coat=1);nv=mat('nv',NAVY,.25,coat=1);gl=mat('gl',(12,16,24),.05,.3,coat=1);gr=mat('gr',GREEN,.25,coat=1);ty=mat('ty',(18,18,20),.7);hub=STEEL(.2);logo=mat('lg',(255,255,255),.35,img='logo',alpha=True)
    def van(x,y,rz):
        P=[];e=bpy.data.objects.new('van',None);bpy.context.collection.objects.link(e)
        prof=[(-.09,.018),(.090,.018),(.094,.024),(.094,.046),(.079,.053),(.063,.089),(.058,.092),(-.088,.092),(-.09,.090)];hw=.033
        me=bpy.data.meshes.new('v');n=len(prof);me.from_pydata([(px,-hw,pz) for px,pz in prof]+[(px,hw,pz) for px,pz in prof],[],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)])
        bo=bpy.data.objects.new('v',me);bpy.context.collection.objects.link(bo);me.materials.append(w);bv=bo.modifiers.new('b','BEVEL');bv.width=.0028;bv.segments=4;bv.limit_method='ANGLE';bo.modifiers.new('w','WEIGHTED_NORMAL')
        for pp in me.polygons:pp.use_smooth=True
        import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
        def quadm(v,m):
            q=bpy.data.meshes.new('q');q.from_pydata(v,[],[(0,1,2,3)]);oo=bpy.data.objects.new('q',q);bpy.context.collection.objects.link(oo);q.materials.append(m);return oo
        P+=[bo];o1=.0005
        P+=[quadm([(.0785+o1,-.028,.0555),(.0785+o1,.028,.0555),(.0660+o1,.028,.0838),(.0660+o1,-.028,.0838)],gl)]
        for sd in(-1,1):
            y0=sd*(hw+.0004);P+=[quadm([(.036,y0,.058),(.071,y0,.058),(.0595,y0,.0835),(.036,y0,.0835)],gl)]
            P+=[quadm([(-.089,y0,.0205),(.0925,y0,.0205),(.0925,y0,.0245),(-.089,y0,.0245)],gr),quadm([(.0325,y0,.026),(.0331,y0,.026),(.0331,y0,.087),(.0325,y0,.087)],nv)]
        P+=[box((.006,.066,.007),(.0935,0,.021),mat('bm',(34,38,44),.4,.6),.002),box((.186,.0665,.004),(0,0,.0178),nv,.001)]+[cyl(.0052,.002,(.0945,yy,.037),emat((255,250,230),1.5),(0,90,0)) for yy in(-.022,.022)]+[box((.001,.026,.009),(.0945,0,.037),mat('gri',(40,44,50),.4,.8),0)]
        for wx in(-.055,.062):
            for wy in(-.030,.030):P+=[cyl(.0158,.011,(wx,wy,.0158),ty,(90,0,0),.002),cyl(.0085,.0118,(wx,wy,.0158),hub,(90,0,0),.001)]
        P+=[plane(.098,.040,(-.029,-.0337,.058),logo,(90,0,0))]
        for p in P:p.parent=e
        e.location=(x,y,0);e.rotation_euler=(0,0,math.radians(rz));return e
    if which=='V':
        van(0,0,-28);fl=plane(2,2,(0,0,0),tb);fl.is_shadow_catcher=True;[bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=='MESH' and o.dimensions.x>2.5]
        area((-.6,-.7,.9),(0,0,0),.7,11);area((.8,.2,.7),(0,0,0),.5,4);cam((.03,-.62,.17),(.004,0,.044),88);sp('van',1000 if F else 400,620 if F else 248,transp=True);sys.exit()
    T=[(-.205,.235,-20),(.055,.10,-20),(-.085,-.065,-20)];vans=[van(*t) for t in T]
    gold=mat('go',(250,208,120),.44,.82);sil=mat('si',(172,178,186),.2,1);PR=[];CO=[];pos=[]
    for (x,y,_),g,c in zip(T,(9,12,8),(12,14,10)):
        cx,cy=x+(.125 if y<.2 else .118),y-(.03 if y<.2 else .005);pr=[];co=[]
        for i in range(g):pr+=[coin(cx,cy,.00105+i*.0021,gold),coin(cx+.034,cy+.004,.00105+i*.0021,gold)]
        for i in range(c):co+=[coin(cx,cy,.00105+(g+i)*.0021,sil),coin(cx+.034,cy+.004,.00105+(g+i)*.0021,sil)]
        PR.append(pr);CO.append(co);pos.append([[cx+.015,cy,(g+c)*.0021],[cx+.015,cy,g*.0021],[cx+.015,cy,0]])
    area((-.6,-.7,.9),(0,0,0),.7,11);area((.8,.2,.7),(0,0,0),.5,4);cam((.12,-.70,.33),(.022,.045,.030),57,(-.02,-.04,.04),7)
    META['stacks']=[proj(p,W,H) for p in pos];ap=sum(PR,[]);ac=sum(CO,[])
    sp('C_trucks',W,H,hide=ap+ac);sp('C_profit',W,H,hide=ac);sp('C_full',W,H)
    for i in range(3):
        sp(f'C_cost{i}',W,H,only=CO[i],transp=True,hide=[o for j in range(3) if j!=i for o in CO[j]+PR[j]])
        sp(f'C_all{i}',W,H,only=CO[i]+PR[i],transp=True,hide=[o for j in range(3) if j!=i for o in CO[j]+PR[j]])
if which=='D':
    s=reset('small_workshop',.9,20);pg=mat('peg',(255,255,255),.45,img='peg',coat=.2);plane(1.2,1.2,(0,0,0),pg,(90,0,0));box((1.3,.04,.05),(0,0,.47),mat('nv',NAVY,.35),.004)
    st=STEEL(.3);gr=mat('gr',GREEN,.4)
    def hook(x,z):cyl(.0028,.03,(x,-.015,z),st,(90,0,0));cyl(.0028,.014,(x,-.029,z+.006),st)
    def hang(a,x,z,rot,s=1.0,y=-.018,top=.1):e=asset(a,(x,y,z),rot,s);hook(x,z+top);return e
    X=[-.36,-.30,-.24,-.18]
    for i,x in enumerate(X):hang('combination_wrench',x,.20-.0*i,(90,0,0),1.15-i*.13,top=.12)
    hang('adjustable_wrench',-.09,.12,(0,0,0),1.0,top=.2);hang('ratchet_wrench',-.02,.2,(0,0,0),1.1,-.03,top=.11)
    for i,x in enumerate([-.36,-.30]):hang('tongue_groove_pliers',x,-.05,(90,0,0),1.1,top=-.02)
    hang('pliers',-.22,-.06,(0,0,90*0),1.1,top=.03);hang('screwdriver',-.15,-.09,(180,0,0),1.1,top=.05);hang('flathead_screwdriver',-.10,-.05,(180,0,0),1.1,top=.03);hang('screwdriver',-.05,-.09,(180,0,0),1.1,top=.05)
    hang('flathead_screwdriver',0,-.05,(180,0,0),1.1,top=.03)
    # painted outline where the wrench belongs
    gx=.115;gt=[box((.004,.0015,.44),(gx-.062,-.002,.11),gr,0),box((.004,.0015,.44),(gx+.062,-.002,.11),gr,0),box((.128,.0015,.004),(gx,-.002,.33),gr,0),box((.128,.0015,.004),(gx,-.002,-.11),gr,0)]
    hook(gx+.012,.28);wr=asset('pipe_wrench',(gx+.018,-.024,.108),(0,0,0),.98)
    iv=[plane(.17,.22,(.29,-.006,.21),mat('inv',(255,255,255),.8,img='invoice'),(90,-2.5,0),.03,seed=2),cyl(.012,.006,(.29,-.012,.312),gr,(90,0,0),.001)]
    rq=[plane(.16,.174,(.30,-.007,-.035),mat('req',(255,255,255),.8,img='request'),(90,3,0),.04,seed=5),cyl(.012,.006,(.30,-.014,.043),mat('nv2',NAVY,.3),(90,0,0),.001)]
    area((-.7,-.9,.9),(0,0,.1),.5,11);area((.8,-1,.2),(0,0,.1),.9,4);cam((.06,-1.15,.1),(.005,0,.095),49)
    sp('D0',W,H,hide=[wr]+iv+rq);sp('D1',W,H,hide=iv+rq);sp('D2',W,H,hide=rq);sp('D3',W,H)
    META['wr']=proj([(gx,-.02,.11)],W,H);META['iv']=proj([(.29,0,.21)],W,H);META['rq']=proj([(.30,0,-.035)],W,H)
    sp('D_wr',W,H,only=[wr],transp=True,hide=iv+rq);sp('D_iv',W,H,only=iv,transp=True,hide=[wr]+rq);sp('D_rq',W,H,only=rq,transp=True,hide=[wr]+iv)
if which=='E':
    s=reset('autoshop_01',1.35,150);box((2,1.4,.05),(0,.3,-.025),mat('c',(60,66,74),.38,.5,bump=160),.01)
    bd=mat('bd',(240,242,243),.35,coat=.4);dk=mat('dk',(14,17,22),.18,coat=1);tilt=22
    t=box((.082,.19,.030),(0,0,0),bd,.011,(0,0,0),6);x=[box((.074,.128,.004),(0,.018,.0155),dk,.0018),plane(.066,.0928,(0,.030,.0179),mat('sc',(0,0,0),.12,img='term',emit=1.2)),box((.082,.034,.034),(0,.088,.006),mat('nv',NAVY,.3,coat=.6),.010,seg=5),box((.05,.012,.0006),(0,-.068,.0152),mat('gr',GREEN,.4),0)]
    for o in x:o.parent=t
    t.location=(-.055,.02,.052);t.rotation_euler=(math.radians(tilt),0,math.radians(-10));box((.07,.07,.04),(-.055,.055,.02),dk,.008)
    card=box((.0856,.054,.0009),(0,0,0),mat('ce',(8,24,54),.3),.0004);f=plane(.0856,.054,(0,0,.0006),mat('cf',(0,0,0),.28,img='card',coat=.7));f.parent=card
    card.location=(-.035,.075,.142);card.rotation_euler=(math.radians(38),math.radians(-8),math.radians(-16))
    gold=mat('go',(250,208,120),.44,.82);gm=mat('gm',(72,176,44),.28,.85);S=[];G=[]
    for i in range(22):S+=[coin(.075,.0,.00105+i*.0021,gold)]+([coin(.111,.014,.00105+i*.0021,gold)] if i<15 else [])
    for i in range(3):G+=[coin(.075,.0,.00105+(22+i)*.0021,gm)]
    asset('metal_toolbox',(.3,.62,0),(0,0,-16),1,tint=(.56,1.5,.7));asset('Drill_01',(-.3,.5,0),(0,0,-30),1.1)
    area((-.6,-.5,.9),(0,0,.05),.6,9);area((.12,.55,.5),(.08,0,.03),.9,20);area((.7,.1,.6),(0,0,0),.5,4);cam((.03,-.47,.26),(.022,.02,.062),52,(-.03,.0,.06),4)
    META['top']=proj([(.075,0,.0525)],W,H);META['tap']=proj([(-.045,.09,.12)],W,H);META['base']=proj([(.075,0,0)],W,H)
    sp('E0',W,H,hide=[card]+G);sp('E_gr',W,H,only=G,transp=True,hide=[card]);sp('E_card',W,H,only=[card],transp=True,hide=G)
if META:json.dump(META,open(B+f'out3d/{which}.json','w'))
