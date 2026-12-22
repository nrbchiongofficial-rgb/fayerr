#!/usr/bin/env python3
"""Generates index.html + compositions/*.html from data/timeline.json.
Every cue is anchored to a spoken word: W("hiding") is the second that word starts."""
import json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
D=json.load(open("data/timeline.json")); L=json.load(open("data/lucide.json"))
WORDS=D["words"]; VO=D["total"]; HOLD=2.8; TOTAL=round(VO+HOLD,3)
def W(word,line=None,k="s"):
    return next(w[k] for w in WORDS if w["w"].strip(".,?").lower()==word.lower() and (line is None or w["line"]==line))
def LS(i): return D["lines"][i]["start"]
def LE(i): return D["lines"][i]["end"]
def ico(n,sz,c="currentColor",id=""):
    return f'<svg class="ico" {f"id={chr(34)}{id}{chr(34)}" if id else ""} width="{sz}" height="{sz}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{L[n]}</svg>'
def logo(n,h): return f'<img class="logo" src="assets/brand/{n}.svg" alt="{n.title()}" style="height:{h}px;width:{h}px">'

CSS='''
@font-face{font-family:"Archivo Arena";src:url("assets/fonts/archivo.woff2") format("woff2");font-weight:100 900;font-stretch:62% 125%}
*{margin:0;padding:0;box-sizing:border-box}
#root{position:absolute;inset:0;font-family:"Archivo Arena",sans-serif;color:#fff;--navy:#070D22;--lime:#D7F25C;--orange:#FF8A3D}
.ico{display:block;flex:none}.logo{display:block;flex:none}
.card{position:absolute;left:120px;width:840px;top:288px;height:300px;border-radius:36px;padding:34px 40px;background:rgba(7,13,34,.86);border:1.5px solid rgba(255,255,255,.2);backdrop-filter:blur(22px);box-shadow:0 18px 50px rgba(4,8,24,.35)}
.row{display:flex;align-items:center}
.t{font-weight:780;font-stretch:108%;letter-spacing:-.01em}
'''
def scene(id,start,dur,body,js,css=""):
    s=round(start,3); d=round(dur,3)
    open(f"compositions/{id}.html","w").write(f'''<template>
<style>{CSS}{css}</style>
<div id="root" data-composition-id="{id}" data-width="1080" data-height="1920">
{body}
</div>
<script src="assets/gsap.min.js"></script>
<script>
(function(){{
const tl=gsap.timeline({{paused:true}});const S={s};const at=t=>Math.max(0,t-S);
const inn=(q,t,o={{}})=>tl.fromTo(q,{{opacity:0,y:18,filter:"blur(8px)"}},{{opacity:1,y:0,filter:"blur(0px)",duration:.34,ease:"power3.out",...o}},at(t));
const out=(q,t)=>tl.to(q,{{opacity:0,filter:"blur(8px)",duration:.2,ease:"power2.in"}},at(t)-.2);
{js}
tl.set({{}},{{}},{d});
window.__timelines=window.__timelines||{{}};window.__timelines["{id}"]=tl;
}})();
</script>
</template>
''')
    HOSTS.append((id,s,d))
HOSTS=[]; SFX=[]
def sfx(f,t,v,dur,ms=0): SFX.append((f,round(max(0,t),3),v,dur,ms))

# ---- 1 hook: lead line is on screen at frame 0, question drops in word by word
swap=W("hiding")-.02
q=[w for w in WORDS if w["line"]==0]
span=lambda i:f'<span class="w" id="hook-w{i}">{q[i]["w"]}</span>'
scene("hook",0,swap,f'''<div class="card" id="hook-card">
<div class="row" id="hook-lead">{logo("instagram",38)}<span>Read this before your next post</span></div>
<div id="hook-q" class="t"><div>{span(0)} {span(1)} {span(2)}</div><div>{span(3)} {span(4)} {span(5)}</div></div></div>''',
"".join(f'tl.fromTo("#hook-w{i}",{{opacity:0,y:-22,filter:"blur(8px)"}},{{opacity:1,y:0,filter:"blur(0px)",duration:.26,ease:"power3.out"}},at({w["s"]-.05:.3f}));\n' for i,w in enumerate(q))+f'out("#hook-card",{swap});',
'''#hook-lead{gap:16px;font-size:33px;font-weight:560;color:#D5DBEE}#hook-q{margin-top:14px;white-space:nowrap;font-size:74px;line-height:86px;font-weight:840;letter-spacing:-.025em}.w{display:inline-block}
#hook-w1,#hook-w2{color:var(--lime)}''')
for w in q: sfx("click-soft",w["s"]-.03,.13,.36)

# ---- 2 posts being hidden
tiles=lambda p,n,sz:"".join(f'<div class="tile" id="{p}-{i}">{ico("image",sz)}</div>' for i in range(n))
TILE='''.tiles{display:grid;gap:16px;margin-top:26px}.tile{height:128px;border-radius:20px;background:rgba(255,255,255,.13);border:1.5px solid rgba(255,255,255,.26);display:flex;align-items:center;justify-content:center;color:#fff}
.hd{height:62px;justify-content:space-between;font-size:38px}.hd .l{display:flex;align-items:center;gap:18px}.badge{display:flex;align-items:center;gap:12px;padding:12px 24px;border-radius:99px;font-size:29px;font-weight:680;background:var(--orange);color:#1B0C02}'''
h=W("hiding")
scene("hiding",swap,LE(1)-swap,f'''<div class="card" id="hiding-card"><div class="row hd t"><div class="l">{logo("instagram",44)}Your posts</div><div class="badge" id="hiding-b">{ico("eye-off",32)}May be hidden</div></div>
<div class="tiles" style="grid-template-columns:repeat(5,1fr)">{tiles("hiding-t",5,48)}</div></div>''',
f'inn("#hiding-card",{swap},{{duration:.28}});inn("#hiding-b",{h+.06});\n'+"".join(f'tl.to("#hiding-t-{i}",{{opacity:.2,filter:"blur(5px)",duration:.3,ease:"power2.inOut"}},at({h+.26+i*.1:.3f}));\n' for i in range(5))+f'out("#hiding-card",{LE(1)});',TILE)
sfx("pop",h,.2,.72); pass

# ---- 3 lower third, carries the spoken line itself
scene("rika",LS(2),LE(2)-LS(2),'''<div id="rika-card"><div id="rika-bar"></div><div><div id="rika-s">This is</div><div id="rika-n" class="t">Rica</div></div></div>''',
f'inn("#rika-card",{LS(2)},{{duration:.26}});tl.fromTo("#rika-bar",{{scaleY:0}},{{scaleY:1,duration:.3,ease:"power3.out"}},at({LS(2)+.05}));inn("#rika-n",{W("Rica")-.08},{{duration:.24}});',
'''#rika-card{position:absolute;left:120px;top:1392px;width:420px;height:178px;display:flex;align-items:center;gap:26px;padding:26px 36px;border-radius:30px;background:rgba(7,13,34,.74);border:1.5px solid rgba(255,255,255,.24);backdrop-filter:blur(22px)}
#rika-bar{width:8px;height:112px;border-radius:8px;background:var(--lime);transform-origin:50% 100%}#rika-s{font-size:32px;font-weight:540;color:#D5DBEE}#rika-n{font-size:76px;line-height:80px}''')
sfx("pop",LS(2)+.05,.16,.72)

# ---- 4a fact chip   4b equation
c0=W("December")-.05; c1=W("AI",3)-.06; eq1=LE(3)
scene("date",c0,c1-c0,'''<div id="date-chip"><span id="date-l">In effect since</span><span id="date-v" class="t">December 2</span></div>''',
f'inn("#date-chip",{c0});inn("#date-v",{W("December")+.06});out("#date-chip",{c1});',
'''#date-chip{position:absolute;left:210px;width:660px;top:352px;height:116px;border-radius:30px;background:rgba(7,13,34,.88);border:1.5px solid rgba(255,255,255,.2);display:flex;align-items:center;justify-content:space-between;padding:0 40px}#date-l{font-size:33px;font-weight:560;color:#D5DBEE}#date-v{font-size:46px;color:var(--lime)}''')
sfx("pop",c0+.04,.18,.72)
scene("equation",c1,eq1-c1,f'''<div class="card" id="eq-card"><div class="row r"><div class="pill" id="eq-a">Realistic AI content</div><div class="op" id="eq-p">{ico("plus",40)}</div><div class="pill" id="eq-b">No AI label</div></div>
<div class="row r2" id="eq-r"><span class="t">Can lose recommendations</span><span class="row g"><span id="eq-ig">{logo("instagram",46)}</span><span id="eq-fb">{logo("facebook",48)}</span></span></div></div>''',
f'''inn("#eq-card",{c1},{{duration:.28}});inn("#eq-a",{c1+.05});inn("#eq-p",{W("without")});inn("#eq-b",{W("without")+.1});
inn("#eq-r",{W("lose")});inn("#eq-ig",{W("Instagram",3)});inn("#eq-fb",{W("Facebook")});out("#eq-card",{eq1});''',
'''.r{gap:18px;height:104px}.pill{height:104px;display:flex;align-items:center;justify-content:center;border-radius:24px;background:rgba(255,255,255,.12);border:1.5px solid rgba(255,255,255,.26);font-size:36px;font-weight:680;white-space:nowrap}#eq-a{flex:1.45}#eq-b{flex:1}.op{color:#fff}
.r2{margin-top:20px;height:104px;border-radius:24px;background:var(--orange);color:#1B0C02;padding:0 32px;justify-content:space-between;font-size:37px;white-space:nowrap}.g{gap:18px}.r2 .logo{filter:brightness(0)}''')
sfx("click",W("without")+.08,.2,.36); sfx("pop",W("lose")+.03,.22,.72); sfx("click-soft",W("Instagram",3)+.03,.16,.36); sfx("click-soft",W("Facebook")+.03,.16,.36)

# ---- 5 broken discovery path
p0=W("new")-.08; nv=W("never")
scene("path",p0,LE(4)-p0,f'''<div class="card" id="path-card"><div class="node" id="path-a">{ico("users",76)}<span>New customers</span></div>
<svg id="path-svg" viewBox="0 0 300 60" width="300" height="60"><path id="path-l" d="M8 30H292" pathLength="100"/></svg><div id="path-x">{ico("x",50)}</div>
<div class="node" id="path-b">{ico("store",76)}<span>Your business</span></div></div>''',
f'''inn("#path-card",{p0},{{duration:.28}});tl.fromTo("#path-l",{{strokeDashoffset:100}},{{strokeDashoffset:50,duration:{nv-W("customers"):.3f},ease:"power2.out",autoRound:false}},at({W("customers")}));
inn("#path-x",{nv},{{y:0,duration:.24}});tl.to("#path-b",{{opacity:.32,filter:"blur(3px)",duration:.4,ease:"power2.inOut"}},at({W("find")}));out("#path-card",{LE(4)});''',
'''.node{position:absolute;top:58px;width:264px;display:flex;flex-direction:column;align-items:center;gap:24px;font-size:35px;font-weight:700;white-space:nowrap}#path-a{left:24px}#path-b{right:24px}
#path-svg{position:absolute;left:268px;top:68px}#path-l{fill:none;stroke:var(--lime);stroke-width:8;stroke-linecap:round;stroke-dasharray:100 200}
#path-x{position:absolute;left:377px;top:55px;width:86px;height:86px;border-radius:50%;background:var(--orange);color:#1B0C02;display:flex;align-items:center;justify-content:center}''')
sfx("pop",p0+.04,.16,.72); sfx("click",nv+.03,.26,.36)

# ---- 6 one post spreads to the profile
r0=LS(5); wh=W("whole")
scene("profile",r0,LE(5)-r0,f'''<div class="card" id="prof-card"><div class="row hd t"><div class="l">{logo("instagram",44)}<span class="sw"><span id="prof-1">Repeated posts</span><span id="prof-2">Your whole profile</span></span></div></div>
<div class="tiles" style="grid-template-columns:repeat(6,1fr)">{"".join(f'<div class="tile" id="prof-t-{i}">{ico("image",44)}<div class="hot" id="prof-h-{i}">{ico("eye-off",44)}</div></div>' for i in range(6))}</div></div>''',
f'''inn("#prof-card",{r0},{{duration:.28}});tl.to("#prof-1",{{opacity:0,filter:"blur(6px)",duration:.16}},at({wh-.1}));tl.fromTo("#prof-2",{{opacity:0,filter:"blur(6px)"}},{{opacity:1,filter:"blur(0px)",duration:.24}},at({wh}));
'''+"".join(f'tl.fromTo("#prof-h-{i}",{{opacity:0}},{{opacity:1,duration:.22,ease:"power2.out"}},at({t:.3f}));\n' for i,t in enumerate([W("Repeat")+.12,W("it",5)+.06]+[wh+.1+k*.09 for k in range(4)]))+f'out("#prof-card",{LE(5)});',
TILE+'''.sw{position:relative;display:block;width:480px;height:46px;line-height:46px}.sw span{position:absolute;left:0;top:0;white-space:nowrap}.tile{position:relative}.hot{position:absolute;inset:-1.5px;border-radius:20px;background:var(--orange);color:#1B0C02;display:flex;align-items:center;justify-content:center}''')
sfx("pop",W("Repeat")+.14,.18,.72); sfx("pop",W("it",5)+.08,.18,.72); sfx("whoosh-short",wh-.05,.2,.57)

# ---- 7 the fix: the switch lands on "AI"
f0=LS(6); on=W("AI",7)
scene("fix",f0,LE(7)-f0,f'''<div class="card" id="fix-card"><div class="row" id="fix-row"><div id="fix-i">{ico("tag",62)}</div><div id="fix-tx"><div class="t" id="fix-t">AI label</div><div id="fix-s">Turn it on before you post</div></div>
<div id="fix-tg"><div id="fix-on"></div><div id="fix-k">{ico("check",50,"#070D22","fix-c")}</div></div></div></div>''',
f'''inn("#fix-card",{f0},{{duration:.28}});tl.fromTo("#fix-k",{{x:0}},{{x:92,duration:.26,ease:"power3.inOut"}},at({on-.13}));tl.fromTo("#fix-on",{{opacity:0}},{{opacity:1,duration:.22}},at({on-.08}));tl.fromTo("#fix-c",{{opacity:0}},{{opacity:1,duration:.16}},at({on+.06}));tl.to("#fix-t",{{color:"#D7F25C",duration:.2}},at({on}));out("#fix-card",{LE(7)});''',
'''#fix-row{height:100%;gap:30px}#fix-i{width:124px;height:124px;border-radius:30px;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center}#fix-tx{flex:1}#fix-t{font-size:66px;line-height:72px}#fix-s{font-size:31px;margin-top:10px;color:#D5DBEE;font-weight:540;white-space:nowrap}
#fix-tg{position:relative;width:196px;height:104px;border-radius:99px;background:rgba(255,255,255,.24);overflow:hidden;flex:none}#fix-on{position:absolute;inset:0;background:var(--lime)}#fix-k{position:absolute;left:10px;top:10px;width:84px;height:84px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center}''')
sfx("riser",f0-.0,.2,round(on-f0,3),round(3.75-(on-f0),3)); sfx("click",on,.42,.36)

# ---- 8 recap
g0=LS(8); y=W("itself")
box=lambda k,ic,a,b:f'<div class="bx" id="rec-{k}"><div class="ci">{ico(ic,40)}</div><div><div class="t a">{a}</div><div class="tag">{b}</div></div></div>'
scene("recap",g0,LE(8)-g0,f'''<div class="card" id="rec-card"><div class="row" id="rec-h"><span class="t">Remember</span><span class="row" id="rec-m">{logo("meta",42)}Meta’s word</span></div>
<div id="rec-g">{box("y","check","AI label on","Won’t hurt reach")}{box("n","x","No AI label","Can lose reach")}</div></div>''',
f'inn("#rec-card",{g0},{{duration:.28}});inn("#rec-y",{W("label",8)-.05});inn("#rec-n",{y});out("#rec-card",{LE(8)});',
'''#rec-card{padding:26px 34px}#rec-h{justify-content:space-between;height:60px;font-size:46px}#rec-m{gap:14px;font-size:30px;font-weight:600;color:#D5DBEE}#rec-g{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:18px}
.bx{height:166px;border-radius:24px;background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.22);display:flex;align-items:center;gap:18px;padding:0 20px}.ci{width:68px;height:68px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none;color:#070D22}.a{font-size:35px;white-space:nowrap}.tag{display:inline-block;margin-top:14px;padding:8px 16px;border-radius:99px;font-size:28px;font-weight:660;white-space:nowrap;color:#070D22;letter-spacing:-.01em}
#rec-y .ci,#rec-y .tag{background:var(--lime)}#rec-n .ci,#rec-n .tag{background:var(--orange)}''')
sfx("pop",W("label",8),.2,.72); sfx("pop",y+.03,.16,.72)

# ---- 9 end card, focus-pull in, lands on "Message me"
XF=.42; e0=round(LS(10)-XF+.12,3); m=W("Message"); fol=VO+1.55
scene("end",e0,TOTAL-e0,f'''<div id="end-bg"><svg width="1080" height="1920" viewBox="0 0 1080 1920" fill="none" stroke="#8FA6E8"><g opacity=".2" stroke-width="2"><ellipse cx="540" cy="1920" rx="420" ry="190"/><ellipse cx="540" cy="1920" rx="720" ry="330"/><ellipse cx="540" cy="1920" rx="1060" ry="490"/></g></svg></div>
<div id="end-in"><div id="end-i">{ico("message-circle",120,"#D7F25C")}</div><div id="end-t" class="t"><span id="end-w1">Message</span> <span id="end-w2">me</span></div><div id="end-s">Get your AI labels handled</div>
<div id="end-b"><span class="st" id="end-b1">{ico("user-plus",50)}Follow for more</span><span class="st" id="end-b2">{ico("check",50)}Following</span></div></div>''',
f'''tl.fromTo("#end-bg",{{opacity:0}},{{opacity:1,duration:{XF},ease:"power2.inOut"}},0);
tl.fromTo("#end-i",{{opacity:0,filter:"blur(14px)"}},{{opacity:1,filter:"blur(0px)",duration:.4,ease:"power3.out"}},at({m-.1}));
tl.fromTo("#end-w1",{{opacity:0,filter:"blur(14px)"}},{{opacity:1,filter:"blur(0px)",duration:.3,ease:"power3.out"}},at({m-.03}));tl.fromTo("#end-w2",{{opacity:0,filter:"blur(14px)"}},{{opacity:1,filter:"blur(0px)",duration:.26,ease:"power3.out"}},at({W("me")-.03}));
inn("#end-s",{VO+.05});inn("#end-b",{VO+.25},{{duration:.45}});
tl.to("#end-b",{{scale:.96,duration:.1,ease:"power2.out"}},at({fol-.1}));tl.to("#end-b",{{scale:1,duration:.26,ease:"power3.out"}},at({fol}));
tl.to("#end-b1",{{opacity:0,duration:.14}},at({fol}));tl.fromTo("#end-b2",{{opacity:0}},{{opacity:1,duration:.2}},at({fol+.08}));tl.to("#end-b",{{backgroundColor:"#FFFFFF",duration:.2}},at({fol}));''',
'''#end-bg{position:absolute;inset:0;background:radial-gradient(ellipse 900px 1000px at 50% 46%,#1C3478 0%,#0E1B45 45%,#070D22 100%)}#end-in{position:absolute;left:0;right:0;top:500px;display:flex;flex-direction:column;align-items:center}
#end-i{width:228px;height:228px;border-radius:50%;border:4px solid var(--lime);display:flex;align-items:center;justify-content:center}#end-t{margin-top:52px;font-size:132px;line-height:142px;font-weight:860;letter-spacing:-.035em;white-space:nowrap}#end-t span{display:inline-block}#end-s{margin-top:20px;font-size:46px;font-weight:540;color:#D5DBEE}
#end-b{position:relative;margin-top:60px;width:600px;height:136px;border-radius:99px;background:#D7F25C;color:#070D22;font-size:50px;font-weight:780}.st{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:22px;white-space:nowrap}''')
sfx("whoosh-short",e0+.02,.26,.57); sfx("pop",VO+.29,.2,.72); sfx("click",fol,.36,.36)

# ---- captions: one pill per word, popped on its onset
groups=[(1,[("Instagram",""),("may",""),("be","")]),(1,[("hiding","o"),("your",""),("posts.","")]),
(3,[("Since",""),("December","l"),("2,","l")]),(3,[("realistic",""),("AI","l"),("content","")]),(3,[("without","o"),("a","o"),("label","o")]),(3,[("can",""),("lose","o")]),(3,[("recommendations","o")]),(3,[("on",""),("Instagram","")]),(3,[("and",""),("Facebook.","")]),
(4,[("So,",""),("new",""),("customers","")]),(4,[("may",""),("never","o"),("find",""),("you.","")]),
(5,[("Repeat","o"),("it",""),("and","")]),(5,[("your",""),("whole","o"),("profile","o")]),(5,[("can",""),("be",""),("affected.","")]),
(6,[("The",""),("fix?","l")]),(7,[("Add",""),("the",""),("AI","l"),("label.","l")]),
(8,[("Meta",""),("says","")]),(8,[("the",""),("label",""),("itself","")]),(8,[("won't","l"),("hurt","l")]),(8,[("your",""),("reach.","")]),
(9,[("Need",""),("someone","")]),(9,[("to",""),("handle","l"),("this","")]),(9,[("for",""),("you?","")])]
pool=[w for w in WORDS if w["line"] in {1,3,4,5,6,7,8,9}]; k=0; body=js=""; T=[]
for gi,(ln,ws) in enumerate(groups):
    ts=[]
    for w,c in ws:
        assert pool[k]["w"]==w and pool[k]["line"]==ln,(pool[k],w); ts.append(pool[k]["s"]); k+=1
    T.append((ln,ws,ts))
assert k==len(pool)
for gi,(ln,ws,ts) in enumerate(T):
    end=T[gi+1][2][0]-.04 if gi+1<len(T) and T[gi+1][0]==ln else LE(ln)
    if ln==9 and gi==len(T)-1: end=e0+.2
    body+=f'<div class="g" id="cap-{gi}">'+"".join(f'<span class="p {c}" id="cap-{gi}-{i}">{w}</span>' for i,(w,c) in enumerate(ws))+"</div>\n"
    for i,t in enumerate(ts):
        js+=f'tl.fromTo("#cap-{gi}-{i}",{{opacity:0,scale:.86}},{{opacity:1,scale:1,duration:.12,ease:"power2.out"}},at({max(t-.04,LS(ln)):.3f}));'
    js+=f'tl.set("#cap-{gi}",{{opacity:0}},at({end:.3f}));\n'
scene("captions",0,VO,body,js,'''.g{position:absolute;left:120px;right:120px;top:1412px;display:flex;justify-content:center;gap:12px}
.p{display:block;padding:17px 27px 19px;border-radius:24px;background:#fff;color:#0A1230;font-size:58px;line-height:62px;font-weight:780;letter-spacing:-.015em;white-space:nowrap;box-shadow:0 8px 24px rgba(4,8,24,.28)}.p.l{background:var(--lime)}.p.o{background:var(--orange)}''')

# ---- root: footage with word-anchored punch-ins, voice, sfx
P=1.1
cam=f'''const c="#cam";const setS=(s,t)=>tl.set(c,{{scale:s}},t);
tl.fromTo(c,{{scale:1}},{{scale:{P},duration:.34,ease:"power2.inOut"}},{W("can",3)});setS(1,{LS(4)});
tl.fromTo(c,{{scale:1}},{{scale:{P},duration:.34,ease:"power2.inOut",immediateRender:false}},{wh-.12:.3f});setS(1,{LS(6)});
setS({P},{LS(7)});setS(1,{LS(8)});setS({P},{LS(9)});
tl.fromTo("#cam",{{filter:"blur(0px)"}},{{filter:"blur(22px)",duration:{XF},ease:"power2.in",immediateRender:false}},{e0});'''
sfx("whoosh-short",W("can",3)+.02,.16,.57)
lanes=[]
def lane(t,d):
    for i,e in enumerate(lanes):
        if e<=t: lanes[i]=t+d; return i
    lanes.append(t+d); return len(lanes)-1
aud="\n".join(f'<audio id="sfx-{i}-{f}" class="clip" src="assets/sfx/{f}.mp3" data-start="{t}" data-duration="{d}"{f" data-media-start={chr(34)}{ms}{chr(34)}" if ms else ""} data-track-index="{6+lane(t,d)}" data-volume="{v}"></audio>' for i,(f,t,v,d,ms) in enumerate(sorted(SFX,key=lambda s:s[1])))
tr=lambda i:4 if i=="captions" else (3 if i=="end" else 2)
z=lambda i:4 if i=="end" else (3 if i=="captions" else 2)
hosts="\n".join(f'<div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="{s}" data-duration="{d}" data-track-index="{tr(i)}" data-track-kind="{"captions" if i=="captions" else "graphics"}" data-width="1080" data-height="1920" style="z-index:{z(i)}"></div>' for i,s,d in HOSTS)
open("index.html","w").write(f'''<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="assets/gsap.min.js"></script>
<style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:1080px;height:1920px;overflow:hidden;background:#070D22}}#root{{position:relative;width:100%;height:100%}}#cam{{position:absolute;inset:0;transform-origin:540px 1385px;z-index:1}}#footage{{position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover}}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
<div id="cam"><video id="footage" class="clip" src="assets/cut.mp4" data-start="0" data-duration="{VO:.3f}" data-track-index="0" muted playsinline></video></div>
{hosts}
<audio id="voice" class="clip" src="assets/voice.wav" data-start="0" data-duration="{VO:.3f}" data-track-index="5" data-volume="1"></audio>
{aud}
</div><script>window.__timelines=window.__timelines||{{}};const tl=gsap.timeline({{paused:true}});
{cam}
tl.set({{}},{{}},{TOTAL});window.__timelines["main"]=tl;</script></body></html>
''')
print("total",TOTAL,[(h[0],h[1],round(h[1]+h[2],2)) for h in HOSTS])
