// Buch des Pharao: Walzen-Automat im Ägypten-Look (Spielgeld)
"use strict";
const cv = document.getElementById('c'), g = cv.getContext('2d');
const VW = 800, VH = 370; let SC = 1, OX = 0, OY = 0, DPR = 1;
function resize() { DPR = Math.min(devicePixelRatio || 1, 2.5); cv.width = innerWidth * DPR; cv.height = innerHeight * DPR; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; SC = Math.min(innerWidth / VW, innerHeight / VH); OX = (innerWidth - VW * SC) / 2; OY = (innerHeight - VH * SC) / 2; }
addEventListener('resize', resize); resize();
const rnd = Math.random, PI = Math.PI, TAU = PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const lg = (x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); return q; };
const GOLD = ['#fff6c0', '#ffd35a', '#c8901a', '#7a4a08'];

// ---------------- Ton
let AC = null, master = null, NB = null, musicOn = true;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .7; master.connect(AC.destination); NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function noise(dur, vol, freq, type = 'lowpass', t0 = 0) { const a = ac(); if (!a) return; const t = a.currentTime + t0, s = a.createBufferSource(); s.buffer = NB; const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; const gn = a.createGain(); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(gn); gn.connect(master); s.start(t); s.stop(t + dur); }
function tone(f0, f1, dur, vol, type = 'sine', t0 = 0) { const a = ac(); if (!a) return; const t = a.currentTime + t0, o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); const gn = a.createGain(); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(gn); gn.connect(master); o.start(t); o.stop(t + dur + .02); }
const hz = n => 440 * 2 ** ((n - 69) / 12);
const SND = {
  start() { noise(.3, .4, 900, 'bandpass'); tone(200, 400, .2, .1, 'triangle'); },
  stop() { noise(.09, .7, 400); tone(160, 70, .1, .35, 'triangle'); },
  book(n) { tone(hz(48 + n * 5), hz(48 + n * 5), .9, .35, 'sine'); tone(hz(60 + n * 5), hz(60 + n * 5), .7, .15, 'triangle'); noise(.4, .5, 300); },
  tick() { tone(1500 + rnd() * 300, 1500, .03, .06, 'square'); },
  win() { [0, 4, 7].forEach((n, i) => tone(hz(72 + n), hz(72 + n), .15, .15, 'square', i * .07)); },
  big() { [0, 4, 7, 12, 7, 12, 16, 19].forEach((n, i) => tone(hz(67 + n), hz(67 + n), .25, .18, 'square', i * .12)); },
  fanfare() { [0, 7, 12, 15, 14, 12, 19, 24].forEach((n, i) => { tone(hz(62 + n), hz(62 + n), .3, .2, 'sawtooth', i * .16); tone(hz(50 + n), hz(50 + n), .3, .12, 'triangle', i * .16); }); },
  page() { noise(.12, .35, 3000, 'highpass'); }, expand() { tone(300, 1200, .6, .18, 'sawtooth'); noise(.6, .3, 4000, 'highpass'); },
  click() { tone(1800, 1600, .03, .2, 'square'); }, card() { noise(.08, .5, 2500, 'bandpass'); }, lose() { tone(300, 80, .6, .3, 'sawtooth'); }, coin() { tone(2000, 2400, .06, .1, 'square'); tone(2400, 2800, .08, .08, 'square', .05); },
};
// leise Musik: Bordun + Melodie in ägyptischer Tonleiter
let mus = null;
function musicStart() { if (mus || !musicOn) return; const a = ac(); if (!a) return; const gn = a.createGain(); gn.gain.value = .06; gn.connect(master); mus = { gn, t: a.currentTime + .1, step: 0, iv: setInterval(musSched, 60) }; }
function musicStop() { if (!mus) return; clearInterval(mus.iv); try { mus.gn.disconnect(); } catch (e) { } mus = null; }
const SCALE = [0, 1, 4, 5, 7, 8, 11, 12], MEL = [0, 2, 3, 4, 3, 2, 1, 2, 4, 5, 6, 7, 6, 4, 3, 2];
function musSched() { if (!mus || !AC) return; const st = .3; while (mus.t < AC.currentTime + .4) { const i = mus.step;
  const n = (i % 2 === 0 || rnd() < .3) ? 62 + SCALE[MEL[(i >> 1) % 16]] : 0;
  if (n) { const o = AC.createOscillator(), gg = AC.createGain(); o.type = 'triangle'; o.frequency.value = hz(n); gg.gain.setValueAtTime(.5, mus.t); gg.gain.exponentialRampToValueAtTime(.001, mus.t + st * 1.8); o.connect(gg); gg.connect(mus.gn); o.start(mus.t); o.stop(mus.t + st * 2); }
  if (i % 8 === 0) { const o = AC.createOscillator(), gg = AC.createGain(); o.type = 'sine'; o.frequency.value = hz(38); gg.gain.setValueAtTime(.9, mus.t); gg.gain.exponentialRampToValueAtTime(.001, mus.t + st * 7.5); o.connect(gg); gg.connect(mus.gn); o.start(mus.t); o.stop(mus.t + st * 8); }
  mus.t += st; mus.step++; } }
// Conrads Stimme
const voxBuf = {};
function say(txt) { const a = ac(), b64 = typeof VOX !== 'undefined' && VOX.d && VOX.d[txt]; if (a && b64) { const go = b => { const s = a.createBufferSource(); s.buffer = b; const gn = a.createGain(); gn.gain.value = 1.5; s.connect(gn); gn.connect(master); s.start(); };
  if (voxBuf[txt]) go(voxBuf[txt]); else a.decodeAudioData(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer).then(b => { voxBuf[txt] = b; go(b); }).catch(() => { }); } }

// ---------------- Symbole zeichnen (einmal, in Puffer)
const SW_ = 104, SH_ = 78, Q = 2; const symC = [], symBlur = [];
function mk(w, h, f) { const c = document.createElement('canvas'); c.width = w * Q; c.height = h * Q; const x = c.getContext('2d'); x.scale(Q, Q); f(x, w, h); return c; }
function goldStroke(x, path, lw = 2.5) { x.lineJoin = 'round'; x.strokeStyle = '#3a2204'; x.lineWidth = lw + 2; path(); x.stroke(); x.strokeStyle = '#ffd35a'; x.lineWidth = lw; x.stroke(); }
function drawCard(x, w, h, ch, cols) {
  x.save(); x.translate(w / 2, h / 2 + 2); x.font = `900 ${ch.length > 1 ? 46 : 54}px Georgia, "Times New Roman", serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = '#2a1404'; x.strokeText(ch, 0, 0); x.lineWidth = 5; x.strokeStyle = (() => { const q = x.createLinearGradient(0, -26, 0, 26); GOLD.forEach((c, i) => q.addColorStop(i / 3, c)); return q; })(); x.strokeText(ch, 0, 0);
  const q = x.createLinearGradient(0, -26, 0, 26); q.addColorStop(0, cols[0]); q.addColorStop(.5, cols[1]); q.addColorStop(1, cols[2]); x.fillStyle = q; x.fillText(ch, 0, 0);
  x.globalAlpha = .45; x.fillStyle = '#fff'; x.save(); x.beginPath(); x.rect(-40, -28, 80, 20); x.clip(); x.fillText(ch, 0, 0); x.restore(); x.globalAlpha = 1;
  // kleiner Edelstein
  x.beginPath(); x.arc(ch.length > 1 ? 30 : 24, 18, 5, 0, TAU); x.fillStyle = cols[1]; x.fill(); x.lineWidth = 2; x.strokeStyle = '#ffd35a'; x.stroke(); x.beginPath(); x.arc((ch.length > 1 ? 30 : 24) - 1.5, 16.5, 1.6, 0, TAU); x.fillStyle = '#fff'; x.fill();
  x.restore();
}
function drawScarab(x, w, h) { x.save(); x.translate(w / 2, h / 2 + 2);
  x.strokeStyle = '#2a1404'; x.lineWidth = 3; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(s * 10, -4 + i * 9); x.quadraticCurveTo(s * 26, -10 + i * 12, s * 30, 2 + i * 10); x.stroke(); }
  // Flügel
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 6, -10); x.bezierCurveTo(s * 44, -34, s * 50, 2, s * 40, 10); x.bezierCurveTo(s * 30, 4, s * 18, 0, s * 6, 2); x.closePath(); x.fillStyle = (() => { const q = x.createLinearGradient(0, -30, 0, 10); q.addColorStop(0, '#7ae0ff'); q.addColorStop(1, '#1a5a9a'); return q; })(); x.fill(); x.lineWidth = 2; x.strokeStyle = '#ffd35a'; x.stroke();
    for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(s * 8, -6 + k * 2); x.quadraticCurveTo(s * (18 + k * 7), -22 + k * 4, s * (36 + k), -2 + k * 3); x.strokeStyle = 'rgba(255,230,140,.7)'; x.lineWidth = 1; x.stroke(); } }
  x.beginPath(); x.ellipse(0, 6, 14, 18, 0, 0, TAU); x.fillStyle = (() => { const q = x.createRadialGradient(-4, 0, 2, 0, 6, 20); q.addColorStop(0, '#6af0b0'); q.addColorStop(.6, '#0a8a6a'); q.addColorStop(1, '#03392a'); return q; })(); x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#ffd35a'; x.stroke();
  x.beginPath(); x.moveTo(0, -10); x.lineTo(0, 24); x.strokeStyle = '#ffd35a'; x.lineWidth = 1.5; x.stroke();
  x.beginPath(); x.ellipse(0, -14, 9, 7, 0, 0, TAU); x.fillStyle = '#0a5a4a'; x.fill(); x.strokeStyle = '#ffd35a'; x.lineWidth = 2; x.stroke();
  x.beginPath(); x.arc(0, -26, 8, 0, TAU); x.fillStyle = (() => { const q = x.createRadialGradient(-2, -28, 1, 0, -26, 9); q.addColorStop(0, '#fff6a0'); q.addColorStop(1, '#e05a1a'); return q; })(); x.fill(); x.strokeStyle = '#7a3a04'; x.lineWidth = 1.5; x.stroke();
  x.beginPath(); x.ellipse(-4, 2, 3, 7, -.3, 0, TAU); x.fillStyle = 'rgba(255,255,255,.35)'; x.fill(); x.restore(); }
function drawStatue(x, w, h) { x.save(); x.translate(w / 2, h / 2 + 4); // Schakal-Gott, schwarz mit Gold
  const gold = (() => { const q = x.createLinearGradient(0, -30, 0, 30); GOLD.forEach((c, i) => q.addColorStop(i / 3, c)); return q; })();
  x.beginPath(); x.moveTo(-26, 30); x.quadraticCurveTo(-28, 8, -12, 2); x.lineTo(12, 2); x.quadraticCurveTo(28, 8, 26, 30); x.closePath(); x.fillStyle = gold; x.fill(); x.strokeStyle = '#3a2204'; x.lineWidth = 2; x.stroke();
  for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(0, 2, 15 + i * 4, .25, PI - .25); x.strokeStyle = ['#1a5ab0', '#c81e2c', '#1a5ab0', '#3ab07a'][i]; x.lineWidth = 2.6; x.stroke(); }
  x.beginPath(); x.moveTo(-9, 4); x.lineTo(-10, -14); x.lineTo(-16, -38); x.lineTo(-6, -24); x.lineTo(4, -24); x.lineTo(12, -38); x.lineTo(10, -14); x.lineTo(26, -8); x.lineTo(28, -3); x.lineTo(10, 0); x.lineTo(9, 4); x.closePath();
  x.fillStyle = (() => { const q = x.createLinearGradient(-10, -30, 20, 0); q.addColorStop(0, '#4a4a5a'); q.addColorStop(1, '#0a0a12'); return q; })(); x.fill(); x.strokeStyle = '#ffd35a'; x.lineWidth = 2; x.stroke();
  x.beginPath(); x.moveTo(-1, -14); x.lineTo(7, -16); x.lineTo(4, -12); x.closePath(); x.fillStyle = '#ffd35a'; x.fill();
  x.beginPath(); x.moveTo(-12, -26); x.lineTo(-10, -18); x.strokeStyle = '#ffd35a'; x.lineWidth = 1.5; x.stroke(); x.beginPath(); x.moveTo(10, -26); x.lineTo(8, -18); x.stroke();
  x.restore(); }
function drawPharao(x, w, h) { x.save(); x.translate(w / 2, h / 2 + 2);
  const gold = (() => { const q = x.createLinearGradient(-20, -34, 20, 34); GOLD.forEach((c, i) => q.addColorStop(i / 3, c)); return q; })();
  // Kopftuch mit Streifen
  x.beginPath(); x.moveTo(0, -36); x.bezierCurveTo(30, -36, 30, -10, 34, 34); x.lineTo(-34, 34); x.bezierCurveTo(-30, -10, -30, -36, 0, -36); x.closePath(); x.fillStyle = gold; x.fill(); x.save(); x.clip();
  for (let i = -40; i < 40; i += 7) { x.beginPath(); x.moveTo(-40, i); x.quadraticCurveTo(0, i - 10, 40, i); x.lineWidth = 3.2; x.strokeStyle = '#1a3a9a'; x.stroke(); } x.restore(); x.lineWidth = 2; x.strokeStyle = '#3a2204'; x.stroke();
  // Gesicht
  x.beginPath(); x.ellipse(0, -2, 15, 20, 0, 0, TAU); x.fillStyle = gold; x.fill(); x.strokeStyle = '#7a4a08'; x.lineWidth = 1.5; x.stroke();
  for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 6, -6, 4.2, 2.4, 0, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(s * 6, -6, 1.8, 0, TAU); x.fillStyle = '#111'; x.fill(); x.beginPath(); x.moveTo(s * 2, -6); x.lineTo(s * 13, -7); x.lineTo(s * 16, -3); x.strokeStyle = '#111'; x.lineWidth = 1.6; x.stroke(); x.beginPath(); x.moveTo(s * 2, -11); x.quadraticCurveTo(s * 7, -14, s * 12, -11); x.strokeStyle = '#1a3a9a'; x.lineWidth = 2; x.stroke(); }
  x.beginPath(); x.moveTo(0, -4); x.lineTo(-2, 4); x.lineTo(2, 4); x.strokeStyle = '#7a4a08'; x.lineWidth = 1.3; x.stroke(); x.beginPath(); x.moveTo(-5, 9); x.quadraticCurveTo(0, 11, 5, 9); x.strokeStyle = '#7a2a08'; x.lineWidth = 2; x.stroke();
  // Bart und Kobra
  x.beginPath(); x.roundRect(-3.5, 16, 7, 14, 2); x.fillStyle = '#1a3a9a'; x.fill(); x.strokeStyle = '#ffd35a'; x.lineWidth = 1.5; x.stroke();
  x.beginPath(); x.moveTo(0, -38); x.quadraticCurveTo(-6, -30, 0, -24); x.quadraticCurveTo(6, -30, 0, -38); x.fillStyle = '#c81e2c'; x.fill(); x.strokeStyle = '#ffd35a'; x.stroke();
  x.restore(); }
function drawExplorer(x, w, h) { x.save(); x.translate(w / 2, h / 2 + 4); // Forscher mit Tropenhelm
  x.beginPath(); x.moveTo(-30, 34); x.quadraticCurveTo(-28, 12, -12, 10); x.lineTo(12, 10); x.quadraticCurveTo(28, 12, 30, 34); x.closePath(); x.fillStyle = (() => { const q = x.createLinearGradient(0, 10, 0, 34); q.addColorStop(0, '#c8a870'); q.addColorStop(1, '#8a6a3a'); return q; })(); x.fill(); x.strokeStyle = '#3a2204'; x.lineWidth = 1.5; x.stroke();
  x.beginPath(); x.moveTo(-10, 10); x.lineTo(0, 22); x.lineTo(10, 10); x.fillStyle = '#c81e2c'; x.fill(); // Halstuch
  x.beginPath(); x.ellipse(0, -4, 13, 15, 0, 0, TAU); x.fillStyle = (() => { const q = x.createRadialGradient(-4, -8, 2, 0, -4, 16); q.addColorStop(0, '#ffd8b0'); q.addColorStop(1, '#c8865a'); return q; })(); x.fill(); x.strokeStyle = '#5a2a0a'; x.lineWidth = 1.3; x.stroke();
  for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 5, -5, 1.8, 0, TAU); x.fillStyle = '#1a1a2a'; x.fill(); x.beginPath(); x.moveTo(s * 2, -9); x.lineTo(s * 8, -10); x.strokeStyle = '#4a2a0a'; x.lineWidth = 1.8; x.stroke(); }
  x.beginPath(); x.moveTo(-8, 4); x.quadraticCurveTo(-4, 1, 0, 3); x.quadraticCurveTo(4, 1, 8, 4); x.quadraticCurveTo(4, 6, 0, 5); x.quadraticCurveTo(-4, 6, -8, 4); x.fillStyle = '#5a3010'; x.fill(); // Schnurrbart
  x.beginPath(); x.arc(0, 7.5, 3, .2, PI - .2); x.strokeStyle = '#7a2a0a'; x.lineWidth = 1.2; x.stroke();
  // Tropenhelm
  x.beginPath(); x.ellipse(0, -14, 26, 6, 0, 0, TAU); x.fillStyle = '#d8c49a'; x.fill(); x.strokeStyle = '#5a4020'; x.lineWidth = 1.5; x.stroke();
  x.beginPath(); x.moveTo(-15, -14); x.bezierCurveTo(-15, -38, 15, -38, 15, -14); x.closePath(); x.fillStyle = (() => { const q = x.createLinearGradient(-15, -36, 15, -14); q.addColorStop(0, '#f4e4c0'); q.addColorStop(1, '#a8906a'); return q; })(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(-15, -18); x.quadraticCurveTo(0, -15, 15, -18); x.lineWidth = 3; x.strokeStyle = '#6a4a2a'; x.stroke(); x.beginPath(); x.arc(0, -36, 2.5, 0, TAU); x.fillStyle = '#a8906a'; x.fill();
  x.restore(); }
function drawBook(x, w, h, open) { x.save(); x.translate(w / 2, h / 2 + 2);
  x.shadowColor = 'rgba(255,200,60,.8)'; x.shadowBlur = 14;
  x.beginPath(); x.roundRect(-26, -32, 52, 64, 4); x.fillStyle = (() => { const q = x.createLinearGradient(-26, -32, 26, 32); q.addColorStop(0, '#c8502a'); q.addColorStop(.5, '#8a2a14'); q.addColorStop(1, '#4a1408'); return q; })(); x.fill(); x.shadowBlur = 0;
  x.fillStyle = '#f4e8c8'; x.fillRect(22, -29, 5, 58); x.strokeStyle = '#c8b48a'; x.lineWidth = .7; for (let i = -26; i < 28; i += 3) { x.beginPath(); x.moveTo(22, i); x.lineTo(27, i); x.stroke(); }
  x.lineWidth = 2.5; x.strokeStyle = '#ffd35a'; x.beginPath(); x.roundRect(-21, -27, 40, 54, 3); x.stroke(); x.lineWidth = 1; x.beginPath(); x.roundRect(-18, -24, 34, 48, 2); x.stroke();
  for (const [cx, cy] of [[-21, -27], [19, -27], [-21, 27], [19, 27]]) { x.beginPath(); x.arc(cx, cy, 3, 0, TAU); x.fillStyle = '#ffd35a'; x.fill(); }
  // Auge
  x.save(); x.translate(-1, -2); x.beginPath(); x.moveTo(-13, 0); x.quadraticCurveTo(0, -11, 13, 0); x.quadraticCurveTo(0, 9, -13, 0); x.fillStyle = '#ffd35a'; x.fill(); x.beginPath(); x.arc(0, 0, 4.5, 0, TAU); x.fillStyle = '#1a3a9a'; x.fill(); x.beginPath(); x.arc(-1, -1, 1.4, 0, TAU); x.fillStyle = '#fff'; x.fill();
  x.beginPath(); x.moveTo(-14, -9); x.quadraticCurveTo(0, -16, 13, -8); x.strokeStyle = '#ffd35a'; x.lineWidth = 2.2; x.stroke(); x.beginPath(); x.moveTo(-2, 6); x.lineTo(-4, 16); x.quadraticCurveTo(-8, 18, -10, 14); x.moveTo(4, 5); x.quadraticCurveTo(12, 10, 14, 16); x.stroke(); x.restore();
  x.restore(); }
const SYM_DRAW = [
  (x, w, h) => drawCard(x, w, h, '10', ['#9ad4ff', '#2a6ae0', '#0a2a7a']), (x, w, h) => drawCard(x, w, h, 'J', ['#a8ffd0', '#1ab06a', '#0a4a2a']), (x, w, h) => drawCard(x, w, h, 'Q', ['#f0b0ff', '#a03ae0', '#4a0a7a']),
  (x, w, h) => drawCard(x, w, h, 'K', ['#ffc0a0', '#e04a2a', '#7a1a0a']), (x, w, h) => drawCard(x, w, h, 'A', ['#ffe8a0', '#e0a020', '#7a4a0a']),
  drawScarab, drawStatue, drawPharao, drawExplorer, drawBook];
const SYM_NAME = ['Zehn', 'Bube', 'Dame', 'König', 'Ass', 'Skarabäus', 'Anubis', 'Pharao', 'Forscher', 'Buch'];
function buildSyms() { for (let i = 0; i < 10; i++) { symC[i] = mk(SW_, SH_, SYM_DRAW[i]); symBlur[i] = mk(SW_, SH_ + 30, (x, w, h) => { try { x.filter = 'blur(2.5px)'; } catch (e) { } for (let k = 0; k < 4; k++) { x.globalAlpha = .35; x.drawImage(symC[i], 0, k * 8, SW_, SH_); } }); } }
buildSyms();

// ---------------- Hintergrund (Grabkammer)
let bgC = null;
function glyph(x, kind, cx, cy, s) { x.save(); x.translate(cx, cy); x.scale(s, s); x.strokeStyle = 'rgba(60,30,8,.55)'; x.fillStyle = 'rgba(60,30,8,.45)'; x.lineWidth = 1.6; x.lineCap = 'round';
  switch (kind % 9) {
    case 0: x.beginPath(); x.arc(0, -4, 4, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 10); x.moveTo(-5, 3); x.lineTo(5, 3); x.stroke(); break; // Ankh
    case 1: x.beginPath(); x.moveTo(-7, 0); x.quadraticCurveTo(0, -6, 7, 0); x.quadraticCurveTo(0, 5, -7, 0); x.stroke(); x.beginPath(); x.arc(0, 0, 2, 0, TAU); x.fill(); break; // Auge
    case 2: x.beginPath(); x.moveTo(-6, 6); x.lineTo(0, -6); x.lineTo(6, 6); x.closePath(); x.stroke(); break;
    case 3: for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-6, -4 + i * 4); x.lineTo(-2, -6 + i * 4); x.lineTo(2, -4 + i * 4); x.lineTo(6, -6 + i * 4); x.stroke(); } break; // Wasser
    case 4: x.beginPath(); x.ellipse(0, 2, 6, 3, 0, 0, TAU); x.stroke(); x.beginPath(); x.arc(-5, -2, 2, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(-3, 5); x.lineTo(-4, 9); x.moveTo(3, 5); x.lineTo(4, 9); x.stroke(); break; // Vogel
    case 5: x.beginPath(); x.arc(0, 0, 5, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, 0, 1.5, 0, TAU); x.fill(); break; // Sonne
    case 6: x.beginPath(); x.moveTo(-6, 6); x.lineTo(-6, -2); x.quadraticCurveTo(0, -9, 6, -2); x.lineTo(6, 6); x.stroke(); break;
    case 7: x.beginPath(); x.moveTo(0, -7); x.lineTo(0, 7); x.moveTo(-4, -3); x.quadraticCurveTo(0, -8, 4, -3); x.stroke(); break; // Papyrus
    default: x.fillRect(-5, -2, 10, 4); x.beginPath(); x.moveTo(-5, 5); x.lineTo(5, 5); x.stroke(); }
  x.restore(); }
function buildBG() { bgC = mk(VW, VH, (x) => {
  const q = x.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, '#3a2210'); q.addColorStop(.3, '#a8763a'); q.addColorStop(.7, '#8a5a28'); q.addColorStop(1, '#2a1608'); x.fillStyle = q; x.fillRect(0, 0, VW, VH);
  // Steinblöcke
  for (let y = 0; y < VH; y += 26) for (let i = -1; i < 12; i++) { const bx = i * 80 + (y / 26 % 2) * 40; x.fillStyle = `rgba(${rnd() < .5 ? '255,220,160' : '40,20,4'},${.04 + rnd() * .06})`; x.fillRect(bx + 1, y + 1, 78, 24); x.strokeStyle = 'rgba(40,20,4,.35)'; x.lineWidth = 1; x.strokeRect(bx + .5, y + .5, 79, 25); }
  for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(${rnd() < .5 ? '255,230,180' : '30,15,0'},${rnd() * .12})`; x.fillRect(rnd() * VW, rnd() * VH, 1.5, 1.5); }
  for (let col = 0; col < 2; col++) for (let y = 30; y < VH - 20; y += 22) for (let k = 0; k < 3; k++) glyph(x, (y * 7 + k * 3 + col * 5), (col ? VW - 52 : 22) + k * 15, y, 1);
  // Säulen links und rechts
  for (const sx of [70, VW - 70]) { const q2 = x.createLinearGradient(sx - 22, 0, sx + 22, 0); q2.addColorStop(0, '#5a3a18'); q2.addColorStop(.4, '#e8c07a'); q2.addColorStop(1, '#5a3a18'); x.fillStyle = q2; x.fillRect(sx - 20, 40, 40, VH - 110);
    for (let y = 60; y < VH - 80; y += 34) { x.fillStyle = 'rgba(30,60,140,.6)'; x.fillRect(sx - 20, y, 40, 5); x.fillStyle = 'rgba(200,40,30,.5)'; x.fillRect(sx - 20, y + 7, 40, 3); }
    x.fillStyle = '#c8a060'; x.fillRect(sx - 28, 34, 56, 10); x.fillRect(sx - 28, VH - 74, 56, 10); }
}); }
buildBG();

// ---------------- Zustand
const strips = makeStrips(rnd);
const RX = 133, RY = 54, RW = 107, RH = 80, GAP = 0; // Walzenfenster
const BETS = [1, 2, 5, 10, 20]; // je Linie
let st = { credit: 1000, bi: 1, auto: false, music: true }; try { Object.assign(st, JSON.parse(localStorage.getItem('ck_buch') || '{}')); } catch (e) { } musicOn = st.music !== false;
function save() { try { localStorage.setItem('ck_buch', JSON.stringify({ credit: st.credit, bi: st.bi, music: musicOn })); } catch (e) { } }
const lineBet = () => BETS[st.bi], totalBet = () => BETS[st.bi] * 10;
const reels = strips.map((s, r) => ({ s, p: Math.floor(rnd() * s.length), v: 0, state: 'idle', from: 0, to: 0, t: 0, dur: 0, stop: 0, landT: 0 }));
let phase = 'idle'; // idle, spin, show, book, freeIntro, expand, gamble, paytable, freeEnd
let grid = null, wins = [], showI = 0, showT = 0, winTotal = 0, winShown = 0, lastWin = 0, spinT = 0, anticip = false;
let free = { on: false, left: 0, total: 0, sym: -1, won: 0, idx: 0 }, introT = 0, expandT = 0, expandWin = null, bookPulse = 0, msg = null, gam = null, clock = 0, flash = 0, coins = [], bigT = 0;

function gridNow() { return reels.map(rl => [0, 1, 2].map(i => rl.s[((rl.p + i) % rl.s.length + rl.s.length) % rl.s.length])); }
function startSpin() {
  if (phase !== 'idle') return;
  if (!free.on) { if (st.credit < totalBet()) { msg = { t: 2, txt: 'Zu wenig Guthaben!' }; st.auto = false; return; } st.credit -= totalBet(); lastWin = 0; winShown = 0; }
  save(); ac(); musicStart(); SND.start();
  const res = spinGrid(strips, rnd); anticip = false;
  reels.forEach((rl, r) => { rl.state = 'spin'; rl.v = 0; rl.stop = res.stops[r]; rl.landT = .55 + r * .22; });
  grid = res.grid; wins = []; showI = 0; winTotal = 0; expandWin = null; phase = 'spin'; spinT = 0;
}
function landReel(rl) { // Ziel so setzen, dass die gewünschte Position oben liegt
  const L = rl.s.length; let t = Math.floor(rl.p) - 4; while (((t % L) + L) % L !== rl.stop) t--; rl.from = rl.p; rl.to = t; rl.t = 0; rl.dur = .42 + (rl.p - t) * .012; rl.state = 'land'; }
function updReels(dt) {
  spinT += dt; let booksSoFar = 0;
  reels.forEach((rl, r) => {
    if (rl.state === 'spin') { rl.v = Math.min(26, rl.v + dt * 90); rl.p -= rl.v * dt; if (spinT >= rl.landT) landReel(rl); }
    else if (rl.state === 'land') { rl.t += dt; const k = clamp(rl.t / rl.dur, 0, 1), e = 1 - Math.pow(1 - k, 3) + Math.sin(k * PI) * .06; rl.p = rl.from + (rl.to - rl.from) * e;
      if (k >= 1) { rl.p = rl.to; rl.state = 'idle'; SND.stop(); if (grid[r].includes(BOOK)) { const n = grid.slice(0, r + 1).filter(c => c.includes(BOOK)).length; SND.book(n); }
        // Spannung: zwei Bücher liegen, restliche Walzen drehen länger
        const nb = grid.slice(0, r + 1).filter(c => c.includes(BOOK)).length;
        if (nb >= 2 && r < 4 && !anticip) { anticip = true; for (let j = r + 1; j < 5; j++) reels[j].landT = spinT + .9 + (j - r - 1) * .9; } } }
  });
  if (reels.every(rl => rl.state === 'idle')) afterSpin();
}
function afterSpin() {
  wins = evalLines(grid, lineBet()); const nb = countBooks(grid);
  if (nb >= 3) wins.push({ book: true, n: nb, win: BOOK_PAY[nb] * totalBet() });
  winTotal = wins.reduce((a, w) => a + w.win, 0);
  if (free.on) { expandWin = evalExpand(grid, free.sym, lineBet()); }
  if (nb >= 3) { phase = 'book'; bookPulse = 0; SND.fanfare(); if (!free.on) say('Hähähähähä!'); return; }
  phase = 'show'; showT = 0; showI = 0; if (winTotal > 0) { winTotal >= totalBet() * 10 ? (SND.big(), bigT = 3) : SND.win(); }
}
function finishShow() {
  if (free.on && expandWin && phase !== 'expand') { phase = 'expand'; expandT = 0; SND.expand(); return; }
  const tot = winTotal + (expandWin ? expandWin.win : 0);
  if (free.on) { free.won += tot; st.credit += tot; save(); if (free.left > 0) { phase = 'idle'; setTimeout(() => { if (phase === 'idle' && free.on) { free.left--; free.idx++; startSpin(); } }, 450); } else { phase = 'freeEnd'; introT = 0; SND.big(); } return; }
  st.credit += tot; lastWin = tot; save(); phase = 'idle';
  if (st.auto) setTimeout(() => { if (phase === 'idle' && st.auto) startSpin(); }, tot > 0 ? 300 : 150);
}
function startFree() { free = { on: true, left: 10, total: 10, sym: Math.floor(rnd() * 9), won: free.on ? free.won : 0, idx: 0 }; phase = 'freeIntro'; introT = 0; }

// ---------------- Risiko (Rot oder Schwarz)
function startGamble() { if (phase !== 'idle' || lastWin <= 0 || free.on) return; st.credit -= lastWin; gam = { amt: lastWin, hist: [], step: 0, res: null, t: 0 }; phase = 'gamble'; }
function gambleGuess(red) { if (!gam || gam.res) return; const isRed = rnd() < .5, suit = isRed ? (rnd() < .5 ? '♥' : '♦') : (rnd() < .5 ? '♠' : '♣'); gam.card = { red: isRed, suit }; gam.hist.unshift(gam.card); gam.hist = gam.hist.slice(0, 5); SND.card();
  if (isRed === red) { gam.amt *= 2; gam.step++; gam.res = 'win'; SND.win(); if (gam.step >= 5) setTimeout(gambleTake, 900); } else { gam.res = 'lose'; SND.lose(); say('Kann das sein, dass du irgendwie dumm bist oder so?'); setTimeout(() => { gam = null; lastWin = 0; phase = 'idle'; save(); }, 1300); }
  setTimeout(() => { if (gam && gam.res === 'win') gam.res = null; }, 700); }
function gambleTake() { if (!gam) return; st.credit += gam.amt; lastWin = gam.amt; gam = null; phase = 'idle'; lastWin = 0; SND.coin(); save(); }

// ---------------- Eingabe
let btns = [];
function addBtn(x, y, w, h, go, on = true) { if (on) btns.push({ x, y, w, h, go }); }
cv.addEventListener('pointerdown', e => { ac(); const x = (e.clientX - OX) / SC, y = (e.clientY - OY) / SC;
  for (const b of btns) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { SND.click(); b.go(); return; }
  if (phase === 'show' && x > RX && x < RX + 5 * RW && y > RY && y < RY + 3 * RH) { finishShowFast(); return; }
  if ((phase === 'idle') && x > RX && x < RX + 5 * RW && y > RY && y < RY + 3 * RH) startSpin(); });
function finishShowFast() { if (phase === 'show') { winShown = winTotal; finishShow(); } }
addEventListener('keydown', e => { if (e.key === ' ') { if (phase === 'idle') startSpin(); else if (phase === 'show') finishShowFast(); } });
window.pjBack = () => { if (phase === 'paytable') { phase = 'idle'; return true; } if (phase === 'gamble') { gambleTake(); return true; } st.auto = false; save(); location.href = 'index.html'; return true; };

// ---------------- Zeichnen
function txt(t, x, y, s, col, al = 'center', ow = .18, font = 'Arial Black, Arial') { g.font = `900 ${s}px ${font}`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (ow) { g.lineWidth = s * ow; g.strokeStyle = '#1a0c02'; g.strokeText(t, x, y); } g.fillStyle = col; g.fillText(t, x, y); }
function goldTxt(t, x, y, s, al = 'center') { g.font = `900 ${s}px Georgia, serif`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = s * .22; g.strokeStyle = '#2a1404'; g.strokeText(t, x, y); g.fillStyle = lg(0, y - s / 2, 0, y + s / 2, GOLD); g.fillText(t, x, y); }
function button(x, y, w, h, label, go, cols, on = true, sz) { g.globalAlpha = on ? 1 : .45; rr(x, y + 3, w, h, 10); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill(); rr(x, y, w, h, 10); g.fillStyle = lg(0, y, 0, y + h, cols); g.fill(); g.lineWidth = 2; g.strokeStyle = '#ffd35a'; g.stroke();
  rr(x + 3, y + 3, w - 6, h * .42, 7); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(); txt(label, x + w / 2, y + h / 2 + 1, sz || Math.min(18, h * .42), '#fff', 'center', .16); g.globalAlpha = 1; addBtn(x, y, w, h, go, on); }
const RED = ['#ff7a5a', '#c81e2c', '#6a0a10'], BLUE = ['#7ab0ff', '#2a5ab0', '#0a2a5a'], GREEN = ['#8af07a', '#2a9a3a', '#0a4a14'], BROWN = ['#c8a060', '#7a4a18', '#3a2008'];
const LINE_COL = ['#ffd23a', '#ff4a4a', '#4ad0ff', '#7aff5a', '#ff7ad0', '#ff9a2a', '#b07aff', '#3affc0', '#ffffff', '#ff5a8a'];
function reelSym(r, i) { const rl = reels[r], L = rl.s.length; return rl.s[(((Math.floor(rl.p) + i) % L) + L) % L]; }
function drawReels() {
  // Rahmen
  const fx = RX - 12, fy = RY - 12, fw = 5 * RW + 24, fh = 3 * RH + 24;
  rr(fx - 4, fy - 4, fw + 8, fh + 8, 16); g.fillStyle = '#1a0c02'; g.fill(); rr(fx, fy, fw, fh, 14); g.fillStyle = lg(0, fy, 0, fy + fh, ['#ffe9a0', '#c8901a', '#ffd35a', '#7a4a08']); g.fill();
  for (let i = 0; i < 14; i++) { const gx = fx + 18 + i * (fw - 36) / 13; for (const gy of [fy + 6, fy + fh - 6]) { g.beginPath(); g.arc(gx, gy, 3, 0, TAU); g.fillStyle = i % 2 ? '#1a5ab0' : '#c81e2c'; g.fill(); } }
  g.save(); rr(RX, RY, 5 * RW, 3 * RH, 6); g.clip();
  for (let r = 0; r < 5; r++) { const x = RX + r * RW; g.fillStyle = lg(x, 0, x + RW, 0, ['#d8c49a', '#fff4d8', '#fff4d8', '#d8c49a']); g.fillRect(x, RY, RW, 3 * RH);
    const rl = reels[r], fr = rl.p - Math.floor(rl.p), moving = rl.state !== 'idle', blur = rl.state === 'spin' && rl.v > 12;
    for (let i = -1; i <= 3; i++) { const sym = reelSym(r, i), y = RY + (i - fr) * RH;
      let sc = 1, alpha = 1; const onWin = !moving && i >= 0 && i < 3 && isWinCell(r, i);
      if (onWin) sc = 1 + Math.sin(clock * 8) * .06; if (phase === 'show' && wins.length && !onWin && i >= 0) alpha = .45;
      g.globalAlpha = alpha; if (onWin) { g.fillStyle = 'rgba(255,220,100,.35)'; g.fillRect(x + 2, y + 2, RW - 4, RH - 4); }
      const img = blur ? symBlur[sym] : symC[sym]; const w = SW_ * sc, h = (blur ? SH_ + 30 : SH_) * sc;
      g.drawImage(img, x + RW / 2 - w / 2, y + RH / 2 - h / 2 + (blur ? -6 : 0), w, h); g.globalAlpha = 1; }
    if (r < 4) { g.fillStyle = 'rgba(90,50,10,.5)'; g.fillRect(x + RW - 1, RY, 2, 3 * RH); } }
  // Freispiele: Sonder-Symbol breitet sich aus
  if (phase === 'expand' && expandWin) { expandWin.reels.forEach((on, r) => { if (!on) return; const k = clamp((expandT - r * .25) / .35, 0, 1); if (k <= 0) return; const x = RX + r * RW;
    g.fillStyle = `rgba(255,214,90,${.85 * k})`; g.fillRect(x, RY + (1 - k) * RH * 1.5, RW, 3 * RH * k); g.fillStyle = lg(x, 0, x + RW, 0, ['rgba(255,255,255,0)', `rgba(255,255,255,${.5 * k})`, 'rgba(255,255,255,0)']); g.fillRect(x, RY, RW, 3 * RH);
    const s = .8 + k * .9; g.globalAlpha = k; g.drawImage(symC[free.sym], x + RW / 2 - SW_ * s / 2, RY + 1.5 * RH - SH_ * s * 1.3 / 2, SW_ * s, SH_ * s * 1.3); g.globalAlpha = 1; }); }
  g.restore();
  // Gewinnlinien
  if ((phase === 'show' || phase === 'expand') && wins.length) { const lw = wins.filter(w => !w.book); const show = phase === 'show' ? (lw.length ? [lw[showI % lw.length]] : []) : [];
    for (const w of (showT < .6 && phase === 'show' ? lw : show)) { const ln = LINES[w.line]; g.lineWidth = 4; g.strokeStyle = LINE_COL[w.line]; g.shadowColor = LINE_COL[w.line]; g.shadowBlur = 8; g.beginPath(); ln.forEach((row, r) => { const X = RX + r * RW + RW / 2, Y = RY + row * RH + RH / 2; r ? g.lineTo(X, Y) : g.moveTo(RX - 8, Y); }); g.lineTo(RX + 5 * RW + 8, RY + ln[4] * RH + RH / 2); g.stroke(); g.shadowBlur = 0;
      for (let r = 0; r < w.n; r++) { g.lineWidth = 3; g.strokeStyle = LINE_COL[w.line]; rr(RX + r * RW + 4, RY + ln[r] * RH + 4, RW - 8, RH - 8, 8); g.stroke(); } } }
  // Linien-Nummern an den Seiten
  for (let i = 0; i < 10; i++) { const row = LINES[i][0], y = RY + row * RH + 14 + (i % 4) * 16; for (const sx of [RX - 24, RX + 5 * RW + 24]) { g.beginPath(); g.arc(sx, y, 8, 0, TAU); g.fillStyle = LINE_COL[i]; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#1a0c02'; g.stroke(); txt(String(i + 1), sx, y + 1, 9, '#1a0c02', 'center', 0); } }
}
function isWinCell(r, i) { if (phase !== 'show' || !wins.length) return false; for (const w of wins) { if (w.book) { if (grid[r][i] === BOOK) return true; continue; } if (r < w.n && LINES[w.line][r] === i) return true; } return false; }
function drawTorch(x, y) { g.fillStyle = '#5a3a18'; g.fillRect(x - 4, y, 8, 30); g.fillStyle = '#c8a060'; g.fillRect(x - 8, y - 4, 16, 6);
  for (let k = 0; k < 3; k++) { const f = Math.sin(clock * 12 + k * 2) * 2, h = 26 + Math.sin(clock * 9 + k) * 4 - k * 6; g.beginPath(); g.moveTo(x - 7 + k * 2, y - 2); g.quadraticCurveTo(x - 9 + f, y - h * .6, x + f, y - h); g.quadraticCurveTo(x + 9 + f, y - h * .6, x + 7 - k * 2, y - 2); g.fillStyle = ['rgba(255,120,20,.9)', 'rgba(255,200,40,.9)', 'rgba(255,255,200,.9)'][k]; g.fill(); }
  const gl = g.createRadialGradient(x, y - 14, 4, x, y - 14, 70); gl.addColorStop(0, `rgba(255,180,60,${.28 + Math.sin(clock * 10) * .04})`); gl.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = gl; g.fillRect(x - 70, y - 84, 140, 140); }
const fmt = n => n.toLocaleString('de-DE');
function drawBar() {
  const y = 312; rr(8, y - 4, VW - 16, 60, 12); g.fillStyle = 'rgba(20,10,2,.78)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#c8901a'; g.stroke();
  const box = (x, w, lab, val, col = '#ffd35a') => { txt(lab, x + w / 2, y + 9, 10, '#d8c49a', 'center', 0, 'Arial'); rr(x, y + 18, w, 28, 7); g.fillStyle = '#0a0602'; g.fill(); g.strokeStyle = '#7a4a08'; g.lineWidth = 1.5; g.stroke(); txt(val, x + w / 2, y + 33, 16, col, 'center', .12); };
  box(18, 128, 'GUTHABEN', fmt(st.credit));
  const busy = phase !== 'idle' || free.on;
  button(156, y + 18, 26, 28, '–', () => { st.bi = Math.max(0, st.bi - 1); save(); }, BROWN, !busy, 18); box(186, 74, 'EINSATZ', fmt(totalBet())); button(264, y + 18, 26, 28, '+', () => { st.bi = Math.min(BETS.length - 1, st.bi + 1); save(); }, BROWN, !busy, 18);
  box(300, 120, free.on ? 'FREISPIEL-GEWINN' : 'GEWINN', fmt(free.on ? free.won + Math.round(winShown) : Math.round(winShown || lastWin)), '#7aff8a');
  button(430, y + 12, 58, 36, 'INFO', () => { phase = 'paytable'; }, BLUE, phase === 'idle' && !free.on, 13);
  button(494, y + 12, 70, 36, 'RISIKO', startGamble, RED, phase === 'idle' && lastWin > 0 && !free.on && !st.auto, 13);
  button(570, y + 12, 70, 36, st.auto ? 'STOPP' : 'AUTO', () => { st.auto = !st.auto; if (st.auto && phase === 'idle') startSpin(); }, st.auto ? RED : BROWN, !free.on, 13);
  const canSpin = phase === 'idle' && !free.on; button(648, y + 2, 136, 50, free.on ? 'FREISPIEL' : 'START', () => { if (phase === 'show') finishShowFast(); else startSpin(); }, GREEN, canSpin || phase === 'show', 22);
  if (st.credit < totalBet() && phase === 'idle' && !free.on && st.credit < 10) button(18, y - 34, 128, 26, '+1.000 Spielgeld', () => { st.credit += 1000; save(); }, GREEN, true, 11);
}
function drawTop() {
  goldTxt('BUCH DES PHARAO', VW / 2, 22, 28);
  button(8, 6, 70, 26, '← Menü', () => { st.auto = false; save(); location.href = 'index.html'; }, BROWN, true, 11);
  button(VW - 78, 6, 70, 26, musicOn ? '♪ an' : '♪ aus', () => { musicOn = !musicOn; save(); if (musicOn) musicStart(); else musicStop(); }, BROWN, true, 11);
  if (free.on) { rr(VW / 2 + 140, 8, 150, 26, 8); g.fillStyle = 'rgba(20,10,2,.8)'; g.fill(); txt(`FREISPIEL ${Math.min(free.idx + 1, free.total)} / ${free.total}`, VW / 2 + 215, 21, 12, '#ffd35a', 'center', .1);
    rr(VW / 2 - 290, 8, 120, 26, 8); g.fillStyle = 'rgba(20,10,2,.8)'; g.fill(); txt('Sonder-Symbol:', VW / 2 - 250, 21, 9, '#d8c49a', 'center', 0, 'Arial'); g.drawImage(symC[free.sym], VW / 2 - 205, 7, 36, 28); }
}
function overlay(a = .72) { g.fillStyle = `rgba(10,5,0,${a})`; g.fillRect(0, 0, VW, VH); }
function drawBigBook(cx, cy, s, open, pageSym) { g.save(); g.translate(cx, cy); g.scale(s, s);
  if (open <= 0) { g.drawImage(symC[BOOK], -SW_ * 1.3, -SH_ * 1.3, SW_ * 2.6, SH_ * 2.6); g.restore(); return; }
  // aufgeschlagenes Buch
  g.shadowColor = 'rgba(255,200,60,.9)'; g.shadowBlur = 30; rr(-120, -70, 240, 140, 8); g.fillStyle = '#6a1a0a'; g.fill(); g.shadowBlur = 0;
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, -60); g.quadraticCurveTo(sd * 60, -72, sd * 112, -62); g.lineTo(sd * 112, 62); g.quadraticCurveTo(sd * 60, 52, 0, 64); g.closePath(); g.fillStyle = lg(sd * 112, 0, 0, 0, ['#e8d4a0', '#fff6dc']); g.fill(); g.strokeStyle = '#a8865a'; g.lineWidth = 1.5; g.stroke(); }
  for (let i = 0; i < 6; i++) glyph(g, i + 3, -90 + (i % 3) * 14, -40 + (i / 3 | 0) * 70, 1.2);
  if (pageSym >= 0) g.drawImage(symC[pageSym], 6, -48, SW_ * 1.05, SH_ * 1.25);
  // umblätternde Seite
  const fl = (clock * 6) % 1; if (open < 1) { g.beginPath(); g.moveTo(0, -60); g.quadraticCurveTo(112 * Math.cos(fl * PI) * .6, -72, 112 * Math.cos(fl * PI), -62 + Math.sin(fl * PI) * -8); g.lineTo(112 * Math.cos(fl * PI), 62); g.quadraticCurveTo(0, 52, 0, 64); g.closePath(); g.fillStyle = 'rgba(255,246,220,.95)'; g.fill(); g.stroke(); }
  g.restore(); }
function drawPhases(dt) {
  if (phase === 'book') { bookPulse += dt; // Bücher leuchten, dann Freispiele
    g.save(); g.beginPath(); g.rect(RX, RY, 5 * RW, 3 * RH); g.clip(); for (let r = 0; r < 5; r++) for (let i = 0; i < 3; i++) if (grid[r][i] === BOOK) { const x = RX + r * RW, y = RY + i * RH, s = 1 + Math.sin(bookPulse * 10) * .12;
      const gl = g.createRadialGradient(x + RW / 2, y + RH / 2, 4, x + RW / 2, y + RH / 2, 60); gl.addColorStop(0, 'rgba(255,230,120,.9)'); gl.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = gl; g.fillRect(x - 20, y - 20, RW + 40, RH + 40); g.drawImage(symC[BOOK], x + RW / 2 - SW_ * s / 2, y + RH / 2 - SH_ * s / 2, SW_ * s, SH_ * s); }
    g.restore();
    if (bookPulse > 2.2) { const bw = wins.find(w => w.book); if (free.on) { free.left += 10; free.total += 10; msg = { t: 2.5, txt: '+10 FREISPIELE!' }; phase = 'show'; showT = 0; } else { st.credit += winTotal; lastWin = 0; winShown = winTotal; save(); winTotal = 0; wins = []; startFree(); } } }
  if (phase === 'freeIntro') { introT += dt; overlay(.75); const t = introT, open = clamp((t - .8) / 2.6, 0, 1);
    goldTxt('10 FREISPIELE', VW / 2, 46, 40);
    const shown = t < 3.4 ? Math.floor(t * (t < 2.4 ? 10 : 5)) % 9 : free.sym; if (t > .8 && t < 3.4 && Math.floor(t * 10) !== Math.floor((t - dt) * 10)) SND.page();
    drawBigBook(VW / 2, 190, 1.05, t < .8 ? 0 : (t < 3.4 ? .5 : 1), t < .8 ? -1 : shown);
    if (t >= 3.4) { txt('Sonder-Symbol: ' + SYM_NAME[free.sym], VW / 2, 300, 20, '#ffd35a'); txt('breitet sich über die ganze Walze aus!', VW / 2, 326, 14, '#fff', 'center', .15); if (t - dt < 3.4) { SND.fanfare(); } }
    if (t > 5.6) { phase = 'idle'; free.idx = 0; free.left--; setTimeout(startSpin, 200); } }
  if (phase === 'freeEnd') { introT += dt; overlay(.7); goldTxt('FREISPIELE VORBEI', VW / 2, 120, 38); txt('GEWINN', VW / 2, 175, 18, '#d8c49a'); goldTxt(fmt(Math.round(free.won * clamp(introT / 1.5, 0, 1))), VW / 2, 215, 54);
    if (introT > 1.5 && free.won >= totalBet() * 20) txt('MEGA!', VW / 2, 268, 26, '#7aff8a');
    if (introT > 3.5) { lastWin = free.won; winShown = free.won; free = { on: false, left: 0, total: 0, sym: -1, won: 0, idx: 0 }; phase = 'idle'; if (st.auto) setTimeout(startSpin, 400); } }
  if (phase === 'gamble') { overlay(.82); goldTxt('RISIKO', VW / 2, 34, 30); txt('Rot oder Schwarz? Richtig = doppelt!', VW / 2, 64, 14, '#fff', 'center', .12);
    const cx = VW / 2, cy = 168; rr(cx - 50, cy - 70, 100, 140, 10); if (gam.card && gam.res) { g.fillStyle = '#fff'; g.fill(); txt(gam.card.suit, cx, cy, 72, gam.card.red ? '#d0202a' : '#111', 'center', 0); }
    else { const f = Math.sin(clock * 14) > 0; g.fillStyle = f ? '#c81e2c' : '#1a1a2a'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffd35a'; g.stroke(); glyph(g, 1, cx, cy, 4); }
    gam.hist.forEach((c, i) => { rr(cx + 80 + i * 34, cy - 22, 28, 40, 4); g.fillStyle = '#fff'; g.fill(); txt(c.suit, cx + 94 + i * 34, cy - 2, 20, c.red ? '#d0202a' : '#111', 'center', 0); });
    txt('Einsatz: ' + fmt(gam.amt), cx - 230, cy - 20, 16, '#ffd35a', 'center', .12); txt('Bei Treffer: ' + fmt(gam.amt * 2), cx - 230, cy + 8, 14, '#7aff8a', 'center', .12);
    if (gam.res === 'lose') txt('LEIDER VERLOREN', cx, cy + 96, 22, '#ff5a5a');
    button(cx - 250, 270, 150, 50, 'ROT', () => gambleGuess(true), RED, !gam.res, 20); button(cx + 100, 270, 150, 50, 'SCHWARZ', () => gambleGuess(false), ['#5a5a6a', '#1a1a2a', '#000'], !gam.res, 20); button(cx - 70, 270, 140, 50, 'NEHMEN', gambleTake, GREEN, !gam.res, 18); }
  if (phase === 'paytable') { overlay(.88); goldTxt('GEWINNTABELLE', VW / 2, 26, 26); const items = [[8], [7], [5, 6], [3, 4], [0, 1, 2]];
    items.forEach((ss, i) => { const x = 40 + i * 150, y = 60; ss.forEach((s, j) => g.drawImage(symC[s], x + j * (ss.length > 2 ? 36 : ss.length > 1 ? 50 : 30) - (ss.length > 2 ? 10 : 0), y, ss.length > 2 ? 52 : SW_ * .75, ss.length > 2 ? 40 : SH_ * .75));
      const p = PAY[ss[0]]; [5, 4, 3, 2].forEach((n, k) => { if (p[n - 2]) txt(n + 'x  ' + p[n - 2] * lineBet(), x + 50, y + 82 + k * 18, 13, '#fff', 'center', .1); }); });
    g.drawImage(symC[BOOK], 40, 200, 78, 58); txt('BUCH = Joker + Freispiele', 130, 214, 15, '#ffd35a', 'left', .1); txt('3x ' + 2 * totalBet() + '   4x ' + 20 * totalBet() + '   5x ' + 200 * totalBet() + '   (überall)', 130, 236, 12, '#fff', 'left', .1);
    txt('3 Bücher = 10 Freispiele mit Sonder-Symbol, das sich über ganze Walzen ausbreitet', 40, 270, 12, '#d8c49a', 'left', .1);
    // Liniendiagramme
    LINES.forEach((ln, i) => { const x = 470 + (i % 5) * 62, y = 192 + (i / 5 | 0) * 44; rr(x, y, 54, 36, 4); g.fillStyle = '#2a1808'; g.fill(); g.strokeStyle = LINE_COL[i]; g.lineWidth = 2; g.beginPath(); ln.forEach((row, r) => { const X = x + 7 + r * 10, Y = y + 7 + row * 11; r ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); txt(String(i + 1), x + 6, y + 6, 8, LINE_COL[i], 'center', 0); });
    button(VW / 2 - 70, 312, 140, 40, 'ZURÜCK', () => { phase = 'idle'; }, BROWN, true, 16); }
}
function update(dt) {
  clock += dt; if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; } bigT = Math.max(0, bigT - dt);
  if (phase === 'spin') updReels(dt);
  if (phase === 'show') { showT += dt; const tot = winTotal; if (winShown < tot) { const add = Math.max(1, tot / 60); winShown = Math.min(tot, winShown + add * dt * 60); if (Math.floor(clock * 20) !== Math.floor((clock - dt) * 20)) SND.tick(); }
    const lw = wins.filter(w => !w.book).length; if (showT > .6) showI = Math.floor((showT - .6) / 1.1); const need = tot > 0 ? Math.max(1.4, Math.min(4, .6 + lw * 1.1)) : (free.on ? .35 : .05); if (showT > need && winShown >= tot) finishShow(); }
  if (phase === 'expand') { expandT += dt; const n = expandWin.reels.filter(Boolean).length; if (expandT > .4 + 5 * .25 && winShown < winTotal + expandWin.win) { winShown = Math.min(winTotal + expandWin.win, winShown + Math.max(1, expandWin.win / 50) * dt * 60); if (Math.floor(clock * 20) !== Math.floor((clock - dt) * 20)) SND.tick(); }
    if (expandT > 3.2 && winShown >= winTotal + expandWin.win) { expandWin.done = true; const ew = expandWin; phase = 'show'; showT = 99; winShown = 0; finishShowExp(ew); } }
}
function finishShowExp(ew) { const tot = winTotal + ew.win; free.won += tot; st.credit += tot; save(); winShown = 0; expandWin = null; if (free.left > 0) { phase = 'idle'; setTimeout(() => { if (phase === 'idle' && free.on) { free.left--; free.idx++; startSpin(); } }, 500); } else { phase = 'freeEnd'; introT = 0; SND.big(); } }
function draw(dt) {
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = '#120802'; g.fillRect(0, 0, innerWidth, innerHeight); g.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY);
  btns = []; g.drawImage(bgC, 0, 0, VW, VH); drawTorch(70, 26); drawTorch(VW - 70, 26);
  drawReels(); drawTop(); drawBar();
  if (msg) txt(msg.txt, VW / 2, RY + 1.5 * RH, 34, '#ffd35a', 'center', .14);
  if (bigT > 0 && phase === 'show') { const s = 1 + Math.sin(clock * 6) * .05; g.save(); g.translate(VW / 2, RY + 1.5 * RH); g.scale(s, s); goldTxt('GROSSER GEWINN!', 0, 0, 44); g.restore(); }
  if (phase === 'expand') { goldTxt(fmt(Math.round(winShown)), VW / 2, RY + 1.5 * RH, 48); }
  drawPhases(dt);
}
let last = performance.now();
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); draw(dt); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (AC) AC.suspend(); } else if (AC) AC.resume(); });
// Testzugang
window.__bp = { get phase() { return phase; }, get st() { return st; }, get free() { return free; }, spin: startSpin, free3() { startFree(); }, run(n) { for (let i = 0; i < n; i++) update(1 / 60); }, step(n) { for (let i = 0; i < n; i++) update(1 / 60); draw(1 / 60); }, set(o) { if (o.grid) { grid = o.grid; reels.forEach((rl, r) => { rl.p = 0; rl.s = o.grid[r].concat(rl.s.slice(3)); }); } if (o.phase) phase = o.phase; if (o.sym != null) free.sym = o.sym; if (o.free) Object.assign(free, o.free); if (o.ew) { expandWin = evalExpand(grid, free.sym, lineBet()); expandT = o.ew; } if (o.wins) { wins = evalLines(grid, lineBet()); winTotal = wins.reduce((a, w) => a + w.win, 0); showT = 2; } if (o.introT != null) introT = o.introT; if (o.gam) gam = o.gam; } };
