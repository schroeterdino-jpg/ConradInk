// Prozedurale Texturen (Canvas) – kein Download nötig
import * as THREE from "three";
export function canvasTex(w, h, draw, rep) { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d"); draw(g, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
const rnd = (a => () => (a = (a * 16807) % 2147483647) / 2147483647)(12345);
export const brickTex = (rep) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#4a2a26"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 32 - 32; x < w; x += 64) { const k = rnd(); g.fillStyle = `rgb(${120 + k * 40 | 0},${52 + k * 20 | 0},${40 + k * 14 | 0})`; g.fillRect(x + 3, y + 3, 58, 26); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x + 3, y + 22, 58, 7); }
  // Graffiti
  g.save(); g.globalAlpha = .85; g.font = "bold 70px Arial Black"; g.lineWidth = 10; g.strokeStyle = "#111"; g.fillStyle = "#3ae08a"; g.translate(60, 330); g.rotate(-.12); g.strokeText("KIEZ", 0, 0); g.fillText("KIEZ", 0, 0); g.restore();
  g.fillStyle = "rgba(0,0,0,.25)"; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(rnd() * w, rnd() * h, rnd() * 18, 0, 7); g.fill(); } }, rep);
export const asphaltTex = (rep) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#26262c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const k = rnd(); g.fillStyle = `rgba(${k > .5 ? 255 : 0},${k > .5 ? 255 : 0},${k > .5 ? 255 : 0},${.04 + rnd() * .06})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  g.fillStyle = "rgba(90,120,200,.12)"; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 40 + rnd() * 60, 14 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); } }, rep);
export const tattooTex = () => canvasTex(512, 256, (g, w, h) => { g.fillStyle = "#e6b893"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#1e2a3a"; g.fillStyle = "#1e2a3a"; g.lineWidth = 6; g.lineCap = "round";
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 60, 0); g.bezierCurveTo(i * 60 + 40, 60, i * 60 - 30, 160, i * 60 + 20, 256); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = 40 + i * 85, y = 70 + (i % 2) * 110; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
  g.fillStyle = "#c8202e"; for (const [x, y] of [[150, 128], [380, 70]]) { g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.strokeStyle = "#1e2a3a"; g.lineWidth = 4; g.stroke(); g.beginPath(); g.arc(x, y, 12, 0, 5); g.stroke(); }
  g.fillStyle = "rgba(30,42,58,.14)"; g.fillRect(0, 0, w, h); });
export const neonTex = (txt, col) => canvasTex(512, 160, (g, w, h) => { g.fillStyle = "#0c0814"; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 8; g.shadowColor = col; g.shadowBlur = 30; g.strokeRect(14, 14, w - 28, h - 28); g.font = "900 92px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(txt, w / 2, h / 2 + 4); g.shadowBlur = 0; g.fillStyle = "#fff"; g.globalAlpha = .55; g.fillText(txt, w / 2, h / 2 + 4); });
export const faceTex = (kind) => canvasTex(256, 256, (g, w, h) => { const skin = kind === "toni" ? "#d8a070" : "#e8b896"; g.fillStyle = skin; g.fillRect(0, 0, w, h);
  // Gesicht vorne (Mitte der Textur = vorne)
  const cx = 128; g.fillStyle = "#fff"; for (const d of [-26, 26]) { g.beginPath(); g.ellipse(cx + d, 118, 16, 13, 0, 0, 7); g.fill(); } g.fillStyle = "#1a1a1a"; for (const d of [-22, 22]) { g.beginPath(); g.arc(cx + d, 120, 7, 0, 7); g.fill(); }
  g.strokeStyle = "#2a1a12"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(cx - 46, 92); g.lineTo(cx - 10, 104); g.moveTo(cx + 46, 92); g.lineTo(cx + 10, 104); g.stroke();
  g.fillStyle = "#5a1a1a"; g.beginPath(); g.ellipse(cx, 172, 22, 10, 0, 0, Math.PI); g.fill(); g.fillStyle = "#fff"; g.fillRect(cx - 18, 172, 36, 5);
  g.fillStyle = "rgba(60,40,30,.25)"; g.beginPath(); g.ellipse(cx, 185, 52, 30, 0, 0, Math.PI); g.fill(); });
