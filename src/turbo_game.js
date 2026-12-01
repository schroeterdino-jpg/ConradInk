// ================= Tinten-Turbo (Conrad als Tintenkugel, 16-Bit-Pixelgrafik) =================
{
const LT = {
  start: /*d*/ ["Jetzt wird's schnell!", "Ich steche euch alle weg."],
  hurt: /*d*/ ["Kann das sein, dass du irgendwie dumm bist oder so?"],
  boss: /*d*/ ["Ich mag es, den Angstschweiß zu spüren."],
  lache: /*d*/ ["Hähähähähä!"],
  turbo: /*d*/ ["Tinte marsch!"],
};
const sayT = (k, p = 2) => say(pick(LT[k]), p, "d");
const LW = 400, LH = 185, WY = 300;              // Pixel-Bildschirm und Welthöhe
const LC = document.createElement("canvas"); LC.width = LW; LC.height = LH; const L = LC.getContext("2d");
const PR = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const mkC = (w, h) => { const k = document.createElement("canvas"); k.width = w; k.height = h; return k; };
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const DK = "#14081c";
// ---------- Welten
const WORLDS = [
  { name: "Reeperbahn", sub: "bei Nacht", sky: ["#05051a", "#0a0a24", "#110f30", "#1a143e", "#24184c", "#30195a", "#3e1c64", "#4c206a"], star: 1, moon: 1,
    top: ["#6a6a80", "#9090a8", "#40404e"], body: ["#3a2a5e", "#2c2048"], mort: "#1a1032", ring: ["#b4b4c8", "#8a8aa0"], acc: "#ff4fa8", rain: 1, boss: "amt", bossName: "Ordnungsamt-Otto" },
  { name: "Hafen", sub: "im Abendrot", sky: ["#1c1040", "#2a1450", "#3e1a5e", "#5a2268", "#7a2c6e", "#9c3a6a", "#c04e62", "#e0685a", "#f08a58", "#f8ac5c"], sun: 1,
    top: ["#707080", "#9a9aac", "#46465a"], body: ["#94402e", "#7a3226"], mort: "#4a1a12", ring: ["#c8c8d8", "#9a9aae"], acc: "#ffd23a", water: 1, boss: "toni", bossName: "Billig-Toni" },
  { name: "Fischmarkt", sub: "im Morgengrauen", sky: ["#5a8ad0", "#6e9ad8", "#88aee0", "#a4c2e8", "#c4d2ec", "#e6d4e0", "#f4c8c4", "#f8d0a8"], dawn: 1,
    top: ["#b08050", "#d0a070", "#6a4628"], body: ["#6a7a8c", "#5a687a"], mort: "#3a4656", ring: ["#e0e4ec", "#b0b6c4"], acc: "#3ad0ff", water: 1, fog: 1, boss: "moewe", bossName: "Möwe Molli" },
];
// ---------- Hintergründe (einmal pro Welt vorgezeichnet)
const BG = [];
function makeBG(wi) { const w = WORLDS[wi], sky = mkC(LW, LH), far = mkC(512, LH), mid = mkC(512, LH), g0 = sky.getContext("2d");
  const n = w.sky.length, bh = Math.ceil(150 / n);
  w.sky.forEach((col, i) => { PR(g0, 0, i * bh, LW, bh, col); if (i < n - 1) { g0.fillStyle = w.sky[i + 1]; for (let y = i * bh + bh - 4; y < i * bh + bh; y++) for (let x = (y % 2); x < LW; x += 2) g0.fillRect(x, y, 1, 1); } });
  PR(g0, 0, n * bh, LW, LH, w.sky[n - 1]);
  if (w.star) for (let i = 0; i < 70; i++) { const x = hash(i, 3) * LW | 0, y = hash(i, 7) * 90 | 0; PR(g0, x, y, 1, 1, i % 7 ? "#c8c8ff" : "#fff"); if (i % 13 === 0) { PR(g0, x - 1, y, 3, 1, "#8888c8"); PR(g0, x, y - 1, 1, 3, "#8888c8"); } }
  if (w.moon) { g0.fillStyle = "#fff6d0"; g0.beginPath(); g0.arc(330, 34, 13, 0, 7); g0.fill(); g0.fillStyle = w.sky[1]; g0.beginPath(); g0.arc(336, 30, 11, 0, 7); g0.fill(); }
  if (w.sun) { g0.fillStyle = "#ffe48a"; g0.beginPath(); g0.arc(300, 92, 26, 0, 7); g0.fill(); for (let i = 0; i < 4; i++) PR(g0, 270, 86 + i * 6, 60, 2, w.sky[w.sky.length - 1]); }
  if (w.dawn) { const gr = g0.createRadialGradient(90, 120, 4, 90, 120, 90); gr.addColorStop(0, "rgba(255,240,190,.9)"); gr.addColorStop(1, "rgba(255,220,180,0)"); g0.fillStyle = gr; g0.fillRect(0, 30, 200, 120); g0.fillStyle = "#fff4c8"; g0.beginPath(); g0.arc(90, 122, 14, 0, 7); g0.fill(); }
  // Wolken auf den Himmel
  const cl = (x, y, a, b) => { [[0, 4, 34, 6], [6, 0, 18, 4], [28, 2, 10, 4], [40, 5, 14, 5]].forEach(([p, q, ww, hh]) => PR(g0, x + p, y + q, ww, hh, a)); PR(g0, x, y + 9, 54, 2, b); };
  const cc = wi === 0 ? ["#2a2050", "#1c1640"] : wi === 1 ? ["#f2a0a0", "#c06a80"] : ["#ffffff", "#c8d4ec"];
  cl(30, 40, ...cc); cl(180, 26, ...cc); cl(320, 56, ...cc); cl(250, 70, ...cc);
  // Ferne Ebene
  const g1 = far.getContext("2d"), S = wi === 0 ? "#12102a" : wi === 1 ? "#2a1440" : "#6a7aa0";
  if (w.water) { PR(g1, 0, 112, 512, 30, wi === 1 ? "#3a2a6a" : "#5a88c0"); }
  const crane = (x, h) => { PR(g1, x, 112 - h, 3, h, S); PR(g1, x - 14, 112 - h, 40, 3, S); PR(g1, x + 20, 112 - h + 3, 1, 14, S); PR(g1, x + 18, 112 - h + 17, 5, 4, S); for (let i = 0; i < h; i += 6) PR(g1, x - 1, 112 - h + i, 5, 1, S); };
  if (wi === 0) { for (let i = 0; i < 16; i++) { const x = i * 32, h = 30 + hash(i, 1) * 40 | 0; PR(g1, x, 120 - h, 30, h + 30, S); for (let y = 124 - h; y < 118; y += 5) for (let xx = x + 3; xx < x + 28; xx += 5) if (hash(xx, y) > .7) PR(g1, xx, y, 2, 2, "#ffd36a"); }
    PR(g1, 300, 30, 4, 90, S); PR(g1, 296, 52, 12, 8, S); PR(g1, 298, 22, 1, 8, "#ff3a3a"); PR(g1, 294, 50, 16, 2, "#ff3a5a"); } // Fernsehturm
  if (wi === 1) { crane(30, 62); crane(110, 50); crane(380, 58); crane(460, 44);
    g1.fillStyle = S; g1.beginPath(); g1.moveTo(180, 112); g1.lineTo(180, 84); g1.lineTo(192, 74); g1.lineTo(206, 80); g1.lineTo(220, 72); g1.lineTo(236, 82); g1.lineTo(236, 112); g1.fill(); PR(g1, 180, 92, 56, 20, "#3a1e50"); for (let x = 184; x < 234; x += 6) for (let y = 95; y < 110; y += 5) PR(g1, x, y, 3, 2, (x + y) % 3 ? "#ffd070" : "#3a1e50"); }
  if (wi === 2) { for (const [x, l] of [[40, 90], [260, 120]]) { PR(g1, x, 100, l, 12, "#3a4a6a"); PR(g1, x + 10, 88, l - 30, 12, "#e8ecf4"); PR(g1, x + 20, 76, 16, 12, "#c83a3a"); PR(g1, x + 20, 76, 16, 3, DK); for (let i = 0; i < l - 40; i += 8) PR(g1, x + 14 + i, 92, 4, 3, "#3a4a6a"); }
    crane(200, 50); crane(470, 60); }
  // Mittlere Ebene
  const g2 = mid.getContext("2d");
  if (wi === 0 || wi === 1) { const HC = wi === 0 ? ["#2a1a44", "#22163a", "#32204e"] : ["#4a2050", "#3e1c48", "#562458"], NS = [["BAR", "#3ae8ff"], ["KIEZ", "#ff4fa8"], ["TATTOO", "#ffd23a"], ["HOTEL", "#7aff6a"], ["INK", "#ff6a3a"]];
    for (let i = 0; i < 14; i++) { const x = i * 37, h = 40 + (hash(i, 9) * 26 | 0), col = HC[i % 3]; PR(g2, x, 132 - h, 36, h + 60, col); PR(g2, x, 132 - h, 36, 2, DK); PR(g2, x + 35, 132 - h, 1, h + 60, DK);
      for (let wy = 132 - h + 5; wy < 130; wy += 8) for (let wx = x + 4; wx < x + 32; wx += 8) { const on = hash(wx, wy) > (wi === 0 ? .45 : .55); PR(g2, wx, wy, 4, 5, on ? "#ffd36a" : "#1a0e28"); if (on) PR(g2, wx, wy, 4, 1, "#fff2b0"); }
      if (i % 2 === 0) { const [t, nc] = NS[(i / 2) % NS.length]; const sw = t.length * 5 + 4; PR(g2, x + 2, 132 - h + 8, sw, 9, DK); g2.fillStyle = nc; g2.font = "bold 7px monospace"; g2.textBaseline = "top"; g2.fillText(t, x + 4, 132 - h + 9); } } }
  if (wi === 2) { for (let i = 0; i < 4; i++) { const x = i * 128; PR(g2, x + 4, 70, 120, 70, "#8a4a3a"); PR(g2, x + 4, 70, 120, 3, DK); for (let a = 0; a < 5; a++) { const ax = x + 12 + a * 23; PR(g2, ax, 86, 14, 30, "#3a2a4a"); g2.fillStyle = "#8a4a3a"; g2.beginPath(); g2.arc(ax + 7, 86, 7, PI, TAU); g2.fill(); PR(g2, ax + 2, 90, 10, 22, "#9ab8d8"); PR(g2, ax + 6, 90, 1, 22, "#3a2a4a"); }
      g2.fillStyle = "#5a2a24"; g2.beginPath(); g2.moveTo(x, 72); g2.lineTo(x + 64, 50); g2.lineTo(x + 128, 72); g2.fill(); PR(g2, x + 56, 40, 16, 14, "#e8ecf4"); PR(g2, x + 62, 42, 4, 4, DK); }
    for (let i = 0; i < 8; i++) { const x = i * 64 + 10, cols = ["#e02a3a", "#2a8ae0", "#30b050", "#ffb020"]; for (let k = 0; k < 8; k++) PR(g2, x + k * 5, 118, 5, 6, k % 2 ? "#fff" : cols[i % 4]); PR(g2, x, 124, 40, 16, "#7a5a3a"); PR(g2, x + 2, 124, 1, 16, DK); PR(g2, x + 37, 124, 1, 16, DK); } }
  BG[wi] = { sky, far, mid }; }
// ---------- Level-Bau
const LVLEN = 11000;
let LV = null;
function buildLevel(wi) {
  const V = { wi, H: new Float32Array(LVLEN).fill(NaN), drops: [], mons: [], springs: [], pads: [], loops: [], plats: [], foes: [], cps: [], deco: [], fg: [], len: 0, bx: 0, by: 150 };
  let x = 0, y = 150, seed = wi * 97 + 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const seg = (len, y1) => { y1 = clamp(y1, 80, 170); for (let i = 0; i < len; i++) { const k = i / len; V.H[x + i] = y + (y1 - y) * (1 - Math.cos(k * PI)) / 2; } x += len; y = y1; };
  const flat = len => seg(len, y), gap = len => { x += len; };
  const line = (x0, n, yy, dx = 16) => { for (let i = 0; i < n; i++) V.drops.push({ x: x0 + i * dx, y: yy }); };
  const arc = (x0, w, yy, h, n) => { for (let i = 0; i < n; i++) { const k = i / (n - 1); V.drops.push({ x: x0 + k * w, y: yy - Math.sin(k * PI) * h }); } };
  const gy = xx => V.H[xx | 0];
  const foe = (type, xx, extra = {}) => V.foes.push(Object.assign({ type, x: xx, y: type === "pigeon" ? gy(xx) - 50 : gy(xx), y0: gy(xx) - 50, dir: -1, t: R() * 9, hp: 1 }, extra));
  const mon = (xx, kind) => V.mons.push({ x: xx, y: gy(xx), kind });
  const C = {
    start() { flat(360); line(180, 6, y - 14); },
    run() { const x0 = x; flat(240); line(x0 + 40, 8, y - 14); if (R() < .5) foe("noergler", x0 + 190); },
    hill() { const x0 = x; seg(130, y - 44); flat(70); seg(130, y + 44); arc(x0 + 100, 140, y - 60, 20, 7); if (R() < .6) foe("noergler", x0 + 170); },
    valley() { const x0 = x; seg(120, y + 30); flat(60); seg(120, y - 30); line(x0 + 120, 4, y + 16); },
    loop() { const x0 = x; V.pads.push({ x: x0 + 40 }); flat(120); const r = 44, cx = x + 60; V.loops.push({ cx, cy: y - r, r }); flat(180); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; V.drops.push({ x: cx + Math.sin(a) * (r - 14), y: y - r + Math.cos(a) * (r - 14) }); } },
    gap() { flat(90); const x0 = x; gap(100 + (R() * 30 | 0)); arc(x0 - 20, x - x0 + 40, y - 20, 40, 7); flat(80); },
    gapPlat() { flat(80); const x0 = x; gap(200); V.plats.push({ x: x0 + 34, y: y - 12, w: 136, mv: wi > 0 && R() < .5 ? 1 : 0, ph: R() * 6, amp: 12 }); line(x0 + 50, 6, y - 28); flat(90); },
    spring() { const x0 = x; flat(300); V.springs.push({ x: x0 + 60, y: y, kind: "up", pow: 9 }); V.plats.push({ x: x0 + 90, y: y - 88, w: 170, mv: 0 }); line(x0 + 104, 9, y - 102); mon(x0 + 240, R() < .5 ? "shield" : "drops"); V.mons[V.mons.length - 1].y = y - 88; },
    ramp() { const x0 = x; V.pads.push({ x: x0 + 10 }); flat(40); seg(90, y - 34); const x1 = x; gap(160); arc(x1, 160, y - 40, 40, 8); y = y + 20; flat(120); },
    foes() { const x0 = x; flat(320); foe("noergler", x0 + 120); foe(R() < .5 ? "spray" : "noergler", x0 + 250); foe("pigeon", x0 + 300); line(x0 + 30, 5, y - 40, 14); },
    mons() { const x0 = x; flat(240); mon(x0 + 80, "drops"); mon(x0 + 150, ["shield", "shoes", "drops", "life"][R() * 4 | 0]); },
    boost() { const x0 = x; V.pads.push({ x: x0 + 20 }); flat(60); seg(200, y + 36); flat(80); seg(140, y - 36); line(x0 + 80, 10, y + 10, 20); },
    stairs() { for (let i = 0; i < 3; i++) { flat(60); seg(50, y - 18); } line(x - 200, 6, y - 30, 26); for (let i = 0; i < 3; i++) { flat(40); seg(40, y + 18); } },
    diag() { const x0 = x; flat(112); V.springs.push({ x: x0 + 100, y, kind: "diag", pow: 7.5 }); gap(280); arc(x0 + 120, 280, y - 30, 70, 9); flat(120); },
    cp() { const x0 = x; flat(140); V.cps.push({ x: x0 + 70, y, on: false }); },
  };
  const order = [
    ["start", "run", "hill", "loop", "gap", "foes", "cp", "spring", "mons", "valley", "boost", "loop", "gapPlat", "cp", "ramp", "foes", "stairs", "loop", "diag", "hill", "run"],
    ["start", "run", "loop", "foes", "gapPlat", "cp", "ramp", "hill", "spring", "mons", "foes", "loop", "cp", "diag", "valley", "gap", "boost", "loop", "stairs", "foes", "gapPlat", "run"],
    ["start", "hill", "loop", "gapPlat", "foes", "cp", "diag", "spring", "mons", "ramp", "loop", "foes", "cp", "gapPlat", "stairs", "boost", "loop", "diag", "foes", "gap", "hill", "run"],
  ][wi];
  V.ck = []; for (const k of order) { V.ck.push([k, x]); C[k](); }
  // Gegner an die Welt anpassen
  if (wi === 2) V.foes.forEach((f, i) => { if (f.type === "noergler" && i % 2) f.type = "amtling"; });
  // Boss-Arena
  seg(80, 150); V.bx = x + 40; V.by = 150; flat(460); V.len = x; for (let i = x; i < LVLEN; i++) V.H[i] = NaN;
  // Deko (hinter Conrad, gehört zum Boden-Bild)
  for (let xx = 200; xx < V.bx - 100; xx += 230 + (hash(xx, wi) * 120 | 0)) if (!isNaN(V.H[xx]) && !isNaN(V.H[xx + 20])) V.deco.push({ x: xx, k: (xx / 230 | 0) % 4 });
  for (let xx = 300; xx < V.len; xx += 520 + (hash(xx, 5) * 300 | 0)) V.fg.push({ x: xx, k: (xx / 37 | 0) % 2 });
  V.tiles = renderTerrain(V); return V; }
// ---------- Boden vorzeichnen (in Kacheln)
const TILE = 1024;
function renderTerrain(V) { const w = WORLDS[V.wi], tiles = [];
  const pt = mkC(16, 16), pg = pt.getContext("2d"); PR(pg, 0, 0, 16, 16, w.body[0]); PR(pg, 8, 0, 8, 8, w.body[1]); PR(pg, 0, 8, 8, 8, w.body[1]); PR(pg, 0, 0, 16, 1, w.mort); PR(pg, 0, 8, 16, 1, w.mort); PR(pg, 0, 0, 1, 8, w.mort); PR(pg, 8, 8, 1, 8, w.mort);
  PR(pg, 2, 2, 2, 1, "rgba(255,255,255,.12)"); PR(pg, 10, 10, 2, 1, "rgba(255,255,255,.12)");
  for (let t0 = 0; t0 < V.len + 400; t0 += TILE) { const k = mkC(TILE, WY), g = k.getContext("2d"), pat = g.createPattern(pt, "repeat");
    // Deko hinter dem Boden
    for (const d of V.deco) { const dx = d.x - t0; if (dx < -40 || dx > TILE + 40) continue; const gy = V.H[d.x] | 0; drawDeco(g, dx, gy, d.k, V.wi); }
    // Loopings
    for (const lp of V.loops) { if (lp.cx - t0 < -80 || lp.cx - t0 > TILE + 80) continue; drawRing(g, lp.cx - t0, lp.cy, lp.r, w); }
    for (let i = 0; i < TILE; i++) { const wx = t0 + i, h = V.H[wx]; if (isNaN(h)) continue; const y = h | 0;
      g.fillStyle = pat; g.fillRect(i, y + 9, 1, WY - y - 9);
      const a = (wx % 6), edgeL = isNaN(V.H[wx - 1]), edgeR = isNaN(V.H[wx + 1]);
      PR(g, i, y, 1, 9, w.top[0]); if (a < 3) PR(g, i, y + 2, 1, 3, w.top[1]); if (a === 5) PR(g, i, y + 6, 1, 2, w.top[2]); if ((wx >> 2) % 5 === 0) PR(g, i, y + 4, 1, 1, w.top[2]);
      PR(g, i, y, 1, 1, DK); PR(g, i, y + 9, 1, 1, DK); if (edgeL || edgeR) PR(g, i, y, 1, WY - y, DK); }
    // Tiefe: unten dunkler
    g.globalCompositeOperation = "source-atop"; const gr = g.createLinearGradient(0, 120, 0, WY); gr.addColorStop(0, "rgba(10,4,20,0)"); gr.addColorStop(1, "rgba(10,4,20,.7)"); g.fillStyle = gr; g.fillRect(0, 0, TILE, WY); g.globalCompositeOperation = "source-over";
    tiles.push(k); }
  return tiles; }
function drawRing(g, cx, cy, r, w) { const TW = 12;
  for (let a = 0; a < TAU; a += .008) { const ca = Math.sin(a), sa = Math.cos(a); for (let q = 0; q < TW; q++) { const rr2 = r + q, x = cx + ca * rr2, y = cy + sa * rr2, t = q / TW;
    let col = t < .1 || t > .9 ? DK : t < .4 ? w.ring[0] : w.ring[1]; if (t > .45 && t < .55 && ((a * 40) | 0) % 2 === 0) col = w.acc; if (t > .7 && t < .8) col = "rgba(0,0,0,.25)"; g.fillStyle = col; g.fillRect(x | 0, y | 0, 1, 1); } }
  // Pfeiler unter dem Ring
  PR(g, cx - 4, cy + r + 8, 8, 30, DK); PR(g, cx - 3, cy + r + 8, 6, 30, w.ring[1]); }
function drawDeco(g, x, gy, k, wi) {
  if (k === 0) { PR(g, x, gy - 40, 2, 40, DK); PR(g, x - 4, gy - 42, 10, 4, DK); PR(g, x - 3, gy - 39, 8, 2, "#fff2a0"); g.fillStyle = "rgba(255,240,160,.16)"; g.beginPath(); g.moveTo(x - 3, gy - 37); g.lineTo(x - 14, gy); g.lineTo(x + 16, gy); g.lineTo(x + 5, gy - 37); g.fill(); }
  else if (k === 1) { const t = ["KIEZ", "HAFEN", "FISCH"][wi]; PR(g, x, gy - 34, 32, 14, DK); PR(g, x + 1, gy - 33, 30, 12, ["#e0202e", "#2a6ae0", "#30a050"][wi]); g.fillStyle = "#fff"; g.font = "bold 7px monospace"; g.textBaseline = "top"; g.fillText(t, x + 3, gy - 31); PR(g, x + 14, gy - 20, 2, 20, DK); }
  else if (k === 2) { for (let i = 0; i < 5; i++) PR(g, x + i * 8, gy - 16, 2, 16, DK); PR(g, x, gy - 14, 34, 2, DK); PR(g, x, gy - 8, 34, 2, DK); }
  else { PR(g, x, gy - 12, 16, 12, DK); PR(g, x + 1, gy - 11, 14, 10, wi === 1 ? "#c8402a" : "#3a6a3a"); PR(g, x + 3, gy - 9, 10, 2, "rgba(255,255,255,.4)"); } }
// ---------- Spielzustand
let mode = "title", paused = false, P = null, camX = 0, camY = 0, fx = [], shots = [], loose = [], B = null, shake = 0, overT = 0, tally = null, lockArena = false;
const SAVE = "conrad-turbo"; let prog = { open: 1, best: [0, 0, 0] };
try { Object.assign(prog, JSON.parse(localStorage.getItem(SAVE) || "{}")); } catch (e) { }
const saveP = () => { try { localStorage.setItem(SAVE, JSON.stringify(prog)); } catch (e) { } };
let held = { jump: false, dash: false }, god = false;
function startLevel(wi, keep) { if (!BG[wi]) makeBG(wi); LV = buildLevel(wi); LV.drops.forEach(d => d.got = false); LV.mons.forEach(m => m.broken = false); LV.foes.forEach(f => { f.dead = false; f.x0 = f.x; });
  P = { x: 60, y: LV.H[60], vx: 1, vy: 0, gr: true, ball: false, dash: 0, charge: 0, inv: 0, drops: 0, lives: keep ? keep.lives : 3, score: keep ? keep.score : 0, shield: false, shoes: 0, dead: 0, t: 0, time: 0, loop: null, plat: null, dir: 1, ang: 0, cp: 60, cpY: LV.H[60], hit: 0, combo: 0, lifeAt: 100 };
  camX = 0; camY = P.y - 120; fx = []; shots = []; loose = []; B = null; lockArena = false; tally = null; mode = "play"; paused = false; startSong(wi); setTimeout(() => sayT("start"), 600); }
function respawn() { const keep = { lives: P.lives, score: P.score }; const cp = P.cp, cy = P.cpY; P = Object.assign(P, { x: cp, y: cy, vx: 1, vy: 0, gr: true, ball: false, dash: 0, charge: 0, inv: 90, drops: 0, shield: false, shoes: 0, dead: 0, loop: null, plat: null, dir: 1 }); P.lives = keep.lives; P.score = keep.score;
  B = null; lockArena = false; shots = []; loose = []; camX = P.x - 130; startSong(LV.wi); }
const hAt = x => LV.H[x | 0];
// ---------- Ton
const sJmp = () => tone(380, 780, .13, .045), sDrop = () => { tone(1568, 1568, .06, .035); tone(2093, 2093, .16, .03, "square", .05); };
const sSpring = () => { tone(180, 980, .25, .06, "triangle"); tone(360, 1960, .2, .02, "square"); }, sPad = () => { tone(500, 1600, .16, .04, "sawtooth"); noise(.12, .05, 3000); };
const sCharge = k => tone(200 + k * 8, 500 + k * 14, .1, .035, "sawtooth"), sDash = () => { noise(.25, .12, 2500, 0, .8); tone(300, 1300, .22, .05, "square"); };
const sScatter = () => { for (let i = 0; i < 6; i++) tone(1800 - i * 150, 1500 - i * 150, .06, .03, "square", i * .04); tone(500, 120, .3, .06, "sawtooth"); };
const sPop = () => { noise(.18, .14, 1200, 0, .7); tone(600, 120, .15, .05, "square"); }, sCP = () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, .09, .04, "square", i * .06));
const sWhoosh = () => noise(.5, .07, 1800, 0, 3);
// Musik: eigener Takt mit Melodie, Bass, Akkorden, Schlagzeug
const SONG = [
  { bpm: 150, mel: [76, 0, 79, 81, 0, 79, 76, 74, 76, 0, 72, 0, 74, 76, 0, 0, 76, 0, 79, 81, 0, 84, 83, 81, 79, 0, 76, 0, 79, 0, 0, 0], ch: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]] },
  { bpm: 160, mel: [72, 74, 76, 0, 79, 0, 76, 74, 72, 0, 69, 0, 67, 69, 72, 0, 74, 76, 77, 0, 81, 0, 79, 77, 76, 0, 74, 0, 72, 0, 0, 0], ch: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]] },
  { bpm: 170, mel: [81, 0, 79, 0, 76, 79, 81, 0, 84, 0, 83, 81, 79, 0, 76, 0, 74, 0, 76, 79, 81, 0, 79, 76, 74, 76, 74, 72, 69, 0, 0, 0], ch: [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 56, 59]] },
  { bpm: 176, mel: [64, 0, 64, 67, 0, 64, 70, 0, 69, 0, 67, 0, 64, 0, 62, 0, 64, 0, 64, 67, 0, 64, 71, 0, 70, 0, 69, 67, 64, 0, 0, 0], ch: [[52, 55, 59], [52, 55, 58], [50, 53, 57], [52, 56, 59]] }, // Boss
  { bpm: 140, mel: [72, 0, 76, 0, 79, 0, 84, 0, 83, 0, 79, 0, 76, 0, 79, 0, 77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 0, 0, 0, 0, 0, 0], ch: [[60, 64, 67], [53, 57, 60], [57, 60, 64], [55, 59, 62]] }, // Titel
];
let sg = null, sStep = 0, sNext = 0;
function startSong(i) { sg = SONG[i]; sStep = 0; if (AC) sNext = AC.currentTime + .05; }
function musicT() { if (!AC || !sg || !musicOn) return; const sp = 60 / sg.bpm / 4 * 2, hz = m => 440 * 2 ** ((m - 69) / 12);
  if (sNext < AC.currentTime - .5) sNext = AC.currentTime + .05;
  while (sNext < AC.currentTime + .15) { const s = sStep, wn = sNext - AC.currentTime, n = sg.mel[s % 32], ch = sg.ch[(s / 8 | 0) % 4];
    if (n) { tone(hz(n), hz(n), sp * 1.6, .03, "square", wn); tone(hz(n + 12), hz(n + 12), sp * .7, .008, "square", wn + sp * .5); }
    tone(hz(ch[0] - 12), hz(ch[0] - 12), sp * .9, .07, "triangle", wn); if (s % 2) tone(hz(ch[(s >> 1) % 3] + 12), hz(ch[(s >> 1) % 3] + 12), sp * .6, .012, "square", wn);
    if (s % 4 === 0) tone(130, 45, .14, .2, "sine", wn); if (s % 8 === 4) noise(.12, .1, 1600, wn); noise(.025, .025, 9000, wn);
    sStep++; sNext += sp; } }
// ---------- Effekte
const puff = (x, y, n = 8, col = "#fff") => { for (let i = 0; i < n; i++) fx.push({ k: "p", x, y, vx: rnd(-1.5, 1.5), vy: rnd(-2, .5), life: rnd(16, 28), col }); };
const spark = (x, y) => fx.push({ k: "s", x, y, life: 16 });
const popup = (x, y, s) => fx.push({ k: "t", x, y, s, life: 50 });
// ---------- Update
function update() { frame++; if (mode !== "play" || paused) { if (mode === "clear" && tally) tallyStep(); overT++; return; }
  const p = P, V = LV; p.t++; if (!B || !B.done) p.time++; if (p.inv > 0) p.inv--; if (p.shoes > 0) p.shoes--; if (shake > 0) shake--;
  if (p.dead) { p.dead++; p.vy += .25; p.y += p.vy; if (p.dead > 120) { if (p.lives <= 0) { mode = "over"; overT = 0; startSong(4); } else respawn(); } return; }
  const cruise = p.shoes > 0 ? 4.8 : 3.1;
  if (p.loop) { const lp = p.loop; lp.v = Math.max(3.2, lp.v - .16 * Math.sin(lp.th)); lp.th += lp.v / lp.r;
    if (lp.th >= TAU) { p.x = lp.cx + 2; p.y = lp.cy + lp.r; p.vx = lp.v; p.gr = true; p.loop = null; p.ang = 0; }
    else { p.x = lp.cx + Math.sin(lp.th) * lp.r; p.y = lp.cy + Math.cos(lp.th) * lp.r; p.ang = -lp.th; } collect(); return; }
  // Arena
  if (!lockArena && p.x > V.bx + 60) { lockArena = true; B = makeBoss(V.wi); startSong(3); setTimeout(() => sayT("boss"), 500); }
  const xmin = lockArena ? V.bx + 12 : 0, xmax = lockArena ? V.bx + LW - 12 : V.len - 10;
  // Turbo aufladen
  if (held.dash && p.gr) { if (p.charge === 0) p.vx = Math.min(p.vx, 2); p.charge = Math.min(60, p.charge + 1.5); p.vx *= .85; p.ball = true; if (frame % 6 === 0) { sCharge(p.charge); puff(p.x - p.dir * 8, p.y - 2, 1, "#ddd"); } }
  else if (p.charge > 0) { if (p.gr) { p.vx = 5.2 + p.charge / 60 * 3.2; p.dash = 50; sDash(); if (Math.random() < .25) sayT("turbo", 1); } p.charge = 0; }
  if (p.dash > 0) { p.dash--; p.ball = true; if (frame % 3 === 0) fx.push({ k: "ghost", x: p.x, y: p.y, life: 10 }); }
  if (p.gr) {
    if (p.charge === 0) { if (p.vx < cruise) p.vx += .07; else if (p.dash <= 0) p.vx -= .03; }
    let s = 0;
    if (p.plat) { const pl = p.plat; p.y = pl.y; if (p.x < pl.x - 4 || p.x > pl.x + pl.w + 4) { p.gr = false; p.plat = null; } }
    else { const h0 = hAt(p.x - 3), h1 = hAt(p.x + 3); s = (isNaN(h0) || isNaN(h1)) ? 0 : (h1 - h0) / 6; p.vx = clamp(p.vx + .1 * s * p.dir, p.charge ? 0 : .8, 9); p.ang = Math.atan(s) * .8; }
    const nx = p.x + p.vx * p.dir * Math.cos(Math.atan(s));
    // Looping betreten
    if (!p.plat) for (const lp of V.loops) if (p.x < lp.cx && nx >= lp.cx) { p.loop = { cx: lp.cx, cy: lp.cy, r: lp.r, th: 0, v: Math.max(p.vx, 4.6) }; sWhoosh(); p.x = lp.cx; p.y = lp.cy + lp.r; return; }
    p.x = clamp(nx, xmin, xmax); if (lockArena && (p.x <= xmin || p.x >= xmax)) p.dir *= -1;
    if (!p.plat) { const h = hAt(p.x); if (isNaN(h) || h > p.y + 10) { p.gr = false; p.vy = p.vx * s; } else p.y = h; }
    if (p.dash <= 0 && p.charge === 0) p.ball = false;
  } else {
    p.vy += .24; if (!held.jump && p.vy < -2.4 && p.jumped) p.vy = -2.4;
    const py = p.y; p.x = clamp(p.x + p.vx * p.dir, xmin, xmax); if (lockArena && (p.x <= xmin || p.x >= xmax)) p.dir *= -1; p.y += p.vy; p.ang *= .9;
    if (p.vy >= 0) { const h = hAt(p.x); if (!isNaN(h) && p.y >= h && py <= h + 8) land(h, null);
      else for (const pl of V.plats) if (p.x > pl.x - 3 && p.x < pl.x + pl.w + 3 && py <= pl.y + 1 && p.y >= pl.y) { land(pl.y, pl); break; } }
    if (p.y > WY + 20) die();
  }
  // Plattformen bewegen
  for (const pl of V.plats) if (pl.mv) { const ox = pl.x; pl.x = (pl.bx ?? (pl.bx = pl.x)) + Math.sin(frame * .025 + pl.ph) * (pl.amp || 40); if (p.plat === pl) p.x += pl.x - ox; }
  // Federn, Turbo-Felder, Laternen
  for (const sp of V.springs) if (Math.abs(p.x - sp.x) < (sp.kind === "diag" ? 12 : 9) && p.y > sp.y - (sp.kind === "diag" ? 40 : 10) && p.y <= sp.y + 2 && (p.gr || p.vy > -3)) { p.gr = false; p.plat = null; p.vy = -sp.pow; p.jumped = false; p.ball = false; sp.anim = 10; sSpring(); if (sp.kind === "diag") { p.vx = 7.2; p.vy = -6.6; } }
  for (const pd of V.pads) if (p.gr && Math.abs(p.x - pd.x) < p.vx + 1) { if (p.vx < 7) sPad(); p.vx = Math.max(p.vx, 7.5); p.dash = 30; }
  for (const cp of V.cps) if (!cp.on && p.x > cp.x) { cp.on = true; p.cp = cp.x; p.cpY = cp.y; sCP(); spark(cp.x, cp.y - 40); }
  collect(); foesUpdate(); if (B) bossUpdate(); shotsUpdate(); looseUpdate(); fxUpdate();
  // Kamera
  if (lockArena) { camX += (V.bx - camX) * .15; camY += (V.by - 150 - camY) * .1; }
  else { const look = 120 - Math.min(40, p.vx * 6); camX += (p.x - look - camX) * .2; camY += (clamp(p.y - 112, -40, WY - LH) - camY) * .12; }
  camX = clamp(camX, 0, V.len); }
function land(h, pl) { const p = P; p.y = h; p.vy = 0; p.gr = true; p.plat = pl; p.jumped = false; if (p.dash <= 0) p.ball = false; p.combo = 0; puff(p.x, h, 3, "#ccc"); }
function jump() { const p = P; if (!p || p.dead || mode !== "play" || paused) return; if (p.gr || p.loop) { if (p.loop) return; p.gr = false; p.plat = null; p.vy = -5.6; p.jumped = true; p.ball = true; sJmp(); } }
function addScore(n, x, y) { P.score += n; if (x !== undefined) popup(x, y, "" + n); }
function getDrop(n = 1) { const p = P; p.drops += n; if (p.drops >= p.lifeAt) { p.lifeAt += 100; p.lives++; sCP(); sayT("turbo", 2); } }
function collect() { const p = P, V = LV, cy = p.y - (p.ball ? 9 : 16);
  for (const d of V.drops) if (!d.got && Math.abs(d.x - p.x) < 11 && Math.abs(d.y - cy) < 16) { d.got = true; getDrop(); sDrop(); spark(d.x, d.y); }
  for (const m of V.mons) if (!m.broken && Math.abs(m.x - p.x) < 12 && p.y > m.y - 22 && p.y - 20 < m.y) { m.broken = true; sPop(); puff(m.x, m.y - 8, 10, "#ddd"); addScore(10, m.x, m.y - 20); if (!p.gr && p.vy > 0) p.vy = -4;
    if (m.kind === "drops") { getDrop(10); sDrop(); } else if (m.kind === "shield") p.shield = true; else if (m.kind === "shoes") p.shoes = 900; else if (m.kind === "life") { p.lives++; sCP(); } } }
function attacking() { const p = P; return p.ball || p.dash > 0 || p.charge > 0 || p.shoes > 0 && false; }
function hurt(fromX) { const p = P; if (p.inv > 0 || p.dead || god) return; if (p.shield) { p.shield = false; p.inv = 90; sScatter(); p.vy = -3.5; p.gr = false; p.plat = null; return; }
  if (p.drops > 0) { const n = Math.min(p.drops, 24); for (let i = 0; i < n; i++) { const a = PI + (i / n) * PI; loose.push({ x: p.x, y: p.y - 14, vx: Math.cos(a) * (2 + (i % 3)), vy: Math.sin(a) * (2.5 + (i % 2)), life: 240 }); } p.drops = 0; sScatter(); p.inv = 120; p.vy = -3.8; p.gr = false; p.plat = null; p.vx = 1.4; p.charge = 0; p.dash = 0; shake = 8; if (Math.random() < .6) sayT("hurt", 2); }
  else die(); }
function die() { const p = P; if (p.dead) return; p.dead = 1; p.vy = -6; p.lives--; p.loop = null; sg = null; tone(600, 80, .8, .08, "square"); shake = 10; }
// ---------- Gegner
function foesUpdate() { const p = P;
  for (const f of LV.foes) { if (f.dead) continue; f.t += .08; if (Math.abs(f.x - p.x) > 460) continue;
    if (f.type === "noergler" || f.type === "amtling") { const nx = f.x + f.dir * .45, h = hAt(nx + f.dir * 8); if (isNaN(h) || Math.abs(h - f.y) > 8 || Math.abs(nx - f.x0) > 70) f.dir *= -1; else { f.x = nx; f.y = hAt(nx); }
      if (f.type === "amtling" && (frame + (f.x | 0)) % 160 === 0 && Math.abs(f.x - p.x) < 220) shots.push({ k: "paper", x: f.x, y: f.y - 30, vx: (p.x < f.x ? -1.6 : 1.6), vy: -3.5, r: 0 }); }
    else if (f.type === "spray") { f.dir = p.x < f.x ? -1 : 1; if ((frame + (f.x | 0)) % 120 === 0 && Math.abs(f.x - p.x) < 260) shots.push({ k: "paint", x: f.x + f.dir * 6, y: f.y - 20, vx: f.dir * 2.6, vy: -.6, col: ["#ff3a8a", "#3ae0ff", "#ffe45a"][frame % 3] }); }
    else if (f.type === "pigeon") { f.x -= .6; f.y = f.y0 + Math.sin(f.t * 1.5) * 16; }
    const top = f.type === "pigeon" ? f.y - 8 : f.y - 28, bot = f.type === "pigeon" ? f.y + 6 : f.y, hw = f.type === "pigeon" ? 10 : 8;
    if (Math.abs(f.x - p.x) < hw + 7 && p.y > top && p.y - 26 < bot) {
      if (attacking() || (!p.gr && p.vy > 0)) { f.dead = true; sPop(); puff(f.x, (top + bot) / 2, 10, "#fff"); fx.push({ k: "heart", x: f.x, y: top, life: 60 }); p.combo++; addScore(100 * p.combo, f.x, top - 6); if (!p.gr) p.vy = held.jump ? -5.5 : -4; if (Math.random() < .25) sayT("lache", 1); }
      else hurt(f.x); } } }
function shotsUpdate() { const p = P; for (const s of shots) { s.x += s.vx; s.y += s.vy; if (s.k !== "paint") s.vy += s.k === "poop" ? .12 : .14; else s.vy += .03; s.r = (s.r || 0) + .2; s.life = (s.life || 300) - 1;
    const h = hAt(s.x); if (!isNaN(h) && s.y > h) { s.life = 0; puff(s.x, h, 3, s.k === "paint" ? s.col : "#fff"); }
    if (Math.abs(s.x - p.x) < 9 && s.y > p.y - 26 && s.y < p.y + 2 && !p.dead) { s.life = 0; hurt(s.x); } } shots = shots.filter(s => s.life > 0 && s.y < WY + 40); }
function looseUpdate() { const p = P; for (const d of loose) { d.vy += .18; d.x += d.vx; d.y += d.vy; const h = hAt(d.x); if (!isNaN(h) && d.y > h - 4 && d.vy > 0) { d.y = h - 4; d.vy *= -.7; } d.life--;
    if (d.life < 210 && Math.abs(d.x - p.x) < 11 && Math.abs(d.y - (p.y - 12)) < 16) { d.life = 0; getDrop(); sDrop(); spark(d.x, d.y); } } loose = loose.filter(d => d.life > 0 && d.y < WY + 30); }
function fxUpdate() { for (const f of fx) { f.life--; if (f.k === "p") { f.x += f.vx; f.y += f.vy; f.vy += .05; } if (f.k === "heart") f.y -= .6; if (f.k === "t") f.y -= .4; if (f.k === "debris") { f.x += f.vx; f.y += f.vy; f.vy += .2; } } fx = fx.filter(f => f.life > 0); }
// ---------- Bosse
function makeBoss(wi) { const V = LV, x = V.bx + 300, y = V.by; return { type: WORLDS[wi].boss, x, y, hp: 6, inv: 0, t: 0, st: "walk", dir: -1, vx: 0, vy: 0, done: false, dT: 0, cool: 80 }; }
function bossUpdate() { const b = B, p = P, V = LV, L0 = V.bx + 24, R0 = V.bx + LW - 24; b.t++; if (b.inv > 0) b.inv--;
  if (b.done) { b.dT++; if (b.dT < 90 && b.dT % 8 === 0) { puff(b.x + rnd(-20, 20), b.y - rnd(10, 50), 10, ["#ffd23a", "#ff6a3a", "#fff"][b.dT % 3]); noise(.2, .12, 600); shake = 6; }
    if (b.dT === 95) { V.goal = { x: V.bx + 320, y: -20, vy: 0, spin: 0, ht: 0 }; sayT("lache", 3); }
    if (V.goal) { const gl = V.goal; if (gl.y < V.by) { gl.vy += .3; gl.y = Math.min(V.by, gl.y + gl.vy); } if (!gl.hit && Math.abs(p.x - gl.x) < 14) { gl.hit = true; gl.spin = 1; sCP(); } if (gl.spin) { gl.spin += .4; if (++gl.ht === 90) levelClear(); } } return; }
  let hw = 12, hh = 46;
  if (b.type === "amt") { if (b.st === "walk") { b.x += b.dir * .9; if (b.x < L0 + 20 || b.x > R0 - 20) b.dir *= -1; if (--b.cool <= 0) { b.st = "throw"; b.cool = 40; } }
      else if (b.st === "throw") { if (b.cool === 30 || b.cool === 18 || b.cool === 6) { const dx = p.x - b.x; shots.push({ k: "paper", x: b.x, y: b.y - 40, vx: clamp(dx / 60, -3, 3) + rnd(-.6, .6), vy: -4.2, r: 0 }); tone(700, 300, .1, .04); } if (--b.cool <= 0) { b.st = "walk"; b.cool = 100 + rnd(0, 60); if (Math.random() < .4) { b.vy = -5.5; } } }
      if (b.vy || b.y < V.by) { b.vy += .25; b.y += b.vy; if (b.y >= V.by) { b.y = V.by; b.vy = 0; shake = 5; noise(.15, .1, 300); } } }
  if (b.type === "toni") { if (b.st === "walk") { b.dir = p.x < b.x ? -1 : 1; if (--b.cool <= 0) { b.st = "charge"; b.vx = 0; } }
      else if (b.st === "charge") { b.vx = clamp(b.vx + .12 * b.dir, -4.4, 4.4); b.x += b.vx; if (b.t % 4 === 0) puff(b.x - b.dir * 10, b.y - 2, 1, "#ccc"); if (b.x < L0 + 16 || b.x > R0 - 16) { b.x = clamp(b.x, L0 + 16, R0 - 16); b.st = "dizzy"; b.cool = 90; shake = 10; noise(.3, .18, 200); for (let i = 0; i < 3; i++) shots.push({ k: "coin", x: b.x, y: b.y - 50, vx: -b.dir * rnd(.6, 2.4), vy: -rnd(3, 5) }); } }
      else if (b.st === "dizzy") { if (--b.cool <= 0) { b.st = "walk"; b.cool = 60; } } }
  if (b.type === "moewe") { hw = 22; hh = 22; if (b.st === "walk") { b.x += b.dir * 1.4; if (b.x < L0 + 30 || b.x > R0 - 30) b.dir *= -1; b.y = V.by - 110 + Math.sin(b.t * .05) * 10; if (b.t % 50 === 0) shots.push({ k: "poop", x: b.x, y: b.y + 8, vx: b.dir * .4, vy: 0 }); if (--b.cool <= 0) { b.st = "dive"; b.cool = 0; b.sx = b.x; } }
      else if (b.st === "dive") { b.cool++; b.x += b.dir * 2.4; b.y = V.by - 110 + Math.sin(Math.min(1, b.cool / 120) * PI) * 92; if (b.x < L0 + 20 || b.x > R0 - 20) b.dir *= -1; if (b.cool >= 120) { b.st = "walk"; b.cool = 150; } } }
  // Treffer
  const top = b.y - hh, cx = b.x, cyB = b.type === "moewe" ? b.y : b.y - hh / 2;
  if (!p.dead && Math.abs(p.x - cx) < hw + 8 && p.y > top - 2 && p.y - 26 < (b.type === "moewe" ? b.y + 10 : b.y)) {
    if (b.inv <= 0 && (attacking() || (!p.gr && p.vy > 0))) { b.hp--; b.inv = 60; shake = 8; tone(200, 60, .25, .14); noise(.2, .12, 400); p.vy = -5; p.gr = false; p.plat = null; p.dir = p.x < cx ? -1 : 1; p.vx = 2.6; addScore(100, cx, top - 10);
      if (b.hp <= 0) { b.done = true; b.dT = 0; addScore(1000, cx, top - 24); sg = null; } }
    else if (b.inv <= 0) hurt(cx); } }
function levelClear() { const p = P, t = p.time / 60; const tb = t < 75 ? 5000 : t < 100 ? 3000 : t < 140 ? 1500 : 500; tally = { tb, db: p.drops * 10, shown: 0, base: p.score, t: 0 }; mode = "clear"; overT = 0; startSong(4); }
function tallyStep() { const ta = tally; ta.t++; if (ta.t > 40 && (ta.tb > 0 || ta.db > 0)) { const s1 = Math.min(ta.tb, 100), s2 = Math.min(ta.db, 100); ta.tb -= s1; ta.db -= s2; P.score += s1 + s2; if (ta.t % 3 === 0) tone(1200, 1200, .03, .02); if (!ta.tb && !ta.db) { sCP(); const wi = LV.wi; prog.best[wi] = Math.max(prog.best[wi] || 0, P.score); prog.open = Math.max(prog.open, Math.min(3, wi + 2)); saveP(); ta.fin = true; } } }
// ---------- Zeichnen (Pixel-Ebene)
function drawBG() { const V = LV, b = BG[V.wi], w = WORLDS[V.wi]; L.drawImage(b.sky, 0, 0); const vy = -(camY - 30) * .08;
  const lay = (cv2, k, dy) => { const off = ((camX * k) % 512 + 512) % 512; L.drawImage(cv2, -off, dy); L.drawImage(cv2, 512 - off, dy); };
  lay(b.far, .2, vy * .5);
  if (w.water) for (let y = 114; y < 140; y += 3) for (let x = ((y * 7 + frame * (y % 2 ? .5 : -.4)) % 13 + 13) % 13; x < LW; x += 13 + (y % 5)) PR(L, x, y + vy * .5, 4, 1, V.wi === 1 ? (y < 122 ? "#f8ac5c" : "#6a4a9a") : "#c8e0ff");
  lay(b.mid, .45, vy + 8);
  if (V.wi === 0 && frame % 40 < 3) PR(L, (hash(frame, 1) * LW) | 0, 60 + vy, 20, 8, "rgba(20,10,40,.6)"); // Neon flackert
  if (w.fog) { L.fillStyle = "rgba(230,236,250,.18)"; L.fillRect(0, 118 + vy, LW, 40); } }
function drawTerrain() { const V = LV, t0 = Math.floor(camX / TILE); for (let i = t0; i <= t0 + 1; i++) { const k = V.tiles[i]; if (k) L.drawImage(k, i * TILE - (camX | 0), -(camY | 0)); } }
const SX = x => (x - camX) | 0, SY = y => (y - camY) | 0;
function drawDropPx(x, y, ph = 0) { x |= 0; y |= 0; const w = Math.abs(Math.cos(frame * .1 + ph)); if (w < .35) { PR(L, x - 1, y - 6, 3, 11, DK); PR(L, x, y - 5, 1, 9, "#5a7aff"); return; }
  PR(L, x - 1, y - 6, 3, 1, DK); PR(L, x - 2, y - 5, 5, 2, DK); PR(L, x - 3, y - 3, 7, 6, DK); PR(L, x - 2, y + 3, 5, 2, DK);
  PR(L, x - 1, y - 5, 3, 2, "#2a4ad0"); PR(L, x - 2, y - 3, 5, 6, "#2a4ad0"); PR(L, x - 1, y + 3, 3, 1, "#18268a"); PR(L, x + 1, y - 1, 1, 3, "#18268a"); PR(L, x - 2, y - 3, 1, 3, "#9ab8ff"); PR(L, x - 1, y - 4, 1, 1, "#fff"); }
function drawMon(m) { const x = SX(m.x), y = SY(m.y); PR(L, x - 9, y - 20, 18, 18, DK); PR(L, x - 8, y - 19, 16, 16, "#c8c8d8"); PR(L, x - 6, y - 17, 12, 10, "#1a2a4a"); PR(L, x - 3, y - 2, 6, 2, DK);
  const k = m.kind, fl = frame % 30 < 4; if (fl) PR(L, x - 6, y - 17, 12, 10, "#fff"); else if (k === "drops") { drawDropMini(x - 2, y - 12); drawDropMini(x + 2, y - 12); } else if (k === "shield") { L.strokeStyle = "#5ae8ff"; L.lineWidth = 1; L.beginPath(); L.arc(x, y - 12, 4, 0, 7); L.stroke(); } else if (k === "shoes") { PR(L, x - 4, y - 12, 7, 3, "#e02a3a"); PR(L, x - 4, y - 10, 8, 1, "#fff"); } else { PR(L, x - 3, y - 15, 6, 6, "#e8b896"); PR(L, x - 2, y - 13, 1, 1, DK); PR(L, x + 1, y - 13, 1, 1, DK); }
  PR(L, x - 8, y - 19, 16, 1, "#fff"); }
function drawDropMini(x, y) { PR(L, x - 1, y - 2, 2, 5, "#5a7aff"); PR(L, x - 1, y - 2, 1, 1, "#fff"); }
function drawSpring(s) { const x = SX(s.x), y = SY(s.y), c2 = s.anim > 0 ? (s.anim--, 0) : 1; if (s.kind === "diag") { L.save(); L.translate(x, y); L.rotate(-.6); L.translate(-x, -y); }
  PR(L, x - 8, y - 4, 16, 4, DK); PR(L, x - 7, y - 3, 14, 2, "#888"); const h = c2 ? 8 : 3; for (let i = 0; i < h; i += 2) PR(L, x - 5 + (i % 4 ? 1 : 0), y - 4 - i - 1, 10, 1, "#ccc"); PR(L, x - 8, y - 6 - h, 16, 3, DK); PR(L, x - 7, y - 5 - h, 14, 2, s.pow > 8.5 ? "#e0202e" : "#ffd23a"); if (s.kind === "diag") L.restore(); }
function drawPad(pd) { const x = SX(pd.x), y = SY(hAt(pd.x)); PR(L, x - 12, y - 2, 24, 3, DK); for (let i = 0; i < 3; i++) { const on = ((frame >> 3) % 3) === i; PR(L, x - 9 + i * 7, y - 2, 4, 2, on ? "#ffd23a" : "#a07a20"); PR(L, x - 7 + i * 7, y - 1, 2, 1, on ? "#fff" : "#a07a20"); } }
function drawCP(cp) { const x = SX(cp.x), y = SY(cp.y); PR(L, x - 1, y - 36, 3, 36, DK); PR(L, x, y - 36, 1, 36, "#6a6a80"); L.fillStyle = cp.on ? "#3aff6a" : "#ff3a3a"; L.beginPath(); L.arc(x + .5, y - 39, 3.5, 0, 7); L.fill(); PR(L, x - 3, y - 2, 7, 2, DK);
  if (cp.on) { L.fillStyle = "rgba(80,255,120,.25)"; L.beginPath(); L.arc(x + .5, y - 39, 7 + Math.sin(frame * .2), 0, 7); L.fill(); } }
function drawPlat(pl) { const x = SX(pl.x), y = SY(pl.y), w = pl.w | 0, wc = WORLDS[LV.wi]; PR(L, x, y, w, 8, DK); PR(L, x + 1, y + 1, w - 2, 3, wc.top[1]); PR(L, x + 1, y + 4, w - 2, 3, wc.top[0]); for (let i = 4; i < w; i += 10) PR(L, x + i, y + 2, 1, 1, wc.top[2]);
  for (const k of [6, w - 8]) { PR(L, x + k, y + 8, 2, 4, DK); } }
function drawFoe(f) { const x = SX(f.x), y = SY(f.y), o = { t: f.t * 3, dir: f.dir };
  if (f.type === "noergler") drawNoergler(L, x, y, .62, o); else if (f.type === "amtling") drawAmt(L, x, y, .55, o); else if (f.type === "spray") drawSpray(L, x, y, .7, { t: f.t * 2 }); else drawPigeon(L, x, y, 1.1, { t: f.t * 4, dir: -1 }); }
function drawShot(s) { const x = SX(s.x), y = SY(s.y); if (s.k === "paper") drawPaper(L, x, y, s.r); else if (s.k === "paint") { L.fillStyle = DK; L.beginPath(); L.arc(x, y, 4, 0, 7); L.fill(); L.fillStyle = s.col; L.beginPath(); L.arc(x, y, 3, 0, 7); L.fill(); } else if (s.k === "poop") drawPoop(L, x, y); else drawCoinE(L, x, y, .8); }
function drawPlayer() { const p = P, x = SX(p.x), y = SY(p.y); if (p.inv > 0 && (p.inv >> 2) % 2 && !p.dead) return;
  if (p.shoes > 0 && frame % 2 === 0) fx.push({ k: "ghost", x: p.x, y: p.y, life: 8 });
  L.save(); L.translate(x, y); L.rotate(p.ang);
  if (p.dead) drawKonrad(L, 0, 0, .62, { pose: "jump", dir: 1, noShadow: true });
  else if (p.ball) { const r = 9, sp = frame * (p.charge > 0 ? .9 : .45) * p.dir; L.translate(0, -r);
    L.fillStyle = DK; L.beginPath(); L.arc(0, 0, r + 1, 0, 7); L.fill(); L.fillStyle = "#1e2a8a"; L.beginPath(); L.arc(0, 0, r, 0, 7); L.fill(); L.fillStyle = "#2a3ac8"; L.beginPath(); L.arc(-1, -1, r - 2.5, 0, 7); L.fill();
    L.strokeStyle = "#7a9aff"; L.lineWidth = 1.6; for (let k = 0; k < 3; k++) { L.beginPath(); L.arc(0, 0, 5.5, sp + k * 2.1, sp + k * 2.1 + 1); L.stroke(); }
    L.fillStyle = "#e8b896"; L.beginPath(); L.arc(Math.cos(sp) * 4, Math.sin(sp) * 4, 2.6, 0, 7); L.fill(); PR(L, -4, -6, 3, 2, "#fff"); }
  else { const pose = p.gr || p.loop ? (p.vx > .2 ? "run" : "stand") : "jump"; drawKonrad(L, 0, 0, .62, { pose, t: p.t * (.18 + p.vx * .07), dir: p.dir, noShadow: !p.gr }); }
  L.restore();
  if (p.shield && !p.dead) { L.strokeStyle = `rgba(90,232,255,${.5 + Math.sin(frame * .3) * .3})`; L.lineWidth = 1.5; L.beginPath(); L.arc(x, y - 14, 17, 0, 7); L.stroke(); L.fillStyle = "rgba(90,232,255,.15)"; L.fill(); }
  if (p.charge > 0) for (let i = 0; i < 3; i++) PR(L, x - p.dir * (12 + i * 4) + rnd(-2, 2), y - rnd(1, 5), 2, 2, "#eee"); }
function drawFx() { for (const f of fx) { const x = SX(f.x), y = SY(f.y);
  if (f.k === "p") PR(L, x, y, 2, 2, f.col); else if (f.k === "s") { const r = (16 - f.life) / 3 | 0; PR(L, x - r - 1, y, 2 * r + 3, 1, "#fff"); PR(L, x, y - r - 1, 1, 2 * r + 3, "#fff"); PR(L, x - 1, y - 1, 3, 3, "#bcd0ff"); }
  else if (f.k === "heart") { heartPath(L, x, y, .9); L.fillStyle = "#e0202e"; L.fill(); }
  else if (f.k === "ghost") { L.globalAlpha = f.life / 20; L.fillStyle = "#5a7aff"; L.beginPath(); L.arc(x, y - 9, 9, 0, 7); L.fill(); L.globalAlpha = 1; } } }
function drawFG() { const V = LV; for (const f of V.fg) { const x = ((f.x - camX * 1.35) | 0); if (x < -40 || x > LW + 40) continue; const y = LH - 26;
  if (f.k === 0) { PR(L, x, y - 30, 8, 60, "#0a0510"); PR(L, x - 3, y - 32, 14, 4, "#0a0510"); } else { for (let i = 0; i < 6; i++) PR(L, x + i * 10, y, 3, 40, "#0a0510"); PR(L, x - 2, y + 4, 60, 3, "#0a0510"); } } }
function drawRain() { if (!WORLDS[LV.wi].rain) return; L.fillStyle = "rgba(160,170,255,.35)"; for (let i = 0; i < 60; i++) { const x = (hash(i, 2) * 460 + frame * 3 - camX * .3) % 440 - 20, y = (hash(i, 4) * 220 + frame * 7) % 220 - 20; L.fillRect(((x % 440) + 440) % 440 - 20 | 0, y | 0, 1, 5); } }
function drawWorld() { const V = LV; L.save(); if (shake > 0) L.translate(rnd(-shake, shake) * .4 | 0, rnd(-shake, shake) * .4 | 0);
  drawBG(); drawTerrain();
  for (const pl of V.plats) drawPlat(pl); for (const pd of V.pads) drawPad(pd); for (const cp of V.cps) drawCP(cp);
  for (const d of V.drops) if (!d.got && Math.abs(d.x - camX - 200) < 230) drawDropPx(SX(d.x), SY(d.y), d.x * .05);
  for (const d of loose) if (d.life > 60 || (d.life >> 2) % 2) drawDropPx(SX(d.x), SY(d.y), 0);
  for (const m of V.mons) if (!m.broken && Math.abs(m.x - camX - 200) < 230) drawMon(m);
  for (const s of V.springs) if (Math.abs(s.x - camX - 200) < 230) drawSpring(s);
  for (const f of V.foes) if (!f.dead && Math.abs(f.x - camX - 200) < 240) drawFoe(f);
  if (B) drawBoss(); if (V.goal) drawGoal(V.goal);
  for (const s of shots) drawShot(s); drawPlayer(); drawFx(); drawFG(); drawRain(); L.restore(); }
function drawBoss() { const b = B, x = SX(b.x), y = SY(b.y); if (b.done && b.dT > 90) return; if (b.inv > 0 && (b.inv >> 2) % 2) return;
  const o = { t: b.t * .15, dir: b.dir, throw: b.st === "throw" };
  if (b.type === "amt") drawAmt(L, x, y, 1.05, o); else if (b.type === "toni") { drawToni(L, x, y, 1.05, { t: b.st === "charge" ? b.t * .5 : b.t * .1, dir: b.dir }); if (b.st === "dizzy") for (let i = 0; i < 3; i++) { const a = b.t * .15 + i * 2.1; PR(L, x + Math.cos(a) * 12, y - 56 + Math.sin(a) * 3, 3, 3, "#ffd23a"); } }
  else { drawPigeon(L, x, y, 3, { t: b.t * .25, dir: b.dir, col: "#f4f4f8", col2: "#9aa0b4" }); } }
function drawGoal(gl) { const x = SX(gl.x), y = SY(gl.y); PR(L, x - 1, y - 30, 3, 30, DK); const sx = Math.cos(gl.spin || 0); PR(L, x - 12 * Math.abs(sx), y - 52, 24 * Math.abs(sx) + 1, 22, DK);
  if (Math.abs(sx) > .2) { L.save(); L.translate(x, y - 41); L.scale(sx, 1); if (sx > 0) { PR(L, -11, -10, 22, 20, "#ffd23a"); drawKonradHead(L, 0, 2, {}); } else { PR(L, -11, -10, 22, 20, "#3a6ae0"); L.fillStyle = "#fff"; L.font = "bold 8px monospace"; L.textAlign = "center"; L.fillText("ZIEL", 0, 3); L.textAlign = "left"; } L.restore(); } }
// ---------- HUD und Bildschirme (volle Auflösung)
function ptxt(s, x, y, size, col = "#fff", al = "left") { c.font = "900 " + size + "px 'Courier New', monospace"; c.textAlign = al; c.textBaseline = "middle"; c.fillStyle = "#14081c"; c.fillText(s, x + 2, y + 2); c.lineWidth = 3; c.strokeStyle = "#14081c"; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
function txt(s, x, y, size, col = "#fff", al = "center", ol = OL) { c.font = "900 " + size + "px system-ui, Roboto, Arial, sans-serif"; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round"; if (ol) { c.lineWidth = size / 4; c.strokeStyle = ol; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function pill(x, y, w, h, r, fill, ol = OL, lw = 2.5) { rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); if (ol) { c.strokeStyle = ol; c.lineWidth = lw; c.stroke(); } }
function blit() { c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(LC, 0, 0, cv.width, cv.height); c.setTransform(D, 0, 0, D, 0, 0); }
function drawHUD() { const p = P, t = p.time / 60 | 0, blink = p.drops === 0 && frame % 40 < 20;
  ptxt("PUNKTE", 16, 20, 18, "#ffd23a"); ptxt("" + p.score, 120, 20, 18); ptxt("ZEIT", 16, 42, 18, "#ffd23a"); ptxt((t / 60 | 0) + ":" + String(t % 60).padStart(2, "0"), 120, 42, 18);
  ptxt("TINTE", 16, 64, 18, blink ? "#ff3a3a" : "#ffd23a"); ptxt("" + p.drops, 120, 64, 18);
  pill(12, H - 42, 112, 32, 8, "rgba(20,8,28,.85)", null); c.save(); c.translate(32, H - 24); c.scale(1.2, 1.2); drawKonradHead(c, 0, 0, {}); c.restore(); ptxt("×" + p.lives, 52, H - 26, 18);
  pill(W - 52, 6, 42, 38, 10, "rgba(255,255,255,.85)"); txt("II", W - 31, 26, 15, OL, "center", null);
  // Knöpfe
  c.globalAlpha = .45; pill(W - 118, H - 86, 100, 70, 35, held.jump ? "#ffd23a" : "rgba(255,255,255,.35)", "#fff", 2); txt("SPRUNG", W - 68, H - 51, 15, "#fff", "center", OL);
  pill(140, H - 86, 100, 70, 35, held.dash ? "#5a7aff" : "rgba(255,255,255,.35)", "#fff", 2); txt("TURBO", 190, H - 58, 15, "#fff", "center", OL); c.font = "700 10px Arial"; txt("halten", 190, H - 38, 11, "#fff", "center", null); c.globalAlpha = 1;
  if (P.charge > 0) { pill(150, H - 104, 80, 10, 5, "rgba(0,0,0,.6)", null); pill(150, H - 104, 80 * P.charge / 60, 10, 5, "#5ae8ff", null); }
  if (B && !B.done) { const bw = 220; pill(W / 2 - bw / 2 - 4, 54, bw + 8, 30, 10, "rgba(20,8,28,.85)", null); ptxt(WORLDS[LV.wi].bossName, W / 2, 62, 13, "#fff", "center"); for (let i = 0; i < 6; i++) pill(W / 2 - 66 + i * 23, 70, 18, 9, 3, i < B.hp ? "#e0202e" : "#444", null); }
  if (p.t < 200 && LV) { c.globalAlpha = Math.min(1, (200 - p.t) / 30); const w = WORLDS[LV.wi]; pill(W / 2 - 170, 120, 340, 90, 14, "rgba(20,8,28,.8)", "#ffd23a", 3); ptxt("WELT " + (LV.wi + 1), W / 2, 146, 20, "#ffd23a", "center"); ptxt(w.name.toUpperCase(), W / 2, 174, 30, "#fff", "center"); ptxt(w.sub, W / 2, 198, 13, "#bcd0ff", "center"); c.globalAlpha = 1; }
  drawBubble();
  if (paused) { c.fillStyle = "rgba(10,6,20,.75)"; c.fillRect(0, 0, W, H); ptxt("PAUSE", 400, 80, 44, "#ffd23a", "center"); ["▶ Weiter", "↺ Neu starten", "⌂ Startbild"].forEach((l, i) => { pill(290, 120 + i * 58, 220, 46, 23, "#fff"); txt(l, 400, 144 + i * 58, 20, OL, "center", null); }); } }
function drawBubble() { if (!bubble) return; bubble.t--; if (bubble.t <= 0) { bubble = null; return; }
  c.font = "900 15px system-ui, Arial"; const w = Math.min(560, c.measureText(bubble.txt).width + 28), x = clamp(mode === "play" && P ? (P.x - camX) * 2 - w / 2 : 400 - w / 2, 10, W - w - 10), y = 92;
  pill(x, y, w, 34, 14, "#fff"); txt(bubble.txt, x + w / 2, y + 17, 15, OL, "center", null); }
let tCam = 0;
function drawTitle() { if (!BG[0]) makeBG(0); if (!LV || LV.wi !== 0 || mode === "title" && !LV.title) { LV = buildLevel(0); LV.title = true; }
  tCam += 2.2; camX = (tCam % (LV.bx - 600)) + 200; camY = hAt(camX + 130) - 120; if (isNaN(camY)) camY = 30;
  drawBG(); drawTerrain(); const gx = camX + 130, gy = hAt(gx); if (!isNaN(gy)) drawKonrad(L, 130, SY(gy), .62, { pose: "run", t: frame * .4, dir: 1 }); drawFG(); blit();
  c.fillStyle = "rgba(10,6,20,.35)"; c.fillRect(0, 0, W, H);
  c.save(); c.translate(400, 64); c.rotate(-.04); const gr = c.createLinearGradient(0, -30, 0, 30); gr.addColorStop(0, "#ffffff"); gr.addColorStop(.45, "#9ad0ff"); gr.addColorStop(.5, "#2a4ad0"); gr.addColorStop(1, "#7a9aff");
  c.font = "900 62px 'Arial Black', Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = 14; c.strokeStyle = "#14081c"; c.strokeText("TINTEN-TURBO", 0, 0); c.lineWidth = 6; c.strokeStyle = "#ffd23a"; c.strokeText("TINTEN-TURBO", 0, 0); c.fillStyle = gr; c.fillText("TINTEN-TURBO", 0, 0); c.restore();
  ptxt("Conrad rollt durch Hamburg", 400, 112, 15, "#fff", "center");
  for (let i = 0; i < 3; i++) { const x = 130 + i * 190, y = 140, open = i < prog.open, w = WORLDS[i]; pill(x, y, 170, 96, 14, open ? "rgba(255,255,255,.95)" : "rgba(80,80,100,.85)", "#14081c", 3);
    txt("Welt " + (i + 1), x + 85, y + 22, 15, open ? "#2a4ad0" : "#ccc", "center", null); txt(w.name, x + 85, y + 48, 21, open ? OL : "#ddd", "center", null); txt(open ? (prog.best[i] ? "Rekord: " + prog.best[i] : w.sub) : "🔒 gesperrt", x + 85, y + 75, 13, open ? "#666" : "#ddd", "center", null); }
  pill(12, 8, 110, 40, 20, "#fff"); txt("⬅ Menü", 67, 29, 17, OL, "center", null);
  pill(W - 56, 8, 44, 44, 12, "#fff"); txt(musicOn ? "♫" : "✕", W - 34, 31, 18, OL, "center", null);
  ptxt("SPRUNG: rechts tippen · TURBO: links halten", 400, 266, 14, "#ffd23a", "center"); drawBubble(); }
function drawClear() { drawWorld(); blit(); c.fillStyle = "rgba(10,6,20,.55)"; c.fillRect(0, 0, W, H); const ta = tally, fin = LV.wi === 2;
  ptxt(fin ? "ALLE WELTEN GESCHAFFT!" : "WELT " + (LV.wi + 1) + " GESCHAFFT!", 400, 70, fin ? 30 : 34, "#ffd23a", "center");
  ptxt("ZEIT-BONUS", 220, 130, 20, "#ffd23a"); ptxt("" + ta.tb, 580, 130, 20, "#fff", "right"); ptxt("TINTEN-BONUS", 220, 162, 20, "#ffd23a"); ptxt("" + ta.db, 580, 162, 20, "#fff", "right"); ptxt("PUNKTE", 220, 204, 24, "#5ae8ff"); ptxt("" + P.score, 580, 204, 24, "#fff", "right");
  if (ta.fin) { if (!fin) { pill(230, 262, 170, 50, 25, lgr(c, 0, 262, 0, 312, ["#7a9aff", "#2a4ad0"])); txt("▶ Weiter", 315, 287, 19, "#fff"); } pill(fin ? 315 : 412, 262, 160, 50, 25, "#fff"); txt("⌂ Start", fin ? 395 : 492, 287, 18, OL, "center", null); }
  drawBubble(); }
function drawOver() { drawWorld(); blit(); c.fillStyle = "rgba(10,6,20,.7)"; c.fillRect(0, 0, W, H); ptxt("GAME OVER", 400, 110, 50, "#e0202e", "center"); ptxt("Punkte: " + P.score, 400, 170, 22, "#fff", "center");
  if (overT > 40) { pill(230, 236, 170, 50, 25, lgr(c, 0, 236, 0, 286, ["#7a9aff", "#2a4ad0"])); txt("↺ Nochmal", 315, 261, 18, "#fff"); pill(412, 236, 160, 50, 25, "#fff"); txt("⌂ Start", 492, 261, 18, OL, "center", null); } drawBubble(); }
function render() { c.setTransform(D, 0, 0, D, 0, 0); if (mode === "title") drawTitle(); else if (mode === "clear") drawClear(); else if (mode === "over") drawOver(); else { drawWorld(); blit(); drawHUD(); } }
// ---------- Eingabe
const ptrs = new Map();
function stageXY(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
const updHeld = () => { held.jump = [...ptrs.values()].includes("j"); held.dash = [...ptrs.values()].includes("d"); };
cv.addEventListener("pointerdown", e => { ac(); unlockSpeech(); const [x, y] = stageXY(e); if (mode !== "play" || paused) { tap(x, y); return; } if (x > W - 60 && y < 50) { paused = true; ptrs.clear(); updHeld(); return; }
  const k = x < W * .45 ? "d" : "j"; ptrs.set(e.pointerId, k); updHeld(); if (k === "j") jump(); });
const upP = e => { ptrs.delete(e.pointerId); updHeld(); }; cv.addEventListener("pointerup", upP); cv.addEventListener("pointercancel", upP);
addEventListener("keydown", e => { ac(); if (e.repeat) return; if (e.key === " " || e.key === "ArrowUp") { if (mode === "play" && !paused) { held.jump = true; jump(); } else tap(215, 188); e.preventDefault(); } if (e.key === "ArrowDown" || e.key === "Shift") held.dash = true; if (e.key === "Escape") window.pjBack(); });
addEventListener("keyup", e => { if (e.key === " " || e.key === "ArrowUp") held.jump = false; if (e.key === "ArrowDown" || e.key === "Shift") held.dash = false; });
function tap(x, y) {
  if (mode === "title") { if (x < 130 && y < 56) { location.href = "index.html"; return; } if (x > W - 64 && y < 60) { musicOn = !musicOn; return; }
    for (let i = 0; i < 3; i++) if (x > 130 + i * 190 && x < 300 + i * 190 && y > 140 && y < 236) { if (i < prog.open) { startLevel(i); } else { tone(200, 150, .15, .06); } return; } if (y > 240) sayT("lache", 2); return; }
  if (mode === "clear") { if (!tally || !tally.fin) return; const fin = LV.wi === 2; if (y > 256 && y < 318) { if (!fin && x > 225 && x < 405) startLevel(LV.wi + 1, { lives: P.lives, score: P.score }); else if (x > (fin ? 310 : 405) && x < (fin ? 480 : 575)) toTitle(); } return; }
  if (mode === "over") { if (overT < 40) return; if (y > 230 && y < 292) { if (x > 225 && x < 405) startLevel(LV.wi); else if (x > 405 && x < 575) toTitle(); } return; }
  if (paused) { const i = Math.floor((y - 120) / 58); if (x > 290 && x < 510 && i >= 0 && i < 3) { if (i === 0) paused = false; else if (i === 1) { paused = false; startLevel(LV.wi); } else { paused = false; toTitle(); } } } }
function toTitle() { mode = "title"; LV = null; startSong(4); }
window.pjBack = () => { if (mode === "play" && !paused) { paused = true; ptrs.clear(); updHeld(); return true; } if (paused) { paused = false; toTitle(); return true; } if (mode !== "title") { toTitle(); return true; } location.href = "index.html"; return true; };
// ---------- Schleife
let last = performance.now(), acc = 0;
function loop(now) { acc += Math.min(100, now - last); last = now; while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; } musicT(); render(); requestAnimationFrame(loop); }
startSong(4); requestAnimationFrame(loop);
// Test-Haken
window.__tt = { shot() { drawWorld(); blit(); }, get P() { return P; }, get LV() { return LV; }, get B() { return B; }, get mode() { return mode; }, get tally() { return tally; }, startLevel, jump, held, set god(v) { god = v; }, step(n) { for (let i = 0; i < n; i++) update(); render(); }, tap, levelClear, get prog() { return prog; } };
}
