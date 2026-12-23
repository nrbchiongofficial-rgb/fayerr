// ToolTruckPros explainer, photoreal build. `node build.mjs [timing.json]` writes index.html + compositions/.
// Clock: the voice. Every cue below is looked up in the word timings, so a new recording re-times the whole film.
// Layout: TTP brand guideline page (spine, logo top right, stacked Orbitron headline, short green rule, footer line).
import fs from "node:fs";
const cfg = JSON.parse(fs.readFileSync("src/film.json", "utf8"));
const words = JSON.parse(fs.readFileSync(cfg.timing, "utf8"));
fs.mkdirSync("compositions", { recursive: true });
const W = 1080, H = 1350, r = (n) => +n.toFixed(3);
const NAVY = "#011E46", GREEN = "#4FB329", GTXT = "#3C8F1C", LIME = "#7FDB56", CLOUD = "#D2DDD9", SLATE = "#5E746F";

// ---------- cues ----------
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const ORDER = "running tool:tool1 truck more selling tools stop juggling spreadsheet phone scattered records understand:u1 sales costs gross profit across trucks stay inventory outstanding balances customer requests understand:u2 payment processing costs:costs2 make informed decisions take control business tool:tool2 built independent operators".split(" ");
const C = {}; let ptr = 0;
for (const o of ORDER) { const [w, k = w] = o.split(":"); let i = ptr; while (i < words.length && !norm(words[i][0]).startsWith(w)) i++; if (i === words.length) throw new Error(`cue "${w}" not found after word ${ptr}`); C[k] = words[i][1]; ptr = i + 1; }
const VOEND = words.at(-1)[2], TOTAL = VOEND <= 29.95 ? 30 : r(VOEND + 0.8);
// scene starts: a breath before the first word of each paragraph
const S = { truck: 0, bench: C.stop - 0.34, profit: C.u1 - 0.34, stops: C.stay - 0.34, fees: C.u2 - 0.34, end: C.take - 0.34 };
const KEYS = Object.keys(S);

// ---------- geometry ----------
const WX = 84, WY = 420, WW = W - WX, WH = 822, PH = 1286; // photo window on the page; usable photo height
// plates are 1254x1035 renders shown at window size; Blender projected points arrive in plate px (vertical axis measured on a 16:9 frame)
const PW = 1254, PHH = 1035, K = WW / PW, pt = ([x, y]) => [r(x * K), r((0.5 + (y / PHH - 0.5) * (1080 / 1920) / (PHH / PW)) * PHH * K)];
const ptd = ([x, y]) => [r(x * K), r(y * K)]; // points already measured on the plate itself
const G = (n) => JSON.parse(fs.readFileSync(`src/plates/${n}.json`, "utf8"));
const plate = (n, id = "", st = "") => `<img${id ? ` id="${id}"` : ""} src="assets/render/${n}" alt="" style="position:absolute;left:0;top:0;width:${WW}px;height:${WH}px;${st}">`;
function shot(cx, cy, s, d = 0) { const cl = (v, h, m) => Math.min(Math.max(v, h), m - h); cx = cl(cx, WW / 2 / s, WW); cy = cl(cy, WH / 2 / s, WH); return { x: r(WW / 2 - cx * s - (cx - WW / 2) * d * s), y: r(WH / 2 - cy * s - (cy - WH / 2) * d * s), scale: r(s) }; }
const pagePt = (cam, x, y) => { const k = shot(...cam); return [r(WX + k.x + x * k.scale), r(WY + k.y + y * k.scale)]; };
// legs: [start, dur, cx, cy, s, ease]; between legs the camera keeps creeping so nothing is ever a frozen still
function camera(layers, legs, end) {
  let o = "";
  for (const [sel, d] of layers) legs.forEach(([t, dur, cx, cy, s, ease = "power3.inOut"], i) => {
    const k = shot(cx, cy, s, d);
    o += i === 0 ? `tl.set("${sel}", ${JSON.stringify(k)}, 0);\n` : `tl.to("${sel}", { ...${JSON.stringify(k)}, duration: ${r(dur)}, ease: "${ease}" }, ${r(t)});\n`;
    const from = i === 0 ? 0 : t + dur, to = i + 1 < legs.length ? legs[i + 1][0] : end;
    if (to - from > 0.25) o += `tl.to("${sel}", { ...${JSON.stringify(shot(cx, cy, s * 1.022, d))}, duration: ${r(to - from)}, ease: "none" }, ${r(from)});\n`;
  });
  return o;
}

// ---------- sound: only on things you can see ----------
const sfx = [];
const DU = { shutter: 1.05, coins: .7, clank: .8, beep: .5, buzz: 1, "card-swipe": .5, chime: 2.5, click: .36, "click-soft": .36, hover: .09, "impact-bass-1": 2.1, "key-press": .4, notification: 2.4, paper: .42, ping: 1.3, pop: .72, sparkle: 1.8, swing: .75, swipe: .34, thud: .4, ting: 1.1, "ting-hi": 1.2, turn: .8, typing: 1.5, "whoosh-short": .57, whoosh: .57 };
let ORG = 0; // scene origin, so scenes can call hit() in local time
const hit = (f, t, v) => { if (!DU[f]) throw new Error("sfx " + f); sfx.push([f, r(Math.max(0, ORG + t)), v]); };

// ---------- shared css ----------
const FONTS = `
@font-face{font-family:'Orbitron TTP';src:url('assets/fonts/orbitron.woff2') format('woff2');font-weight:400 900;font-display:block}
@font-face{font-family:'Manrope TTP';src:url('assets/fonts/manrope.woff2') format('woff2');font-weight:200 800;font-display:block}
@font-face{font-family:'Arial TTP';src:url('assets/fonts/arimo-400.woff2') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Arial TTP';src:url('assets/fonts/arimo-700.woff2') format('woff2');font-weight:700;font-display:block}
@font-face{font-family:'Caveat TTP';src:url('assets/fonts/caveat.woff2') format('woff2');font-weight:700;font-display:block}`;
const BASE = `${FONTS}
#root{position:absolute;inset:0;width:${W}px;height:${H}px;overflow:hidden;font-family:'Manrope TTP',sans-serif;color:${NAVY}}
#root *{box-sizing:border-box;margin:0;padding:0}
#pg{position:absolute;inset:0;background:#fff;transform-origin:0 50%;will-change:transform}
.win{position:absolute;left:${WX}px;top:${WY}px;width:${WW}px;height:${WH}px;overflow:hidden;border-radius:34px 0 0 34px}
.brk{position:absolute;left:${WX}px;top:${WY}px;width:${WW}px;height:${WH}px;clip-path:inset(-230px 0 0 0 round 0 0 0 34px)}
.cam{position:absolute;left:0;top:0;width:${WW}px;height:${WH}px;transform-origin:0 0;will-change:transform}
.ui{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;background:#F6F8F8}
.fly{position:absolute;inset:0;perspective:1866px;perspective-origin:50% 60%}
.c3{position:absolute;will-change:transform;transform-style:preserve-3d}
.k{background:#fff;border-radius:24px;box-shadow:0 1px 2px rgba(1,30,70,.10),0 10px 22px rgba(1,30,70,.14),0 38px 70px -18px rgba(1,30,70,.42)}
.hl{position:absolute;inset:0;border-radius:inherit;border:5px solid ${GREEN};opacity:0;pointer-events:none}
.hd1{position:absolute;left:92px;top:78px;width:960px;font-family:'Orbitron TTP';font-weight:800;font-feature-settings:'ss01','ss02','salt';line-height:1.09;white-space:nowrap}
.hd1 .ln{display:block;overflow:hidden;padding:2px 0}.hd1 .ln>span{display:inline-block;will-change:transform}.g{color:${GREEN}}
.rl{position:absolute;left:96px;width:112px;height:9px;background:${GREEN};transform-origin:0 50%}
.sb{position:absolute;left:96px;font-family:'Arial TTP';font-weight:700;font-size:33px;letter-spacing:-.01em;white-space:nowrap}
.cur{position:absolute;left:0;top:0;width:66px;height:66px;filter:drop-shadow(0 6px 8px rgba(1,30,70,.45));will-change:transform}
.rp{position:absolute;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;border:7px solid ${GREEN};opacity:0}
.num{font-family:'Orbitron TTP';font-weight:800;font-variant-numeric:tabular-nums}`;
const comp = (id, css, html, js, dur) => fs.writeFileSync(`compositions/${id}.html`, `<template>
<style>${BASE}
${css}</style>
<div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}" data-duration="${r(dur)}">
${html}
</div>
<script>
(function(){
const tl = gsap.timeline({ paused: true });
const money = (el, to, t, d, dec, pre = "$", post = "") => { const o = { v: 0 }, n = document.querySelector('[data-composition-id="${id}"] ' + el); const f = () => { n.textContent = pre + o.v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post; }; tl.fromTo(o, { v: 0 }, { v: to, duration: d, ease: "power3.out", onUpdate: f }, t); };
${js}
window.__timelines = window.__timelines || {};
window.__timelines["${id}"] = tl;
})();
</script>
</template>
`);
const I = (p, s = 28, c = "currentColor", w = 2.2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" style="flex:none;display:block">${P[p]}</svg>`;
const P = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 010 6.500M18 14.500c2.300.8 3.500 2.800 3.500 5.500"/>',
  box: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>', doc: '<path d="M6 3h8l4 4v14H6zM9 12h6M9 16h6"/>', chart: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',
  alert: '<path d="M12 4l9 16H3zM12 10v4M12 17v.2"/>', chat: '<path d="M4 5h16v11H10l-4 4v-4H4z"/>', cart: '<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9.500" cy="19" r="1.300"/><circle cx="16.500" cy="19" r="1.300"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  phone: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4c0 1-1 2-2 2C10 20.500 3.500 14 3 6c0-1 1-2 2-2z"/>', check: '<path d="M4.500 12.500l5 5 10-11"/>', chev: '<path d="M9 5l7 7-7 7"/>', truck: '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3 3 3 14 0 17M12 3.500c-3 3-3 14 0 17"/>',
};
const cur = (id) => `<svg class="cur" id="${id}" viewBox="0 0 24 24" data-layout-allow-overflow><path d="M4 2l15.500 10.200-6.700 1.200 3.900 7-3 1.600-3.800-7.100L4 19.500z" fill="${NAVY}" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/></svg>`;

// ---------- motion verbs ----------
// headline: lines = [text, size, green, cue time (local)]
function headline(id, lines, sub, outT, top = 78) {
  let y = top, html = `<div class="hd1" id="${id}" data-layout-allow-overlap style="top:${top}px">`, js = "";
  lines.forEach(([t, z, g, at], i) => { html += `<span class="ln${g ? " g" : ""}" style="font-size:${z}px"><span id="${id}-${i}">${t}</span></span>`; y += z * 1.09 + 4;
    js += at === null ? `tl.set("#${id}-${i}", { y: 0 }, 0);\n` : `tl.fromTo("#${id}-${i}", { yPercent: 112, rotation: 2.2, transformOrigin: "0 100%" }, { yPercent: 0, rotation: 0, duration: .55, ease: "expo.out" }, ${r(at)});\n`; if (at) hit("whoosh-short", at - 0.06, .16); });
  html += `</div>`;
  if (sub) { html += `<div class="rl" id="${id}-r" style="top:${r(y + 14)}px"></div><div class="sb" id="${id}-s" style="top:${r(y + 32)}px">${sub[0]}</div>`;
    js += `tl.fromTo("#${id}-r", { scaleX: 0 }, { scaleX: 1, duration: .5, ease: "expo.out" }, ${r(sub[1])});\ntl.fromTo("#${id}-s", { opacity: 0, x: -26 }, { opacity: 1, x: 0, duration: .45, ease: "power3.out" }, ${r(sub[1] + .08)});\n`; }
  if (outT) js += `tl.to(["#${id}"${sub ? `, "#${id}-r", "#${id}-s"` : ""}], { opacity: 0, y: -26, duration: .26, ease: "power2.in" }, ${r(outT)});\n`;
  return [html, js];
}
const land = (sel, from, t, d = .62, back = 1.5) => { const { x = 0, y = 0, rotationX = 0, rotationY = 0, rotation = 0, scale = .3, z = 0 } = from; const f = JSON.stringify({ x, y, z, rotationX, rotationY, rotation, scale }); return `tl.fromTo("${sel}", { opacity: 0 }, { opacity: 1, duration: .1 }, ${r(t)});\ntl.fromTo("${sel}", ${f}, { x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotation: 0, scale: 1, duration: ${d}, ease: "back.out(${back})" }, ${r(t)});\n`; };
// pointer travels, target lifts and gets a green edge (hover), then optionally a press
let rip = 0;
function hover(c, target, t, x, y, o = {}) {
  const tv = o.travel ?? .42; let js = `tl.to("${c}", { x: ${r(x)}, y: ${r(y)}, duration: ${tv}, ease: "power3.inOut" }, ${r(t - tv)});\n`;
  js += `tl.to("${target}", { z: ${o.z ?? 70}, rotationX: ${o.rx ?? 4}, rotationY: ${o.ry ?? -5}, duration: .24, ease: "back.out(1.8)" }, ${r(t)});\ntl.to("${target} .hl", { opacity: 1, duration: .16 }, ${r(t)});\n`;
  hit("hover", t, .5);
  if (o.press) { js += `tl.to("${c}", { scale: .78, duration: .08, ease: "power2.in" }, ${r(o.press)}).to("${c}", { scale: 1, duration: .22, ease: "back.out(2)" }, ${r(o.press + .08)});\ntl.to("${target}", { scale: .965, duration: .08 }, ${r(o.press)}).to("${target}", { scale: 1, duration: .3, ease: "back.out(2.4)" }, ${r(o.press + .08)});\n`; hit("click", o.press, .6); }
  if (o.leave) js += `tl.to("${target}", { z: 0, rotationX: 0, rotationY: 0, duration: .3, ease: "power3.out" }, ${r(o.leave)});\ntl.to("${target} .hl", { opacity: 0, duration: .2 }, ${r(o.leave)});\n`;
  return js;
}
const enter = {
  swing: `tl.fromTo("#pg", { transformPerspective: 2200, transformOrigin: "0% 50%", rotationY: -92 }, { rotationY: 0, duration: .78, ease: "back.out(1.15)" }, 0);`,
  swipe: `tl.fromTo("#pg", { xPercent: 100 }, { xPercent: 0, duration: .55, ease: "expo.out" }, 0);`,
  turn: `tl.fromTo("#pg", { transformPerspective: 2400, transformOrigin: "50% 50%", rotationY: 90, scale: .9 }, { rotationY: 0, scale: 1, duration: .62, ease: "back.out(1.3)" }, .26);`,
  lift: `tl.fromTo("#pg", { yPercent: 100 }, { yPercent: 0, duration: .6, ease: "expo.out" }, 0);`,
};
const ENDS = {}; KEYS.forEach((k, i) => { ENDS[k] = i + 1 < KEYS.length ? r(S[KEYS[i + 1]] + 0.42) : TOTAL; });
const HASRSPA = fs.existsSync("assets/brand/rspa-all-star-2027.png");
const local = (k) => (n) => r(C[n] - S[k]);


// label pinned to a real object: dot, line, pill. Lives in plate space so it rides the camera.
const PILL = `.pl{position:absolute;width:0;height:0}.pl>*{position:absolute}.pl .dt{left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;background:${GREEN};border:4px solid #fff;box-shadow:0 3px 8px rgba(1,30,70,.4)}.pl .st{left:-2px;bottom:8px;width:4px;background:#fff;box-shadow:0 0 5px rgba(1,30,70,.45);transform-origin:50% 100%}.pl .tx{white-space:nowrap;background:#fff;color:${NAVY};font-weight:700;font-size:36px;line-height:1;letter-spacing:-.02em;padding:17px 26px 19px;border-radius:18px;box-shadow:0 2px 4px rgba(1,30,70,.15),0 14px 26px -4px rgba(1,30,70,.42)}.pl.on .tx{background:${GREEN};color:${NAVY}}.pl.nv .tx{background:${NAVY};color:#fff}`;
const pill = (id, [x, y], text, h = 90, cls = "", dx = 0) => `<div class="pl ${cls}" id="${id}" style="left:${r(x)}px;top:${r(y)}px" data-layout-allow-overflow><i class="st" style="height:${h}px"></i><i class="dt"></i><div class="c3" style="left:${dx}px;bottom:${h + 4}px;transform:translateX(-50%)"><div class="tx" id="${id}-t"><div class="hl"></div>${text}</div></div></div>`;
const pin = (id, t, snd = "pop", v = .5) => { hit(snd, t + .1, v); return `tl.fromTo("#${id} .dt", { scale: 0 }, { scale: 1, duration: .3, ease: "back.out(2.6)" }, ${r(t)});\ntl.fromTo("#${id} .st", { scaleY: 0 }, { scaleY: 1, duration: .25, ease: "power3.out" }, ${r(t + .06)});\ntl.fromTo("#${id}-t", { scale: 0, rotation: -9, transformOrigin: "50% 120%" }, { scale: 1, rotation: 0, duration: .46, ease: "back.out(1.8)" }, ${r(t + .12)});\n`; };
const lift = (id, t, out) => { hit("hover", t, .5); return `tl.to("#${id}-t", { y: -10, scale: 1.06, duration: .2, ease: "back.out(2)" }, ${r(t)});\ntl.to("#${id}-t .hl", { opacity: 1, duration: .12 }, ${r(t)});\n` + (out ? `tl.to("#${id}-t", { y: 0, scale: 1, duration: .28, ease: "power3.out" }, ${r(out)});\ntl.to("#${id}-t .hl", { opacity: 0, duration: .2 }, ${r(out)});\n` : ""); };
const show = (id, t, d = .1) => `tl.fromTo("#${id}", { opacity: 0 }, { opacity: 1, duration: ${d} }, ${r(t)});\n`;
const hide = (id, t, d = .1) => `tl.to("#${id}", { opacity: 0, duration: ${d} }, ${r(t)});\n`;
const door = (id) => { const cp = `clip-path:polygon(${G("A").door.map(pt).map(([x, y]) => `${x}px ${y}px`).join(",")})`; return `<div style="position:absolute;inset:0;${cp}"><div id="${id}" style="position:absolute;inset:0;${cp}">${plate("A_shut.jpg")}</div></div>`; };
const DH = r(pt(G("A").door[3])[1] - pt(G("A").door[0])[1]);

// ================= 1  the truck opens =================
{
  ORG = 0; const k = "truck", c = local(k), end = ENDS.truck;
  const [h, j] = headline("h1", [["YOUR TRUCK", 74, 0, null], ["IS A BUSINESS.", 74, 0, c("truck") - .1], ["NOT JUST A ROUTE.", 74, 1, c("more") - .06]], null, null, 84);
  const o = Math.max(.42, c("tool1") - .2);
  let js = camera([["#c1", 0]], [[0, 0, 498, 420, 1.02], [o + .55, 1.5, 498, 440, 1.3, "power2.inOut"], [end - .74, .74, 498, 470, 2.3, "power3.in"]], end) + j;
  js += `tl.to("#d1", { y: ${-DH - 6}, duration: 1.0, ease: "power2.inOut" }, ${r(o)});\n`; hit("shutter", o, .75); hit("thud", o + .95, .35);
  js += `tl.fromTo("#lt1", { opacity: .62 }, { opacity: 0, duration: .5, ease: "power2.out" }, ${r(o + .7)});\n`; hit("ting", o + .85, .2); hit("whoosh", end - .8, .3);
  comp(k, `#lt1{position:absolute;inset:0;background:#0a1220;opacity:.62;clip-path:polygon(${G("A").door.map(pt).map(([x, y]) => `${x}px ${y}px`).join(",")})}`, `<div id="pg">${h}<div class="win"><div class="cam" id="c1">${plate("A_open.jpg")}<div id="lt1"></div>${door("d1")}</div></div></div>`, js, end);
}
// ================= 2  juggling, then one stack =================
{
  ORG = S.bench; const k = "bench", c = local(k), end = r(ENDS[k] - S[k]);
  const [h, j] = headline("h2", [["STOP CHASING", 84, 0, c("stop") - .08], ["INFORMATION.", 84, 1, c("juggling") - .02]], null, null, 176);
  // [sprite, size, word, phase]; every item rides the same loop, like clubs in the air
  const IT = [["note", 300, c("juggling") - .1, 0], ["slip1", 230, c("juggling") + .16, .5], ["sheet1", 390, c("spreadsheet") - .12, .22], ["sheet2", 390, c("spreadsheet") + .22, .72], ["phone", 330, c("phone") - .14, .38], ["receipt", 280, c("scattered") - .1, .9], ["slip2", 230, c("scattered") + .08, .62], ["invoice", 370, c("scattered") + .28, .1]];
  const CX = 560, CY = 790, P = 1.9, gather = c("records") + .34, [sx, sy] = [WX + 500, WY + 452];
  let js = enter.swing + "\n" + camera([["#c2", 0]], [[0, 0, 498, 440, 1.12], [.5, 2.6, 498, 420, 1.0, "power1.inOut"], [gather + .1, .9, 500, 420, 1.2, "power3.inOut"]], end) + j, html = "";
  hit("swing", 0, .55);
  IT.forEach(([n, z, t0, ph], i) => {
    html += `<div class="c3" id="i${i}" style="left:${CX - z / 2}px;top:${CY - z / 2}px;width:${z}px;height:${z}px;opacity:0"><img src="assets/render/s_${n}.webp" alt="" style="width:100%;height:100%"></div>`;
    const pos = (t) => { const a = ph + t / P, f = a - Math.floor(a), up = f < .5, u = up ? f * 2 : (f - .5) * 2; // two parabolic throws per lap
      return { x: r((up ? -1 : 1) * 300 * Math.cos(Math.PI * u) + (i % 3 - 1) * 26), y: r(230 - (up ? 640 : 470) * 4 * u * (1 - u) * .82 + (i % 2) * 34), rotation: r(16 * Math.sin(2 * Math.PI * a + i)), rotationY: r(34 * Math.sin(2 * Math.PI * a * 1 + i * 2)), rotationX: r(22 * Math.cos(2 * Math.PI * a + i)), scale: r(.94 + .16 * Math.sin(2 * Math.PI * a + i * 1.7)) }; };
    js += `tl.set("#i${i}", { opacity: 1 }, ${r(t0)});\ntl.fromTo("#i${i}", { x: ${i % 2 ? 640 : -640}, y: 620, rotation: ${i % 2 ? 60 : -60}, rotationY: 0, rotationX: 0, scale: .7 }, { ...${JSON.stringify(pos(t0 + .4))}, duration: .4, ease: "power2.out" }, ${r(t0)});\n`;
    const g = gather + i * .055; let t = t0 + .4;
    while (t < g - 1e-6) { const n2 = Math.min(g, t + .1); js += `tl.to("#i${i}", { ...${JSON.stringify(pos(n2))}, duration: ${r(n2 - t)}, ease: "none" }, ${r(t)});\n`; t = n2; }
    js += `tl.to("#i${i}", { x: ${r(sx - CX)}, y: ${r(sy - CY)}, rotation: ${i % 2 ? 4 : -4}, rotationX: 52, rotationY: 0, scale: .62, duration: .34, ease: "power3.in" }, ${r(g)});\ntl.set("#i${i}", { opacity: 0 }, ${r(g + .34)});\n`;
    hit(n === "phone" ? "whoosh" : "swipe", t0, n === "phone" ? .3 : .42); hit("whoosh-short", g, .3); if (n !== "phone") hit("paper", t0 + .1, .6);
  });
  hit("buzz", c("phone") + .1, .55); hit("ting", c("phone") + .1, .3);
  js += show("tidy", gather + .3, .16); hit("thud", gather + .5, .6); hit("clank", gather + .68, .2); hit("ting-hi", gather + .74, .3);
  js += ` `;
  comp(k, ``, `<div id="pg">${h}<div class="win"><div class="cam" id="c2">${plate("B_bare.jpg")}${plate("B_tidy.jpg", "tidy")}</div></div><div class="fly">${html}</div></div>`, js, end);
}
// ================= 3  sales, costs, gross profit =================
{
  ORG = S.profit; const k = "profit", c = local(k), end = r(ENDS[k] - S[k]), st = G("C").stacks.map((q) => q.map(pt));
  const [h, j] = headline("h3", [["KNOW YOUR", 84, 0, c("u1") - .02], ["REAL PROFIT.", 84, 1, c("u1") + .42]], null, null, 176);
  const f = st[2], ts = c("sales") - .1, tc = c("costs") - .08, tg = c("gross") - .1, ta = c("across") - .05;
  let js = enter.swipe + "\n" + camera([["#c3", 0]], [[0, 0, 470, 380, 1.04], [ts - .75, .8, f[0][0] - 40, f[0][1] - 40, 1.42], [ta - .3, .95, 498, 400, 1.0]], end) + j; hit("swipe", 0, .6); hit("whoosh", .05, .3);
  [2, 1, 0].forEach((i, n) => { const t = ts - .16 + n * .1; js += show("a" + i, t, .04) + `tl.fromTo("#a${i}", { y: ${-420 - n * 40} }, { y: 0, duration: .42, ease: "power2.in" }, ${r(t - .02)});\n`; hit("coins", t + .34, [.6, .35, .28][n]); });
  js += show("full", ts + .5, .08) + [0, 1, 2].map((i) => hide("a" + i, ts + .6, .04)).join("");
  js += pin("p-s", ts + .06) + `tl.to("#p-s", { opacity: 0, duration: .14 }, ${r(tc - .02)});\n`;
  js += [0, 1, 2].map((i) => show("k" + i, tc, .02)).join("") + show("gold", tc + .02, .08);
  js += pin("p-c", tc - .02); [0, 1, 2].forEach((i) => { js += `tl.to("#k${i}", { y: -62, duration: .34, ease: "back.out(1.7)" }, ${r(tc + .04)});\ntl.to("#k${i}", { x: 900, y: -240, rotation: 24, transformOrigin: "50% 50%", duration: .5, ease: "power3.in" }, ${r(tg - .16)});\n`; });
  js += `tl.to("#p-c", { y: -62, duration: .34, ease: "back.out(1.7)" }, ${r(tc + .04)});\ntl.to("#p-c", { x: 900, y: -240, duration: .5, ease: "power3.in" }, ${r(tg - .16)});\n`; hit("coins", tc + .04, .35); hit("whoosh", tg - .06, .45);
  js += pin("p-g", tg + .2, "ting-hi", .36) + lift("p-g", tg + .8, ta + .5); hit("sparkle", tg + .3, .26);
  [1, 0].forEach((i, n) => { js += pin("t" + i, ta + .25 + n * .2, "pop", .45); });
  js += lift("t1", ta + .86, ta + 1.14) + lift("t0", ta + 1.06);
  comp(k, PILL, `<div id="pg">${h}<div class="win"><div class="cam" id="c3">${plate("C_trucks.jpg")}${plate("C_full.jpg", "full")}${plate("C_profit.jpg", "gold")}${[0, 1, 2].map((i) => plate(`C_all${i}.webp`, "a" + i) + plate(`C_cost${i}.webp`, "k" + i)).join("")}${pill("p-s", f[0], "Sales", 76)}${pill("p-c", f[0], "Costs", 76, "nv")}${pill("p-g", f[1], "Gross profit", 84, "on")}${pill("t1", st[1][1], "Gross profit", 70, "on", -40)}${pill("t0", st[0][1], "Gross profit", 70, "on", 60)}</div></div></div>`, js.replaceAll("opacity: 0 }, { opacity: 1, duration: 0.02", "opacity: 0 }, { opacity: 1, duration: .02"), end);
}
// ================= 4  the wall =================
{
  ORG = S.stops; const k = "stops", c = local(k), end = r(ENDS[k] - S[k]), g = G("D"), wr = ptd(g.wr[0]), iv = ptd(g.iv[0]), rq = ptd(g.rq[0]);
  const [h, j] = headline("h4", [["STAY AHEAD", 84, 0, c("stay") + .02], ["OF EVERY STOP.", 84, 1, c("stay") + .5]], null, null, 176);
  const t1 = c("inventory") - .02, t2 = c("balances") - .05, t3 = c("requests") - .05;
  let js = enter.turn + "\n" + camera([["#c4", 0]], [[0, 0, wr[0], wr[1], 1.45], [t1 + .5, .85, wr[0] + 90, 390, 1.18], [t2 + .7, 1.2, 498, 411, 1.0]], end) + j; hit("turn", .05, .7);
  const fly = (id, st, t, from, s1, v1, s2, v2) => { js += show(id, t - .42, .05) + `tl.fromTo("#${id}", ${JSON.stringify(from)}, { x: 0, y: 0, rotation: 0, scale: 1, duration: .44, ease: "power3.in" }, ${r(t - .42)});\n` + show(st, t + .02, .07) + hide(id, t + .1, .05) + `tl.fromTo("#c4x", { y: 0 }, { y: 7, duration: .05, yoyo: true, repeat: 1, immediateRender: false }, ${r(t + .02)});\n`; hit("swing", t - .55, .42); hit(s1, t + .01, v1); hit(s2, t + .12, v2); };
  const org = ([x, y]) => `transform-origin:${x}px ${y}px`;
  fly("w4", "d1", t1, { x: 520, y: 420, rotation: 400, scale: 1.9 }, "clank", .75, "ting", .26);
  fly("v4", "d2", t2, { x: 460, y: -260, rotation: -70, scale: 1.7 }, "thud", .5, "paper", .5);
  fly("r4", "d3", t3, { x: 420, y: 480, rotation: 80, scale: 1.7 }, "thud", .5, "paper", .5);
  js += pin("q1", t1 + .16) + pin("q2", t2 + .16) + pin("q3", t3 + .16, "ting-hi", .32);
  const tl0 = t3 + .5; js += ["q1", "q2", "q3"].map((q, i) => lift(q, tl0 + i * .13, tl0 + .3 + i * .13)).join("");
  comp(k, PILL + `#c4x{position:absolute;inset:0}`, `<div id="pg">${h}<div class="win"><div id="c4x"><div class="cam" id="c4">${plate("D0.jpg")}${plate("D1.jpg", "d1")}${plate("D2.jpg", "d2")}${plate("D3.jpg", "d3")}${plate("D_wr.webp", "w4", org(wr))}${plate("D_iv.webp", "v4", org(iv))}${plate("D_rq.webp", "r4", org(rq))}${pill("q1", [wr[0] + 8, wr[1] + 78], "Inventory", 34, "on", -118)}${pill("q2", [iv[0] - 50, iv[1] - 40], "Balances", 74, "on", 50)}${pill("q3", [rq[0] - 20, rq[1] + 112], "Requests", 0, "on", 24)}</div></div></div></div>`, js, end);
}
// ================= 5  the card, the slice =================
{
  ORG = S.fees; const k = "fees", c = local(k), end = r(ENDS[k] - S[k]), g = G("E"), top = pt(g.top[0]), base = pt(g.base[0]), tap = pt(g.tap[0]);
  const [h, j] = headline("h5", [["PROTECT YOUR", 84, 0, c("u2") + .02], ["PROFIT MARGINS.", 84, 1, c("payment") - .08]], null, null, 176);
  const tt = c("processing") - .02, tc = c("costs2") - .04, td = c("informed") - .1;
  let js = enter.lift + "\n" + camera([["#c5", 0]], [[0, 0, 498, 400, 1.02], [tt - 1.0, .85, tap[0] + 60, tap[1] + 110, 1.34], [tc - .28, .75, top[0] - 60, top[1], 1.42], [td - .1, 1.1, 520, 420, 1.06]], end) + j; hit("whoosh", 0, .4); hit("thud", .42, .25);
  js += show("card5", tt - .62, .05) + `tl.fromTo("#card5", { x: -620, y: -330, rotation: -48, scale: 1.7, transformOrigin: "${tap[0]}px ${tap[1]}px" }, { x: 0, y: 0, rotation: 0, scale: 1, duration: .56, ease: "power3.out" }, ${r(tt - .62)});\ntl.to("#card5", { y: 16, duration: .1, ease: "power2.in" }, ${r(tt - .04)});\ntl.to("#card5", { y: -30, duration: .28, ease: "back.out(2)" }, ${r(tt + .18)});\ntl.to("#card5", { x: 700, y: -520, rotation: 60, duration: .5, ease: "power3.in" }, ${r(tt + .5)});\n`; hit("whoosh", tt - .6, .4); hit("beep", tt + .06, .55); hit("card-swipe", tt + .46, .45);
  for (let i = 0; i < 3; i++) js += `tl.fromTo("#w${i}", { scale: .3, opacity: .9 }, { scale: 2.1, opacity: 0, duration: .6, ease: "power2.out", immediateRender: false }, ${r(tt + .06 + i * .12)});\n`;
  js += pin("f1", tc + .22, "pop", .5) + `tl.to("#gr5", { y: -58, duration: .3, ease: "back.out(2.2)" }, ${r(tc)});\ntl.to("#gr5", { x: 118, y: 8, rotation: 9, transformOrigin: "${top[0]}px ${top[1]}px", duration: .42, ease: "power2.inOut" }, ${r(tc + .3)});\ntl.fromTo("#f1", { x: 0, y: -58 }, { x: 118, y: 8, duration: .42, ease: "power2.inOut" }, ${r(tc + .3)});\n`; hit("coins", tc, .5); hit("swing", tc + .22, .4);
  js += lift("f1", tc + .85, td + .1) + pin("f2", td + .2, "ting-hi", .36) + lift("f2", td + .85); hit("sparkle", td + .3, .24);
  comp(k, PILL + `.wv{position:absolute;left:${r(tap[0] - 80)}px;top:${r(tap[1] - 30)}px;width:160px;height:110px;border-radius:50%;border:7px solid ${LIME};opacity:0}`, `<div id="pg">${h}<div class="win"><div class="cam" id="c5">${plate("E0.jpg")}${plate("E_gr.webp", "gr5")}${[0, 1, 2].map((i) => `<div class="wv" id="w${i}"></div>`).join("")}${plate("E_card.webp", "card5")}${pill("f1", [top[0], top[1] - 2], "Processing cost", 70, "nv", 10)}${pill("f2", [base[0] - 14, base[1] - 30], "Your margin", 0, "on", -165)}</div></div></div>`, js, end);
}
// ================= 6  the truck closes, then the cover page =================
{
  ORG = S.end; const k = "end", c = local(k), end = r(TOTAL - S.end), x = c("built") - .42;
  const [h, j] = headline("h6", [["LESS ADMIN.", 74, 0, c("take") + .04], ["MORE TIME FOR", 74, 1, c("control") + .02], ["WHAT MATTERS.", 74, 1, c("control") + .3]], null, null, 84);
  const o = c("control") + .1;
  let js = enter.swing + "\n" + camera([["#c6", 0]], [[0, 0, 498, 440, 1.3], [.3, 1.9, 498, 420, 1.0, "power2.inOut"]], x + .5) + j; hit("swing", 0, .5);
  js += `tl.fromTo("#d6", { y: ${-DH - 6} }, { y: 0, duration: 1.0, ease: "power2.in" }, ${r(o)});\n`; hit("shutter", o, .75); hit("thud", o + .98, .75); hit("impact-bass-1", o + 1.0, .28);
  js += `tl.fromTo("#c6x", { y: 0 }, { y: 9, duration: .05, yoyo: true, repeat: 3 }, ${r(o + 1.0)});\ntl.set("#cv", { visibility: "visible" }, ${r(x + .34)});\ntl.set("#pg", { visibility: "hidden" }, ${r(x + .6)});\n`;
  // cover page
  const e = x + .42; js += `tl.fromTo("#lg7", { scale: 1.45, opacity: 0 }, { scale: 1, opacity: 1, duration: .55, ease: "expo.out" }, ${r(e)});\n`; hit("impact-bass-1", e, .36);
  ["e0", "e1"].forEach((id, i) => { js += `tl.fromTo("#${id}", { yPercent: 112, rotation: 2.2, transformOrigin: "0 100%" }, { yPercent: 0, rotation: 0, duration: .5, ease: "expo.out" }, ${r(e + .2 + i * .16)});\n`; hit("whoosh-short", e + .18 + i * .16, .24); });
  js += `tl.fromTo("#r7", { scaleX: 0 }, { scaleX: 1, duration: .5, ease: "expo.out" }, ${r(e + .5)});\ntl.fromTo("#l7", { opacity: 0, x: -26 }, { opacity: 1, x: 0, duration: .4, ease: "power3.out" }, ${r(e + .56)});\n`;
  js += `tl.fromTo("#van", { x: 760 }, { x: 0, duration: .95, ease: "power3.out" }, ${r(e + .15)});\ntl.to("#van", { x: -16, duration: ${r(end - e - 1.1)}, ease: "none" }, ${r(e + 1.1)});\ntl.fromTo("#wm", { x: 160 }, { x: 0, duration: ${r(end - e)}, ease: "power1.out" }, ${r(e)});\n`; hit("whoosh", e + .15, .4);
  js += land("#ct", { y: 110, scale: .7, rotationX: -40 }, e + .72, .5, 1.6) + `tl.fromTo("#pn", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: .4, ease: "power3.out" }, ${r(e + .72)});\n`; hit("pop", e + .84, .45); hit("ting", e + .9, .26);
  if (HASRSPA) js += `tl.fromTo("#rspa", { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .45, ease: "back.out(1.6)" }, ${r(e + .95)});\n`;
  js += `tl.set("#c7a", { x: 1130, y: 1330 }, 0);\n` + hover("#c7a", "#ct", e + 1.55, 540, 860, { press: e + 1.85, travel: .5, rx: 6, ry: -5, z: 40 }) + `tl.fromTo("#cf", { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: .35, ease: "expo.out" }, ${r(e + 1.9)});\ntl.to("#ct", { color: "${NAVY}", duration: .2 }, ${r(e + 1.92)});\n`; hit("chime", e + 1.92, .4);
  comp(k, `#cv{position:absolute;inset:0;background:#fff;visibility:hidden}#c6x{position:absolute;inset:0}#lg7{position:absolute;left:92px;top:112px;width:560px}.hd7{position:absolute;left:92px;top:420px;font-family:'Orbitron TTP';font-weight:800;font-feature-settings:'ss01','ss02','salt';line-height:1.12;white-space:nowrap}.hd7 .ln{display:block;overflow:hidden;padding:2px 0}.hd7 .ln>span{display:inline-block}
#wm{position:absolute;left:330px;top:930px;width:1050px;opacity:.06}#l7{position:absolute;left:96px;top:660px;font-family:'Arial TTP';font-weight:700;font-size:41px;letter-spacing:-.01em;white-space:nowrap}
.ct{width:540px;height:112px;border-radius:26px;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center;gap:18px;font-size:42px;font-weight:700;letter-spacing:-.02em}.ct .bg{inset:0;border-radius:26px;background:${GREEN}}.ct>*{position:relative}.ct .hl,.ct .bg{position:absolute}#pn{position:absolute;left:660px;top:792px;font-family:'Arial TTP';font-weight:700;font-size:44px;letter-spacing:-.01em;white-space:nowrap}
#van{position:absolute;left:330px;top:905px;width:720px;-webkit-mask-image:linear-gradient(90deg,transparent 2%,#000 16%,#000 86%,transparent 98%);mask-image:linear-gradient(90deg,transparent 2%,#000 16%,#000 86%,transparent 98%)}#rspa{position:absolute;left:92px;top:1010px;width:240px}`,
    `<div id="pg">${h}<div class="win"><div id="c6x"><div class="cam" id="c6">${plate("A_open.jpg")}${door("d6")}</div></div></div></div>
<div id="cv"><img id="wm" src="assets/brand/ttp-mark.svg" alt=""><img id="lg7" src="assets/brand/ttp-logo.svg" alt="ToolTruckPros"><div class="hd7"><span class="ln" style="font-size:67px"><span id="e0">SMARTER OPERATIONS.</span></span><span class="ln g" style="font-size:67px"><span id="e1">STRONGER BUSINESS.</span></span></div><div class="rl" id="r7" style="top:622px"></div><div id="l7">Less admin. More time for what matters.</div>
<img id="van" src="assets/render/van.webp" alt="">${HASRSPA ? `<img id="rspa" src="assets/brand/rspa-all-star-2027.png" alt="RSPA 2027 All-Star Solution Provider">` : ""}
<div class="fly"><div class="c3 k ct" id="ct" style="left:92px;top:762px"><div class="bg" id="cf"></div><div class="hl"></div>${I("globe", 50, "currentColor", 2)}<span>tooltruckpros.com</span></div></div><div id="pn">(407) 853-8665</div>${cur("c7a")}</div>`, js, end);
}
// ================= page furniture: spine, logo, footer =================
{
  ORG = 0; const pages = KEYS.length; let js = `gsap.set("#wipe", { scaleX: 0, transformOrigin: "0 50%" });\n`;
  const at = KEYS.map((k) => S[k]);
  at.forEach((t, i) => { if (!i) return; js += `tl.to("#sp-g", { scaleY: ${r(.18 + .82 * i / (pages - 1))}, duration: .7, ease: "back.out(1.6)" }, ${r(t)});\ntl.to("#pn-in", { y: ${-34 * i}, duration: .5, ease: "expo.inOut" }, ${r(t)});\n`; });
  const e = C.built - .42; // the spine opens across the page and closes again on the cover
  js += `tl.to("#wipe", { scaleX: 1, duration: .34, ease: "power3.in" }, ${r(e)});\ntl.set("#lg, #ft", { opacity: 0 }, ${r(e + .34)});\ntl.to("#wipe", { scaleX: 0, duration: .55, ease: "expo.out" }, ${r(e + .38)});\n`; hit("turn", e - .04, .7); hit("whoosh", e + .3, .4);
  comp("frame", `#spine{position:absolute;left:34px;top:52px;bottom:52px;width:20px;border-radius:10px;overflow:hidden;background:${NAVY}}#sp-g{position:absolute;left:0;bottom:0;width:100%;height:22%;background:${GREEN};transform-origin:50% 100%}
#lg{position:absolute;right:44px;top:40px;width:212px}#ft{position:absolute;left:96px;right:44px;top:1268px;height:34px;display:flex;align-items:center;gap:26px;font-family:'Arial TTP';font-size:28px;line-height:34px}#ft i{flex:1;height:3px;background:${CLOUD}}#ft b{font-weight:700}.pw{height:34px;overflow:hidden}
#wipe{position:absolute;inset:0;background:linear-gradient(${NAVY} 0 78%,${GREEN} 78%)}`,
    `<div id="spine"><div id="sp-g"></div></div><img id="lg" src="assets/brand/ttp-logo.svg" alt="ToolTruckPros"><div id="ft"><b>ToolTruckPros</b><i></i><div class="pw"><div id="pn-in">${at.map((_, i) => `<div>${String(i + 1).padStart(2, "0")}</div>`).join("")}</div></div></div><div id="wipe"></div>`,
    `tl.set("#sp-g", { scaleY: .18 }, 0);\n` + js, TOTAL);
}
// ================= root =================
sfx.sort((a, b) => a[1] - b[1]);
const lanes = [];
const audio = sfx.map(([f, t, v], i) => { const d = Math.min(DU[f], r(TOTAL - t)); let k = lanes.findIndex((e) => e <= t); if (k < 0) k = lanes.push(0) - 1; lanes[k] = r(t + d); return `<audio id="fx-${i}-${f}" class="clip" src="assets/sfx/${f}.mp3" data-start="${t}" data-duration="${d}" data-track-index="${12 + k}" data-volume="${r(v * cfg.sfxGain)}"></audio>`; }).join("\n");
const host = (id, s, d, tr, z) => `<div id="${id}-host" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${r(s)}" data-duration="${r(d)}" data-track-index="${tr}" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="z-index:${z}"></div>`;
fs.writeFileSync("index.html", `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=${W}, height=${H}">
<title>ToolTruckPros explainer</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#fff}#film{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#fff}#film>div{position:absolute;inset:0}</style>
</head>
<body>
<div id="film" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
${KEYS.map((k, i) => host(k, S[k], ENDS[k] - S[k], i % 2, i + 1)).join("\n")}
${host("frame", 0, TOTAL, 2, 20)}
<audio id="vo" class="clip" src="${cfg.voice}" data-start="0" data-duration="${r(cfg.voiceLen)}" data-track-index="10" data-volume="1"></audio>
<audio id="bed" class="clip" src="assets/audio/bed-duck.m4a" data-start="0" data-duration="${TOTAL}" data-track-index="11" data-volume="1"></audio>
${audio}
</div>
<script>window.__timelines = window.__timelines || {}; window.__timelines["main"] = gsap.timeline({ paused: true });</script>
</body>
</html>
`);
fs.writeFileSync("src/cues.json", JSON.stringify({ TOTAL, S, C, sfx }, null, 1));
console.log(`total ${TOTAL}s, ${sfx.length} sound hits on ${lanes.length} lanes`, Object.fromEntries(KEYS.map((k) => [k, r(S[k])])));
