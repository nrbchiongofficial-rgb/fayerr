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

TILE='''.tiles{display:grid;gap:16px;margin-top:26px}.tile{height:128px;border-radius:20px;background:rgba(255,255,255,.13);border:1.5px solid rgba(255,255,255,.26);display:flex;align-items:center;justify-content:center;color:#fff}
.hd{height:62px;justify-content:space-between;font-size:38px}.hd .l{display:flex;align-items:center;gap:18px}.badge{display:flex;align-items:center;gap:12px;padding:12px 24px;border-radius:99px;font-size:29px;font-weight:680;background:var(--orange);color:#1B0C02}'''
# ---- 1 hook: the question drops in word by word
swap=LE(0)
q=[w for w in WORDS if w["line"]==0]
span=lambda i:f'<span class="w" id="hook-w{i}">{q[i]["w"]}</span>'
scene("hook",0,swap,f'''<div class="card" id="hook-card"><div class="row" id="hook-lead">{logo("instagram",38)}<span>Check this before you share</span></div>
<div id="hook-q" class="t"><div>{" ".join(span(i) for i in range(4))}</div><div>{" ".join(span(i) for i in range(4,7))}</div><div>{" ".join(span(i) for i in range(7,11))}</div></div></div>''',
"".join(f'tl.fromTo("#hook-w{i}",{{opacity:0,y:-22,filter:"blur(8px)"}},{{opacity:1,y:0,filter:"blur(0px)",duration:.26,ease:"power3.out"}},at({w["s"]-.05:.3f}));\n' for i,w in enumerate(q))+f'out("#hook-card",{swap});',
'''#hook-lead{gap:16px;font-size:33px;font-weight:560;color:#D5DBEE}#hook-q{margin-top:8px;white-space:nowrap;font-size:66px;line-height:72px;font-weight:840;letter-spacing:-.025em}.w{display:inline-block}#hook-w2,#hook-w3{color:var(--lime)}#hook-w8,#hook-w9{color:var(--orange)}#hook-card{height:314px;padding:26px 40px}''')
for w in q: sfx("click-soft",w["s"]-.03,.13,.36)

# ---- 3 lower third
scene("name",LS(1),LE(1)-LS(1),'''<div id="nm-card"><div id="nm-bar"></div><div><div id="nm-s">This is</div><div id="nm-n" class="t">Rica</div></div></div>''',
f'inn("#nm-card",{LS(1)},{{duration:.2}});tl.fromTo("#nm-bar",{{scaleY:0}},{{scaleY:1,duration:.26,ease:"power3.out"}},at({LS(1)+.04}));inn("#nm-n",{W("Rica")-.1},{{duration:.2}});',
'''#nm-card{position:absolute;left:120px;top:1440px;width:420px;height:178px;display:flex;align-items:center;gap:26px;padding:26px 36px;border-radius:30px;background:rgba(7,13,34,.8);border:1.5px solid rgba(255,255,255,.28);backdrop-filter:blur(22px)}
#nm-bar{width:8px;height:112px;border-radius:8px;background:var(--lime);transform-origin:50% 100%}#nm-s{font-size:32px;font-weight:540;color:#D5DBEE}#nm-n{font-size:76px;line-height:80px}''')
sfx("pop",LS(1)+.05,.16,.72)

# ---- 4 the rule as an equation
a0=W("AI",2)-.12; lb=W("label",2)
scene("rule",a0,LE(2)-a0,f'''<div class="card" id="ru-card"><div class="row r"><div class="pill" id="ru-a">AI image</div><div class="op" id="ru-p">{ico("plus",40)}</div><div class="pill" id="ru-b">{ico("camera",42)}Looks like a real photo</div></div>
<div class="row r2" id="ru-r">{ico("tag",50)}<span class="t">Label it</span></div></div>''',
f'''inn("#ru-card",{a0},{{duration:.26}});inn("#ru-a",{a0+.06});inn("#ru-p",{W("looks")-.06});inn("#ru-b",{W("looks")});inn("#ru-r",{lb-.03});out("#ru-card",{LE(2)});''',
'''.r{gap:16px;height:104px}.pill{height:104px;display:flex;align-items:center;justify-content:center;gap:16px;border-radius:24px;background:rgba(255,255,255,.12);border:1.5px solid rgba(255,255,255,.26);font-size:34px;font-weight:680;white-space:nowrap}#ru-a{flex:1}#ru-b{flex:2.35}
.r2{margin-top:20px;height:104px;border-radius:24px;background:var(--lime);color:#070D22;justify-content:center;gap:20px;font-size:52px;white-space:nowrap}''')
sfx("pop",a0+.05,.16,.72); sfx("click",W("looks")+.03,.2,.36); sfx("pop",lb,.26,.72)

# ---- 5 two exemptions, one row per item, holds across both lines
x0=LS(3); f1=W("fine",3); f2=W("fine",4); x1=W("find")-.02
row=lambda k,ic,t:f'<div class="rw" id="ex-{k}"><div class="ib">{ico(ic,46)}</div><span class="nm">{t}</span><span class="ok" id="ex-{k}o">{ico("check",36,"#070D22")}No label needed</span></div>'
scene("exempt",x0,x1-x0,f'''<div class="card" id="ex-card">{row("a","palette","Cartoon or digital art")}{row("b","wand-sparkles","Small AI touch-up")}</div>''',
f'''inn("#ex-card",{x0},{{duration:.26}});inn("#ex-a",{x0+.04});inn("#ex-ao",{f1-.05});inn("#ex-b",{W("small")-.08});inn("#ex-bo",{f2-.05});out("#ex-card",{x1});''',
'''#ex-card{padding:32px 30px;display:grid;grid-template-rows:1fr 1fr;gap:18px}.rw{display:flex;align-items:center;gap:18px;border-radius:24px;background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.22);padding:0 20px 0 18px}.ib{width:72px;height:72px;border-radius:18px;background:rgba(255,255,255,.13);display:flex;align-items:center;justify-content:center;flex:none}.nm{flex:1;font-size:33px;font-weight:700;white-space:nowrap;letter-spacing:-.01em}.ok{display:flex;align-items:center;gap:10px;background:var(--lime);color:#070D22;border-radius:99px;padding:12px 20px 12px 14px;font-size:28px;font-weight:720;white-space:nowrap;letter-spacing:-.015em}''')
sfx("pop",x0+.05,.16,.72); sfx("click",f1,.26,.36); sfx("pop",W("small")-.05,.16,.72); sfx("click",f2,.26,.36)

# ---- 6 three steps, same size; the switch lands on "on"
b0=LS(6); on=W("on",7)
st=lambda n,vis,t:f'<div class="st" id="st-{n}"><div class="nb t">0{n}</div>{vis}<span>{t}</span></div>'
tog=f'<div id="st-tg"><div id="st-on"></div><div id="st-k">{ico("check",38,"#070D22","st-c")}</div></div>'
stx=W("without")-.02
scene("steps",b0,stx-b0,f'''<div class="card" id="st-card">{st(1,ico("send",70),"Before you share")}{st(2,ico("tag",70),"Add AI label")}{st(3,tog,"Turn it on")}</div>''',
f'''inn("#st-card",{b0},{{duration:.26}});inn("#st-1",{b0+.05});inn("#st-2",{W("look")});inn("#st-3",{W("turn")-.12});
tl.fromTo("#st-k",{{x:0}},{{x:64,duration:.24,ease:"power3.inOut"}},at({on-.16}));tl.fromTo("#st-on",{{opacity:0}},{{opacity:1,duration:.18}},at({on-.1}));tl.fromTo("#st-c",{{opacity:0}},{{opacity:1,duration:.12}},at({on}));out("#st-card",{stx});''',
'''#st-card{padding:26px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.st{position:relative;border-radius:24px;background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.22);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:24px;padding-bottom:26px;font-size:29px;font-weight:700;white-space:nowrap;letter-spacing:-.01em}.nb{position:absolute;left:18px;top:14px;font-size:36px;color:var(--lime)}
#st-tg{position:relative;width:144px;height:78px;border-radius:99px;background:rgba(255,255,255,.24);overflow:hidden}#st-on{position:absolute;inset:0;background:var(--lime)}#st-k{position:absolute;left:8px;top:8px;width:62px;height:62px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center}''')
sfx("pop",b0+.07,.18,.72); sfx("pop",W("look")+.03,.16,.72); sfx("riser",on-1.3,.18,1.3,2.45); sfx("click",on,.42,.36)

# ---- 7 recovery path, holds across both lines
r0=LS(9); fl=W("flags"); ad=W("adding"); bk=W("back"); r1=LE(10)
nd=lambda k,ic,t:f'<div class="nd" id="rc-{k}"><div class="ci">{ico(ic,64)}</div><span>{t}</span></div>'
scene("recover",r0,r1-r0,f'''<div class="card" id="rc-card"><div class="row" id="rc-row">{nd("a","flag","Post flagged")}<div class="ar" id="rc-1">{ico("arrow-right",56)}</div>{nd("b","tag","Add the label")}<div class="ar" id="rc-2">{ico("arrow-right",56)}</div>{nd("c","trending-up","Can come back")}</div></div>''',
f'''inn("#rc-card",{r0},{{duration:.26}});inn("#rc-a",{fl-.05});inn("#rc-1",{ad-.05});inn("#rc-b",{ad+.02});inn("#rc-2",{W("bring")});inn("#rc-c",{bk-.05});out("#rc-card",{r1});''',
'''#rc-row{height:100%;justify-content:space-between}.nd{width:214px;display:flex;flex-direction:column;align-items:center;gap:24px;font-size:31px;font-weight:700;white-space:nowrap;letter-spacing:-.01em}.ci{width:124px;height:124px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.14)}#rc-a .ci{background:var(--orange);color:#1B0C02}#rc-c .ci{background:var(--lime);color:#070D22}.ar{margin-bottom:60px;color:#8FA6E8}''')
sfx("pop",fl,.22,.72); sfx("pop",ad+.05,.18,.72); sfx("pop",bk,.24,.72)

# ---- 8 end card: DM box types the keyword she says, then Follow -> Following
XF=.42; m=W("Message"); e0=round(LS(12)-XF+.16,3); me=W("me"); kw=W("LABEL"); snd=kw+.62; fol=VO+1.35
scene("end",e0,TOTAL-e0,f'''<div id="end-bg"><svg width="1080" height="1920" viewBox="0 0 1080 1920" fill="none" stroke="#8FA6E8"><g opacity=".2" stroke-width="2"><ellipse cx="540" cy="1920" rx="420" ry="190"/><ellipse cx="540" cy="1920" rx="720" ry="330"/><ellipse cx="540" cy="1920" rx="1060" ry="490"/></g></svg></div>
<div id="end-in"><div id="end-i">{ico("message-circle",104,"#D7F25C")}</div><div id="end-t" class="t"><span id="end-w1">Message</span> <span id="end-w2">me</span></div>
<div id="end-dm"><span id="end-k" class="t">{"".join(f'<i id="end-c{i}">{c}</i>' for i,c in enumerate("LABEL"))}</span><span id="end-snd"><b id="end-lit"></b>{ico("send",50)}</span></div><div id="end-s">and I’ll check your posts</div>
<div id="end-b"><span class="bt" id="end-b1">{ico("user-plus",50)}Follow for more</span><span class="bt" id="end-b2">{ico("check",50)}Following</span></div></div>''',
f'''tl.fromTo("#end-bg",{{opacity:0}},{{opacity:1,duration:{XF},ease:"power2.inOut"}},0);
const bl=(q,t,d)=>tl.fromTo(q,{{opacity:0,filter:"blur(14px)"}},{{opacity:1,filter:"blur(0px)",duration:d,ease:"power3.out"}},at(t));
bl("#end-i",{m-.06},.36);bl("#end-w1",{m-.02},.3);bl("#end-w2",{me-.03},.24);inn("#end-dm",{me+.06});
for(let i=0;i<5;i++)tl.fromTo("#end-c"+i,{{opacity:0}},{{opacity:1,duration:.03}},at({kw}+i*.085));
tl.fromTo("#end-lit",{{opacity:0}},{{opacity:1,duration:.2}},at({snd}));tl.to("#end-snd",{{color:"#070D22",duration:.2}},at({snd}));
inn("#end-s",{W("and",12)});inn("#end-b",{VO},{{duration:.42}});
tl.to("#end-b",{{scale:.96,duration:.1,ease:"power2.out"}},at({fol-.1}));tl.to("#end-b",{{scale:1,duration:.26,ease:"power3.out"}},at({fol}));
tl.to("#end-b1",{{opacity:0,duration:.14}},at({fol}));tl.fromTo("#end-b2",{{opacity:0}},{{opacity:1,duration:.2}},at({fol+.08}));tl.to("#end-b",{{backgroundColor:"#FFFFFF",duration:.2}},at({fol}));''',
'''#end-bg{position:absolute;inset:0;background:radial-gradient(ellipse 900px 1000px at 50% 46%,#1C3478 0%,#0E1B45 45%,#070D22 100%)}#end-in{position:absolute;left:0;right:0;top:400px;display:flex;flex-direction:column;align-items:center}
#end-i{width:200px;height:200px;border-radius:50%;border:4px solid var(--lime);display:flex;align-items:center;justify-content:center}#end-t{margin-top:44px;font-size:132px;line-height:142px;font-weight:860;letter-spacing:-.035em;white-space:nowrap}#end-t span{display:inline-block}
#end-dm{margin-top:44px;width:720px;height:140px;border-radius:99px;background:rgba(255,255,255,.1);border:2.5px solid rgba(255,255,255,.4);display:flex;align-items:center;justify-content:space-between;padding:0 18px 0 52px}#end-k{font-size:68px;letter-spacing:.02em;color:var(--lime)}#end-k i{font-style:normal}#end-snd{position:relative;width:104px;height:104px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;color:#fff}#end-lit{position:absolute;inset:0;border-radius:50%;background:var(--lime)}#end-snd svg{position:relative}
#end-s{margin-top:30px;font-size:46px;font-weight:560;color:#D5DBEE}#end-b{position:relative;margin-top:70px;width:600px;height:136px;border-radius:99px;background:#D7F25C;color:#070D22;font-size:50px;font-weight:780}.bt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:22px;white-space:nowrap}''')
sfx("whoosh-short",e0+.02,.26,.57); [sfx("click-soft",kw+i*.085,.2,.36) for i in range(5)]; sfx("click",snd,.32,.36); sfx("pop",VO+.04,.2,.72); sfx("click",fol,.36,.36)

# ---- captions: one pill per word, popped on its onset
groups=[(2,[("If",""),("your",""),("AI","l"),("image","l")]),(2,[("looks",""),("like",""),("a","")]),(2,[("real","o"),("photo,","o")]),(2,[("label","l"),("it.","l")]),
(3,[("Cartoon",""),("or","")]),(3,[("digital",""),("art,","")]),(3,[("you're","l"),("fine.","l")]),
(4,[("Just",""),("a",""),("small","")]),(4,[("AI",""),("touch-up,","")]),(4,[("you're","l"),("fine","l"),("too.","")]),
(5,[("Here's",""),("where","")]),(5,[("to",""),("find","l"),("it.","")]),
(6,[("Before",""),("you",""),("share,","")]),(6,[("look",""),("for","")]),(6,[("Add","l"),("AI","l"),("label","l")]),
(7,[("and",""),("turn",""),("it",""),("on.","l")]),
(8,[("Already",""),("posted","")]),(8,[("without","o"),("it?","o")]),
(9,[("If",""),("Instagram","")]),(9,[("flags","o"),("your",""),("post,","")]),
(10,[("adding",""),("the",""),("label","l")]),(10,[("can",""),("bring",""),("it",""),("back","l")]),(10,[("to",""),("the","")]),(10,[("recommendations.","l")]),
(11,[("Not",""),("sure","")]),(11,[("about",""),("your",""),("posts?","")])]
pool=[w for w in WORDS if 2<=w["line"]<=11]; k=0; body=js=""; T=[]
for gi,(ln,ws) in enumerate(groups):
    ts=[]
    for w,c in ws:
        assert pool[k]["w"]==w and pool[k]["line"]==ln,(pool[k],w); ts.append(pool[k]["s"]); k+=1
    T.append((ln,ws,ts))
assert k==len(pool)
for gi,(ln,ws,ts) in enumerate(T):
    end=T[gi+1][2][0]-.04 if gi+1<len(T) and T[gi+1][0]==ln else LE(ln)
    if ln==11 and gi==len(T)-1: end=e0+.2
    body+=f'<div class="g" id="cap-{gi}">'+"".join(f'<span class="p {c}" id="cap-{gi}-{i}">{w}</span>' for i,(w,c) in enumerate(ws))+"</div>\n"
    for i,t in enumerate(ts):
        js+=f'tl.fromTo("#cap-{gi}-{i}",{{opacity:0,scale:.86}},{{opacity:1,scale:1,duration:.12,ease:"power2.out"}},at({max(t-.04,LS(ln)):.3f}));'
    js+=f'tl.set("#cap-{gi}",{{opacity:0}},at({end:.3f}));\n'
scene("captions",0,VO,body,js,'''.g{position:absolute;left:120px;right:120px;top:1474px;display:flex;justify-content:center;gap:12px}
.p{display:block;padding:17px 27px 19px;border-radius:24px;background:#fff;color:#0A1230;font-size:58px;line-height:62px;font-weight:780;letter-spacing:-.015em;white-space:nowrap;box-shadow:0 8px 24px rgba(4,8,24,.28)}.p.l{background:var(--lime)}.p.o{background:var(--orange)}''')

# ---- root: footage with word-anchored punch-ins, voice, sfx
P=1.1
cam=f'''const c="#cam";const setS=(s,t)=>tl.set(c,{{scale:s}},t);
tl.fromTo(c,{{scale:1}},{{scale:{P},duration:.3,ease:"power2.inOut"}},{lb-.14:.3f});setS(1,{LS(3)});
setS({P},{LS(5)});setS(1,{LS(6)});setS({P},{LS(8)});setS(1,{LS(9)});setS({P},{LS(11)});
tl.fromTo("#cam",{{filter:"blur(0px)"}},{{filter:"blur(22px)",duration:{XF},ease:"power2.in",immediateRender:false}},{e0});'''
sfx("whoosh-short",lb-.12,.16,.57)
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
<style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:1080px;height:1920px;overflow:hidden;background:#070D22}}#root{{position:relative;width:100%;height:100%}}#cam{{position:absolute;inset:0;transform-origin:540px 1440px;z-index:1}}#footage{{position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover}}</style></head>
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
