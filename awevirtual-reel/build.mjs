// Generates the AweVirtual reel HyperFrames project (index.html + compositions/*.html).
import fs from "node:fs";
import path from "node:path";

const OUT = process.argv[2];
fs.mkdirSync(path.join(OUT, "compositions"), { recursive: true });

const W = 1080, H = 1920;
const NAVY = "#2C2E79", ORANGE = "#FC8930", INK = "#181A44";

// ---------- markup helpers ----------
// "*word*" => orange accent, "_word_" => navy accent
function words(str) {
  return str.split(" ").map((w) => {
    const inner = w.replace(/\*([^*]+)\*/g, '<span class="o">$1</span>').replace(/_([^_]+)_/g, '<span class="n">$1</span>').replace(/~([^~]+)~/g, '<span class="r">$1</span>');
    return `<span class="w">${inner}</span>`;
  }).join(" ");
}
function head(id, lead, heroLines = [], opt = {}) {
  const top = opt.top ?? 470;
  const size = opt.size ? ` style="font-size:${opt.size}px"` : "";
  return `<div class="row head" id="${id}" style="top:${top}px">
      ${lead ? `<div class="lead">${words(lead)}</div>` : ""}
      ${heroLines.map((l) => `<div class="hero"${size}>${words(l)}</div>`).join("\n      ")}
      ${opt.sub ? `<div class="sub">${opt.sub}</div>` : ""}
    </div>`;
}
const badge = (id, text, orange = false) =>
  `<div class="row" style="top:396px"><div class="badge${orange ? " or" : ""}" id="${id}">${text}</div></div>`;
const cursor = (id) =>
  `<svg class="cursor" id="${id}" width="64" height="64" viewBox="0 0 24 24"><path d="M4 2.5 L4 19.5 L8.6 15.4 L11.6 22 L14.6 20.6 L11.7 14.2 L18 14.2 Z" fill="#fff" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

// ---------- shared css ----------
const CSS = `
#root{position:absolute;inset:0;font-family:'Poppins',sans-serif;color:${INK};overflow:hidden}
.row{position:absolute;left:0;right:0;display:flex;flex-direction:column;align-items:center;text-align:center}
.lead{font-size:46px;font-weight:500;color:#4B4D6E;letter-spacing:-0.01em;line-height:1.3}
.hero{font-size:104px;font-weight:800;letter-spacing:-0.04em;line-height:1.02;color:${INK}}
.sub{margin-top:14px;font-size:40px;font-weight:500;color:#4B4D6E;display:flex;align-items:center;gap:14px}
.w{display:inline-block}
.r{color:#E5484D}
.o{background:linear-gradient(180deg,#FFA65E 0%,#F57A1C 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding:0 0.04em}
.n{background:linear-gradient(180deg,#575CD6 0%,${NAVY} 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding:0 0.04em}
.badge{background:${NAVY};color:#fff;font-size:28px;font-weight:700;letter-spacing:0.08em;padding:8px 26px;border-radius:40px;box-shadow:0 10px 24px -8px rgba(44,46,121,.5)}
.badge.or{background:linear-gradient(180deg,#F98431,#DC5E08);box-shadow:0 10px 24px -8px rgba(252,137,48,.6)}
.pill{display:inline-block;background:linear-gradient(180deg,#F98431,#DC5E08);color:#fff;font-weight:700;font-size:34px;padding:6px 22px;border-radius:40px;box-shadow:0 10px 22px -8px rgba(252,137,48,.6)}
.card{position:absolute;left:192px;width:696px;background:rgba(255,255,255,.9);border:1.5px solid rgba(44,46,121,.08);border-radius:34px;box-shadow:0 40px 70px -30px rgba(44,46,121,.35),0 2px 0 rgba(255,255,255,.9) inset;padding:36px 40px}
.card-h{display:flex;justify-content:space-between;align-items:center;font-size:28px;font-weight:600;height:44px}
.card-h .meta{font-size:28px;font-weight:600;color:${ORANGE}}
.card-h .ttl{display:flex;align-items:center;gap:12px}
.dot{width:14px;height:14px;border-radius:50%;background:${ORANGE};display:inline-block}
.dots{display:flex;gap:8px}.dots i{width:14px;height:14px;border-radius:50%;display:block}
.cursor{position:absolute;left:0;top:0;z-index:50;filter:drop-shadow(0 8px 10px rgba(24,26,68,.3))}
.chip{position:absolute;width:320px;height:76px;border-radius:40px;background:#fff;border:1.5px solid rgba(44,46,121,.12);display:flex;align-items:center;justify-content:center;gap:12px;font-size:30px;font-weight:600;box-shadow:0 14px 30px -16px rgba(44,46,121,.35)}
.chip .dot{background:${NAVY}}
.tag{display:inline-flex;align-items:center;gap:10px;padding:10px 22px;border-radius:30px;font-size:28px;font-weight:600;background:#EEF0FA;color:${NAVY}}
.btn{display:flex;align-items:center;justify-content:center;border-radius:60px;font-weight:700;color:#fff;background:${NAVY};box-shadow:0 18px 34px -14px rgba(44,46,121,.7)}
.icon{position:absolute;left:0;right:0;display:flex;justify-content:center}
`;

// ---------- shared animation helpers (emitted into every scene) ----------
const HELPERS = `
const tl = gsap.timeline({ paused: true });
const $ = (s) => document.querySelectorAll(s);
function headIn(id, t, mode) {
  const lead = $("#" + id + " .lead .w"), hero = $("#" + id + " .hero .w"), sub = $("#" + id + " .sub");
  if (lead.length) tl.fromTo(lead, { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3, ease: "power3.out", stagger: 0.07 }, t);
  const ht = t + (lead.length ? 0.22 : 0);
  if (!hero.length) return;
  if (mode === "rise") tl.fromTo(hero, { opacity: 0, y: 70, filter: "blur(14px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "expo.out", stagger: 0.09 }, ht);
  else if (mode === "scale") tl.fromTo(hero, { opacity: 0, scale: 1.35, filter: "blur(16px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.55, ease: "power4.out", stagger: 0.08 }, ht);
  else tl.fromTo(hero, { opacity: 0, filter: "blur(12px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.4, ease: "power3.out", stagger: 0.09 }, ht);
  if (sub.length) tl.fromTo(sub, { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.35, ease: "power3.out" }, ht + 0.35);
}
function typeLead(id, t, cps) {
  const el = document.querySelector("#" + id + " .lead");
  const chars = [];
  el.querySelectorAll(".w").forEach((w) => { const txt = w.textContent; w.textContent = ""; for (const ch of txt) { const s = document.createElement("span"); s.textContent = ch; w.appendChild(s); chars.push(s); } });
  tl.fromTo(chars, { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: 1 / (cps || 22) }, t);
  return chars.length / (cps || 22);
}
function headOut(id, t) {
  tl.fromTo($("#" + id + " .w, #" + id + " .sub"), { opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(10px)", duration: 0.22, ease: "power2.in", stagger: 0.02, immediateRender: false }, t);
}
function show(sel, t, from, dur, ease) {
  from = Object.assign({ opacity: 0 }, from || {});
  const to = { opacity: 1, duration: dur || 0.5, ease: ease || "expo.out" };
  for (const k in from) if (k !== "opacity") to[k] = k === "filter" ? "blur(0px)" : (k === "scale" || k === "scaleX" || k === "scaleY") ? 1 : 0;
  tl.fromTo(sel, from, to, t);
}
function hide(sel, t, extra, dur) {
  tl.to(sel, Object.assign({ opacity: 0, filter: "blur(10px)", duration: dur || 0.25, ease: "power2.in" }, extra || {}), t);
}
function pop(sel, t) { tl.fromTo(sel, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2.2)" }, t); }
function cur(id, moves) {
  const c = "#" + id;
  tl.set(c, { x: moves[0][1] + 260, y: moves[0][2] + 420, opacity: 0, transformOrigin: "0 0" }, 0);
  moves.forEach(([t, x, y, d, click]) => {
    tl.to(c, { opacity: 1, duration: 0.15 }, t);
    tl.to(c, { x: x, y: y, duration: d, ease: "power3.inOut" }, t);
    if (click) { tl.to(c, { scale: 0.8, duration: 0.07, ease: "power2.in" }, t + d); tl.to(c, { scale: 1, duration: 0.2, ease: "power2.out" }, t + d + 0.07); }
  });
}
function press(sel, t) { tl.to(sel, { scale: 0.93, duration: 0.07, ease: "power2.in" }, t); tl.to(sel, { scale: 1, duration: 0.3, ease: "back.out(3)" }, t + 0.07); }
function count(sel, t, a, b, dur, ease) {
  const el = document.querySelector(sel); const o = { v: a };
  tl.fromTo(o, { v: a }, { v: b, duration: dur, ease: ease || "power2.inOut", onUpdate: () => { el.textContent = Math.round(o.v) + "%"; } }, t);
}
`;

function scene(id, dur, html, js) {
  return `<template>
  <style>${CSS}</style>
  <div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}">
    ${html}
  </div>
  <script>
    ${HELPERS}
    ${js}
    window.__timelines["${id}"] = tl;
  </script>
</template>
`;
}

// ---------- scenes ----------
const scenes = [];
const S = (id, dur, html, js, sfx) => scenes.push({ id, dur, html, js, sfx });

// 1. HOOK -----------------------------------------------------------
{
  const rows = ["Reply to client emails", "Schedule this week's posts", "Update the CRM", "Design 3 Instagram graphics"];
  S("hook", 5,
    `${head("hk-h", "How to delegate", ["Your", "*Busywork*"], { top: 410, size: 124, sub: `<span class="w">with your own</span><span class="pill" id="hk-pill">Virtual Assistant</span>` })}
    <div class="card" id="hk-card" style="top:850px;height:330px">
      <div class="card-h"><div class="ttl"><div class="dots"><i style="background:#FF6B5E"></i><i style="background:#FFC24A"></i><i style="background:#3CC98A"></i></div>Monday · To-do</div><div class="meta">4 tasks</div></div>
      ${rows.map((r, i) => `<div class="task" style="position:absolute;left:40px;right:40px;top:${100 + i * 56}px;display:flex;align-items:center;gap:20px;font-size:28px;font-weight:500">
        <div style="position:relative;width:34px;height:34px;border-radius:10px;border:2.5px solid #C9CCE6">
          <div class="hk-box" id="hk-b${i}" style="position:absolute;inset:-2.5px;border-radius:10px;background:${NAVY};display:flex;align-items:center;justify-content:center"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        </div>
        <div style="position:relative"><span id="hk-t${i}">${r}</span><div id="hk-s${i}" style="position:absolute;left:0;right:0;top:52%;height:3px;background:#9A9CB8;transform-origin:left center"></div></div>
      </div>`).join("")}
    </div>
    <div id="hk-tile1" style="position:absolute;left:116px;top:1130px;width:120px;height:120px;border-radius:30px;background:#fff;box-shadow:0 24px 40px -18px rgba(44,46,121,.45);display:flex;align-items:center;justify-content:center">
      <svg width="62" height="62" viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="${NAVY}"/><path d="M3.5 7l8.5 6 8.5-6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    <div id="hk-tile2" style="position:absolute;left:846px;top:806px;width:120px;height:120px;border-radius:30px;background:#fff;box-shadow:0 24px 40px -18px rgba(44,46,121,.45);display:flex;align-items:center;justify-content:center">
      <svg width="62" height="62" viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="16.5" rx="3" fill="${ORANGE}"/><rect x="3" y="4.5" width="18" height="5" rx="2" fill="#E2701A"/><path d="M8 2.5v4M16 2.5v4" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="14" r="1.4" fill="#fff"/><circle cx="15" cy="14" r="1.4" fill="#fff"/><circle cx="9" cy="17.6" r="1.4" fill="#fff"/></svg></div>`,
    `tl.set("#hk-pill", { transformOrigin: "50% 50%" }, 0);
     tl.fromTo("#hk-pill", { scale: 0.85 }, { scale: 1, duration: 0.5, ease: "back.out(3)" }, 0.05);
     tl.fromTo("#hk-card", { y: 40 }, { y: 0, duration: 0.9, ease: "expo.out" }, 0);
     tl.fromTo("#hk-tile1", { rotation: -14, y: 30, scale: 0.9 }, { rotation: -8, y: 0, scale: 1, duration: 1, ease: "expo.out" }, 0.1);
     tl.fromTo("#hk-tile2", { rotation: 16, y: -30, scale: 0.9 }, { rotation: 9, y: 0, scale: 1, duration: 1, ease: "expo.out" }, 0.15);
     for (let i = 0; i < 4; i++) {
       const t = 0.9 + i * 0.7;
       tl.fromTo("#hk-b" + i, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, t);
       tl.fromTo("#hk-s" + i, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power3.out" }, t + 0.08);
       tl.fromTo("#hk-t" + i, { color: "${INK}" }, { color: "#9A9CB8", duration: 0.3 }, t + 0.08);
     }
     headOut("hk-h", 4.55);
     hide("#hk-card, #hk-tile1, #hk-tile2", 4.6, { y: 40 }, 0.3);`,
    [[0.9, "click-soft", 0.5], [1.6, "click-soft", 0.5], [2.3, "click-soft", 0.5], [3.0, "click-soft", 0.5]]);
}

// 2. INTRO ----------------------------------------------------------
S("intro", 8,
  `${head("in-h1", "Hello,", ["_Founders_"])}
   ${head("in-h2", "Today I'll show you how to", ["Get Your", "*Time* *Back*"])}
   ${head("in-h3", "With the help of a", ["_Virtual_", "_Assistant_"])}
   ${head("in-h4", "So,", [], { top: 760 })}
   <div class="icon" style="top:860px"><div id="in-orb" style="width:230px;height:230px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0%,#C8CBF6 14%,#6B70DA 48%,${NAVY} 100%);box-shadow:0 40px 60px -20px rgba(44,46,121,.55)"></div></div>
   <svg id="in-sp1" style="position:absolute;left:330px;top:850px" width="64" height="64" viewBox="0 0 24 24"><path d="M12 1 C12.8 8 16 11.2 23 12 C16 12.8 12.8 16 12 23 C11.2 16 8 12.8 1 12 C8 11.2 11.2 8 12 1Z" fill="${ORANGE}"/></svg>
   <svg id="in-sp2" style="position:absolute;left:700px;top:1030px" width="44" height="44" viewBox="0 0 24 24"><path d="M12 1 C12.8 8 16 11.2 23 12 C16 12.8 12.8 16 12 23 C11.2 16 8 12.8 1 12 C8 11.2 11.2 8 12 1Z" fill="${ORANGE}"/></svg>
   <svg id="in-sp3" style="position:absolute;left:690px;top:860px" width="34" height="34" viewBox="0 0 24 24"><path d="M12 1 C12.8 8 16 11.2 23 12 C16 12.8 12.8 16 12 23 C11.2 16 8 12.8 1 12 C8 11.2 11.2 8 12 1Z" fill="${NAVY}"/></svg>
   <div class="row" style="top:850px"><div class="btn" id="in-btn" style="width:520px;height:110px;font-size:42px;gap:16px">Let's get started <span style="font-size:46px">→</span></div></div>
   ${cursor("in-cur")}`,
  `headIn("in-h1", 0.05, "scale"); headOut("in-h1", 1.45);
   typeLead("in-h2", 1.7, 30); headIn2();
   function headIn2(){ tl.fromTo($("#in-h2 .hero .w"), { opacity: 0, y: 60, filter: "blur(14px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "expo.out", stagger: 0.1 }, 2.65); }
   headOut("in-h2", 4.15);
   headIn("in-h3", 4.4, "blur");
   show("#in-orb", 4.7, { scale: 0.3, filter: "blur(20px)" }, 0.8, "expo.out");
   pop("#in-sp1", 5.05); pop("#in-sp3", 5.2); pop("#in-sp2", 5.3);
   tl.to("#in-orb", { y: -16, duration: 1.2, ease: "sine.inOut" }, 5.0);
   headOut("in-h3", 6.0); hide("#in-orb, #in-sp1, #in-sp2, #in-sp3", 6.0, { scale: 0.6 }, 0.25);
   headIn("in-h4", 6.2, "blur");
   show("#in-btn", 6.3, { y: 40, scale: 0.9 }, 0.6, "expo.out");
   cur("in-cur", [[6.55, 640, 930, 0.5, true]]);
   press("#in-btn", 7.05);
   tl.to("#in-btn", { backgroundColor: "${ORANGE}", duration: 0.15 }, 7.07);
   headOut("in-h4", 7.45); hide("#in-btn, #in-cur", 7.45, { scale: 1.15 }, 0.3);`,
  [[0.05, "whoosh", 0.35], [1.7, "typing", 0.35], [5.05, "sparkle", 0.4], [7.05, "click", 0.8]]);

// 3. STEP 01 --------------------------------------------------------
{
  const chips = ["Emails", "Scheduling", "Social Media", "Design", "Data Entry", "Research"];
  const pos = chips.map((_, i) => [i % 2 ? 560 : 200, 840 + Math.floor(i / 2) * 104]);
  S("s1", 11,
    `${badge("s1-badge", "STEP 01")}
     ${head("s1-h1", "", ["List Your", "*Tasks*"])}
     ${head("s1-h2", "First, write down", ["Everything", "*You* *Do*"])}
     ${head("s1-h3", "Then pick the", ["_Repeatable_", "Ones"])}
     <div class="icon" style="top:800px"><svg id="s1-ico" width="300" height="330" viewBox="0 0 120 132">
        <rect x="14" y="14" width="92" height="112" rx="16" fill="#fff" stroke="#D9DCF2" stroke-width="2"/>
        <rect x="40" y="6" width="40" height="18" rx="9" fill="${NAVY}"/>
        <rect x="28" y="44" width="14" height="14" rx="4" fill="${ORANGE}"/><rect x="50" y="47" width="42" height="8" rx="4" fill="#C9CCE6"/>
        <rect x="28" y="70" width="14" height="14" rx="4" fill="${NAVY}"/><rect x="50" y="73" width="34" height="8" rx="4" fill="#C9CCE6"/>
        <rect x="28" y="96" width="14" height="14" rx="4" fill="${NAVY}"/><rect x="50" y="99" width="38" height="8" rx="4" fill="#C9CCE6"/></svg></div>
     ${chips.map((c, i) => `<div class="chip" id="s1-c${i}" style="left:${pos[i][0]}px;top:${pos[i][1]}px"><span class="dot" id="s1-d${i}"></span><span id="s1-l${i}">${c}</span></div>`).join("\n")}
     ${cursor("s1-cur")}`,
    `pop("#s1-badge", 0.05);
     headIn("s1-h1", 0.2, "rise");
     show("#s1-ico", 0.45, { y: 60, scale: 0.85, filter: "blur(12px)" }, 0.8);
     headOut("s1-h1", 2.35); hide("#s1-ico", 2.35, { y: 30 }, 0.25);
     headIn("s1-h2", 2.6, "blur");
     ${chips.map((_, i) => `show("#s1-c${i}", ${(3.05 + i * 0.09).toFixed(2)}, { y: 40, scale: 0.92 }, 0.6);`).join(" ")}
     headOut("s1-h2", 5.45);
     headIn("s1-h3", 5.7, "scale");
     cur("s1-cur", [[6.1, ${pos[0][0] + 150}, ${pos[0][1] + 40}, 0.55, true], [6.85, ${pos[1][0] + 150}, ${pos[1][1] + 40}, 0.5, true], [7.55, ${pos[2][0] + 150}, ${pos[2][1] + 40}, 0.5, true], [8.4, 820, 1220, 0.6, false]]);
     [[0, 6.65], [1, 7.35], [2, 8.05]].forEach(([i, t]) => {
       press("#s1-c" + i, t);
       tl.to("#s1-c" + i, { backgroundColor: "${NAVY}", borderColor: "${NAVY}", color: "#fff", duration: 0.15 }, t + 0.03);
       tl.to("#s1-d" + i, { backgroundColor: "${ORANGE}", duration: 0.15 }, t + 0.03);
     });
     tl.to("#s1-c3, #s1-c4, #s1-c5", { opacity: 0.35, duration: 0.4, ease: "power2.out" }, 8.5);
     headOut("s1-h3", 10.3); hide("#s1-badge", 10.35, { scale: 0.8 }, 0.2);
     hide("${chips.map((_, i) => "#s1-c" + i).join(", ")}, #s1-cur", 10.3, { y: 30 }, 0.28);`,
    [[0.05, "pop", 0.5], [0.2, "whoosh-short", 0.35], [3.05, "pop", 0.4], [6.65, "click", 0.8], [7.35, "click", 0.8], [8.05, "click", 0.8]]);
}

// 4. STEP 02 --------------------------------------------------------
{
  const lines = ["Post 3 times a week on Instagram.", "Use our brand colours and fonts.", "Send drafts for approval by Friday."];
  S("s2", 13,
    `${badge("s2-badge", "STEP 02")}
     ${head("s2-h1", "Write a", ["Clear", "*Brief*"])}
     ${head("s2-h2", "Describe the", ["_Outcome_"])}
     ${head("s2-h3", "Then list your", ["*Tools*"])}
     ${head("s2-h4", "The clearer the brief,", ["Better", "*Results*"])}
     <div class="icon" style="top:820px"><svg id="s2-ico" width="320" height="320" viewBox="0 0 120 120">
        <rect x="18" y="10" width="72" height="96" rx="14" fill="#fff" stroke="#D9DCF2" stroke-width="2"/>
        <rect x="30" y="30" width="40" height="7" rx="3.5" fill="${NAVY}"/><rect x="30" y="46" width="48" height="6" rx="3" fill="#C9CCE6"/><rect x="30" y="60" width="36" height="6" rx="3" fill="#C9CCE6"/><rect x="30" y="74" width="44" height="6" rx="3" fill="#C9CCE6"/>
        <g transform="rotate(40 86 74)"><rect x="80" y="36" width="13" height="58" rx="4" fill="${ORANGE}"/><path d="M80 94 L86.5 106 L93 94Z" fill="${INK}"/><rect x="80" y="36" width="13" height="10" rx="3" fill="${NAVY}"/></g></svg></div>
     <div class="card" id="s2-card" style="top:780px;height:420px">
       <div class="card-h"><div class="ttl"><svg width="34" height="34" viewBox="0 0 24 24"><rect x="3" y="2" width="18" height="20" rx="4" fill="${NAVY}"/><path d="M7 8h10M7 12h10M7 16h6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>brief.doc</div><div class="meta" id="s2-meta">● Writing</div></div>
       <div style="position:absolute;left:40px;right:40px;top:104px;font-size:30px;line-height:1.55;font-weight:500;text-align:left" id="s2-text">${lines.map((l, i) => `<div id="s2-l${i}">${[...l].map((ch) => `<span>${ch === " " ? "&nbsp;" : ch}</span>`).join("")}</div>`).join("")}</div>
       <div style="position:absolute;left:40px;right:40px;top:300px;display:flex;gap:12px;flex-wrap:wrap">
         <span class="tag" id="s2-t0"><span class="dot" style="background:#7D5CF6"></span>Canva</span>
         <span class="tag" id="s2-t1"><span class="dot" style="background:#2FA866"></span>Google Drive</span>
         <span class="tag" id="s2-t2"><span class="dot" style="background:${INK}"></span>Notion</span>
       </div>
     </div>
     <div class="card" id="s2-meter" style="top:820px;height:270px">
       <div class="card-h"><div class="ttl" style="color:#6A6C8C">Brief clarity</div>
         <div style="width:76px;height:76px;border-radius:22px;background:${NAVY};display:flex;align-items:center;justify-content:center;margin-top:30px"><svg width="40" height="40" viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="#fff"/></svg></div></div>
       <div id="s2-pct" style="position:absolute;left:40px;top:96px;font-size:80px;font-weight:800;letter-spacing:-0.03em">6%</div>
       <div style="position:absolute;left:40px;right:40px;top:212px;height:20px;border-radius:10px;background:#E9EBF6;overflow:hidden"><div id="s2-bar" style="width:100%;height:100%;border-radius:10px;background:linear-gradient(90deg,${NAVY},#7A6FD0,${ORANGE});transform-origin:left center"></div></div>
     </div>`,
    `pop("#s2-badge", 0.05);
     headIn("s2-h1", 0.2, "rise");
     show("#s2-ico", 0.45, { y: 60, rotation: -6, filter: "blur(12px)" }, 0.8);
     headOut("s2-h1", 2.3); hide("#s2-ico", 2.3, { y: 30 }, 0.25);
     headIn("s2-h2", 2.5, "blur");
     show("#s2-card", 2.7, { y: 60, scale: 0.95 }, 0.7);
     tl.set("#s2-text span, #s2-t0, #s2-t1, #s2-t2", { opacity: 0 }, 0);
     tl.to("#s2-text span", { opacity: 1, duration: 0.01, stagger: 0.026 }, 3.2);
     tl.to("#s2-meta", { opacity: 0.35, duration: 0.25, yoyo: true, repeat: 9, ease: "sine.inOut" }, 3.2);
     headOut("s2-h2", 6.0);
     headIn("s2-h3", 6.2, "scale");
     pop("#s2-t0", 6.55); pop("#s2-t1", 6.7); pop("#s2-t2", 6.85);
     tl.to("#s2-meta", { color: "#22A06B", duration: 0.2 }, 7.3);
          headOut("s2-h3", 8.3); hide("#s2-card", 8.3, { y: -30, scale: 0.96 }, 0.3);
     headIn("s2-h4", 8.55, "blur");
     show("#s2-meter", 8.65, { y: 50, scale: 0.95 }, 0.7);
     tl.fromTo("#s2-bar", { scaleX: 0.06 }, { scaleX: 1, duration: 2.6, ease: "power2.inOut" }, 9.2);
     count("#s2-pct", 9.2, 6, 100, 2.6);
     tl.to("#s2-pct", { color: "#22A06B", duration: 0.25 }, 11.8);
     headOut("s2-h4", 12.3); hide("#s2-meter", 12.3, { y: 30 }, 0.28); hide("#s2-badge", 12.35, { scale: 0.8 }, 0.2);`,
    [[0.05, "pop", 0.5], [0.2, "whoosh", 0.35], [3.2, "typing", 0.35], [4.7, "typing", 0.3], [6.55, "pop", 0.45], [11.8, "chime", 0.4]]);
}

// 5. STEP 03 --------------------------------------------------------
{
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const slots = ["9:00 AM", "10:30 AM", "2:00 PM"];
  S("s3", 10,
    `${badge("s3-badge", "STEP 03")}
     ${head("s3-h1", "Now, reach out to", ["_Awe_*Virtual*"].map((s) => s.replace("_Awe_*Virtual*", "_Awe_*Virtual*")))}
     ${head("s3-h2", "Book a", ["_Discovery_", "*Call*"])}
     ${head("s3-h3", "Then meet", ["Your *VA*"])}
     <div class="row" style="top:800px"><div id="s3-logo" style="width:340px;height:340px;border-radius:80px;background:#fff;box-shadow:0 40px 70px -30px rgba(44,46,121,.45);display:flex;align-items:center;justify-content:center"><img src="assets/av-logo.png" style="width:250px"/></div></div>
     <div class="card" id="s3-cal" style="top:800px;height:430px">
       <div class="card-h"><div class="ttl"><span class="dot"></span>Book a call</div><div class="meta" style="color:#6A6C8C">AweVirtual</div></div>
       <div style="position:absolute;left:40px;right:40px;top:104px;display:flex;justify-content:space-between">
         ${days.map((d, i) => `<div id="s3-d${i}" style="width:110px;height:100px;border-radius:24px;background:#F1F2FA;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:28px;font-weight:600">${d}<span style="width:10px;height:10px;border-radius:50%;background:${i === 2 ? ORANGE : "#C9CCE6"};margin-top:8px"></span></div>`).join("")}
       </div>
       <div style="position:absolute;left:40px;right:40px;top:226px;display:flex;justify-content:space-between">
         ${slots.map((s, i) => `<div id="s3-s${i}" style="width:190px;height:66px;border-radius:33px;border:2px solid #DADDF0;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:600">${s}</div>`).join("")}
       </div>
       <div class="btn" id="s3-book" style="position:absolute;left:40px;right:40px;top:316px;height:76px;font-size:32px"><span id="s3-bt1">Book call</span><span id="s3-bt2" style="position:absolute">✓ Call booked</span></div>
     </div>
     <div class="card" id="s3-va" style="top:800px;height:330px">
       <div style="display:flex;gap:28px;align-items:center">
         <div style="width:130px;height:130px;border-radius:50%;background:linear-gradient(160deg,#575CD6,${NAVY});border:6px solid ${ORANGE};display:flex;align-items:center;justify-content:center"><svg width="70" height="70" viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4.2" fill="#fff"/><path d="M3.8 21c.8-4.4 4.2-6.6 8.2-6.6s7.4 2.2 8.2 6.6" fill="#fff"/></svg></div>
         <div style="text-align:left"><div style="font-size:36px;font-weight:700;letter-spacing:-0.02em">Your Virtual Assistant</div><div style="font-size:28px;font-weight:600;color:#22A06B;margin-top:4px" id="s3-ready">● Ready to start</div></div>
       </div>
       <div style="position:absolute;left:40px;right:40px;top:214px;display:flex;gap:12px">
         <span class="tag" id="s3-g0">Admin</span><span class="tag" id="s3-g1">Social Media</span><span class="tag" id="s3-g2">Design</span>
       </div>
     </div>
     ${cursor("s3-cur")}`,
    `pop("#s3-badge", 0.05);
     headIn("s3-h1", 0.2, "blur");
     tl.fromTo("#s3-logo", { opacity: 0, scale: 0.5, rotation: -10, filter: "blur(14px)" }, { opacity: 1, scale: 1, rotation: 0, filter: "blur(0px)", duration: 0.75, ease: "back.out(1.6)" }, 0.55);
     headOut("s3-h1", 2.35); hide("#s3-logo", 2.35, { scale: 0.8 }, 0.25);
     headIn("s3-h2", 2.6, "rise");
     show("#s3-cal", 2.8, { y: 60, scale: 0.95 }, 0.7);
     tl.set("#s3-bt2", { opacity: 0 }, 0);
     cur("s3-cur", [[3.4, 560, 960, 0.5, true], [4.1, 560, 1060, 0.45, true], [4.8, 600, 1150, 0.45, true], [5.6, 840, 1260, 0.6, false]]);
     press("#s3-d2", 3.9); tl.to("#s3-d2", { backgroundColor: "${NAVY}", color: "#fff", duration: 0.15 }, 3.93);
     press("#s3-s1", 4.55); tl.to("#s3-s1", { backgroundColor: "${ORANGE}", borderColor: "${ORANGE}", color: "#fff", duration: 0.15 }, 4.58);
     press("#s3-book", 5.25);
     tl.to("#s3-book", { backgroundColor: "#22A06B", duration: 0.2 }, 5.3);
     tl.to("#s3-bt1", { opacity: 0, filter: "blur(6px)", duration: 0.15 }, 5.3);
     tl.fromTo("#s3-bt2", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.2, immediateRender: false }, 5.4);
     headOut("s3-h2", 6.35); hide("#s3-cal, #s3-cur", 6.35, { y: -30, scale: 0.96 }, 0.3);
     headIn("s3-h3", 6.6, "scale");
     show("#s3-va", 6.75, { y: 60, scale: 0.95 }, 0.7);
     pop("#s3-g0", 7.25); pop("#s3-g1", 7.38); pop("#s3-g2", 7.51);
     headOut("s3-h3", 9.3); hide("#s3-va", 9.3, { y: 30 }, 0.28); hide("#s3-badge", 9.35, { scale: 0.8 }, 0.2);`,
    [[0.05, "pop", 0.5], [0.55, "whoosh-short", 0.35], [3.9, "click", 0.8], [4.55, "click", 0.8], [5.25, "click", 0.8], [5.4, "chime", 0.4], [7.25, "pop", 0.4]]);
}

// 6. IMPORTANT ------------------------------------------------------
{
  const steps = ["1. Pull ideas from the content sheet", "2. Design posts in Canva", "3. Write captions in our voice", "4. Schedule after <span id=\"im-hl\" style=\"border-radius:8px;padding:0 6px\">approval</span>"];
  S("imp", 9,
    `${badge("im-badge", "IMPORTANT", true)}
     ${head("im-h1", "One important", ["*Thing!*"])}
     ${head("im-h2", "Always share", ["Your *SOPs*"])}
     ${head("im-h3", "Otherwise, you may get", ["~Guesswork~"])}
     ${head("im-h4", "instead of", ["_Results_"])}
     <div class="icon" style="top:800px"><svg id="im-warn" width="300" height="270" viewBox="0 0 120 108"><defs><linearGradient id="im-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB06E"/><stop offset="1" stop-color="#F06A10"/></linearGradient></defs><path d="M60 6 C64 6 66 8 68 11 L114 90 C117 96 114 102 107 102 L13 102 C6 102 3 96 6 90 L52 11 C54 8 56 6 60 6Z" fill="url(#im-g)"/><rect x="54" y="34" width="12" height="38" rx="6" fill="#fff"/><circle cx="60" cy="86" r="7" fill="#fff"/></svg></div>
     <div class="card" id="im-sop" style="top:800px;height:380px">
       <div class="card-h"><div class="ttl"><span class="dot"></span>SOP · Weekly content</div><div class="meta" style="color:#6A6C8C">v1</div></div>
       ${steps.map((s, i) => `<div id="im-s${i}" style="position:absolute;left:40px;right:40px;top:${104 + i * 64}px;font-size:30px;font-weight:500;text-align:left">${s}</div>`).join("")}
     </div>
     ${[["im-ta", 196, "Vague request", "Guesswork", "#E5484D", false], ["im-tb", 584, "Clear SOP", "Results", "#22A06B", true]].map(([id, x, a, b, c, good]) => `
     <div class="card" id="${id}" style="left:${x}px;width:300px;top:820px;height:320px;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">
       <div style="width:120px;height:120px;border-radius:30px;background:${good ? NAVY : "#9A9CB8"};display:flex;align-items:center;justify-content:center">${good
         ? `<svg width="64" height="64" viewBox="0 0 24 24"><path d="M6 7h12M6 12h12M6 17h8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`
         : `<svg width="64" height="64" viewBox="0 0 24 24"><text x="12" y="18" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="17" fill="#fff">?</text></svg>`}</div>
       <div style="font-size:30px;font-weight:700;margin-top:10px">${a}</div>
       <div style="font-size:26px;font-weight:600;color:${c}">${b}</div>
       <div id="${id}-mk" style="position:absolute;right:-16px;top:-16px;width:64px;height:64px;border-radius:50%;background:${c};display:flex;align-items:center;justify-content:center;box-shadow:0 10px 20px -6px ${c}">${good
         ? `<svg width="34" height="34" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
         : `<svg width="30" height="30" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>`}</div>
     </div>`).join("")}`,
    `pop("#im-badge", 0.05);
     headIn("im-h1", 0.2, "scale");
     tl.fromTo("#im-warn", { opacity: 0, scale: 0.3, rotation: -12 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.7, ease: "back.out(2)" }, 0.5);
     tl.to("#im-warn", { rotation: 6, duration: 0.08, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.25);
     headOut("im-h1", 2.2); hide("#im-warn", 2.2, { scale: 0.7 }, 0.25);
     headIn("im-h2", 2.45, "blur");
     show("#im-sop", 2.6, { y: 60, scale: 0.95 }, 0.7);
     ${[0, 1, 2, 3].map((i) => `show("#im-s${i}", ${(3.0 + i * 0.18).toFixed(2)}, { x: -30, filter: "blur(8px)" }, 0.45);`).join(" ")}
     tl.fromTo("#im-hl", { backgroundColor: "rgba(252,137,48,0)" }, { backgroundColor: "rgba(252,137,48,0.3)", duration: 0.35 }, 4.3);
     headOut("im-h2", 5.1); hide("#im-sop", 5.1, { y: -30 }, 0.3);
     headIn("im-h3", 5.35, "rise");
     show("#im-ta", 5.5, { y: 60, scale: 0.9 }, 0.7);
     tl.fromTo("#im-tb", { opacity: 0, y: 60, scale: 0.9 }, { opacity: 0.4, y: 0, scale: 1, duration: 0.7, ease: "expo.out" }, 5.6);
     pop("#im-ta-mk", 6.2); tl.set("#im-tb-mk", { opacity: 0 }, 0);
     headOut("im-h3", 6.95);
     headIn("im-h4", 7.15, "scale");
     tl.to("#im-ta", { opacity: 0.4, scale: 0.94, duration: 0.35, ease: "power2.out" }, 7.3);
     tl.to("#im-tb", { opacity: 1, scale: 1.06, duration: 0.45, ease: "back.out(2)" }, 7.3);
     pop("#im-tb-mk", 7.5);
     headOut("im-h4", 8.45); hide("#im-ta, #im-tb", 8.45, { y: 30 }, 0.28); hide("#im-badge", 8.5, { scale: 0.8 }, 0.2);`,
    [[0.05, "pop", 0.5], [0.5, "impact-bass-1", 0.35], [6.2, "pop", 0.45], [7.5, "chime", 0.4]]);
}

// 7. FINAL STEP -----------------------------------------------------
S("fin", 8,
  `${badge("fn-badge", "FINAL STEP", true)}
   ${head("fn-h1", "Hand it over &", ["Track", "*Progress*"])}
   ${head("fn-h2", "Let your VA", ["Get to *Work*"])}
   ${head("fn-h3", "Once it's done,", ["*Review*"])}
   <div class="icon" style="top:810px"><svg id="fn-ico" width="300" height="300" viewBox="0 0 24 24"><path d="M2.5 11.2 L21 3 L15.6 21 L11.4 13.4 Z" fill="${NAVY}"/><path d="M11.4 13.4 L21 3 L8.6 15.8 Z" fill="${ORANGE}"/><path d="M11.4 13.4 L2.5 11.2 L21 3Z" fill="#575CD6"/></svg></div>
   <div class="card" id="fn-card" style="top:790px;height:420px">
     <div class="card-h"><div class="ttl"><span class="dot"></span><span id="fn-st">Working on your tasks…</span></div></div>
     <div style="position:absolute;left:40px;top:100px;width:190px;height:190px">
       <svg width="190" height="190" viewBox="0 0 190 190" style="position:absolute;left:0;top:0"><circle cx="95" cy="95" r="78" fill="none" stroke="#E9EBF6" stroke-width="16"/><circle id="fn-ring" cx="95" cy="95" r="78" fill="none" stroke="${NAVY}" stroke-width="16" stroke-linecap="round" stroke-dasharray="490" stroke-dashoffset="490" transform="rotate(-90 95 95)"/></svg>
       <div id="fn-pct" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:44px;font-weight:800">0%</div>
     </div>
     <div style="position:absolute;left:266px;right:40px;top:100px;display:grid;grid-template-columns:1fr 1fr;gap:16px">
       ${[NAVY, ORANGE, "#8C90E8", "#FFB97F"].map((c, i) => `<div style="height:87px;border-radius:20px;background:#EEF0F8;position:relative;overflow:hidden"><div id="fn-t${i}" style="position:absolute;inset:0;background:${c};transform-origin:left center"></div></div>`).join("")}
     </div>
     <div style="position:absolute;left:40px;right:40px;top:322px;display:flex;align-items:center;justify-content:space-between">
       <div style="display:flex;align-items:center;gap:14px;font-size:28px;font-weight:600"><svg width="40" height="40" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="3.5" fill="${NAVY}"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>weekly-report.pdf</div>
       <div class="btn" id="fn-btn" style="width:190px;height:64px;font-size:28px;background:#C9CCE6;box-shadow:none;position:relative"><span id="fn-b1">Review</span><span id="fn-b2" style="position:absolute">✓ Approved</span></div>
     </div>
   </div>
   ${cursor("fn-cur")}`,
  `pop("#fn-badge", 0.05);
   headIn("fn-h1", 0.2, "rise");
   tl.fromTo("#fn-ico", { opacity: 0, x: -160, y: 120, scale: 0.6, filter: "blur(14px)" }, { opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)", duration: 0.8, ease: "expo.out" }, 0.45);
   headOut("fn-h1", 2.0); tl.to("#fn-ico", { opacity: 0, x: 220, y: -160, scale: 0.6, filter: "blur(10px)", duration: 0.35, ease: "power3.in" }, 2.0);
   headIn("fn-h2", 2.25, "blur");
   show("#fn-card", 2.4, { y: 60, scale: 0.95 }, 0.7);
   tl.set("#fn-b2", { opacity: 0 }, 0);
   tl.fromTo("#fn-ring", { attr: { "stroke-dashoffset": 490 } }, { attr: { "stroke-dashoffset": 0 }, duration: 2.6, ease: "power2.inOut" }, 2.9);
   count("#fn-pct", 2.9, 0, 100, 2.6);
   ${[0, 1, 2, 3].map((i) => `tl.fromTo("#fn-t${i}", { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: "power3.out" }, ${(3.1 + i * 0.55).toFixed(2)});`).join(" ")}
   tl.to("#fn-ring", { stroke: "#22A06B", duration: 0.25 }, 5.5);
   tl.to("#fn-pct", { color: "#22A06B", duration: 0.25 }, 5.5);
   tl.to("#fn-st", { color: "#22A06B", duration: 0.2 }, 5.5);
   tl.to("#fn-btn", { backgroundColor: "${NAVY}", boxShadow: "0 18px 34px -14px rgba(44,46,121,.7)", duration: 0.25 }, 5.6);
   headOut("fn-h2", 5.55);
   headIn("fn-h3", 5.75, "scale");
   cur("fn-cur", [[6.0, 780, 1150, 0.55, true], [7.0, 880, 1300, 0.5, false]]);
   press("#fn-btn", 6.55);
   tl.to("#fn-btn", { backgroundColor: "#22A06B", duration: 0.2 }, 6.6);
   tl.to("#fn-b1", { opacity: 0, duration: 0.12 }, 6.6);
   tl.fromTo("#fn-b2", { opacity: 0 }, { opacity: 1, duration: 0.2, immediateRender: false }, 6.68);
   headOut("fn-h3", 7.5); hide("#fn-card, #fn-cur", 7.5, { y: 30 }, 0.28); hide("#fn-badge", 7.55, { scale: 0.8 }, 0.2);`,
  [[0.05, "pop", 0.5], [0.45, "whoosh", 0.4], [2.0, "whoosh-short", 0.3], [5.5, "chime", 0.35], [6.55, "click", 0.8]]);

// 8. DONE -----------------------------------------------------------
{
  // deterministic confetti
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cols = [NAVY, ORANGE, "#8C90E8", "#FFB97F", "#575CD6"];
  const conf = Array.from({ length: 30 }, (_, i) => {
    const a = (i / 30) * Math.PI * 2 + rnd() * 0.3, d = 260 + rnd() * 300;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.9, r: rnd() * 540 - 270, c: cols[i % 5], s: 14 + Math.round(rnd() * 12), round: i % 3 === 0 };
  });
  S("done", 8,
    `${head("dn-h1", "And that's", ["*It!*"], { top: 520, size: 200 })}
     ${head("dn-h2", "You've successfully delegated", ["Your *Busywork*"], { size: 92 })}
     ${head("dn-h3", "all with the help of", ["_Awe_*Virtual*"], { sub: `<span class="pill" id="dn-pill">+ Less stress</span>` })}
     ${head("dn-h4", "without any", ["Hiring", "Headaches"])}
     <div id="dn-strike" style="position:absolute;left:250px;width:580px;top:690px;height:12px;border-radius:6px;background:#E5484D;transform-origin:left center"></div>
     ${conf.map((p, i) => `<div class="cf" id="dn-c${i}" style="position:absolute;left:${540 - p.s / 2}px;top:${700 - p.s / 2}px;width:${p.s}px;height:${p.round ? p.s : Math.round(p.s * 0.55)}px;border-radius:${p.round ? "50%" : "3px"};background:${p.c}"></div>`).join("")}
     <div class="row" style="top:800px" data-layout-ignore><div id="dn-phone" style="width:270px;height:540px;border-radius:48px;background:#15173A;padding:12px;box-shadow:0 50px 80px -30px rgba(24,26,68,.6);position:relative">
       <div style="width:100%;height:100%;border-radius:38px;background:#F3F4FA;overflow:hidden;position:relative;display:flex;flex-direction:column;align-items:center;padding-top:70px">
         <div style="position:absolute;top:12px;width:80px;height:22px;border-radius:12px;background:#15173A"></div>
         <img src="assets/av-logo.png" style="width:64px;margin-bottom:18px"/>
         <div style="font-size:16px;font-weight:500;color:#4B4D6E">How to delegate</div>
         <div style="font-size:34px;font-weight:800;letter-spacing:-0.03em;line-height:1">Your</div>
         <div style="font-size:34px;font-weight:800;letter-spacing:-0.03em;line-height:1;color:${ORANGE}">Busywork</div>
         <div style="margin-top:22px;width:190px;border-radius:16px;background:#fff;padding:14px;box-shadow:0 10px 20px -10px rgba(44,46,121,.4)">
           ${[0, 1, 2].map((i) => `<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><span style="width:14px;height:14px;border-radius:4px;background:${NAVY}"></span><span style="height:7px;border-radius:4px;background:#C9CCE6;width:${110 - i * 20}px"></span></div>`).join("")}
         </div>
         <div style="position:absolute;bottom:26px;left:30px;right:30px;height:6px;border-radius:3px;background:#DADDF0"><div id="dn-prog" style="width:100%;height:100%;border-radius:3px;background:${ORANGE};transform-origin:left center"></div></div>
       </div></div></div>
     <div id="dn-b1" style="position:absolute;left:250px;top:1000px;width:70px;height:70px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0%,#C8CBF6 16%,#6B70DA 50%,${NAVY} 100%)"></div>
     <div id="dn-b2" style="position:absolute;left:780px;top:1140px;width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0%,#FFD3AE 18%,${ORANGE} 60%,#D9620E 100%)"></div>`,
    `headIn("dn-h1", 0.0, "scale");
     ${conf.map((p, i) => `tl.fromTo("#dn-c${i}", { opacity: 0, x: 0, y: 0, rotation: 0, scale: 0.4 }, { opacity: 1, x: ${p.x.toFixed(0)}, y: ${p.y.toFixed(0)}, rotation: ${p.r.toFixed(0)}, scale: 1, duration: 0.9, ease: "expo.out" }, 0.12); tl.to("#dn-c${i}", { y: ${(p.y + 160).toFixed(0)}, opacity: 0, duration: 0.7, ease: "power2.in" }, 1.05);`).join("\n     ")}
     headOut("dn-h1", 1.75);
     headIn("dn-h2", 1.95, "blur");
     show("#dn-phone", 2.05, { y: 260, rotation: 6 }, 0.9, "expo.out");
     show("#dn-b1", 2.35, { scale: 0.3, x: 60 }, 0.8); show("#dn-b2", 2.45, { scale: 0.3, x: -60 }, 0.8);
     tl.fromTo("#dn-prog", { scaleX: 0 }, { scaleX: 1, duration: 5.4, ease: "none" }, 2.2);
     tl.to("#dn-b1", { y: -30, duration: 5, ease: "sine.inOut" }, 3.2); tl.to("#dn-b2", { y: 30, duration: 5, ease: "sine.inOut" }, 3.2);
     headOut("dn-h2", 3.9);
     headIn("dn-h3", 4.1, "blur");
     tl.fromTo("#dn-pill", { scale: 0.6, rotation: -6 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2.5)" }, 4.7);
     headOut("dn-h3", 5.75);
     headIn("dn-h4", 5.95, "rise");
     tl.fromTo("#dn-strike", { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.4, ease: "power3.inOut" }, 6.85);
     tl.to("#dn-h4 .hero .w", { color: "#A7A9C4", duration: 0.3 }, 6.9);
     headOut("dn-h4", 7.6); hide("#dn-strike", 7.6, {}, 0.2);
     hide("#dn-phone, #dn-b1, #dn-b2", 7.6, { y: 60 }, 0.3);`,
    [[-2.0, "riser", 0.25, 1.0, 2.2], [0.1, "impact-bass-1", 0.5], [0.15, "sparkle", 0.45], [2.05, "whoosh", 0.35], [4.7, "pop", 0.45], [6.85, "whoosh-short", 0.35]]);
}

// 9. OUTRO ----------------------------------------------------------
S("outro", 11,
  `${head("ou-h1", "Thanks for", ["_Watching_"], { top: 640 })}
   ${head("ou-h2", "Follow AweVirtual for more", ["Marketing &", "*VA* *Tips*"])}
   ${head("ou-h3", "Don't forget to", ["*Save*"], { sub: `<span class="w">this video for later</span>` })}
   <div class="row" style="top:860px"><div class="btn" id="ou-follow" style="width:380px;height:104px;font-size:40px;position:relative"><span id="ou-f1">+ Follow</span><span id="ou-f2" style="position:absolute">✓ Following</span></div></div>
   <div class="icon" style="top:850px"><svg id="ou-mark" width="210" height="260" viewBox="0 0 84 104"><path id="ou-fill" d="M10 8 C10 5 12 3 15 3 H69 C72 3 74 5 74 8 V98 L42 76 L10 98Z" fill="${ORANGE}"/><path d="M10 8 C10 5 12 3 15 3 H69 C72 3 74 5 74 8 V98 L42 76 L10 98Z" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></svg></div>
   <div class="row" style="top:640px"><img id="ou-logo" src="assets/av-logo.png" style="width:460px"/></div>
   <div class="row" style="top:930px"><div class="hero" id="ou-word" style="font-size:110px"><span class="n">Awe</span><span class="o">Virtual</span></div></div>
   <div class="row" style="top:1080px"><div class="lead" id="ou-tag" style="font-size:36px">Virtual Assistance · Social Media · Design</div></div>
   ${cursor("ou-cur")}`,
  `headIn("ou-h1", 0.05, "rise"); headOut("ou-h1", 1.75);
   headIn("ou-h2", 2.0, "blur");
   show("#ou-follow", 2.3, { y: 40, scale: 0.9 }, 0.6);
   tl.set("#ou-f2", { opacity: 0 }, 0);
   cur("ou-cur", [[3.0, 600, 925, 0.5, true], [4.0, 860, 1180, 0.5, false]]);
   press("#ou-follow", 3.5);
   tl.to("#ou-follow", { backgroundColor: "#22A06B", duration: 0.2 }, 3.55);
   tl.to("#ou-f1", { opacity: 0, duration: 0.12 }, 3.55);
   tl.fromTo("#ou-f2", { opacity: 0 }, { opacity: 1, duration: 0.2, immediateRender: false }, 3.62);
   headOut("ou-h2", 4.95); hide("#ou-follow", 4.95, { y: 30 }, 0.25);
   headIn("ou-h3", 5.2, "scale");
   show("#ou-mark", 5.4, { y: 50, scale: 0.85 }, 0.6);
   tl.set("#ou-fill", { opacity: 0 }, 0);
   cur("ou-cur", [[5.9, 560, 960, 0.5, true], [6.9, 860, 1200, 0.5, false]]);
   press("#ou-mark", 6.4);
   tl.fromTo("#ou-fill", { opacity: 0 }, { opacity: 1, duration: 0.15, immediateRender: false }, 6.45);
   headOut("ou-h3", 7.6); hide("#ou-mark, #ou-cur", 7.6, { y: 30 }, 0.25);
   tl.fromTo("#ou-logo", { opacity: 0, scale: 0.7, filter: "blur(18px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.8, ease: "expo.out" }, 7.95);
   tl.fromTo("#ou-word", { opacity: 0, y: 40, filter: "blur(12px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "expo.out" }, 8.25);
   tl.fromTo("#ou-tag", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.5, ease: "power3.out" }, 8.6);`,
  [[0.05, "whoosh", 0.35], [3.5, "click", 0.8], [6.45, "pop", 0.55], [7.95, "impact-bass-1", 0.45]]);

// ---------- background (persistent) ----------
const TOTAL = scenes.reduce((a, s) => a + s.dur, 0);
const bgHtml = `
  <div style="position:absolute;inset:0;background:#F3F4FA"></div>
  <div style="position:absolute;inset:0;background-image:linear-gradient(rgba(44,46,121,.045) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(44,46,121,.045) 1.5px,transparent 1.5px);background-size:72px 72px"></div>
  <div id="bg-blob1" style="position:absolute;left:-200px;top:200px;width:760px;height:760px;border-radius:50%;background:#C9CCF5;opacity:.55;filter:blur(120px)"></div>
  <div id="bg-blob2" style="position:absolute;left:520px;top:-120px;width:640px;height:640px;border-radius:50%;background:#FFD9BA;opacity:.5;filter:blur(120px)"></div>
  <div id="bg-blob3" style="position:absolute;left:380px;top:1300px;width:820px;height:820px;border-radius:50%;background:#B9BDF2;opacity:.5;filter:blur(130px)"></div>
  <div id="bg-chev" style="position:absolute;left:-70px;top:1180px;width:200px;height:260px">
    <div style="position:absolute;left:0;top:0;width:150px;height:56px;border-radius:28px;background:${NAVY};transform:rotate(-55deg);transform-origin:0 50%;top:140px"></div>
    <div style="position:absolute;left:30px;top:150px;width:150px;height:56px;border-radius:28px;background:${ORANGE};transform:rotate(55deg);transform-origin:0 50%"></div>
  </div>
  <div id="bg-dot" style="position:absolute;left:150px;top:1560px;width:54px;height:54px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0%,#FFD3AE 18%,${ORANGE} 60%,#D9620E 100%)"></div>
  <div id="bg-sph" style="position:absolute;left:640px;top:1380px;width:520px;height:600px">
    <div style="position:absolute;left:150px;top:40px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle at 30% 26%,#fff 0%,#D6D9FA 12%,#7C81E2 46%,${NAVY} 100%);box-shadow:0 40px 60px -20px rgba(44,46,121,.45)"></div>
    <div style="position:absolute;left:20px;top:240px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle at 30% 26%,#fff 0%,#D6D9FA 12%,#7C81E2 46%,${NAVY} 100%);box-shadow:0 40px 60px -20px rgba(44,46,121,.45)"></div>
    <div style="position:absolute;left:300px;top:300px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle at 30% 26%,#fff 0%,#FFE1C7 12%,#FFA15A 50%,#D9620E 100%);box-shadow:0 40px 60px -20px rgba(217,98,14,.4)"></div>
  </div>
  <div id="bg-sph2" style="position:absolute;left:960px;top:560px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle at 30% 26%,#fff 0%,#D6D9FA 12%,#7C81E2 46%,${NAVY} 100%)"></div>
  <div class="row" style="top:300px"><div id="bg-pill" style="display:flex;align-items:center;gap:14px;background:#fff;border-radius:40px;padding:10px 26px 10px 18px;box-shadow:0 12px 30px -14px rgba(44,46,121,.35);font-size:28px;font-weight:600"><img src="assets/av-logo.png" style="height:30px"/>AweVirtual Guide</div></div>`;
const bgJs = `
  tl.fromTo("#bg-blob1", { x: 0, y: 0 }, { x: 160, y: 120, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-blob2", { x: 0, y: 0 }, { x: -140, y: 160, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-blob3", { x: 0, y: 0 }, { x: -120, y: -140, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-sph", { y: 0, rotation: 0 }, { y: -60, rotation: -6, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-sph2", { y: 0 }, { y: 90, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-chev", { y: 0 }, { y: -70, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-dot", { y: 0 }, { y: -50, duration: ${TOTAL}, ease: "sine.inOut" }, 0);`;
fs.writeFileSync(path.join(OUT, "compositions", "bg.html"), scene("bg", TOTAL, bgHtml, bgJs));

// ---------- scenes + sfx ----------
let t0 = 0; const hosts = []; const audio = []; let n = 0;
const lanes = []; // sfx lane allocation
for (const s of scenes) {
  fs.writeFileSync(path.join(OUT, "compositions", s.id + ".html"), scene(s.id, s.dur, s.html, s.js));
  hosts.push(`<div id="${s.id}" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${t0}" data-duration="${s.dur}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>`);
  for (const [t, name, vol, mstart, mdur] of s.sfx || []) {
    const start = +(t0 + t).toFixed(3);
    const dur = mdur ?? null;
    const fileDur = { "chime": 2.54, "click-soft": 0.36, "click": 0.36, "impact-bass-1": 2.1, "pop": 0.72, "riser": 10.0, "sparkle": 1.8, "typing": 1.54, "whoosh-short": 0.57, "whoosh": 0.57 }[name];
    const len = dur ?? fileDur;
    let lane = lanes.findIndex((end) => end <= start); if (lane < 0) { lane = lanes.length; lanes.push(0); } lanes[lane] = start + len;
    audio.push(`<audio id="sfx-${++n}-${name}" class="clip" src="assets/sfx/${name}.mp3" data-start="${start}" data-duration="${len.toFixed(2)}"${mstart ? ` data-media-start="${mstart}"` : ""} data-track-index="${2 + lane}" data-volume="${vol}"></audio>`);
  }
  t0 += s.dur;
}

const index = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: #F3F4FA; }
      #root { width: 100%; height: 100%; position: relative; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
      <div id="bg" data-composition-id="bg" data-composition-src="compositions/bg.html" data-start="0" data-duration="${TOTAL}" data-track-index="0" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>
      ${hosts.join("\n      ")}
      ${audio.join("\n      ")}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(OUT, "index.html"), index);
console.log("total", TOTAL, "scenes", scenes.length, "sfx", audio.length, "lanes", lanes.length);
