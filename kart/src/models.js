// 3D-Modelle: Karts mit Fahrern, Gegenstände
import * as THREE from 'three';
import { T, tattooSkin, tribalBack, backTex, stubble } from './tex.js';

// Fahrer aus Conrads Welt (sp Tempo, ac Beschleunigung, hd Lenkung, wt Gewicht)
export const CH = {
  c: { name: 'CONRAD', kart: ['#1a1a22', '#c81e2c'], shirt: '#16161c', skin: '#e8b896', tat: 1, bald: 1, pierce: 1, back: 'INK', sp: 1, ac: 1, hd: 1, wt: 1.05 },
  o: { name: 'OTTO', kart: ['#4a6a9a', '#e8d020'], shirt: '#4a6a9a', skin: '#f0c8a8', cap: '#2a3a5a', stache: '#5a3a2a', back: 'AMT', sp: .99, ac: .98, hd: 1, wt: 1.1 },
  t: { name: 'TONI', kart: ['#ff5ab0', '#ffd23a'], shirt: '#ff5ab0', skin: '#d8a070', hair: '#141414', shades: 1, chain: 1, back: 'TONI', sp: 1.02, ac: .95, hd: .97, wt: 1.15 },
  n: { name: 'NÖRGLER', kart: ['#c8b48a', '#6a5a4a'], shirt: '#c8b48a', skin: '#f0c8a8', hair: '#8a8a8a', grumpy: 1, back: 'MECKER', sp: .97, ac: 1.05, hd: 1.04, wt: .95 },
  s: { name: 'SPRAYER', kart: ['#3ad06a', '#7a3ab0'], shirt: '#7a3ab0', skin: '#c8906a', capB: '#3ad06a', hood: 1, back: 'TAG', sp: 1, ac: 1.04, hd: 1.03, wt: .9 },
  m: { name: 'MOLLI', kart: ['#e0e4ec', '#3ad0ff'], shirt: '#f4f4f4', skin: '#f4f4f4', gull: 1, back: 'MÖWE', sp: 1.01, ac: 1.02, hd: 1.02, wt: .85 },
};
export const ROSTER = ['c', 'o', 't', 'n', 's', 'm'];

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .45, metalness: .1, ...o });
function add(parent, geo, mat, x, y, z, cast = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; parent.add(m); return m; }

export function makeKart(id) {
  const ch = CH[id];
  const root = new THREE.Group(), tilt = new THREE.Group(); root.add(tilt);
  const c1 = M(ch.kart[0], { metalness: .3, roughness: .3 }), c2 = M(ch.kart[1], { metalness: .3, roughness: .3 }), dark = M(0x1c1c22, { roughness: .85 }), chrome = M(0xe0e0ea, { metalness: .95, roughness: .18 });
  // Wanne
  const sh = new THREE.Shape(); sh.moveTo(-1.5, -2.6); sh.lineTo(1.5, -2.6); sh.quadraticCurveTo(1.95, 0, 1.4, 2.4); sh.quadraticCurveTo(0, 3.1, -1.4, 2.4); sh.quadraticCurveTo(-1.95, 0, -1.5, -2.6);
  const bg = new THREE.ExtrudeGeometry(sh, { depth: .7, bevelEnabled: true, bevelSize: .25, bevelThickness: .25, bevelSegments: 4 }); bg.rotateX(Math.PI / 2);
  add(tilt, bg, c1, 0, 1.15, 0);
  const nose = add(tilt, new THREE.SphereGeometry(1, 20, 12), c2, 0, 1.15, 2.0); nose.scale.set(1.25, .45, 1.1);
  add(tilt, new THREE.BoxGeometry(3.8, .22, .7), c2, 0, .72, 3.0);           // Frontspoiler
  for (const x of [-1.95, 1.95]) add(tilt, new THREE.BoxGeometry(.2, .5, .8), dark, x, .9, 3.0);
  add(tilt, new THREE.BoxGeometry(3.6, .2, .9), c2, 0, 2.25, -2.75);         // Heckflügel
  for (const x of [-1.3, 1.3]) add(tilt, new THREE.BoxGeometry(.18, .8, .4), dark, x, 1.8, -2.65);
  for (const x of [-1.55, 1.55]) { const p = add(tilt, new THREE.CapsuleGeometry(.42, 2.4, 4, 10), c2, x, .95, -.2); p.rotation.x = Math.PI / 2; } // Seitenkästen
  const seat = add(tilt, new THREE.BoxGeometry(1.9, 1.7, .45), dark, 0, 1.95, -1.15); seat.rotation.x = -.15;
  const exh = []; for (const x of [-.5, .5]) { const e = add(tilt, new THREE.CylinderGeometry(.22, .3, .9, 12), chrome, x, 1.2, -2.95); e.rotation.x = Math.PI / 2; exh.push(e); }
  // Räder
  const wheels = [], front = [];
  const tyreG = (r) => { const g = new THREE.CylinderGeometry(r, r, .75, 24); g.rotateZ(Math.PI / 2); return g; };
  for (const [x, z, r] of [[-1.9, 1.75, .62], [1.9, 1.75, .62], [-2.0, -1.8, .8], [2.0, -1.8, .8]]) {
    const piv = new THREE.Group(); piv.position.set(x, r, z); tilt.add(piv);
    const w = new THREE.Group(); piv.add(w);
    add(w, tyreG(r), dark, 0, 0, 0); const hub = add(w, tyreG(r * .55).scale(1.05, 1, 1), chrome, 0, 0, 0); hub.scale.set(1.04, 1, 1);
    for (let k = 0; k < 3; k++) { const s = add(w, new THREE.BoxGeometry(.8, r * 1.4, .12), M(ch.kart[1]), 0, 0, 0, false); s.rotation.x = k * Math.PI / 3; }
    wheels.push(w); if (z > 0) front.push(piv);
  }
  const sw = add(tilt, new THREE.TorusGeometry(.45, .08, 8, 20), dark, 0, 2.2, .6); sw.rotation.x = -.9;
  // Nummernschild hinten
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .45), new THREE.MeshStandardMaterial({ map: backTex(ch.name, '#111', '#f4f4f4') })); plate.position.set(0, 1.05, -2.92); plate.rotation.y = Math.PI; tilt.add(plate);
  // Fahrer
  const d = new THREE.Group(); d.position.set(0, 1.6, -.4); d.scale.setScalar(1.25); tilt.add(d);
  const skin = M(ch.skin, { roughness: .6 }), shirt = M(ch.shirt, { roughness: .8 });
  if (ch.gull) buildGull(d, ch); else buildPerson(d, ch, skin, shirt);
  // Funken-Partikel (Drift) und Turbo-Flamme
  const sparkMat = new THREE.PointsMaterial({ map: T.spark, color: 0x5ac8ff, size: 1.0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const sp = new THREE.Points(new THREE.BufferGeometry(), sparkMat); sp.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(48 * 3), 3)); sp.frustumCulled = false; sp.visible = false; tilt.add(sp);
  const flame = new THREE.Group(); tilt.add(flame);
  for (const x of [-.5, .5]) { const f = add(flame, new THREE.ConeGeometry(.32, 1.8, 10), new THREE.MeshBasicMaterial({ color: 0xff9a2a, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }), x, 1.2, -4.0, false); f.rotation.x = -Math.PI / 2; const f2 = add(flame, new THREE.ConeGeometry(.18, 1.2, 8), new THREE.MeshBasicMaterial({ color: 0xffffaa, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), x, 1.2, -3.7, false); f2.rotation.x = -Math.PI / 2; }
  flame.visible = false;
  // Schatten-Klecks (billig, für alle Karts)
  const blob = new THREE.Mesh(new THREE.CircleGeometry(2.6, 20), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.scale.set(1, 1.35, 1); blob.position.y = .06; root.add(blob);
  // Stern-Glanz
  const glow = new THREE.Mesh(new THREE.SphereGeometry(3.6, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffe04a, transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false })); glow.position.y = 2; glow.visible = false; tilt.add(glow);
  root.userData = { tilt, wheels, front, driver: d, sparks: sp, flame, blob, glow, ch };
  return root;
}

function eyes(d, y, z, sep, r, angry) {
  for (const s of [-1, 1]) {
    const w = add(d, new THREE.SphereGeometry(r, 12, 10), M(0xffffff, { roughness: .3 }), s * sep, y, z, false); w.scale.z = .6;
    add(d, new THREE.SphereGeometry(r * .55, 10, 8), M(0x111111, { roughness: .2 }), s * sep, y, z + r * .4, false);
    if (angry) { const b = add(d, new THREE.BoxGeometry(r * 2.2, r * .5, r * .5), M(0x3a2a2a), s * sep, y + r * 1.25, z + .05, false); b.rotation.z = s * .35; }
  }
}
function buildPerson(d, ch, skin, shirt) {
  // Oberkörper
  add(d, new THREE.CapsuleGeometry(.78, .8, 6, 14), shirt, 0, .95, 0);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshStandardMaterial({ map: ch.tat ? tribalBack('') : backTex(ch.back, '#fff', ch.shirt), transparent: !ch.tat }));
  back.position.set(0, 1.05, -.79); back.rotation.y = Math.PI; d.add(back);
  if (ch.tat) { const b2 = back.clone(); b2.position.z = .79; b2.rotation.y = 0; b2.scale.setScalar(.7); b2.position.y = 1.1; d.add(b2); }
  if (ch.hood) { const h = add(d, new THREE.TorusGeometry(.55, .22, 8, 16), shirt, 0, 1.85, -.35); h.rotation.x = 1.2; }
  if (ch.chain) { const c = add(d, new THREE.TorusGeometry(.42, .07, 6, 20), M(0xffd23a, { metalness: 1, roughness: .2 }), 0, 1.6, .38); c.rotation.x = 1.25; add(d, new THREE.SphereGeometry(.16, 10, 8), M(0xffd23a, { metalness: 1, roughness: .2 }), 0, 1.28, .72); }
  // Arme
  const armM = ch.tat ? new THREE.MeshStandardMaterial({ map: tattooSkin(ch.skin), roughness: .6 }) : ch.shirt && !ch.tat ? shirt : skin;
  for (const sd of [-1, 1]) {
    const up = add(d, new THREE.CapsuleGeometry(.24, .55, 4, 10), ch.tat ? M(ch.shirt) : shirt, sd * .82, 1.35, .05); up.rotation.z = -sd * .25;
    const fa = add(d, new THREE.CapsuleGeometry(.21, .75, 4, 10), ch.tat ? armM : (ch.hood || ch.cap ? shirt : skin), sd * .7, 1.0, .55); fa.rotation.x = -1.2; fa.rotation.z = -sd * .35;
    add(d, new THREE.SphereGeometry(.23, 10, 8), skin, sd * .5, .78, 1.0);
  }
  // Kopf
  const headM = ch.bald ? new THREE.MeshStandardMaterial({ map: stubble(ch.skin), roughness: .5 }) : skin;
  const head = add(d, new THREE.SphereGeometry(.75, 28, 20), headM, 0, 2.3, .05); head.scale.set(1, 1.08, 1); head.rotation.y = -Math.PI / 2;
  for (const s of [-1, 1]) add(d, new THREE.SphereGeometry(.17, 10, 8), skin, s * .74, 2.25, 0);
  add(d, new THREE.SphereGeometry(.16, 10, 8), skin, 0, 2.2, .78);
  eyes(d, 2.42, .62, .27, .15, ch.grumpy || ch.tat);
  const mouth = add(d, new THREE.TorusGeometry(.2, .045, 6, 12, Math.PI), M(0x5a2a2a), 0, 1.98, .7, false); mouth.rotation.z = ch.grumpy ? 0 : Math.PI;
  if (ch.pierce) { const r = add(d, new THREE.TorusGeometry(.08, .025, 6, 10), M(0xdddddd, { metalness: 1, roughness: .1 }), .42, 2.66, .62, false); r.rotation.y = .6; }
  if (ch.hair) { const h = add(d, new THREE.SphereGeometry(.79, 20, 12, 0, Math.PI * 2, 0, Math.PI * .42), M(ch.hair, { roughness: .35 }), 0, 2.36, -.04); h.rotation.x = -.25; if (ch.grumpy) { h.scale.set(1, .6, 1); h.position.y = 2.2; } }
  if (ch.shades) { const m = M(0x0a0a0a, { roughness: .1, metalness: .6 }); for (const s of [-1, 1]) { const l = add(d, new THREE.BoxGeometry(.42, .26, .08), m, s * .27, 2.43, .74, false); } add(d, new THREE.BoxGeometry(1.4, .06, .06), m, 0, 2.5, .72, false); }
  if (ch.stache) { const s = add(d, new THREE.CapsuleGeometry(.09, .5, 4, 8), M(ch.stache), 0, 2.1, .76, false); s.rotation.z = Math.PI / 2; }
  if (ch.cap) { const c = add(d, new THREE.CylinderGeometry(.72, .8, .5, 20), M(ch.cap), 0, 2.95, 0); add(d, new THREE.BoxGeometry(1.1, .08, .55), M(0x1a1a22), 0, 2.72, .75); add(d, new THREE.SphereGeometry(.13, 10, 8), M(0xe8d020, { metalness: .8 }), 0, 3.0, .74, false); }
  if (ch.capB) { add(d, new THREE.SphereGeometry(.78, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(ch.capB), 0, 2.45, 0); add(d, new THREE.BoxGeometry(1.0, .08, .7), M(ch.capB), 0, 2.48, -.95); }
}
function buildGull(d, ch) {
  const white = M(0xf8f8f8, { roughness: .7 }), grey = M(0x9aa0b0, { roughness: .7 }), yel = M(0xffc82a, { roughness: .4 });
  const b = add(d, new THREE.SphereGeometry(.95, 20, 14), white, 0, 1.1, 0); b.scale.set(1, 1.15, 1.1);
  for (const sd of [-1, 1]) { const w = add(d, new THREE.SphereGeometry(.7, 14, 10), grey, sd * .95, 1.2, -.1); w.scale.set(.35, .8, 1.3); w.rotation.z = -sd * .5; }
  const h = add(d, new THREE.SphereGeometry(.68, 22, 16), white, 0, 2.35, .15);
  const beak = add(d, new THREE.ConeGeometry(.2, .9, 10), yel, 0, 2.25, .95); beak.rotation.x = Math.PI / 2;
  add(d, new THREE.SphereGeometry(.07, 8, 6), M(0xe0202e), 0, 2.15, 1.2, false);
  eyes(d, 2.5, .55, .26, .14, true);
  for (let i = 0; i < 3; i++) { const t = add(d, new THREE.BoxGeometry(.25, .08, .7), grey, (i - 1) * .22, .8, -1.1); t.rotation.x = -.4; }
}

// ---------- Gegenstände ----------
const blackGloss = new THREE.MeshPhysicalMaterial({ color: 0x0c0c14, roughness: .08, clearcoat: 1, metalness: .2 });
export function itemMesh(kind) {
  const g = new THREE.Group();
  if (kind === 'klecks') {
    const s = add(g, new THREE.SphereGeometry(1.0, 20, 14), blackGloss, 0, 1, 0); s.scale.set(1, .85, 1);
    for (let i = 0; i < 5; i++) { const a = i * 1.25; add(g, new THREE.SphereGeometry(.38, 10, 8), blackGloss, Math.cos(a) * .9, .6 + (i % 2) * .5, Math.sin(a) * .9); }
    add(g, new THREE.SphereGeometry(.22, 8, 6), M(0xffffff, { emissive: 0xffffff, emissiveIntensity: .5 }), -.35, 1.5, .5, false);
  } else if (kind === 'nadel') {
    const red = M(0xe0202e, { metalness: .4, roughness: .25, emissive: 0x500000 });
    const b = add(g, new THREE.CylinderGeometry(.5, .5, 1.6, 14), red, 0, 1.1, -.2); b.rotation.x = Math.PI / 2;
    const n = add(g, new THREE.ConeGeometry(.3, 1.6, 12), M(0xdddde8, { metalness: 1, roughness: .15 }), 0, 1.1, 1.3); n.rotation.x = Math.PI / 2;
    const c = add(g, new THREE.TorusGeometry(.55, .12, 8, 16), M(0x222222), 0, 1.1, .5);
    const gl = add(g, new THREE.SphereGeometry(1.3, 14, 10), new THREE.MeshBasicMaterial({ color: 0xff4040, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 1.1, .2, false);
  } else if (kind === 'pfuetze') {
    const sh = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = 1.7 + Math.sin(a * 5) * .3 + Math.sin(a * 3 + 1) * .2; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const p = add(g, new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }), blackGloss, 0, .12, 0, false); p.rotation.x = -Math.PI / 2;
    add(g, new THREE.SphereGeometry(.5, 12, 8), blackGloss, .3, .25, -.2).scale.set(1, .5, 1);
    const st = add(g, new THREE.BoxGeometry(.25, 1.2, .25), M(0xffd23a), 0, .8, 0); st.visible = false;
  } else if (kind === 'kaffee') {
    add(g, new THREE.CylinderGeometry(.6, .45, 1.3, 16), M(0xffffff), 0, .9, 0); add(g, new THREE.CylinderGeometry(.66, .66, .2, 16), M(0xe0202e), 0, 1.6, 0);
  }
  return g;
}
export function makeBoxMesh() {
  const g = new THREE.Group();
  const cube = add(g, new THREE.BoxGeometry(2.0, 2.0, 2.0), new THREE.MeshPhysicalMaterial({ map: T.box, transparent: true, opacity: .85, roughness: .1, clearcoat: 1, emissive: 0x442255, emissiveIntensity: .35 }), 0, 2.4, 0);
  g.userData.cube = cube; return g;
}
export function makeCoinMesh() {
  const g = new THREE.Group();
  const c = add(g, new THREE.CylinderGeometry(.75, .75, .22, 22), M(0xffcf2a, { metalness: .9, roughness: .25, emissive: 0x6a4a00 }), 0, 1.5, 0); c.rotation.z = Math.PI / 2;
  g.userData.c = c; return g;
}
