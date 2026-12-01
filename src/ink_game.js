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
  txt("Rekord: " + best, 400, 270, 17, "#ffe45a"); pill(12, 8, 110, 40, 20, "#fff"); txt("⬅ Menü", 67, 29, 17, OL, "center", null);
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
  if (mode === "title") { if (x < 130 && y < 56) { location.href = "index.html"; return; } if (x > W - 64 && y < 60) { musicOn = !musicOn; return; } if (y > 180 && y < 256 && x > 290 && x < 510) { newGame(); return; } if (x < 300 && y > 150) sayC(LINES_D.lache, 2); return; }
  if (mode === "over") { if (overT < 40) return; if (y > 280 && y < 350) { if (x > 395 && x < 575) newGame(); else if (x > 575 && x < 740) mode = "title"; } return; }
  if (paused) { const i = Math.floor((y - 120) / 58); if (x > 290 && x < 510 && i >= 0 && i < 3) { if (i === 0) paused = false; else if (i === 1) { paused = false; newGame(); } else { paused = false; mode = "title"; mOn = true; } } } }
window.pjBack = () => { if (mode === "play" && !paused) { paused = true; return true; } if (paused) { paused = false; mode = "title"; return true; } if (mode === "over" || mode === "mini") { mode = "title"; return true; } location.href = "index.html"; return true; };
// ---------- Schleife
let last = performance.now(), acc = 0;
function loop(now) { acc += Math.min(100, now - last); last = now; while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; } musicCI(); render(); requestAnimationFrame(loop); }
mOn = true; requestAnimationFrame(loop);
// Test-Haken
window.__ci = { get G() { return G; }, get P() { return P; }, get L() { return L; }, get mode() { return mode; }, get boss() { return boss; }, get mg() { return mg; }, keys, newGame, startMini, miniInk, miniFinish, miniNext, spawnBoss, step(n) { for (let i = 0; i < n; i++) update(); render(); }, render, set wi(v) { G.wi = v; startWorld(); } };
window.__prev = { drawKonrad, drawKonradHead };
