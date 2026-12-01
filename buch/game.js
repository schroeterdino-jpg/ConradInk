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
  stop() { noise(.07, .8, 500); tone(180, 60, .12, .4, 'triangle'); tone(900, 700, .04, .08, 'square'); },
  book(n) { const b = 70 + n * 3; [0, 4, 7, 12].forEach((k, i) => { tone(hz(b + k), hz(b + k), 1.4, .13, 'sine', i * .05); tone(hz(b + k + 12), hz(b + k + 12), 1.1, .05, 'triangle', i * .05); });
    tone(300, 2400, .5, .08, 'sine'); noise(.9, .25, 6000, 'highpass'); for (let i = 0; i < 14; i++) { const f = 2200 + rnd() * 3500; tone(f, f * 1.02, .18, .05, 'sine', .1 + i * .06); } },
  spin(i, hot) { const N = hot ? [88, 91, 95, 91] : [84, 88, 91, 88]; const f = hz(N[i % 4]); tone(f, f, .05, .05, 'square'); noise(.025, .12, 2600, 'bandpass'); },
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
  x.save(); x.translate(w / 2, h / 2 + 3); const big = ch.length > 1; x.font = `900 ${big ? 54 : 64}px Georgia, "Times New Roman", serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (big) x.scale(.86, 1);
  x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 6; x.shadowOffsetY = 3; x.lineWidth = 10; x.strokeStyle = '#0a0503'; x.strokeText(ch, 0, 0); x.shadowColor = 'transparent';
  x.lineWidth = 5; x.strokeStyle = cols[2]; x.strokeText(ch, 0, 0);
  const q = x.createLinearGradient(0, -30, 0, 30); q.addColorStop(0, cols[0]); q.addColorStop(.45, cols[1]); q.addColorStop(1, cols[2]); x.fillStyle = q; x.fillText(ch, 0, 0);
  x.save(); x.beginPath(); x.rect(-50, -40, 100, 26); x.clip(); x.globalAlpha = .35; x.fillStyle = '#fff'; x.fillText(ch, 0, 0); x.restore();
  x.lineWidth = 1.2; x.strokeStyle = 'rgba(255,255,255,.55)'; x.strokeText(ch, 0, 0);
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
  (x, w, h) => drawCard(x, w, h, '10', ['#f0a8ff', '#a02ad0', '#3a0a5a']), (x, w, h) => drawCard(x, w, h, 'J', ['#a8d8ff', '#2a6ae8', '#0a1a6a']), (x, w, h) => drawCard(x, w, h, 'Q', ['#b8ffb0', '#1ab04a', '#06401a']),
  (x, w, h) => drawCard(x, w, h, 'K', ['#ffb0a0', '#d82a1a', '#5a0a06']), (x, w, h) => drawCard(x, w, h, 'A', ['#fff0a0', '#f0a018', '#6a3a04']),
  drawScarab, drawStatue, drawPharao, drawExplorer, drawBook];
const SYM_NAME = ['Zehn', 'Bube', 'Dame', 'König', 'Ass', 'Skarabäus', 'Anubis', 'Pharao', 'Forscher', 'Buch'];
function buildSyms() { for (let i = 0; i < 10; i++) { symC[i] = mk(SW_, SH_, SYM_DRAW[i]); symBlur[i] = mk(SW_, SH_ + 30, (x, w, h) => { try { x.filter = 'blur(2.5px)'; } catch (e) { } for (let k = 0; k < 4; k++) { x.globalAlpha = .35; x.drawImage(symC[i], 0, k * 8, SW_, SH_); } }); } }
buildSyms();

// ---------------- Hintergrund (Grabkammer)
let bgC = null;
const RX = 148, RY = 54, RW = 100, RH = 78; // Walzenfenster
const BL = [1, 2, 3, 4, 5, 10, 20, 50, 100]; // Einsatz je Linie
function glyph(x, kind, cx, cy, s) { x.save(); x.translate(cx, cy); x.scale(s, s); x.strokeStyle = GLC; x.fillStyle = GLC; x.lineWidth = 1.6; x.lineCap = 'round';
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

let GLC = 'rgba(60,30,8,.55)', reelBg = null;
function relief(x, kind, cx, cy, s) { GLC = 'rgba(0,0,0,.55)'; glyph(x, kind, cx + .8, cy + .8, s); GLC = 'rgba(200,150,90,.22)'; glyph(x, kind, cx, cy, s); }
function buildBG() {
  bgC = mk(VW, VH, (x) => {
    let q = x.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, '#2e1c0e'); q.addColorStop(1, '#120904'); x.fillStyle = q; x.fillRect(0, 0, VW, VH);
    for (let y = 46; y < VH; y += 30) for (let i = -1; i < 12; i++) { const bx = i * 74 + (Math.round(y / 30) % 2) * 37; x.fillStyle = `rgba(${rnd() < .5 ? '255,210,150' : '0,0,0'},${.03 + rnd() * .05})`; x.fillRect(bx + 1, y + 1, 72, 28); x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 1.2; x.strokeRect(bx + .5, y + .5, 73, 29); }
    for (let k = 0; k < 2500; k++) { x.fillStyle = `rgba(${rnd() < .5 ? '255,220,170' : '0,0,0'},${rnd() * .1})`; x.fillRect(rnd() * VW, 46 + rnd() * VH, 1.4, 1.4); }
    for (const col of [[14, 104], [692, 790]]) for (let y = 62; y < 290; y += 24) for (let k = 0; k < 4; k++) relief(x, y * 3 + k * 7 + col[0], col[0] + 10 + k * 24, y, 1.15);
    // Abendhimmel mit Pyramiden
    q = x.createLinearGradient(0, 0, 0, 46); q.addColorStop(0, '#3a0f2a'); q.addColorStop(.45, '#b8301a'); q.addColorStop(.8, '#f07a20'); q.addColorStop(1, '#ffc060'); x.fillStyle = q; x.fillRect(0, 0, VW, 46);
    const sun = x.createRadialGradient(610, 40, 2, 610, 40, 40); sun.addColorStop(0, 'rgba(255,240,180,1)'); sun.addColorStop(.3, 'rgba(255,200,90,.8)'); sun.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = sun; x.fillRect(560, 0, 100, 46);
    x.fillStyle = '#2a1008'; for (const [px, pw, ph] of [[640, 70, 30], [700, 46, 20], [100, 50, 18], [150, 34, 12]]) { x.beginPath(); x.moveTo(px - pw / 2, 46); x.lineTo(px, 46 - ph); x.lineTo(px + pw / 2, 46); x.fill(); }
    x.fillStyle = '#5a2410'; x.beginPath(); x.moveTo(0, 46); for (let i = 0; i <= 40; i++) x.lineTo(i * 20, 42 - Math.sin(i * .7) * 2 - Math.sin(i * .23) * 2); x.lineTo(VW, 46); x.fill();
    q = x.createLinearGradient(0, 44, 0, 50); q.addColorStop(0, '#fff0a0'); q.addColorStop(.5, '#c8901a'); q.addColorStop(1, '#3a2204'); x.fillStyle = q; x.fillRect(0, 44, VW, 5);
  });
  reelBg = mk(RW, 3 * RH, (x, w, h) => { const q = x.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#1e1208'); q.addColorStop(.5, '#3a2614'); q.addColorStop(1, '#1e1208'); x.fillStyle = q; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(${rnd() < .5 ? '255,220,170' : '0,0,0'},${rnd() * .12})`; x.fillRect(rnd() * w, rnd() * h, 1.3, 1.3); }
    for (let y = 16; y < h; y += 30) for (let k = 0; k < 3; k++) relief(x, y + k * 5, 18 + k * 32, y, 1.3);
    const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,.55)'); v.addColorStop(.15, 'rgba(0,0,0,0)'); v.addColorStop(.85, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = v; x.fillRect(0, 0, w, h); });
}

// ---------------- Zustand
const strips = makeStrips(rnd);
let st = { credit: 10000, li: 5, nl: 10, auto: false, music: true }; try { Object.assign(st, JSON.parse(localStorage.getItem('ck_buch') || '{}')); } catch (e) { } musicOn = st.music !== false;
function save() { try { localStorage.setItem('ck_buch', JSON.stringify({ credit: st.credit, li: st.li, nl: st.nl, music: musicOn })); } catch (e) { } }
if (!(st.li >= 0 && st.li < BL.length)) st.li = 5; if (!(st.nl >= 1 && st.nl <= 10)) st.nl = 10;
const lineBet = () => BL[st.li], totalBet = () => BL[st.li] * st.nl;
buildBG();
const reels = strips.map((s, r) => ({ s, p: Math.floor(rnd() * s.length), v: 0, state: 'idle', from: 0, to: 0, t: 0, dur: 0, stop: 0, landT: 0 }));
let spinTk = 0, spinI = 0;
let phase = 'idle'; // idle, spin, show, book, freeIntro, expand, gamble, paytable, freeEnd
let grid = null, wins = [], showI = 0, showT = 0, winTotal = 0, winShown = 0, lastWin = 0, spinT = 0, anticip = false;
let free = { on: false, left: 0, total: 0, sym: -1, won: 0, idx: 0 }, introT = 0, expandT = 0, expandWin = null, bookPulse = 0, msg = null, gam = null, clock = 0, flash = 0, coins = [], bigT = 0;

function gridNow() { return reels.map(rl => [0, 1, 2].map(i => rl.s[((rl.p + i) % rl.s.length + rl.s.length) % rl.s.length])); }
function startSpin() {
  if (phase !== 'idle') return;
  if (!free.on) { if (st.credit < totalBet()) { msg = { t: 2, txt: 'Zu wenig Guthaben!' }; st.auto = false; return; } st.credit -= totalBet(); lastWin = 0; winShown = 0; }
  save(); ac(); musicStart(); SND.start();
  const res = spinGrid(strips, rnd); anticip = false;
  reels.forEach((rl, r) => { rl.state = 'spin'; rl.v = 0; rl.stop = res.stops[r]; rl.landT = .5 + r * .2; });
  grid = res.grid; wins = []; showI = 0; winTotal = 0; expandWin = null; phase = 'spin'; spinT = 0;
}
function landReel(rl) { rl.p = rl.stop; rl.v = 0; rl.state = 'idle'; }
function updReels(dt) {
  spinT += dt; let booksSoFar = 0;
  reels.forEach((rl, r) => {
    if (rl.state === 'spin') { rl.v = Math.min(30, rl.v + dt * 140); rl.p -= rl.v * dt;
      if (spinT >= rl.landT) { landReel(rl); SND.stop(); if (grid[r].includes(BOOK)) { const n = grid.slice(0, r + 1).filter(c => c.includes(BOOK)).length; SND.book(n); rl.flash = 1; }
        // Spannung: zwei Bücher liegen, restliche Walzen drehen länger
        const nb = grid.slice(0, r + 1).filter(c => c.includes(BOOK)).length;
        if (nb >= 2 && r < 4 && !anticip) { anticip = true; for (let j = r + 1; j < 5; j++) reels[j].landT = spinT + .9 + (j - r - 1) * .9; } } }
  });
  if (reels.every(rl => rl.state === 'idle')) afterSpin();
}
function afterSpin() {
  wins = evalLines(grid, lineBet(), st.nl); const nb = countBooks(grid);
  if (nb >= 3) wins.push({ book: true, n: nb, win: BOOK_PAY[nb] * totalBet() });
  winTotal = wins.reduce((a, w) => a + w.win, 0);
  if (free.on) { expandWin = evalExpand(grid, free.sym, lineBet(), st.nl); }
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
function startGamble() { if (phase !== 'idle' || lastWin <= 0 || free.on || st.auto) return; st.credit -= lastWin; gam = { amt: lastWin, hist: [], step: 0, res: null, t: 0 }; phase = 'gamble'; }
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
const LINE_COL = ['#ffe23a', '#ff4a4a', '#4ad0ff', '#7aff5a', '#ff7ad0', '#ffa030', '#b07aff', '#3affc0', '#e8e8e8', '#ff5a8a'];
function reelSym(r, i) { const rl = reels[r], L = rl.s.length; return rl.s[(((Math.floor(rl.p) + i) % L) + L) % L]; }

const LBOX = []; (function () { for (const side of [0, 4]) { const groups = [[], [], []]; LINES.forEach((ln, i) => groups[ln[side]].push(i)); groups.forEach((gr, row) => gr.forEach((li, j) => { LBOX.push({ li, side, y: RY + row * RH + RH * (j + 1) / (gr.length + 1) }); })); } })();
function lineY(li, side) { const b = LBOX.find(b => b.li === li && b.side === side); return b.y; }
function drawReels() {
  // Rahmen
  g.fillStyle = '#0a0503'; g.fillRect(RX - 6, RY - 5, 5 * RW + 12, 3 * RH + 10);
  g.fillStyle = lg(0, RY - 5, 0, RY, ['#fff0a0', '#7a4a08']); g.fillRect(RX - 6, RY - 5, 5 * RW + 12, 3); g.fillStyle = lg(0, RY + 3 * RH + 2, 0, RY + 3 * RH + 5, ['#c8901a', '#3a2204']); g.fillRect(RX - 6, RY + 3 * RH + 2, 5 * RW + 12, 3);
  g.save(); g.beginPath(); g.rect(RX, RY, 5 * RW, 3 * RH); g.clip();
  for (let r = 0; r < 5; r++) { const x = RX + r * RW; g.drawImage(reelBg, x, RY, RW, 3 * RH);
    const rl = reels[r], fr = rl.p - Math.floor(rl.p), moving = rl.state !== 'idle', blur = moving && rl.v > 12;
    g.save(); g.beginPath(); g.rect(x, RY, RW, 3 * RH); g.clip();
    for (let i = -1; i <= 3; i++) { const sym = reelSym(r, i), y = RY + (i - fr) * RH;
      let sc = .96, alpha = 1; const onWin = !moving && i >= 0 && i < 3 && isWinCell(r, i);
      if (onWin) { sc *= 1 + Math.sin(clock * 8) * .05; const gl = g.createRadialGradient(x + RW / 2, y + RH / 2, 4, x + RW / 2, y + RH / 2, 50); gl.addColorStop(0, 'rgba(120,200,255,.45)'); gl.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = gl; g.fillRect(x, y, RW, RH); }
      if (phase === 'show' && wins.length && !onWin && i >= 0) alpha = .5;
      g.globalAlpha = alpha; const img = blur ? symBlur[sym] : symC[sym]; const w = SW_ * sc, h = (blur ? SH_ + 30 : SH_) * sc;
      if (sym === BOOK && rl.flash > 0 && !moving && i >= 0 && i < 3) { const f = rl.flash, cx = x + RW / 2, cy = y + RH / 2; const gl = g.createRadialGradient(cx, cy, 2, cx, cy, 70); gl.addColorStop(0, `rgba(255,250,200,${.9 * f})`); gl.addColorStop(.4, `rgba(255,210,80,${.5 * f})`); gl.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = gl; g.fillRect(x, y - 10, RW, RH + 20);
        g.save(); g.translate(cx, cy); g.rotate(clock * 1.5); for (let k = 0; k < 8; k++) { g.rotate(PI / 4); g.fillStyle = `rgba(255,240,170,${.35 * f})`; g.beginPath(); g.moveTo(-3, 0); g.lineTo(0, -60 * (.6 + .4 * f)); g.lineTo(3, 0); g.fill(); } g.restore(); }
      g.drawImage(img, x + RW / 2 - w / 2, y + RH / 2 - h / 2 + (blur ? -6 : 0), w, h); g.globalAlpha = 1; }
    g.restore(); }
  // Sonder-Symbol breitet sich aus
  if (phase === 'expand' && expandWin) { expandWin.reels.forEach((on, r) => { if (!on) return; const k = clamp((expandT - r * .25) / .35, 0, 1); if (k <= 0) return; const x = RX + r * RW;
    g.fillStyle = `rgba(40,26,12,${k})`; g.fillRect(x, RY, RW, 3 * RH); g.globalAlpha = k * .8; g.drawImage(reelBg, x, RY, RW, 3 * RH); g.globalAlpha = 1;
    g.fillStyle = lg(x, 0, x + RW, 0, ['rgba(255,220,120,0)', `rgba(255,220,120,${.35 * k})`, 'rgba(255,220,120,0)']); g.fillRect(x, RY, RW, 3 * RH);
    const s = .7 + k * .9; g.globalAlpha = k; g.drawImage(symC[free.sym], x + RW / 2 - SW_ * s / 2, RY + 1.5 * RH - SH_ * s * 1.4 / 2, SW_ * s, SH_ * s * 1.4); g.globalAlpha = 1; }); }
  g.restore();
  // Trennstäbe
  for (let r = 1; r < 5; r++) { const x = RX + r * RW; g.fillStyle = lg(x - 3, 0, x + 3, 0, ['#3a2204', '#ffd35a', '#3a2204']); g.fillRect(x - 2.5, RY - 4, 5, 3 * RH + 8); for (let y = RY + 10; y < RY + 3 * RH; y += 26) { g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fillStyle = (y / 26 | 0) % 2 ? '#2a6ae8' : '#c81e2c'; g.fill(); } }
  // Gewinnlinien
  if ((phase === 'show') && wins.length) { const lw = wins.filter(w => !w.book); const list = showT < .6 ? lw : (lw.length ? [lw[showI % lw.length]] : []);
    for (const w of list) { const ln = LINES[w.line], c = LINE_COL[w.line]; g.lineWidth = 2.5; g.strokeStyle = c; g.beginPath(); g.moveTo(RX - 6, lineY(w.line, 0)); ln.forEach((row, r) => g.lineTo(RX + r * RW + RW / 2, RY + row * RH + RH / 2)); g.lineTo(RX + 5 * RW + 6, lineY(w.line, 4)); g.stroke();
      if (list.length === 1) { g.lineWidth = 2.5; for (let r = 0; r < w.n; r++) g.strokeRect(RX + r * RW + 4, RY + ln[r] * RH + 4, RW - 8, RH - 8);
        const tx = RX + 10, ty = RY + ln[0] * RH + 4, t = fmt(w.win); g.font = '900 11px Arial'; const tw = g.measureText(t).width + 10; g.fillStyle = '#0a0503'; g.fillRect(tx, ty - 7, tw, 15); g.strokeRect(tx, ty - 7, tw, 15); txt(t, tx + tw / 2, ty + 1, 11, c, 'center', 0, 'Arial'); } } }
  // Linien-Kästchen links und rechts
  for (const b of LBOX) { const x = b.side ? RX + 5 * RW + 7 : RX - 29, on = b.li < st.nl, hot = phase === 'show' && wins.some(w => !w.book && w.line === b.li);
    g.globalAlpha = on ? 1 : .25; g.fillStyle = lg(0, b.y - 8, 0, b.y + 8, ['#ffffff', LINE_COL[b.li]]); g.fillRect(x, b.y - 8, 22, 16); g.lineWidth = hot ? 2 : 1; g.strokeStyle = hot ? '#fff' : '#0a0503'; g.strokeRect(x, b.y - 8, 22, 16);
    txt(String(b.li + 1), x + 11, b.y + 1, 11, '#1a0c02', 'center', 0, 'Arial'); g.globalAlpha = 1; }
}
function isWinCell(r, i) { if (phase !== 'show' || !wins.length) return false; for (const w of wins) { if (w.book) { if (grid[r][i] === BOOK) return true; continue; } if (r < w.n && LINES[w.line][r] === i) return true; } return false; }
function drawTorch(x, y) { g.fillStyle = '#5a3a18'; g.fillRect(x - 4, y, 8, 30); g.fillStyle = '#c8a060'; g.fillRect(x - 8, y - 4, 16, 6);
  for (let k = 0; k < 3; k++) { const f = Math.sin(clock * 12 + k * 2) * 2, h = 26 + Math.sin(clock * 9 + k) * 4 - k * 6; g.beginPath(); g.moveTo(x - 7 + k * 2, y - 2); g.quadraticCurveTo(x - 9 + f, y - h * .6, x + f, y - h); g.quadraticCurveTo(x + 9 + f, y - h * .6, x + 7 - k * 2, y - 2); g.fillStyle = ['rgba(255,120,20,.9)', 'rgba(255,200,40,.9)', 'rgba(255,255,200,.9)'][k]; g.fill(); }
  const gl = g.createRadialGradient(x, y - 14, 4, x, y - 14, 70); gl.addColorStop(0, `rgba(255,180,60,${.28 + Math.sin(clock * 10) * .04})`); gl.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = gl; g.fillRect(x - 70, y - 84, 140, 140); }
const fmt = n => n.toLocaleString('de-DE');

function panel(x, y, w, h, go, on = true, hl = false) { rr(x, y, w, h, 6); g.fillStyle = lg(0, y, 0, y + h, hl ? ['#3a1a0a', '#1a0a04'] : ['#2a2018', '#100a06']); g.fill(); g.lineWidth = 1.5; g.strokeStyle = hl ? '#ff6a3a' : on ? '#8a7a68' : '#4a4038'; g.stroke(); addBtn(x, y, w, h, go, on); }
function ptxt(t, x, y, s, on = true, col) { txt(t, x, y, s, col || (on ? '#e8e0d4' : '#6a6058'), 'center', 0, 'Arial'); }
function roundBtn(cx, cy, r, go, on, rim) { g.beginPath(); g.arc(cx, cy, r + 3, 0, TAU); g.fillStyle = 'rgba(0,0,0,.6)'; g.fill(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = (() => { const q = g.createRadialGradient(cx - r * .3, cy - r * .4, 2, cx, cy, r); q.addColorStop(0, '#3a3028'); q.addColorStop(1, '#0e0a06'); return q; })(); g.fill(); g.lineWidth = 3; g.strokeStyle = on ? rim : '#4a4038'; g.stroke(); addBtn(cx - r, cy - r, 2 * r, 2 * r, go, on); }
function drawBar() {
  const y = 302, busy = phase !== 'idle' || free.on;
  panel(RX, y, 62, 58, () => { phase = 'paytable'; }, !busy); ptxt('MENÜ', RX + 31, y + 29, 12, !busy);
  panel(RX + 68, y, 62, 58, () => { st.nl = st.nl % 10 + 1; save(); }, !busy); ptxt('LINIEN', RX + 99, y + 17, 10, !busy); ptxt(String(st.nl), RX + 99, y + 38, 20, !busy);
  panel(RX + 136, y, 228, 58, () => { if (phase === 'show') finishShowFast(); }, true);
  const wv = free.on ? free.won + Math.round(winShown) : Math.round(winShown || lastWin);
  if (free.on) ptxt('FREISPIEL-GEWINN: ' + fmt(wv), RX + 250, y + 20, 15, true, '#7aff6a'); else if (wv > 0) ptxt('GEWINN: ' + fmt(wv), RX + 250, y + 20, 18, true, '#7aff6a'); else ptxt('VIEL GLÜCK!', RX + 250, y + 20, 14, true, '#c8b898');
  ptxt('GUTHABEN: ' + fmt(st.credit), RX + 250, y + 43, 13, true);
  const canG = phase === 'idle' && lastWin > 0 && !free.on && !st.auto;
  panel(RX + 370, y, 62, 58, startGamble, canG, canG); ptxt('RISIKO', RX + 401, y + 29, 11, canG, canG ? '#ff8a5a' : null);
  panel(RX + 438, y, 62, 58, () => { st.auto = !st.auto; if (st.auto && phase === 'idle') startSpin(); }, !free.on || st.auto); ptxt('AUTO', RX + 469, y + 18, 11, true);
  rr(RX + 453, y + 30, 32, 16, 8); g.fillStyle = st.auto ? '#2a8a2a' : '#2a2420'; g.fill(); g.strokeStyle = st.auto ? '#7aff6a' : '#6a6058'; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.arc(st.auto ? RX + 477 : RX + 461, y + 38, 6, 0, TAU); g.fillStyle = st.auto ? '#bfffb0' : '#8a8078'; g.fill();
  // runde Knöpfe rechts
  const canSpin = (phase === 'idle' && !free.on) || phase === 'show', cx = 745;
  roundBtn(cx, 128, 46, () => { if (phase === 'show') finishShowFast(); else startSpin(); }, canSpin, '#4ae04a');
  txt(free.on ? 'FREI' : 'START', cx, 129, free.on ? 18 : 17, canSpin ? '#7aff6a' : '#3a6a3a', 'center', 0, 'Arial Black, Arial');
  roundBtn(cx, 240, 40, () => { st.li = (st.li + 1) % BL.length; save(); }, !busy, '#8a7a68');
  txt('GESAMT-', cx, 222, 8.5, '#c8b898', 'center', 0, 'Arial'); txt('EINSATZ', cx, 233, 8.5, '#c8b898', 'center', 0, 'Arial'); txt(fmt(totalBet()), cx, 252, 17, busy ? '#8a8078' : '#fff', 'center', 0, 'Arial');
  txt(st.nl + ' × ' + lineBet(), cx, 292, 10, '#a89878', 'center', 0, 'Arial');
  if (st.credit < totalBet() && phase === 'idle' && !free.on) { panel(14, y + 10, 118, 38, () => { st.credit += 10000; save(); }, true, true); ptxt('+10.000', 73, y + 23, 13, true, '#7aff6a'); ptxt('Spielgeld', 73, y + 38, 10, true); }
}

function drawTop() {
  goldTxt('BUCH DES PHARAO', VW / 2, 23, 27);
  g.globalAlpha = .9; rr(8, 7, 36, 30, 7); g.fillStyle = 'rgba(20,8,4,.75)'; g.fill(); g.strokeStyle = '#c8901a'; g.lineWidth = 1.5; g.stroke(); txt('⌂', 26, 23, 20, '#ffd35a', 'center', 0, 'Arial'); addBtn(8, 7, 36, 30, () => { st.auto = false; save(); location.href = 'index.html'; });
  rr(VW - 44, 7, 36, 30, 7); g.fillStyle = 'rgba(20,8,4,.75)'; g.fill(); g.stroke(); txt(musicOn ? '♪' : '–', VW - 26, 23, 18, '#ffd35a', 'center', 0, 'Arial'); addBtn(VW - 44, 7, 36, 30, () => { musicOn = !musicOn; save(); if (musicOn) musicStart(); else musicStop(); }); g.globalAlpha = 1;
  if (free.on) { rr(54, 9, 160, 26, 7); g.fillStyle = 'rgba(10,4,2,.8)'; g.fill(); txt(`FREISPIEL ${Math.min(free.idx + 1, free.total)} / ${free.total}`, 134, 22, 12, '#ffd35a', 'center', 0, 'Arial Black, Arial');
    rr(VW - 214, 9, 160, 26, 7); g.fillStyle = 'rgba(10,4,2,.8)'; g.fill(); txt('Sonder-Symbol:', VW - 168, 22, 10, '#d8c49a', 'center', 0, 'Arial'); g.drawImage(symC[free.sym], VW - 120, 6, 42, 32); }
}
function overlay(a = .72) { g.fillStyle = `rgba(10,5,0,${a})`; g.fillRect(0, 0, VW, VH); }
function drawBigBook(cx, cy, s, open, pageSym) { GLC = 'rgba(60,30,8,.55)'; g.save(); g.translate(cx, cy); g.scale(s, s);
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
    else { GLC = 'rgba(255,211,90,.8)'; const f = Math.sin(clock * 14) > 0; g.fillStyle = f ? '#c81e2c' : '#1a1a2a'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffd35a'; g.stroke(); glyph(g, 1, cx, cy, 4); }
    gam.hist.forEach((c, i) => { rr(cx + 80 + i * 34, cy - 22, 28, 40, 4); g.fillStyle = '#fff'; g.fill(); txt(c.suit, cx + 94 + i * 34, cy - 2, 20, c.red ? '#d0202a' : '#111', 'center', 0); });
    txt('Einsatz: ' + fmt(gam.amt), cx - 230, cy - 20, 16, '#ffd35a', 'center', .12); txt('Bei Treffer: ' + fmt(gam.amt * 2), cx - 230, cy + 8, 14, '#7aff8a', 'center', .12);
    if (gam.res === 'lose') txt('LEIDER VERLOREN', cx, cy + 96, 22, '#ff5a5a');
    button(cx - 250, 270, 150, 50, 'ROT', () => gambleGuess(true), RED, !gam.res, 20); button(cx + 100, 270, 150, 50, 'SCHWARZ', () => gambleGuess(false), ['#5a5a6a', '#1a1a2a', '#000'], !gam.res, 20); button(cx - 70, 270, 140, 50, 'NEHMEN', gambleTake, GREEN, !gam.res, 18); }
  if (phase === 'paytable') { overlay(.92); goldTxt('GEWINNTABELLE & REGELN', VW / 2, 22, 22); const items = [[8], [7], [5, 6], [3, 4], [0, 1, 2]];
    items.forEach((ss, i) => { const x = 30 + i * 150, y = 42; ss.forEach((s, j) => { const n = ss.length, w = n > 2 ? 46 : n > 1 ? 60 : 78; g.drawImage(symC[s], x + 50 - (n * w * .75) / 2 + j * w * .75 - (w - w * .75) / 2, y, w, w * .75); });
      const p = PAY[ss[0]]; [5, 4, 3, 2].forEach((n, k) => { if (p[n - 2]) txt(n + 'x  ' + fmt(p[n - 2] * lineBet()), x + 50, y + 70 + k * 16, 12, '#fff', 'center', 0, 'Arial'); }); });
    g.drawImage(symC[BOOK], 30, 168, 72, 54); txt('BUCH = Joker und Freispiele', 110, 180, 14, '#ffd35a', 'left', 0, 'Arial Black, Arial');
    txt('überall: 3x ' + fmt(2 * totalBet()) + '   4x ' + fmt(20 * totalBet()) + '   5x ' + fmt(200 * totalBet()), 110, 200, 12, '#fff', 'left', 0, 'Arial');
    ['3 Bücher = 10 Freispiele mit Sonder-Symbol (auch neu auslösbar).', 'Sonder-Symbol breitet sich über ganze Walzen aus und', 'zahlt auf allen gespielten Linien, auch ohne Nachbarwalzen.', 'Gewinne von links nach rechts, nur auf gespielten Linien.', 'Risiko (Rot/Schwarz) nach Gewinn, nicht bei AUTO.', 'Nur Spielgeld, kein echtes Geld.'].forEach((t, i) => txt(t, 30, 236 + i * 14, 11, '#d8c49a', 'left', 0, 'Arial'));
    LINES.forEach((ln, i) => { const x = 480 + (i % 5) * 62, y = 176 + (i / 5 | 0) * 44; rr(x, y, 54, 36, 4); g.fillStyle = '#2a1808'; g.fill(); g.strokeStyle = LINE_COL[i]; g.lineWidth = 2; g.globalAlpha = i < st.nl ? 1 : .3; g.beginPath(); ln.forEach((row, r) => { const X = x + 7 + r * 10, Y = y + 7 + row * 11; r ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); txt(String(i + 1), x + 47, y + 7, 8, LINE_COL[i], 'center', 0); g.globalAlpha = 1; });
    button(500, 318, 130, 40, 'ZURÜCK', () => { phase = 'idle'; }, BROWN, true, 15); button(640, 318, 140, 40, 'SPIELE-MENÜ', () => { st.auto = false; save(); location.href = 'index.html'; }, RED, true, 13); }
}
function update(dt) {
  clock += dt; if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; } bigT = Math.max(0, bigT - dt);
  if (phase === 'spin') { spinTk -= dt; if (spinTk <= 0) { spinTk = anticip ? .055 : .075; SND.spin(spinI++, anticip); } updReels(dt); }
  reels.forEach(rl => { if (rl.flash > 0) rl.flash = Math.max(0, rl.flash - dt * .8); });
  if (phase === 'show') { showT += dt; const tot = winTotal; if (winShown < tot) { const add = Math.max(1, tot / 60); winShown = Math.min(tot, winShown + add * dt * 60); if (Math.floor(clock * 20) !== Math.floor((clock - dt) * 20)) SND.tick(); }
    const lw = wins.filter(w => !w.book).length; if (showT > .6) showI = Math.floor((showT - .6) / 1.1); const need = tot > 0 ? Math.max(1.4, Math.min(4, .6 + lw * 1.1)) : (free.on ? .35 : .05); if (showT > need && winShown >= tot) finishShow(); }
  if (phase === 'expand') { expandT += dt; const n = expandWin.reels.filter(Boolean).length; if (expandT > .4 + 5 * .25 && winShown < winTotal + expandWin.win) { winShown = Math.min(winTotal + expandWin.win, winShown + Math.max(1, expandWin.win / 50) * dt * 60); if (Math.floor(clock * 20) !== Math.floor((clock - dt) * 20)) SND.tick(); }
    if (expandT > 3.2 && winShown >= winTotal + expandWin.win) { expandWin.done = true; const ew = expandWin; phase = 'show'; showT = 99; winShown = 0; finishShowExp(ew); } }
}
function finishShowExp(ew) { const tot = winTotal + ew.win; free.won += tot; st.credit += tot; save(); winShown = 0; expandWin = null; if (free.left > 0) { phase = 'idle'; setTimeout(() => { if (phase === 'idle' && free.on) { free.left--; free.idx++; startSpin(); } }, 500); } else { phase = 'freeEnd'; introT = 0; SND.big(); } }
function draw(dt) {
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = '#120802'; g.fillRect(0, 0, innerWidth, innerHeight); g.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY);
  btns = []; g.drawImage(bgC, 0, 0, VW, VH);
  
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
window.__bp = { get phase() { return phase; }, get st() { return st; }, get free() { return free; }, spin: startSpin, free3() { startFree(); }, run(n) { for (let i = 0; i < n; i++) update(1 / 60); }, step(n) { for (let i = 0; i < n; i++) update(1 / 60); draw(1 / 60); }, set(o) { if (o.grid) { grid = o.grid; reels.forEach((rl, r) => { rl.p = 0; rl.s = o.grid[r].concat(rl.s.slice(3)); }); } if (o.phase) phase = o.phase; if (o.sym != null) free.sym = o.sym; if (o.free) Object.assign(free, o.free); if (o.ew) { expandWin = evalExpand(grid, free.sym, lineBet(), st.nl); expandT = o.ew; } if (o.wins) { wins = evalLines(grid, lineBet(), st.nl); winTotal = wins.reduce((a, w) => a + w.win, 0); showT = 2; } if (o.introT != null) introT = o.introT; if (o.gam) gam = o.gam; if (o.flash) reels.forEach(rl => rl.flash = o.flash); } };
