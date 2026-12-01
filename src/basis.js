"use strict";
const $ = id => document.getElementById(id);
function fit() { const vv = window.visualViewport, de = document.documentElement; const w = Math.min(innerWidth, de.clientWidth || 1e9, vv ? vv.width : 1e9), h = Math.min(innerHeight, de.clientHeight || 1e9, vv ? vv.height : 1e9); const k = Math.min(w / 800, h / 370); const st = $("stage"); st.style.left = (w / 2) + "px"; st.style.top = (h / 2) + "px"; st.style.transform = `scale(${k}) translate(-50%,-50%)`; $("turn").classList.toggle("need", h > w * 1.1); }
addEventListener("orientationchange", () => { setTimeout(fit, 250); setTimeout(fit, 800); }); if (window.visualViewport) visualViewport.addEventListener("resize", fit); setInterval(fit, 1500); addEventListener("pointerdown", () => { const de = document.documentElement; if (location.protocol === "https:" && !document.fullscreenElement && de.requestFullscreen) de.requestFullscreen().then(() => { try { screen.orientation.lock("landscape").catch(() => { }); } catch (e) { } }).catch(() => { }); }, { once: true });
addEventListener("resize", fit); fit();
const W = 800, H = 370, D = 2, cv = $("c"); cv.width = W * D; cv.height = H * D;
const c = cv.getContext("2d"); c.scale(D, D);
const WH = 290, VH = 150, K = WH / VH, VW = W / K, T = 16, S = K * D;
const OL = "#2a1d2a";
const hash = (x, y) => { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; };
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, Math.PI * 2); }
function lgr(g, x0, y0, x1, y1, cols) { const q = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((col, i) => q.addColorStop(i / (cols.length - 1), col)); return q; }
function rgr(g, x0, y0, r0, x1, y1, r1, cols) { const q = g.createRadialGradient(x0, y0, r0, x1, y1, r1); cols.forEach((col, i) => q.addColorStop(i / (cols.length - 1), col)); return q; }
function star5(g, x, y, R, r, rot = 0) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + rot + i * Math.PI / 5, q = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
function sparkle(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s); g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill(); }
function mkC(w, h) { const cc = document.createElement("canvas"); cc.width = Math.ceil(w); cc.height = Math.ceil(h); return cc; }

// ---------- Hubert: Glatze, Bäuchlein, weißes POLSKA-Shirt. Ursprung = Mitte unten, schaut nach rechts
function drawHubert(g, pose, t, power, blink, belly = 0) {
  g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = OL; g.lineWidth = 1;
  const run = pose === "walk" || pose === "run", sw = run ? Math.sin(t * (pose === "run" ? .5 : .35)) : 0, air = pose === "jump", bob = run ? Math.abs(sw) * .6 : 0;
  const SK = ["#ffe2cc", "#f6c09c", "#d98f68"];
  // Beine + Turnschuhe
  for (const s of [-1, 1]) { const lx = s * 2.6 + (air ? s * .7 : sw * s * 2.3), ly = air ? -3 : -1.3;
    rr(g, lx - 2.1, -9.5, 4.2, 8.4 - (air ? 1.8 : 0), 1.8); g.fillStyle = lgr(g, lx - 2, 0, lx + 2, 0, ["#6f9ae0", "#4670b8", "#33528c"]); g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = .4; g.beginPath(); g.moveTo(lx - .6, -9); g.lineTo(lx - .6, ly - 1.5); g.stroke(); g.strokeStyle = OL; g.lineWidth = 1;
    g.beginPath(); g.moveTo(lx - 2.4, ly + .9); g.quadraticCurveTo(lx - 2.6, ly - 2, lx, ly - 2); g.quadraticCurveTo(lx + 3.6, ly - 1.6, lx + 4.4, ly + .4); g.lineTo(lx + 4.4, ly + 1); g.closePath();
    g.fillStyle = lgr(g, 0, ly - 2, 0, ly + 1, ["#ffffff", "#e4e4ee"]); g.fill(); g.stroke();
    g.fillStyle = "#e0202e"; g.beginPath(); g.moveTo(lx - .6, ly - 1.6); g.lineTo(lx + 2.2, ly - .2); g.lineTo(lx + 1.2, ly + .2); g.lineTo(lx - 1.4, ly - 1); g.closePath(); g.fill();
    rr(g, lx - 2.5, ly + .4, 7, 1.1, .5); g.fillStyle = "#c8c8d4"; g.fill(); }
  g.save(); g.translate(0, -bob);
  // hinterer Arm
  const bw = belly * 2.8;
  const back = air ? -2.4 : pose === "throw" ? -1.2 : sw * .7;
  g.save(); g.translate(-4.4 - bw * .3, -18.4); g.rotate(-back * .5 + .3); rr(g, -1.7, 0, 3.4, 7.4, 1.7); g.fillStyle = lgr(g, -2, 0, 2, 0, ["#e8a882", "#d08a64"]); g.fill(); g.stroke(); ell(g, 0, 7.8, 1.9, 1.9); g.fill(); g.stroke(); g.restore();
  // Shirt mit Bauch (wird mit jeder Pirogge dicker)
  g.save(); g.translate(1, -11); g.scale(1 + belly * .42, 1 + belly * .12); g.translate(-1, 11);
  const body = () => { g.beginPath(); g.moveTo(-2.6, -21.6); g.quadraticCurveTo(-6.6, -21.4, -6.8, -17); g.quadraticCurveTo(-7.6, -10.5, -5.4, -6.6); g.quadraticCurveTo(0, -5.2, 5.8, -6.8);
    g.quadraticCurveTo(9.4, -10.6, 8, -15.4); g.quadraticCurveTo(7, -20.6, 3.4, -21.6); g.closePath(); };
  body(); g.fillStyle = rgr(g, -2.5, -18, 1, 1, -13, 11, ["#ffffff", "#f3f3f8", "#cfd1de"]); g.fill(); g.stroke();
  g.save(); body(); g.clip();
  ell(g, 2.2, -5.2, 6.6, 2.6); g.fillStyle = rgr(g, 1, -6.4, .5, 2.2, -5.2, 6.6, SK); g.fill(); g.strokeStyle = "rgba(42,29,42,.6)"; g.lineWidth = .6; g.beginPath(); g.moveTo(-5, -7.3); g.quadraticCurveTo(1, -8.6, 6.6, -7.1); g.stroke();
  ell(g, 3.6, -5.6, .45, .35); g.fillStyle = "#a86a4a"; g.fill();
  g.strokeStyle = "rgba(120,124,150,.45)"; g.lineWidth = .45; g.beginPath(); g.moveTo(5.8, -16); g.quadraticCurveTo(7.6, -13.6, 6.6, -10.4); g.moveTo(-5.2, -12); g.quadraticCurveTo(-4.6, -9.6, -3.6, -8.6); g.stroke();
  g.fillStyle = "#e0202e"; g.font = "900 2.6px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; if (g.getTransform().a < 0) { g.save(); g.translate(-1, 0); g.scale(-1, 1); g.fillText("POLSKA", -.5, -14.8); g.restore(); } else g.fillText("POLSKA", -.5, -14.8);
  g.fillStyle = "#ffffff"; g.fillRect(-3.4, -12.9, 5.6, 1); g.fillStyle = "#e0202e"; g.fillRect(-3.4, -11.9, 5.6, 1);
  g.restore();
  // Kragen
  g.beginPath(); g.moveTo(-2.6, -21.5); g.quadraticCurveTo(.4, -19.6, 3.4, -21.5); g.strokeStyle = "#e0202e"; g.lineWidth = 1; g.stroke(); g.strokeStyle = OL;
  g.restore();
  // Kopf
  const hx = 1.4, hy = -26.4;
  ell(g, hx - 5.6, hy + .9, 1.6, 2.1); g.fillStyle = "#eaa982"; g.fill(); g.lineWidth = .9; g.stroke(); ell(g, hx - 5.6, hy + 1, .6, 1); g.fillStyle = "#c88060"; g.fill();
  ell(g, hx, hy, 6.4, 6.6); g.fillStyle = rgr(g, hx - 2.2, hy - 3.2, .5, hx, hy, 7.6, SK); g.fill(); g.lineWidth = 1; g.stroke();
  // Bartschatten am Kinn
  g.save(); ell(g, hx, hy, 6.4, 6.6); g.clip(); ell(g, hx + 2.6, hy + 5.4, 5.6, 3.2); g.fillStyle = "rgba(110,80,70,.22)"; g.fill();
  g.fillStyle = "rgba(80,55,45,.35)"; for (let i = 0; i < 16; i++) { ell(g, hx - 1 + hash(i, 3) * 7.4, hy + 3 + hash(3, i) * 3, .18, .18); g.fill(); } g.restore();
  // Glatze glänzt
  ell(g, hx - 2, hy - 4.2, 2.8, 1.3, -.45); g.fillStyle = "rgba(255,255,255,.8)"; g.fill(); sparkle(g, hx - 3.6, hy - 4.9, 1.1, "#fff");
  // Augen
  const EY = hy - .6, EX = [hx + .6, hx + 4.3];
  for (const ex of EX) { if (pose === "hurt") { g.strokeStyle = OL; g.lineWidth = .7; g.beginPath(); g.moveTo(ex - .7, EY - .7); g.lineTo(ex + .7, EY + .7); g.moveTo(ex + .7, EY - .7); g.lineTo(ex - .7, EY + .7); g.stroke(); }
    else if (blink) { g.strokeStyle = OL; g.lineWidth = .7; g.beginPath(); g.moveTo(ex - .8, EY); g.lineTo(ex + .8, EY); g.stroke(); }
    else { ell(g, ex, EY, .95, 1.15); g.fillStyle = "#fff"; g.fill(); ell(g, ex + .25, EY + .1, .6, .8); g.fillStyle = "#3a2a1a"; g.fill(); ell(g, ex + .05, EY - .25, .22, .25); g.fillStyle = "#fff"; g.fill(); } }
  // Brille: schwarzer Rahmen
  g.strokeStyle = "#141018"; g.lineWidth = .85;
  for (const ex of EX) { rr(g, ex - 1.75, EY - 1.55, 3.5, 3, 1); g.fillStyle = "rgba(180,220,255,.18)"; g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = .35; g.beginPath(); g.moveTo(ex - 1, EY + .9); g.lineTo(ex + .4, EY - .9); g.stroke(); g.strokeStyle = "#141018"; g.lineWidth = .85; }
  g.beginPath(); g.moveTo(EX[0] + 1.75, EY - .6); g.quadraticCurveTo((EX[0] + EX[1]) / 2, EY - 1.1, EX[1] - 1.75, EY - .6); g.stroke();
  g.beginPath(); g.moveTo(EX[0] - 1.75, EY - .8); g.lineTo(hx - 5.2, EY - .2); g.stroke();
  // Augenbrauen
  g.strokeStyle = "#4a3022"; g.lineWidth = .75; const fr = pose === "hurt" || pose === "shout" ? .5 : 0;
  for (const ex of EX) { g.beginPath(); g.moveTo(ex - 1.3, EY - 2.4 + fr * (ex > hx + 2 ? 0 : .4)); g.quadraticCurveTo(ex, EY - 3 - fr, ex + 1.3, EY - 2.5 + fr * (ex > hx + 2 ? .4 : 0)); g.stroke(); }
  // Nase, Wangen, Mund
  g.beginPath(); g.moveTo(hx + 2.7, EY + .6); g.quadraticCurveTo(hx + 5.2, EY + 2.4, hx + 3.2, EY + 2.8); g.strokeStyle = "#b8704e"; g.lineWidth = .6; g.stroke();
  ell(g, hx - .6, hy + 2.2, 1.4, .8); g.fillStyle = "rgba(255,110,110,.35)"; g.fill(); ell(g, hx + 5.2, hy + 2.1, .8, .6); g.fill();
  if (pose === "hurt" || pose === "shout") { ell(g, hx + 3, hy + 4, 1.5, 1.3); g.fillStyle = "#5a1020"; g.fill(); ell(g, hx + 3, hy + 4.7, .9, .45); g.fillStyle = "#ff7a8a"; g.fill(); }
  else { g.beginPath(); g.moveTo(hx + 1.2, hy + 3.4); g.quadraticCurveTo(hx + 3, hy + 5, hx + 4.8, hy + 3.2); g.strokeStyle = "#7a2a2a"; g.lineWidth = .75; g.stroke(); }
  // vorderer Arm mit Hand
  g.strokeStyle = OL; g.lineWidth = 1;
  g.save(); g.translate(6 + bw, -18.6); g.rotate(pose === "throw" ? -2.1 : air ? -2.6 : -sw * .7 - .15);
  rr(g, -1.7, 0, 3.4, 7.4, 1.7); g.fillStyle = lgr(g, -2, 0, 2, 0, ["#ffd2b4", "#eaa982"]); g.fill(); g.stroke(); ell(g, 0, 7.9, 2, 2); g.fill(); g.stroke();
  if (power && pose !== "throw") { rr(g, -1.2, 7.2, 2.4, 6, 1.2); g.fillStyle = "#b8442a"; g.fill(); g.stroke(); } g.restore();
  // Ärmel
  for (const [x, rot] of [[-5.2 - bw * .3, .3], [5.6 + bw, -.2]]) { g.save(); g.translate(x, -19.4); g.rotate(rot); rr(g, -2, -1.4, 4, 3.4, 1.4); g.fillStyle = lgr(g, 0, -2, 0, 2.4, ["#ffffff", "#dcdce6"]); g.fill(); g.stroke(); g.restore(); }
  g.restore();
}


// ---------- Gegner (Ursprung Mitte unten)
function eyes(g, x, y, s = 1, angry = false) { for (const dx of [-1.8, 1.8]) { ell(g, x + dx * s, y, 1.2 * s, 1.5 * s); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = OL; g.lineWidth = .5; g.stroke(); ell(g, x + dx * s - .3, y + .3, .6 * s, .8 * s); g.fillStyle = "#1d1020"; g.fill(); if (angry) { g.strokeStyle = OL; g.lineWidth = .8; g.beginPath(); g.moveTo(x + dx * s - 1.4 * Math.sign(dx), y - 2.4 * s); g.lineTo(x + dx * s + 1.2 * Math.sign(dx) * -1 * -1, y - 1.6 * s); g.stroke(); } } }
function drawEnemy(g, e, t) {
  g.lineJoin = "round"; g.strokeStyle = OL; g.lineWidth = 1; const fr = Math.sin(t * .25);
  if (e.t === "g") { // Gurke
    for (const s of [-1, 1]) { ell(g, s * 2.6, -1.2 + (fr * s > 0 ? -.6 : 0), 2, 1.2); g.fillStyle = "#3a6a1a"; g.fill(); g.stroke(); }
    ell(g, 0, -9, 5, 8.4); g.fillStyle = lgr(g, -5, 0, 5, 0, ["#8ad04a", "#4a9a2a", "#2a6a1a"]); g.fill(); g.stroke();
    g.fillStyle = "#a8e86a"; for (const [x, y] of [[-2.5, -13], [2, -5], [-1.4, -4], [2.6, -12], [0, -16]]) { ell(g, x, y, .7, .5); g.fill(); }
    eyes(g, .4, -10.4, 1, true); g.strokeStyle = OL; g.lineWidth = .7; g.beginPath(); g.moveTo(-1, -6.6); g.lineTo(2, -6.9); g.stroke();
  } else if (e.t === "p") { // Kartoffel
    g.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, r = 6.4 + Math.sin(a * 3 + 1) * .8; g.lineTo(Math.cos(a) * r * 1.1, -6.5 + Math.sin(a) * r * .9); } g.closePath();
    g.fillStyle = rgr(g, -2, -9, .5, 0, -6.5, 8, ["#f0d6a0", "#c89a5a", "#8a6232"]); g.fill(); g.stroke();
    g.fillStyle = "rgba(90,60,30,.6)"; for (const [x, y] of [[-4, -8], [3.8, -3.8], [-2, -3], [4.5, -9]]) { ell(g, x, y, .6, .5); g.fill(); }
    eyes(g, .5, -7.6, .9);
  } else if (e.t === "b") { // Bóbr
    g.save(); g.translate(7, -5); g.rotate(-.5 + fr * .15); ell(g, 0, 0, 5, 2.8); g.fillStyle = "#5a3a2a"; g.fill(); g.stroke(); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = .5; for (let i = -3; i <= 3; i += 1.5) { g.beginPath(); g.moveTo(i, -2.4); g.lineTo(i + 1, 2.4); g.stroke(); } g.restore();
    for (const s of [-1, 1]) { ell(g, s * 3 - 1, -1.2 + (fr * s > 0 ? -.6 : 0), 2.2, 1.3); g.fillStyle = "#4a2a1a"; g.fill(); g.strokeStyle = OL; g.stroke(); }
    ell(g, 0, -7, 6.6, 6.2); g.fillStyle = rgr(g, -2, -10, .5, 0, -7, 8, ["#c89060", "#9a6438", "#6a3e20"]); g.fill(); g.stroke();
    ell(g, -2.6, -6.2, 3.4, 3.2); g.fillStyle = "#e8c8a0"; g.fill();
    for (const s of [-1, 1]) { ell(g, -1 + s * 3.6, -12.4, 1.6, 1.6); g.fillStyle = "#7a4a28"; g.fill(); g.stroke(); }
    eyes(g, -2.2, -9.4, .85); ell(g, -5.6, -7.6, 1.1, .9); g.fillStyle = "#2a1a1a"; g.fill();
    rr(g, -5.2, -6.6, 2.6, 2.8, .5); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = .6; g.stroke(); g.beginPath(); g.moveTo(-3.9, -6.6); g.lineTo(-3.9, -3.8); g.stroke();
  } else if (e.t === "d") { // Taube
    const wy = fr * 3;
    g.beginPath(); g.moveTo(-1, -8); g.quadraticCurveTo(-6, -14 - wy, -9, -9 - wy * .5); g.quadraticCurveTo(-5, -7, -1, -6); g.closePath(); g.fillStyle = "#9aa0b8"; g.fill(); g.stroke();
    ell(g, 0, -6.4, 5.6, 4); g.fillStyle = rgr(g, -1, -8, .5, 0, -6.4, 6, ["#d8dce8", "#a8aec4", "#7a809a"]); g.fill(); g.stroke();
    ell(g, 4.6, -9.4, 2.6, 2.4); g.fillStyle = lgr(g, 0, -12, 0, -7, ["#6a8aa0", "#4a6a7a"]); g.fill(); g.stroke();
    ell(g, 5.4, -10, .6, .6); g.fillStyle = "#ff8a2a"; g.fill(); g.beginPath(); g.moveTo(7, -9.6); g.lineTo(9, -9); g.lineTo(7, -8.6); g.closePath(); g.fillStyle = "#e8a84a"; g.fill();
  }
}
function tatArm(g, x, y, rot) { g.save(); g.translate(x, y); g.rotate(rot); rr(g, -1.5, 0, 3, 8.4, 1.5); g.fillStyle = "#f6cfae"; g.fill(); g.strokeStyle = OL; g.lineWidth = .7; g.stroke();
  g.save(); rr(g, -1.5, 0, 3, 8.4, 1.5); g.clip(); g.strokeStyle = "#2a3a6a"; g.lineWidth = .35; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-1.6, 1 + i * 1.8); g.quadraticCurveTo(0, 1.8 + i * 1.8, 1.6, 1 + i * 1.8); g.stroke(); }
  ell(g, .2, 3.2, .9, .8); g.fillStyle = "#d8204a"; g.fill(); ell(g, -.6, 4.2, .6, .3, .6); g.fillStyle = "#2a8a4a"; g.fill(); star5(g, .3, 6.4, .8, .35); g.fillStyle = "#2a3a6a"; g.fill(); g.restore(); g.restore(); }
function drawCup(g, x, y, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(-3, -4); g.lineTo(3, -4); g.lineTo(2.2, 4); g.lineTo(-2.2, 4); g.closePath(); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = OL; g.lineWidth = .6; g.stroke(); g.fillStyle = "#8a5a2a"; g.fillRect(-2.7, -1, 5.4, 2.2); rr(g, -3.6, -5.4, 7.2, 1.6, .6); g.fillStyle = "#3a3a44"; g.fill(); g.restore();
  g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = .5; g.beginPath(); g.moveTo(x - 1, y - 7); g.quadraticCurveTo(x + 1, y - 9, x - .5, y - 11); g.stroke(); }
function drawSandra(g, B, t) { // schaut nach links, Ursprung Mitte unten
  g.save(); g.scale(-1.65, 1.65); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = OL; g.lineWidth = .9;
  const sw = Math.abs(B.vx) > .2 ? Math.sin(B.walk * 4) : 0, thr = B.throwT > 0, air = !B.ground;
  const hairG = lgr(g, 0, -32, 0, -13, ["#8a5a32", "#6a3e1e", "#4a2a14"]);
  g.beginPath(); g.moveTo(-4.6, -28); g.quadraticCurveTo(-7.4, -19, -5.6, -14); g.quadraticCurveTo(-3, -13.4, -1, -15.4); g.lineTo(-.6, -26); g.closePath(); g.fillStyle = hairG; g.fill(); g.stroke();
  for (const s of [-1, 1]) { const lx = s * 1.9 + (air ? s * .8 : sw * s * 1.8); rr(g, lx - 1.5, -10.5, 3, 9.2, 1.3); g.fillStyle = lgr(g, 0, -10, 0, -1, ["#4a5a9a", "#2a3a6a"]); g.fill(); g.stroke(); ell(g, lx + .7, -1.2, 2.6, 1.5); g.fillStyle = "#2a2a30"; g.fill(); g.stroke(); }
  tatArm(g, -3.4, -19.4, thr ? .3 : .25 - sw * .4);
  rr(g, -3.9, -20.6, 7.8, 11.4, 3); g.fillStyle = lgr(g, 0, -21, 0, -9, ["#4a4a5a", "#22222c"]); g.fill(); g.stroke();
  heartPath(g, .4, -16.6, .55); g.fillStyle = "#ff5a8a"; g.fill();
  g.fillStyle = "#6a3e1e"; g.fillRect(-3.8, -10.8, 7.6, 1.2);
  rr(g, -.4, -23, 2.4, 3, 1); g.fillStyle = "#f0c09e"; g.fill();
  ell(g, 1.2, -25.6, 4.8, 5.2); g.fillStyle = rgr(g, 0, -27, .5, 1.2, -25.6, 6, ["#ffe6d4", "#f6cfae", "#e0a888"]); g.fill(); g.stroke();
  g.beginPath(); g.arc(1, -25.9, 5.5, Math.PI * 1.02, Math.PI * 2.05); g.quadraticCurveTo(4.6, -27, 2, -28); g.quadraticCurveTo(-.6, -26.6, -3.6, -22.6); g.quadraticCurveTo(-5, -24.4, -4.5, -26); g.closePath(); g.fillStyle = hairG; g.fill(); g.stroke();
  ell(g, -5.4, -27.6, 2.2, 3.6, -.6); g.fillStyle = hairG; g.fill(); g.stroke(); rr(g, -4.4, -28.6, 1.6, 1.6, .5); g.fillStyle = "#e0202e"; g.fill();
  for (const ex of [2.2, 4.4]) { ell(g, ex, -25.6, .65, .9); g.fillStyle = "#3a2a1a"; g.fill(); ell(g, ex - .2, -25.9, .22, .25); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = OL; g.lineWidth = .45; g.beginPath(); g.moveTo(ex - .6, -26.4); g.lineTo(ex - 1, -27); g.stroke(); }
  g.strokeStyle = "#4a2a14"; g.lineWidth = .55; g.beginPath(); g.moveTo(1.4, -27.6); g.lineTo(2.9, -27.1); g.moveTo(3.7, -27.1); g.lineTo(5.1, -27.6); g.stroke();
  ell(g, 1.2, -23.9, .9, .5); g.fillStyle = "rgba(255,120,140,.45)"; g.fill();
  if (B.hurt > 0 || thr) { ell(g, 3.6, -22.6, .9, .8); g.fillStyle = "#8a1030"; g.fill(); } else { ell(g, 3.6, -22.8, 1, .45); g.fillStyle = "#c8204a"; g.fill(); }
  ell(g, -.6, -24.2, .45, .45); g.fillStyle = "#ffcf3a"; g.fill();
  tatArm(g, 3.4, -19.4, thr ? -2.6 : -.2 + sw * .4);
  if (thr) drawCup(g, 7.6, -27, 0);
  if (B.hurt % 6 > 2) { g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(-9, -33, 18, 34); }
  g.restore(); }
function drawBox(g, x, y, rot) { g.save(); g.translate(x, y); g.rotate(rot); rr(g, -5, -4.5, 10, 9, 1); g.fillStyle = lgr(g, 0, -4.5, 0, 4.5, ["#e2b27a", "#b8844a"]); g.fill(); g.strokeStyle = OL; g.lineWidth = .7; g.stroke(); g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(-1.2, -4.5, 2.4, 9); g.fillStyle = "#3a2a1a"; g.fillRect(-4, 1.6, 2.6, .5); g.fillRect(-4, 2.6, 1.8, .5); g.restore(); }
function drawDino(g, B, t) { // schaut nach links, Ursprung Mitte unten; blonder Irokese mit Spitze vorne
  g.save(); g.scale(-1.6, 1.6); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = OL; g.lineWidth = .9;
  const sw = Math.abs(B.vx) > .2 ? Math.sin(B.walk * 4) : 0, thr = B.throwT > 0, air = !B.ground, dash = B.dash > 0;
  const SK = ["#ffe0c8", "#f2bf98", "#d8946a"];
  for (const s of [-1, 1]) { const lx = s * 2 + (air ? s * .8 : sw * s * 2.2); rr(g, lx - 1.7, -10.5, 3.4, 9.4, 1.4); g.fillStyle = lgr(g, 0, -10, 0, -1, ["#5a5a66", "#3a3a44"]); g.fill(); g.stroke(); ell(g, lx + .9, -1.2, 2.8, 1.5); g.fillStyle = "#1e1e24"; g.fill(); g.stroke(); }
  g.save(); g.translate(-3.6, -19.6); g.rotate(dash ? .9 : .25 - sw * .4); rr(g, -1.6, 0, 3.2, 8, 1.6); g.fillStyle = lgr(g, -2, 0, 2, 0, SK.slice(1)); g.fill(); g.stroke(); g.restore();
  rr(g, -4.4, -21, 8.8, 11.6, 3.2); g.fillStyle = lgr(g, 0, -21, 0, -9, ["#3a3a48", "#1c1c26"]); g.fill(); g.stroke();
  g.fillStyle = "#ffcf3a"; g.font = "900 2.4px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.save(); g.scale(-1, 1); g.fillText("BOSS", 0, -16); g.restore();
  rr(g, -.9, -23.2, 2.6, 2.6, 1); g.fillStyle = SK[1]; g.fill();
  const hx = 1, hy = -26.4;
  ell(g, hx - 4.6, hy + .6, 1.3, 1.8); g.fillStyle = SK[1]; g.fill(); g.lineWidth = .8; g.stroke();
  ell(g, hx, hy, 5, 5.4); g.fillStyle = rgr(g, hx - 1.5, hy - 2.5, .5, hx, hy, 6.4, SK); g.fill(); g.lineWidth = .9; g.stroke();
  g.save(); ell(g, hx, hy, 5, 5.4); g.clip(); g.fillStyle = "rgba(200,170,110,.35)"; g.fillRect(hx - 6, hy - 6, 12, 4.2); g.restore();
  // Irokese: blond, nach oben gekämmt, vorne eine Spitze
  g.beginPath(); g.moveTo(hx - 4.2, hy - 2.6); g.lineTo(hx - 4.4, hy - 6.6); g.lineTo(hx - 2.8, hy - 5.4); g.lineTo(hx - 2.2, hy - 9); g.lineTo(hx - .6, hy - 6.4); g.lineTo(hx + .4, hy - 10.2); g.lineTo(hx + 1.6, hy - 6.6);
  g.quadraticCurveTo(hx + 5.6, hy - 11.4, hx + 8.4, hy - 9.6); g.quadraticCurveTo(hx + 5.6, hy - 7.6, hx + 4.2, hy - 4.4); g.quadraticCurveTo(hx, hy - 6, hx - 4.2, hy - 2.6); g.closePath();
  g.fillStyle = lgr(g, hx, hy - 11, hx, hy - 3, ["#fff6b8", "#f6d860", "#d0a830"]); g.fill(); g.lineWidth = .8; g.stroke();
  g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = .4; g.beginPath(); g.moveTo(hx + 1.6, hy - 6.8); g.quadraticCurveTo(hx + 4.6, hy - 9.6, hx + 7.4, hy - 9.4); g.moveTo(hx - 1.6, hy - 5.4); g.lineTo(hx - 2, hy - 7.8); g.stroke();
  for (const ex of [hx + 1.6, hx + 3.8]) { ell(g, ex, hy - .2, .7, .9); g.fillStyle = "#fff"; g.fill(); ell(g, ex + .2, hy, .45, .6); g.fillStyle = "#2a3a5a"; g.fill(); }
  g.strokeStyle = "#a88020"; g.lineWidth = .6; g.beginPath(); g.moveTo(hx + .6, hy - 1.9); g.lineTo(hx + 2.4, hy - 1.5); g.moveTo(hx + 3, hy - 1.5); g.lineTo(hx + 4.6, hy - 1.9); g.stroke();
  g.beginPath(); g.moveTo(hx + 3.4, hy + .2); g.quadraticCurveTo(hx + 5.4, hy + 1.6, hx + 3.6, hy + 2); g.strokeStyle = "#b8704e"; g.lineWidth = .55; g.stroke();
  if (B.hurt > 0 || thr || dash) { ell(g, hx + 2.8, hy + 3.2, 1.2, 1); g.fillStyle = "#6a1020"; g.fill(); } else { g.beginPath(); g.moveTo(hx + 1.2, hy + 2.8); g.quadraticCurveTo(hx + 3, hy + 4.2, hx + 4.6, hy + 2.6); g.strokeStyle = "#7a2a2a"; g.lineWidth = .7; g.stroke(); }
  g.strokeStyle = OL; g.lineWidth = .9;
  g.save(); g.translate(3.6, -19.6); g.rotate(thr ? -2.5 : dash ? -1.2 : -.2 + sw * .4); rr(g, -1.6, 0, 3.2, 8, 1.6); g.fillStyle = lgr(g, -2, 0, 2, 0, SK.slice(0, 2)); g.fill(); g.stroke(); g.restore();
  if (thr) drawBox(g, 7, -28, 0);
  if (B.hurt % 6 > 2) { g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(-9, -40, 22, 41); }
  g.restore(); }
function drawBoss(g, B, t) { if (B.kind === "sandra") { drawSandra(g, B, t); return; } if (B.kind === "dino") { drawDino(g, B, t); return; } // Król Bóbr
  g.save(); g.scale(2.6, 2.6); g.lineJoin = "round";
  const fr = Math.sin(t * .2);
  g.save(); g.translate(7.5, -5); g.rotate(-.6 + fr * .2); ell(g, 0, 0, 5.4, 3); g.fillStyle = "#4a2a1a"; g.fill(); g.strokeStyle = OL; g.lineWidth = .5; g.stroke(); g.restore();
  for (const s of [-1, 1]) { ell(g, s * 3 - 1, -1.2, 2.4, 1.3); g.fillStyle = "#4a2a1a"; g.fill(); g.strokeStyle = OL; g.lineWidth = .5; g.stroke(); }
  ell(g, 0, -7, 6.8, 6.4); g.fillStyle = rgr(g, -2, -10, .5, 0, -7, 8, ["#c89060", "#9a6438", "#6a3e20"]); g.fill(); g.stroke();
  ell(g, -2.6, -6.2, 3.4, 3.2); g.fillStyle = "#e8c8a0"; g.fill();
  for (const s of [-1, 1]) { g.strokeStyle = OL; g.lineWidth = .6; g.beginPath(); g.moveTo(-2.2 + s * 1.8 - s * 1.4, -11.6); g.lineTo(-2.2 + s * 1.8 + s * .8, -10.8); g.stroke(); }
  eyes(g, -2.2, -9.4, .85); ell(g, -5.6, -7.6, 1.1, .9); g.fillStyle = "#2a1a1a"; g.fill();
  rr(g, -5.2, -6.6, 2.6, 3.2, .5); g.fillStyle = "#fff"; g.fill(); g.lineWidth = .4; g.stroke();
  g.beginPath(); g.moveTo(-4, -13); g.lineTo(-4.5, -16.5); g.lineTo(-2.4, -14.6); g.lineTo(-.6, -17.4); g.lineTo(1.2, -14.6); g.lineTo(3, -16.5); g.lineTo(2.6, -13); g.closePath(); g.fillStyle = lgr(g, 0, -17, 0, -13, ["#fff6a0", "#ffcf3a", "#d89a1a"]); g.fill(); g.lineWidth = .5; g.stroke();
  ell(g, -.6, -14.2, .6, .6); g.fillStyle = "#e0202e"; g.fill();
  if (B.hurt % 6 > 2) { g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(255,255,255,.75)"; g.fillRect(-12, -20, 26, 22); }
  g.restore();
}

// ---------- Essen & Gegenstände
function drawPierog(g, x, y, s = 1, spin = 0) { g.save(); g.translate(x, y); g.scale(s * Math.max(.25, Math.abs(Math.cos(spin))), s); g.beginPath(); g.moveTo(-5, 1.8); g.quadraticCurveTo(-5, -4.4, 0, -4.4); g.quadraticCurveTo(5, -4.4, 5, 1.8); g.closePath(); g.fillStyle = lgr(g, 0, -4.4, 0, 2, ["#fffaf0", "#f6e2b8", "#d8b880"]); g.fill(); g.strokeStyle = "#8a6a3a"; g.lineWidth = .7; g.lineJoin = "round"; g.stroke(); g.strokeStyle = "#c8a06a"; g.lineWidth = .5; for (let i = -3.6; i <= 3.6; i += 1.2) { const yy = -Math.sqrt(Math.max(0, 1 - (i / 5) ** 2)) * 4.4; g.beginPath(); g.moveTo(i, yy + .3); g.lineTo(i * .92, yy + 1.4); g.stroke(); } ell(g, -1.8, -2.4, 1.2, .6, -.3); g.fillStyle = "rgba(255,255,255,.8)"; g.fill(); g.restore(); }
function drawSausage(g, x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(0, -4.4, 6, 0); g.lineWidth = 4; g.lineCap = "round"; g.strokeStyle = OL; g.stroke(); g.lineWidth = 3; g.strokeStyle = "#b8442a"; g.stroke(); g.lineWidth = .9; g.strokeStyle = "rgba(255,190,160,.8)"; g.beginPath(); g.moveTo(-4, -1.6); g.quadraticCurveTo(0, -3.8, 4, -1.6); g.stroke(); g.restore(); }
function drawPaczek(g, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); ell(g, 0, 0, 5, 4.4); g.fillStyle = rgr(g, -1.5, -2, .5, 0, 0, 5.5, ["#f8d090", "#d89a50", "#a86a30"]); g.fill(); g.strokeStyle = "#6a3a1a"; g.lineWidth = .7; g.stroke(); g.beginPath(); g.ellipse(0, -1, 4.2, 2.8, 0, Math.PI * 1.05, Math.PI * 1.95); g.lineTo(3.4, -.2); g.quadraticCurveTo(1.6, 1, 0, -.2); g.quadraticCurveTo(-1.8, 1, -3.4, -.2); g.closePath(); g.fillStyle = "#ff8ab8"; g.fill(); for (let i = 0; i < 6; i++) { g.fillStyle = ["#fff", "#ffe14a", "#5ac8ff"][i % 3]; g.fillRect(-2.6 + i * 1, -2.8 + (i % 2) * .8, .7, .35); } g.restore(); }
function heartPath(g, x, y, s) { g.beginPath(); g.moveTo(x, y + 3 * s); g.bezierCurveTo(x - 6 * s, y - 1 * s, x - 3.5 * s, y - 6 * s, x, y - 2.6 * s); g.bezierCurveTo(x + 3.5 * s, y - 6 * s, x + 6 * s, y - 1 * s, x, y + 3 * s); g.closePath(); }

// ---------- Ton
let AC = null, master = null, musicOn = true, voiceOn = true;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .9; master.connect(AC.destination); } catch (e) { } } if (AC && AC.state === "suspended") AC.resume(); return AC; }
function tone(f0, f1, d, vol = .08, type = "square", when = 0) { const a = ac(); if (!a) return; const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
function noise(d, vol = .1, f = 1500, when = 0, q = 1) { const a = ac(); if (!a) return; const t = a.currentTime + when, n = a.createBufferSource(), bb = a.createBuffer(1, Math.max(1, a.sampleRate * d | 0), a.sampleRate), dd = bb.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1; n.buffer = bb; const fl = a.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = f; fl.Q.value = q; const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(fl); fl.connect(g); g.connect(master); n.start(t); }
const sJump = () => tone(300, 700, .15, .06), sStomp = () => { tone(500, 160, .14, .08); noise(.08, .08, 900); }, sCoin = () => { tone(988, 988, .05, .045); tone(1319, 1319, .14, .045, "square", .05); };
const sBump = () => { tone(180, 120, .1, .08, "triangle"); noise(.06, .06, 400); }, sBreak = () => { noise(.25, .14, 900, 0, .6); }, sPower = () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, .1, .05, "square", i * .055));
const sHurt = () => tone(400, 100, .35, .1, "sawtooth"), sThrow = () => { tone(700, 300, .1, .05); noise(.06, .04, 2000); }, sBoss = () => { tone(200, 60, .25, .14); noise(.2, .12, 400); }, sThud = () => { noise(.25, .18, 150, 0, .8); tone(90, 40, .25, .12, "triangle"); };
const sClear = () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, f, .16, .06, "square", i * .1));
// Polka!
const SONGS = {
  wiese: { bpm: 196, mel: [72, 74, 76, 0, 76, 0, 76, 77, 79, 0, 77, 76, 74, 0, 74, 0, 71, 72, 74, 0, 74, 0, 74, 76, 77, 0, 76, 74, 72, 0, 0, 0, 72, 74, 76, 0, 76, 0, 76, 77, 79, 0, 81, 79, 77, 0, 76, 0, 74, 77, 76, 74, 72, 0, 71, 0, 72, 0, 67, 0, 72, 0, 0, 0], bass: [48, 43, 48, 43, 43, 50, 43, 48] },
  kanal: { bpm: 180, mel: [76, 0, 79, 0, 84, 0, 83, 81, 79, 0, 76, 0, 77, 76, 74, 0, 74, 0, 77, 0, 81, 0, 79, 77, 76, 0, 72, 0, 74, 0, 0, 0], bass: [48, 43, 41, 43, 48, 41, 43, 48] },
  damm: { bpm: 200, mel: [69, 72, 76, 72, 69, 72, 76, 81, 79, 77, 76, 74, 76, 0, 76, 0, 74, 77, 81, 77, 74, 77, 81, 84, 83, 81, 80, 78, 80, 0, 76, 0], bass: [45, 40, 45, 40, 50, 45, 52, 40] },
  menu: { bpm: 170, mel: [67, 72, 76, 72, 79, 0, 76, 0, 77, 74, 71, 74, 76, 0, 72, 0], bass: [48, 43, 43, 48] },
};
let song = null, step = 0, nextT = 0;
function playSong(name) { song = SONGS[name] || null; step = 0; if (AC) nextT = AC.currentTime + .05; }
function musicTick() {
  if (!AC || !song || !musicOn) return; const sp = 60 / song.bpm / 2;
  if (nextT < AC.currentTime - .5) nextT = AC.currentTime + .05;
  while (nextT < AC.currentTime + .15) {
    const n = song.mel[step % song.mel.length], when = nextT - AC.currentTime, hz = m => 440 * 2 ** ((m - 69) / 12);
    if (n) tone(hz(n), hz(n), sp * 1.5, .026, "square", when);
    const bn = song.bass[(step / 8 | 0) % song.bass.length];
    if (step % 4 === 0) tone(hz(bn), hz(bn), sp * 1.6, .07, "triangle", when);                       // Umm
    if (step % 4 === 2) { for (const iv of [12, 16, 19]) tone(hz(bn + iv), hz(bn + iv), sp * .9, .012, "square", when); noise(.04, .03, 6000, when); } // Pa
    step++; nextT += sp;
  }
}
// Sprüche (Sprechblase + polnische Stimme, wenn das Handy eine hat)
let plVoice = null, deVoice = null, speechOk = false;
function findVoice() { try { const v = speechSynthesis.getVoices(); plVoice = v.find(x => /^pl/i.test(x.lang)) || null; deVoice = v.find(x => /^de/i.test(x.lang)) || null; } catch (e) { } }
try { findVoice(); speechSynthesis.onvoiceschanged = findVoice; } catch (e) { }
let speechUnlocked = false;
function unlockSpeech() { if (speechUnlocked) return; speechUnlocked = true; try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch (e) { } }
function babble(txt, who) { // Comic-Stimme aus Tönen, wenn das Handy nicht vorlesen kann
  const syl = Math.min(9, Math.max(2, (txt.match(/[aeiouyąęóAEIOUYĄĘÓäöü]+/g) || []).length)), base = who === "s" ? 330 : 140, ex = /!/.test(txt);
  for (let i = 0; i < syl; i++) { const f = base * (1 + hash(i, txt.length) * .35) * (ex && i === syl - 1 ? 1.25 : 1); tone(f, f * .85, .085, .09, "triangle", i * .09); tone(f * 2, f * 1.7, .07, .02, "square", i * .09); }
}
let curVox = null; const voxBuf = {};
function playClip(txt, who) { // fest eingebaute polnische Stimme (Hubert = Mann, Sandra = Frau)
  const a = ac(), b64 = VOX[who] && VOX[who][txt]; if (!a || !b64) return false; const key = who + txt;
  const go = buf => { try { if (curVox) curVox.stop(); } catch (e) { } const s = a.createBufferSource(); s.buffer = buf; const g = a.createGain(); g.gain.value = 1.5; s.connect(g); g.connect(master); s.start(); curVox = s; };
  if (voxBuf[key]) go(voxBuf[key]); else { const bin = Uint8Array.from(atob(b64), ch => ch.charCodeAt(0)); a.decodeAudioData(bin.buffer).then(buf => { voxBuf[key] = buf; go(buf); }).catch(() => babble(txt, who)); }
  return true; }
let bubble = null, lastSay = -999;
function say(txt, prio = 1, who = "h") {
  if (bubble && bubble.prio > prio && bubble.t > 30) return; if (prio < 2 && frame - lastSay < 90) return;
  bubble = { txt, t: 110, prio, who }; lastSay = frame;
  if (!voiceOn) return; let started = false;
  if (playClip(txt, who)) return;
  try { if (window.PJ && PJ.sprechen && PJ.sprechen(txt.replace(/!+/g, "!"), who === "s" ? 1.4 : .8)) { speechOk = true; return; } } catch (e) { }
  try { if ("speechSynthesis" in window) { const ss = speechSynthesis; if (ss.speaking || ss.pending) ss.cancel();
    const u = new SpeechSynthesisUtterance(txt.replace(/!+/g, "!")); u.lang = who === "d" ? "de-DE" : "pl-PL"; const v = who === "d" ? deVoice : plVoice; if (v) u.voice = v;
    u.rate = 1.05; u.pitch = who === "s" ? 1.35 : .8; u.onstart = () => { started = true; speechOk = true; }; setTimeout(() => ss.speak(u), 30); } } catch (e) { }
  setTimeout(() => { if (!started && !speechOk) babble(txt, who); }, 700);
}
const pick = a => a[Math.random() * a.length | 0];
const SAY = {
  hurt: ["Ja pierdolę!", "Kurwa!", "Kurwa mać!", "Ała, kurwa!", "O kurwa!"], stomp: ["Dawaj!", "Jest!", "Ha!", "Masz!", "Spadaj!"], coin: ["Pierogi!", "Mniam!", "Smacznego!", "Pyszne!"],
  bobr: ["BÓBR KURWA!", "Bóbr! Kurwa!", "Ja cię, bóbr!"], power: ["Kiełbasa! Mniam!", "Kiełbasa jest!"], heart: ["Pączek! Mniam!", "Pączuś!"],
  fall: ["Ja pierdolę!", "O matko!", "Jezus Maria!"], start: ["Dawaj, dawaj!", "No to jedziemy!", "Polska gurom!"], fart: ["Przepraszam!", "Ups!", "Pierogi power!", "O kurwa, smród!", "Sorry!"], full: ["Ale się najadłem!", "Brzuch pełny!"], idle: ["Ja pierdolę...", "Co jest?", "No dawaj...", "Gdzie piwo?"], win: ["Polska gurom!", "Jest! Jest!", "Ale jazda!"], throw: ["Masz kiełbasę!", "Łap!"],
};


function sFart() { // laut und flatterig, damit man es auch am Handy-Lautsprecher hört
  const a = ac(); if (!a) return; const t = a.currentTime, d = .75 + Math.random() * .3;
  const o = a.createOscillator(), o2 = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain(), am = a.createGain(), f = a.createBiquadFilter(), sh = a.createWaveShaper(), out = a.createGain();
  o.type = "sawtooth"; o2.type = "square"; o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(130, t + d); o2.frequency.setValueAtTime(122, t); o2.frequency.exponentialRampToValueAtTime(68, t + d);
  lfo.type = "square"; lfo.frequency.setValueAtTime(34, t); lfo.frequency.linearRampToValueAtTime(18, t + d); lg.gain.value = .5; lfo.connect(lg); lg.connect(am.gain); am.gain.value = .5;
  const cur = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cur[i] = Math.tanh(x * 4); } sh.curve = cur;
  f.type = "lowpass"; f.frequency.setValueAtTime(2200, t); f.frequency.exponentialRampToValueAtTime(700, t + d); f.Q.value = 4;
  out.gain.setValueAtTime(.001, t); out.gain.exponentialRampToValueAtTime(.95, t + .03); out.gain.setValueAtTime(.95, t + d * .7); out.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(am); o2.connect(am); am.connect(sh); sh.connect(f); f.connect(out); out.connect(a.destination);
  for (const x of [o, o2, lfo]) { x.start(t); x.stop(t + d + .05); }
  noise(d * .8, .35, 900, 0, .5);
}
