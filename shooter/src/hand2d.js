// Gezeichnete Ego-Waffe: Conrads tätowierter Arm mit Pistole (Comic-Stil wie die anderen Spiele)
const OL = "#120c18";
function P(g, pts, fill, lw = 3) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = OL; g.lineWidth = lw; g.lineJoin = "round"; g.stroke(); } }
function lin(g, x0, y0, x1, y1, cols) { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function star(g, x, y, r, rot = 0) { g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .42 : r, a = rot - Math.PI / 2 + k * Math.PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
// ox,oy = Rückstoß/Wackeln, flash = Mündungsfeuer 0..1
export function drawHand(g, W, H, o = {}) { const s = H / 370; g.save(); g.translate(W - 800 * s + (o.ox || 0) * s, (o.oy || 0) * s); g.scale(s, s);
  const kick = o.kick || 0; g.translate(560, 300); g.rotate(-kick * .12); g.translate(-560 + kick * 10, -300 + kick * 14);
  // ---------- Unterarm (von rechts unten)
  const arm = [[592, 292], [646, 316], [810, 372], [810, 420], [700, 420], [560, 330]];
  P(g, arm, lin(g, 560, 300, 760, 420, ["#f0c49e", "#d89a74", "#b8784e"]), 3.5);
  g.save(); g.beginPath(); arm.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
  // Tattoos: Tribal-Linien, Stern, Rose, Herz "MAMA"
  g.strokeStyle = "#1e2a3a"; g.lineWidth = 5; g.lineCap = "round";
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(600 + i * 40, 300 + i * 18); g.bezierCurveTo(640 + i * 40, 330 + i * 18, 600 + i * 40, 370 + i * 18, 650 + i * 40, 410 + i * 18); g.stroke(); }
  g.fillStyle = "#1e2a3a"; star(g, 650, 340, 16, .3); g.fill(); star(g, 742, 392, 11, -.2); g.fill();
  g.fillStyle = "#c8202e"; g.beginPath(); g.arc(700, 360, 19, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(700, 360, 9, .5, 5.6); g.stroke(); g.beginPath(); g.arc(703, 357, 4, 0, 5); g.stroke();
  g.fillStyle = "#2a7a3a"; g.beginPath(); g.ellipse(678, 378, 12, 5, .6, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "rgba(30,42,58,.16)"; g.fillRect(540, 280, 300, 160);
  g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.moveTo(596, 296); g.lineTo(650, 320); g.lineTo(800, 380); g.lineTo(800, 368); g.lineTo(640, 306); g.closePath(); g.fill();
  g.restore();
  // ---------- Pistole: Griff (lang, schräg nach hinten unten)
  P(g, [[526, 232], [580, 248], [606, 346], [552, 350]], lin(g, 526, 0, 606, 0, ["#3a2a20", "#24180f"]), 3.5);
  P(g, [[550, 346], [608, 342], [610, 356], [552, 360]], "#14151a", 3);
  // Rahmen unter dem Schlitten + Abzugsbügel
  P(g, [[452, 196], [560, 232], [552, 252], [470, 222]], "#1a1b22", 3);
  g.beginPath(); g.moveTo(492, 230); g.quadraticCurveTo(488, 262, 520, 262); g.quadraticCurveTo(540, 260, 540, 244); g.strokeStyle = OL; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#2a2b34"; g.lineWidth = 3.5; g.stroke();
  // Abzug
  g.beginPath(); g.moveTo(518, 236); g.quadraticCurveTo(512, 248, 518, 256); g.strokeStyle = OL; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#3a3b46"; g.lineWidth = 3.5; g.stroke();
  const w = o.w || "p", pm = (o.pump || 0) * 14;
  if (w === "s") { // Schrotflinte: langer Lauf, Röhrenmagazin, Holz-Pumpe
    P(g, [[236, 118], [440, 167], [440, 184], [236, 135]], lin(g, 0, 118, 0, 140, ["#5a5e6c", "#2a2c34"]), 3.5);
    P(g, [[276, 140], [440, 186], [440, 200], [276, 154]], "#22232a", 3);
    g.save(); g.translate(pm, pm * .24); P(g, [[306, 144], [414, 172], [412, 200], [304, 172]], lin(g, 0, 144, 0, 200, ["#a8683a", "#6a3a1a"]), 3.5);
    g.strokeStyle = "#4a2410"; g.lineWidth = 2.5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(320 + i * 15, 152 + i * 3.6); g.lineTo(318 + i * 15, 176 + i * 3.6); g.stroke(); } g.restore();
    g.fillStyle = "#ffe45a"; g.beginPath(); g.arc(244, 115, 4, 0, 7); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); }
  if (w === "m") { // MG: Lauf, Handschutz mit Löchern, gebogenes Magazin
    P(g, [[226, 114], [304, 132], [304, 142], [226, 124]], "#2a2c34", 3);
    P(g, [[296, 126], [440, 162], [440, 202], [296, 164]], lin(g, 0, 126, 0, 200, ["#4a4d58", "#1e1f26"]), 3.5);
    g.fillStyle = "#0e0e12"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(322 + i * 24, 150 + i * 6, 6, 3.5, .24, 0, 7); g.fill(); }
    P(g, [[444, 204], [480, 214], [486, 252], [470, 292], [436, 284], [448, 250]], lin(g, 440, 0, 490, 0, ["#3a3c46", "#16171c"]), 3.5);
    P(g, [[300, 128], [312, 131], [310, 112], [302, 110]], "#1a1b20", 2.5); g.fillStyle = "#ffe45a"; g.beginPath(); g.arc(306, 110, 3.2, 0, 7); g.fill(); }
  // Schlitten: Oberseite, rechte Seite, Rückseite (3/4-Ansicht von hinten rechts)
  const top = [[430, 168], [446, 160], [588, 206], [574, 216]];
  const side = [[430, 168], [574, 216], [566, 252], [438, 204]];
  const back = [[574, 216], [588, 206], [584, 242], [566, 252]];
  P(g, side, lin(g, 430, 170, 430, 250, ["#4a4d5a", "#2e3038", "#1c1d24"]), 3.5);
  P(g, top, lin(g, 440, 160, 590, 210, ["#6a6e7e", "#50535f"]), 3.5);
  P(g, back, "#1a1b20", 3.5);
  // Rillen hinten am Schlitten
  g.strokeStyle = "#14151a"; g.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const t = i / 6; g.beginPath(); g.moveTo(540 + t * 26, 205 + t * 9); g.lineTo(534 + t * 26, 238 + t * 9); g.stroke(); }
  // Auswurffenster + Glanzkante
  P(g, [[486, 196], [520, 207], [518, 216], [484, 205]], "#0e0e12", 2);
  g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 2; g.beginPath(); g.moveTo(446, 163); g.lineTo(586, 208); g.stroke();
  // Visier: Kimme hinten (weiße Punkte), Korn vorne (gelb)
  P(g, [[566, 200], [584, 206], [584, 198], [566, 192]], "#1a1b20", 2); g.fillStyle = "#fff"; g.beginPath(); g.arc(571, 197, 2.2, 0, 7); g.arc(580, 200, 2.2, 0, 7); g.fill();
  if (w === "p") P(g, [[446, 156], [454, 159], [454, 152], [447, 149]], "#ffe45a", 2);
  // Mündung
  if (w === "p") { g.fillStyle = "#050507"; g.beginPath(); g.ellipse(433, 186, 5, 9, .3, 0, 7); g.fill(); }
  if (w === "m") { P(g, [[470, 154], [570, 184], [570, 174], [474, 145]], "#1a1b20", 2.5); g.fillStyle = "#30323c"; for (let i = 0; i < 7; i++) g.fillRect(478 + i * 13, 146 + i * 3.1, 5, 4); }
  // ---------- Hand: umschließt den Griff, Zeigefinger am Abzug
  const fing = (pts, w, nail) => { g.lineCap = "round"; g.lineJoin = "round";
    const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else g.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]); };
    path(); g.strokeStyle = OL; g.lineWidth = w + 6; g.stroke();
    path(); g.strokeStyle = "#c98660"; g.lineWidth = w; g.stroke();
    g.save(); g.translate(0, -w * .18); path(); g.strokeStyle = "#e9b48c"; g.lineWidth = w * .62; g.stroke(); g.restore();
    g.save(); g.translate(-1, -w * .3); path(); g.strokeStyle = "rgba(255,235,215,.55)"; g.lineWidth = w * .2; g.stroke(); g.restore();
    if (nail) { const e = pts[pts.length - 1]; g.fillStyle = "#f7dccb"; g.strokeStyle = "rgba(110,50,25,.7)"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(e[0] + nail[0], e[1] + nail[1], w * .26, w * .2, nail[2] || 0, 0, 7); g.fill(); g.stroke(); } };
  // Handrücken hinten am Griff (Daumenballen oben in der Griffmulde)
  g.beginPath(); g.moveTo(566, 250); g.bezierCurveTo(584, 238, 606, 246, 614, 268); g.bezierCurveTo(624, 296, 628, 326, 618, 342); g.bezierCurveTo(604, 356, 584, 352, 578, 336); g.bezierCurveTo(572, 310, 566, 280, 566, 250); g.closePath();
  g.fillStyle = lin(g, 566, 250, 626, 340, ["#f2c8a2", "#dca07a", "#c08058"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 3.5; g.stroke();
  g.fillStyle = "#1e2a3a"; star(g, 612, 334, 8, .2); g.fill();
  // Mittel-, Ring-, kleiner Finger quer um den Griff; vorne gekrümmt (Fingerkuppen verschwinden auf der anderen Seite)
  const F = [[276, 20], [298, 19], [320, 17]];
  F.forEach(([y, w], i) => { const x0 = 588 + i * 4, xf = 540 + i * 6 + (y - 276) * .18;
    fing([[x0, y], [xf + 14, y - 4], [xf - 2, y + 2], [xf + 2, y + w * .55]], w);
    g.strokeStyle = "rgba(110,50,25,.55)"; g.lineWidth = 1.8; g.beginPath(); g.arc(xf + 22, y - 2, w * .3, 1.9, 4.2); g.stroke();
    g.beginPath(); g.arc(x0 - 6, y, w * .32, -1.2, 1.2); g.stroke(); });
  // Zeigefinger: am Rahmen entlang nach vorn, Kuppe im Abzugsbügel auf dem Abzug
  fing([[586, 258], [560, 258], [532, 252], [514, 260]], 17, [-1, 2, 1.8]);
  g.strokeStyle = "rgba(110,50,25,.55)"; g.lineWidth = 1.8; g.beginPath(); g.arc(552, 256, 6, 1.9, 4.2); g.stroke();
  // Daumenspitze guckt oben über den Rahmen (andere Seite)
  fing([[556, 236], [546, 230], [536, 228]], 14, [-2, -1, .3]);
  // Glanz auf dem Handrücken
  g.fillStyle = "rgba(255,235,215,.35)"; g.beginPath(); g.ellipse(598, 268, 12, 6, 1.1, 0, 7); g.fill();
  // ---------- Mündungsfeuer
  if (o.flash > 0) { const f = o.flash, cx = w === "s" ? 228 : w === "m" ? 218 : 424, cy = w === "s" ? 126 : w === "m" ? 118 : 180; g.save(); g.globalCompositeOperation = "lighter"; const gr = g.createRadialGradient(cx, cy, 2, cx, cy, 90 * f); gr.addColorStop(0, "rgba(255,255,220,1)"); gr.addColorStop(.35, "rgba(255,190,60,.9)"); gr.addColorStop(1, "rgba(255,80,0,0)"); g.fillStyle = gr;
    g.beginPath(); for (let k = 0; k < 18; k++) { const r = (k % 2 ? 34 : 90) * f * (.8 + Math.random() * .4), a = k * Math.PI / 9 + Math.random() * .2; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); }
  g.restore(); }
