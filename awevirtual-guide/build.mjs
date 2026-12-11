// Generates the AweVirtual hero reel: `node build.mjs .`
// Scenes are timed to the voiceover transcript (assets/vo/transcript.json).
import fs from "node:fs";
import path from "node:path";

const OUT = process.argv[2] || ".";
fs.mkdirSync(path.join(OUT, "compositions"), { recursive: true });
const W = 1080, H = 1920, TOTAL = 61.82; const SHIFT_FROM = 21.8, SHIFT = 2.82; // new Step 1 recording is 2.82s longer
const NAVY = "#2C2E79", ORANGE = "#F7873A", INK = "#22255E", GREEN = "#1E9E63";

// ---------- shared css ----------
const CSS = `
@font-face{font-family:'Norwester';src:url('assets/fonts/norwester.otf') format('opentype');font-weight:100 900;font-display:block}
*{font-synthesis:none}
#root{position:absolute;inset:0;font-family:'Norwester',sans-serif;color:${INK};overflow:hidden}
.row{position:absolute;left:0;right:0;display:flex;flex-direction:column;align-items:center;text-align:center}
.hl{font-family:'Norwester',sans-serif;font-weight:800;color:#181A44;line-height:1.04;letter-spacing:0.01em}
.hl .ln{display:block;white-space:nowrap}
.w{display:inline-block}
.acc{background:linear-gradient(180deg,#FFA65E 0%,#F2741A 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding:0 .04em}
.hl.acc .w{background:linear-gradient(180deg,#FFA65E 0%,#F2741A 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding:0 .04em}
.lead{font-family:'Norwester',sans-serif;font-size:44px;font-weight:500;color:#4B4D6E}
.tag{font-family:'Norwester',sans-serif;font-weight:700;font-size:28px;letter-spacing:0.08em;color:#fff;background:${NAVY};padding:8px 26px;border-radius:40px;box-shadow:0 10px 24px -8px rgba(44,46,121,.5)}
.card{position:absolute;background:#fff;border-radius:28px;border:1.5px solid rgba(44,46,121,.08);box-shadow:0 40px 70px -34px rgba(44,46,121,.4)}
.chip{position:absolute;display:flex;align-items:center;gap:12px;background:#fff;border-radius:40px;padding:12px 24px;font-size:28px;font-weight:700;color:${INK};box-shadow:0 18px 34px -16px rgba(44,46,121,.45);white-space:nowrap}
.dot{width:16px;height:16px;border-radius:50%;display:inline-block;flex:none}
.bar{height:12px;border-radius:6px;background:#E6E7F3}
.dots3{display:flex;gap:8px}.dots3 i{width:13px;height:13px;border-radius:50%;display:block}
.oz{font-family:'Norwester',sans-serif;font-weight:700;letter-spacing:0.01em;color:#181A44}
.cursor{position:absolute;left:0;top:0;z-index:50;filter:drop-shadow(0 8px 10px rgba(24,26,68,.3))}
`;

const HELPERS = `
const tl = gsap.timeline({ paused: true });
function wIn(sel, t, big) {
  if (big) tl.fromTo(sel, { opacity: 0, scale: 1.3, filter: "blur(12px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.4, ease: "power4.out" }, t);
  else tl.fromTo(sel, { opacity: 0, y: 46, filter: "blur(10px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.42, ease: "expo.out" }, t);
}
function out(sel, t, d) {
  tl.to(sel, { opacity: 0, filter: "blur(12px)", duration: d || 0.22, ease: "power2.in", stagger: 0.015 }, t);
}
function rise(sel, t, extra) {
  const from = Object.assign({ opacity: 0, y: 90, scale: 0.94 }, extra || {});
  const to = { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "expo.out" };
  if ("rotation" in from) to.rotation = 0;
  if ("x" in from) to.x = 0;
  tl.fromTo(sel, from, to, t);
}
function pop(sel, t) { tl.fromTo(sel, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2.4)" }, t); }
function cur(id, moves) {
  const c = "#" + id;
  tl.set(c, { x: moves[0][1] + 260, y: moves[0][2] + 380, opacity: 0, transformOrigin: "0 0" }, 0);
  moves.forEach(([t, x, y, d, click]) => {
    tl.to(c, { opacity: 1, duration: 0.15 }, t);
    tl.to(c, { x: x, y: y, duration: d, ease: "power3.inOut" }, t);
    if (click) { tl.to(c, { scale: 0.8, duration: 0.07, ease: "power2.in" }, t + d); tl.to(c, { scale: 1, duration: 0.2, ease: "power2.out" }, t + d + 0.07); }
  });
}
function press(sel, t) { tl.to(sel, { scale: 0.92, duration: 0.07, ease: "power2.in" }, t); tl.to(sel, { scale: 1, duration: 0.3, ease: "back.out(3)" }, t + 0.07); }
`;

// ---------- scene context ----------
function makeScene(id, start, end) {
  const s = { id, start: start >= SHIFT_FROM ? +(start + SHIFT).toFixed(2) : start, dur: +(end - start).toFixed(2), html: [], js: [], sfx: [], n: 0 };
  s.at = (abs) => Math.max(0, +(abs - start - 0.06).toFixed(2)); // land a word just before it's heard
  // headline: lines = [[[word, absTime, accent?], ...], ...]
  s.hl = (hid, lines, { top, size = 130, big = false, cls = "hl" } = {}) => {
    const parts = lines.map((ln) => `<span class="ln">${ln.map(([w, t, acc]) => {
      const wid = `${hid}-w${s.n++}`;
      if (!(start === 0 && t === 0)) s.js.push(`wIn("#${wid}", ${s.at(t)}, ${big ? "true" : "false"});`);
      return `<span class="w${acc ? " acc" : ""}" id="${wid}">${w}</span>`;
    }).join(" ")}</span>`);
    s.html.push(`<div class="row" style="top:${top}px"><div class="${cls}" id="${hid}" style="font-size:${Math.round(size * 0.74)}px">${parts.join("")}</div></div>`);
  };
  s.lead = (hid, words, top) => {
    const parts = words.map(([w, t]) => { const wid = `${hid}-w${s.n++}`; s.js.push(`tl.fromTo("#${wid}", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.25, ease: "power3.out" }, ${s.at(t)});`); return `<span class="w" id="${wid}">${w}</span>`; });
    s.html.push(`<div class="row" style="top:${top}px"><div class="lead" id="${hid}">${parts.join(" ")}</div></div>`);
  };
  s.tag = (hid, text, t) => { s.html.push(`<div class="row" style="top:326px"><div class="tag" id="${hid}">${text}</div></div>`); s.js.push(`pop("#${hid}", ${t});`); };
  return s;
}

// ---------- illustrations (from the website's own service cards) ----------
const phone = (id, x, y, scale = 1) => `
<div id="${id}" style="position:absolute;left:${x}px;top:${y}px;width:230px;height:400px;border-radius:40px;border:12px solid ${NAVY};background:#fff;padding:16px 14px;box-shadow:0 40px 60px -30px rgba(44,46,121,.55)">
  ${[0, 1].map((i) => `<div style="display:flex;align-items:center;gap:8px;margin:${i ? 14 : 0}px 0 8px"><span class="dot" style="background:${ORANGE};width:14px;height:14px"></span><span class="bar" style="width:90px;height:8px"></span></div>
  <div style="height:118px;border-radius:12px;background:${i ? `linear-gradient(135deg,#3A3E96,#6E72D8)` : `linear-gradient(135deg,#F7873A,#FFC08E)`}"></div>
  <div style="display:flex;gap:6px;margin-top:8px"><span class="dot" style="background:#F2546B;width:11px;height:11px"></span><span class="dot" style="border:1.5px solid #C9CBE3;width:11px;height:11px"></span><span class="dot" style="border:1.5px solid #C9CBE3;width:11px;height:11px"></span></div>`).join("")}
</div>`;
const browser = (id, x, y) => `
<div id="${id}" class="card" style="left:${x}px;top:${y}px;width:380px;height:260px;border-radius:18px;overflow:hidden">
  <div style="height:40px;display:flex;align-items:center;gap:12px;padding:0 14px;border-bottom:1.5px solid #EEEFF7"><div class="dots3"><i style="background:#FF6159"></i><i style="background:#FFBD2E"></i><i style="background:#28C840"></i></div><div style="background:#EEEFF8;border-radius:6px;font-size:15px;color:#6A6D96;padding:2px 12px;font-weight:600">yourbusiness.com</div></div>
  <div style="position:absolute;left:18px;top:56px;width:16px;height:16px;border-radius:4px;background:${ORANGE}"></div>
  <div style="position:absolute;left:18px;top:92px;font-family:'Norwester',sans-serif;font-weight:800;letter-spacing:0.01em;font-size:30px;line-height:1;color:${NAVY}">YOUR SITE,<br><span style="color:${ORANGE}">HANDLED</span></div>
  <div class="bar" style="position:absolute;left:18px;top:168px;width:120px;height:7px"></div><div class="bar" style="position:absolute;left:18px;top:182px;width:80px;height:7px"></div>
  <div style="position:absolute;left:18px;top:204px;width:84px;height:22px;border-radius:11px;background:${ORANGE}"></div>
  <div style="position:absolute;left:200px;top:86px;width:160px;height:140px;border-radius:10px;background:#fff;box-shadow:0 14px 28px -12px rgba(44,46,121,.35);display:flex;align-items:flex-end;gap:8px;padding:12px">
    ${[50, 70, 58, 100, 62].map((h, i) => `<div style="flex:1;height:${h}px;border-radius:3px;background:${i === 3 ? ORANGE : "#FDE8D6"}"></div>`).join("")}</div>
</div>`;
const flyer = (id, x, y) => `
<div id="${id}" class="card" style="left:${x}px;top:${y}px;width:300px;height:330px;border-radius:18px;overflow:hidden">
  <div style="height:40px;display:flex;align-items:center;gap:10px;padding:0 14px;border-bottom:1.5px solid #EEEFF7"><div class="dots3"><i style="background:#FF6159"></i><i style="background:#FFBD2E"></i><i style="background:#28C840"></i></div><div style="background:#EEEFF8;border-radius:6px;font-size:14px;color:#6A6D96;padding:2px 10px;font-weight:600">design-pack/flyer.pdf</div></div>
  <div style="margin:16px;height:250px;border-radius:12px;background:${NAVY};position:relative;overflow:hidden">
    <div style="position:absolute;right:-40px;top:-40px;width:160px;height:160px;border-radius:50%;background:${ORANGE}"></div>
    <div style="position:absolute;left:18px;top:60px;font-family:'Norwester',sans-serif;font-weight:800;letter-spacing:0.01em;font-size:44px;line-height:.95;color:#fff">NOW<br>OPEN</div>
    <div style="position:absolute;left:18px;top:170px;width:120px;height:8px;border-radius:4px;background:rgba(255,255,255,.5)"></div>
    <div style="position:absolute;left:18px;top:186px;width:90px;height:8px;border-radius:4px;background:rgba(255,255,255,.35)"></div>
    <div style="position:absolute;left:18px;top:208px;width:90px;height:24px;border-radius:12px;background:${ORANGE}"></div>
  </div>
</div>`;

const cursor = (id) => `<svg class="cursor" id="${id}" width="64" height="64" viewBox="0 0 24 24"><path d="M4 2.5 L4 19.5 L8.6 15.4 L11.6 22 L14.6 20.6 L11.7 14.2 L18 14.2 Z" fill="#fff" stroke="#181A44" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const scenes = [];
// timing helpers from the transcript (absolute seconds)
// ---------------------------------------------------------------- S1 hook 0 to 2.1
{
  const s = makeScene("hook", 0, 2.1);
  s.hl("h1-hl", [[["Marketing", 0.0]], [["shouldn't", 0.54], ["be", 1.08]], [["your", 1.2], ["second", 1.44, 1]], [["job.", 1.79, 1]]], { top: 420, size: 150 });
  s.html.push(`<div class="row" style="top:1110px"><div id="h1-note" class="chip" style="position:relative;border-radius:28px;padding:22px 30px;gap:20px;text-align:left">
    <div style="width:64px;height:64px;border-radius:16px;background:${NAVY};display:flex;align-items:center;justify-content:center"><svg width="36" height="36" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M12 7.5V12l3 2" stroke="${ORANGE}" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></div>
    <div><div style="font-size:24px;color:#8A8CB0;font-weight:600">Reminder · 11:47 PM</div><div style="font-size:30px;font-weight:700">Post something for the business?</div></div></div></div>`);
  s.js.push(`tl.fromTo("#h1-note", { y: 0, rotation: -2 }, { y: -10, rotation: 0, duration: 2, ease: "sine.inOut" }, 0);`);
  s.js.push(`out("#h1-hl .w", 1.98, 0.12); out("#h1-note", 1.98, 0.12);`);
  scenes.push(s);
}
// ---------------------------------------------------------------- S2 do it all 2.1 to 9.2
{
  const s = makeScene("doall", 2.1, 9.2);
  s.lead("d-lead", [["If", 2.16], ["you", 2.31], ["run", 2.49], ["a", 2.69], ["small", 2.75], ["business,", 3.09]], 340);
  s.hl("d-hl", [[["You've", 3.73], ["tried", 4.5], ["to", 4.72]], [["do", 4.91, 1], ["it", 5.1, 1], ["all.", 5.28, 1]]], { top: 420, size: 136 });
  s.html.push(phone("d-ph", 140, 790), flyer("d-fl", 390, 720), browser("d-br", 600, 980));
  s.html.push(`<div class="chip" id="d-c1" style="left:96px;top:760px"><span class="dot" style="background:${ORANGE}"></span>The posts</div>
    <div class="chip" id="d-c2" style="left:560px;top:690px"><span class="dot" style="background:${NAVY}"></span>The flyers</div>
    <div class="chip" id="d-c3" style="left:640px;top:1215px"><span class="dot" style="background:${GREEN}"></span>The website</div>`);
  s.js.push(`rise("#d-ph", ${s.at(5.75)}, { rotation: -20, x: -120 }); tl.to("#d-ph", { rotation: -8, duration: 0.01 }, ${s.at(5.75) + 0.7});`);
  // land each card already tilted: animate rotation to its final tilt
  s.js.length -= 1;
  s.js.push(`tl.fromTo("#d-ph", { opacity: 0, y: 120, x: -140, rotation: -24 }, { opacity: 1, y: 0, x: 0, rotation: -8, duration: 0.75, ease: "expo.out" }, ${s.at(5.75)});`);
  s.js.push(`tl.fromTo("#d-fl", { opacity: 0, y: -140, rotation: 22 }, { opacity: 1, y: 0, rotation: 5, duration: 0.75, ease: "expo.out" }, ${s.at(6.87)});`);
  s.js.push(`tl.fromTo("#d-br", { opacity: 0, y: 140, x: 140, rotation: -18 }, { opacity: 1, y: 0, x: 0, rotation: -5, duration: 0.75, ease: "expo.out" }, ${s.at(8.15)});`);
  s.js.push(`pop("#d-c1", ${s.at(6.02)}); pop("#d-c2", ${s.at(7.04)}); pop("#d-c3", ${s.at(8.25)});`);
  s.js.push(`out("#d-lead .w, #d-hl .w, #d-c1, #d-c2, #d-c3", 6.85, 0.2);`);
  s.sfx.push([s.at(5.75) + 0.12, "pop", 0.22], [s.at(6.87) + 0.12, "pop", 0.22], [s.at(8.15) + 0.12, "pop", 0.22]);
  scenes.push(s);
}
// ---------------------------------------------------------------- S3 team 9.2 to 12.3
{
  const s = makeScene("team", 9.2, 12.3);
  s.hl("t-hl", [[["Get", 9.77], ["a", 9.95]], [["marketing", 10.01], ["team", 10.54]]], { top: 360, size: 136 });
  s.hl("t-hl2", [[["without", 10.8], ["the", 11.45], ["payroll.", 11.56]]], { top: 640, size: 84, cls: "hl acc" });
  s.html.push(phone("t-ph", 140, 790), flyer("t-fl", 390, 720), browser("t-br", 600, 980));
  // start exactly where the last scene left the cards, then line them up
  s.js.push(`tl.set("#t-ph", { rotation: -8, transformOrigin: "50% 50%" }, 0); tl.set("#t-fl", { rotation: 5, transformOrigin: "50% 50%" }, 0); tl.set("#t-br", { rotation: -5, transformOrigin: "50% 50%" }, 0);`);
  s.js.push(`tl.to("#t-ph", { x: -3, y: 70, rotation: 0, scale: 0.78, duration: 0.8, ease: "power3.inOut" }, 0.15);
    tl.to("#t-fl", { x: -58, y: 175, rotation: 0, scale: 0.78, duration: 0.8, ease: "power3.inOut" }, 0.22);
    tl.to("#t-br", { x: -19, y: -50, rotation: 0, scale: 0.78, duration: 0.8, ease: "power3.inOut" }, 0.29);`);
  s.js.push(`out("#t-hl .w, #t-hl2 .w", 2.88, 0.18); tl.to("#t-ph, #t-fl, #t-br", { opacity: 0, y: "+=60", filter: "blur(10px)", duration: 0.2, ease: "power2.in" }, 2.88);`);
  s.sfx.push([0.2, "whoosh-short", 0.2]);
  scenes.push(s);
}
// ---------------------------------------------------------------- S4 pick a plan 12.3 to 21.8
{
  const s = makeScene("plan", 12.3, 24.62);
  s.tag("p-tag", "STEP 01", 0.1);
  s.hl("p-hl", [[["Pick", 13.5], ["a", 13.88], ["plan.", 13.97, 1]]], { top: 410, size: 150 });
  const svc = [
    ["Social media management", "From", "$349", "/mo", "#FDEBDD", `<rect x="4" y="4" width="16" height="16" rx="5" fill="none" stroke="${NAVY}" stroke-width="2"/><circle cx="12" cy="12" r="3.6" fill="none" stroke="${NAVY}" stroke-width="2"/><circle cx="16.6" cy="7.4" r="1.2" fill="${NAVY}"/>`, 14.64],
    ["Websites", "From", "$247", " to build", "#E9E9F7", `<rect x="3" y="4.5" width="18" height="15" rx="3" fill="none" stroke="${NAVY}" stroke-width="2"/><path d="M3 9h18" stroke="${NAVY}" stroke-width="2"/><circle cx="6.5" cy="6.8" r=".9" fill="${NAVY}"/>`, 15.75],
    ["Unlimited design", "", "$497", "/mo", "#FDF1D6", `<path d="M5 19l2.5-7.5L15 4l5 5-7.5 7.5Z" fill="none" stroke="${NAVY}" stroke-width="2" stroke-linejoin="round"/><circle cx="11" cy="13" r="1.8" fill="${NAVY}"/>`, 16.53],
  ];
  svc.forEach(([name, pre, price, post, tile, icon], i) => {
    s.html.push(`<div class="card" id="p-c${i}" style="left:150px;top:${610 + i * 150}px;width:780px;height:134px;display:flex;align-items:center;gap:26px;padding:0 30px">
      <div style="width:84px;height:84px;border-radius:22px;background:${tile};display:flex;align-items:center;justify-content:center;flex:none"><svg width="46" height="46" viewBox="0 0 24 24">${icon}</svg></div>
      <div style="text-align:left"><div class="oz" style="font-size:38px;line-height:1.05">${name}</div>
      <div id="p-pr${i}" style="font-size:28px;font-weight:600;color:#5A5D88;margin-top:6px;transform-origin:left center">${pre} <b style="font-size:40px;color:${NAVY};font-weight:800">${price}</b>${post}</div></div>
      <div id="p-ring${i}" style="position:absolute;inset:-5px;border-radius:32px;border:4px solid ${ORANGE}"></div></div>`);
    s.js.push(`tl.fromTo("#p-c${i}", { opacity: 0, x: 160, filter: "blur(10px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, ${s.at(svc[i][6])});`);
    s.js.push(`tl.set("#p-ring${i}", { opacity: 0 }, 0);`);
    s.sfx.push([s.at(svc[i][6]) + 0.08, "pop", 0.18]);
  });
  s.html.push(`<div class="card" id="p-bundle" style="left:150px;top:1066px;width:780px;height:176px;background:${NAVY};border:none;display:flex;align-items:center;justify-content:space-between;padding:0 34px;box-shadow:0 40px 70px -30px rgba(44,46,121,.65)">
    <div style="text-align:left"><div style="font-size:28px;letter-spacing:.06em;color:${ORANGE}">All three · Bundle</div>
      <div class="oz" style="font-size:40px;line-height:1.05;color:#fff;margin-top:4px">The Marketing Team</div>
      <div style="font-size:28px;color:#B9BBE0;margin-top:6px"><span style="text-decoration:line-through;text-decoration-thickness:3px;text-decoration-color:${ORANGE}">$1,095/mo</span> separately</div></div>
    <div style="text-align:right"><div style="font-size:72px;line-height:1;color:#fff">$995<span style="font-size:30px;color:#B9BBE0">/mo</span></div>
      <div id="p-save" style="display:inline-block;margin-top:10px;background:${ORANGE};color:#fff;font-size:26px;letter-spacing:.04em;padding:6px 16px;border-radius:30px">Save $100/mo</div></div></div>`);
  s.js.push(`tl.fromTo("#p-bundle", { opacity: 0, y: 80, scale: 0.94, filter: "blur(10px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, ${s.at(18.35) + 0.05});`);
  s.js.push(`tl.fromTo("#p-save", { scale: 0, rotation: -8 }, { scale: 1, rotation: -3, duration: 0.45, ease: "back.out(2.4)" }, ${s.at(19.27)});`);
  s.sfx.push([s.at(18.35) + 0.1, "whoosh-short", 0.2], [s.at(19.27) + 0.05, "chime", 0.22]);
  s.html.push(cursor("p-cur"));
  s.js.push(`cur("p-cur", [[${s.at(17.48) - 0.4}, 760, 1010, 0.4, true], [${s.at(23.55) - 0.35}, 700, 1335, 0.35, true], [11.2, 860, 1440, 0.5, false]]); tl.to("#p-cur", { opacity: 0, duration: 0.15 }, 12.02);`);
  s.js.push(`tl.fromTo("#p-ring0, #p-ring1, #p-ring2", { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out", stagger: 0.08, immediateRender: false }, ${s.at(18.12)});`);
  s.js.push(`tl.to("#p-ring0, #p-ring1, #p-ring2", { opacity: 0, duration: 0.3 }, ${s.at(20.3)});`);
  s.js.push(`tl.to("#p-pr0, #p-pr1, #p-pr2", { scale: 1.12, color: "${ORANGE}", duration: 0.3, ease: "back.out(2)", stagger: 0.12 }, ${s.at(21.24)});`);
  s.html.push(`<div class="row" style="top:1292px"><div id="p-nosale" class="chip" style="position:relative;background:${NAVY};color:#fff;font-family:'Norwester',sans-serif;font-size:40px;letter-spacing:.04em;padding:14px 34px">
    <svg width="40" height="40" viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1Z" fill="#fff"/><path d="M3 3l18 18" stroke="${ORANGE}" stroke-width="2.6" stroke-linecap="round"/></svg>NO SALES CALLS</div></div>`);
  s.js.push(`pop("#p-nosale", ${s.at(23.55)});`);
  s.js.push(`out("#p-tag, #p-hl .w, #p-nosale, #p-bundle", 12.02, 0.2); tl.to("#p-c0, #p-c1, #p-c2", { opacity: 0, y: -40, filter: "blur(10px)", duration: 0.22, ease: "power2.in", stagger: 0.03 }, 12.02);`);
  s.sfx.push([s.at(23.55) + 0.05, "click", 0.35], [s.at(17.48) + 0.02, "click", 0.35]);
  scenes.push(s);
}
// ---------------------------------------------------------------- S5 brand 21.8 to 29.1
{
  const s = makeScene("brand", 21.8, 29.1);
  s.tag("b-tag", "STEP 02", 0.1);
  s.hl("b-hl", [[["Tell", 22.88], ["us", 23.16], ["about", 23.25]], [["your", 23.55], ["brand.", 24.09, 1]]], { top: 410, size: 136 });
  s.html.push(`<div class="card" id="b-card" style="left:150px;top:720px;width:780px;height:500px;padding:34px 40px">
    <div style="display:flex;justify-content:space-between;align-items:center"><div class="oz" style="font-size:44px">Onboarding</div>
      <div id="b-time" class="chip" style="position:relative;box-shadow:none;background:#FDEBDD;color:${NAVY}"><svg width="28" height="28" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="${NAVY}" stroke-width="2.2"/><path d="M12 7.5V12l3 2" stroke="${ORANGE}" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>About 10 min</div></div>
    ${[["Your goals", `<span id="b-goal" style="font-size:30px;font-weight:600">More local customers</span>`, 26.71],
       ["Your look", `<span style="display:flex;gap:12px;align-items:center"><span class="dot" style="width:44px;height:44px;background:${NAVY}"></span><span class="dot" style="width:44px;height:44px;background:${ORANGE}"></span><span class="dot" style="width:44px;height:44px;background:#FDEBDD;border:1.5px solid #EED7C3"></span><b class="oz" style="font-size:40px;margin-left:8px">Aa</b></span>`, 27.3],
       ["Your accounts", `<span style="display:flex;gap:10px">${["Instagram", "Facebook", "TikTok"].map((a) => `<span style="font-size:26px;font-weight:700;background:#EEF7F2;color:${GREEN};padding:6px 16px;border-radius:20px">✓ ${a}</span>`).join("")}</span>`, 27.97]]
      .map(([label, val, t], i) => `<div id="b-r${i}" style="position:absolute;left:40px;right:40px;top:${124 + i * 104}px;height:86px;border-radius:20px;background:#F6F6FC;display:flex;align-items:center;justify-content:space-between;padding:0 26px">
        <span style="font-size:28px;font-weight:600;color:#6A6D96">${label}</span>${val}</div>`).join("")}
    <div style="position:absolute;left:40px;right:40px;bottom:36px;height:14px;border-radius:7px;background:#ECEDF7;overflow:hidden"><div id="b-prog" style="width:100%;height:100%;background:linear-gradient(90deg,${NAVY},${ORANGE});transform-origin:left center"></div></div>
  </div>`);
  s.js.push(`rise("#b-card", ${s.at(23.4)});`);
  s.js.push(`pop("#b-time", ${s.at(25.55)});`);
  [26.71, 27.3, 27.97].forEach((t, i) => s.js.push(`tl.fromTo("#b-r${i}", { opacity: 0.25, x: -24 }, { opacity: 1, x: 0, duration: 0.4, ease: "expo.out" }, ${s.at(t)});`));
  s.js.push(`tl.fromTo("#b-prog", { scaleX: 0.04 }, { scaleX: 1, duration: 3.2, ease: "power1.inOut" }, ${s.at(25.4)});`);
  s.js.push(`out("#b-tag, #b-hl .w", 7.05, 0.2); tl.to("#b-card", { opacity: 0, y: -40, filter: "blur(10px)", duration: 0.22, ease: "power2.in" }, 7.05);`);
  s.sfx.push([s.at(25.55) + 0.05, "pop", 0.2]);
  scenes.push(s);
}
// ---------------------------------------------------------------- S6 approve 29.1 to 37.2
{
  const s = makeScene("approve", 29.1, 37.2);
  s.tag("a-tag", "STEP 03", 0.1);
  s.hl("a-hl", [[["Approve", 29.93], ["your", 30.5]], [["first", 30.81], ["drafts.", 31.38, 1]]], { top: 410, size: 136 });
  s.html.push(`<div class="row" style="top:700px"><div id="a-phone" style="width:330px;height:560px;border-radius:48px;border:13px solid ${NAVY};background:#fff;padding:20px 18px;position:relative;box-shadow:0 50px 80px -34px rgba(44,46,121,.6)">
     <div style="display:flex;align-items:center;gap:10px"><img src="assets/av-icon.png" style="width:40px"/><span style="font-size:20px;font-weight:700">Draft post</span><span id="a-stat" style="margin-left:auto;font-size:17px;font-weight:700;color:${ORANGE};background:#FDEBDD;padding:3px 10px;border-radius:12px">Waiting on your yes</span></div>
     <div style="margin-top:14px;height:250px;border-radius:16px;background:linear-gradient(135deg,${ORANGE},#FFC08E);position:relative;overflow:hidden">
       <div style="position:absolute;left:20px;bottom:22px;font-family:'Norwester',sans-serif;font-weight:800;letter-spacing:0.01em;font-size:44px;line-height:.95;color:#fff">THIS<br>WEEKEND</div>
       <div style="position:absolute;right:-30px;top:-30px;width:130px;height:130px;border-radius:50%;background:${NAVY}"></div></div>
     <div class="bar" style="margin-top:16px;width:240px;height:10px"></div><div class="bar" style="margin-top:10px;width:180px;height:10px"></div>
     <div id="a-btn" style="position:absolute;left:18px;right:18px;bottom:22px;height:64px;border-radius:32px;background:${NAVY};color:#fff;font-weight:700;font-size:26px;display:flex;align-items:center;justify-content:center"><span id="a-b1">Approve</span><span id="a-b2" style="position:absolute">✓ Approved</span></div>
   </div></div>`);
  s.html.push(`<div class="chip" id="a-c1" style="left:90px;top:860px;flex-direction:column;align-items:flex-start;gap:2px;border-radius:22px"><span style="font-size:22px;color:#8A8CB0">First drafts</span><span>Within 5 business days</span></div>`);
  s.html.push(`<div class="chip" id="a-c2" style="left:560px;top:1080px;flex-direction:column;align-items:flex-start;gap:2px;border-radius:22px"><span style="font-size:22px;color:#8A8CB0">Nothing goes live</span><span>without your yes</span></div>`);
  s.html.push(`<div class="chip" id="a-c3" style="left:680px;top:760px"><span class="dot" style="background:${GREEN}"></span>Posted</div>`);
  s.js.push(`rise("#a-phone", ${s.at(30.5)}); tl.set("#a-b2", { opacity: 0 }, 0);`);
  s.js.push(`tl.fromTo("#a-c1", { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.5, ease: "expo.out" }, ${s.at(32.83)});`);
  s.js.push(`tl.fromTo("#a-c2", { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.5, ease: "expo.out" }, ${s.at(34.53)});`);
  const tap = s.at(36.66);
  s.html.push(cursor("a-cur"));
  s.js.push(`cur("a-cur", [[${(tap - 0.75).toFixed(2)}, 560, 1205, 0.68, true]]); tl.to("#a-cur", { opacity: 0, duration: 0.15 }, 7.9);`);
  s.js.push(`press("#a-btn", ${tap}); tl.to("#a-btn", { backgroundColor: "${GREEN}", duration: 0.15 }, ${tap + 0.04}); tl.to("#a-b1", { opacity: 0, duration: 0.1 }, ${tap + 0.04}); tl.fromTo("#a-b2", { opacity: 0 }, { opacity: 1, duration: 0.15, immediateRender: false }, ${tap + 0.1});`);
  s.js.push(`tl.to("#a-stat", { color: "${GREEN}", backgroundColor: "#E5F5EC", duration: 0.2 }, ${tap + 0.1}); pop("#a-c3", ${tap + 0.18});`);
  s.js.push(`out("#a-tag, #a-hl .w, #a-c1, #a-c2, #a-c3", 7.9, 0.18); tl.to("#a-phone", { opacity: 0, y: 60, filter: "blur(10px)", duration: 0.18, ease: "power2.in" }, 7.9);`);
  s.sfx.push([tap, "click", 0.45], [tap + 0.18, "chime", 0.18]);
  scenes.push(s);
}
// ---------------------------------------------------------------- S7 one more thing 37.2 to 45.3
{
  const s = makeScene("trust", 37.2, 45.3);
  s.hl("m-hl1", [[["One", 37.28], ["more", 37.63]], [["thing.", 37.99, 1]]], { top: 640, size: 170, big: true });
  s.js.push(`out("#m-hl1 .w", 1.3, 0.2);`);
  s.lead("m-lead1", [["Social", 38.64], ["and", 39.26], ["design", 39.57], ["plans", 40.19], ["are", 40.72]], 400);
  s.hl("m-hl2", [[["month-to-month.", 40.96, 1]]], { top: 470, size: 120 });
  s.html.push(`<div class="card" id="m-card" style="left:190px;top:700px;width:700px;height:250px;padding:30px 40px">
    ${[["Billing", "Monthly"], ["Long contract?", "No"]].map(([a, b], i) => `<div style="display:flex;justify-content:space-between;align-items:center;height:90px;${i ? "" : "border-bottom:1.5px solid #EEEFF7"}"><span style="font-size:32px;font-weight:600;color:#6A6D96">${a}</span><span class="oz" id="m-v${i}" style="font-size:52px;color:${i ? GREEN : NAVY}">${b}</span></div>`).join("")}</div>`);
  s.js.push(`rise("#m-card", ${s.at(39.6)}); pop("#m-v1", ${s.at(41.0)});`);
  s.js.push(`out("#m-lead1 .w, #m-hl2 .w", 4.75, 0.2); tl.to("#m-card", { opacity: 0, y: -40, filter: "blur(10px)", duration: 0.22, ease: "power2.in" }, 4.75);`);
  s.lead("m-lead2", [["And", 42.15], ["if", 42.19], ["we", 42.32], ["build", 42.45], ["your", 42.77], ["site,", 43.03]], 400);
  s.hl("m-hl3", [[["Your", 43.44], ["domain", 43.64]], [["stays", 44.33], ["yours.", 44.51, 1]]], { top: 470, size: 130 });
  s.html.push(`<div class="card" id="m-url" style="left:150px;top:830px;width:780px;height:120px;border-radius:60px;display:flex;align-items:center;gap:22px;padding:0 36px">
    <svg width="44" height="44" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="${NAVY}"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="${NAVY}" stroke-width="2.2"/></svg>
    <span style="font-size:44px;font-weight:700;color:${INK}">yourbusiness.com</span></div>
    <div class="chip" id="m-own" style="left:560px;top:990px;background:${NAVY};color:#fff"><span class="dot" style="background:${ORANGE}"></span>Owner: You</div>`);
  s.js.push(`rise("#m-url", ${s.at(43.64)}); pop("#m-own", ${s.at(44.78)});`);
  s.js.push(`out("#m-lead2 .w, #m-hl3 .w, #m-own", 7.9, 0.18); tl.to("#m-url", { opacity: 0, y: 60, filter: "blur(10px)", duration: 0.18 }, 7.9);`);
  s.sfx.push([s.at(41.0) + 0.05, "pop", 0.2], [s.at(44.78) + 0.05, "pop", 0.2]);
  scenes.push(s);
}
// ---------------------------------------------------------------- S8 that's it 45.3 to 51.6
{
  const s = makeScene("payoff", 45.3, 51.6);
  s.hl("o-hl", [[["That's", 45.43], ["it.", 45.75, 1]]], { top: 360, size: 170, big: true });
  { let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const cols = [NAVY, ORANGE, "#8C90E8", "#FFB97F", "#575CD6"];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + rnd() * 0.3, d = 220 + rnd() * 320, sz = 14 + Math.round(rnd() * 12), round = i % 3 === 0;
      s.html.push(`<div id="o-cf${i}" style="position:absolute;left:${540 - sz / 2}px;top:${440 - sz / 2}px;width:${sz}px;height:${round ? sz : Math.round(sz * 0.55)}px;border-radius:${round ? "50%" : "3px"};background:${cols[i % 5]}"></div>`);
      const t0 = s.at(45.75) + 0.05;
      s.js.push(`tl.fromTo("#o-cf${i}", { opacity: 0, x: 0, y: 0, rotation: 0, scale: 0.4 }, { opacity: 1, x: ${(Math.cos(a) * d).toFixed(0)}, y: ${(Math.sin(a) * d * 0.8).toFixed(0)}, rotation: ${(rnd() * 540 - 270).toFixed(0)}, scale: 1, duration: 0.9, ease: "expo.out" }, ${t0.toFixed(2)}); tl.to("#o-cf${i}", { y: "+=180", opacity: 0, duration: 0.7, ease: "power2.in" }, ${(t0 + 0.9).toFixed(2)});`);
    } }
  s.sfx.push([s.at(45.75), "sparkle", 0.3]);
  // neat row, same layout the team scene ended on
  s.html.push(`<div id="o-g0" style="position:absolute;left:0;top:0">${phone("o-ph", 140, 720)}</div>`, `<div id="o-g1" style="position:absolute;left:0;top:0">${flyer("o-fl", 390, 650)}</div>`, `<div id="o-g2" style="position:absolute;left:0;top:0">${browser("o-br", 600, 910)}</div>`);
  s.js.push(`tl.set("#o-ph", { x: -3, y: 70, scale: 0.78 }, 0); tl.set("#o-fl", { x: -58, y: 175, scale: 0.78 }, 0); tl.set("#o-br", { x: -19, y: -50, scale: 0.78 }, 0);`);
  const labels = [["Consistent<br>posts", 46.31, 252, "Posted"], ["Fresh<br>designs", 47.56, 482, "Ready"], ["A site that's<br>cared for", 48.64, 771, "Updated"]];
  labels.forEach(([l, t, cx, st], i) => {
    s.html.push(`<div id="o-l${i}" class="oz" style="position:absolute;left:${cx - 105}px;width:210px;top:1240px;text-align:center;font-size:32px;line-height:1.05">${l}</div>`);
    s.html.push(`<div class="chip" id="o-s${i}" style="left:${cx - 30}px;top:${i === 2 ? 1060 : 830}px;font-size:26px;padding:10px 20px"><span class="dot" style="background:${GREEN};width:14px;height:14px"></span>${st}</div>`);
    s.js.push(`tl.fromTo("#o-g${i}", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, ${s.at(t)});`);
    s.js.push(`wIn("#o-l${i}", ${s.at(t) + 0.1}); pop("#o-s${i}", ${s.at(t) + 0.35});`);
    s.sfx.push([s.at(t) + 0.38, "pop", 0.16]);
  });
  s.hl("o-hl2", [[["While", 50.79], ["you", 50.84], ["run", 50.96], ["your", 51.07], ["business.", 51.24, 1]]], { top: 560, size: 66 });
  s.js.push(`out("#o-hl .w, #o-hl2 .w, #o-l0, #o-l1, #o-l2, #o-s0, #o-s1, #o-s2", 6.05, 0.2); tl.to("#o-g0, #o-g1, #o-g2", { opacity: 0, y: 60, filter: "blur(10px)", duration: 0.2, ease: "power2.in" }, 6.05);`);
  scenes.push(s);
}
// ---------------------------------------------------------------- S9 end 51.6 to 59
{
  const s = makeScene("end", 51.6, 59);
  s.html.push(`<div class="row" style="top:470px"><img id="e-logo" src="assets/logo-full.png" style="width:600px"/></div>`);
  s.js.push(`tl.fromTo("#e-logo", { opacity: 0, scale: 0.7, filter: "blur(16px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.7, ease: "expo.out" }, 0.0);`);
  s.lead("e-lead", [["See", 51.68], ["every", 52.39], ["plan", 52.53], ["at", 52.95]], 690);
  s.html.push(`<div class="row" style="top:760px"><div id="e-url" style="font-family:'Norwester',sans-serif;font-weight:800;letter-spacing:0.01em;font-size:100px;color:${NAVY};line-height:1">awevirtual<span style="color:${ORANGE}">.com</span></div></div>`);
  s.js.push(`tl.fromTo("#e-url", { opacity: 0, scale: 1.25, filter: "blur(14px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.5, ease: "power4.out" }, ${s.at(53.16)});`);
  s.html.push(`<div class="row" style="top:950px"><div id="e-save" class="chip" style="position:relative;font-size:32px;padding:16px 32px;gap:16px">
    <svg width="34" height="40" viewBox="0 0 84 104"><path id="e-bm" d="M10 8C10 5 12 3 15 3H69C72 3 74 5 74 8V98L42 76L10 98Z" fill="${ORANGE}"/><path d="M10 8C10 5 12 3 15 3H69C72 3 74 5 74 8V98L42 76L10 98Z" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linejoin="round"/></svg>
    Save this for when you're ready</div></div>`);
  s.js.push(`pop("#e-save", ${s.at(55.02)}); tl.fromTo("#e-bm", { opacity: 0 }, { opacity: 1, duration: 0.15, immediateRender: false }, ${s.at(55.02) + 0.42}); tl.set("#e-bm", { opacity: 0 }, 0);`);
  s.html.push(`<div class="row" style="top:1090px"><div id="e-tagl" class="oz" style="font-size:40px;line-height:1.2;color:#6A6D96">Your marketing team.<br><span style="color:${ORANGE}">Without the payroll.</span></div></div>`);
  s.js.push(`tl.fromTo("#e-tagl", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.5, ease: "power3.out" }, 5.1);`);
  s.html.push(cursor("e-cur"));
  s.js.push(`cur("e-cur", [[${s.at(55.02) - 0.1}, 312, 992, 0.45, true], [${s.at(55.02) + 1.2}, 760, 1300, 0.6, false]]);`);
  s.sfx.push([s.at(55.02) + 0.4, "click", 0.4]);
  scenes.push(s);
}

// ---------------------------------------------------------------- background
const bgHtml = `
  <div style="position:absolute;inset:0;background:#F3F4FA"></div>
  <div style="position:absolute;inset:0;background-image:linear-gradient(rgba(44,46,121,.045) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(44,46,121,.045) 1.5px,transparent 1.5px);background-size:72px 72px"></div>
  <div id="bg-b1" style="position:absolute;left:-200px;top:200px;width:760px;height:760px;border-radius:50%;background:#C9CCF5;opacity:.55;filter:blur(120px)"></div>
  <div id="bg-b2" style="position:absolute;left:520px;top:-120px;width:640px;height:640px;border-radius:50%;background:#FFD9BA;opacity:.5;filter:blur(120px)"></div>
  <div id="bg-b3" style="position:absolute;left:380px;top:1300px;width:820px;height:820px;border-radius:50%;background:#B9BDF2;opacity:.5;filter:blur(130px)"></div>
  <div id="bg-chev" style="position:absolute;left:-70px;top:1180px;width:200px;height:260px">
    <div style="position:absolute;left:0;top:140px;width:150px;height:56px;border-radius:28px;background:${NAVY};transform:rotate(-55deg);transform-origin:0 50%"></div>
    <div style="position:absolute;left:30px;top:150px;width:150px;height:56px;border-radius:28px;background:${ORANGE};transform:rotate(55deg);transform-origin:0 50%"></div>
  </div>
  <div id="bg-dot" style="position:absolute;left:150px;top:1560px;width:54px;height:54px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0%,#FFD3AE 18%,${ORANGE} 60%,#D9620E 100%)"></div>
  <div id="bg-sph" style="position:absolute;left:640px;top:1380px;width:520px;height:600px">
    <div style="position:absolute;left:150px;top:40px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle at 30% 26%,#fff 0%,#D6D9FA 12%,#7C81E2 46%,${NAVY} 100%);box-shadow:0 40px 60px -20px rgba(44,46,121,.45)"></div>
    <div style="position:absolute;left:20px;top:240px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle at 30% 26%,#fff 0%,#D6D9FA 12%,#7C81E2 46%,${NAVY} 100%);box-shadow:0 40px 60px -20px rgba(44,46,121,.45)"></div>
    <div style="position:absolute;left:300px;top:300px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle at 30% 26%,#fff 0%,#FFE1C7 12%,#FFA15A 50%,#D9620E 100%);box-shadow:0 40px 60px -20px rgba(217,98,14,.4)"></div>
  </div>
  <div id="bg-sph2" style="position:absolute;left:960px;top:560px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle at 30% 26%,#fff 0%,#D6D9FA 12%,#7C81E2 46%,${NAVY} 100%)"></div>
  <div class="row" style="top:226px"><div style="display:flex;align-items:center;gap:14px;background:#fff;border-radius:40px;padding:10px 26px 10px 18px;box-shadow:0 12px 30px -14px rgba(44,46,121,.35);font-size:28px;font-weight:600;color:#181A44"><img src="assets/logo-full.png" style="height:46px"/><span style="width:2px;height:32px;background:#D9DBEC;border-radius:1px"></span>Guide</div></div>`;
const bgJs = `
  tl.fromTo("#bg-b1", { x: 0, y: 0 }, { x: 160, y: 120, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-b2", { x: 0, y: 0 }, { x: -140, y: 160, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-b3", { x: 0, y: 0 }, { x: -120, y: -140, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-sph", { y: 0, rotation: 0 }, { y: -60, rotation: -6, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-sph2", { y: 0 }, { y: 90, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-chev", { y: 0 }, { y: -70, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
  tl.fromTo("#bg-dot", { y: 0 }, { y: -50, duration: ${TOTAL}, ease: "sine.inOut" }, 0);`;
const file = (id, html, js) => `<template>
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
fs.writeFileSync(path.join(OUT, "compositions/bg.html"), file("bg", bgHtml, bgJs));
const hosts = [], audio = [];
let n = 0; const lanes = [];
const len = { pop: 0.72, click: 0.36, chime: 2.54, "whoosh-short": 0.57, sparkle: 1.8 };
for (const s of scenes) {
  fs.writeFileSync(path.join(OUT, `compositions/${s.id}.html`), file(s.id, s.html.join("\n    "), s.js.join("\n    ")));
  hosts.push(`<div id="${s.id}" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${s.start}" data-duration="${s.dur}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>`);
  for (const [t, name, vol] of s.sfx) {
    const st = +(s.start + t).toFixed(2);
    let lane = lanes.findIndex((e) => e <= st); if (lane < 0) { lane = lanes.length; lanes.push(0); } lanes[lane] = st + len[name];
    audio.push(`<audio id="sfx-${++n}-${name}" class="clip" src="assets/sfx/${name}.mp3" data-start="${st}" data-duration="${len[name]}" data-track-index="${3 + lane}" data-volume="${vol}"></audio>`);
  }
}
fs.writeFileSync(path.join(OUT, "index.html"), `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      @font-face { font-family: 'Norwester'; src: url('assets/fonts/norwester.otf') format('opentype'); font-weight: 100 900; }
      * { margin: 0; padding: 0; box-sizing: border-box; font-synthesis: none; }
      html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: #F7F3F8; }
      #root { width: 100%; height: 100%; position: relative; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
      <div id="bg" data-composition-id="bg" data-composition-src="compositions/bg.html" data-start="0" data-duration="${TOTAL}" data-track-index="0" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>
      ${hosts.join("\n      ")}
      <audio id="voiceover" class="clip" src="assets/vo/voiceover.wav" data-start="0" data-duration="59.63" data-track-index="2" data-volume="1"></audio>
      ${audio.join("\n      ")}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
console.log("scenes", scenes.length, "sfx", audio.length);
