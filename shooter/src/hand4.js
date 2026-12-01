// Ego-Waffe schräg von hinten (wie Foto): Rückseite + linke Seite sichtbar, Hand umgreift den Griff
const OL = "#120c18";
function P(g, pts, fill, lw = 3) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = OL; g.lineWidth = lw; g.lineJoin = "round"; g.stroke(); } }
function lin(g, x0, y0, x1, y1, cols) { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function star(g, x, y, r, rot = 0) { g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .42 : r, a = rot - Math.PI / 2 + k * Math.PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
function cap(g, pts, w, nail) { g.lineCap = "round"; g.lineJoin = "round"; const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); if (pts.length === 2) g.lineTo(pts[1][0], pts[1][1]); else if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else g.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]); };
  path(); g.strokeStyle = OL; g.lineWidth = w + 6; g.stroke(); path(); g.strokeStyle = "#cf8c64"; g.lineWidth = w; g.stroke();
  g.save(); g.translate(-w * .12, -w * .2); path(); g.strokeStyle = "#eab890"; g.lineWidth = w * .5; g.stroke(); g.restore();
  if (nail) { const e = pts[pts.length - 1]; g.fillStyle = "#f5d6c2"; g.strokeStyle = "rgba(110,50,25,.7)"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(e[0] + nail[0], e[1] + nail[1], w * .28, w * .2, nail[2] || 0, 0, 7); g.fill(); g.stroke(); } }
// Lauf zielt fast aufs Fadenkreuz (400,185), leicht nach links oben wie im Foto
const VP = [380, 192]; const fw = (p, k) => [p[0] + (VP[0] - p[0]) * k, p[1] + (VP[1] - p[1]) * k];
export function drawHand(g, W, H, o = {}) { const s = H / 370; g.save(); g.translate(W / 2 - 400 * s + (o.ox || 0) * s, (o.oy || 0) * s); g.scale(s, s);
  g.translate(20, -12); g.translate(560, 300); g.scale(1.12, 1.12); g.translate(-560, -300);
  const kick = o.kick || 0, w = o.w || "p"; g.translate(0, kick * 12); g.translate(560, 330); g.rotate(kick * .06); g.translate(-560, -330);
  const L = w === "p" ? .62 : w === "s" ? .9 : .85;
  // ---------- Unterarm (von rechts unten)
  const arm = [[600, 300], [690, 296], [860, 380], [860, 420], [640, 420], [580, 380]];
  P(g, arm, lin(g, 600, 300, 800, 420, ["#eebf98", "#d4946c", "#b27048"]), 3.5);
  g.save(); g.beginPath(); arm.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
  g.strokeStyle = "#1e2a3a"; g.lineWidth = 5; g.lineCap = "round"; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(650 + i * 46, 300 + i * 18); g.bezierCurveTo(680 + i * 46, 330 + i * 18, 650 + i * 46, 360 + i * 18, 700 + i * 46, 400 + i * 18); g.stroke(); }
  g.fillStyle = "#c8202e"; g.beginPath(); g.arc(735, 368, 18, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); g.beginPath(); g.arc(735, 368, 8, .5, 5.6); g.stroke();
  g.fillStyle = "#1e2a3a"; star(g, 680, 340, 14, .3); g.fill(); g.restore();
  // ---------- Waffe
  const RL = [500, 222], RR = [584, 214], BR = [588, 258], BL = [504, 266]; // Rückseite Schlitten
  const FL = fw(RL, L), FR = fw(RR, L), FBL = fw(BL, L);
  // Rahmen unter dem Schlitten (linke Seite), vorne mit Schiene/Lampe
  const F0 = [508, 266], F1 = [510, 284], fk = L * .92;
  const FF0 = fw(F0, fk), FF1 = fw([F1[0], F1[1]], fk);
  if (w === "m") { const a = fw([510, 284], .6), b = fw([540, 282], .6); P(g, [a, b, [b[0] + 16, b[1] + 70], [a[0] + 6, a[1] + 74]], lin(g, a[0], 0, b[0] + 16, 0, ["#4a4c56", "#1a1b20"]), 3.5); g.strokeStyle = "#0e0f12"; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(a[0] + 2 + i * 2, a[1] + i * 17); g.lineTo(b[0] + 2 + i * 4, b[1] + i * 17); g.stroke(); } }
  P(g, [F0, FF0, FF1, F1], lin(g, F0[0], 0, FF0[0], 0, ["#2c2e36", "#1c1d23"]), 3);
  if (w === "p") { const a = fw([506, 284], .32), b = fw([506, 284], .46); P(g, [[a[0], a[1] - 2], [b[0], b[1] - 2], [b[0] - 1, b[1] + 14], [a[0], a[1] + 16]], "#24262e", 3); }
  if (w === "s") { const pm = (o.pump || 0) * .05, a = fw([506, 280], .55 - pm), b = fw([506, 280], .86 - pm); P(g, [[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + 18], [a[0], a[1] + 24]], lin(g, 0, a[1], 0, a[1] + 24, ["#c07a40", "#6a3a1a"]), 3); g.strokeStyle = "#4a2810"; g.lineWidth = 2; for (let i = 1; i < 5; i++) { const t = .55 - pm + i * .06, c = fw([506, 280], t); g.beginPath(); g.moveTo(c[0], c[1] + 2); g.lineTo(c[0], c[1] + 18); g.stroke(); } }
  // Abzugsbügel
  const tg0 = fw([506, 284], .12), tg1 = fw([506, 284], .36);
  g.lineWidth = 9; g.strokeStyle = OL; g.lineCap = "round"; g.beginPath(); g.moveTo(tg1[0], tg1[1]); g.quadraticCurveTo(tg1[0] - 4, tg1[1] + 30, (tg0[0] + tg1[0]) / 2, tg0[1] + 32); g.quadraticCurveTo(tg0[0] - 2, tg0[1] + 30, tg0[0], tg0[1] + 18); g.stroke();
  g.lineWidth = 4.5; g.strokeStyle = "#2a2c34"; g.stroke();
  // Schlitten linke Seite
  P(g, [RL, FL, FBL, BL], lin(g, RL[0], 0, FL[0], 0, ["#4a4e5a", "#2a2c34"]), 3.5);
  g.strokeStyle = "#15161b"; g.lineWidth = 2.5; for (let i = 1; i < 7; i++) { const a = fw(RL, i * .03), b = fw(BL, i * .03); g.beginPath(); g.moveTo(a[0], a[1] + 5); g.lineTo(b[0], b[1] - 5); g.stroke(); }
  g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2; g.beginPath(); const h0 = [RL[0] + 2, RL[1] + 3], h1 = fw(h0, L); g.moveTo(h0[0], h0[1]); g.lineTo(h1[0], h1[1]); g.stroke();
  // Auswurffenster / Lauf-Ende vorne
  const m0 = fw([520, 244], L); g.fillStyle = "#0a0a0d"; g.beginPath(); g.ellipse(m0[0] - 2, m0[1], 4, 5, 0, 0, 7); g.fill();
  if (w !== "p") { P(g, [fw([512, 232], L), fw([512, 232], L + .1), fw([512, 248], L + .1), fw([512, 248], L)], "#2a2c34", 2.5); }
  // Oberseite
  P(g, [RL, RR, FR, FL], lin(g, 0, RL[1], 0, FL[1], ["#7a7e8e", "#565a68"]), 3.5);
  // Korn vorne (gelb)
  const fc = fw([540, 218], L); P(g, [[fc[0] - 3, fc[1] + 1], [fc[0] + 3, fc[1] + 1], [fc[0] + 2, fc[1] - 5], [fc[0] - 2, fc[1] - 5]], "#ffe45a", 1.5);
  // Rückseite
  P(g, [RL, RR, BR, BL], lin(g, 0, RL[1], 0, BL[1], ["#34363f", "#17181d"]), 3.5);
  g.strokeStyle = "#0e0f12"; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(506, 230 + i * 9); g.lineTo(582, 222 + i * 9); g.stroke(); }
  // Kimme mit zwei weißen Punkten
  P(g, [[512, 221], [572, 215], [572, 204], [562, 205], [558, 212], [528, 215], [523, 209], [512, 210]], "#1a1b20", 2.5); g.fillStyle = "#fff"; g.beginPath(); g.arc(518, 214, 2.8, 0, 7); g.arc(566, 209, 2.8, 0, 7); g.fill();
  if (w === "m") { P(g, [[518, 210], [566, 205], fw([566, 205], .45), fw([518, 210], .45)], "#1a1b20", 2.5); }
  // Griff (geht nach unten leicht nach hinten)
  P(g, [[508, 266], [586, 258], [616, 380], [526, 392]], lin(g, 510, 0, 600, 0, ["#2e3038", "#1a1b20"]), 3.5);
  g.strokeStyle = "#0e0f12"; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(518 + i * 3, 290 + i * 16); g.lineTo(548 + i * 3, 287 + i * 16); g.stroke(); }
  // ---------- Hand (wie Foto: Handrücken hinten, Finger vorn um den Griff gekrümmt)
  const skin = (y0, y1) => lin(g, 0, y0, 0, y1, ["#f1c6a0", "#dba07a", "#c3825a"]);
  function fing(x0, y0, x1, y1, wd) { // kurzes gekrümmtes Fingerglied, Spitze verschwindet hinter dem Griff
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux, r = wd / 2;
    g.beginPath(); g.moveTo(x0 + nx * r, y0 + ny * r); g.lineTo(x1 + nx * r, y1 + ny * r); g.arc(x1, y1, r, Math.atan2(ny, nx), Math.atan2(-ny, -nx), dx < 0 ? false : true); g.lineTo(x0 - nx * r, y0 - ny * r); g.closePath();
    g.fillStyle = skin(Math.min(y0, y1) - r, Math.max(y0, y1) + r); g.fill(); g.strokeStyle = OL; g.lineWidth = 3; g.stroke();
    g.strokeStyle = "rgba(120,60,30,.5)"; g.lineWidth = 1.8; const cx = x0 + dx * .55, cy = y0 + dy * .55; g.beginPath(); g.moveTo(cx + nx * r * .7, cy + ny * r * .7); g.quadraticCurveTo(cx + ux * 3, cy + uy * 3, cx - nx * r * .7, cy - ny * r * .7); g.stroke();
    g.fillStyle = "rgba(255,235,215,.45)"; g.beginPath(); g.ellipse(x1 + nx * r * .35 + ux * 2, y1 + ny * r * .35, r * .35, r * .18, Math.atan2(dy, dx), 0, 7); g.fill(); }
  // Zeigefinger: dick, gebogen in den Abzugsbügel
  const tr = fw([506, 292], .2);
  g.lineCap = "round"; const ip = () => { g.beginPath(); g.moveTo(566, 298); g.bezierCurveTo(540, 290, tr[0] + 22, tr[1] - 2, tr[0] + 4, tr[1] + 10); };
  ip(); g.strokeStyle = OL; g.lineWidth = 26; g.stroke(); ip(); g.strokeStyle = "#d89c76"; g.lineWidth = 20; g.stroke();
  g.save(); g.translate(0, -4); ip(); g.strokeStyle = "#efc29c"; g.lineWidth = 9; g.stroke(); g.restore();
  g.strokeStyle = "rgba(120,60,30,.5)"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(534, 288); g.quadraticCurveTo(530, 297, 534, 306); g.stroke();
  // Faust: drei gekrümmte Finger als ein Block vorn am Griff
  const B = [[322, 498, 15], [349, 502, 14.5], [375, 509, 13.5]];
  g.beginPath(); g.moveTo(580, 308); g.lineTo(512, 308);
  B.forEach(([y, x, r]) => { g.bezierCurveTo(x - r * .4, y - r * 1.1, x - r * 1.1, y - r * .2, x - r * .6, y + r * .5); g.bezierCurveTo(x - r * .2, y + r * 1.1, x + r * .9, y + r * 1.0, x + r * 1.2, y + r * .95); });
  g.lineTo(520, 420); g.lineTo(580, 420); g.closePath();
  g.fillStyle = lin(g, 490, 0, 580, 0, ["#e0a67e", "#eebd96", "#d39870"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 3.5; g.stroke();
  B.forEach(([y, x, r]) => { g.fillStyle = "rgba(255,238,220,.5)"; g.beginPath(); g.ellipse(x + 4, y - r * .45, r * .7, r * .3, -.15, 0, 7); g.fill();
    g.strokeStyle = "rgba(120,60,30,.55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + r * 1.2, y + r * .95); g.quadraticCurveTo(x + r * 2.4, y + r * .7, x + r * 3.4, y + r * .9); g.stroke();
    g.beginPath(); g.moveTo(x + r * 1.5, y - r * .5); g.quadraticCurveTo(x + r * 1.2, y, x + r * 1.5, y + r * .5); g.stroke(); });
  // Handrücken + Handgelenk als ein Stück
  g.beginPath(); g.moveTo(552, 270); g.bezierCurveTo(574, 260, 604, 262, 626, 278); g.bezierCurveTo(650, 294, 676, 300, 704, 300);
  g.lineTo(720, 420); g.lineTo(574, 420); g.bezierCurveTo(566, 404, 560, 392, 562, 378);
  g.bezierCurveTo(552, 372, 552, 360, 560, 354); g.bezierCurveTo(550, 346, 550, 334, 558, 330); g.bezierCurveTo(548, 320, 548, 306, 556, 300); g.bezierCurveTo(544, 292, 544, 278, 552, 270); g.closePath();
  g.fillStyle = lin(g, 560, 262, 700, 410, ["#f3caa4", "#dda27c", "#c07e56"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 3.5; g.stroke();
  // Knöchel-Falten und Sehnen
  g.strokeStyle = "rgba(120,60,30,.45)"; g.lineWidth = 2; [[566, 304], [568, 333], [570, 358]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 7, 2.3, 4.0); g.stroke(); });
  g.strokeStyle = "rgba(120,60,30,.25)"; g.lineWidth = 2.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(584, 300 + i * 26); g.quadraticCurveTo(620, 310 + i * 22, 660, 318 + i * 18); g.stroke(); }
  g.fillStyle = "rgba(255,240,225,.35)"; g.beginPath(); g.ellipse(600, 286, 26, 9, .45, 0, 7); g.fill();
  g.fillStyle = "#1e2a3a"; star(g, 628, 340, 10, .2); g.fill();
  // ---------- Mündungsfeuer
  if (o.flash > 0) { const f = o.flash, m = fw([532, 240], L + (w === "p" ? 0 : .1)), cx = m[0], cy = m[1]; g.save(); g.globalCompositeOperation = "lighter"; const gr = g.createRadialGradient(cx, cy, 2, cx, cy, 70 * f); gr.addColorStop(0, "rgba(255,255,220,1)"); gr.addColorStop(.35, "rgba(255,190,60,.9)"); gr.addColorStop(1, "rgba(255,80,0,0)"); g.fillStyle = gr;
    g.beginPath(); for (let k = 0; k < 18; k++) { const r = (k % 2 ? 26 : 70) * f * (.8 + Math.random() * .4), a = k * Math.PI / 9 + Math.random() * .2; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); }
  g.restore(); }
