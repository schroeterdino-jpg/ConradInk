import * as THREE from "three";
import { tattooTex, faceTex } from "./tex.js";
const grad = (() => { const d = new Uint8Array([60, 140, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
const OUT = new THREE.MeshBasicMaterial({ color: 0x0a0a10, side: THREE.BackSide });
// Comic-Umriss: gleiche Form etwas größer, nur Rückseiten schwarz
export function outline(mesh, k = 1.06) { const o = new THREE.Mesh(mesh.geometry, OUT); o.scale.setScalar(k); mesh.add(o); return mesh; }
const M = (geo, mat, ol = 1.07) => outline(new THREE.Mesh(geo, mat), ol);
// ---------- Gegner: Kiez-Gangster (Comic)
export function makeThug(kind = "thug") { const g = new THREE.Group();
  const hoodie = kind === "toni" ? 0xff5ab0 : kind === "amt" ? 0x4a6a9a : [0x3a3a48, 0x2a4a3a, 0x5a2a2a][Math.random() * 3 | 0];
  const legs = new THREE.Group(); for (const s of [-1, 1]) { const l = M(new THREE.CapsuleGeometry(.13, .55, 4, 8), toon(kind === "toni" ? 0xf0f0f0 : 0x22222a)); l.position.set(s * .15, .45, 0); legs.add(l); const sh = M(new THREE.BoxGeometry(.2, .12, .34), toon(0x111111)); sh.position.set(s * .15, .06, .06); legs.add(sh); } g.add(legs); g.userData.legs = legs.children;
  const body = M(new THREE.CapsuleGeometry(.3, .45, 6, 12), toon(hoodie)); body.position.y = 1.2; body.scale.set(1, 1, .75); g.add(body);
  const head = M(new THREE.SphereGeometry(.27, 24, 16), toon(0xffffff, { map: faceTex(kind) })); head.position.y = 1.82; head.rotation.y = -Math.PI / 2; g.add(head);
  if (kind === "thug") { const cap = M(new THREE.SphereGeometry(.28, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xd0202e)); cap.position.y = 1.86; g.add(cap); const brim = M(new THREE.BoxGeometry(.34, .03, .26), toon(0xd0202e)); brim.position.set(0, 1.9, .3); g.add(brim); }
  if (kind === "toni") { const hair = M(new THREE.SphereGeometry(.285, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.2), toon(0x151515)); hair.position.set(0, 1.86, -.03); g.add(hair); const gl = M(new THREE.BoxGeometry(.4, .07, .06), toon(0x0a0a0a)); gl.position.set(0, 1.86, .24); g.add(gl); const ch = new THREE.Mesh(new THREE.TorusGeometry(.17, .025, 6, 20, Math.PI), toon(0xffd23a, { emissive: 0x443300 })); ch.position.set(0, 1.5, .2); ch.rotation.set(Math.PI * .55, 0, Math.PI); g.add(ch); }
  if (kind === "amt") { const cap = M(new THREE.CylinderGeometry(.26, .28, .18, 16), toon(0x2a3a5a)); cap.position.y = 2.02; g.add(cap); }
  // Arme + Pistole
  const arm = new THREE.Group(); arm.position.set(.32, 1.45, 0); const a1 = M(new THREE.CapsuleGeometry(.1, .4, 4, 8), toon(hoodie)); a1.rotation.x = -Math.PI / 2.2; a1.position.z = .22; arm.add(a1);
  const gun = makePistolSmall(); gun.position.set(0, .02, .55); arm.add(gun); g.add(arm); g.userData.arm = arm; g.userData.gun = gun;
  const arm2 = M(new THREE.CapsuleGeometry(.1, .4, 4, 8), toon(hoodie)); arm2.position.set(-.34, 1.2, 0); arm2.rotation.z = .15; g.add(arm2);
  g.traverse(o => { if (o.isMesh && o.material !== OUT) o.castShadow = true; });
  return g; }
function makePistolSmall() { const g = new THREE.Group(); const b = M(new THREE.BoxGeometry(.06, .08, .26), toon(0x1a1a1e), 1.12); g.add(b); const h = M(new THREE.BoxGeometry(.06, .14, .07), toon(0x2a2018), 1.12); h.position.set(0, -.08, -.08); h.rotation.x = .3; g.add(h); return g; }
// ---------- Erste-Person: Conrads tätowierter Arm mit Pistole
export function makeViewGun() { const g = new THREE.Group(); const tt = tattooTex(), skin = toon(0xd89a74), skinT = toon(0xffffff, { map: tt });
  const C = (r, len, A, B, mat, ol = 1.08) => { const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B), L = Math.max(.001, a.distanceTo(b) - 2 * r); const m = outline(new THREE.Mesh(new THREE.CapsuleGeometry(r, L, 6, 12), mat), ol); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(m); return m; };
  const limb = (r0, r1, A, B, mat) => { const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B), L = a.distanceTo(b); const m = outline(new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 24), mat), 1.04); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(m); return m; };
  // ---- Pistole (Lauf zeigt nach -Z)
  const P = new THREE.Group(); g.add(P); g.userData.pistol = P;
  const metal = toon(0x30323a), dark = toon(0x16171c), add = (geo, mat, x, y, z, rx = 0, ol = 1.04) => { const m = outline(new THREE.Mesh(geo, mat), ol); m.position.set(x, y, z); m.rotation.x = rx; P.add(m); return m; };
  const slide = add(new THREE.BoxGeometry(.062, .07, .3), metal, 0, .035, -.1);
  add(new THREE.BoxGeometry(.058, .045, .27), dark, 0, -.02, -.085);
  for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(.064, .05, .007), dark); r.position.set(0, .04, .0 + i * .013); P.add(r); }
  const sight = new THREE.Mesh(new THREE.BoxGeometry(.012, .018, .016), toon(0xffe45a, { emissive: 0x887700 })); sight.position.set(0, .078, -.24); P.add(sight);
  for (const x of [-.014, .014]) { const rs = new THREE.Mesh(new THREE.BoxGeometry(.01, .016, .012), toon(0xffffff, { emissive: 0x666666 })); rs.position.set(x, .077, .035); P.add(rs); }
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, .01, 12), toon(0x050505)); muzzle.rotation.x = Math.PI / 2; muzzle.position.set(0, .035, -.252); P.add(muzzle);
  add(new THREE.BoxGeometry(.056, .15, .072), toon(0x2a1c14), 0, -.115, .03, .25);
  const guard = outline(new THREE.Mesh(new THREE.TorusGeometry(.032, .007, 6, 16, Math.PI), dark), 1.1); guard.rotation.set(0, Math.PI / 2, Math.PI); guard.position.set(0, -.045, -.055); P.add(guard);
  // ---- Hand: Handrücken rechts außen, Finger um den Griff
  const palm = outline(new THREE.Mesh(new THREE.SphereGeometry(.06, 20, 14), skinT), 1.06); palm.scale.set(.7, 1.05, .95); palm.position.set(.035, -.1, .045); palm.rotation.x = .25; g.add(palm);
  // drei Finger vorn um den Griff (von rechts nach links gekrümmt)
  for (let i = 0; i < 3; i++) { const y = -.085 - i * .032, z = -.01 + i * .009;
    C(.016, 0, [.05, y, z + .015], [.022, y, z - .014], skin); C(.015, 0, [.022, y, z - .014], [-.022, y - .004, z - .012], skin); C(.014, 0, [-.022, y - .004, z - .012], [-.04, y - .006, z + .01], skin); }
  // Zeigefinger am Abzug
  C(.016, 0, [.05, -.05, -.015], [.035, -.048, -.065], skin); C(.014, 0, [.035, -.048, -.065], [.01, -.052, -.075], skin);
  // Daumen auf der linken Seite nach vorn
  C(.019, 0, [.0, -.06, .07], [-.04, -.03, .03], skin); C(.016, 0, [-.04, -.03, .03], [-.043, -.018, -.02], skin);
  // Fingerknöchel-Linien
  // Handgelenk + Unterarm (tätowiert) + Ärmel
  limb(.048, .055, [.04, -.125, .085], [.14, -.24, .2], skinT);
  limb(.055, .066, [.14, -.24, .2], [.27, -.38, .31], skinT);
  limb(.08, .085, [.26, -.37, .3], [.34, -.46, .37], toon(0x141418));
  g.traverse(o => { if (o.isMesh) { o.renderOrder = 10; o.frustumCulled = false; } });
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: flashTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); flash.position.set(0, .035, -.4); flash.visible = false; g.add(flash); g.userData.flash = flash;
  return g; }
function flashTex() { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d"); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,230,1)"); gr.addColorStop(.3, "rgba(255,200,60,.95)"); gr.addColorStop(1, "rgba(255,80,0,0)"); g.fillStyle = gr; g.beginPath(); for (let k = 0; k < 16; k++) { const r = k % 2 ? 26 : 64, a = k * Math.PI / 8; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
