// ================= Nadel-Flug (Conrad mit Tattoo-Maschine als Düse) =================
const LINES_D = {
  start: /*d*/ ["Ich steche euch alle weg."],
  dumm: /*d*/ ["Kann das sein, dass du irgendwie dumm bist oder so?"],
  lache: /*d*/ ["Hähähähähä!"],
  angst: /*d*/ ["Ich mag es, den Angstschweiß zu spüren."],
};
function sayC(list, prio = 2) { say(pick(list), prio, "d"); }
const sBuzz = () => { noise(.08, .05, 3200, 0, 2); tone(118, 122, .08, .025, "sawtooth"); };
// ---------- Musik
const ROCK = { bpm: 160, mel: [64, 0, 67, 64, 69, 0, 67, 64, 62, 0, 64, 0, 59, 0, 0, 0, 64, 0, 67, 64, 71, 0, 69, 67, 69, 0, 67, 64, 62, 64, 0, 0], bass: [40, 40, 43, 38] };
let mStep = 0, mNext = 0, mOn = false;
function startMusic() { mOn = true; mStep = 0; if (AC) mNext = AC.currentTime + .05; }
function musicFL() { if (!AC || !musicOn || !mOn) return; const sp = 60 / ROCK.bpm / 2, hz = m => 440 * 2 ** ((m - 69) / 12);
  if (mNext < AC.currentTime - .5) mNext = AC.currentTime + .05;
  while (mNext < AC.currentTime + .15) { const n = ROCK.mel[mStep % ROCK.mel.length], when = mNext - AC.currentTime, bn = ROCK.bass[(mStep / 8 | 0) % 4];
    if (n && mStep % 64 >= 16) tone(hz(n + 5), hz(n + 5), sp * .9, .028, "square", when);
    tone(hz(bn + 5), hz(bn + 5), sp * .8, .065, "sawtooth", when); if (mStep % 4 === 0) tone(120, 45, .16, .2, "sine", when); if (mStep % 4 === 2) noise(.1, .08, 1800, when); noise(.03, .02, 8000, when);
    mStep++; mNext += sp; } }
// ---------- Speicher
const SAVE = "conrad-flug"; let best = 0;
try { best = (JSON.parse(localStorage.getItem(SAVE) || "{}").best) || 0; } catch (e) { }
function saveBest() { try { localStorage.setItem(SAVE, JSON.stringify({ best })); } catch (e) { } }
// ---------- Hindernisse zeichnen
function drawLamp(g, x, top) { // Laterne von unten
  g.fillStyle = "rgba(255,220,120,.16)"; g.beginPath(); g.moveTo(x + 28, top - 22); g.lineTo(x + 2, top + 60); g.lineTo(x + 78, top + 60); g.lineTo(x + 48, top - 22); g.fill();
  rr(g, x - 9, top, 18, 380 - top, 4); g.fillStyle = lgr(g, x - 9, 0, x + 9, 0, ["#4a4a58", "#2a2a34", "#16161e"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.5; g.stroke();
  for (let y = top + 30; y < 360; y += 60) { g.fillStyle = "#3a3a46"; g.fillRect(x - 11, y, 22, 6); g.strokeRect(x - 11, y, 22, 6); }
  g.beginPath(); g.moveTo(x, top + 2); g.quadraticCurveTo(x, top - 32, x + 36, top - 30); g.lineWidth = 10; g.strokeStyle = OL; g.stroke(); g.lineWidth = 6; g.strokeStyle = "#2a2a34"; g.stroke();
  rr(g, x + 22, top - 36, 32, 13, 5); g.fillStyle = "#3a3a44"; g.fill(); g.lineWidth = 2; g.strokeStyle = OL; g.stroke(); ell(g, x + 38, top - 22, 13, 4.4); g.fillStyle = "#fff2b8"; g.fill(); }
const SIGNS = [["BAR", "#3ae0ff"], ["KIOSK", "#ffe45a"], ["INK", "#ff3a8a"], ["TATTOO", "#ff5ab0"], ["PIZZA", "#7aff6a"], ["DÖNER", "#ff8a3a"]];
function drawSign(g, x, bot, k) { const [t2, col] = SIGNS[k % SIGNS.length], w = 96;
  g.strokeStyle = "#6a6a74"; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 24, -10); g.lineTo(x - 24, bot - 70); g.moveTo(x + 24, -10); g.lineTo(x + 24, bot - 70); g.stroke();
  rr(g, x - w / 2, bot - 74, w, 74, 9); g.fillStyle = "#14101e"; g.fill(); g.strokeStyle = OL; g.lineWidth = 3; g.stroke();
  g.save(); g.shadowColor = col; g.shadowBlur = 16; g.strokeStyle = col; g.lineWidth = 3; rr(g, x - w / 2 + 6, bot - 68, w - 12, 62, 7); g.stroke();
  g.fillStyle = col; g.font = "900 " + (t2.length > 4 ? 16 : 20) + "px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t2, x, bot - 37); g.restore(); }
// Conrad mit Düsen-Maschine auf dem Rücken
function drawFlyer(g, x, y, s, o = {}) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s);
  if (o.thrust) for (let i = 0; i < 7; i++) { const k = 1 + Math.random() * .3; ell(g, -58 - i * 7 * k, 2 + i * 4.4 + (Math.random() - .5) * 4, (7 - i * .7) * k, (5 - i * .5) * k); g.fillStyle = ["#14141e", "#2a5ad8", "#d0202e"][(i + (frame >> 1)) % 3]; g.fill(); }
  drawMachine(g, -18, -28, 3.6, PI - .5, o.thrust);
  drawKonrad(g, 0, 22, 1, { pose: "jump", noShadow: 1, laugh: o.laugh, mad: o.mad });
  if (o.shield) { g.globalAlpha = .35 + .15 * Math.sin(frame * .3); ell(g, -4, -12, 44, 48); g.fillStyle = "#ff3a5a"; g.fill(); g.globalAlpha = 1; }
  g.restore(); }
// ---------- Spiel
let G = null, mode = "title", paused = false, overT = 0, cam = 0, fx = [], obs = [], items = [], foes = [], hold = false, shakeT = 0;
const PX = 210, FS = 1.25, FLOOR = 352;
function newGame() { G = { y: 170, vy: 0, score: 0, coins: 0, sp: 2.8, gap: 210, next: 900, dead: 0, deadT: 0, shield: 0, rec: false, laughed: false, t: 0, rot: 0 };
  obs = []; items = []; foes = []; fx = []; cam = 0; mode = "play"; paused = false; startMusic(); setTimeout(() => sayC(LINES_D.start, 3), 300); }
function spawnObs() { const g = G, gap = g.gap, cy = 70 + gap / 2 + Math.random() * (FLOOR - 140 - gap), x = cam + 860;
  obs.push({ x, top: cy - gap / 2, bot: cy + gap / 2, k: Math.random() * 6 | 0, done: false });
  if (Math.random() < .7) for (let i = 0; i < 3; i++) items.push({ k: "coin", x: x + 130 + i * 26, y: cy + Math.sin(i) * 10 });
  else if (Math.random() < .35) items.push({ k: "ink", x: x + 150, y: cy });
  if (g.score > 8 && Math.random() < .2 + Math.min(.2, g.score / 150)) { const fy = cy + (Math.random() < .5 ? -1 : 1) * (gap / 2 - 30); foes.push({ x: x + 150, y: fy, by: fy, t: Math.random() * 9, vx: -.8 - Math.random() * 1.2, happy: 0 }); } }
function crash() { const g = G; if (g.dead) return; if (g.shield > 0) return; g.dead = 1; g.deadT = 0; g.vy = -6; shakeT = 16; sThud(); mOn = false; setTimeout(() => sayC(LINES_D.dumm, 3), 450); }
function update() { frame++;
  if (mode !== "play") { overT++; cam += 1.4; return; }
  if (paused) return;
  const g = G; g.t++; if (shakeT > 0) shakeT--;
  for (const f of fx) { f.life--; if (f.vx !== undefined) { f.x += f.vx; f.y += f.vy; f.vy += .2; } } fx = fx.filter(f => f.life > 0);
  if (g.dead) { g.deadT++; g.vy += .5; g.y = Math.min(FLOOR - 10, g.y + g.vy); g.rot += .12; if (g.deadT > 90) { mode = "over"; overT = 0; if (g.score > best) { best = g.score; g.rec = true; saveBest(); } } return; }
  // Flug: Halten gibt Schub
  if (g.t < 70 && !g.tapped) { g.vy = Math.sin(g.t * .1) * .6; } // Start: schwebt, bis du tippst
  else if (hold) { g.vy -= .36; if (g.t % 6 === 0) sBuzz(); } else g.vy += .24; g.vy = Math.max(-5, Math.min(4.8, g.vy)); g.y += g.vy; g.rot = g.vy * .05;
  if (g.y < 46) { g.y = 46; g.vy = Math.max(0, g.vy); }
  if (g.y > FLOOR - 24) { if (g.shield > 0) { g.y = FLOOR - 24; g.vy = -5; } else { crash(); return; } }
  if (g.shield > 0) g.shield--;
  g.sp = Math.min(4.8, 2.6 + g.score * .035); g.gap = Math.max(165, 210 - g.score * .8); cam += g.sp;
  if (cam + 860 > g.next) { spawnObs(); g.next = cam + 860 + Math.max(240, 300 - g.score * 1.5); }
  // Hitbox von Conrad (großzügig)
  const hx = cam + PX, hy = g.y - 16, hw = 17, hh = 26;
  for (const o of obs) { if (!o.done && o.x < hx - 40) { o.done = true; g.score++; tone(880, 1320, .08, .04, "square"); if (g.score > best && best > 0 && !g.laughed) { g.laughed = true; sayC(LINES_D.lache, 3); addPts(PX, g.y - 90, "Neuer Rekord!"); } else if (g.score % 15 === 0) sayC(Math.random() < .5 ? LINES_D.lache : LINES_D.angst, 1); }
    const lampHit = hx + hw > o.x - 10 && hx - hw < o.x + 10 && hy + hh > o.bot, lampHead = hx + hw > o.x + 10 && hx - hw < o.x + 54 && hy + hh > o.bot - 38 && hy - hh < o.bot - 20;
    const signHit = hx + hw > o.x - 48 && hx - hw < o.x + 48 && hy - hh < o.top;
    if (lampHit || lampHead || signHit) { if (g.shield > 0) continue; crash(); return; } }
  obs = obs.filter(o => o.x > cam - 140);
  for (const it of items) { if (it.got) continue; if (Math.abs(it.x - hx) < 26 && Math.abs(it.y - hy) < 40) { it.got = 1; if (it.k === "coin") { g.coins++; sCoin(); } else { g.shield = 300; sPower(); addPts(PX, g.y - 90, "Unverwundbar!"); if (Math.random() < .6) sayC(LINES_D.lache, 2); } } }
  items = items.filter(it => !it.got && it.x > cam - 40);
  for (const f of foes) { f.t += .12; f.x += f.vx; f.y = f.by + Math.sin(f.t) * 12; if (f.happy) { f.y -= (f.happy++) * .6; continue; }
    if (Math.abs(f.x - hx) < 26 && Math.abs(f.y - hy) < 30) { if (g.shield > 0) { f.happy = 1; noise(.12, .1, 600); g.coins += 2; addPts(f.x - cam, f.y - 30, "+2 €"); } else { crash(); return; } } }
  foes = foes.filter(f => f.x > cam - 60 && f.happy < 80);
  if (hold && g.t % 2 === 0) fx.push({ x: hx - 70, y: g.y - 6 + Math.random() * 8, vx: -2 - Math.random() * 2, vy: .4 + Math.random(), life: 30, col: ["#14141e", "#2a5ad8", "#d0202e"][(Math.random() * 3) | 0] }); }
function boost() { const g = G; if (!g || g.dead) return; g.tapped = true; g.vy = Math.min(g.vy, -3.4); sBuzz(); }
function addPts(x, y, s) { fx.push({ t: "pts", x: x + cam, y, s, life: 70 }); }
// ---------- Zeichnen
function txt(s, x, y, size, col = "#fff", al = "center", ol = OL) { c.font = "900 " + size + "px system-ui, Roboto, Arial, sans-serif"; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round"; if (ol) { c.lineWidth = size / 4; c.strokeStyle = ol; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function pill(x, y, w, h, r, fill, ol = OL, lw = 2.5) { rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); if (ol) { c.strokeStyle = ol; c.lineWidth = lw; c.stroke(); } }
function drawScene() { drawCity(c, cam * .6); const off = -(cam % 48); drawGround(c, off - 48, FLOOR, 900);
  for (const o of obs) { const x = o.x - cam; if (x < -120 || x > 900) continue; drawLamp(c, x, o.bot); drawSign(c, x, o.top, o.k); }
  for (const it of items) { const x = it.x - cam; if (it.k === "coin") drawCoinE(c, x, it.y, 1.8); else drawInkBottle(c, x, it.y + 8, 2.2, "#d0202e"); }
  for (const f of foes) drawPigeon(c, f.x - cam, f.y, 2.3, { dir: -1, t: f.t * 3, happy: f.happy }); }
function drawBubble() { if (!bubble) return; bubble.t--; if (bubble.t <= 0) { bubble = null; return; }
  c.font = "900 15px system-ui, Arial"; const w = Math.min(560, c.measureText(bubble.txt).width + 28), x = mode === "over" ? 10 : Math.max(10, Math.min(W - w - 10, (mode === "play" ? PX : 400) - w / 2)), y = mode === "play" ? (G && G.y < 190 ? 296 : 54) : mode === "over" ? 8 : 300;
  pill(x, y, w, 34, 14, "#fff"); txt(bubble.txt, x + w / 2, y + 17, 15, OL, "center", null); }
function drawPlay() { const g = G; c.save(); if (shakeT > 0) c.translate((Math.random() - .5) * shakeT, (Math.random() - .5) * shakeT);
  drawScene();
  for (const f of fx) { if (f.t === "pts") { c.globalAlpha = Math.min(1, f.life / 25); txt(f.s, f.x - cam, f.y - (70 - f.life) * .6, 17, "#ffe45a"); c.globalAlpha = 1; } else { c.globalAlpha = f.life / 30; ell(c, f.x - cam, f.y, 4, 3.4); c.fillStyle = f.col; c.fill(); c.globalAlpha = 1; } }
  drawFlyer(c, PX, g.y, FS, { rot: g.rot, thrust: hold && !g.dead, shield: g.shield > 0 && (g.shield > 60 || (g.shield >> 3) % 2), laugh: g.shield > 0, mad: g.dead });
  c.restore();
  pill(340, 8, 120, 42, 20, "rgba(0,0,0,.5)", null); txt("" + g.score, 400, 30, 28, "#fff", "center", null);
  pill(12, 8, 104, 32, 16, "rgba(0,0,0,.5)", null); drawCoinE(c, 32, 24, 1.6); txt("" + g.coins, 74, 25, 17, "#ffe45a", "center", null);
  pill(W - 52, 6, 42, 38, 12, "rgba(255,255,255,.85)"); txt("II", W - 31, 26, 15, OL, "center", null);
  if (g.t < 260) { c.globalAlpha = Math.min(1, (260 - g.t) / 40); pill(250, 318, 300, 34, 16, "rgba(10,6,20,.7)", null); txt("Tippen = Schub · Halten = mehr Gas", 400, 335, 15, "#fff", "center", null); c.globalAlpha = 1; }
  drawBubble();
  if (paused) { c.fillStyle = "rgba(10,6,20,.75)"; c.fillRect(0, 0, W, H); txt("Pause", 400, 80, 46); ["▶ Weiter", "↺ Neu starten", "⌂ Startbild"].forEach((l, i) => { pill(290, 120 + i * 58, 220, 46, 23, "#fff"); txt(l, 400, 144 + i * 58, 20, OL, "center", null); }); } }
function drawTitle() { drawScene(); c.fillStyle = "rgba(10,6,20,.35)"; c.fillRect(0, 0, W, H);
  c.save(); c.translate(400, 66); c.rotate(-.03); c.shadowColor = "#3ae0ff"; c.shadowBlur = 24; txt("NADEL-FLUG", 0, 0, 56, "#5ae8ff", "center", "#0a1a2a"); c.shadowBlur = 0; c.restore();
  txt("Conrad und seine Düsen-Maschine", 400, 108, 16, "#fff");
  drawFlyer(c, 170, 220 + Math.sin(frame * .06) * 14, 1.5, { thrust: true, rot: -.08, laugh: frame % 240 > 190 });
  pill(305, 190, 190, 56, 28, lgr(c, 0, 190, 0, 246, ["#5ae8ff", "#1a8ac8"])); txt("▶ Abheben!", 400, 218, 22, "#fff");
  txt("Rekord: " + best, 400, 270, 17, "#ffe45a");
  pill(12, 8, 110, 40, 20, "#fff"); txt("⬅ Menü", 67, 29, 17, OL, "center", null);
  pill(W - 56, 8, 44, 44, 12, "#fff"); txt(musicOn ? "♫" : "✕", W - 34, 31, 18, OL, "center", null);
  drawBubble(); }
function drawOver() { const g = G; drawScene(); c.fillStyle = "rgba(10,6,20,.6)"; c.fillRect(0, 0, W, H);
  drawFlyer(c, 190, 250, 1.6, { rot: .25, mad: 1 });
  pill(380, 50, 360, 210, 22, "rgba(255,255,255,.95)"); txt("ABGESTÜRZT!", 560, 84, 30, "#c81e2c", "center", null);
  txt("Geschafft: " + g.score, 560, 128, 26, "#1a8ac8", "center", null); txt("Trinkgeld: " + g.coins + " €", 560, 166, 18, OL, "center", null);
  txt(g.rec ? "★ NEUER REKORD! ★" : "Rekord: " + best, 560, 210, 18, g.rec ? "#e0a010" : OL, "center", null);
  if (overT > 40) { pill(400, 286, 170, 50, 25, lgr(c, 0, 286, 0, 336, ["#5ae8ff", "#1a8ac8"])); txt("↺ Nochmal", 485, 311, 18, "#fff"); pill(582, 286, 150, 50, 25, "#fff"); txt("⌂ Start", 657, 311, 18, OL, "center", null); }
  drawBubble(); }
function render() { c.setTransform(D, 0, 0, D, 0, 0); c.imageSmoothingEnabled = true; if (mode === "title") drawTitle(); else if (mode === "over") drawOver(); else drawPlay(); }
// ---------- Eingabe
const ptr = new Set();
function stageXY(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
cv.addEventListener("pointerdown", e => { ac(); unlockSpeech(); const [x, y] = stageXY(e); if (mode !== "play" || paused) { tap(x, y); return; } if (x > W - 60 && y < 50) { paused = true; hold = false; return; } ptr.add(e.pointerId); hold = true; boost(); });
const upP = e => { ptr.delete(e.pointerId); hold = ptr.size > 0; }; cv.addEventListener("pointerup", upP); cv.addEventListener("pointercancel", upP);
addEventListener("keydown", e => { ac(); if (e.key === " " || e.key === "ArrowUp") { if (mode === "play" && !paused) { if (!hold) boost(); hold = true; } else if (!e.repeat) tap(400, 218); e.preventDefault(); } if (e.key === "Escape") window.pjBack(); });
addEventListener("keyup", e => { if (e.key === " " || e.key === "ArrowUp") hold = false; });
function tap(x, y) {
  if (mode === "title") { if (x < 130 && y < 56) { location.href = "index.html"; return; } if (x > W - 64 && y < 60) { musicOn = !musicOn; return; } if (y > 180 && y < 256 && x > 290 && x < 510) { newGame(); return; } if (x < 300 && y > 150) sayC(LINES_D.lache, 2); return; }
  if (mode === "over") { if (overT < 40) return; if (y > 276 && y < 346) { if (x > 395 && x < 575) newGame(); else if (x > 575 && x < 740) { mode = "title"; mOn = true; } } return; }
  if (paused) { const i = Math.floor((y - 120) / 58); if (x > 290 && x < 510 && i >= 0 && i < 3) { if (i === 0) paused = false; else if (i === 1) { paused = false; newGame(); } else { paused = false; mode = "title"; mOn = true; } } } }
window.pjBack = () => { if (mode === "play" && !paused) { paused = true; hold = false; return true; } if (paused) { paused = false; mode = "title"; mOn = true; return true; } if (mode === "over") { mode = "title"; return true; } location.href = "index.html"; return true; };
// ---------- Schleife
let last = performance.now(), acc = 0;
function loop(now) { acc += Math.min(100, now - last); last = now; while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; } musicFL(); render(); requestAnimationFrame(loop); }
mOn = true; requestAnimationFrame(loop);
// Test-Haken
window.__fl = { get G() { return G; }, get mode() { return mode; }, get obs() { return obs; }, newGame, set hold(v) { hold = v; }, step(n) { for (let i = 0; i < n; i++) update(); render(); } };
