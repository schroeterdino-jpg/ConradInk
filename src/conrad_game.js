// ================= Konrad Ink (Jump & Run) =================
const PI = Math.PI, TAU = PI * 2;
let frame = 0;
const KSKIN = "#e8b896", KSKIN2 = "#c8906a", INK = "#1e2a3a";
function limbK(g, x0, y0, x1, y1, w, col) { g.lineCap = "round"; g.strokeStyle = OL; g.lineWidth = w + 1.8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
// tätowierter Arm: Segment mit Tattoo-Muster
function tatArm(g, x0, y0, x1, y1, w, seed) { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  g.save(); g.translate(x0, y0); g.rotate(a);
  rr(g, -w / 2, -w / 2, L + w, w, w / 2); g.fillStyle = KSKIN; g.fill();
  g.save(); rr(g, -w / 2, -w / 2, L + w, w, w / 2); g.clip();
  // Tattoo-Muster: Linien, Sterne, Rose
  g.strokeStyle = INK; g.lineWidth = .9; g.fillStyle = INK;
  for (let i = 0; i < L + w; i += 5) { const h = (seed * 7 + i) % 3; if (h === 0) { g.beginPath(); g.moveTo(i - 2, -w / 2); g.quadraticCurveTo(i + 2, 0, i - 2, w / 2); g.stroke(); } else if (h === 1) { star5(g, i, (seed % 2 ? -1 : 1) * w * .18, 1.6, .7, i); g.fill(); } else { g.beginPath(); g.arc(i, 0, 1.6, 0, TAU); g.stroke(); } }
  if (seed % 2) { ell(g, L * .55, 0, 2.6, 2.4); g.fillStyle = "#c8202e"; g.fill(); g.strokeStyle = INK; g.lineWidth = .6; g.stroke(); g.fillStyle = "#2a7a3a"; ell(g, L * .55 - 3, 1.4, 1.6, .8, .4); g.fill(); }
  g.fillStyle = "rgba(30,42,58,.18)"; g.fillRect(-w, -w / 2, L + 2 * w, w);
  g.restore();
  rr(g, -w / 2, -w / 2, L + w, w, w / 2); g.strokeStyle = OL; g.lineWidth = 1.1; g.stroke();
  g.restore(); }
// Tattoo-Maschine (Spulenmaschine) in der Hand, zeigt nach vorne (+x)
function drawMachine(g, x, y, s, rot, buzz) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const j = buzz ? (Math.random() - .5) * .5 : 0; g.translate(j, j);
  // Griff
  rr(g, -2, -1.6, 9, 3.2, 1.4); g.fillStyle = "#2a2a30"; g.fill(); g.strokeStyle = OL; g.lineWidth = .6; g.stroke(); g.strokeStyle = "#555"; g.lineWidth = .4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 2, -1.6); g.lineTo(i * 2 + 1, 1.6); g.stroke(); }
  // Spitze + Nadel
  g.fillStyle = "#c8ccd4"; g.beginPath(); g.moveTo(7, -1.2); g.lineTo(11, -.4); g.lineTo(11, .4); g.lineTo(7, 1.2); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = .5; g.stroke();
  g.strokeStyle = "#e8e8f0"; g.lineWidth = .4; g.beginPath(); g.moveTo(11, 0); g.lineTo(12.6 + (buzz ? Math.sin(frame * 2) * .4 : 0), 0); g.stroke();
  // Rahmen + Spulen oben
  g.fillStyle = "#8a909c"; rr(g, -1, -7.5, 8, 2, .6); g.fill(); g.strokeStyle = OL; g.lineWidth = .5; g.stroke();
  for (const cx of [0.6, 4.2]) { rr(g, cx, -6, 2.6, 4.6, .8); g.fillStyle = "#b8501e"; g.fill(); g.stroke(); g.strokeStyle = "rgba(255,200,140,.5)"; g.lineWidth = .3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cx, -5.4 + i); g.lineTo(cx + 2.6, -5.4 + i); g.stroke(); } g.strokeStyle = OL; g.lineWidth = .5; }
  g.fillStyle = "#c8ccd4"; g.fillRect(-1.6, -7, 1.2, 6);
  // Kabel
  g.strokeStyle = "#e0202e"; g.lineWidth = .7; g.beginPath(); g.moveTo(-2, 0); g.quadraticCurveTo(-6, 3, -7, 8); g.stroke();
  g.restore(); }
// Bein mit Knie: Oberschenkel + Unterschenkel als weiche Form (Jogginghose), Schuh
function legK(g, hx, hy, kx, ky, fx, fy, near) { const c1 = near ? "#6a6e7a" : "#4e525e", c2 = near ? "#50545f" : "#3a3e48";
  limbK(g, hx, hy, kx, ky, 9.2, c1); limbK(g, kx, ky, fx, fy - 2.6, 7.6, c2);
  // Knie-Falten
  g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = .6; g.beginPath(); g.moveTo(kx - 2, ky - 1); g.quadraticCurveTo(kx, ky + 1, kx + 2.2, ky - .6); g.stroke();
  // Streifen (seitlich, weiß)
  g.strokeStyle = near ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.25)"; g.lineWidth = .9; g.beginPath(); g.moveTo(hx + .8, hy + 1); g.lineTo(kx + .6, ky); g.lineTo(fx + .4, fy - 4); g.stroke();
  // Bündchen
  const sa = Math.atan2(fy - ky, fx - kx) - PI / 2; g.save(); g.translate(fx, fy - 3); g.rotate(sa * .5); rr(g, -3.6, -1.5, 7.2, 2.8, 1.2); g.fillStyle = "#2e323c"; g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); g.restore();
  // Sneaker
  g.save(); g.translate(fx + 1.4, fy - .4); g.rotate(sa * .35);
  g.beginPath(); g.moveTo(-4, .9); g.lineTo(-4, -1.8); g.quadraticCurveTo(-3.6, -3.2, -1.4, -3); g.lineTo(2, -2.2); g.quadraticCurveTo(6, -1.4, 6.2, .9); g.closePath();
  g.fillStyle = near ? "#26262c" : "#18181c"; g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke();
  g.fillStyle = "#f2f2f2"; rr(g, -4.2, .2, 10.6, 1.6, .8); g.fill(); g.stroke(); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = .5; g.beginPath(); g.moveTo(-1, -2.6); g.lineTo(.4, -1.2); g.moveTo(.6, -2.4); g.lineTo(2, -1.1); g.stroke();
  g.restore(); }
// Faust (Hand mit Fingern)
function fistK(g, x, y, r) { ell(g, x, y, r * 1.1, r); g.fillStyle = KSKIN; g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); g.strokeStyle = "rgba(120,70,40,.6)"; g.lineWidth = .4; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x + r * .3, y + i * r * .55); g.lineTo(x + r * 1, y + i * r * .55); g.stroke(); } }
// Konrad: Glatze mit Stoppeln, Piercing rechte Augenbraue, schwarzes Shirt mit weißem Tribal, graue Jogginghose, tätowierte Arme
function drawKonrad(g, x, y, s, o = {}) {
  const dir = o.dir || 1, t = o.t || 0, pose = o.pose || "stand";
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round";
  if (!o.noShadow) { ell(g, 0, 0, 14, 3.4); g.fillStyle = "rgba(0,0,0,.3)"; g.fill(); }
  g.save(); g.scale(dir, 1);
  const run = pose === "run", air = pose === "jump", bob = run ? Math.abs(Math.sin(t)) * 1.6 : 0;
  g.translate(0, -bob);
  const HY = -25.5, TH = 12.8, SH = 13;
  // Beine: Seitenlauf-Zyklus – beide Hüften am selben Punkt, nichts kreuzt
  const legPose = ph => { // ph: Phase dieses Beins
    if (air) return ph ? { a: .95, b: 1.6 } : { a: -.3, b: .2 }; // vorne Knie hoch, hinten gestreckt
    if (!run) return { a: ph ? .1 : -.08, b: .05 };
    const p = t + (ph ? PI : 0), a = Math.sin(p) * .75, bend = .12 + Math.max(0, Math.cos(p)) * 1.5; return { a, b: bend }; };
  const legPts = (L, hx) => { const kx = hx + Math.sin(L.a) * TH, ky = HY + Math.cos(L.a) * TH, sa = L.a - L.b, fx = kx + Math.sin(sa) * SH, fy = ky + Math.cos(sa) * SH; return [hx, HY, kx, ky, fx, Math.min(fy, 0)]; };
  const Lf = legPose(0), Ln = legPose(1);
  const off = run || air ? 0 : 2.6;
  let pf = legPts(Lf, -off), pn = legPts(Ln, off);
  // Bodenkontakt im Lauf: ganze Figur so verschieben, dass der tiefste Fuß auf dem Boden steht
  if (run) { const low = Math.max(pf[5], pn[5], HY + Math.cos(Lf.a) * TH + Math.cos(Lf.a - Lf.b) * SH, HY + Math.cos(Ln.a) * TH + Math.cos(Ln.a - Ln.b) * SH);
    const raw = q => HY + Math.cos(q.a) * TH + Math.cos(q.a - q.b) * SH; const lo = Math.max(raw(Lf), raw(Ln)); g.translate(0, -lo + bob);
    const fix = (q, L, hx) => { const kx = hx + Math.sin(L.a) * TH, ky = HY + Math.cos(L.a) * TH, sa = L.a - L.b; return [hx, HY, kx, ky, kx + Math.sin(sa) * SH, ky + Math.cos(sa) * SH]; };
    pf = fix(pf, Lf, -off); pn = fix(pn, Ln, off); }
  // hinterer Arm (schwingt gegen das vordere Bein)
  g.save(); g.translate(0, -3.5);
  const armSw = run ? -Math.sin(t + PI) * .9 : air ? -1.4 : .15;
  { const sx = -1.5, sy = -39, ua = armSw, ex = sx + Math.sin(ua) * 9, ey = sy + Math.cos(ua) * 9, la = ua + (run ? -1.1 : -.35), hx = ex + Math.sin(la) * 8.4, hy = ey + Math.cos(la) * 8.4;
    tatArm(g, sx, sy, ex, ey, 5.4, 2); tatArm(g, ex, ey, hx, hy, 4.8, 3); fistK(g, hx, hy, 2.5); ell(g, sx, sy + .6, 4, 4); g.fillStyle = "#141418"; g.fill(); g.strokeStyle = OL; g.lineWidth = .9; g.stroke(); }
  g.restore();
  legK(g, ...pf, false);
  legK(g, ...pn, true);
  g.save(); g.translate(0, -3.5);
  // Hosenbund + Becken
  rr(g, -9.4, -25, 18.8, 6, 2.4); g.fillStyle = "#5c606c"; g.fill(); g.strokeStyle = OL; g.lineWidth = .9; g.stroke();
  g.strokeStyle = "#f2f2f2"; g.lineWidth = .5; g.beginPath(); g.moveTo(3.4, -24); g.quadraticCurveTo(4, -21, 3, -19.4); g.moveTo(4.6, -24); g.quadraticCurveTo(5.6, -21.4, 5.4, -19.6); g.stroke();
  // Oberkörper (leicht nach vorn geneigt beim Rennen)
  g.save(); g.translate(0, -22); g.rotate(run ? .14 : air ? .05 : 0); g.translate(0, 22);
  const body = () => { g.beginPath(); g.moveTo(-8, -43); g.quadraticCurveTo(-11, -42, -10.6, -37); g.quadraticCurveTo(-10.4, -28, -9.6, -21.5); g.quadraticCurveTo(0, -19.2, 9.8, -21.5); g.quadraticCurveTo(10.6, -30, 10.8, -37); g.quadraticCurveTo(11, -42, 8, -43); g.quadraticCurveTo(0, -45, -8, -43); g.closePath(); };
  body(); g.fillStyle = lgr(g, -10, 0, 10, 0, ["#34343c", "#1c1c22", "#0e0e12"]); g.fill();
  g.save(); body(); g.clip(); drawTribal(g, 1.2, -32.5, 1.08);
  // Falten + Schatten
  g.strokeStyle = "rgba(255,255,255,.07)"; g.lineWidth = .8; g.beginPath(); g.moveTo(-8, -26); g.quadraticCurveTo(-3, -24, 2, -25.5); g.moveTo(-9, -36); g.quadraticCurveTo(-7, -31, -8.4, -27); g.stroke();
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(-12, -24.5, 24, 4); g.restore();
  body(); g.strokeStyle = OL; g.lineWidth = 1.1; g.stroke();
  // Kragen
  g.beginPath(); g.moveTo(-3.6, -44); g.quadraticCurveTo(.6, -40.6, 4.8, -44); g.strokeStyle = "#2c2c34"; g.lineWidth = 1.4; g.stroke();
  // Hals
  g.fillStyle = KSKIN2; g.beginPath(); g.moveTo(-3, -48); g.lineTo(3.4, -48); g.lineTo(4.2, -43.6); g.quadraticCurveTo(.6, -41.6, -3.4, -43.8); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = .7; g.stroke();
  // Kopf
  drawKonradHead(g, .9, -56, o);
  // vorderer Arm mit Maschine
  const shoot = o.shoot || 0;
  { const sx = 7.4, sy = -39.4; let ua, la;
    if (shoot) { ua = 1.5; la = 1.57; } else if (air) { ua = 2.4; la = 2.9; } else if (run) { ua = Math.sin(t + PI) * .9 + .1; la = ua + 1.2; } else { ua = .15; la = .9; }
    const ex = sx + Math.sin(ua) * 9, ey = sy + Math.cos(ua) * 9 * (shoot ? 1 : 1), hx = ex + Math.sin(la) * 8.4, hy = ey + Math.cos(la) * 8.4;
    tatArm(g, sx, sy, ex, ey, 5.8, 1); tatArm(g, ex, ey, hx, hy, 5.2, 5);
    const mr = shoot ? 0 : PI / 2 - la; drawMachine(g, hx + Math.sin(la) * 1.2, hy + Math.cos(la) * 1.2 - .2, 1.05, mr, o.buzz || shoot);
    fistK(g, hx, hy, 2.7);
    // Ärmel über der Schulter
    g.save(); g.translate(sx, sy); g.rotate(-ua + PI / 2 - PI / 2); g.restore();
    g.beginPath(); g.ellipse(sx, sy + .4, 4.4, 4.2, 0, 0, TAU); g.fillStyle = "#1e1e24"; g.fill(); g.strokeStyle = OL; g.lineWidth = .9; g.stroke();
    g.beginPath(); g.moveTo(sx + Math.sin(ua) * 4.6 - Math.cos(ua) * 3, sy + Math.cos(ua) * 4.6 + Math.sin(ua) * 3); g.lineTo(sx + Math.sin(ua) * 4.6 + Math.cos(ua) * 3, sy + Math.cos(ua) * 4.6 - Math.sin(ua) * 3); g.strokeStyle = "#3a3a44"; g.lineWidth = 1.2; g.stroke(); }
  g.restore();
  g.restore(); g.restore(); g.restore(); }
// weißes Tribal-Muster (spitze geschwungene Formen)
function drawTribal(g, cx, cy, s) { g.save(); g.translate(cx, cy); g.scale(s, s); g.fillStyle = "#f4f4f4";
  const spike = (sx, sy, ex, ey, cx2, cy2, w) => { g.beginPath(); g.moveTo(sx - w, sy); g.quadraticCurveTo(cx2 - w, cy2, ex, ey); g.quadraticCurveTo(cx2 + w, cy2 + w, sx + w, sy + w * .5); g.closePath(); g.fill(); };
  // Mitte: Flamme nach oben
  g.beginPath(); g.moveTo(0, 7); g.quadraticCurveTo(-5, 1, -1, -7.5); g.quadraticCurveTo(-.8, -2, 1.6, -1); g.quadraticCurveTo(4, 2, 0, 7); g.fill();
  for (const sd of [-1, 1]) { spike(sd * 1.5, 3, sd * 8.5, -5.5, sd * 6, 2, 1.2); spike(sd * 2, 5, sd * 9, 6.5, sd * 6, 2.5, 1); spike(sd * 1, 0, sd * 5, -9, sd * 4.5, -3, .8); }
  g.fillStyle = "#1a1a1e"; ell(g, 0, 1.5, 1.1, 1.6); g.fill();
  g.restore(); }
function drawKonradHead(g, x, y, o = {}) { g.save(); g.translate(x, y); const R = 9.2;
  // Ohr (hinten links sichtbar)
  ell(g, -7.6, 1, 2.2, 3); g.fillStyle = KSKIN; g.fill(); g.strokeStyle = OL; g.lineWidth = .9; g.stroke();
  // Schädel: Glatze
  g.beginPath(); g.moveTo(-8.6, 3); g.quadraticCurveTo(-9.6, -9.6, 0, -10); g.quadraticCurveTo(9.6, -9.8, 9.8, 0); g.quadraticCurveTo(10.2, 4, 9, 6); g.quadraticCurveTo(7, 10.6, 1.5, 10.4); g.quadraticCurveTo(-4.6, 10.2, -7.6, 6.6); g.closePath();
  g.fillStyle = rgr(g, 2, -5, 1, 0, -1, 13, ["#f4ccaa", KSKIN, "#c8906a"]); g.fill();
  // Stoppeln
  g.save(); g.clip(); g.fillStyle = "rgba(70,64,72,.10)"; g.beginPath(); g.arc(0, -.5, 9.8, PI, TAU); g.lineTo(-9.8, -.5); g.fill();
  g.fillStyle = "rgba(60,54,62,.32)"; for (let gx = -9.5; gx < 10; gx += 1.15) for (let gy = -10; gy < 1; gy += 1.15) { const jx = gx + (hash(gx * 3 | 0, gy * 3 | 0) - .5) * .8, jy = gy + (hash(gy * 5 | 0, gx * 2 | 0) - .5) * .8; if (jx * jx + (jy + .5) * (jy + .5) > 95) continue; if (jx > -1.6 && jy > -4.8) continue; g.fillRect(jx, jy, .35, .35); }
  // Bartschatten (Stoppeln am Kinn)
  g.fillStyle = "rgba(70,60,60,.16)"; ell(g, 3.6, 8, 6.4, 3.4); g.fill();
  g.restore();
  g.beginPath(); g.moveTo(-8.6, 3); g.quadraticCurveTo(-9.6, -9.6, 0, -10); g.quadraticCurveTo(9.6, -9.8, 9.8, 0); g.quadraticCurveTo(10.2, 4, 9, 6); g.quadraticCurveTo(7, 10.6, 1.5, 10.4); g.quadraticCurveTo(-4.6, 10.2, -7.6, 6.6); g.closePath(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  ell(g, -1, -6.4, 3.4, 1.4, -.25); g.fillStyle = "rgba(255,255,255,.35)"; g.fill();
  // Gesicht (3/4 nach rechts): hinteres Auge links = seine rechte Seite
  const mad = o.mad, ang = mad ? 1 : 0;
  // Augenbrauen
  g.strokeStyle = "#3a2a22"; g.lineWidth = 1.7; g.lineCap = "round";
  g.beginPath(); g.moveTo(-.6, -3.6 + ang * .4); g.lineTo(2.6, -3.2 - ang * .6 + (mad ? 1 : 0)); g.stroke(); // rechte Braue (seine rechte, hinten)
  g.beginPath(); g.moveTo(5, -3.4 - (mad ? -1 : 0)); g.lineTo(8.6, -3.8 + ang * .4); g.stroke();
  // Piercing in der rechten Augenbraue (Barbell)
  { const pxo = (o.dir || 1) < 0 ? 6 : 0; // gespiegelt: seine rechte Braue ist dann die hintere
  g.strokeStyle = "#c8ccd4"; g.lineWidth = .5; g.beginPath(); g.moveTo(.6 + pxo, -5.2); g.lineTo(1 + pxo, -2.1); g.stroke();
  for (const [px, py] of [[.6 + pxo, -5.2], [1 + pxo, -2]]) { ell(g, px, py, .55, .55); g.fillStyle = "#e8ecf4"; g.fill(); g.strokeStyle = OL; g.lineWidth = .3; g.stroke(); } }
  // Augen
  for (const [ex, w] of [[1.2, .8], [6.6, 1]]) { ell(g, ex, -.6, 1.4 * w, 1.1); g.fillStyle = "#fff"; g.fill(); ell(g, ex + .4, -.5, .8, .9); g.fillStyle = "#2a3a4a"; g.fill(); ell(g, ex + .2, -.8, .25, .25); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = OL; g.lineWidth = .5; g.beginPath(); g.moveTo(ex - 1.4 * w, -1.1); g.quadraticCurveTo(ex, -2, ex + 1.4 * w, -1.1); g.stroke(); }
  // Nase
  g.strokeStyle = KSKIN2; g.lineWidth = 1; g.beginPath(); g.moveTo(4.2, -.2); g.lineTo(5.6, 3.4); g.lineTo(4, 3.8); g.stroke();
  // Mund: freches Grinsen oder Lachen
  if (o.laugh) { g.beginPath(); g.moveTo(1.4, 5.6); g.quadraticCurveTo(5, 10.4, 8.4, 5.4); g.closePath(); g.fillStyle = "#5a1a14"; g.fill(); g.save(); g.clip(); g.fillStyle = "#fff"; g.fillRect(1, 5.2, 8, 1.4); g.restore(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); }
  else { g.strokeStyle = OL; g.lineWidth = .9; g.beginPath(); g.moveTo(2.4, 6.4); g.quadraticCurveTo(5.6, 7.6, 8.2, 5.2); g.stroke(); }
  g.restore(); }
// ---------- Welt: Kiez bei Nacht
let cityC = null;
function makeCity() { const Wc = 1600, cv2 = document.createElement("canvas"); cv2.width = Wc * 2; cv2.height = 370 * 2; const g = cv2.getContext("2d"); g.scale(2, 2);
  g.fillStyle = lgr(g, 0, 0, 0, 370, ["#0e0a24", "#2a1a4a", "#5a2a5a"]); g.fillRect(0, 0, Wc, 370);
  g.fillStyle = "#fff"; for (let i = 0; i < 90; i++) { const x = hash(i, 1) * Wc, y = hash(i, 2) * 150; g.globalAlpha = .3 + hash(i, 3) * .6; g.fillRect(x, y, 1.4, 1.4); } g.globalAlpha = 1;
  ell(g, 1240, 70, 30, 30); g.fillStyle = "#fff4d0"; g.fill(); ell(g, 1252, 62, 30, 30); g.fillStyle = "#1a1236"; g.fill();
  // ferne Häuser
  for (let x = 0, i = 0; x < Wc; i++) { const w = 50 + hash(i, 9) * 70, h = 90 + hash(i, 4) * 130; g.fillStyle = "#1e1638"; g.fillRect(x, 330 - h, w, h);
    g.fillStyle = "rgba(255,210,120,.55)"; for (let wy = 330 - h + 10; wy < 320; wy += 14) for (let wx = x + 6; wx < x + w - 8; wx += 12) if (hash(wx | 0, wy | 0) < .3) g.fillRect(wx, wy, 6, 7); x += w + 4; }
  // nahe Häuser
  for (let x = -20, i = 0; x < Wc; i++) { const w = 110 + hash(i, 19) * 90, h = 160 + hash(i, 14) * 90, col = ["#3a2440", "#2e2a48", "#42283a", "#283a48"][i % 4]; g.fillStyle = col; g.fillRect(x, 340 - h, w, h);
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x + w - 8, 340 - h, 8, h);
    for (let wy = 340 - h + 16; wy < 300; wy += 26) for (let wx = x + 12; wx < x + w - 22; wx += 26) { const lit = hash(wx | 0, wy | 0) < .45; g.fillStyle = lit ? "#ffcf7a" : "#141024"; g.fillRect(wx, wy, 14, 16); if (lit) { g.fillStyle = "rgba(255,200,120,.25)"; g.fillRect(wx - 3, wy - 3, 20, 22); } }
    if (i % 3 === 1) { const nx = x + w / 2, ny = 340 - h + 40, txtN = ["TATTOO", "BAR", "KIOSK", "INK"][i % 4], col2 = ["#ff3aa8", "#3ae0ff", "#ffe45a", "#7aff6a"][i % 4];
      g.font = "900 20px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = col2; g.shadowBlur = 14; g.fillStyle = col2; g.fillText(txtN, nx, ny); g.shadowBlur = 0; }
    x += w + 10; }
  return cv2; }
function drawCity(g, camX) { if (!cityC) cityC = makeCity(); const off = ((camX * .35) % 1600 + 1600) % 1600; g.drawImage(cityC, 0, 0, cityC.width, cityC.height, -off, 0, 1600, 370); g.drawImage(cityC, 0, 0, cityC.width, cityC.height, 1600 - off, 0, 1600, 370); }
const TS = 32;
function drawGround(g, x, y, w) { // Gehweg
  g.fillStyle = "#6a6a78"; g.fillRect(x, y, w, 370 - y); g.fillStyle = "#8a8a98"; g.fillRect(x, y, w, 8); g.fillStyle = "#4a4a58"; g.fillRect(x, y + 8, w, 3);
  g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 1.5; for (let xx = Math.ceil(x / 48) * 48; xx < x + w; xx += 48) { g.beginPath(); g.moveTo(xx, y + 11); g.lineTo(xx, 370); g.stroke(); } }
function drawBrick(g, x, y, w, h) { g.fillStyle = "#8a3a2a"; g.fillRect(x, y, w, h); g.strokeStyle = "#5a2418"; g.lineWidth = 1.2; for (let yy = 0; yy < h; yy += 8) { g.beginPath(); g.moveTo(x, y + yy); g.lineTo(x + w, y + yy); g.stroke(); for (let xx = (yy / 8 % 2) * 8; xx < w; xx += 16) { g.beginPath(); g.moveTo(x + xx, y + yy); g.lineTo(x + xx, y + yy + 8); g.stroke(); } }
  g.fillStyle = "#b8b0a8"; g.fillRect(x - 2, y - 4, w + 4, 6); g.strokeStyle = OL; g.lineWidth = 2; g.strokeRect(x - 2, y - 4, w + 4, h + 4); }
function drawStudio(g, x, y) { // Konrads Laden
  g.fillStyle = "#1a1a22"; g.fillRect(x, y - 150, 220, 150); g.strokeStyle = OL; g.lineWidth = 3; g.strokeRect(x, y - 150, 220, 150);
  g.fillStyle = "#2a3a5a"; g.fillRect(x + 14, y - 100, 120, 80); g.fillStyle = "rgba(255,240,200,.18)"; g.fillRect(x + 14, y - 100, 120, 80); g.strokeStyle = "#c8a040"; g.strokeRect(x + 14, y - 100, 120, 80);
  g.fillStyle = "#c8a040"; g.font = "900 10px Arial"; g.textAlign = "center"; g.fillText("WALK-INS", x + 74, y - 60); g.fillText("WELCOME", x + 74, y - 46);
  g.fillStyle = "#3a2418"; g.fillRect(x + 150, y - 90, 50, 90); g.strokeRect(x + 150, y - 90, 50, 90); ell(g, x + 192, y - 45, 2.4, 2.4); g.fillStyle = "#c8a040"; g.fill();
  g.font = "900 26px Arial Black, Arial"; g.textBaseline = "middle"; g.shadowColor = "#ff3a5a"; g.shadowBlur = 16; g.fillStyle = "#ff5a7a"; g.fillText("CONRAD INK", x + 110, y - 126); g.shadowBlur = 0;
  // Schädel-Schild
  ell(g, x + 110, y - 126 + 0, 0, 0); }
// ---------- Gegner
function drawNoergler(g, x, y, s, o = {}) { g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); g.lineJoin = "round"; const t = o.t || 0, w = Math.sin(t) * 3;
  ell(g, 0, 0, 10, 2.6); g.fillStyle = "rgba(0,0,0,.3)"; g.fill();
  for (const sd of [-1, 1]) limbK(g, sd * 2.5, -14, sd * 2.5 + w * sd, -1, 4.6, "#3a4a6a");
  for (const sd of [-1, 1]) { rr(g, sd * 2.5 + w * sd - 3, -2.5, 6.5, 2.8, 1.2); g.fillStyle = "#4a2a1a"; g.fill(); }
  rr(g, -7, -32, 14, 19, 4); g.fillStyle = "#c8b48a"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  limbK(g, 5, -28, 9, -22, 3.6, "#c8b48a"); rr(g, 7, -29, 4, 6.4, 1); g.fillStyle = "#222"; g.fill(); g.fillStyle = "#7ac8ff"; g.fillRect(7.6, -28.2, 2.8, 4.6);
  ell(g, 0, -39, 7.4, 7.6); g.fillStyle = "#f0c8a8"; g.fill(); g.stroke();
  g.fillStyle = "#6a5a4a"; g.beginPath(); g.arc(0, -40, 7.6, PI, TAU); g.fill();
  if (o.happy) { g.strokeStyle = OL; g.lineWidth = .9; for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 2.6 + 1, -39, 1.2, PI, TAU); g.stroke(); } g.beginPath(); g.arc(2, -35.5, 2.4, 0, PI); g.stroke();
    // frisches Tattoo auf der Wange: Herz mit MAMA
    heartPath(g, -3.4, -36.4, .32); g.fillStyle = "#e0202e"; g.fill(); }
  else { for (const sd of [-1, 1]) { ell(g, sd * 2.6 + 1, -39, 1, 1.1); g.fillStyle = OL; g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.beginPath(); g.moveTo(sd * 2.6 + 1 - 1.8, -42.4 + (sd > 0 ? 0 : 1)); g.lineTo(sd * 2.6 + 1 + 1.8, -42.4 + (sd > 0 ? 1 : 0)); g.stroke(); } g.beginPath(); g.arc(2, -33, 2.4, PI + .3, TAU - .3); g.stroke(); }
  g.restore(); }
function drawSpray(g, x, y, s, o = {}) { g.save(); g.translate(x, y - Math.abs(Math.sin(o.t || 0)) * 6 * s); g.scale(s, s); g.lineJoin = "round";
  rr(g, -6, -26, 12, 24, 3); g.fillStyle = lgr(g, -6, 0, 6, 0, ["#5aff7a", "#2ac84a", "#1a8a3a"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  g.fillStyle = "#e8e8f0"; rr(g, -4, -31, 8, 5, 1.5); g.fill(); g.stroke(); g.fillStyle = "#222"; g.fillRect(-1.2, -33.5, 2.4, 2.6);
  g.fillStyle = "#fff"; g.fillRect(-6, -18, 12, 6); g.fillStyle = OL; g.font = "900 4px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SPRAY", 0, -15);
  if (o.happy) { g.strokeStyle = OL; g.lineWidth = .8; for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 2.4, -22, 1, PI, TAU); g.stroke(); } heartPath(g, 0, -8, .3); g.fillStyle = "#e0202e"; g.fill(); }
  else { for (const sd of [-1, 1]) { ell(g, sd * 2.4, -22, 1.4, 1.6); g.fillStyle = "#fff"; g.fill(); ell(g, sd * 2.4 + .5, -21.6, .7, .8); g.fillStyle = OL; g.fill(); } g.strokeStyle = OL; g.lineWidth = .9; g.beginPath(); g.moveTo(-3.6, -25.2); g.lineTo(-1, -24.2); g.moveTo(3.6, -25.2); g.lineTo(1, -24.2); g.stroke(); }
  limbK(g, -3, -2, -4, 0, 2.4, "#2a2a30"); limbK(g, 3, -2, 4, 0, 2.4, "#2a2a30");
  g.restore(); }
function drawPigeon(g, x, y, s, o = {}) { g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); const f = Math.sin((o.t || 0) * 2);
  ell(g, 0, 0, 8, 5); g.fillStyle = o.col || "#8a8a9a"; g.fill(); g.strokeStyle = OL; g.lineWidth = .9; g.stroke(); ell(g, 7, -4, 3.6, 3.4); g.fill(); g.stroke(); if (!o.col) { g.fillStyle = "#4ac8a0"; ell(g, 5, -1, 2.4, 1.6); g.fill(); }
  g.fillStyle = "#e8a020"; g.beginPath(); g.moveTo(10.4, -4.4); g.lineTo(13, -3.6); g.lineTo(10.4, -2.8); g.fill(); ell(g, 8, -4.8, .8, .8); g.fillStyle = "#ff6a2a"; g.fill();
  g.fillStyle = o.col2 || "#6a6a7a"; g.beginPath(); g.moveTo(-2, -2); g.quadraticCurveTo(-6, -10 - f * 6, -12, -6 - f * 8); g.quadraticCurveTo(-6, -3, -2, 1); g.fill(); g.stroke();
  if (o.happy) { heartPath(g, -1, 1, .25); g.fillStyle = "#e0202e"; g.fill(); }
  g.restore(); }
function drawInkShot(g, x, y, s, dir) { g.save(); g.translate(x, y); g.scale(s * dir, s); ell(g, 0, 0, 4.6, 3.4); g.fillStyle = "#14141e"; g.fill(); ell(g, -5, .4, 2.4, 1.8); g.fill(); ell(g, -9, .6, 1.4, 1.1); g.fill(); ell(g, -1, -1.2, 1.4, .8); g.fillStyle = "rgba(255,255,255,.5)"; g.fill(); g.restore(); }
function drawInkBottle(g, x, y, s, col = "#14141e") { g.save(); g.translate(x, y + Math.sin(frame * .08 + x) * 2); g.scale(s, s);
  rr(g, -4.5, -9, 9, 11, 2.4); g.fillStyle = col; g.fill(); g.strokeStyle = OL; g.lineWidth = .9; g.stroke(); g.fillStyle = "#e8e8f0"; g.fillRect(-3.6, -5, 7.2, 4); g.fillStyle = OL; g.font = "900 2.6px Arial"; g.textAlign = "center"; g.fillText("INK", 0, -2.2);
  g.fillStyle = "#2a2a30"; rr(g, -2.4, -13, 4.8, 4.4, 1); g.fill(); g.stroke(); ell(g, -2, -7, 1, 1.4); g.fillStyle = "rgba(255,255,255,.45)"; g.fill(); g.restore(); }
function drawCoinE(g, x, y, s) { const w = Math.abs(Math.cos(frame * .07 + x * .1)); g.save(); g.translate(x, y); g.scale(s, s); ell(g, 0, 0, 6 * Math.max(.2, w), 6); g.fillStyle = lgr(g, 0, -6, 0, 6, ["#fff3a0", "#ffc82a", "#c88a10"]); g.fill(); g.strokeStyle = OL; g.lineWidth = .9; g.stroke(); if (w > .5) { g.fillStyle = "#a86a10"; g.font = "900 7px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("€", 0, .4); } g.restore(); }
function drawHeartHUD(g, x, y, full) { heartPath(g, x, y, 2.6); g.fillStyle = full ? "#e0202e" : "rgba(255,255,255,.25)"; g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); }
// ---------- weitere Welten: Hafen und Dächer
const bgC = {};
function makeBG(w) { if (w === 0) return makeCity(); const Wc = 1600, cv2 = document.createElement("canvas"); cv2.width = Wc * 2; cv2.height = 370 * 2; const g = cv2.getContext("2d"); g.scale(2, 2);
  if (w === 1) { // Hafen in der Abenddämmerung
    g.fillStyle = lgr(g, 0, 0, 0, 370, ["#1a1a4a", "#6a3a6a", "#e8784a", "#ffb05a"]); g.fillRect(0, 0, Wc, 370);
    ell(g, 500, 230, 50, 50); g.fillStyle = "rgba(255,220,120,.9)"; g.fill();
    for (let i = 0; i < 9; i++) { const x = i * 190 + 40, h = 150 + hash(i, 3) * 60; g.strokeStyle = "#2a1a3a"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 280); g.lineTo(x + 10, 280 - h); g.lineTo(x + 30, 280 - h); g.lineTo(x + 40, 280); g.moveTo(x + 5, 280 - h * .5); g.lineTo(x + 35, 280 - h * .55); g.stroke();
      g.fillStyle = "#2a1a3a"; g.fillRect(x - 40, 280 - h - 10, 150, 12); g.fillRect(x + 6, 280 - h - 26, 26, 18); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 90, 268 - h); g.lineTo(x + 90, 220 - h * .2); g.stroke(); }
    for (let x = 0, i = 0; x < Wc; i++) { const w2 = 60, h2 = 22, cols = ["#c83a2a", "#2a6ac8", "#e8a020", "#3a9a5a", "#8a3ac8"]; for (let r = 0; r < 1 + (hash(i, 5) * 3 | 0); r++) { g.fillStyle = cols[(i + r) % 5]; g.globalAlpha = .7; g.fillRect(x, 286 - (r + 1) * h2, w2 - 2, h2 - 2); } g.globalAlpha = 1; x += w2; }
    g.fillStyle = lgr(g, 0, 286, 0, 370, ["#3a2a5a", "#1a1a3a"]); g.fillRect(0, 286, Wc, 90);
    g.strokeStyle = "rgba(255,190,110,.35)"; g.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = hash(i, 7) * Wc, y = 292 + hash(i, 8) * 70; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + hash(i, 9) * 30, y); g.stroke(); } }
  else { // Dächer bei Vollmond
    g.fillStyle = lgr(g, 0, 0, 0, 370, ["#060a20", "#14204a", "#2a3a6a"]); g.fillRect(0, 0, Wc, 370);
    g.fillStyle = "#fff"; for (let i = 0; i < 140; i++) { g.globalAlpha = .3 + hash(i, 3) * .7; g.fillRect(hash(i, 1) * Wc, hash(i, 2) * 220, 1.5, 1.5); } g.globalAlpha = 1;
    ell(g, 1100, 90, 56, 56); g.fillStyle = "rgba(255,250,220,.12)"; g.fill(); ell(g, 1100, 90, 40, 40); g.fillStyle = "#fffbe8"; g.fill(); g.fillStyle = "rgba(200,200,180,.4)"; ell(g, 1088, 80, 8, 6); g.fill(); ell(g, 1112, 102, 6, 5); g.fill();
    // Fernsehturm
    g.fillStyle = "#0e1430"; g.fillRect(296, 60, 8, 260); ell(g, 300, 110, 20, 18); g.fill(); g.fillRect(298, 30, 4, 40); g.fillStyle = "#ff3a3a"; ell(g, 300, 30, 2.4, 2.4); g.fill();
    for (let x = 0, i = 0; x < Wc; i++) { const w2 = 70 + hash(i, 4) * 90, h2 = 60 + hash(i, 6) * 120; g.fillStyle = "#121a3a"; g.fillRect(x, 340 - h2, w2, h2); g.fillStyle = "rgba(255,220,130,.6)"; for (let wy = 350 - h2; wy < 330; wy += 16) for (let wx = x + 6; wx < x + w2 - 8; wx += 14) if (hash(wx | 0, wy | 0) < .22) g.fillRect(wx, wy, 6, 8);
      if (hash(i, 11) < .4) { g.fillStyle = "#121a3a"; g.fillRect(x + w2 * .3, 340 - h2 - 20, 10, 20); } x += w2 + 6; } }
  return cv2; }
function drawBG(g, w, camX) { if (!bgC[w]) bgC[w] = makeBG(w); const C = bgC[w], off = ((camX * .35) % 1600 + 1600) % 1600; g.drawImage(C, 0, 0, C.width, C.height, -off, 0, 1600, 370); g.drawImage(C, 0, 0, C.width, C.height, 1600 - off, 0, 1600, 370); }
function drawGroundW(g, w, x, y, wd) { if (w === 0) { drawGround(g, x, y, wd); return; }
  if (w === 1) { g.fillStyle = "#5a4a3a"; g.fillRect(x, y, wd, 370 - y); g.fillStyle = "#8a6a4a"; g.fillRect(x, y, wd, 9); g.strokeStyle = "#3a2a1a"; g.lineWidth = 1.5; for (let xx = Math.ceil(x / 40) * 40; xx < x + wd; xx += 40) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + 9); g.stroke(); } g.fillStyle = "#3a3a44"; g.fillRect(x, y + 9, wd, 370 - y); g.fillStyle = "rgba(255,255,255,.06)"; for (let yy = y + 20; yy < 370; yy += 14) g.fillRect(x, yy, wd, 2);
    for (let xx = Math.ceil(x / 220) * 220 + 60; xx < x + wd - 20; xx += 220) { rr(g, xx - 7, y - 16, 14, 18, 4); g.fillStyle = "#2a2a30"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.5; g.stroke(); g.fillStyle = "#c8a020"; g.fillRect(xx - 7, y - 11, 14, 3); } }
  else { g.fillStyle = "#3a2a3a"; g.fillRect(x, y, wd, 370 - y); g.fillStyle = "#6a4a5a"; g.fillRect(x, y, wd, 6); g.fillStyle = "#4a3040"; for (let yy = y + 10; yy < 370; yy += 12) for (let xx = x + ((yy / 12 | 0) % 2) * 10; xx < x + wd; xx += 20) { rr(g, xx, yy, 18, 10, 5); g.fill(); } }
  g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 370); g.lineTo(x, y); g.lineTo(x + wd, y); g.lineTo(x + wd, 370); g.stroke(); }
function drawPlat(g, w, x, y, wd, h) { if (w === 0) { drawBrick(g, x, y, wd, h); return; }
  if (w === 1) { const col = ["#c83a2a", "#2a6ac8", "#e8a020", "#3a9a5a"][(x / 7 | 0) % 4]; g.fillStyle = col; g.fillRect(x, y, wd, h); g.fillStyle = "rgba(0,0,0,.2)"; for (let xx = x + 6; xx < x + wd - 3; xx += 8) g.fillRect(xx, y + 3, 3, h - 6); g.strokeStyle = OL; g.lineWidth = 2; g.strokeRect(x, y, wd, h); }
  else { g.fillStyle = "#8a8a96"; g.fillRect(x, y, wd, h); g.fillStyle = "#6a6a76"; for (let xx = x + 5; xx < x + wd - 5; xx += 9) g.fillRect(xx, y + 4, 5, h - 8); g.fillStyle = "#b8b8c4"; g.fillRect(x - 2, y - 3, wd + 4, 5); g.strokeStyle = OL; g.lineWidth = 2; g.strokeRect(x - 2, y - 3, wd + 4, h + 3); } }
// ---------- Bosse
function drawAmt(g, x, y, s, o = {}) { // Ordnungsamt-Mann mit Klemmbrett
  g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); g.lineJoin = "round"; const t = o.t || 0, w = Math.sin(t) * 3;
  ell(g, 0, 0, 12, 3); g.fillStyle = "rgba(0,0,0,.3)"; g.fill();
  for (const sd of [-1, 1]) limbK(g, sd * 3, -18, sd * 3 + w * sd, -1, 6, "#2a3a5a");
  for (const sd of [-1, 1]) { rr(g, sd * 3 + w * sd - 3.4, -3, 8, 3.4, 1.4); g.fillStyle = "#111"; g.fill(); }
  rr(g, -9, -42, 18, 26, 5); g.fillStyle = "#4a6a9a"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.1; g.stroke();
  g.fillStyle = "#e8d020"; g.fillRect(-9, -30, 18, 3); g.fillStyle = "#fff"; g.font = "900 4px Arial"; g.textAlign = "center"; g.fillText("AMT", -3, -36);
  ell(g, 0, -19, 11, 9); g.fillStyle = "#4a6a9a"; g.fill(); g.stroke();
  if (o.happy) { ell(g, 0, -50, 8, 8.4); g.fillStyle = "#f0c8a8"; g.fill(); g.stroke(); g.strokeStyle = OL; g.lineWidth = 1; for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 3 + 1, -51, 1.3, PI, TAU); g.stroke(); } g.beginPath(); g.arc(1.5, -46.5, 3, 0, PI); g.stroke(); heartPath(g, -4, -46, .4); g.fillStyle = "#e0202e"; g.fill(); }
  else { ell(g, 0, -50, 8, 8.4); g.fillStyle = "#f0c8a8"; g.fill(); g.stroke(); for (const sd of [-1, 1]) { ell(g, sd * 3 + 1, -50.6, 1.1, 1.3); g.fillStyle = OL; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.3; g.beginPath(); g.moveTo(sd * 3 + 1 - 2.2, -54 + (sd > 0 ? 0 : 1.4)); g.lineTo(sd * 3 + 1 + 2.2, -54 + (sd > 0 ? 1.4 : 0)); g.stroke(); }
    g.fillStyle = "#5a3a2a"; g.fillRect(-2, -46.4, 7, 1.6); g.lineWidth = 1; g.beginPath(); g.moveTo(-1, -44); g.lineTo(4, -44.6); g.stroke(); }
  // Mütze
  g.beginPath(); g.moveTo(-8.6, -55); g.lineTo(-7, -62); g.lineTo(7, -62); g.lineTo(8.6, -55); g.closePath(); g.fillStyle = "#2a3a5a"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke(); g.fillStyle = "#1a1a22"; rr(g, -2, -57, 13, 3, 1.4); g.fill(); g.fillStyle = "#e8d020"; ell(g, 0, -59, 1.6, 1.6); g.fill();
  // Arm mit Klemmbrett
  const th = o.throw || 0; limbK(g, 7, -38, 13 + th * 4, -30 - th * 14, 5, "#4a6a9a"); g.save(); g.translate(15 + th * 4, -30 - th * 14); g.rotate(-.2); rr(g, -4, -6, 9, 12, 1); g.fillStyle = "#8a5a2a"; g.fill(); g.stroke(); g.fillStyle = "#fff"; g.fillRect(-3, -4, 7, 9); g.fillStyle = "#c8ccd4"; g.fillRect(-1, -7, 3, 2); g.restore();
  g.restore(); }
function drawToni(g, x, y, s, o = {}) { // Billig-Toni: Konkurrent mit Goldkette
  g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); g.lineJoin = "round"; const t = o.t || 0, w = Math.sin(t) * 3;
  ell(g, 0, 0, 12, 3); g.fillStyle = "rgba(0,0,0,.3)"; g.fill();
  for (const sd of [-1, 1]) limbK(g, sd * 3, -18, sd * 3 + w * sd, -1, 6, "#e8e8e8");
  for (const sd of [-1, 1]) { rr(g, sd * 3 + w * sd - 3.4, -3, 8, 3.4, 1.4); g.fillStyle = "#c8a020"; g.fill(); }
  rr(g, -9, -42, 18, 25, 5); g.fillStyle = "#ff5ab0"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.1; g.stroke();
  g.fillStyle = "#ffe0f0"; for (let i = 0; i < 6; i++) { ell(g, -6 + (i % 3) * 6, -37 + (i / 3 | 0) * 10, 1.6, 1.6); g.fill(); }
  g.strokeStyle = "#ffd23a"; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -42, 5, .2, PI - .2); g.stroke(); ell(g, 0, -36.6, 2, 2); g.fillStyle = "#ffd23a"; g.fill();
  ell(g, 0, -50, 8, 8.4); g.fillStyle = "#d8a070"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  // Gelfrisur
  g.fillStyle = "#1a1a1a"; g.beginPath(); g.moveTo(-8, -51); g.quadraticCurveTo(-9, -61, 0, -61); g.quadraticCurveTo(10, -62, 12, -57); g.quadraticCurveTo(6, -57, 8, -53); g.quadraticCurveTo(0, -56, -8, -51); g.fill();
  // Sonnenbrille
  g.fillStyle = "#111"; rr(g, -4, -53, 6, 3.6, 1.2); g.fill(); rr(g, 3, -53, 6, 3.6, 1.2); g.fill(); g.fillRect(1, -52.4, 3, 1); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(-3, -52.4, 2, 1);
  if (o.happy) { g.strokeStyle = OL; g.lineWidth = 1; g.beginPath(); g.arc(2, -46, 3, 0, PI); g.stroke(); heartPath(g, -4.6, -46, .4); g.fillStyle = "#e0202e"; g.fill(); }
  else { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-1, -46); g.lineTo(6, -46); g.lineTo(5, -44); g.lineTo(0, -44); g.fill(); g.strokeStyle = OL; g.lineWidth = .7; g.stroke(); g.fillStyle = "#ffd23a"; g.fillRect(3, -46, 1.6, 2); }
  limbK(g, 7, -38, 14, -32 + (o.shoot ? -4 : 0), 5, "#d8a070"); drawMachine(g, 15, -32 + (o.shoot ? -4 : 0), 1.1, 0, o.shoot);
  g.restore(); }
function drawPaper(g, x, y, r) { g.save(); g.translate(x, y); g.rotate(r); rr(g, -7, -9, 14, 18, 1); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.4; g.stroke(); g.fillStyle = "#c81e2c"; g.font = "900 13px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("§", 0, 1); g.restore(); }
function drawBlob(g, x, y, col) { ell(g, x, y, 7, 6); g.fillStyle = col; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.4; g.stroke(); ell(g, x - 2, y - 2, 2, 1.4); g.fillStyle = "rgba(255,255,255,.5)"; g.fill(); }
function drawPoop(g, x, y) { ell(g, x, y, 4, 5); g.fillStyle = "#f4f4f0"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke(); ell(g, x + 1, y + 1, 1.6, 1.6); g.fillStyle = "#6a6a5a"; g.fill(); }
function drawCoffee(g, x, y, s) { g.save(); g.translate(x, y + Math.sin(frame * .08 + x) * 2); g.scale(s, s); g.beginPath(); g.moveTo(-5, -8); g.lineTo(5, -8); g.lineTo(4, 3); g.lineTo(-4, 3); g.closePath(); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = OL; g.lineWidth = .9; g.stroke(); g.fillStyle = "#8a5a2a"; g.fillRect(-5, -4, 10, 3); rr(g, -5.6, -10, 11.2, 2.6, 1); g.fillStyle = "#e0202e"; g.fill(); g.stroke();
  g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = .7; for (const d of [-2, 1.5]) { g.beginPath(); g.moveTo(d, -12); g.quadraticCurveTo(d + 2, -14, d, -16 - Math.sin(frame * .1 + d) * 1); g.stroke(); } g.restore(); }

// ================= Spiel =================
const WORLDS = [
  { name: "Der Kiez", boss: "amt", bossName: "Der Mann vom Amt", foes: ["noerg", "spray", "pigeon"] },
  { name: "Der Hafen", boss: "moewe", bossName: "Die Riesen-Möwe", foes: ["noerg", "gull", "spray"] },
  { name: "Die Dächer", boss: "toni", bossName: "Billig-Toni", foes: ["spray", "pigeon", "noerg", "gull"] },
];
const INKS = { k: { col: "#14141e", name: "Schwarz" }, r: { col: "#d0202e", name: "Rot: 3 Schüsse" }, b: { col: "#2a5ad8", name: "Blau: Riesen-Klecks" } };
const GY = 322, KS = 1.42, GRAV = .55;
// ---------- Sprüche (deutsche Stimme)
const LINES_D = {
  start: /*d*/ ["Ich steche euch alle weg."],
  dumm: /*d*/ ["Kann das sein, dass du irgendwie dumm bist oder so?"],
  lache: /*d*/ ["Hähähähähä!"],
  angst: /*d*/ ["Ich mag es, den Angstschweiß zu spüren."],
  aua: /*d*/ ["Aua! Na warte!", "Hey! Spinnst du?"],
  ende: /*d*/ ["Feierabend."],
};
function sayC(list, prio = 2) { say(pick(list), prio, "d"); }
const sBuzz = () => { noise(.12, .06, 3200, 0, 2); tone(118, 122, .12, .03, "sawtooth"); };
const sSplat = () => { noise(.14, .12, 600, 0, .8); tone(300, 90, .12, .05, "triangle"); };
// ---------- Musik: Kiez-Rock (eigene Melodie)
const ROCK = { bpm: 150, mel: [64, 0, 67, 64, 69, 0, 67, 64, 62, 0, 64, 0, 59, 0, 0, 0, 64, 0, 67, 64, 71, 0, 69, 67, 69, 0, 67, 64, 62, 64, 0, 0], bass: [40, 40, 43, 38] };
let mStep = 0, mNext = 0, mOn = false, mBoss = false;
function startMusic() { mOn = true; mStep = 0; if (AC) mNext = AC.currentTime + .05; }
function musicCI() { if (!AC || !musicOn || !mOn) return; const sp = 60 / (ROCK.bpm * (mBoss ? 1.15 : 1)) / 2, hz = m => 440 * 2 ** ((m - 69) / 12);
  if (mNext < AC.currentTime - .5) mNext = AC.currentTime + .05;
  while (mNext < AC.currentTime + .15) { const L = ROCK.mel.length, n = ROCK.mel[mStep % L], when = mNext - AC.currentTime, bn = ROCK.bass[(mStep / 8 | 0) % 4] + (mBoss ? -2 : 0);
    if (n && mStep % 64 >= 16) tone(hz(n + (mBoss ? -2 : 0)), hz(n + (mBoss ? -2 : 0)), sp * .9, .03, "square", when);
    tone(hz(bn), hz(bn), sp * .8, .07, "sawtooth", when); if (mStep % 2 === 0) tone(hz(bn + 7), hz(bn + 7), sp * .6, .025, "sawtooth", when);
    if (mStep % 4 === 0) { tone(120, 45, .16, .2, "sine", when); } if (mStep % 4 === 2) noise(.1, .08, 1800, when); noise(.03, .02, 8000, when);
    mStep++; mNext += sp; } }
// ---------- Speicher
const SAVE = "conrad-ink"; let best = 0;
try { best = (JSON.parse(localStorage.getItem(SAVE) || "{}").best) || 0; } catch (e) { }
function saveBest() { try { localStorage.setItem(SAVE, JSON.stringify({ best })); } catch (e) { } }
// ---------- Level-Bau
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let L = null;
function buildLevel(wi, round) { const R = rng(1234 + wi * 77 + round * 991), W0 = WORLDS[wi], len = 4200 + wi * 500;
  const lv = { wi, ground: [], plats: [], foes: [], items: [], len, bossX: len, arena: len + 40 };
  let x = 0; lv.ground.push({ x: -400, w: 1000 }); x = 600;
  const foe = (k, fx, fy, lo, hi) => lv.foes.push({ k, x: fx, y: fy, vx: k === "pigeon" || k === "gull" ? -1.2 : -.8 - round * .2 - wi * .1, lo, hi, t: R() * 9, hp: 1, happy: 0, ht: 0, by: fy, cd: 60 + R() * 120 });
  const coins = (cx, cy, n, arc) => { for (let i = 0; i < n; i++) lv.items.push({ k: "coin", x: cx + i * 26, y: cy - (arc ? Math.sin(i / (n - 1) * PI) * 50 : 0) }); };
  while (x < len - 300) { const kind = R(), segW = 260 + R() * 260;
    if (kind < .32 && x > 800) { // Lücke mit Plattform
      const gap = 80 + R() * 50 + wi * 6; lv.plats.push({ x: x + gap / 2 - 50, y: GY - 96, w: 100, h: 16 }); coins(x + gap / 2 - 26, GY - 140, 3, true); x += gap; lv.ground.push({ x, w: segW }); if (R() < .6) foe(W0.foes[R() * W0.foes.length | 0], x + segW * .6, GY, x + 10, x + segW - 10); x += segW; }
    else if (kind < .6) { // Treppe aus Plattformen
      lv.ground.push({ x, w: segW + 200 }); const px = x + 60; lv.plats.push({ x: px, y: GY - 92, w: 110, h: 16 }); lv.plats.push({ x: px + 150, y: GY - 182, w: 120, h: 16 });
      coins(px + 160, GY - 220, 4, false); if (R() < .7) lv.items.push({ k: R() < .5 ? "inkR" : "inkB", x: px + 210, y: GY - 210 }); else if (R() < .5) lv.items.push({ k: "coffee", x: px + 210, y: GY - 210 });
      foe(W0.foes[R() * W0.foes.length | 0], x + segW, GY, x + 20, x + segW + 180); if (R() < .5) foe("noerg", px + 170, GY - 182, px + 155, px + 265); x += segW + 200; }
    else { // flaches Stück mit Gegnern
      lv.ground.push({ x, w: segW }); const n = 1 + (R() * (1.6 + wi * .5 + round * .5) | 0); for (let i = 0; i < n; i++) foe(W0.foes[R() * W0.foes.length | 0], x + 80 + R() * (segW - 120), GY - (R() < .3 ? 0 : 0), x + 10, x + segW - 10); coins(x + 40, GY - 40, 4, true); if (R() < .25) lv.items.push({ k: "coffee", x: x + segW - 40, y: GY - 40 }); x += segW; } }
  lv.ground.push({ x, w: len + 1200 - x });
  for (const f of lv.foes) if (f.k === "pigeon" || f.k === "gull") { f.y = f.by = GY - 150 - R() * 60; f.lo -= 200; f.hi += 200; }
  return lv; }
function groundAt(x) { for (const s of L.ground) if (x >= s.x && x <= s.x + s.w) return true; return false; }
// ---------- Zustand
let G = null, mode = "title", paused = false, fx = [], shots = [], ebul = [], shakeT = 0, overT = 0, tutT = 0, cam = 0, boss = null, ink = null, mg = null, clearT = 0, banner = null;
const P = { x: 0, y: 0, vx: 0, vy: 0, on: false, dir: 1, inv: 0, cd: 0, coy: 0, jb: 0, shootT: 0, dead: 0, runT: 0 };
const keys = { l: false, r: false, j: false, f: false };
function newGame() { G = { wi: 0, round: 0, hearts: 3, coins: 0, score: 0, tips: 0, combo: 0 }; startWorld(); startMusic(); setTimeout(() => sayC(LINES_D.start, 3), 400); }
function startWorld() { L = buildLevel(G.wi, G.round); Object.assign(P, { x: 120, y: GY, vx: 0, vy: 0, on: true, dir: 1, inv: 60, cd: 0, coy: 0, jb: 0, shootT: 0, dead: 0, runT: 0 }); ink = { k: "k", ammo: 0 };
  fx = []; shots = []; ebul = []; boss = null; cam = 0; mode = "play"; paused = false; mBoss = false; clearT = 0; tutT = G.wi === 0 && G.round === 0 ? 280 : 0; banner = { t: 150, a: "Welt " + (G.wi + 1) + (G.round ? " · Runde " + (G.round + 1) : ""), b: WORLDS[G.wi].name }; }
function addFx(o) { fx.push(o); if (fx.length > 160) fx.shift(); }
function hurt() { if (P.inv > 0 || P.dead) return; G.hearts--; P.inv = 100; shakeT = 10; P.vy = -6; P.vx = -P.dir * 4; sHurt(); G.combo = 0;
  if (G.hearts <= 0) { die(); return; } if (Math.random() < .5) sayC(LINES_D.aua, 2); else if (Math.random() < .4) sayC(LINES_D.dumm, 2); }
function die() { P.dead = 1; P.vy = -10; mOn = false; sThud(); setTimeout(() => sayC(LINES_D.ende, 3), 500); }
function makeHappy(e, how) { if (e.happy) return; e.happy = 1; e.ht = 0; G.combo++; G.score += 100 * Math.min(5, G.combo); sSplat();
  for (let i = 0; i < 10; i++) addFx({ t: "ink", x: e.x, y: e.y - 20, vx: (Math.random() - .5) * 6, vy: -2 - Math.random() * 4, life: 30, col: ink.k === "k" ? "#14141e" : INKS[ink.k].col });
  addFx({ t: "heart", x: e.x, y: e.y - 50, life: 60 }); addFx({ t: "pts", x: e.x, y: e.y - 70, s: "+" + 100 * Math.min(5, G.combo), life: 50 });
  if (Math.random() < .5) L.items.push({ k: "coin", x: e.x, y: e.y - 30, pop: 1, vy: -6 });
  if (G.combo === 3 || (Math.random() < .12)) sayC(LINES_D.lache, 1); else if (Math.random() < .12) sayC(LINES_D.dumm, 1); }
function shoot() { if (P.cd > 0 || P.dead) return; const k = ink.k, x = P.x + P.dir * 36, y = P.y - 50;
  if (k === "r") { for (const a of [-.22, 0, .22]) shots.push({ x, y, vx: Math.cos(a) * 9 * P.dir, vy: Math.sin(a) * 9, r: 7, col: INKS.r.col, life: 60 }); P.cd = 16; }
  else if (k === "b") { shots.push({ x, y, vx: 7 * P.dir, vy: 0, r: 16, col: INKS.b.col, life: 90, big: 1 }); P.cd = 22; }
  else { shots.push({ x, y, vx: 10 * P.dir, vy: 0, r: 7, col: INKS.k.col, life: 55 }); P.cd = 12; }
  if (k !== "k") { ink.ammo--; if (ink.ammo <= 0) ink.k = "k"; }
  P.shootT = 14; sBuzz(); }
// ---------- Boss
function spawnBoss() { const k = WORLDS[G.wi].boss, hp = (k === "amt" ? 14 : k === "moewe" ? 16 : 22) + G.round * 6;
  boss = { k, x: L.arena + 640, y: k === "moewe" ? GY - 200 : GY, vx: 0, vy: 0, hp, max: hp, t: 0, cd: 90, dir: -1, hit: 0, happy: 0, ht: 0, st: "intro", on: true };
  mBoss = true; banner = { t: 150, a: "Boss!", b: WORLDS[G.wi].bossName }; setTimeout(() => sayC(LINES_D.angst, 3), 900); }
function updBoss() { const b = boss; if (!b) return; b.t++; if (b.hit > 0) b.hit--;
  if (b.happy) { b.ht++; if (b.k === "moewe") { b.y -= 1.5; b.x += 2; } if (b.ht === 160) levelClear(); return; }
  if (b.st === "intro") { if (b.t > 90) b.st = "fight"; return; }
  b.dir = P.x < b.x ? -1 : 1; const ar0 = L.arena + 30, ar1 = L.arena + 770, rage = b.hp < b.max / 2 ? 1 : 0;
  if (b.k === "amt") { b.vx = b.dir * (1 + rage * .8); if (b.on && Math.random() < .006 + rage * .006) { b.vy = -10; b.on = false; }
    b.cd--; if (b.cd <= 0) { b.cd = 80 - rage * 30; b.throwT = 16; const n = rage ? 2 : 1; for (let i = 0; i < n; i++) { const dx = P.x - b.x, tt = 50 + i * 12; ebul.push({ k: "paper", x: b.x + b.dir * 20, y: b.y - 80, vx: dx / tt, vy: -8.5 - i * 2, g: .34, life: 160, r: 9 }); } tone(800, 400, .1, .05, "square"); } }
  else if (b.k === "moewe") { // kreist oben, stößt herab
    if (!b.sw) { b.vx += (P.x + Math.sin(b.t * .02) * 260 - b.x) * .002; b.vx *= .97; b.y += ((GY - 210 + Math.sin(b.t * .05) * 30) - b.y) * .05;
      b.cd--; if (b.cd % 50 === 0 && b.cd > 0) ebul.push({ k: "poop", x: b.x, y: b.y + 10, vx: b.vx * .5, vy: 0, g: .3, life: 120, r: 7 });
      if (b.cd <= 0) { b.sw = 1; b.cd = 140 - rage * 40; b.tx = P.x; tone(900, 300, .4, .06, "sawtooth"); } }
    else { b.vx = (b.tx - b.x) * .06; b.y += (GY - 30 - b.y) * .08; if (Math.abs(b.y - (GY - 30)) < 8) { b.sw = 0; b.vx = b.dir * -3; } } }
  else { // Billig-Toni: springt, schießt grüne Tinte
    b.vx = b.dir * (.9 + rage * .5) * (Math.abs(P.x - b.x) < 180 ? -1 : 1); if (b.on && Math.random() < .01 + rage * .01) { b.vy = -11; b.on = false; }
    b.cd--; if (b.cd <= 0) { b.cd = 60 - rage * 22; b.shoot = 14; const sp = rage ? [-.25, 0, .25] : [0]; for (const a of sp) ebul.push({ k: "blob", x: b.x + b.dir * 28, y: b.y - 54, vx: Math.cos(a) * 6 * b.dir, vy: Math.sin(a) * 6, g: 0, life: 140, r: 7, col: "#3ac83a" }); sBuzz(); } }
  if (b.throwT > 0) b.throwT--; if (b.shoot > 0) b.shoot--;
  if (b.k !== "moewe") { b.vy += GRAV; b.y += b.vy; if (b.y >= GY) { b.y = GY; b.vy = 0; b.on = true; } }
  b.x += b.vx; b.x = Math.max(ar0 + 30, Math.min(ar1 - 30, b.x));
  // Berührung
  const bh = b.k === "moewe" ? 40 : 90, top = b.k === "moewe" ? b.y - 30 : b.y - bh;
  if (!P.dead && Math.abs(P.x - b.x) < (b.k === "moewe" ? 50 : 30) && P.y > top && P.y - 80 < (b.k === "moewe" ? b.y + 20 : b.y)) { if (P.vy > 2 && P.y < top + 24) { P.vy = -10; bossHit(2); } else hurt(); } }
function bossHit(n) { const b = boss; if (!b || b.happy || b.st !== "fight") return; b.hp -= n; b.hit = 8; sSplat(); G.score += 50;
  if (b.hp <= 0) { b.happy = 1; b.ht = 0; shakeT = 20; G.score += 2000; ebul = []; sPower(); setTimeout(() => sayC(LINES_D.lache, 3), 300); for (let i = 0; i < 30; i++) addFx({ t: "ink", x: b.x, y: b.y - 50, vx: (Math.random() - .5) * 10, vy: -3 - Math.random() * 6, life: 45, col: ["#14141e", "#d0202e", "#2a5ad8"][i % 3] }); addFx({ t: "heart", x: b.x, y: b.y - 110, life: 120, big: 1 }); }
  else if (Math.random() < .15) sayC(LINES_D.dumm, 1); }
function levelClear() { mOn = false; setTimeout(() => startMini(), 200); }
// ---------- Tattoo-Minispiel: Vorlage auf dem Arm nachfahren
const STENCILS = [
  { name: "Herz mit MAMA", pts: (() => { const a = []; for (let i = 0; i <= 60; i++) { const t = i / 60 * TAU, x = 16 * Math.sin(t) ** 3, y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); a.push([x * 6.5, y * 6.5]); } return [a]; })(), word: "MAMA" },
  { name: "Anker", pts: [[[0, -95], [0, 85]], [[-45, -55], [45, -55]], [[-85, 20], [-70, 60], [-35, 85], [0, 95], [35, 85], [70, 60], [85, 20]], [[-95, 30], [-85, 20], [-72, 32]], [[95, 30], [85, 20], [72, 32]]], ring: [0, -112, 17] },
  { name: "Stern", pts: [(() => { const a = []; for (let i = 0; i <= 10; i++) { const r = i % 2 ? 46 : 105, t = -PI / 2 + i / 10 * TAU; a.push([Math.cos(t) * r, Math.sin(t) * r]); } return a; })()] },
  { name: "Schwalbe", pts: [[[-110, -10], [-60, -40], [-20, -30], [10, -60], [60, -80], [40, -40], [90, -30], [40, -10], [70, 30], [10, 10], [-30, 20], [-110, -10]]] },
];
function stencilPaths(st) { const paths = st.pts.map(p => p.slice()); if (st.ring) { const [cx, cy, r] = st.ring, a = []; for (let i = 0; i <= 24; i++) a.push([cx + Math.cos(i / 24 * TAU) * r, cy + Math.sin(i / 24 * TAU) * r]); paths.push(a); } return paths; }
function samplePaths(paths, step) { const out = []; for (const p of paths) for (let i = 0; i < p.length - 1; i++) { const [x0, y0] = p[i], [x1, y1] = p[i + 1], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, d / step | 0); for (let k = 0; k < n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]); } return out; }
const MGX = 400, MGY = 200, MGS = .72;
function startMini() { const st = STENCILS[(G.wi + G.round * 3) % STENCILS.length], paths = stencilPaths(st), samp = samplePaths(paths, 5).map(([x, y]) => [MGX + x * MGS, MGY + y * MGS]);
  mg = { st, paths, samp, cov: new Uint8Array(samp.length), ink: [], off: 0, tot: 0, t: 0, T: 60 * 16, done: 0, res: null, sweat: [], down: false, lx: 0, ly: 0, mx: MGX, my: MGY };
  mode = "mini"; mOn = false; bubble = null; setTimeout(() => sayC(LINES_D.angst, 3), 500); }
function miniInk(x, y) { const m = mg; if (m.done) return; const segs = m.down ? Math.max(1, Math.hypot(x - m.lx, y - m.ly) / 3 | 0) : 1;
  for (let s = 1; s <= segs; s++) { const px = m.down ? m.lx + (x - m.lx) * s / segs : x, py = m.down ? m.ly + (y - m.ly) * s / segs : y; let near = 1e9;
    for (let i = 0; i < m.samp.length; i++) { const d = Math.hypot(m.samp[i][0] - px, m.samp[i][1] - py); if (d < near) near = d; if (d < 9) m.cov[i] = 1; }
    m.tot++; if (near > 15) m.off++; }
  if (m.down) m.ink.push([m.lx, m.ly, x, y]); m.lx = x; m.ly = y; m.mx = x; m.my = y; m.down = true; if (frame % 6 === 0) sBuzz(); }
function miniFinish() { const m = mg; if (m.done) return; m.done = 1; let c2 = 0; for (const v of m.cov) c2 += v; const acc = c2 / m.cov.length, bad = m.tot ? m.off / m.tot : 0, sc = Math.max(0, Math.min(100, Math.round(acc * 100 - bad * 45)));
  const stars = sc >= 80 ? 3 : sc >= 55 ? 2 : sc >= 25 ? 1 : 0, tip = stars * 10 + Math.round(sc / 10); m.res = { sc, stars, tip }; G.coins += tip; G.tips += tip; G.score += sc * 20;
  if (stars >= 2) { sPower(); setTimeout(() => sayC(LINES_D.lache, 3), 300); } else { sHurt(); setTimeout(() => sayC(LINES_D.dumm, 3), 300); } }
function miniNext() { G.wi++; if (G.wi >= WORLDS.length) { G.wi = 0; G.round++; } if (G.hearts < 3) G.hearts++; startWorld(); startMusic(); }
// ---------- Update
function overlapP(x, y, w, h) { return P.x + 12 > x - w / 2 && P.x - 12 < x + w / 2 && P.y > y - h && P.y - 80 < y; }
function update() { frame++;
  if (mode === "title" || mode === "over") { overT++; cam += 1.2; return; }
  if (mode === "mini") { const m = mg; if (!m.done) { m.t++; if (m.t >= m.T) miniFinish(); if (m.t % 40 === 0) m.sweat.push({ x: 640 + Math.random() * 40, y: 70, vy: 0, life: 70 }); } for (const s of m.sweat) { s.vy += .15; s.y += s.vy; s.life--; } m.sweat = m.sweat.filter(s => s.life > 0); return; }
  if (paused) return;
  if (banner && banner.t > 0) banner.t--; if (tutT > 0) tutT--; if (shakeT > 0) shakeT--;
  for (const f of fx) { f.life--; if (f.vx !== undefined) { f.x += f.vx; f.y += f.vy; f.vy += .3; } if (f.t === "heart" || f.t === "pts") f.y -= .8; } fx = fx.filter(f => f.life > 0);
  // Spieler
  if (P.dead) { P.vy += GRAV; P.y += P.vy; P.dead++; if (P.dead > 110) { mode = "over"; overT = 0; G.rec = G.score > best; if (G.rec) { best = G.score; saveBest(); } } return; }
  const acc = P.on ? .7 : .45, max = 4.4; if (keys.l) { P.vx -= acc; P.dir = -1; } if (keys.r) { P.vx += acc; P.dir = 1; } if (!keys.l && !keys.r) P.vx *= P.on ? .78 : .95; P.vx = Math.max(-max, Math.min(max, P.vx));
  if (P.jb > 0) P.jb--; if (P.coy > 0) P.coy--; if (P.jb > 0 && (P.on || P.coy > 0)) { P.vy = -10.9; P.on = false; P.coy = 0; P.jb = 0; sJump(); }
  P.vy += keys.j && P.vy < 0 ? GRAV * .62 : GRAV; P.vy = Math.min(P.vy, 13);
  const oy = P.y; P.x += P.vx; P.y += P.vy; const wasOn = P.on; P.on = false;
  if (P.vy >= 0) { for (const p of L.plats) if (P.x + 10 > p.x && P.x - 10 < p.x + p.w && oy <= p.y + .5 && P.y >= p.y) { P.y = p.y; P.vy = 0; P.on = true; }
    if (!P.on && oy <= GY + .5 && P.y >= GY && groundAt(P.x)) { P.y = GY; P.vy = 0; P.on = true; } }
  if (wasOn && !P.on && P.vy >= 0) P.coy = 7; if (P.on) P.runT += Math.abs(P.vx) * .09;
  const lockL = boss ? L.arena + 20 : cam + 14; P.x = Math.max(lockL, P.x); if (boss) P.x = Math.min(L.arena + 780, P.x);
  if (P.y > 470) { hurt(); if (G.hearts > 0 && !P.dead) { let sx = P.x; while (!groundAt(sx) && sx > 0) sx -= 20; P.x = sx - 30; P.y = GY - 100; P.vy = 0; P.vx = 0; } }
  if (P.inv > 0) P.inv--; if (P.cd > 0) P.cd--; if (P.shootT > 0) P.shootT--; if (keys.f) shoot();
  // Kamera
  const tc = boss ? L.arena : Math.max(0, P.x - 300); cam += (tc - cam) * (boss ? .08 : .2); if (!boss && cam > L.arena) cam = L.arena;
  if (!boss && P.x > L.arena + 240) spawnBoss();
  // Schüsse
  for (const s of shots) { s.x += s.vx; s.y += s.vy; s.life--;
    for (const e of L.foes) if (!e.happy && Math.abs(e.x - s.x) < 18 + s.r && s.y > e.y - (e.k === "pigeon" || e.k === "gull" ? 18 : 60) - s.r && s.y < e.y + 10 + s.r) { makeHappy(e); if (!s.big) s.life = 0; }
    if (boss && !boss.happy && s.life > 0) { const b = boss, top = b.k === "moewe" ? b.y - 40 : b.y - 95, bot = b.k === "moewe" ? b.y + 25 : b.y; if (Math.abs(b.x - s.x) < (b.k === "moewe" ? 55 : 28) + s.r && s.y > top && s.y < bot) { bossHit(s.big ? 3 : 1); s.life = 0; for (let i = 0; i < 5; i++) addFx({ t: "ink", x: s.x, y: s.y, vx: (Math.random() - .5) * 5, vy: -Math.random() * 4, life: 24, col: s.col }); } }
    if (s.life <= 0 && !s.done) s.done = 1; }
  shots = shots.filter(s => s.life > 0 && s.x > cam - 40 && s.x < cam + 840);
  // Gegner
  for (const e of L.foes) { if (Math.abs(e.x - P.x) > 900) continue; e.t += .15;
    if (e.happy) { e.ht++; if (e.k === "pigeon" || e.k === "gull") { e.y -= 1.2; e.x -= 1; } else { e.x += .6; } continue; }
    if (e.k === "noerg") { e.x += e.vx; if (e.x < e.lo || e.x > e.hi) { e.vx *= -1; e.x = Math.max(e.lo, Math.min(e.hi, e.x)); } }
    else if (e.k === "spray") { e.cd--; if (e.y >= e.by && e.cd <= 0) { e.vy = -7; e.cd = 50 + Math.random() * 40; e.vx = (P.x < e.x ? -1 : 1) * 1.6; } e.vy = (e.vy || 0) + GRAV; e.y += e.vy; if (e.y >= e.by) { e.y = e.by; e.vy = 0; e.vx = 0; } e.x += e.vx || 0; e.x = Math.max(e.lo, Math.min(e.hi, e.x)); }
    else { e.x += e.vx; e.y = e.by + Math.sin(e.t * .7) * 16; if (e.x < e.lo || e.x > e.hi) e.vx *= -1; e.cd--; if (e.cd <= 0 && Math.abs(e.x - P.x) < 60) { e.cd = 120; ebul.push({ k: "poop", x: e.x, y: e.y + 6, vx: 0, vy: 1, g: .25, life: 120, r: 6 }); } }
    const fl = e.k === "pigeon" || e.k === "gull", h = fl ? 22 : e.k === "spray" ? 42 : 60;
    if (overlapP(e.x, e.y + (fl ? 8 : 0), fl ? 30 : 22, h)) { if (P.vy > 1.5 && P.y < e.y - h + 22) { makeHappy(e); P.vy = keys.j ? -11 : -8; } else hurt(); } }
  L.foes = L.foes.filter(e => !(e.happy && e.ht > 120));
  // gegnerische Geschosse
  for (const b of ebul) { b.vy += b.g || 0; b.x += b.vx; b.y += b.vy; b.life--; if (b.y > GY && b.k !== "blob") b.life = 0; if (Math.abs(b.x - P.x) < 12 + b.r && b.y > P.y - 80 && b.y < P.y) { hurt(); b.life = 0; } }
  ebul = ebul.filter(b => b.life > 0);
  // Sachen
  for (const it of L.items) { if (it.got) continue; if (it.pop) { it.vy += .4; it.y += it.vy; if (it.y > GY - 20) { it.y = GY - 20; it.vy = 0; it.pop = 0; } }
    if (Math.abs(it.x - P.x) < 22 && it.y > P.y - 90 && it.y < P.y + 6) { it.got = 1;
      if (it.k === "coin") { G.coins++; G.score += 10; sCoin(); }
      else if (it.k === "coffee") { if (G.hearts < 3) G.hearts++; G.score += 50; sPower(); addFx({ t: "pts", x: it.x, y: it.y - 20, s: "Kaffee!", life: 50 }); }
      else { ink.k = it.k === "inkR" ? "r" : "b"; ink.ammo = 18; sPower(); addFx({ t: "pts", x: it.x, y: it.y - 20, s: INKS[ink.k].name, life: 70 }); if (Math.random() < .5) sayC(LINES_D.lache, 1); } } }
  updBoss(); }
// ---------- Zeichnen
function txt(s, x, y, size, col = "#fff", al = "center", ol = OL) { c.font = "900 " + size + "px system-ui, Roboto, Arial, sans-serif"; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round"; if (ol) { c.lineWidth = size / 4; c.strokeStyle = ol; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function pill(x, y, w, h, r, fill, ol = OL, lw = 2.5) { rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); if (ol) { c.strokeStyle = ol; c.lineWidth = lw; c.stroke(); } }
function drawFoe(e, sx) { const o = { dir: e.vx < 0 ? -1 : 1, t: e.t * 3, happy: e.happy }; c.save(); if (e.happy && e.ht > 80) c.globalAlpha = Math.max(0, 1 - (e.ht - 80) / 40);
  if (e.k === "noerg") drawNoergler(c, sx, e.y, 1.6, o); else if (e.k === "spray") drawSpray(c, sx, e.y, 1.5, { t: 0, happy: e.happy }); else if (e.k === "gull") drawPigeon(c, sx, e.y, 2, { ...o, col: "#f4f4f4", col2: "#c8ccd4" }); else drawPigeon(c, sx, e.y, 2, o);
  c.restore(); }
function drawPlayerC() { if (P.inv > 0 && !P.dead && (P.inv >> 2) % 2) return; const sx = P.x - cam;
  const pose = P.dead ? "jump" : !P.on ? "jump" : Math.abs(P.vx) > .6 ? "run" : "stand";
  if (P.dead) { c.save(); c.translate(sx, P.y - 40); c.rotate(P.dead * .05); drawKonrad(c, 0, 40, KS, { pose: "jump", dir: P.dir, noShadow: 1, mad: 1 }); c.restore(); return; }
  drawKonrad(c, sx, P.y, KS, { pose, t: P.runT, dir: P.dir, shoot: P.shootT > 0 || keys.f, buzz: P.shootT > 0, noShadow: !P.on, laugh: boss && boss.happy }); }
function drawWorldC() { const w = L.wi; drawBG(c, w, cam);
  for (const s of L.ground) { const x0 = s.x - cam; if (x0 > 820 || x0 + s.w < -20) continue; drawGroundW(c, w, Math.max(-20, x0), GY, Math.min(x0 + s.w, 820) - Math.max(-20, x0) + (x0 + s.w > 820 ? 0 : 0)); }
  if (cam < 260) { if (w === 0) drawStudio(c, 20 - cam, GY); }
  // Boss-Tor
  { const ax = L.arena - cam; if (ax > -40 && ax < 840) { c.fillStyle = "rgba(255,60,90,.25)"; c.fillRect(ax - 6, 0, 6, GY); } }
  for (const p of L.plats) { const x0 = p.x - cam; if (x0 > 820 || x0 + p.w < -20) continue; drawPlat(c, w, x0, p.y, p.w, p.h); }
  for (const it of L.items) { if (it.got) continue; const x0 = it.x - cam; if (x0 < -30 || x0 > 830) continue;
    if (it.k === "coin") drawCoinE(c, x0, it.y, 1.8); else if (it.k === "coffee") drawCoffee(c, x0, it.y, 1.8); else drawInkBottle(c, x0, it.y + 8, 2, it.k === "inkR" ? INKS.r.col : INKS.b.col); } }
function drawBossC() { const b = boss; if (!b) return; const sx = b.x - cam; c.save(); if (b.hit > 0) c.globalAlpha = .6;
  const o = { dir: b.dir, t: b.t * .25, happy: b.happy, throw: b.throwT > 0 ? 1 : 0, shoot: b.shoot > 0 };
  if (b.k === "amt") drawAmt(c, sx, b.y, 1.7, o); else if (b.k === "toni") drawToni(c, sx, b.y, 1.7, o); else drawPigeon(c, sx, b.y, 4.6, { dir: b.vx < 0 ? -1 : 1, t: b.t * .25, col: "#f4f4f4", col2: "#b8bcc8", happy: b.happy });
  c.restore();
  if (b.st === "fight" && !b.happy) { pill(250, 336, 300, 22, 11, "rgba(0,0,0,.6)", null); rr(c, 254, 340, 292 * Math.max(0, b.hp) / b.max, 14, 7); c.fillStyle = "#e0202e"; c.fill(); txt(WORLDS[G.wi].bossName, 400, 347, 12, "#fff", "center", null); } }
function drawFxC() { for (const f of fx) { const x = f.x - cam;
  if (f.t === "ink") { c.fillStyle = f.col; ell(c, x, f.y, 3.4, 3); c.fill(); }
  else if (f.t === "heart") { c.globalAlpha = Math.min(1, f.life / 30); heartPath(c, x, f.y, f.big ? 5 : 2.6); c.fillStyle = "#e0202e"; c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; }
  else if (f.t === "pts") { c.globalAlpha = Math.min(1, f.life / 25); txt(f.s, x, f.y, 16, "#ffe45a"); c.globalAlpha = 1; } }
  for (const s of shots) { const x = s.x - cam; if (s.big) { ell(c, x, s.y, s.r, s.r * .8); c.fillStyle = s.col; c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke(); ell(c, x - 4, s.y - 4, 4, 3); c.fillStyle = "rgba(255,255,255,.4)"; c.fill(); }
    else { c.save(); c.translate(x, s.y); c.rotate(Math.atan2(s.vy, s.vx)); ell(c, 0, 0, 8, 5.4); c.fillStyle = s.col; c.fill(); ell(c, -8, 0, 4, 3); c.fill(); ell(c, -14, 0, 2.2, 1.8); c.fill(); ell(c, 1, -2, 2.4, 1.2); c.fillStyle = "rgba(255,255,255,.5)"; c.fill(); c.restore(); } }
  for (const b of ebul) { const x = b.x - cam; if (b.k === "paper") drawPaper(c, x, b.y, b.life * .2); else if (b.k === "poop") drawPoop(c, x, b.y); else drawBlob(c, x, b.y, b.col); } }
function drawBubbleC() { if (!bubble) return; bubble.t--; if (bubble.t <= 0) { bubble = null; return; }
  c.font = "900 15px system-ui, Arial"; const w = Math.min(560, c.measureText(bubble.txt).width + 28), x = Math.max(10, Math.min(W - w - 10, (mode === "play" ? P.x - cam : mode === "mini" ? 20 + w / 2 : 400) - w / 2)), y = mode === "play" ? Math.max(56, P.y - 170) : mode === "mini" ? 322 : 20;
  pill(x, y, w, 34, 14, "#fff"); txt(bubble.txt, x + w / 2, y + 17, 15, OL, "center", null); }
// Steuerknöpfe
const BTN = { l: [56, 322, 36], r: [146, 322, 36], j: [744, 310, 42], f: [650, 322, 36] };
function drawPad() { for (const [k, [x, y, r]] of Object.entries(BTN)) { ell(c, x, y, r, r); c.fillStyle = keys[k] ? "rgba(255,255,255,.4)" : "rgba(255,255,255,.1)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 2.5; c.stroke();
  if (k === "l" || k === "r") { c.fillStyle = "#fff"; c.beginPath(); const d = k === "l" ? -1 : 1; c.moveTo(x + d * 14, y); c.lineTo(x - d * 9, y - 14); c.lineTo(x - d * 9, y + 14); c.closePath(); c.fill(); }
  else if (k === "j") txt("⬆", x, y + 1, 30, "#fff", "center", null); else drawMachine(c, x - 8, y + 4, 1.9, -.2, keys.f); } }
function drawHUDC() { for (let i = 0; i < 3; i++) drawHeartHUD(c, 26 + i * 34, 24, i < G.hearts);
  pill(116, 8, 104, 32, 16, "rgba(0,0,0,.5)", null); drawCoinE(c, 134, 24, 1.6); txt("" + G.coins, 176, 25, 17, "#ffe45a", "center", null);
  pill(228, 8, 150, 32, 16, "rgba(0,0,0,.5)", null); ell(c, 248, 24, 9, 9); c.fillStyle = INKS[ink.k].col; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke(); txt(ink.k === "k" ? "Tinte ∞" : "Tinte " + ink.ammo, 312, 25, 14, "#fff", "center", null);
  pill(560, 8, 170, 32, 16, "rgba(0,0,0,.5)", null); txt("Punkte " + G.score, 645, 25, 15, "#fff", "center", null);
  pill(W - 52, 6, 42, 38, 12, "rgba(255,255,255,.85)"); txt("II", W - 31, 26, 15, OL, "center", null);
  drawPad();
  if (banner && banner.t > 0) { c.globalAlpha = Math.min(1, banner.t / 30); pill(250, 96, 300, 80, 20, "rgba(10,6,20,.75)", null); txt(banner.a, 400, 120, 20, "#ff5a7a"); txt(banner.b, 400, 152, 28, "#fff"); c.globalAlpha = 1; }
  if (tutT > 0 && (!banner || banner.t <= 0)) { c.globalAlpha = Math.min(1, tutT / 40); pill(180, 52, 440, 66, 18, "rgba(10,6,20,.7)", null); txt("◀ ▶ laufen   ⬆ springen", 400, 72, 16, "#fff", "center", null); txt("Maschine = Tinte schießen. Getroffene werden friedlich!", 400, 98, 14, "#ffe45a", "center", null); c.globalAlpha = 1; }
  drawBubbleC();
  if (paused) { c.fillStyle = "rgba(10,6,20,.75)"; c.fillRect(0, 0, W, H); txt("Pause", 400, 80, 46); ["▶ Weiter", "↺ Neu starten", "⌂ Startbild"].forEach((l, i) => { pill(290, 120 + i * 58, 220, 46, 23, "#fff"); txt(l, 400, 144 + i * 58, 20, OL, "center", null); }); } }
function drawMini() { const m = mg; drawBG(c, G.wi, 0); c.fillStyle = "rgba(10,6,20,.55)"; c.fillRect(0, 0, W, H);
  // Arm des Kunden quer über den Bildschirm
  c.save(); c.beginPath(); c.moveTo(-20, 92); c.quadraticCurveTo(400, 70, 700, 110); c.quadraticCurveTo(790, 120, 820, 140); c.lineTo(820, 300); c.quadraticCurveTo(760, 300, 700, 296); c.quadraticCurveTo(400, 330, -20, 318); c.closePath();
  c.fillStyle = lgr(c, 0, 80, 0, 320, ["#f8d8b8", "#f0c8a0", "#d8a880"]); c.fill(); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.clip();
  c.fillStyle = "rgba(255,255,255,.18)"; ell(c, 400, 120, 360, 18); c.fill(); c.strokeStyle = "rgba(160,110,80,.3)"; c.lineWidth = 1; for (let i = 0; i < 40; i++) { const x = hash(i, 4) * 800, y = 110 + hash(i, 5) * 190; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y - 4); c.stroke(); }
  // Vorlage (lila Pause)
  c.strokeStyle = "rgba(110,60,200,.7)"; c.lineWidth = 3; c.setLineDash([7, 6]); c.lineJoin = "round"; c.lineCap = "round"; for (const p of m.paths) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(MGX + x * MGS, MGY + y * MGS) : c.moveTo(MGX + x * MGS, MGY + y * MGS)); c.stroke(); } c.setLineDash([]);
  if (m.st.word) { c.font = "900 30px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.strokeStyle = "rgba(110,60,200,.55)"; c.lineWidth = 1.4; c.strokeText(m.st.word, MGX, MGY - 4); }
  // Tinte
  c.strokeStyle = "#141420"; c.lineWidth = 5; c.lineCap = "round"; for (const [a, b, x, y] of m.ink) { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); }
  c.restore();
  if (m.done && m.res && m.st.word) txt(m.st.word, MGX, MGY - 4, 24, "#c81e2c", "center", null);
  // Maschine an der Fingerposition
  if (!m.done) { drawMachine(c, m.mx - 12 * 2.4, m.my + 2, 2.4, 0, m.down); }
  // Kunde schwitzt (oben rechts)
  pill(610, 8, 180, 64, 16, "rgba(255,255,255,.92)"); ell(c, 646, 40, 22, 24); c.fillStyle = "#f0c8a8"; c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke();
  const scared = !m.done || (m.res && m.res.stars < 2); c.fillStyle = OL; for (const d of [-8, 8]) { ell(c, 646 + d, 36, scared ? 3.4 : 2, scared ? 4 : 2); c.fill(); }
  c.beginPath(); if (scared) ell(c, 646, 52, 5, 6); else { c.arc(646, 48, 7, 0, PI); } c.lineWidth = 2; if (scared) c.fill(); else c.stroke();
  for (const s of m.sweat) { c.fillStyle = "rgba(120,190,255,.9)"; c.beginPath(); c.moveTo(s.x, s.y - 6); c.quadraticCurveTo(s.x + 4, s.y, s.x, s.y + 3); c.quadraticCurveTo(s.x - 4, s.y, s.x, s.y - 6); c.fill(); }
  txt(m.done ? (m.res.stars >= 2 ? "Geil, danke!" : "Aua...") : "Bitte nicht wehtun!", 730, 40, 10.5, OL, "center", null);
  // Kopfzeile
  pill(10, 8, 330, 64, 16, "rgba(10,6,20,.75)", null); txt("Tattoo: " + m.st.name, 175, 28, 18, "#fff"); txt("Fahr die lila Linie mit dem Finger nach!", 175, 54, 13, "#ffe45a", "center", null);
  if (!m.done) { const k = 1 - m.t / m.T; rr(c, 350, 18, 240, 16, 8); c.fillStyle = "rgba(0,0,0,.5)"; c.fill(); rr(c, 352, 20, 236 * k, 12, 6); c.fillStyle = k > .3 ? "#7ad04a" : "#e0202e"; c.fill(); pill(660, 318, 128, 44, 22, lgr(c, 0, 318, 0, 362, ["#7ad04a", "#3a9a2a"])); txt("Fertig ✓", 724, 340, 18, "#fff"); }
  else { pill(230, 110, 340, 170, 22, "rgba(255,255,255,.96)"); txt(["Oje...", "Geht so", "Gut!", "Meisterwerk!"][m.res.stars], 400, 140, 28, "#c81e2c", "center", null);
    for (let i = 0; i < 3; i++) { star5(c, 340 + i * 60, 184, 22, 9, -PI / 2); c.fillStyle = i < m.res.stars ? "#ffc82a" : "#ddd"; c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke(); }
    txt("Genauigkeit " + m.res.sc + " %   ·   Trinkgeld +" + m.res.tip + " €", 400, 226, 15, OL, "center", null); pill(320, 244, 160, 30, 15, lgr(c, 0, 244, 0, 274, ["#7ad04a", "#3a9a2a"])); txt("Weiter ▶", 400, 259, 16, "#fff"); }
  drawBubbleC(); }
function drawLogo(y) { c.save(); c.translate(400, y); c.rotate(-.03); c.shadowColor = "#ff3a5a"; c.shadowBlur = 24; txt("CONRAD INK", 0, 0, 58, "#ff5a7a", "center", "#2a0a14"); c.shadowBlur = 0; c.restore(); txt("Der Tätowierer räumt den Kiez auf", 400, y + 44, 16, "#fff"); }
function drawTitle() { drawBG(c, 0, cam); drawGround(c, 0, GY, 800); c.fillStyle = "rgba(10,6,20,.35)"; c.fillRect(0, 0, W, H);
  drawLogo(70);
  drawKonrad(c, 150, GY, 2.2, { pose: "stand", buzz: frame % 90 < 30, laugh: frame % 240 > 200 });
  drawNoergler(c, 600, GY, 1.9, { dir: -1, t: frame * .1 }); drawSpray(c, 680, GY, 1.8, { t: frame * .06 }); drawPigeon(c, 720, 170 + Math.sin(frame * .05) * 10, 2.2, { dir: -1, t: frame * .2 });
  pill(305, 190, 190, 56, 28, lgr(c, 0, 190, 0, 246, ["#ff5a7a", "#c81e4c"])); txt("▶ Los geht's!", 400, 218, 22, "#fff");
  txt("Rekord: " + best, 400, 270, 17, "#ffe45a"); if (window.APPVER) txt("Version " + APPVER, 60, 356, 11, "rgba(255,255,255,.6)", "center", null);
  pill(W - 56, 8, 44, 44, 12, "#fff"); txt(musicOn ? "♫" : "✕", W - 34, 31, 18, OL, "center", null);
  drawBubbleC(); }
function drawOver() { drawBG(c, G.wi, cam); c.fillStyle = "rgba(10,6,20,.6)"; c.fillRect(0, 0, W, H);
  drawKonrad(c, 190, 320, 2.4, { pose: "stand", mad: 1 });
  pill(380, 50, 360, 220, 22, "rgba(255,255,255,.95)"); txt("FEIERABEND!", 560, 84, 30, "#c81e2c", "center", null);
  txt("Welt " + (G.wi + 1) + (G.round ? " · Runde " + (G.round + 1) : ""), 560, 122, 18, OL, "center", null); txt("Trinkgeld: " + G.coins + " €", 560, 152, 18, OL, "center", null);
  txt("Punkte: " + G.score, 560, 190, 26, "#2a5ad8", "center", null); txt(G.rec ? "★ NEUER REKORD! ★" : "Rekord: " + best, 560, 230, 18, G.rec ? "#e0a010" : OL, "center", null);
  if (overT > 40) { pill(400, 290, 170, 50, 25, lgr(c, 0, 290, 0, 340, ["#ff5a7a", "#c81e4c"])); txt("↺ Nochmal", 485, 315, 18, "#fff"); pill(582, 290, 150, 50, 25, "#fff"); txt("⌂ Start", 657, 315, 18, OL, "center", null); }
  drawBubbleC(); }
function render() { c.setTransform(D, 0, 0, D, 0, 0); c.imageSmoothingEnabled = true;
  if (mode === "title") { drawTitle(); return; } if (mode === "over") { drawOver(); return; } if (mode === "mini") { drawMini(); return; }
  c.save(); if (shakeT > 0) c.translate((Math.random() - .5) * shakeT, (Math.random() - .5) * shakeT);
  drawWorldC(); for (const e of L.foes) { const sx = e.x - cam; if (sx > -60 && sx < 860) drawFoe(e, sx); } drawBossC(); drawPlayerC(); drawFxC();
  c.restore(); drawHUDC(); }
// ---------- Eingabe
const ptr = new Map();
function stageXY(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
function btnAt(x, y) { if (y < 200) return null; if (x < 220) return x < 111 ? "l" : "r"; if (x > 580) return x > 690 ? "j" : "f"; return null; }
function syncKeys() { keys.l = keys.r = keys.f = false; let j = false; for (const p of ptr.values()) { if (p.b === "j") j = true; else if (p.b) keys[p.b] = true; } if (j && !keys.j) P.jb = 7; keys.j = j; }
cv.addEventListener("pointerdown", e => { ac(); unlockSpeech(); const [x, y] = stageXY(e);
  if (mode === "mini") { if (mg.done) { if (y > 240 && y < 280 && x > 310 && x < 490) miniNext(); return; } if (x > 650 && y > 310) { miniFinish(); return; } ptr.set(e.pointerId, { mini: 1 }); mg.down = false; miniInk(x, y); return; }
  if (mode !== "play" || paused) { tap(x, y); return; } if (x > W - 60 && y < 50) { paused = true; return; }
  ptr.set(e.pointerId, { b: btnAt(x, y) }); syncKeys(); });
cv.addEventListener("pointermove", e => { const p = ptr.get(e.pointerId); if (!p) return; const [x, y] = stageXY(e); if (p.mini) { if (mode === "mini") miniInk(x, y); return; } const b = btnAt(x, y); if (b !== p.b) { p.b = b; syncKeys(); } });
const upP = e => { const p = ptr.get(e.pointerId); ptr.delete(e.pointerId); if (p && p.mini && mg) mg.down = false; syncKeys(); }; cv.addEventListener("pointerup", upP); cv.addEventListener("pointercancel", upP);
const KM = { ArrowLeft: "l", a: "l", ArrowRight: "r", d: "r", ArrowUp: "j", w: "j", " ": "j", x: "f", f: "f", Control: "f" };
addEventListener("keydown", e => { ac(); const k = KM[e.key]; if (mode === "play" && !paused && k) { if (k === "j" && !keys.j) P.jb = 7; keys[k] = true; e.preventDefault(); return; }
  if (e.repeat) return; if (e.key === "Enter") { if (mode === "title") newGame(); else if (mode === "over" && overT > 40) newGame(); else if (mode === "mini" && mg.done) miniNext(); else if (mode === "mini") miniFinish(); } if (e.key === "Escape") window.pjBack(); });
addEventListener("keyup", e => { const k = KM[e.key]; if (k) keys[k] = false; });
function tap(x, y) {
  if (mode === "title") { if (x > W - 64 && y < 60) { musicOn = !musicOn; return; } if (y > 180 && y < 256 && x > 290 && x < 510) { newGame(); return; } if (x < 300 && y > 150) sayC(LINES_D.lache, 2); return; }
  if (mode === "over") { if (overT < 40) return; if (y > 280 && y < 350) { if (x > 395 && x < 575) newGame(); else if (x > 575 && x < 740) mode = "title"; } return; }
  if (paused) { const i = Math.floor((y - 120) / 58); if (x > 290 && x < 510 && i >= 0 && i < 3) { if (i === 0) paused = false; else if (i === 1) { paused = false; newGame(); } else { paused = false; mode = "title"; mOn = true; } } } }
window.pjBack = () => { if (mode === "play" && !paused) { paused = true; return true; } if (paused) { paused = false; mode = "title"; return true; } if (mode === "over" || mode === "mini") { mode = "title"; return true; } return false; };
// ---------- Schleife
let last = performance.now(), acc = 0;
function loop(now) { acc += Math.min(100, now - last); last = now; while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; } musicCI(); render(); requestAnimationFrame(loop); }
mOn = true; requestAnimationFrame(loop);
// Test-Haken
window.__ci = { get G() { return G; }, get P() { return P; }, get L() { return L; }, get mode() { return mode; }, get boss() { return boss; }, get mg() { return mg; }, keys, newGame, startMini, miniInk, miniFinish, miniNext, spawnBoss, step(n) { for (let i = 0; i < n; i++) update(); render(); }, render, set wi(v) { G.wi = v; startWorld(); } };
window.__prev = { drawKonrad, drawKonradHead };
// ---------- App-Update (nur in der Android-App)
(function () { const d = document.createElement("div"); d.id = "upd";
  d.style.cssText = "position:fixed;inset:0;background:rgba(10,6,20,.78);display:none;align-items:center;justify-content:center;z-index:99;font-family:system-ui,Arial";
  d.innerHTML = '<div style="background:#fff;color:#1a1020;border-radius:3vh;padding:4vh 4vw;max-width:70vw;text-align:center;font-size:3.8vh;font-weight:800"><div id="u-txt"></div><div id="u-bar" style="height:3vh;background:#eee;border-radius:2vh;overflow:hidden;margin:3vh 0;display:none"><div id="u-fill" style="height:100%;width:0;background:#e0205a"></div></div><div id="u-row" style="display:flex;gap:3vw;justify-content:center;margin-top:3vh"><button id="u-yes" style="font:900 3.6vh system-ui,Arial;border:.5vh solid #1a1020;border-radius:3vh;padding:1.5vh 4vw;background:#e0205a;color:#fff">Installieren</button><button id="u-no" style="font:900 3.6vh system-ui,Arial;border:.5vh solid #1a1020;border-radius:3vh;padding:1.5vh 4vw;background:#fff;color:#1a1020">Später</button></div></div>';
  document.body.appendChild(d); const q = id => document.getElementById(id);
  const show = (t, bar, btn) => { q("u-txt").textContent = t; q("u-bar").style.display = bar ? "block" : "none"; q("u-row").style.display = btn ? "flex" : "none"; d.style.display = "flex"; };
  window.pjUpdate = (st, x) => { if (st === "neu") show("Neue Version " + x + " ist da! Jetzt installieren?", 0, 1); else if (st === "laedt") { show("Update wird geladen … " + x + " %", 1, 0); q("u-fill").style.width = x + "%"; } else if (st === "installiert") show("Gleich fragt Android: tippe auf „Aktualisieren“.", 1, 0); else if (st === "erlauben") show("Einmalig: „Aus dieser Quelle zulassen“ einschalten, zurück und nochmal „Installieren“ tippen.", 0, 1); else if (st === "fehler") show("Update hat nicht geklappt. Versuch es später nochmal.", 0, 1); };
  q("u-no").onclick = () => { d.style.display = "none"; }; q("u-yes").onclick = () => { if (window.PJ && PJ.installieren) PJ.installieren(); };
  const pb = window.pjBack; window.pjBack = () => { if (d.style.display === "flex") { d.style.display = "none"; return true; } return pb(); };
  try { if (window.PJ && PJ.version) { window.APPVER = PJ.version(); PJ.pruefen(); } } catch (e) { } })();
