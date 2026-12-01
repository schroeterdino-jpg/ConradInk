// Texturen, alle aus Canvas gezeichnet (keine Dateien nötig)
import * as THREE from 'three';

export function tex(w, h, f, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (rep) t.repeat.set(rep[0], rep[1]); return t;
}
let seed = 7; export const srnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const noise = (g, w, h, cols, n, s) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(srnd() * w, srnd() * h, s, s); } };

export const T = {};
export function makeTextures() {
  T.asphalt = tex(256, 256, (g, w, h) => { g.fillStyle = '#5b5d66'; g.fillRect(0, 0, w, h); noise(g, w, h, ['#4c4e57', '#6a6c75', '#55575f', '#73757e'], 5000, 2); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(w / 2 - 3, 0, 6, h * .5); });
  T.asphaltN = tex(256, 256, (g, w, h) => { g.fillStyle = '#2c2c38'; g.fillRect(0, 0, w, h); noise(g, w, h, ['#24242e', '#383846', '#30303c', '#44445a'], 5000, 2); g.fillStyle = 'rgba(255,230,120,.8)'; g.fillRect(w / 2 - 3, 0, 6, h * .5);
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,80,200,.10)'; g.beginPath(); g.ellipse(srnd() * w, srnd() * h, 30, 12, 0, 0, 7); g.fill(); } });
  T.cobble = tex(256, 256, (g, w, h) => { g.fillStyle = '#6a625a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const ox = (y % 2) * 8; g.fillStyle = `hsl(${25 + srnd() * 15},${8 + srnd() * 10}%,${42 + srnd() * 16}%)`; g.beginPath(); g.roundRect(x * 16 + ox + 1, y * 16 + 1, 14, 14, 4); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(w / 2 - 3, 0, 6, h * .5); });
  T.planks = tex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(28,${35 + srnd() * 15}%,${30 + srnd() * 12}%)`; g.fillRect(0, i * 32, w, 31); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 32 + 30, w, 2); for (let k = 0; k < 3; k++) { g.fillStyle = '#222'; g.fillRect(srnd() * w, i * 32 + 14, 3, 3); } } });
  T.grass = tex(256, 256, (g, w, h) => { g.fillStyle = '#5fae3c'; g.fillRect(0, 0, w, h); noise(g, w, h, ['#56a334', '#6bbb44', '#4f962f', '#78c450'], 6000, 3);
    for (let i = 0; i < 18; i++) { g.fillStyle = ['#fff', '#ffd23a', '#ff6a8a'][i % 3]; g.beginPath(); g.arc(srnd() * w, srnd() * h, 2.2, 0, 7); g.fill(); } });
  T.pave = tex(256, 256, (g, w, h) => { g.fillStyle = '#4a4a56'; g.fillRect(0, 0, w, h); g.strokeStyle = '#33333e'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } noise(g, w, h, ['#55556a', '#3e3e4a'], 1500, 2); });
  T.sand = tex(256, 256, (g, w, h) => { g.fillStyle = '#d8c08a'; g.fillRect(0, 0, w, h); noise(g, w, h, ['#c8ae78', '#e4d09c', '#bfa06a'], 6000, 2); });
  T.curb = tex(64, 16, (g) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff' : '#e0202e'; g.fillRect(i * 16, 0, 16, 16); } });
  T.curbN = tex(64, 16, (g) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#ffd23a' : '#222'; g.fillRect(i * 16, 0, 16, 16); } });
  T.pad = tex(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff9a1a'); gr.addColorStop(1, '#ffe24a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let k = 0; k < 3; k++) { const y = 30 + k * 80; g.beginPath(); g.moveTo(16, y + 50); g.lineTo(64, y); g.lineTo(112, y + 50); g.lineTo(112, y + 74); g.lineTo(64, y + 24); g.lineTo(16, y + 74); g.fill(); } });
  T.box = tex(128, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ff5ab0'); gr.addColorStop(.5, '#ffd23a'); gr.addColorStop(1, '#3ac8ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(6, 6, w - 12, h - 12); g.fillStyle = '#fff'; g.strokeStyle = '#2a1a3a'; g.lineWidth = 8; g.font = 'bold 96px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('?', 64, 70); g.fillText('?', 64, 70); });
  T.check = tex(64, 16, (g) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 4, y * 4, 4, 4); } });
  T.spark = tex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(.35, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  T.water = tex(256, 256, (g, w, h) => { g.fillStyle = '#2a6aa0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${200 + srnd() * 55},${200 + srnd() * 55},255,${.15 + srnd() * .3})`; g.lineWidth = 2; const x = srnd() * w, y = srnd() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - 4, x + 16, y); g.stroke(); } });
  T.brick = tex(256, 256, (g, w, h) => { g.fillStyle = '#7a3a2a'; g.fillRect(0, 0, w, h); for (let y = 0; y < 32; y++) for (let x = 0; x < 9; x++) { g.fillStyle = `hsl(${10 + srnd() * 10},${40 + srnd() * 15}%,${28 + srnd() * 12}%)`; g.fillRect(x * 32 - (y % 2) * 16 + 1, y * 8 + 1, 30, 6); } });
  T.stars = tex(512, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${srnd()})`; g.fillRect(srnd() * w, srnd() * h, 1.4, 1.4); } });
}

// Hauswand mit Fenstern (Nacht: leuchtend)
export function facade(col, night, sign) {
  return tex(256, 256, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h); noise(g, w, h, ['rgba(0,0,0,.08)', 'rgba(255,255,255,.05)'], 1500, 3);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const lit = night ? srnd() < .55 : false;
      g.fillStyle = lit ? ['#ffd88a', '#ffb0e0', '#9ae0ff'][(x + y) % 3] : night ? '#1a1a28' : '#3a5a7a';
      g.fillRect(18 + x * 60, 16 + y * 60, 36, 40); g.fillStyle = 'rgba(255,255,255,.25)'; if (!night) g.fillRect(20 + x * 60, 18 + y * 60, 10, 36);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(14 + x * 60, 56 + y * 60, 44, 4);
    }
  });
}
export function signTex(text, fg, bg) {
  const t = tex(512, 128, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.font = '900 78px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = fg; g.shadowBlur = 24; g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 4); g.shadowBlur = 0; g.fillStyle = '#fff'; g.globalAlpha = .6; g.fillText(text, w / 2, h / 2 + 4);
  }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
// Tätowierte Haut für Arme
export function tattooSkin(skin) {
  return tex(128, 128, (g, w, h) => {
    g.fillStyle = skin; g.fillRect(0, 0, w, h); g.strokeStyle = '#1e2a3a'; g.fillStyle = '#1e2a3a'; g.lineWidth = 4;
    for (let i = 0; i < 6; i++) { const x = srnd() * w, y = srnd() * h; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 20, y - 20, x + 30, y + 20, x + 50, y); g.stroke(); }
    for (let i = 0; i < 4; i++) { const x = srnd() * w, y = srnd() * h; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 2.513 - 1.57; g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); } g.closePath(); g.fill(); }
    g.fillStyle = '#c81e2c'; g.beginPath(); g.arc(60, 70, 8, 0, 7); g.fill();
  });
}
export function tribalBack(txt) {
  const t = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#16161c'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f4f4';
    g.save(); g.translate(128, 110);
    for (const sd of [-1, 1]) { g.save(); g.scale(sd, 1); g.beginPath(); g.moveTo(0, -60); g.bezierCurveTo(30, -50, 70, -60, 100, -20); g.bezierCurveTo(70, -35, 45, -25, 30, -5); g.bezierCurveTo(55, 0, 80, 20, 90, 50); g.bezierCurveTo(60, 25, 35, 20, 12, 30); g.bezierCurveTo(10, 50, 0, 70, 0, 80); g.closePath(); g.fill(); g.restore(); }
    g.restore();
    if (txt) { g.font = '900 34px Arial Black, Arial'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(txt, 128, 238); }
  }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export function backTex(txt, col, bg) {
  const t = tex(256, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.font = '900 52px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(txt, w / 2, h / 2 + 3); });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
// Kopf-Textur: Stoppel-Glatze
export function stubble(skin) {
  return tex(128, 64, (g, w, h) => { g.fillStyle = skin; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const y = srnd() * h * .55; g.fillStyle = 'rgba(40,30,30,.35)'; g.fillRect(srnd() * w, y, 1, 1); } });
}
