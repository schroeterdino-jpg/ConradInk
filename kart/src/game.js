// Kiez-Kart: 3D-Kartrennen in Conrads Welt
import * as THREE from 'three';
import { makeTextures, T } from './tex.js';
import { CH, ROSTER, makeKart, itemMesh } from './models.js';
import { TRACKS, computeTrack, buildWorld, N } from './tracks.js';

makeTextures();
const cv = document.getElementById('gl'), hud = document.getElementById('hud'), hudG = hud.getContext('2d'); let g = hudG;
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(64, 16 / 9, .5, 4000);
const sun = new THREE.DirectionalLight(0xffffff, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 10, far: 400 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
const ctx = { R, sun, hemi }; const kLight = new THREE.PointLight(0xffe8d0, 0, 30, 1.2); scene.add(kLight);
let SW = 0, SH = 0, DPR = 1;
function resize() { SW = innerWidth; SH = innerHeight; DPR = Math.min(devicePixelRatio, 2); R.setSize(SW, SH, false); hud.width = SW * DPR; hud.height = SH * DPR; cam.aspect = SW / SH; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const rnd = Math.random, pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

// ---------------- Ton
let AC = null, master = null, NB = null, musicOn = true;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .8; master.connect(AC.destination); NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function noise(dur, vol, freq, type = 'lowpass', t0 = 0) { const a = ac(); if (!a) return; const t = a.currentTime + t0, s = a.createBufferSource(); s.buffer = NB; const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; const gn = a.createGain(); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(gn); gn.connect(master); s.start(t); s.stop(t + dur); }
function tone(f0, f1, dur, vol, type = 'sine', t0 = 0, dest) { const a = ac(); if (!a) return; const t = a.currentTime + t0, o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); const gn = a.createGain(); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(gn); gn.connect(dest || master); o.start(t); o.stop(t + dur + .02); }
const SND = {
  beep(hi) { tone(hi ? 880 : 440, hi ? 880 : 440, hi ? .5 : .22, .3, 'square'); },
  coin() { tone(988, 988, .06, .18, 'square'); tone(1318, 1318, .16, .18, 'square', .06); },
  box() { noise(.25, .5, 3000, 'highpass'); tone(600, 1200, .2, .15, 'triangle'); },
  roll() { tone(1200 + rnd() * 600, 1200, .03, .06, 'square'); }, got() { tone(660, 990, .1, .2, 'triangle'); tone(990, 1320, .15, .2, 'triangle', .1); },
  boost() { noise(.6, .7, 900, 'bandpass'); tone(200, 700, .5, .2, 'sawtooth'); }, mini(l) { tone(300 + l * 200, 900 + l * 300, .35, .2, 'sawtooth'); noise(.4, .5, 1500, 'bandpass'); },
  hop() { tone(300, 500, .08, .12, 'square'); }, land() { noise(.12, .4, 500); },
  hit() { noise(.4, .9, 1200); tone(500, 120, .5, .3, 'sawtooth'); }, bump() { noise(.15, .6, 600); tone(140, 80, .12, .3, 'triangle'); },
  throw() { noise(.2, .4, 2500, 'bandpass'); tone(400, 200, .15, .12, 'triangle'); }, splat() { noise(.3, .8, 700); tone(180, 60, .25, .35, 'sine'); },
  star() { [0, 4, 7, 12, 7, 4].forEach((n, i) => tone(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .1, .12, 'square', i * .08)); },
  fall() { tone(800, 100, 1.0, .25, 'triangle'); noise(.6, .6, 400, 'lowpass', .8); },
  lap() { [0, 4, 7, 12].forEach((n, i) => tone(660 * 2 ** (n / 12), 660 * 2 ** (n / 12), .14, .2, 'square', i * .1)); },
  win() { [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .22, .22, 'square', i * .15)); },
  click() { tone(1800, 1600, .03, .2, 'square'); }, trick() { tone(500, 1500, .25, .18, 'square'); },
};
// Motor
let eng = null;
function engineOn() { const a = ac(); if (!a || eng) return; const o1 = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), gn = a.createGain(); o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 700; gn.gain.value = 0; o1.connect(f); o2.connect(f); f.connect(gn); gn.connect(master); o1.start(); o2.start(); eng = { o1, o2, f, gn }; }
function engineOff() { if (!eng) return; try { eng.o1.stop(); eng.o2.stop(); } catch (e) { } eng = null; }
function engineSet(v, boost, on) { if (!eng) return; const t = AC.currentTime, fr = 45 + v * 2.4 + (boost ? 30 : 0); eng.o1.frequency.setTargetAtTime(fr, t, .05); eng.o2.frequency.setTargetAtTime(fr * .501, t, .05); eng.gn.gain.setTargetAtTime(on ? .07 : 0, t, .1); eng.f.frequency.setTargetAtTime(500 + v * 18, t, .05); }
// Musik (selbst komponiert, je Strecke eigene Tonart)
const SONGS = [
  { bpm: 150, key: 57, prog: [0, 5, 3, 7], lead: [0, 7, 12, 7, 4, 7, 12, 16, 14, 12, 7, 4, 7, 4, 2, 0] },
  { bpm: 140, key: 50, prog: [0, -2, -4, -5], lead: [12, 12, 15, 12, 10, 12, 7, 10, 12, 15, 17, 15, 12, 10, 7, 5] },
  { bpm: 132, key: 55, prog: [0, 4, 5, 2], lead: [7, 9, 12, 14, 12, 9, 7, 4, 5, 7, 9, 7, 4, 2, 0, 2] },
  { bpm: 156, key: 53, prog: [0, 7, 9, 5], lead: [0, 4, 7, 4, 9, 7, 4, 0, 2, 5, 9, 12, 11, 7, 4, 2] },
  { bpm: 120, key: 52, prog: [0, 3, 5, 3], lead: [12, 0, 7, 0, 10, 0, 7, 0, 12, 0, 15, 14, 12, 0, 10, 7] },
];
let mus = null;
function musicStart(i) { musicStop(); if (!musicOn) return; const a = ac(); if (!a) return; const sg = SONGS[i], gain = a.createGain(); gain.gain.value = .13; gain.connect(master); mus = { sg, gain, step: 0, t: a.currentTime + .1, iv: setInterval(sched, 40), fast: 1 }; }
function musicStop() { if (mus) { clearInterval(mus.iv); try { mus.gain.disconnect(); } catch (e) { } mus = null; } }
const hz = n => 440 * 2 ** ((n - 69) / 12);
function note(n, t, d, v, type) { const o = AC.createOscillator(), gn = AC.createGain(); o.type = type; o.frequency.value = hz(n); gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(gn); gn.connect(mus.gain); o.start(t); o.stop(t + d + .02); }
function sched() { if (!mus || !AC) return; const sg = mus.sg, st = 60 / sg.bpm / 4 / mus.fast;
  while (mus.t < AC.currentTime + .25) { const s = mus.step, bar = (s >> 4) % 4, root = sg.key + sg.prog[bar], i = s % 16;
    if (i % 4 === 0 || i % 4 === 3) note(root - 12, mus.t, st * 1.6, .55, 'triangle'); if (i % 2 === 0) note(root - 12 + (i % 8 === 4 ? 7 : 0), mus.t, st * .9, .35, 'square');
    const L = sg.lead[(i + (bar === 3 ? 8 : 0)) % 16]; if (L && (i % 2 === 0 || bar % 2)) note(root + 12 + L, mus.t, st * 1.8, .2, 'square');
    if (i % 4 === 0) { const t = mus.t, s2 = AC.createBufferSource(); s2.buffer = NB; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160; const gn = AC.createGain(); gn.gain.setValueAtTime(1.2, t); gn.gain.exponentialRampToValueAtTime(.001, t + .12); s2.connect(f); f.connect(gn); gn.connect(mus.gain); s2.start(t); s2.stop(t + .13); }
    if (i % 2 === 1) { const t = mus.t, s2 = AC.createBufferSource(); s2.buffer = NB; const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; const gn = AC.createGain(); gn.gain.setValueAtTime(.35, t); gn.gain.exponentialRampToValueAtTime(.001, t + .04); s2.connect(f); f.connect(gn); gn.connect(mus.gain); s2.start(t); s2.stop(t + .05); }
    mus.t += st; mus.step++; } }
// Conrads Stimme
const voxBuf = {}; let curVox = null, bubble = null, lastSay = -99, deVoice = null;
try { const fv = () => { deVoice = speechSynthesis.getVoices().find(x => /^de/i.test(x.lang)) || null; }; fv(); speechSynthesis.onvoiceschanged = fv; } catch (e) { }
function say(txt, who = 'c', force = false) {
  if (!force && clock - lastSay < 6) return; lastSay = clock; bubble = { txt, who, t: 3 };
  if (who !== 'c') return; const a = ac(), b64 = typeof VOX !== 'undefined' && VOX.d && VOX.d[txt];
  if (a && b64) { const go = buf => { try { if (curVox) curVox.stop(); } catch (e) { } const s = a.createBufferSource(); s.buffer = buf; const gn = a.createGain(); gn.gain.value = 1.6; s.connect(gn); gn.connect(master); s.start(); curVox = s; };
    if (voxBuf[txt]) go(voxBuf[txt]); else { const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); a.decodeAudioData(bin.buffer).then(b => { voxBuf[txt] = b; go(b); }).catch(() => { }); } return; }
  try { const u = new SpeechSynthesisUtterance(txt); u.lang = 'de-DE'; if (deVoice) u.voice = deVoice; u.pitch = .7; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { }
}
const recent = []; function sayG(grp, force = false) { const pool = LG[grp].filter(t => !recent.includes(t)); const t = pick(pool.length ? pool : LG[grp]); if (!force && clock - lastSay < 6) return; recent.push(t); if (recent.length > 4) recent.shift(); say(t, 'c', true); }
const RIVAL_LINES = { o: ['Das gibt ein Bußgeld!', 'Parken verboten!'], t: ['Billiger geht\'s nicht!', 'Toni ist der Beste!'], n: ['Unverschämtheit!', 'Früher war alles besser!'], s: ['Getaggt!', 'Yo, Conrad!'], m: ['Kräääh!', 'Mein Fischbrötchen!'] };

// ---------------- Spielzustand
let mode = 'title', clock = 0, diff = 1, cupMode = false, cupRace = 0, cupPts = {}, trackI = 0, paused = false;
let trk = null, world = null, karts = [], player = null, projs = [], raceT = 0, cd = 0, introT = 0, finishT = 0, msg = null, results = null, rocket = null, finishOrder = [];
let save = { cups: [0, 0, 0] }; try { save = Object.assign(save, JSON.parse(localStorage.getItem('ck_kart') || '{}')); musicOn = localStorage.getItem('ck_kart_music') !== '0'; diff = +(localStorage.getItem('ck_kart_diff') ?? 1); } catch (e) { }
function store() { try { localStorage.setItem('ck_kart', JSON.stringify(save)); localStorage.setItem('ck_kart_music', musicOn ? '1' : '0'); localStorage.setItem('ck_kart_diff', diff); } catch (e) { } }
const VMAX = [46, 52, 57], LAPS = 3, G = 34, TURN = 1.6, KS = .68; // KS: Kart-Größe
const lvlOf = c => c > 2.0 ? 3 : c > 1.25 ? 2 : c > .55 ? 1 : 0;
const DIFF_NAMES = ['Leicht', 'Normal', 'Schwer'];
let autoPlayer = false;

function loadTrack(i) {
  if (world) { scene.remove(world); world.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); }
  trackI = i; trk = computeTrack(TRACKS[i]); world = buildWorld(scene, trk, ctx);
  // Minikarte vorbereiten
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const f of trk.frames) { x0 = Math.min(x0, f.p.x); x1 = Math.max(x1, f.p.x); z0 = Math.min(z0, f.p.z); z1 = Math.max(z1, f.p.z); }
  trk.mm = { x0, z0, sc: 1 / Math.max(x1 - x0, z1 - z0), w: x1 - x0, h: z1 - z0 };
}
function newKart(id, isP) {
  const mesh = makeKart(id); mesh.userData.tilt.scale.setScalar(KS); mesh.userData.blob.scale.setScalar(KS); scene.add(mesh); const cube = makeCube(); mesh.add(cube);
  return { id, isP, mesh, ch: CH[id], pos: new THREE.Vector3(), h: 0, v: 0, vy: 0, y: 0, air: false, idx: 0, lat: 0, lap: -1, prog: 0, place: 1, done: false, ftime: 0,
    drift: 0, charge: 0, pend: 0, boost: 0, spin: 0, star: 0, coins: 0, item: null, n: 0, roll: 0, trail: false, slip: 0, trick: false, rampAir: false, fall: 0, inv: 0, rubber: 1,
    inp: { steer: 0, d: false, dp: false, use: 0 }, ai: { lane: (rnd() - .5) * .8, lt: 0, itemT: 2 + rnd() * 3, dHold: 0, skill: .9 + rnd() * .15 }, vis: { yaw: 0, sp: 0, hop: 0, tr: 0 }, cube, cubeKey: '', items3: [], trailMesh: null, sparkL: 0, bumpT: 0 };
}
function setupRace() {
  karts.forEach(k => scene.remove(k.mesh)); projs.forEach(p => scene.remove(p.mesh)); projs = [];
  loadTrack(trackI);
  const order = ['o', 't', 'n', 's', 'c', 'm']; // Conrad startet als Fünfter
  karts = order.map(id => newKart(id, id === 'c')); player = karts.find(k => k.isP);
  karts.forEach((k, slot) => { const row = slot >> 1, back = 10 + row * 10 + (slot % 2) * 5, i = (N - Math.round(back / trk.L * N)) % N, f = trk.frames[i];
    k.idx = i; k.pos.copy(f.p).addScaledVector(f.s, slot % 2 ? -4.5 : 4.5); k.h = Math.atan2(f.t.x, f.t.z); k.y = f.p.y; k.lap = -1; k.ai.skill = [.86, .93, .99][diff] + rnd() * .05; place(k); });
  raceT = 0; cd = 3.6; introT = 2.6; finishT = 0; finishOrder = []; rocket = null; msg = { t: 2.5, txt: TRACKS[trackI].name.toUpperCase(), sub: TRACKS[trackI].sub }; mode = 'intro';
  camSnap = true; musicStart(trackI);
}

// ---------------- Strecke abfragen
function nearest(idx, pos) { let best = idx, bd = 1e18; for (let j = -25; j <= 45; j++) { const i = (idx + j + N) % N, p = trk.frames[i].p, dx = pos.x - p.x, dz = pos.z - p.z, d = dx * dx + dz * dz; if (d < bd) { bd = d; best = i; } } return best; }
function frameInfo(pos, idx) { const f = trk.frames[idx], dx = pos.x - f.p.x, dz = pos.z - f.p.z; return { f, lat: dx * f.s.x + dz * f.s.z, along: dx * f.t.x + dz * f.t.z }; }
const fwdOf = h => new THREE.Vector3(Math.sin(h), 0, Math.cos(h));

// ---------------- Physik
function stepKart(k, dt) {
  const st = k.ch, inp = k.inp, W = trk.W, edge = ctx.edge;
  k.inv = Math.max(0, k.inv - dt); k.star = Math.max(0, k.star - dt); k.boost = Math.max(0, k.boost - dt); k.bumpT -= dt;
  if (k.fall > 0) { k.fall -= dt; k.vy -= G * dt; k.y += k.vy * dt; k.pos.addScaledVector(fwdOf(k.h), k.v * dt * .4); if (k.fall <= 0) respawn(k); place(k); return; }
  const prevIdx = k.idx; k.idx = nearest(k.idx, k.pos); let { f, lat, along } = frameInfo(k.pos, k.idx); k.lat = lat;
  // Runden zählen
  if (prevIdx > N * .8 && k.idx < N * .2) { k.lap++; if (k.isP && k.lap >= 1 && k.lap < LAPS) { SND.lap(); if (k.lap === LAPS - 1) { msg = { t: 2.2, txt: 'LETZTE RUNDE!' }; sayG('last', true); if (mus) mus.fast = 1.12; } } if (k.lap >= LAPS && !k.done) finish(k); }
  if (prevIdx < N * .2 && k.idx > N * .8) k.lap--;
  const s = k.idx / N * trk.L + along; k.prog = k.lap * trk.L + s;
  const groundY = f.p.y;
  // Höchsttempo
  let vmax = VMAX[diff] * st.sp * (1 + .012 * k.coins) * (k.isP ? 1 : k.rubber * k.ai.skill);
  const off = !k.air && Math.abs(lat) > W + 2.3 && !f.water;
  if (k.boost > 0) vmax *= 1.3; if (k.star > 0) vmax *= 1.15;
  if (off && k.boost <= 0 && k.star <= 0) vmax *= .5;
  if (k.spin > 0) { k.spin -= dt; vmax = 0; }
  if (mode === 'count' || mode === 'intro') vmax = 0;
  if (k.done && !k.isP) vmax *= .8;
  if (k.v < vmax) k.v += (k.boost > 0 ? 70 : 34 * st.ac * clamp(1.25 - k.v / Math.max(1, vmax), .15, 1)) * dt;
  if (k.v > vmax) k.v -= Math.min(k.v - vmax, (k.v - vmax) * (off ? 3.5 : 1.6) * dt + (vmax === 0 ? 40 * dt : 0));
  // Hüpfen / Driften
  const dPress = inp.d && !inp.dp; inp.dp = inp.d;
  if (dPress) {
    if (k.air && k.rampAir && !k.trick) { k.trick = true; k.vis.tr = 1; if (k.isP) SND.trick(); }
    else if (!k.air && k.v > 8 && k.spin <= 0) { k.vy = 5.2; k.air = true; k.pend = 0; k.vis.hop = 1; if (k.isP) SND.hop(); }
  }
  if (k.air && !k.rampAir && Math.abs(inp.steer) > .3) k.pend = Math.sign(inp.steer);
  if (k.drift) {
    const into = inp.steer * k.drift; if (!off) k.charge += dt * (1 + Math.max(0, into) * .8);
    const lvl = lvlOf(k.charge);
    if (lvl > k.sparkL && k.isP) tone(500 + lvl * 250, 700 + lvl * 250, .1, .1, 'square'); k.sparkL = lvl;
    if (!inp.d || k.v < 12 || k.spin > 0) { if (lvl && k.spin <= 0) { k.boost = Math.max(k.boost, [0, .7, 1.1, 1.7][lvl]); k.v = Math.max(k.v, VMAX[diff] * 1.05); if (k.isP) SND.mini(lvl); } k.drift = 0; k.charge = 0; k.sparkL = 0; }
  }
  if (!k.drift && inp.d && !k.air && k.v > 15 && k.spin <= 0 && !off && Math.abs(inp.steer) > .35 && (k.isP || k.ai.dDir)) { k.drift = k.isP ? Math.sign(inp.steer) : k.ai.dDir; k.charge = 0; k.vis.hop = .6; }
  // Lenken
  const sf = clamp(k.v / 14, 0, 1);
  let turn;
  if (k.drift) turn = k.drift * (1.2 + .55 * inp.steer * k.drift) * TURN * st.hd;
  else turn = inp.steer * TURN * 1.12 * st.hd * sf * (1 - .22 * clamp(k.v / VMAX[diff], 0, 1)) * (k.air ? .5 : 1);
  if (k.spin <= 0) k.h -= turn * dt;
  // Bewegung
  const fw = fwdOf(k.h); k.pos.addScaledVector(fw, k.v * dt);
  if (k.drift) k.pos.addScaledVector(new THREE.Vector3(-fw.z, 0, fw.x), -k.drift * k.v * .04 * dt);
  // Höhe
  ({ f, lat } = frameInfo(k.pos, k.idx));
  if (k.air) { k.vy -= G * dt; k.y += k.vy * dt;
    if (k.y <= groundY) { k.y = groundY; k.air = false; k.vis.hop = .6;
      if (f.water && Math.abs(lat) > W + .8) { startFall(k); return; }
      if (k.trick) { k.boost = Math.max(k.boost, .9); k.v = Math.max(k.v, VMAX[diff] * 1.05); if (k.isP) SND.boost(); }
      k.trick = false; k.rampAir = false;
      if (inp.d && (k.pend || (k.isP && Math.abs(inp.steer) > .25)) && k.v > 15) { k.drift = k.pend || Math.sign(inp.steer); k.charge = 0; } else if (k.isP) SND.land(); } }
  else { k.lift = rampLift(k, lat); k.y = groundY + k.lift; }
  // Schanzen
  for (const r of ctx.ramps) { const di = (k.idx - r.i + N) % N; if (!k.air && k.lift > 1.2 && di < 4 && Math.abs(lat - r.lat) < r.half) { k.air = true; k.rampAir = true; k.vy = 13 + k.v * .1; k.drift = 0; k.charge = 0; } }
  // Turbo-Felder
  for (const p of ctx.pads) { const di = Math.abs(((k.idx - p.i + N + N / 2) % N) - N / 2) * trk.L / N; if (di < 5 && Math.abs(lat - p.lat) < 3.3 && !k.air) { if (k.boost < .9 && k.isP) SND.boost(); k.boost = Math.max(k.boost, 1.0); k.v = Math.max(k.v, VMAX[diff] * 1.2); } }
  // Wasser / Mauer
  if (!k.air && f.water && Math.abs(lat) > W + .8) { startFall(k); return; }
  const lim = (f.water ? W + 6 : edge) - 1.8;
  if (Math.abs(lat) > lim && !f.water) { const sg = Math.sign(lat); k.pos.addScaledVector(f.s, (lim - Math.abs(lat)) * sg); const head = Math.atan2(f.t.x, f.t.z), da = wrapA(k.h - head);
    if (Math.abs(da) > .25) { k.v *= .75; if (k.bumpT < 0 && k.isP) { SND.bump(); k.bumpT = .4; shake = .3; } } k.h = head + da * .5; k.drift = 0; k.charge = 0; }
  // Windschatten
  if (k.v > 25 && !k.air) { let inS = false; for (const o of karts) { if (o === k) continue; const dx = o.pos.x - k.pos.x, dz = o.pos.z - k.pos.z, a = dx * fw.x + dz * fw.z, l = Math.abs(dx * fw.z - dz * fw.x); if (a > 5 && a < 30 && l < 3) inS = true; }
    k.slip = inS ? k.slip + dt : Math.max(0, k.slip - dt * 2); if (k.slip > 1.6) { k.slip = 0; k.boost = Math.max(k.boost, 1.0); k.v = Math.max(k.v, VMAX[diff] * 1.1); if (k.isP) { SND.boost(); msg = { t: 1, txt: 'WINDSCHATTEN!', small: 1 }; } } } else k.slip = 0;
  // Münzen, Kisten
  for (const c of ctx.coins) if (c.t <= 0 && c.pos.distanceToSquared(k.pos.clone().setY(c.pos.y)) < 7) { c.t = 10; c.mesh.visible = false; if (k.coins < 10) { k.coins++; k.v += 2; } if (k.isP) SND.coin(); }
  for (const b of ctx.boxes) if (b.t <= 0 && Math.hypot(b.pos.x - k.pos.x, b.pos.z - k.pos.z) < 3.3 && Math.abs(b.pos.y - k.y) < 4) { b.t = 2.5; b.mesh.visible = false; if (k.isP) SND.box(); burst(b.pos, 0xffffff); if (!k.item && k.roll <= 0) k.roll = k.isP ? 1.5 : 1.2; }
  if (k.roll > 0) { k.roll -= dt; if (k.isP && Math.floor(k.roll * 14) !== Math.floor((k.roll + dt) * 14)) SND.roll(); if (k.roll <= 0) { k.item = rollItem(k); k.n = k.item.endsWith('3') ? 3 : 1; if (k.isP) SND.got(); if (k.item === 'klecks3') makeOrbit(k); } }
  place(k);
}
function rampLift(k, lat) { for (const r of ctx.ramps) { const di = (r.i - k.idx + N) % N, len = 9 / trk.L * N; if (di < len && Math.abs(lat - r.lat) < r.half) return 2.4 * (1 - di / len); } return 0; }
function startFall(k) { k.fall = 1.7; k.vy = 2; k.drift = 0; k.charge = 0; k.boost = 0; if (k.isP) { SND.fall(); sayG('fall'); msg = { t: 1.6, txt: 'PLATSCH!' }; } splash(k.pos); }
function respawn(k) { const i = (k.idx - 8 + N) % N, f = trk.frames[i]; k.idx = i; k.pos.copy(f.p).addScaledVector(f.s, clamp(k.lat, -4, 4) * 0); k.h = Math.atan2(f.t.x, f.t.z); k.v = 0; k.y = f.p.y + 7; k.vy = 0; k.air = true; k.rampAir = false; k.inv = 1.5; k.fall = 0; if (k.isP) camSnap = true; }
function finish(k) { k.done = true; k.ftime = raceT; finishOrder.push(k);
  if (k.isP) { mode = 'finish'; finishT = 0; const pl = finishOrder.length; msg = { t: 3.5, txt: 'ZIEL!', sub: pl + '. Platz' }; if (pl <= 3) { SND.win(); sayG('win', true); } else sayG('lose', true); if (mus) mus.fast = 1; } }
function place(k) {
  const m = k.mesh, u = m.userData; m.position.set(k.pos.x, k.y, k.pos.z); m.rotation.y = k.h;
  // Fahrwerk-Optik
  const yawT = k.drift ? k.drift * -.42 : 0; k.vis.yaw += (yawT - k.vis.yaw) * .18;
  let spinA = 0; if (k.spin > 0) spinA = (1.15 - k.spin) * Math.PI * 4;
  if (k.vis.tr > 0) k.vis.tr = Math.max(0, k.vis.tr - .03);
  u.tilt.rotation.set(-(k.air ? clamp(k.vy * .02, -.25, .25) : 0), k.vis.yaw + spinA, k.inp.steer * -.06 * (k.drift ? 0 : 1) + (k.trick ? Math.sin(k.vis.tr * Math.PI) * Math.PI * 2 * (k.vis.tr > 0 ? 1 : 0) : 0));
  u.tilt.position.y = k.vis.hop > 0 ? Math.sin(k.vis.hop * Math.PI) * .15 : 0; k.vis.hop = Math.max(0, k.vis.hop - .05);
  u.wheels.forEach(w => w.rotation.x += k.v * .016 * 1.4); u.front.forEach(p => p.rotation.y = -k.inp.steer * .45);
  u.blob.visible = !k.fall; u.blob.position.y = .06 - (k.air ? 0 : 0); u.blob.scale.setScalar((k.air ? .7 : 1) * KS); u.blob.position.y = (trk ? trk.frames[k.idx].p.y : 0) - k.y + .06;
  u.flame.visible = k.boost > 0; if (k.boost > 0) u.flame.scale.set(1, 1, .8 + rnd() * .5);
  u.glow.visible = k.star > 0; if (k.star > 0) u.glow.material.color.setHSL((clock * 2) % 1, 1, .6);
  u.driver.visible = !(k.inv > 0 && (clock * 12 | 0) % 2);
  // Funken
  const sp = u.sparks; sp.visible = !!k.drift && !k.air;
  if (sp.visible) { const a = sp.geometry.attributes.position.array, sd = k.drift; for (let i = 0; i < 48; i++) { const side = i % 2 ? 1 : -1; a[i * 3] = side * 2 + (rnd() - .5) * 1.2; a[i * 3 + 1] = rnd() * (k.sparkL ? 1.6 : .7); a[i * 3 + 2] = -2.2 - rnd() * (1 + k.sparkL); } sp.geometry.attributes.position.needsUpdate = true;
    sp.material.color.set([0xfff4d0, 0x5ac8ff, 0xff9a2a, 0xd05aff][k.sparkL]); sp.material.size = k.sparkL ? 1.1 : .6; }
  // Würfel über dem Kopf: zeigt, was man gewonnen hat
  const key = k.roll > 0 ? 'r' + ((clock * 12 | 0) % ITEMS.length) : k.item ? k.item + k.n : '';
  const cb = k.cube; cb.visible = !!key && !k.fall && !(k.trail && !k.item?.endsWith('3'));
  if (key !== k.cubeKey) { k.cubeKey = key; if (key) drawCube(cb, k.roll > 0 ? ITEMS[(clock * 12 | 0) % ITEMS.length] : k.item, k.roll > 0 ? 0 : k.n); if (!k.roll && key) cb.userData.pop = 1; }
  if (cb.visible) { const pp = cb.userData.pop || 0; cb.userData.pop = Math.max(0, pp - .06); cb.position.set(0, 4.7 + Math.sin(clock * 3) * .12, -.3); cb.scale.setScalar(.8 + pp * .4); cb.rotation.set(.18, Math.PI + Math.sin(clock * 1.6) * .35 + (k.roll > 0 ? clock * 6 : 0), 0); }
  // gehaltene Gegenstände
  const show = k.trail && (k.item === 'klecks' || k.item === 'nadel' || k.item === 'pfuetze') ? k.item : null;
  if (show !== (k.trailMesh && k.trailMesh.userData.kind)) { if (k.trailMesh) m.remove(k.trailMesh); k.trailMesh = null; if (show) { k.trailMesh = itemMesh(show); k.trailMesh.userData.kind = show; k.trailMesh.position.set(0, show === 'pfuetze' ? .3 : 0, -3.4); k.trailMesh.scale.setScalar(show === 'pfuetze' ? .6 : 1); m.add(k.trailMesh); } }
  k.items3.forEach((o, i) => { const a = clock * 4 + i * 2.094; o.position.set(Math.cos(a) * 3, 0, Math.sin(a) * 3); });
}
function makeOrbit(k) { k.items3.forEach(o => k.mesh.remove(o)); k.items3 = []; for (let i = 0; i < 3; i++) { const o = itemMesh('klecks'); o.scale.setScalar(.6); k.mesh.add(o); k.items3.push(o); } }
function dropOrbit(k) { const o = k.items3.pop(); if (o) k.mesh.remove(o); }

// ---------------- Gegenstände
const ODDS = [
  { klecks: 30, pfuetze: 40, kaffee: 15, klecks3: 10, nadel: 5 },
  { klecks: 22, nadel: 25, pfuetze: 15, kaffee: 18, klecks3: 12, kaffee3: 8 },
  { nadel: 28, kaffee: 18, klecks3: 16, kaffee3: 16, stern: 10, klecks: 12 },
  { kaffee3: 28, stern: 24, nadel: 22, klecks3: 14, kaffee: 12 },
];
function rollItem(k) { const r = k.place, t = ODDS[r === 1 ? 0 : r <= 3 ? 1 : r <= 5 ? 2 : 3]; let sum = 0; for (const v of Object.values(t)) sum += v; let x = rnd() * sum; for (const [n, v] of Object.entries(t)) { x -= v; if (x < 0) return n; } return 'kaffee'; }
function useItem(k, dir) {
  if (!k.item || k.roll > 0 || k.spin > 0 || k.fall > 0) return;
  const it = k.item, fw = fwdOf(k.h);
  if (it === 'kaffee' || it === 'kaffee3') { k.boost = Math.max(k.boost, 1.15); k.v = Math.max(k.v, VMAX[diff] * 1.2); if (k.isP) { SND.boost(); if (rnd() < .5) sayG('kaffee'); } }
  else if (it === 'stern') { k.star = 7.5; k.boost = Math.max(k.boost, .5); if (k.isP) { SND.star(); sayG('star'); if (mus) mus.fast = 1.25; setTimeout(() => { if (mus) mus.fast = player && player.lap === LAPS - 1 ? 1.12 : 1; }, 7500); } }
  else if (it === 'pfuetze') { if (dir > 0) spawn(k, 'toss', fw, 1); else spawn(k, 'trap', fw, -1); }
  else if (it === 'klecks' || it === 'klecks3') { spawn(k, 'klecks', fw, dir); if (it === 'klecks3') dropOrbit(k); }
  else if (it === 'nadel') spawn(k, dir > 0 ? 'nadel' : 'klecks', fw, dir, 'nadel');
  if (it !== 'kaffee' && it !== 'stern' && it !== 'kaffee3' && k.isP) SND.throw();
  k.trail = false; k.n--; if (k.n <= 0) { k.item = null; k.n = 0; k.items3.forEach(o => k.mesh.remove(o)); k.items3 = []; }
}
function spawn(k, type, fw, dir, look) {
  const kind = look || (type === 'trap' || type === 'toss' ? 'pfuetze' : type); const mesh = itemMesh(kind); scene.add(mesh);
  const p = { type, kind, owner: k, age: 0, mesh, pos: k.pos.clone().addScaledVector(fw, dir > 0 ? 5 : -5), vel: fw.clone().multiplyScalar(dir > 0 ? Math.max(k.v, 0) + 50 : -35), vy: 0, idx: k.idx, y: k.y, life: type === 'nadel' ? 14 : 9 };
  if (type === 'toss') { p.vel = fw.clone().multiplyScalar(k.v + 22); p.vy = 12; p.y = k.y + 2; }
  if (type === 'trap') { p.vel.set(0, 0, 0); p.life = 9999; }
  if (type === 'nadel') { let tgt = null; for (const o of karts) if (o.place === k.place - 1) tgt = o; p.tgt = tgt; }
  p.idx = nearest(k.idx, p.pos); projs.push(p);
}
function stepProjs(dt) {
  const W = trk.W;
  for (const p of projs) {
    p.age += dt; p.life -= dt;
    if (p.type === 'trap') { p.mesh.position.set(p.pos.x, p.y, p.pos.z); }
    else {
      if (p.type === 'nadel') { const sp = 82; let tp; const t = p.tgt; const gap = t ? ((t.idx - p.idx + N) % N) * trk.L / N : 1e9;
        if (t && !t.done && gap < 55 && t.fall <= 0) tp = t.pos; else { const f2 = trk.frames[(p.idx + 14) % N]; tp = f2.p.clone().addScaledVector(f2.s, t && gap < 150 ? t.lat : 0); }
        const want = Math.atan2(tp.x - p.pos.x, tp.z - p.pos.z), cur = Math.atan2(p.vel.x, p.vel.z), na = cur + clamp(wrapA(want - cur), -5 * dt, 5 * dt); p.vel.set(Math.sin(na) * sp, 0, Math.cos(na) * sp); }
      if (p.type === 'toss') { p.vy -= G * dt; p.y += p.vy * dt; }
      p.pos.addScaledVector(p.vel, dt); p.idx = nearest(p.idx, p.pos); const { f, lat } = frameInfo(p.pos, p.idx);
      if (p.type === 'toss') { if (p.y <= f.p.y) { if (f.water && Math.abs(lat) > W + .8) p.life = 0; else { p.type = 'trap'; p.y = f.p.y; p.life = 9999; SND.splat(); } } }
      else { p.y = f.p.y; if (f.water && Math.abs(lat) > W + .8) { p.life = 0; splash(p.pos); }
        const lim = ctx.edge - 1; if (Math.abs(lat) > lim && !f.water) { const n = f.s.clone().multiplyScalar(Math.sign(lat)), vn = p.vel.dot(n); if (vn > 0) p.vel.addScaledVector(n, -2 * vn); p.pos.addScaledVector(n, lim - Math.abs(lat)); if (p.type === 'nadel') p.life = 0; } }
      p.mesh.position.set(p.pos.x, p.y, p.pos.z); p.mesh.rotation.y = Math.atan2(p.vel.x, p.vel.z) + (p.type === 'klecks' ? p.age * 8 : 0);
    }
    // Treffer
    for (const k of karts) { if (p.life <= 0) break; if (k === p.owner && p.age < .5) continue; if (k.fall > 0) continue;
      const dx = k.pos.x - p.pos.x, dz = k.pos.z - p.pos.z; if (dx * dx + dz * dz > 10 || Math.abs(k.y - p.y) > 3.5) continue;
      p.life = 0; if (k.star > 0 || k.inv > 0) { burst(p.pos, 0x222222); continue; }
      if (k.trail && k.item && k.item !== 'stern') { k.n--; k.trail = false; if (k.n <= 0) k.item = null; burst(p.pos, 0x222222); if (k.isP) SND.bump(); continue; }
      if (k.items3.length) { dropOrbit(k); k.n--; if (k.n <= 0) k.item = null; burst(p.pos, 0x222222); continue; }
      hitKart(k, p.owner); }
    // Geschosse gegeneinander
    if (p.life > 0) for (const q of projs) { if (q === p || q.life <= 0) continue; if (p.pos.distanceToSquared(q.pos) < 6 && Math.abs(p.y - q.y) < 3) { p.life = q.life = 0; burst(p.pos, 0x222222); } }
  }
  projs = projs.filter(p => { if (p.life > 0) return true; scene.remove(p.mesh); return false; });
}
function hitKart(k, by) {
  k.spin = 1.15; k.v *= .25; k.drift = 0; k.charge = 0; k.boost = 0; k.trail = false; burst(k.pos, 0x111111); splat(k.pos);
  const lose = Math.min(3, k.coins); k.coins -= lose;
  if (k.isP) { SND.hit(); shake = .6; sayG('hurt', true); if (by && !by.isP && rnd() < .7) setTimeout(() => say(pick(RIVAL_LINES[by.id]), by.id, true), 900); }
  else if (by && by.isP) { SND.splat(); sayG('hit'); }
}
// Partikel (Tinte, Funken, Wasser)
const parts = []; const pGeo = new THREE.SphereGeometry(.35, 6, 4);
function burst(pos, col, n = 10) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: col })); m.position.copy(pos); m.position.y += 1.5; scene.add(m); parts.push({ m, v: new THREE.Vector3((rnd() - .5) * 14, 6 + rnd() * 8, (rnd() - .5) * 14), t: .8 }); } }
function splat(pos) { burst(pos, 0x0a0a14, 14); }
function splash(pos) { burst(pos, 0xbfe0ff, 16); }
function stepParts(dt) { for (const p of parts) { p.t -= dt; p.v.y -= 30 * dt; p.m.position.addScaledVector(p.v, dt); p.m.scale.setScalar(Math.max(.01, p.t)); } for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t <= 0) { scene.remove(parts[i].m); parts[i].m.material.dispose(); parts.splice(i, 1); } }

// ---------------- Gegner-Steuerung
function aiThink(k, dt) {
  const inp = k.inp, a = k.ai, W = trk.W;
  a.lt -= dt; if (a.lt <= 0) { a.lt = 2 + rnd() * 3; a.lane = clamp(a.lane + (rnd() - .5) * .6, -.6, .6); }
  let laneLat = a.lane * W;
  const look = Math.round((14 + k.v * .5) / trk.L * N), fa = trk.frames[(k.idx + look) % N];
  // Kisten ansteuern, wenn nichts in der Hand
  if (!k.item && k.roll <= 0) for (const b of ctx.boxes) { if (b.t > 0) continue; const di = Math.hypot(b.pos.x - k.pos.x, b.pos.z - k.pos.z); if (di < 70 && di > 6) { const fi = frameInfo(b.pos, nearest(k.idx, b.pos)); if (((nearest(k.idx, b.pos) - k.idx + N) % N) < N / 4) { laneLat = fi.lat; break; } } }
  // Pfützen ausweichen
  for (const p of projs) if (p.type === 'trap') { const di = ((p.idx - k.idx + N) % N); if (di > 0 && di < 60 / trk.L * N) { const pl = frameInfo(p.pos, p.idx).lat; if (Math.abs(pl - laneLat) < 4) laneLat = pl + (pl > 0 ? -6 : 6); } }
  // Turbo-Felder mitnehmen
  for (const p of ctx.pads) { const di = (p.i - k.idx + N) % N; if (di > 0 && di < 50 / trk.L * N) laneLat = p.lat; }
  const lw = fa.water || trk.frames[k.idx].water ? W - 5 : W - 2; const tp = fa.p.clone().addScaledVector(fa.s, clamp(laneLat, -lw, lw));
  const want = Math.atan2(tp.x - k.pos.x, tp.z - k.pos.z), da = wrapA(want - k.h);
  inp.steer = clamp(-da * 2.6, -1, 1);
  // Driften in Kurven: Richtungsänderung der Strecke voraus messen
  const ta = trk.frames[k.idx].t, l1 = Math.round(60 / trk.L * N), tb = trk.frames[(k.idx + l1) % N].t, tc = trk.frames[(k.idx + (l1 >> 1)) % N].t;
  const dA = Math.atan2(ta.x * tb.z - ta.z * tb.x, ta.x * tb.x + ta.z * tb.z), dN = Math.atan2(ta.x * tc.z - ta.z * tc.x, ta.x * tc.x + ta.z * tc.z);
  let wet = false; for (let j = 0; j < l1; j += 5) if (trk.frames[(k.idx + j) % N].water) wet = true;
  const want_lvl = [1, 2, 2][diff] + (rnd() < .15 ? 1 : 0);
  if (!k.drift && !inp.d && !wet && Math.abs(dA) > .75 && k.v > 28 && !k.air && k.spin <= 0 && Math.sign(dA) * inp.steer > -.3) { inp.d = true; a.dHold = 0; k.pend = Math.sign(dA); a.dDir = Math.sign(dA); }
  if (k.air && inp.d && a.dDir) k.pend = a.dDir;
  if (inp.d) { a.dHold += dt; const lvl = lvlOf(k.charge);
    if ((k.drift && (lvl >= want_lvl && Math.abs(dN) < .35 || Math.abs(dN) < .12 || inp.steer * k.drift < -.8 || wet)) || (!k.drift && !k.air && a.dHold > .4)) { inp.d = false; a.dDir = 0; } }
  if (wet) inp.steer = clamp(inp.steer * 1.2, -1, 1);
  // Gegenstände
  if (k.item && k.roll <= 0) { a.itemT -= dt; const it = k.item;
    if (it === 'stern') useItem(k, 1);
    else if (it === 'kaffee' || it === 'kaffee3') { if (a.itemT <= 0 && Math.abs(dA) < .3) { useItem(k, 1); a.itemT = .8; } }
    else { if (k.place <= 2 && it !== 'nadel') k.trail = true;
      const behind = karts.find(o => o !== k && o.place === k.place + 1), ahead = karts.find(o => o !== k && o.place === k.place - 1);
      const gapB = behind ? k.prog - behind.prog : 1e9, gapA = ahead ? ahead.prog - k.prog : 1e9;
      if (it === 'pfuetze' && (a.itemT <= 0 || gapB < 25)) { useItem(k, -1); a.itemT = 3 + rnd() * 4; }
      else if ((it === 'klecks' || it === 'klecks3') && (gapA < 40 || (gapB < 20 && rnd() < .02) || a.itemT < -6)) { useItem(k, gapA < 40 ? 1 : -1); a.itemT = 1.5; }
      else if (it === 'nadel' && (k.place > 1 && (gapA < 120 || a.itemT <= 0))) { useItem(k, 1); a.itemT = 3; } }
  }
  if (mode === 'count') { inp.d = false; }
}
// Gummiband: Gegner bleiben in der Nähe
function rubber() { const pp = player.prog; for (const k of karts) { if (k.isP) continue; const d = k.prog - pp; k.rubber = d > 0 ? 1 - Math.min(.1, d / 2500) : 1 + Math.min(.12, -d / 2000); } }

// ---------------- Eingabe
const keys = {}; addEventListener('keydown', e => { keys[e.key] = 1; if (e.key === ' ' && mode === 'race') itemDown(); }); addEventListener('keyup', e => { keys[e.key] = 0; if (e.key === ' ' && mode !== 'title') itemUp(0); });
const ptr = new Map(); let uiBtns = [], itemPtr = null;
function btnGeo() { const s = Math.min(1, SH / 400); return { L: { x: 78 * s + 10, y: SH - 82 * s, r: 58 * s }, Rr: { x: 210 * s + 10, y: SH - 82 * s, r: 58 * s }, D: { x: SW - 92 * s, y: SH - 92 * s, r: 66 * s }, I: { x: SW - 232 * s, y: SH - 150 * s, r: 48 * s }, P: { x: SW / 2, y: 26, r: 20 } }; }
function roleAt(x, y) { const b = btnGeo(); if (Math.hypot(x - b.I.x, y - b.I.y) < b.I.r * 1.25) return 'I'; if (x > SW * .55 && y > SH * .4) return 'D'; if (x < SW * .45 && y > SH * .35) return x < (b.L.x + b.Rr.x) / 2 ? 'L' : 'R'; if (Math.hypot(x - b.P.x, y - b.P.y) < 34) return 'P'; return null; }
cv.parentElement.addEventListener('pointerdown', e => { ac(); const x = e.clientX, y = e.clientY;
  if (mode === 'race' || mode === 'count' || mode === 'intro') { if (paused) { uiTap(x, y); return; } const r = roleAt(x, y); ptr.set(e.pointerId, { r, x, y, y0: y, t: clock }); if (r === 'I') itemDown(); if (r === 'P') { paused = true; SND.click(); } }
  else uiTap(x, y); });
addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY; if (p.r === 'L' || p.r === 'R') { const nr = roleAt(p.x, p.y); if (nr === 'L' || nr === 'R') p.r = nr; } });
const up = e => { const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(e.pointerId); if (p.r === 'I') itemUp(p.y - p.y0); };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
function itemDown() { if (!player.item || player.roll > 0) return; itemPtr = { t: clock }; }
function itemUp(dy) { if (!itemPtr) return; itemPtr = null; const it = player.item; if (!it) return; const dir = it === 'pfuetze' ? (dy < -30 ? 1 : -1) : (dy > 30 ? -1 : 1); useItem(player, dir); }
function playerInput(dt) {
  const inp = player.inp; let s = 0, d = false; for (const p of ptr.values()) { if (p.r === 'L') s -= 1; if (p.r === 'R') s += 1; if (p.r === 'D') d = true; }
  if (keys.ArrowLeft) s -= 1; if (keys.ArrowRight) s += 1; if (keys.ArrowUp || keys.Shift || keys.x) d = true;
  s = clamp(s, -1, 1); inp.steer += clamp(s - inp.steer, -dt * 7, dt * 7); inp.d = d;
  if (itemPtr && clock - itemPtr.t > .2 && ['klecks', 'nadel', 'pfuetze'].includes(player.item)) player.trail = true;
  // Raketenstart
  if (mode === 'count' && d && !rocket) rocket = { at: cd };
}

// ---------------- Kamera
let camSnap = true, shake = 0, camH = 0; const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
let camFreeze = false;
function updateCam(dt) {
  if (camFreeze) return;
  if (mode === 'title' || mode === 'select') { const t = clock * .15, k = player || karts[0]; if (!k) return; cam.position.set(k.pos.x + Math.sin(t) * 16, k.y + 6, k.pos.z + Math.cos(t) * 16); cam.lookAt(k.pos.x, k.y + 2.5, k.pos.z); cam.fov = 50; cam.updateProjectionMatrix(); return; }
  const k = player; let h = k.h + (k.drift ? k.drift * -.25 : 0); if (camSnap) camH = h; camH += wrapA(h - camH) * (1 - Math.exp(-dt * 6));
  const fw = fwdOf(camH); const want = new THREE.Vector3(k.pos.x, k.y, k.pos.z).addScaledVector(fw, -10.5).add(new THREE.Vector3(0, 5.6, 0));
  const look = new THREE.Vector3(k.pos.x, k.y + 1.6, k.pos.z).addScaledVector(fw, 10);
  if (mode === 'intro') { const t = clamp(introT / 2.6, 0, 1), e = t * t; want.add(new THREE.Vector3(0, 40 * e, 0)).addScaledVector(fw, 60 * e).add(new THREE.Vector3(fw.z, 0, -fw.x).multiplyScalar(40 * e)); }
  if (mode === 'finish') { const a = finishT * .5; want.set(k.pos.x + Math.sin(k.h + Math.PI * .8 + a) * 14, k.y + 5, k.pos.z + Math.cos(k.h + Math.PI * .8 + a) * 14); look.set(k.pos.x, k.y + 2.5, k.pos.z); }
  if (k.fall > 0) want.copy(camPos);
  if (camSnap) { camPos.copy(want); camLook.copy(look); camSnap = false; } else { camPos.lerp(want, 1 - Math.exp(-dt * (mode === 'intro' ? 4 : 9))); camLook.lerp(look, 1 - Math.exp(-dt * 12)); }
  cam.position.copy(camPos); if (shake > 0) { cam.position.x += (rnd() - .5) * shake; cam.position.y += (rnd() - .5) * shake; shake = Math.max(0, shake - dt * 1.5); }
  cam.lookAt(camLook); const fov = 68 + (k.boost > 0 ? 9 : 0) + (k.star > 0 ? 4 : 0); cam.fov += (fov - cam.fov) * .1; cam.updateProjectionMatrix();
}

// ---------------- Ablauf
function update(dt) {
  clock += dt; if (bubble) { bubble.t -= dt; if (bubble.t <= 0) bubble = null; } if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
  if (!trk) return;
  for (const b of ctx.boxes) { if (b.t > 0) { b.t -= dt; if (b.t <= 0) b.mesh.visible = true; } b.mesh.userData.cube.rotation.set(clock * .7, clock * 1.1, 0); b.mesh.userData.cube.position.y = 1.9 + Math.sin(clock * 2 + b.pos.x) * .3; }
  for (const c of ctx.coins) { if (c.t > 0) { c.t -= dt; if (c.t <= 0) c.mesh.visible = true; } c.mesh.rotation.y = clock * 3; }
  if (ctx.waterTex) { ctx.waterTex.offset.x = clock * .01; ctx.waterTex.offset.y = clock * .006; }
  if (ctx.gulls) ctx.gulls.forEach(gl => { const a = clock * .2 + gl.a; gl.m.position.set(Math.cos(a) * gl.r, 50 + Math.sin(a * 3) * 5, Math.sin(a) * gl.r + 100); gl.m.rotation.y = -a; });
  if (mode === 'title' || mode === 'select' || mode === 'results' || mode === 'cup' || mode === 'podium') { karts.forEach(k => place(k)); return; }
  if (paused) return;
  if (mode === 'intro') { introT -= dt; if (introT <= 0) { mode = 'count'; cd = 3.0; } }
  else if (mode === 'count') { const c0 = Math.ceil(cd); cd -= dt; const c1 = Math.ceil(cd); if (c1 !== c0 && c1 > 0) SND.beep(false);
    if (cd <= 0) { mode = 'race'; SND.beep(true); engineOn(); sayG('start', true);
      for (const k of karts) { if (!k.isP && rnd() < [.3, .5, .75][diff]) { k.boost = 1; k.v = VMAX[diff]; } }
      if (rocket) { if (rocket.at > 2.3) { player.spin = .9; msg = { t: 1.2, txt: 'ZU FRÜH!', small: 1 }; } else if (rocket.at > 1.45) { player.boost = 1.3; player.v = VMAX[diff] * 1.1; SND.boost(); msg = { t: 1.2, txt: 'RAKETENSTART!', small: 1 }; } else if (rocket.at > .9) { player.boost = .5; player.v = VMAX[diff] * .7; } } } }
  if (mode === 'race' || mode === 'finish') raceT += dt;
  if (mode === 'finish') { finishT += dt; if (finishT > 4.5) endRace(); }
  if (!player.done && !autoPlayer) playerInput(dt); else aiThink(player, dt);
  for (const k of karts) if (!k.isP) aiThink(k, dt);
  if (mode === 'race' || mode === 'finish') rubber();
  for (const k of karts) stepKart(k, dt);
  // Karts rempeln sich
  for (let i = 0; i < karts.length; i++) for (let j = i + 1; j < karts.length; j++) { const a = karts[i], b = karts[j]; if (a.fall > 0 || b.fall > 0) continue; const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d2 = dx * dx + dz * dz;
    if (d2 < 8.4 && Math.abs(a.y - b.y) < 3) { const d = Math.sqrt(d2) || .1, o = (2.9 - d) / 2, nx = dx / d, nz = dz / d, wa = b.ch.wt / (a.ch.wt + b.ch.wt), wb = 1 - wa;
      a.pos.x -= nx * o * wa * 2; a.pos.z -= nz * o * wa * 2; b.pos.x += nx * o * wb * 2; b.pos.z += nz * o * wb * 2;
      if (a.star > 0 && b.star <= 0 && b.spin <= 0) hitKart(b, a); else if (b.star > 0 && a.star <= 0 && a.spin <= 0) hitKart(a, b);
      else if ((a.isP || b.isP) && player.bumpT < 0) { SND.bump(); player.bumpT = .5; } } }
  stepProjs(dt); stepParts(dt);
  // Plätze
  const ord = [...finishOrder, ...karts.filter(k => !k.done).sort((a, b) => b.prog - a.prog)]; const oldP = player.place; ord.forEach((k, i) => k.place = i + 1);
  if (mode === 'race' && player.place < oldP && player.place === 1 && raceT > 5) sayG('pass');
  if (eng) engineSet(player.v, player.boost > 0, mode === 'race' || mode === 'finish');
}
function endRace() {
  mode = 'results'; engineOff(); autoPlayer = false;
  const avg = VMAX[diff] * .92; const rest = karts.filter(k => !k.done).map(k => ({ k, t: raceT + (LAPS * trk.L - k.prog) / avg })).sort((a, b) => a.t - b.t);
  rest.forEach(r => { r.k.done = true; r.k.ftime = r.t; finishOrder.push(r.k); });
  const PTS = [15, 12, 10, 8, 7, 6]; results = finishOrder.map((k, i) => ({ id: k.id, t: k.ftime, pts: PTS[i] }));
  if (cupMode) results.forEach(r => cupPts[r.id] = (cupPts[r.id] || 0) + r.pts);
  musicStart(4);
}
const fmtT = t => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); };
function toTitle() { mode = 'title'; paused = false; engineOff(); cupMode = false; setupMenuScene(); musicStart(4); }
function setupMenuScene() { trackI = 0; karts.forEach(k => scene.remove(k.mesh)); projs.forEach(p => scene.remove(p.mesh)); projs = []; loadTrack(0); karts = ROSTER.map((id, i) => newKart(id, id === 'c')); player = karts[0];
  karts.forEach((k, i) => { const f = trk.frames[(N - 20 - (i >> 1) * 12) % N]; k.idx = (N - 20 - (i >> 1) * 12) % N; k.pos.copy(f.p).addScaledVector(f.s, i % 2 ? -5 : 5); k.h = Math.atan2(f.t.x, f.t.z); k.y = f.p.y; place(k); });
  karts.unshift(...karts.splice(0, 0)); }
function startCup() { cupMode = true; cupRace = 0; cupPts = {}; trackI = 0; setupRace(); }
function startSingle(i) { cupMode = false; trackI = i; setupRace(); }
function afterResults() { if (!cupMode) { toTitle(); return; } mode = 'cup'; }
function afterCup() { cupRace++; if (cupRace >= 4) { mode = 'podium'; const ord = Object.entries(cupPts).sort((a, b) => b[1] - a[1]); const pl = ord.findIndex(o => o[0] === 'c') + 1; if (pl <= 3 && (!save.cups[diff] || pl < save.cups[diff])) { save.cups[diff] = pl; store(); } if (pl === 1) { SND.win(); sayG('win', true); } else sayG(pl <= 3 ? 'win' : 'lose', true); return; } trackI = cupRace; setupRace(); }
window.pjBack = () => { if ((mode === 'race' || mode === 'count' || mode === 'intro') && !paused) { paused = true; return true; } if (paused || mode === 'finish' || mode === 'results' || mode === 'cup' || mode === 'podium') { toTitle(); return true; } if (mode === 'select') { mode = 'title'; return true; } location.href = 'index.html'; return true; };

// ---------------- Oberfläche (2D)
const FONT = (s, w = 900) => `${w} ${s}px "Arial Black", Arial, sans-serif`;
function txt(t, x, y, s, col, al = 'center', ow = .2) { g.font = FONT(s); g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = s * ow; g.strokeStyle = '#14101e'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
function rrect(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function button(x, y, w, h, label, go, col = '#c81e2c', sz) { rrect(x, y + 4, w, h, 14); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill(); rrect(x, y, w, h, 14); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, col); gr.addColorStop(1, shade(col)); g.fillStyle = gr; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); txt(label, x + w / 2, y + h / 2 + 1, sz || Math.min(h * .42, 26), '#fff', 'center', .14); uiBtns.push({ x, y, w, h, go }); }
function shade(c) { const n = parseInt(c.slice(1), 16), r = (n >> 16) * .6, gg = ((n >> 8) & 255) * .6, b = (n & 255) * .6; return `rgb(${r | 0},${gg | 0},${b | 0})`; }
function uiTap(x, y) { for (const b of uiBtns) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { SND.click(); b.go(); return; } }
function icon(kind, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s / 40, s / 40); g.lineJoin = 'round';
  const blob = (bx, by, r) => { g.beginPath(); g.ellipse(bx, by, r, r * .85, 0, 0, 7); g.fillStyle = '#0c0c14'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.ellipse(bx - r * .35, by - r * .35, r * .25, r * .16, -.6, 0, 7); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(); };
  if (kind === 'klecks') { blob(0, 2, 14); for (const [a, b, r] of [[-15, -8, 4], [14, 10, 4], [10, -14, 3]]) blob(a, b, r); }
  else if (kind === 'klecks3') { blob(-10, 8, 9); blob(10, 8, 9); blob(0, -9, 9); }
  else if (kind === 'nadel') { g.rotate(-.7); g.fillStyle = '#e0202e'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; rrect(-6, -14, 12, 22, 4); g.fill(); g.stroke(); g.fillStyle = '#ddd'; g.beginPath(); g.moveTo(-3, 8); g.lineTo(3, 8); g.lineTo(0, 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#222'; g.fillRect(-7, -4, 14, 4); }
  else if (kind === 'pfuetze') { g.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * 6.283, r = 16 + Math.sin(a * 5) * 3; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * .55 + 6); } g.fillStyle = '#0c0c14'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); blob(0, -12, 5); }
  else if (kind === 'kaffee' || kind === 'kaffee3') { const cup = (cx, cy, sc) => { g.save(); g.translate(cx, cy); g.scale(sc, sc); g.beginPath(); g.moveTo(-10, -10); g.lineTo(10, -10); g.lineTo(8, 14); g.lineTo(-8, 14); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#14101e'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = '#e0202e'; rrect(-12, -16, 24, 7, 3); g.fill(); g.stroke(); g.fillStyle = '#8a5a2a'; g.fillRect(-9, -2, 18, 5); g.restore(); };
    if (kind === 'kaffee3') { cup(-11, 6, .65); cup(11, 6, .65); cup(0, -8, .65); } else cup(0, 0, 1); }
  else if (kind === 'stern') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .628 - 1.571, r = i % 2 ? 8 : 19; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); const gr = g.createLinearGradient(0, -19, 0, 19); gr.addColorStop(0, '#fff6a0'); gr.addColorStop(1, '#ffb000'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#14101e'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#14101e'; g.fillRect(-5, -3, 3, 5); g.fillRect(2, -3, 3, 5); }
  g.restore();
}
const ITEMS = ['klecks', 'nadel', 'pfuetze', 'kaffee', 'stern', 'klecks3', 'kaffee3'];
function coinIcon(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); const gr = g.createLinearGradient(0, y - r, 0, y + r); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(1, '#c88a10'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#14101e'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#7a4a00'; g.font = FONT(r * 1.2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('€', x, y + 1); }
function ord(n) { return n + '.'; }
function drawHUD() {
  const k = player, b = btnGeo();
  // Gegenstandsfenster
  rrect(14, 12, 84, 84, 16); g.fillStyle = 'rgba(20,10,40,.55)'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
  if (k.roll > 0) icon(ITEMS[(clock * 14 | 0) % ITEMS.length], 56, 54, 50); else if (k.item) { icon(k.item.endsWith('3') ? k.item.replace('3', '') : k.item, 56, 54, 54); if (k.n > 1) txt('x' + k.n, 88, 88, 20, '#ffd23a'); }
  // Runde, Münzen, Zeit
  txt('RUNDE ' + clamp(k.lap + 1, 1, LAPS) + '/' + LAPS, 112, 32, 22, '#fff', 'left'); coinIcon(124, 68, 12); txt('x ' + k.coins, 142, 69, 20, k.coins >= 10 ? '#ffd23a' : '#fff', 'left'); txt(fmtT(raceT), 112, 98, 15, '#dde', 'left');
  // Platz
  const pc = ['#ffd23a', '#d8e0ea', '#e8a060', '#fff', '#fff', '#fff'][k.place - 1]; txt(ord(k.place), SW - 70, 62, 70, pc, 'center', .14);
  // Minikarte
  const mm = trk.mm, sz = Math.min(120, SH * .28), ox = SW - 26 - sz, oy = 108, sc = sz * mm.sc;
  g.save(); g.translate(ox + (sz - mm.w * sc) / 2, oy + (sz - mm.h * sc) / 2); g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineJoin = 'round'; g.beginPath(); trk.frames.forEach((f, i) => { if (i % 6) return; const X = (f.p.x - mm.x0) * sc, Y = (f.p.z - mm.z0) * sc; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.stroke(); g.lineWidth = 3.5; g.strokeStyle = '#fff'; g.stroke();
  for (const o of [...karts].reverse()) { const X = (o.pos.x - mm.x0) * sc, Y = (o.pos.z - mm.z0) * sc; g.beginPath(); g.arc(X, Y, o.isP ? 6 : 4.5, 0, 7); g.fillStyle = o.ch.kart[1]; g.fill(); g.strokeStyle = o.isP ? '#fff' : '#14101e'; g.lineWidth = 2; g.stroke(); }
  g.restore();
  // Tempo-Linien
  if (k.boost > 0 || k.slip > .4) { g.save(); g.globalAlpha = k.boost > 0 ? .5 : .25; g.strokeStyle = '#fff'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const a = rnd() * 6.283, r0 = SH * (.45 + rnd() * .2), r1 = r0 + 40 + rnd() * 80; g.beginPath(); g.moveTo(SW / 2 + Math.cos(a) * r0 * 1.6, SH / 2 + Math.sin(a) * r0); g.lineTo(SW / 2 + Math.cos(a) * r1 * 1.6, SH / 2 + Math.sin(a) * r1); g.stroke(); } g.restore(); }
  // Knöpfe
  const pr = r => [...ptr.values()].some(p => p.r === r);
  const circ = (c, lab, on, col = 'rgba(255,255,255,.16)') => { g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fillStyle = on ? 'rgba(255,255,255,.4)' : col; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); if (lab) txt(lab, c.x, c.y + 1, c.r * .62, '#fff', 'center', .12); };
  circ(b.L, '◀', pr('L')); circ(b.Rr, '▶', pr('R')); circ(b.D, 'DRIFT', pr('D'), 'rgba(255,120,40,.25)'); txt('', b.D.x, b.D.y, 10, '#fff');
  circ(b.I, '', !!itemPtr, 'rgba(255,210,58,.22)'); if (k.item && k.roll <= 0) icon(k.item.replace('3', ''), b.I.x, b.I.y, b.I.r * 1.05); else txt('?', b.I.x, b.I.y, b.I.r * .8, 'rgba(255,255,255,.6)');
  if (k.item && ['klecks', 'nadel', 'klecks3'].includes(k.item)) txt('↓ hinten', b.I.x, b.I.y + b.I.r + 12, 12, '#fff', 'center', .15); if (k.item === 'pfuetze') txt('↑ vorne', b.I.x, b.I.y - b.I.r - 12, 12, '#fff', 'center', .15);
  // Pause
  g.beginPath(); g.arc(b.P.x, b.P.y, 18, 0, 7); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); g.fillStyle = '#fff'; g.fillRect(b.P.x - 6, b.P.y - 8, 4, 16); g.fillRect(b.P.x + 2, b.P.y - 8, 4, 16);
  // Drift-Hinweis im ersten Rennen
  if (mode === 'race' && raceT < 7 && (!cupMode || cupRace === 0)) txt('DRIFT halten + lenken = Turbo-Funken!', SW / 2, SH * .3, 18, '#fff', 'center', .2);
  // Ampel / Countdown
  if (mode === 'count' || (mode === 'race' && raceT < 1)) { const n = mode === 'race' ? 0 : Math.ceil(cd); const x = SW / 2 - 70, y = 54; rrect(x, y, 140, 50, 14); g.fillStyle = '#14101e'; g.fill();
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 28 + i * 42, y + 25, 15, 0, 7); g.fillStyle = n === 0 ? '#3ae05a' : (3 - i) >= n ? '#ff3a3a' : '#3a2a3a'; g.fill(); }
    txt(n ? String(n) : 'LOS!', SW / 2, SH * .42, n ? 90 : 80, n ? '#fff' : '#3ae05a', 'center', .12);
    if (n) txt('Tipp: Drück DRIFT, wenn die 2 kommt!', SW / 2, SH * .58, 16, '#ffd23a'); }
}
function drawMsg() { if (!msg) return; const a = Math.min(1, msg.t * 3), s = (msg.small ? 34 : 60) * (1 + Math.max(0, msg.t - (msg.small ? .8 : 2)) * .5); g.globalAlpha = a; txt(msg.txt, SW / 2, SH * (msg.small ? .3 : .36), s, msg.small ? '#ffd23a' : '#fff', 'center', .14); if (msg.sub) txt(msg.sub, SW / 2, SH * .36 + 52, 30, '#ffd23a'); g.globalAlpha = 1; }
function drawBubble() { if (!bubble) return; const who = bubble.who, col = who === 'c' ? '#c81e2c' : CH[who].kart[1]; g.font = FONT(17, 800); const w = Math.min(SW * .6, g.measureText(bubble.txt).width + 90), x = SW / 2 - w / 2, y = SH - 64;
  rrect(x, y, w, 40, 20); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill(); g.lineWidth = 3; g.strokeStyle = col; g.stroke(); g.fillStyle = col; g.font = FONT(13); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(CH[who].name + ':', x + 14, y + 20); g.fillStyle = '#14101e'; g.font = FONT(16, 800); g.fillText(bubble.txt, x + 14 + g.measureText(CH[who].name + ':  ').width * 1.05, y + 21); }
function panel(x, y, w, h) { rrect(x, y, w, h, 20); g.fillStyle = 'rgba(16,10,30,.82)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.5)'; g.stroke(); }
function logo(y, s) { g.save(); g.translate(SW / 2, y); g.rotate(-.04); txt('KIEZ-KART', 0, 0, s, '#ffd23a', 'center', .16); g.restore(); txt('CONRAD INK GRAND PRIX', SW / 2, y + s * .62, s * .24, '#fff', 'center', .2); }
function drawUI() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, SW, SH); uiBtns = [];
  if (mode === 'title') { const gr = g.createLinearGradient(0, 0, SW, 0); gr.addColorStop(0, 'rgba(10,6,24,.75)'); gr.addColorStop(.55, 'rgba(10,6,24,.15)'); gr.addColorStop(1, 'rgba(10,6,24,0)'); g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
    g.save(); g.translate(-SW * .22, 0); logo(SH * .2, Math.min(78, SW * .085)); g.restore();
    const bw = Math.min(300, SW * .36), bx = SW * .28 - bw / 2, bh = Math.min(50, SH * .12), y0 = SH * .38;
    button(bx, y0, bw, bh, '🏆 TINTEN-CUP', startCup, '#c81e2c'); button(bx, y0 + bh + 12, bw, bh, 'EINZELRENNEN', () => { mode = 'select'; }, '#3a6ac8');
    button(bx, y0 + 2 * (bh + 12), bw * .58, bh * .85, DIFF_NAMES[diff], () => { diff = (diff + 1) % 3; store(); }, '#5a3a8a', 18); button(bx + bw * .62, y0 + 2 * (bh + 12), bw * .38, bh * .85, musicOn ? '♪ an' : '♪ aus', () => { musicOn = !musicOn; store(); if (musicOn) musicStart(4); else musicStop(); }, '#5a3a8a', 18);
    button(14, 12, 104, 38, '← Menü', () => location.href = 'index.html', '#3a2a5a', 16);
    const cups = save.cups; for (let i = 0; i < 3; i++) { const p = cups[i]; txt(DIFF_NAMES[i] + ': ' + (p ? ['🥇', '🥈', '🥉'][p - 1] : '–'), bx + 10 + i * bw / 3, y0 + 3 * (bh + 12) + 6, 13, '#fff', 'left', .2); }
    return; }
  if (mode === 'select') { g.fillStyle = 'rgba(10,6,24,.6)'; g.fillRect(0, 0, SW, SH); txt('STRECKE WÄHLEN', SW / 2, SH * .12, 34, '#ffd23a');
    const cw = Math.min(200, (SW - 80) / 4), ch = Math.min(170, SH * .5), x0 = SW / 2 - (cw * 4 + 36) / 2;
    const cols = ['#3aa04a', '#8a3ab0', '#e87a3a', '#3a8ac8'];
    TRACKS.forEach((t, i) => { const x = x0 + i * (cw + 12), y = SH * .26; rrect(x, y + 4, cw, ch, 18); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill(); rrect(x, y, cw, ch, 18); g.fillStyle = cols[i]; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke();
      g.save(); g.beginPath(); g.roundRect(x + 10, y + 10, cw - 20, ch * .5, 10); g.clip(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y, cw, ch); const tr = computeTrackCache(i), sc = (cw - 40) / Math.max(tr.w, tr.h); g.translate(x + cw / 2 - tr.w * sc / 2, y + 10 + ch * .25 - tr.h * sc / 2); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); tr.pts.forEach((p, j) => { const X = (p[0]) * sc, Y = p[1] * sc; j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.stroke(); g.restore();
      txt(t.name.toUpperCase(), x + cw / 2, y + ch * .7, Math.min(20, cw * .11), '#fff', 'center', .16); txt(t.sub, x + cw / 2, y + ch * .86, 12, '#fff', 'center', .2); uiBtns.push({ x, y, w: cw, h: ch, go: () => startSingle(i) }); });
    button(14, 12, 104, 38, '← Zurück', () => { mode = 'title'; }, '#3a2a5a', 16); return; }
  if (mode === 'results') { panel(SW / 2 - 230, SH * .08, 460, SH * .84); txt(cupMode ? 'RENNEN ' + (cupRace + 1) + ' VON 4' : 'ERGEBNIS', SW / 2, SH * .08 + 30, 24, '#ffd23a');
    const rh = Math.min(38, SH * .09); results.forEach((r, i) => { const y = SH * .08 + 62 + i * rh, me = r.id === 'c'; if (me) { rrect(SW / 2 - 215, y - rh / 2 + 2, 430, rh - 4, 10); g.fillStyle = 'rgba(200,30,44,.6)'; g.fill(); }
      txt(ord(i + 1), SW / 2 - 185, y, 22, ['#ffd23a', '#d8e0ea', '#e8a060'][i] || '#fff'); g.beginPath(); g.arc(SW / 2 - 140, y, 10, 0, 7); g.fillStyle = CH[r.id].kart[1]; g.fill(); txt(CH[r.id].name, SW / 2 - 120, y, 19, '#fff', 'left', .15); txt(fmtT(r.t), SW / 2 + 110, y, 16, '#dde', 'right', .15); if (cupMode) txt('+' + r.pts, SW / 2 + 190, y, 18, '#ffd23a', 'right', .15); });
    button(SW / 2 - 110, SH * .92 - 58, 220, 46, cupMode ? 'WEITER' : 'MENÜ', afterResults, '#c81e2c');
    if (!cupMode) button(SW / 2 + 120, SH * .92 - 58, 100, 46, 'NOCHMAL', () => setupRace(), '#3a6ac8', 16); return; }
  if (mode === 'cup' || mode === 'podium') { const ordr = Object.entries(cupPts).sort((a, b) => b[1] - a[1]); panel(SW / 2 - 230, SH * .08, 460, SH * .84);
    txt(mode === 'podium' ? 'TINTEN-CUP ENDSTAND' : 'CUP-WERTUNG', SW / 2, SH * .08 + 30, 24, '#ffd23a'); const rh = mode === 'podium' ? Math.min(32, SH * .072) : Math.min(38, SH * .09);
    ordr.forEach(([id, p], i) => { const y = SH * .08 + 62 + i * rh; if (id === 'c') { rrect(SW / 2 - 215, y - rh / 2 + 2, 430, rh - 4, 10); g.fillStyle = 'rgba(200,30,44,.6)'; g.fill(); } txt(ord(i + 1), SW / 2 - 185, y, 22, ['#ffd23a', '#d8e0ea', '#e8a060'][i] || '#fff'); txt((mode === 'podium' && i < 3 ? ['🥇', '🥈', '🥉'][i] + ' ' : '') + CH[id].name, SW / 2 - 140, y, 19, '#fff', 'left', .15); txt(p + ' P', SW / 2 + 190, y, 20, '#ffd23a', 'right', .15); });
    if (mode === 'podium') { const pl = ordr.findIndex(o => o[0] === 'c') + 1; txt(pl === 1 ? 'CONRAD GEWINNT DEN CUP!' : pl <= 3 ? 'Aufs Treppchen geschafft!' : 'Nächstes Mal klappt\'s!', SW / 2, SH * .92 - 84, 20, '#fff'); button(SW / 2 - 110, SH * .92 - 58, 220, 46, 'MENÜ', toTitle, '#c81e2c'); }
    else button(SW / 2 - 110, SH * .92 - 58, 220, 46, 'NÄCHSTES RENNEN', afterCup, '#c81e2c', 18); return; }
  // Rennen
  drawHUD(); drawMsg(); drawBubble();
  if (mode === 'intro' && msg) { }
  if (paused) { g.fillStyle = 'rgba(10,6,24,.7)'; g.fillRect(0, 0, SW, SH); txt('PAUSE', SW / 2, SH * .3, 56, '#fff'); button(SW / 2 - 110, SH * .45, 220, 50, 'WEITER', () => { paused = false; }, '#3a6ac8'); button(SW / 2 - 110, SH * .45 + 64, 220, 50, 'AUFGEBEN', toTitle, '#c81e2c'); }
}
const trCache = {}; function computeTrackCache(i) { if (trCache[i]) return trCache[i]; const c = computeTrack(TRACKS[i]); let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; c.frames.forEach(f => { x0 = Math.min(x0, f.p.x); z0 = Math.min(z0, f.p.z); x1 = Math.max(x1, f.p.x); z1 = Math.max(z1, f.p.z); }); return trCache[i] = { w: x1 - x0, h: z1 - z0, pts: c.frames.filter((f, j) => j % 10 === 0).map(f => [f.p.x - x0, f.p.z - z0]) }; }

// ---------------- Hauptschleife
function render() {
  if (trk) { const p = player ? player.mesh.position : new THREE.Vector3(); const d = ctx.sunDir || new THREE.Vector3(1, 2, 1).normalize(); sun.position.copy(p).addScaledVector(d, 150); sun.target.position.copy(p); if (ctx.sky) ctx.sky.position.copy(cam.position); kLight.intensity = ctx.night ? 160 : 0; kLight.position.copy(p).add(new THREE.Vector3(0, 7, 0)).addScaledVector(fwdOf(player ? player.h : 0), -5); }
  R.render(scene, cam); drawUI();
}
let last = performance.now(), acc = 0;
function frame(now) { const dt = Math.min(.1, (now - last) / 1000); last = now; acc += dt; let n = 0; while (acc >= 1 / 60 && n < 6) { update(1 / 60); acc -= 1 / 60; n++; } if (n === 6) acc = 0; updateCam(dt); render(); requestAnimationFrame(frame); }
setupMenuScene(); requestAnimationFrame(frame);
addEventListener('pointerdown', () => { if (!mus && musicOn && mode === 'title') musicStart(4); }, { once: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'race') paused = true; if (AC) AC.suspend(); } else if (AC) AC.resume(); });

// Testzugang
window.__kk = { get mode() { return mode; }, get P() { return player; }, get K() { return karts; }, get trk() { return trk; }, get projs() { return projs; }, get res() { return results; },
  start(i, d = 1) { diff = d; startSingle(i); }, cup() { startCup(); }, step(n) { for (let i = 0; i < n; i++) { update(1 / 60); } updateCam(1 / 60); }, auto(v) { autoPlayer = v; }, render() { updateCam(1 / 60); render(); },
  tp(u, lat = 0) { const i = Math.round(u * N) % N, f = trk.frames[i]; player.idx = i; player.pos.copy(f.p).addScaledVector(f.s, lat); player.h = Math.atan2(f.t.x, f.t.z); player.y = f.p.y; camSnap = true; },
  camAt(a, d, h) { camFreeze = true; const k = player; cam.position.set(k.pos.x + Math.sin(k.h + a) * d, k.y + h, k.pos.z + Math.cos(k.h + a) * d); cam.lookAt(k.pos.x, k.y + 2.6, k.pos.z); cam.fov = 55; cam.updateProjectionMatrix(); R.render(scene, cam); },
  give(it) { player.item = it; player.n = it.endsWith('3') ? 3 : 1; if (it === 'klecks3') makeOrbit(player); }, use(d) { useItem(player, d); }, afterResults, afterCup, set mode(v) { mode = v; }, camSnap() { camSnap = true; }, ui(x, y) { uiTap(x, y); } };

function makeCube() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, 2.1), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.userData.cv = c; m.userData.tex = t; m.visible = false; m.renderOrder = 2; return m;
}
function drawCube(m, kind, n) {
  const c = m.userData.cv, x = c.getContext('2d'); x.clearRect(0, 0, 128, 128);
  const gr = x.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, '#ff5ab0'); gr.addColorStop(.5, '#ffd23a'); gr.addColorStop(1, '#3ac8ff');
  x.fillStyle = gr; x.beginPath(); x.roundRect(2, 2, 124, 124, 18); x.fill(); x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.roundRect(12, 12, 104, 104, 12); x.fill();
  g = x; icon(kind.replace('3', '') + (kind.endsWith('3') ? '3' : ''), 64, 64, 84); if (n > 1) txt('x' + n, 102, 106, 26, '#ffd23a'); g = hudG;
  m.userData.tex.needsUpdate = true;
}
