// KIEZ-KRIEG – Conrads Ego-Shooter (Comic-Look, kein Blut)
import * as THREE from "three";
import { canvasTex, brickTex, asphaltTex, neonTex } from "./tex.js";
import { toon, outline, makeThug } from "./models.js";
import { drawHand } from "./hand2d.js";

const DPR = Math.min(1.5, window.devicePixelRatio || 1);
const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
R.setPixelRatio(DPR); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.6;
R.domElement.id = "gl"; document.body.prepend(R.domElement);
const hud = document.getElementById("hud"), g = hud.getContext("2d");
const cam = new THREE.PerspectiveCamera(72, 2, .05, 160); cam.rotation.order = "YXZ";
let W = 800, H = 370;
function resize() { W = innerWidth; H = innerHeight; R.setSize(W, H, false); hud.width = W * DPR; hud.height = H * DPR; cam.aspect = W / H; cam.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();

// ---------------- Sound (selbst erzeugt)
let AC = null, master = null, NB = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .8; master.connect(AC.destination); NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { } } if (AC && AC.state === "suspended") AC.resume(); return AC; }
function noise(dur, vol, freq, type = "lowpass", t0 = 0) { const a = ac(); if (!a) return; const t = a.currentTime + t0, s = a.createBufferSource(); s.buffer = NB; const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; const gn = a.createGain(); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(gn); gn.connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .02); }
function tone(f0, f1, dur, vol, type = "sine", t0 = 0) { const a = ac(); if (!a) return; const t = a.currentTime + t0, o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); const gn = a.createGain(); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(gn); gn.connect(master); o.start(t); o.stop(t + dur + .02); }
const SND = {
  p() { noise(.18, .9, 2600); tone(160, 50, .14, .7, "triangle"); },
  s() { noise(.35, 1.1, 1500); tone(110, 35, .3, .9, "triangle"); noise(.08, .3, 3000, "highpass", .32); tone(900, 700, .05, .15, "square", .38); },
  m() { noise(.1, .6, 3200); tone(140, 60, .08, .5, "triangle"); },
  enemy(d) { const v = Math.max(.08, .5 - d * .02); noise(.14, v, 1800); tone(120, 50, .1, v * .6, "triangle"); },
  hit() { tone(1400, 1800, .05, .18, "square"); }, head() { tone(1800, 2600, .08, .22, "square"); tone(2600, 3200, .06, .12, "square", .05); },
  hurt() { tone(220, 90, .2, .5, "sawtooth"); noise(.1, .3, 800); }, click() { tone(1800, 1600, .03, .2, "square"); },
  reload() { tone(700, 500, .05, .2, "square"); tone(500, 800, .06, .2, "square", .25); }, pick() { tone(660, 990, .1, .25, "triangle"); tone(990, 1320, .12, .2, "triangle", .08); },
  ko() { tone(600, 120, .35, .3, "triangle"); tone(900, 1300, .12, .15, "sine", .3); tone(1300, 1700, .12, .15, "sine", .4); },
  wave() { [523, 659, 784].forEach((f, i) => tone(f, f, .18, .2, "square", i * .12)); }, win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, f, .2, .22, "square", i * .14)); },
  over() { [392, 330, 262, 196].forEach((f, i) => tone(f, f * .97, .3, .25, "triangle", i * .22)); },
};
// ---------------- Conrads Stimme + Sprechblase
const voxBuf = {}; let curVox = null, bubble = null, lastSay = -99, deVoice = null;
try { const fv = () => { deVoice = speechSynthesis.getVoices().find(x => /^de/i.test(x.lang)) || null; }; fv(); speechSynthesis.onvoiceschanged = fv; } catch (e) { }
function say(txt, who = "c", force = false) {
  if (!force && T - lastSay < 9) return; lastSay = T; bubble = { txt, who, t: 3.2 };
  if (who !== "c") return; const a = ac(), b64 = typeof VOX !== "undefined" && VOX.d && VOX.d[txt];
  if (a && b64) { const go = buf => { try { if (curVox) curVox.stop(); } catch (e) { } const s = a.createBufferSource(); s.buffer = buf; const gn = a.createGain(); gn.gain.value = 1.6; s.connect(gn); gn.connect(master); s.start(); curVox = s; };
    if (voxBuf[txt]) go(voxBuf[txt]); else { const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); a.decodeAudioData(bin.buffer).then(b => { voxBuf[txt] = b; go(b); }).catch(() => { }); } return; }
  try { const u = new SpeechSynthesisUtterance(txt); u.lang = "de-DE"; if (deVoice) u.voice = deVoice; u.pitch = .7; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { }
}
// Sprüche nach Anlass; nie derselbe kurz hintereinander, und nicht ständig reden
const recent = []; function sayG(grp, force = false, chance = 1) { if (!force && (T - lastSay < 9 || rnd() > chance)) return; const pool = LG[grp].filter(t => !recent.includes(t)); const t = pick(pool.length ? pool : LG[grp]); recent.push(t); if (recent.length > 5) recent.shift(); say(t, "c", true); }
const pick = a => a[Math.random() * a.length | 0];

// ---------------- Texturen
const rnd = Math.random;
const crateTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#9a6a3a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? "#8a5a2e" : "#a8743e"; c.fillRect(0, i * 51, w, 49); } c.strokeStyle = "#4a2a12"; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); c.beginPath(); c.moveTo(10, 10); c.lineTo(w - 10, h - 10); c.stroke(); c.fillStyle = "#2a1a0a"; c.font = "900 34px Arial"; c.textAlign = "center"; c.fillText("FRAGILE", w / 2, 60); });
const contTex = col => canvasTex(256, 128, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = "rgba(0,0,0,.22)"; c.fillRect(x, 0, 6, h); c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(x + 8, 0, 3, h); } c.fillStyle = "rgba(255,255,255,.85)"; c.font = "900 22px Arial"; c.fillText("KIEZ-CARGO", 14, 30); c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); });
const concTex = rep => canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#6a6a70"; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},.05)`; c.fillRect(rnd() * w, rnd() * h, 3, 3); } c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 3; for (let x = 0; x <= w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); c.beginPath(); c.moveTo(0, x); c.lineTo(w, x); c.stroke(); } c.fillStyle = "#e8c020"; c.fillRect(0, 250, w, 12); }, rep);
const hallWallTex = rep => canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#4a5260"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x, 0, 4, h); c.fillStyle = "rgba(255,255,255,.08)"; c.fillRect(x + 6, 0, 3, h); } c.fillStyle = "#c8a020"; c.fillRect(0, h - 30, w, 18); c.fillStyle = "#1a1a1a"; for (let x = 0; x < w; x += 40) c.fillRect(x, h - 30, 18, 18); }, rep);
const roofTex = rep => canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#4a4448"; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const k = 60 + rnd() * 80 | 0; c.fillStyle = `rgb(${k},${k - 4},${k})`; c.fillRect(rnd() * w, rnd() * h, 2, 2); } }, rep);
const cityTex = canvasTex(1024, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a1650"); gr.addColorStop(.55, "#c8506a"); gr.addColorStop(1, "#ffb060"); c.fillStyle = gr; c.fillRect(0, 0, w, h); let x = 0; while (x < w) { const bw = 30 + rnd() * 70, bh = 60 + rnd() * 150; c.fillStyle = "#1a1030"; c.fillRect(x, h - bh, bw, bh); c.fillStyle = "#ffd070"; for (let yy = h - bh + 8; yy < h - 6; yy += 14) for (let xx = x + 5; xx < x + bw - 6; xx += 11) if (rnd() < .3) c.fillRect(xx, yy, 5, 7); x += bw + 2; } });
const starTex = canvasTex(64, 64, (c) => { c.fillStyle = "#ffe45a"; c.strokeStyle = "#111"; c.lineWidth = 4; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 12 : 28, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); });
const wordTex = {}; function comicWord(t, col = "#e0202e") { if (wordTex[t]) return wordTex[t]; return wordTex[t] = canvasTex(256, 160, (c) => { c.fillStyle = "#ffe45a"; c.beginPath(); for (let k = 0; k < 24; k++) { const r = k % 2 ? 55 : 78, a = k * Math.PI / 12; c.lineTo(128 + Math.cos(a) * r * 1.5, 80 + Math.sin(a) * r * .9); } c.fill(); c.lineWidth = 6; c.strokeStyle = "#111"; c.stroke(); c.font = "900 52px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.lineWidth = 8; c.strokeText(t, 128, 82); c.fillText(t, 128, 82); }); }
const flashTex = canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, "#fff"); gr.addColorStop(.4, "#ffc040"); gr.addColorStop(1, "rgba(255,80,0,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
const dustTex = canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, "rgba(255,240,200,.9)"); gr.addColorStop(1, "rgba(160,140,120,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });

// ---------------- Welt
let S = null, boxes = [], covers = [], spawns = [], bounds = null, fx = [], pickups = [];
function B(x0, x1, y0, y1, z0, z1, cover = false) { const b = { x0, x1, y0, y1, z0, z1 }; boxes.push(b); if (cover) covers.push(b); return b; }
function mesh(geo, mat, x, y, z, ol = 1.03) { const m = ol ? outline(new THREE.Mesh(geo, mat), ol) : new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; S.add(m); return m; }
function solid(w, h, d, mat, x, z, y = 0, cover = true, ol = 1.03) { mesh(new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z, ol); B(x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2, cover && h > .8); }
function crate(x, z, s = 1, y = 0) { solid(s, s, s, toon(0xffffff, { map: crateTex }), x, z, y); }
function barrel(x, z, col = 0xc83a2a) { mesh(new THREE.CylinderGeometry(.42, .42, 1.2, 16), toon(col), x, .6, z, 1.04); B(x - .42, x + .42, 0, 1.2, z - .42, z + .42, true); }
function neon(txt, col, x, y, z, ry) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .8), new THREE.MeshBasicMaterial({ map: neonTex(txt, col), toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; S.add(m); const l = new THREE.PointLight(new THREE.Color(col), 18, 10, 1.4); l.position.set(x + Math.sin(ry) * .8, y, z + Math.cos(ry) * .8); S.add(l); }
function walls(x0, x1, z0, z1, h, mat) { bounds = { x0, x1, z0, z1 }; const t = .8;
  for (const [w, d, x, z] of [[x1 - x0 + 2 * t, t, (x0 + x1) / 2, z0 - t / 2], [x1 - x0 + 2 * t, t, (x0 + x1) / 2, z1 + t / 2], [t, z1 - z0, x0 - t / 2, (z0 + z1) / 2], [t, z1 - z0, x1 + t / 2, (z0 + z1) / 2]]) { if (mat) mesh(new THREE.BoxGeometry(w, h, d), mat, x, h / 2, z, 0); B(x - w / 2, x + w / 2, 0, h, z - d / 2, z + d / 2); } }
function floor(w, d, mat, x, z) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); f.rotation.x = -Math.PI / 2; f.position.set(x, 0, z); f.receiveShadow = true; S.add(f); }
function shadowLight(col, int, pos, tgt, size) { const l = new THREE.DirectionalLight(col, int); l.position.set(...pos); l.target.position.set(...tgt); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = 80; l.shadow.bias = -.002; S.add(l, l.target); }

const LEVELS = [
  { name: "Kiez-Hinterhof", waves: [["thug", "thug", "thug"], ["thug", "thug", "thug", "thug"], ["thug", "thug", "amt", "thug", "amt"]], guns: ["p"],
    build() { S.background = new THREE.Color(0x120c24); S.fog = new THREE.Fog(0x1a1030, 10, 42); S.add(new THREE.HemisphereLight(0xa89aff, 0x302028, 2.2));
      floor(14, 50, new THREE.MeshStandardMaterial({ map: asphaltTex([3, 10]), roughness: .85 }), 0, -18);
      const bm = new THREE.MeshStandardMaterial({ map: brickTex([12, 2]), roughness: .9 }); walls(-6, 6, -42, 6, 9, null);
      for (const s of [-1, 1]) { mesh(new THREE.BoxGeometry(1, 9, 50), bm, s * 6.5, 4.5, -18, 0); for (let z = 3; z > -40; z -= 6) { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), new THREE.MeshBasicMaterial({ color: rnd() < .5 ? 0xffcf7a : 0x1a1428 })); win.position.set(s * 5.99, 5 + (z % 2), z); win.rotation.y = -s * Math.PI / 2; S.add(win); } }
      mesh(new THREE.BoxGeometry(14, 9, 1), new THREE.MeshStandardMaterial({ map: brickTex([3, 2]), roughness: .9 }), 0, 4.5, -42.5, 0); mesh(new THREE.BoxGeometry(14, 9, 1), new THREE.MeshStandardMaterial({ map: brickTex([3, 2]), roughness: .9 }), 0, 4.5, 6.5, 0);
      neon("CONRAD INK", "#ff3a6a", -5.9, 3.6, -10, Math.PI / 2); neon("BAR", "#3ae0ff", 5.9, 3.2, -16, -Math.PI / 2); neon("KIOSK", "#ffe45a", -5.9, 3.0, -26, Math.PI / 2); neon("TATTOO", "#7aff6a", 0, 5.5, -41.9, 0);
      const fill = new THREE.PointLight(0xffe0c0, 20, 16, 1.2); fill.position.set(0, 3.5, -4); S.add(fill); const f2 = new THREE.PointLight(0xffd0a0, 20, 16, 1.2); f2.position.set(0, 3.5, -24); S.add(f2);
      shadowLight(0xffd8a0, 1.2, [3, 14, -10], [0, 0, -18], 26);
      solid(2.2, 1.5, 1.2, toon(0x2a6a4a), -4.2, -8); crate(3.9, -5); crate(4.4, -6.1); crate(4, -5.4, .8, 1); barrel(-3.6, -15); barrel(-2.8, -15.7);
      solid(4.5, 1.3, .5, toon(0x5a5a68), 1.2, -20); crate(-3.2, -27); crate(-2.2, -27.3); solid(2.2, 1.5, 1.2, toon(0x6a2a3a), 3.5, -31); barrel(3.4, -12, 0x2a5ac8); crate(-4, -35); solid(4, 1.2, .5, toon(0x5a5a68), -.5, -37);
      spawns = [[-4, -40], [0, -40], [4, -40], [4.5, -30], [-4.5, -32], [-4.5, -22], [4.5, -24]]; return { x: 0, z: 3, yaw: 0 }; } },
  { name: "Hafen-Lagerhalle", waves: [["thug", "thug", "thug", "thug"], ["thug", "amt", "thug", "amt", "thug"], ["thug", "thug", "amt", "thug", "thug", "amt"]], guns: ["p", "s"],
    build() { S.background = new THREE.Color(0x1a2028); S.fog = new THREE.Fog(0x1a2028, 14, 50); S.add(new THREE.HemisphereLight(0xc8d8ff, 0x403830, 2.4));
      floor(32, 34, new THREE.MeshStandardMaterial({ map: concTex([4, 4]), roughness: .8 }), 0, -12); walls(-15, 15, -28, 4, 10, null);
      const wm = new THREE.MeshStandardMaterial({ map: hallWallTex([8, 1]), roughness: .8 });
      mesh(new THREE.BoxGeometry(32, 10, 1), wm, 0, 5, -28.5, 0); mesh(new THREE.BoxGeometry(32, 10, 1), wm, 0, 5, 4.5, 0); mesh(new THREE.BoxGeometry(1, 10, 34), wm, -15.5, 5, -12, 0); mesh(new THREE.BoxGeometry(1, 10, 34), wm, 15.5, 5, -12, 0);
      const roof = new THREE.Mesh(new THREE.PlaneGeometry(32, 34), toon(0x22262e)); roof.rotation.x = Math.PI / 2; roof.position.set(0, 10, -12); S.add(roof);
      for (const [x, z] of [[-7, -4], [7, -4], [-7, -18], [7, -18]]) { const l = new THREE.PointLight(0xfff0d0, 45, 22, 1.2); l.position.set(x, 8, z); S.add(l); mesh(new THREE.CylinderGeometry(.6, .9, .4, 12), toon(0x2a2a30), x, 9.2, z, 0); const bulb = new THREE.Mesh(new THREE.CircleGeometry(.6, 16), new THREE.MeshBasicMaterial({ color: 0xfff4c0 })); bulb.rotation.x = Math.PI / 2; bulb.position.set(x, 8.99, z); S.add(bulb); }
      shadowLight(0xfff0d0, 1.3, [6, 18, -6], [0, 0, -12], 24);
      const cont = (col, x, z, rot) => { const m = toon(0xffffff, { map: contTex(col) }); if (rot) solid(2.5, 2.6, 6, m, x, z); else solid(6, 2.6, 2.5, m, x, z); };
      cont("#c83a2a", -9, -8, 0); cont("#2a6ac8", 9, -12, 1); cont("#2a9a4a", -2, -21, 0); cont("#e0a020", 10, -23, 0);
      crate(-4, -3); crate(-3, -3.4); crate(4, -6); crate(4.2, -7.1); crate(4.1, -6.5, 1, 1); crate(-11, -15); crate(-10, -15.2); crate(0, -12); crate(1, -12.3); crate(.5, -12.1, 1, 1);
      barrel(-6, -13); barrel(-5.3, -13.6, 0x2a5ac8); barrel(12, -4); barrel(-12, -24, 0xe0a020); crate(5, -17); crate(-7, -24); solid(.8, 10, .8, toon(0x3a3a44), -5, -9, 0, false); solid(.8, 10, .8, toon(0x3a3a44), 5, -15, 0, false);
      spawns = [[-13, -26], [0, -26], [13, -26], [-13, -14], [13, -6], [-6, -26], [13, -18]]; return { x: 0, z: 2, yaw: 0 }; } },
  { name: "Über den Dächern", waves: [["thug", "thug", "amt", "thug", "thug"], ["thug", "amt", "thug", "amt", "thug", "thug"], ["boss", "thug", "thug", "amt"]], guns: ["p", "s", "m"],
    build() { S.background = new THREE.Color(0x2a1650); S.fog = new THREE.Fog(0x6a3060, 26, 90); S.add(new THREE.HemisphereLight(0xffb0c0, 0x403040, 2.2));
      floor(26, 34, new THREE.MeshStandardMaterial({ map: roofTex([6, 8]), roughness: .95 }), 0, -12); walls(-12, 12, -28, 4, 1, null);
      const pm = toon(0x8a6a6a); for (const [w, d, x, z] of [[25.6, .5, 0, -28.25], [25.6, .5, 0, 4.25], [.5, 32, -12.25, -12], [.5, 32, 12.25, -12]]) mesh(new THREE.BoxGeometry(w, 1, d), pm, x, .5, z);
      const sky = new THREE.Mesh(new THREE.CylinderGeometry(80, 80, 60, 32, 1, true), new THREE.MeshBasicMaterial({ map: cityTex, side: THREE.BackSide, fog: false })); cityTex.wrapS = THREE.RepeatWrapping; cityTex.repeat.set(3, 1); sky.position.set(0, 18, -12); S.add(sky);
      shadowLight(0xffa070, 2.2, [-18, 14, -30], [0, 0, -12], 24); const fill = new THREE.PointLight(0xffc0a0, 25, 30, 1); fill.position.set(0, 6, -8); S.add(fill);
      const chim = (x, z) => { solid(1.4, 2.4, 1.4, toon(0xa8483a), x, z); mesh(new THREE.BoxGeometry(1.6, .3, 1.6), toon(0x6a2a20), x, 2.5, z); };
      chim(-7, -6); chim(6, -16); chim(-3, -24);
      const ac2 = (x, z) => { solid(2.4, 1.4, 1.6, toon(0xb8bcc8), x, z); const fan = mesh(new THREE.CylinderGeometry(.5, .5, .1, 16), toon(0x2a2a30), x, 1.45, z, 0); };
      ac2(5, -5); ac2(-8, -16); ac2(8, -24);
      mesh(new THREE.CylinderGeometry(1.6, 1.6, 2.4, 20), toon(0x8a5a3a), 0, 4.2, -14, 1.03); for (const [x, z] of [[-1.1, -15.1], [1.1, -15.1], [-1.1, -12.9], [1.1, -12.9]]) solid(.25, 3, .25, toon(0x3a3a44), x, z, 0, false);
      mesh(new THREE.ConeGeometry(1.8, 1, 20), toon(0x5a3a2a), 0, 5.9, -14);
      solid(3, 1.1, .4, toon(0x6a6a78), -2, -9); solid(3, 1.1, .4, toon(0x6a6a78), 3, -20); crate(9, -9); crate(-10, -24); crate(10, -2);
      spawns = [[-10, -26], [0, -26], [10, -26], [-10, -12], [10, -12], [5, -26]]; return { x: 0, z: 2, yaw: 0 }; } },
];

// ---------------- Strahl-Tests
function rayBox(o, d, b, maxT) { let t0 = 0, t1 = maxT; for (const [oo, dd, lo, hi] of [[o.x, d.x, b.x0, b.x1], [o.y, d.y, b.y0, b.y1], [o.z, d.z, b.z0, b.z1]]) { if (Math.abs(dd) < 1e-9) { if (oo < lo || oo > hi) return Infinity; continue; } let a = (lo - oo) / dd, c = (hi - oo) / dd; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return Infinity; } return t0; }
function rayWorld(o, d, maxT) { let best = maxT; for (const b of boxes) { const t = rayBox(o, d, b, best); if (t < best) best = t; } return best; }
function rayEnemy(o, d, e, maxT) { const r = e.r, h = e.h, ox = o.x - e.x, oz = o.z - e.z, a = d.x * d.x + d.z * d.z; if (a < 1e-9) return null; const bb = 2 * (ox * d.x + oz * d.z), c = ox * ox + oz * oz - r * r, disc = bb * bb - 4 * a * c; if (disc < 0) return null; const sq = Math.sqrt(disc);
  for (const t of [(-bb - sq) / (2 * a), (-bb + sq) / (2 * a)]) { if (t < 0 || t > maxT) continue; const y = o.y + d.y * t; if (y >= 0 && y <= h) return { t, head: y > h * .8 }; } return null; }
function los(a, b) { const d = new THREE.Vector3().subVectors(b, a), L = d.length(); d.divideScalar(L); return rayWorld(a, d, L) >= L - .05; }
function pushOut(p, r) { for (const b of boxes) { if (b.y1 < .35 || b.y0 > 1.6) continue; const cx = Math.max(b.x0, Math.min(p.x, b.x1)), cz = Math.max(b.z0, Math.min(p.z, b.z1)); let dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz; if (d2 < r * r) { if (d2 < 1e-8) { const l = p.x - b.x0, rr = b.x1 - p.x, f = p.z - b.z0, bk = b.z1 - p.z, m = Math.min(l, rr, f, bk); if (m === l) p.x = b.x0 - r; else if (m === rr) p.x = b.x1 + r; else if (m === f) p.z = b.z0 - r; else p.z = b.z1 + r; } else { const d = Math.sqrt(d2); p.x = cx + dx / d * r; p.z = cz + dz / d * r; } } } }

// ---------------- Spielzustand
const GUNS = { p: { name: "Pistole", mag: 12, res: Infinity, dmg: 36, delay: .3, spread: .008, pel: 1, rel: 1.1, kick: 1 }, s: { name: "Schrot", mag: 6, res: 18, dmg: 15, delay: .85, spread: .065, pel: 8, rel: 1.6, kick: 1.8 }, m: { name: "MG", mag: 30, res: 90, dmg: 17, delay: .095, spread: .028, pel: 1, rel: 1.8, kick: .55 } };
let mode = "title", T = 0, lvl = 0, wave = 0, waveT = 0, enemies = [], pl = null, ammo = {}, gun = "p", fireCD = 0, reloadT = 0, swapT = 0, kick = 0, flash = 0, pump = 0, shake = 0, hurtT = 0, hurtDir = 0, hitMark = 0, headMark = 0, banner = null, kills = 0, heads = 0, god = false, overT = 0, boss = null, paused = false, startT = 0, nextT = 0;
let shotMode = false, autoOn = false; let best = 0; try { best = +localStorage.getItem("ck_shooter_lvl") || 0; } catch (e) { }
function newLevel(n, fresh) { lvl = n; S = new THREE.Scene(); boxes = []; covers = []; fx = []; pickups = []; enemies = []; boss = null; S.add(cam);
  const st = LEVELS[n].build(); if (fresh || !pl) { pl = { x: st.x, z: st.z, yaw: st.yaw, pitch: 0, hp: 100, bob: 0, vx: 0, vz: 0, crouch: false, eye: 1.6 }; ammo = { p: [12, Infinity], s: [6, 18], m: [30, 90] }; kills = 0; heads = 0; startT = T; } else { pl.x = st.x; pl.z = st.z; pl.yaw = st.yaw; pl.pitch = 0; pl.hp = Math.min(100, pl.hp + 40); }
  const gs = LEVELS[n].guns; if (!gs.includes(gun)) gun = "p"; if (n >= 1) ammo.s[1] = Math.max(ammo.s[1], 18); if (n >= 2) ammo.m[1] = Math.max(ammo.m[1], 90);
  wave = 0; waveT = 2.2; nextT = 0; banner = { t: 2.6, big: "Level " + (n + 1), small: LEVELS[n].name + (n === 1 ? " · Neue Waffe: Schrotflinte!" : n === 2 ? " · Neue Waffe: MG!" : "") }; mode = "play"; paused = false;
  if (n > best) { best = n; try { localStorage.setItem("ck_shooter_lvl", n); } catch (e) { } } }
function spawnWave() { const list = LEVELS[lvl].waves[wave]; const sp = spawns.slice().sort((a, b) => Math.hypot(b[0] - pl.x, b[1] - pl.z) - Math.hypot(a[0] - pl.x, a[1] - pl.z));
  list.forEach((k, i) => { const p = sp[i % sp.length]; spawnEnemy(k, p[0] + (rnd() - .5) * 1.2, p[1] + (rnd() - .5) * 1.2, i * .6); });
  banner = { t: 2, big: "Welle " + (wave + 1) + " / " + LEVELS[lvl].waves.length, small: list.includes("boss") ? "Billig-Toni kommt!" : "" }; SND.wave();
  if (wave === 0 && lvl === 0) banner.small = "Ziel auf die Gegner – Conrad schießt von selbst!";
  if (list.includes("boss")) setTimeout(() => say("Billig-Toni sticht billiger als du!", "t", true), 1200); else if (wave === 0) sayG("start", true); else sayG("wave", false, .5); }
function spawnEnemy(kind, x, z, delay) { const isB = kind === "boss", m = makeThug(isB ? "toni" : kind); if (isB) m.scale.setScalar(1.5); m.position.set(x, 0, z); S.add(m);
  const mats = []; m.traverse(o => { if (o.isMesh && o.material && o.material.emissive && !mats.includes(o.material)) { o.material = o.material.clone(); mats.push(o.material); } });
  const e = { m, kind, x, z, hp: isB ? 1600 : kind === "amt" ? 140 : 100, max: isB ? 1600 : kind === "amt" ? 140 : 100, r: isB ? .62 : .42, h: isB ? 3.1 : 2.1, sy: 1, st: "go", tx: x, tz: z, t: 0, shootCD: 1.5 + rnd() * 1.5 + delay, burst: 0, wait: delay, dead: 0, mats, flashT: 0, walk: rnd() * 6, cover: null, coverT: 0, stuck: 0, lx: x, lz: z, boss: isB, muz: 0 };
  if (isB) { boss = e; e.m.userData.gun.scale.set(1.6, 1.6, 2.4); } enemies.push(e); }
function chooseCover(e) { let bestC = null, bd = 1e9; for (const b of covers) { const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, dp = Math.hypot(cx - pl.x, cz - pl.z); if (dp < 5 || dp > 18) continue; const de = Math.hypot(cx - e.x, cz - e.z); if (de > 14) continue; if (enemies.some(o => o !== e && o.cover === b)) continue; if (de < bd) { bd = de; bestC = b; } }
  if (!bestC) return null; const cx = (bestC.x0 + bestC.x1) / 2, cz = (bestC.z0 + bestC.z1) / 2; let dx = cx - pl.x, dz = cz - pl.z; const l = Math.hypot(dx, dz); dx /= l; dz /= l; const ext = Math.abs(dx) * (bestC.x1 - bestC.x0) / 2 + Math.abs(dz) * (bestC.z1 - bestC.z0) / 2;
  return { b: bestC, x: cx + dx * (ext + .75), z: cz + dz * (ext + .75), px: -dz, pz: dx, low: bestC.y1 < 1.8 }; }

// ---------------- Eingabe
const inp = { mx: 0, mz: 0, fire: false, k: {} }; const touches = {}; let joy = null;
function btnDuck() { return { x: W - 62, y: H - 112, r: 34 }; }
function btnFire() { return { x: W - 86, y: H - 92, r: Math.min(58, H * .14) }; }
function gunBtns() { const gs = ["p", "s", "m"], w = Math.min(96, W * .11), y = H - 34, x0 = W * .42; return gs.map((k, i) => ({ k, x: x0 + i * (w + 8), y: y - 20, w, h: 40 })); }
const inR = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
function uiTap(x, y) { // Menüs
  if (mode === "title") { for (const b of titleBtns()) if (inR(x, y, b)) { b.go(); return; } return; }
  if (mode === "over" && overT > .8) { for (const b of overBtns()) if (inR(x, y, b)) { b.go(); return; } return; }
  if (mode === "won" && overT > 1.5) { for (const b of overBtns()) if (inR(x, y, b)) { b.go(); return; } return; }
  if (paused) { for (const b of pauseBtns()) if (inR(x, y, b)) { b.go(); return; } return; } }
hud.addEventListener("touchstart", e => { e.preventDefault(); ac(); for (const t of e.changedTouches) { const x = t.clientX, y = t.clientY; if (mode !== "play" || paused) { uiTap(x, y); continue; }
  if (x > W - 64 && y < 60) { paused = true; continue; }   const db = btnDuck(); if (Math.hypot(x - db.x, y - db.y) < db.r * 1.3) { pl.crouch = !pl.crouch; SND.click(); continue; }
  const gb = gunBtns().find(b => inR(x, y, b)); if (gb) { switchGun(gb.k); continue; } if (x > W - 170 && y > H - 120) { startReload(); continue; }
  if (x < W * .42) { joy = { id: t.identifier, x0: x, y0: y, x, y }; touches[t.identifier] = { kind: "joy" }; } else touches[t.identifier] = { kind: "look", x, y }; } }, { passive: false });
hud.addEventListener("touchmove", e => { e.preventDefault(); for (const t of e.changedTouches) { const o = touches[t.identifier]; if (!o) continue; const x = t.clientX, y = t.clientY;
  if (o.kind === "joy") { joy.x = x; joy.y = y; } else { const sens = .0056; pl.yaw -= (x - o.x) * sens; pl.pitch = Math.max(-1.1, Math.min(1.1, pl.pitch - (y - o.y) * sens)); o.x = x; o.y = y; } } }, { passive: false });
const tEnd = e => { for (const t of e.changedTouches) { const o = touches[t.identifier]; if (!o) continue; if (o.kind === "joy") joy = null; if (o.kind === "fire") inp.fire = Object.values(touches).some(q => q !== o && q.kind === "fire"); delete touches[t.identifier]; } };
hud.addEventListener("touchend", tEnd); hud.addEventListener("touchcancel", tEnd);
// Maus/Tastatur (zum Testen am PC)
let mdown = null; hud.addEventListener("mousedown", e => { ac(); if (mode !== "play" || paused) { uiTap(e.clientX, e.clientY); return; } if (e.clientX > W - 64 && e.clientY < 60) { paused = true; return; } const gb = gunBtns().find(b => inR(e.clientX, e.clientY, b)); if (gb) { switchGun(gb.k); return; } mdown = { x: e.clientX, y: e.clientY }; });
addEventListener("mouseup", () => { inp.fire = false; mdown = null; }); addEventListener("mousemove", e => { if (!mdown || !pl) return; pl.yaw -= (e.clientX - mdown.x) * .005; pl.pitch = Math.max(-1.1, Math.min(1.1, pl.pitch - (e.clientY - mdown.y) * .005)); mdown = { x: e.clientX, y: e.clientY }; });
addEventListener("keydown", e => { inp.k[e.key.toLowerCase()] = true; if (e.key === "1") switchGun("p"); if (e.key === "2") switchGun("s"); if (e.key === "3") switchGun("m"); if (e.key === "r") startReload(); if (e.key === "c" && pl) pl.crouch = !pl.crouch; if (e.key === "Escape") window.pjBack(); });
addEventListener("keyup", e => { inp.k[e.key.toLowerCase()] = false; });
window.pjBack = () => { if (mode === "play" && !paused) { paused = true; return true; } if (paused) { paused = false; mode = "title"; titleScene(); return true; } if (mode === "over" || mode === "won") { mode = "title"; titleScene(); return true; } location.href = "index.html"; return true; };

function switchGun(k) { if (!LEVELS[lvl].guns.includes(k) || k === gun || swapT > 0) return; gun = k; swapT = .45; reloadT = 0; SND.click(); }
function startReload() { const a = ammo[gun], G = GUNS[gun]; if (reloadT > 0 || a[0] >= G.mag || a[1] <= 0) return; reloadT = G.rel; SND.reload(); sayG("reload", false, .06); }

// ---------------- Schießen
const tmpO = new THREE.Vector3(), tmpD = new THREE.Vector3();
function addFx(o) { fx.push(o); S.add(o.obj); }
function sprite(tex, x, y, z, s, life, extra = {}) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: extra.depth !== false, transparent: true })); sp.position.set(x, y, z); sp.scale.set(s * (extra.ar || 1), s, 1); addFx({ obj: sp, t: life, life, ...extra }); return sp; }
function tracer(a, b, col = 0xffe080) { const geo = new THREE.BufferGeometry().setFromPoints([a, b]); const ln = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: .9 })); addFx({ obj: ln, t: .07, life: .07, fade: true }); }
function shoot() { const G = GUNS[gun], a = ammo[gun]; if (a[0] <= 0) { if (a[1] <= 0 && gun !== "p") { switchGun("p"); banner = { t: 1.4, big: "", small: "Keine Munition – Pistole!" }; return; } SND.click(); startReload(); fireCD = .3; return; }
  a[0]--; fireCD = G.delay; kick = Math.min(1.4, kick + G.kick); flash = 1; if (gun === "s") pump = 1; shake = Math.max(shake, gun === "s" ? .25 : .08); SND[gun]();
  pl.pitch = Math.min(1.1, pl.pitch + (gun === "s" ? .03 : gun === "m" ? .012 : .018));
  cam.updateMatrixWorld(); const eye = new THREE.Vector3(pl.x, pl.eye, pl.z); const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); const muz = new THREE.Vector3(.22, -.16, -.6).applyQuaternion(cam.quaternion).add(eye);
  let anyHit = false, anyHead = false;
  for (let i = 0; i < G.pel; i++) { const d = fwd.clone(); d.x += (rnd() - .5) * 2 * G.spread; d.y += (rnd() - .5) * 2 * G.spread; d.z += (rnd() - .5) * 2 * G.spread; d.normalize();
    // Zielhilfe: Gegner knapp neben dem Fadenkreuz zählt (nur 1. Kugel)
    let tW = rayWorld(eye, d, 80), hitE = null, hitH = false, tE = tW;
    for (const e of enemies) { if (e.dead || e.wait > 0) continue; const r = rayEnemy(eye, d, e, tE); if (r) { tE = r.t; hitE = e; hitH = r.head; } }
    if (!hitE && i === 0) { let bestA = .045; for (const e of enemies) { if (e.dead || e.wait > 0) continue; const tgt = new THREE.Vector3(e.x, e.h * .6, e.z), v = tgt.clone().sub(eye), dist = v.length(); v.normalize(); const ang = Math.acos(Math.max(-1, Math.min(1, v.dot(fwd)))); if (ang < bestA * Math.max(1, 6 / dist) && los(eye, tgt)) { bestA = ang; hitE = e; tE = dist; hitH = false; } } }
    const end = eye.clone().addScaledVector(d, Math.min(tE, 60)); if (i < 3) tracer(muz, end);
    if (hitE) { anyHit = true; if (hitH) anyHead = true; damage(hitE, G.dmg * (hitH ? 2 : 1), d, hitH); } else if (tW < 80) sprite(dustTex, end.x, end.y, end.z, .5, .3, { grow: 1.5 }); }
  if (anyHit) { hitMark = .18; if (anyHead) { headMark = .25; SND.head(); } else SND.hit(); }
  if (a[0] === 0 && a[1] > 0) setTimeout(startReload, 250); }
function damage(e, dmg, dir, head) { e.hp -= dmg; e.flashT = .09; e.x += dir.x * (e.boss ? .05 : .18); e.z += dir.z * (e.boss ? .05 : .18); if (e.st === "hide") e.coverT = 0;
  if (rnd() < (head ? .8 : .35)) sprite(comicWord(pick(head ? ["KOPF!", "BONK!"] : ["POW!", "ZACK!", "BAM!", "PENG!"])), e.x + (rnd() - .5) * .6, e.h * .9 + .3, e.z, e.boss ? 1.6 : 1.1, .45, { ar: 1.6, rise: .8, depth: false });
  if (e.hp <= 0) die(e, head); }
function die(e, head) { e.dead = 1; e.st = "dead"; kills++; if (head) heads++; SND.ko(); sprite(comicWord("K.O.!", "#2a5ac8"), e.x, e.h + .4, e.z, e.boss ? 1.8 : 1.2, 1, { ar: 1.6, rise: .5, depth: false });
  e.fallDir = Math.atan2(pl.x - e.x, pl.z - e.z); e.stars = [0, 1, 2].map(i => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true })); sp.scale.set(.32, .32, 1); S.add(sp); return sp; });
  if (e.boss) { boss = null; setTimeout(() => say(LG.kill[0], "c", true), 600); } else sayG("kill", false, .35);
  const r = rnd(); if (r < .42 && lvl > 0) dropPickup("ammo", e.x, e.z); else if (r < .64) dropPickup("cafe", e.x, e.z); }
function dropPickup(kind, x, z) { const gp = new THREE.Group();
  if (kind === "ammo") { const b = outline(new THREE.Mesh(new THREE.BoxGeometry(.5, .3, .32), toon(0x3a6a2a)), 1.06); gp.add(b); const band = new THREE.Mesh(new THREE.BoxGeometry(.51, .08, .33), toon(0xffd030)); gp.add(band); }
  else { const cup = outline(new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .34, 16), toon(0xffffff)), 1.08); gp.add(cup); const top = new THREE.Mesh(new THREE.CircleGeometry(.15, 16), toon(0x5a3018)); top.rotation.x = -Math.PI / 2; top.position.y = .171; gp.add(top); const sl = new THREE.Mesh(new THREE.CylinderGeometry(.165, .165, .1, 16, 1, true), toon(0xd0202e)); gp.add(sl); }
  gp.position.set(x, .4, z); S.add(gp); pickups.push({ kind, g: gp, x, z, t: 0 }); }

// ---------------- Gegner-KI
function enemyShoot(e) { const eye = new THREE.Vector3(pl.x, pl.eye - .1, pl.z), from = new THREE.Vector3(e.x, e.h * .68, e.z); const d = Math.hypot(pl.x - e.x, pl.z - e.z);
  const spd = Math.hypot(pl.vx, pl.vz), p = (e.boss ? .3 : Math.max(.14, Math.min(.5, .52 - d * .022 - spd * .05))) * (pl.crouch ? .6 : 1); const hit = rnd() < p;
  const miss = hit ? eye : eye.clone().add(new THREE.Vector3((rnd() - .5) * 2.4, (rnd() - .5) * 1.2, (rnd() - .5) * 2.4)); tracer(from, miss, 0xff9a40); e.muz = .06; SND.enemy(d);
  if (hit && !god) { if (pl.hp < 40) sayG("hurt", false, .3); const dmg = e.boss ? 4 : e.kind === "amt" ? 5 : 6; pl.hp -= dmg; hurtT = .35; hurtDir = Math.atan2(e.x - pl.x, e.z - pl.z); shake = Math.max(shake, .15); SND.hurt(); if (pl.hp <= 0) gameOver(); } }
function updEnemy(e, dt) { const m = e.m;
  if (e.dead) { e.dead += dt; const k = Math.min(1, e.dead / .45); m.rotation.set(0, e.fallDir, 0); m.rotateX(-k * Math.PI / 2 * .98); m.position.y = Math.sin(k * Math.PI) * .25;
    const hp = new THREE.Vector3(0, 1.82, 0); m.localToWorld(hp); e.stars.forEach((s, i) => { const a = T * 4 + i * 2.1; s.position.set(hp.x + Math.cos(a) * .4, hp.y + .45 + Math.sin(T * 6 + i) * .05, hp.z + Math.sin(a) * .4); });
    if (e.dead > 3) { const f = Math.max(0, 1 - (e.dead - 3) / .6); m.scale.setScalar((e.boss ? 1.5 : 1) * Math.max(.01, f)); e.stars.forEach(s => s.material.opacity = f); if (f <= 0) { S.remove(m); e.stars.forEach(s => S.remove(s)); e.gone = 1; } } return; }
  if (e.wait > 0) { e.wait -= dt; m.visible = e.wait <= 0; if (e.wait > 0) return; }
  e.t += dt; e.shootCD -= dt; e.coverT -= dt; e.flashT -= dt; e.muz -= dt;
  const dxp = pl.x - e.x, dzp = pl.z - e.z, dist = Math.hypot(dxp, dzp); const eyeE = new THREE.Vector3(e.x, e.h * .7 * e.sy, e.z), eyeP = new THREE.Vector3(pl.x, pl.eye - .05, pl.z); const see = los(eyeE, eyeP) || los(new THREE.Vector3(e.x, e.h * .7, e.z), eyeP);
  // Zustände: go (zur Deckung / zum Spieler), hide (hinter Deckung), peek (rausgucken + schießen), fight (frei kämpfen)
  if (e.boss) { e.st = "fight"; e.tx = pl.x - dxp / dist * 8 + Math.cos(e.t * .7) * 3; e.tz = pl.z - dzp / dist * 8 + Math.sin(e.t * .7) * 3; }
  else if (e.st === "go") { if (!e.cover || e.coverT < -6) { e.cover = chooseCover(e); e.coverT = 0; } if (e.cover) { e.tx = e.cover.x; e.tz = e.cover.z; if (Math.hypot(e.x - e.tx, e.z - e.tz) < .5) { e.st = "hide"; e.coverT = 1 + rnd() * 1.5; } } else { e.st = "fight"; } }
  else if (e.st === "hide") { e.tx = e.cover.x; e.tz = e.cover.z; if (e.coverT <= 0) { e.st = "peek"; e.coverT = 1.6 + rnd() * 1.2; const s = rnd() < .5 ? -1 : 1; e.px = e.cover.x + e.cover.px * s * 1.3; e.pz = e.cover.z + e.cover.pz * s * 1.3; e.shootCD = Math.min(e.shootCD, .35); } if (Math.hypot(pl.x - e.cover.x, pl.z - e.cover.z) < 3.5) { e.st = "fight"; } }
  else if (e.st === "peek") { e.tx = e.px; e.tz = e.pz; if (e.coverT <= 0) { e.st = "hide"; e.coverT = 1.2 + rnd() * 1.8; if (rnd() < .25) { e.st = "go"; e.cover = null; } } }
  else if (e.st === "fight") { const want = e.kind === "amt" ? 7 : 6; e.ft = (e.ft || 0) - dt; if (e.ft <= 0 || e.ftx === undefined) { e.ft = 2.5 + rnd() * 2; if (see) { const a = Math.atan2(-dxp, -dzp) + (rnd() - .5) * 1.6, r = want + rnd() * 3; e.ftx = pl.x + Math.sin(a) * r; e.ftz = pl.z + Math.cos(a) * r; } else { e.ftx = pl.x + (rnd() - .5) * 4; e.ftz = pl.z + (rnd() - .5) * 4; } } e.tx = e.ftx; e.tz = e.ftz; if (e.t > 12 && rnd() < .002) { e.st = "go"; e.cover = null; } }
  // Ducken hinter niedriger Deckung
  const tgtSy = e.st === "hide" && e.cover && e.cover.low ? .62 : 1; e.sy += (tgtSy - e.sy) * Math.min(1, dt * 8); m.scale.y = (e.boss ? 1.5 : 1) * e.sy; e.h = (e.boss ? 3.1 : 2.1) * e.sy;
  // Laufen
  let mx = e.tx - e.x, mz = e.tz - e.z; const ml = Math.hypot(mx, mz), sp = e.boss ? 1.6 : e.st === "go" ? 3.4 : 2.4; let moving = false;
  if (ml > .25) { const st = Math.min(ml, sp * dt); e.x += mx / ml * st; e.z += mz / ml * st; moving = true; }
  for (const o of enemies) if (o !== e && !o.dead) { const ox = e.x - o.x, oz = e.z - o.z, d2 = ox * ox + oz * oz, rr = e.r + o.r; if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2); e.x += ox / d * (rr - d) * .5; e.z += oz / d * (rr - d) * .5; } }
  const p = { x: e.x, z: e.z }; pushOut(p, e.r); e.x = Math.max(bounds.x0 + e.r, Math.min(bounds.x1 - e.r, p.x)); e.z = Math.max(bounds.z0 + e.r, Math.min(bounds.z1 - e.r, p.z));
  if (e.t % 1 < dt) { if (moving && Math.hypot(e.x - e.lx, e.z - e.lz) < .3) { e.cover = null; e.st = "fight"; e.ftx = e.x + (rnd() - .5) * 6; e.ftz = e.z + (rnd() - .5) * 6; e.ft = 1.5; } e.lx = e.x; e.lz = e.z; }
  m.position.set(e.x, 0, e.z); m.rotation.set(0, Math.atan2(dxp, dzp), 0);
  e.walk += moving ? dt * 11 : 0; const legs = m.userData.legs; if (legs) { let j = 0; for (const l of legs) if (l.geometry && l.geometry.type === "CapsuleGeometry") { l.rotation.x = moving ? Math.sin(e.walk + j * Math.PI) * .5 : 0; j++; } }
  const arm = m.userData.arm; if (arm) arm.rotation.x = -Math.atan2(1.55 - e.h * .68, dist) * .8;
  // Treffer-Aufblitzen
  const fl = e.flashT > 0 ? .9 : 0; for (const mt of e.mats) mt.emissive.setRGB(fl, fl, fl);
  if (e.muz > 0 && !e.muzS) { const gp = new THREE.Vector3(0, 0, .2); m.userData.gun.localToWorld(gp); e.muzS = sprite(flashTex, gp.x, gp.y, gp.z, e.boss ? .9 : .55, .06); setTimeout(() => e.muzS = null, 60); }
  // Schießen
  const canShoot = see && dist < 30 && (e.st === "peek" || e.st === "fight");
  if (canShoot && e.shootCD <= 0) { if (e.boss) { if (e.burst <= 0) e.burst = 7; enemyShoot(e); e.burst--; e.shootCD = e.burst > 0 ? .11 : 1.4 + rnd(); } else { enemyShoot(e); e.shootCD = (e.kind === "amt" ? .55 : .7) + rnd() * .7; if (rnd() < .3) e.shootCD += 1; } }
  if (e.boss && rnd() < .004) say(pick(["Billig-Toni sticht billiger als du!", "Dein Studio gehört bald mir!", "Halt still, ich mach dir ein Billig-Tattoo!"]), "t"); }

// ---------------- Auto-Schuss: Gegner im Fadenkreuz?
function sightTarget(dt) { const eye = new THREE.Vector3(pl.x, pl.eye, pl.z), fwd = new THREE.Vector3(-Math.sin(pl.yaw) * Math.cos(pl.pitch), Math.sin(pl.pitch), -Math.cos(pl.yaw) * Math.cos(pl.pitch)); let best = null, bA = 1e9;
  for (const e of enemies) { if (e.dead || e.wait > 0) continue; const tgt = new THREE.Vector3(e.x, e.h * .6, e.z), v = tgt.clone().sub(eye), dist = v.length(); v.normalize(); const ang = Math.acos(Math.max(-1, Math.min(1, v.dot(fwd)))); const lim = .2 * Math.max(1, 5 / dist); if (dist < 26 && ang < lim && ang < bA && los(eye, tgt)) { bA = ang; best = { e, v, dist, ang }; } }
  if (!best) return false;
  // Magnet: Fadenkreuz zieht sanft zum Gegner
  const ty = Math.atan2(-best.v.x, -best.v.z), tp = Math.asin(best.v.y); let dy = ty - pl.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const k = Math.min(1, dt * 3.2); pl.yaw += dy * k; pl.pitch += (tp - pl.pitch) * k;
  return best.ang < .05 * Math.max(1, 6 / best.dist); }
// ---------------- Ablauf
function gameOver() { pl.hp = 0; mode = "over"; overT = 0; SND.over(); inp.fire = false; }
function update(dt) { if (shotMode) return; T += dt; if (bubble) { bubble.t -= dt; if (bubble.t <= 0) bubble = null; } if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
  if (mode === "title") { if (pl) { pl.yaw += dt * .12; } return; } if (mode === "over" || mode === "won") { overT += dt; return; } if (paused) return;
  // Bewegung
  let mx = 0, mz = 0; if (joy) { const dx = joy.x - joy.x0, dy = joy.y - joy.y0, l = Math.hypot(dx, dy), R0 = 60; if (l > 6) { const k = Math.min(1, l / R0); mx = dx / l * k; mz = dy / l * k; } }
  const k = inp.k; if (k.w || k.arrowup) mz = -1; if (k.s || k.arrowdown) mz = 1; if (k.a) mx = -1; if (k.d) mx = 1; if (k.arrowleft) pl.yaw += dt * 2.2; if (k.arrowright) pl.yaw -= dt * 2.2;
  pl.eye += ((pl.crouch ? 1.0 : 1.6) - pl.eye) * Math.min(1, dt * 10); const sp = pl.crouch ? 2.3 : 4.4, sn = Math.sin(pl.yaw), cs = Math.cos(pl.yaw); const vx = (mx * cs + mz * sn) * sp, vz = (-mx * sn + mz * cs) * sp; pl.vx = vx; pl.vz = vz;
  const p = { x: pl.x + vx * dt, z: pl.z + vz * dt }; pushOut(p, .4); pl.x = Math.max(bounds.x0 + .4, Math.min(bounds.x1 - .4, p.x)); pl.z = Math.max(bounds.z0 + .4, Math.min(bounds.z1 - .4, p.z));
  const mv = Math.hypot(vx, vz); pl.bob += mv * dt * 2.2;
  // Waffe
  fireCD -= dt; kick = Math.max(0, kick - dt * 7); flash = Math.max(0, flash - dt * 22); pump = Math.max(0, pump - dt * 2.4); shake = Math.max(0, shake - dt * 1.5); hurtT -= dt; hitMark -= dt; headMark -= dt;
  if (swapT > 0) swapT -= dt; if (reloadT > 0) { reloadT -= dt; if (reloadT <= 0) { const a = ammo[gun], G = GUNS[gun], need = G.mag - a[0], got = Math.min(need, a[1]); a[0] += got; a[1] -= got; } }
  const onT = sightTarget(dt); autoOn = onT;
  if ((onT || inp.fire || k[" "]) && fireCD <= 0 && reloadT <= 0 && swapT <= 0) shoot();
  // Gegner
  for (const e of enemies) updEnemy(e, dt); enemies = enemies.filter(e => !e.gone);
  // Pickups
  for (const q of pickups) { q.t += dt; q.g.rotation.y += dt * 2; q.g.position.y = .4 + Math.sin(q.t * 3) * .1; if (Math.hypot(q.x - pl.x, q.z - pl.z) < 1.1) { q.taken = 1; S.remove(q.g); SND.pick();
      if (q.kind === "cafe") { pl.hp = Math.min(100, pl.hp + 25); sayG("kaffee", false, .8); } else { if (LEVELS[lvl].guns.includes("m")) ammo.m[1] += 30; if (LEVELS[lvl].guns.includes("s")) ammo.s[1] += 6; ammo.p[0] = Math.max(ammo.p[0], 0); } } }
  pickups = pickups.filter(q => !q.taken);
  // Effekte
  for (const f of fx) { f.t -= dt; const k2 = Math.max(0, f.t / f.life); if (f.rise) f.obj.position.y += f.rise * dt; if (f.grow) f.obj.scale.multiplyScalar(1 + dt * f.grow); if (f.obj.material) { f.obj.material.opacity = f.fade || f.grow ? k2 : Math.min(1, k2 * 3); } if (f.t <= 0) { S.remove(f.obj); f.obj.geometry && f.obj.geometry.dispose && f.obj.isLine && f.obj.geometry.dispose(); } }
  fx = fx.filter(f => f.t > 0);
  // Wellen
  if (nextT > 0) { nextT -= dt; if (nextT <= 0) newLevel(lvl + 1); return; }
  if (waveT > 0) { waveT -= dt; if (waveT <= 0) spawnWave(); }
  else if (enemies.every(e => e.dead)) { if (wave < LEVELS[lvl].waves.length - 1) { wave++; waveT = 2.5; pl.hp = Math.min(100, pl.hp + 10); }
    else if (nextT <= 0) { if (lvl < LEVELS.length - 1) { banner = { t: 3, big: "Geschafft!", small: LEVELS[lvl].name + " ist sauber." }; sayG("kill", true); nextT = 3; }
      else { mode = "won"; overT = 0; SND.win(); say(LG.kill[0], "c", true); try { localStorage.setItem("ck_shooter_lvl", 2); } catch (e) { } } } }
}
function render() { // Kamera
  if (pl) { const bobY = Math.sin(pl.bob * 2) * .045, sh = shake * .06; cam.position.set(pl.x + (rnd() - .5) * sh, pl.eye + bobY * (pl.crouch ? .5 : 1) + (rnd() - .5) * sh, pl.z); cam.rotation.set(pl.pitch + kick * .012, pl.yaw, 0); }
  if (S) R.render(S, cam); drawHUD(); }

// ---------------- HUD
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
function txt(t, x, y, size, col = "#fff", al = "center", st = true) { g.font = `900 ${size}px Arial Black, Arial, sans-serif`; g.textAlign = al; g.textBaseline = "middle"; if (st) { g.lineWidth = size * .2; g.strokeStyle = "#120c18"; g.lineJoin = "round"; g.strokeText(t, x, y); } g.fillStyle = col; g.fillText(t, x, y); }
function button(b, label, col = "#e0205a") { g.fillStyle = "rgba(0,0,0,.35)"; rr(b.x, b.y + 5, b.w, b.h, 14); g.fill(); g.fillStyle = col; rr(b.x, b.y, b.w, b.h, 14); g.fill(); g.lineWidth = 3.5; g.strokeStyle = "#120c18"; g.stroke(); txt(label, b.x + b.w / 2, b.y + b.h / 2 + 1, Math.min(26, b.h * .45), "#fff", "center", false); }
function titleBtns() { const w = Math.min(300, W * .34), h = 52, x = W * .52; const out = [{ x, y: H * .42, w, h, label: "Spielen", go: () => newLevel(0, true) }]; if (best > 0) out.push({ x, y: H * .42 + 64, w, h, label: "Weiter ab Level " + (best + 1), go: () => newLevel(best, true), col: "#2a8a5a" }); out.push({ x: 14, y: 12, w: 110, h: 40, label: "← Menü", go: () => location.href = "index.html", col: "#3a2a5a" }); return out; }
function overBtns() { const w = Math.min(240, W * .28), h = 52, y = H * .64; return [{ x: W / 2 - w - 10, y, w, h, label: mode === "won" ? "Nochmal" : "Nochmal", go: () => newLevel(mode === "won" ? 0 : lvl, true) }, { x: W / 2 + 10, y, w, h, label: "Hauptmenü", go: () => { mode = "title"; titleScene(); }, col: "#3a2a5a" }]; }
function pauseBtns() { const w = Math.min(260, W * .3), h = 52; return [{ x: W / 2 - w / 2, y: H * .42, w, h, label: "Weiter", go: () => paused = false }, { x: W / 2 - w / 2, y: H * .42 + 66, w, h, label: "Hauptmenü", go: () => { paused = false; mode = "title"; titleScene(); }, col: "#3a2a5a" }]; }
function drawHUD() { g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
  if (mode === "title") { g.fillStyle = "rgba(14,8,30,.55)"; g.fillRect(0, 0, W, H); txt("KIEZ-KRIEG", W * .52 + Math.min(300, W * .34) / 2, H * .2, Math.min(64, H * .15), "#ff5a7a"); txt("Conrad räumt auf", W * .52 + Math.min(300, W * .34) / 2, H * .31, Math.min(24, H * .06), "#ffe45a");
    drawHand(g, W * .6, H * 1.1, { w: "p", ox: -40, oy: 20 }); for (const b of titleBtns()) button(b, b.label, b.col);
    g.font = `700 ${Math.min(15, H * .038)}px Arial`; g.fillStyle = "rgba(255,255,255,.75)"; g.textAlign = "left"; g.fillText("Links: laufen · Rechts wischen: zielen · Conrad schießt von selbst", 16, H - 18); return; }
  if (!pl) return;
  // Hand + Waffe
  const down = (reloadT > 0 ? Math.sin(Math.min(1, 1 - reloadT / GUNS[gun].rel) * Math.PI) * 140 : 0) + (swapT > 0 ? Math.sin(swapT / .45 * Math.PI) * 160 : 0);
  const bx = Math.sin(pl.bob) * 8, by = Math.abs(Math.cos(pl.bob)) * 8;
  drawHand(g, W, H, { w: gun, ox: bx + kick * 6, oy: by + down + kick * 10, kick: kick * .6, flash: flash > .3 ? flash : 0, pump });
  if (shotMode) return;
  // Treffer-Rand
  if (hurtT > 0) { const a = Math.min(.55, hurtT * 1.6); const gr = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .65); gr.addColorStop(0, "rgba(200,0,30,0)"); gr.addColorStop(1, `rgba(200,0,30,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rel = hurtDir - pl.yaw; g.save(); g.translate(W / 2, H / 2); g.rotate(-rel + Math.PI); g.fillStyle = `rgba(255,40,40,${a * 1.6})`; g.beginPath(); g.moveTo(0, -H * .26); g.lineTo(-22, -H * .2); g.lineTo(22, -H * .2); g.closePath(); g.fill(); g.restore(); }
  if (pl.hp < 30) { const a = .25 + Math.sin(T * 6) * .12; g.fillStyle = `rgba(160,0,20,${a * .5})`; g.fillRect(0, 0, W, H); }
  // Fadenkreuz
  const cx = W / 2, cy = H / 2, gap = 7 + kick * 10 + (gun === "s" ? 10 : 0); g.strokeStyle = autoOn ? "#ff3a3a" : "#fff"; g.lineWidth = 2.5; g.shadowColor = "#000"; g.shadowBlur = 3; g.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(cx + dx * gap, cy + dy * gap); g.lineTo(cx + dx * (gap + 9), cy + dy * (gap + 9)); } g.stroke(); g.fillStyle = "#ff3a5a"; g.beginPath(); g.arc(cx, cy, 2.5, 0, 7); g.fill(); g.shadowBlur = 0;
  if (hitMark > 0) { g.strokeStyle = headMark > 0 ? "#ff3a3a" : "#fff"; g.lineWidth = 3.5; g.beginPath(); for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.moveTo(cx + dx * 9, cy + dy * 9); g.lineTo(cx + dx * 17, cy + dy * 17); } g.stroke(); }
  // Leben
  const hw = Math.min(200, W * .22); txt("❤", 26, 30, 26, "#ff3a5a"); g.fillStyle = "rgba(0,0,0,.5)"; rr(46, 20, hw, 20, 10); g.fill(); g.fillStyle = pl.hp > 30 ? "#3ad06a" : "#ff3a3a"; rr(46, 20, hw * Math.max(0, pl.hp) / 100, 20, 10); g.fill(); g.lineWidth = 2.5; g.strokeStyle = "#120c18"; rr(46, 20, hw, 20, 10); g.stroke(); txt(Math.max(0, Math.ceil(pl.hp)) + "", 46 + hw / 2, 31, 15);
  // Level/Welle
  const alive = enemies.filter(e => !e.dead).length; g.fillStyle = "rgba(0,0,0,.5)"; const lt = "Level " + (lvl + 1) + " · Welle " + Math.min(wave + 1, LEVELS[lvl].waves.length) + "/" + LEVELS[lvl].waves.length + " · Gegner " + alive; g.font = "900 16px Arial"; const lw = g.measureText(lt).width + 30; rr(W / 2 - lw / 2, 10, lw, 30, 15); g.fill(); txt(lt, W / 2, 26, 16, "#fff", "center", false);
  if (boss && !boss.dead) { const bw = Math.min(360, W * .4); txt("BILLIG-TONI", W / 2, 56, 15, "#ff5ab0"); g.fillStyle = "rgba(0,0,0,.6)"; rr(W / 2 - bw / 2, 66, bw, 14, 7); g.fill(); g.fillStyle = "#ff5ab0"; rr(W / 2 - bw / 2, 66, bw * boss.hp / boss.max, 14, 7); g.fill(); g.strokeStyle = "#120c18"; g.lineWidth = 2.5; rr(W / 2 - bw / 2, 66, bw, 14, 7); g.stroke(); }
  // Pause
  g.fillStyle = "rgba(0,0,0,.45)"; rr(W - 56, 10, 44, 40, 10); g.fill(); g.fillStyle = "#fff"; g.fillRect(W - 42, 20, 6, 20); g.fillRect(W - 31, 20, 6, 20);
  // Sprechblase
  if (bubble) { g.font = "800 16px Arial"; const bw2 = Math.min(W * .5, g.measureText(bubble.txt).width + 34), x = 16, y = boss && !boss.dead ? 92 : 54; g.fillStyle = bubble.who === "t" ? "#ffe0f0" : "#fff"; rr(x, y, bw2, 34, 17); g.fill(); g.lineWidth = 2.5; g.strokeStyle = "#120c18"; g.stroke(); g.fillStyle = bubble.who === "t" ? "#a0206a" : "#120c18"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText((bubble.who === "t" ? "Toni: " : "Conrad: ") + "„" + bubble.txt + "“", x + 14, y + 17, bw2 - 24); }
  // Munition
  const a = ammo[gun]; if (reloadT > 0) txt("lädt…", W - 70, H - 40, 26, "#ffe45a"); else { txt(a[0] + "", W - 86, H - 42, 34, a[0] === 0 ? "#ff5a5a" : "#fff", "right"); txt("/ " + (a[1] === Infinity ? "∞" : a[1]), W - 80, H - 38, 18, "rgba(255,255,255,.8)", "left"); }
  // Waffen
  for (const b of gunBtns()) { const ok = LEVELS[lvl].guns.includes(b.k), on = b.k === gun; g.fillStyle = on ? "rgba(255,255,255,.3)" : "rgba(0,0,0,.45)"; rr(b.x, b.y, b.w, b.h, 12); g.fill(); if (on) { g.strokeStyle = "#fff"; g.lineWidth = 3; g.stroke(); } txt((ok ? "" : "🔒") + GUNS[b.k].name, b.x + b.w / 2, b.y + b.h / 2 + 1, 15, ok ? "#fff" : "rgba(255,255,255,.4)", "center", false); }
  // FEUER
  // Ducken
  { const d = btnDuck(); g.fillStyle = pl.crouch ? "rgba(255,228,90,.85)" : "rgba(0,0,0,.45)"; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,.75)"; g.stroke();
    g.save(); g.translate(d.x, d.y - 4); g.fillStyle = pl.crouch ? "#120c18" : "#fff"; g.beginPath(); if (pl.crouch) { g.moveTo(0, -12); g.lineTo(-11, 2); g.lineTo(11, 2); } else { g.moveTo(0, 8); g.lineTo(-11, -6); g.lineTo(11, -6); } g.closePath(); g.fill(); g.restore();
    txt(pl.crouch ? "Aufstehen" : "Ducken", d.x, d.y + 20, 10, pl.crouch ? "#120c18" : "#fff", "center", false); }
  // Joystick
  const jx = joy ? joy.x0 : 100, jy = joy ? joy.y0 : H - 100; g.globalAlpha = joy ? .9 : .45; g.fillStyle = "rgba(255,255,255,.1)"; g.beginPath(); g.arc(jx, jy, 60, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 3; g.stroke();
  let kx = 0, ky = 0; if (joy) { const dx = joy.x - joy.x0, dy = joy.y - joy.y0, l = Math.hypot(dx, dy) || 1, m = Math.min(60, l); kx = dx / l * m; ky = dy / l * m; } g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.arc(jx + kx, jy + ky, 26, 0, 7); g.fill(); g.globalAlpha = 1;
  // Banner
  if (banner) { const al = Math.min(1, banner.t * 2); g.globalAlpha = al; if (banner.big) txt(banner.big, W / 2, H * .3, Math.min(54, H * .13), "#ffe45a"); if (banner.small) txt(banner.small, W / 2, H * .3 + 44, Math.min(22, H * .055)); g.globalAlpha = 1; }
  if (paused) { g.fillStyle = "rgba(10,6,20,.7)"; g.fillRect(0, 0, W, H); txt("Pause", W / 2, H * .25, 50, "#ffe45a"); for (const b of pauseBtns()) button(b, b.label, b.col); }
  if (mode === "over" || mode === "won") { g.fillStyle = `rgba(10,6,20,${Math.min(.75, overT)})`; g.fillRect(0, 0, W, H); if (overT > .4) { txt(mode === "won" ? "Kiez aufgeräumt!" : "Erwischt!", W / 2, H * .26, Math.min(56, H * .14), mode === "won" ? "#ffe45a" : "#ff5a7a");
    const tm = Math.round(T - startT); txt(`K.O.: ${kills}   Kopftreffer: ${heads}   Zeit: ${Math.floor(tm / 60)}:${String(tm % 60).padStart(2, "0")}`, W / 2, H * .42, Math.min(22, H * .055)); if (mode === "over") txt("Level " + (lvl + 1) + " – nochmal versuchen?", W / 2, H * .52, 18, "rgba(255,255,255,.8)", "center", false); if (overT > .8) for (const b of overBtns()) button(b, b.label, b.col); } }
}
function titleScene() { newLevel(0, true); mode = "title"; banner = null; waveT = 999; pl.yaw = .4; }

// ---------------- Schleife
let last = performance.now();
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); render(); requestAnimationFrame(loop); }
titleScene(); requestAnimationFrame(loop);
// Test-Haken
window.__sh = { shot(v) { shotMode = v; flash = 1; kick = .6; }, get st() { return { say: bubble && bubble.who === "c" ? bubble.txt : null, mode, lvl, wave, waveT, hp: pl && pl.hp, x: pl && pl.x, z: pl && pl.z, gun, ammo: JSON.parse(JSON.stringify(ammo, (k, v) => v === Infinity ? -1 : v)), kills, enemies: enemies.filter(e => !e.dead && e.wait <= 0).map(e => ({ x: e.x, z: e.z, h: e.h, st: e.st, hp: e.hp, boss: e.boss })) }; }, set god(v) { god = v; }, step(n, dt = .033) { for (let i = 0; i < n; i++) update(dt); }, duck(v) { pl.crouch = v; }, aim(x, y, z) { const dx = x - pl.x, dz = z - pl.z; pl.yaw = Math.atan2(-dx, -dz); pl.pitch = Math.atan2(y - pl.eye, Math.hypot(dx, dz)); cam.position.set(pl.x, pl.eye, pl.z); cam.rotation.set(pl.pitch, pl.yaw, 0); cam.updateMatrixWorld(); }, fire(v) { inp.fire = v; }, move(x, z) { joy = x || z ? { x0: 0, y0: 0, x: x * 60, y: z * 60 } : null; }, newLevel, swap: switchGun, tap: uiTap, los: (x, z) => los(new THREE.Vector3(pl.x, pl.eye, pl.z), new THREE.Vector3(x, 1.4, z)) };
