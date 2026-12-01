// Strecken: Daten + Aufbau der 3D-Welt
import * as THREE from 'three';
import { T, tex, facade, signTex, srnd } from './tex.js';
import { makeBoxMesh, makeCoinMesh } from './models.js';

const V = (x, z, y = 0) => new THREE.Vector3(x, y, z);
export const TRACKS = [
  { name: 'Stadtpark', sub: 'Sonniger Tag', theme: 'park', W: 13,
    pts: [V(0, 0), V(160, -20), V(260, 60), V(250, 190, 6), V(140, 230, 10), V(60, 170, 4), V(-40, 240), V(-170, 210), V(-230, 90), V(-160, -20), V(-80, -70)],
    boxes: [.14, .47, .78], pads: [[.09, -5], [.36, 4], [.62, 0]], ramps: [[.56, 0]], coins: [[.04, 6], [.25, -6], [.42, 0], [.7, 6], [.88, -4]] },
  { name: 'Reeperbahn', sub: 'Nachts auf dem Kiez', theme: 'night', W: 12,
    pts: [V(0, 0), V(120, 0), V(240, 0), V(290, 30), V(300, 110), V(260, 150), V(180, 150), V(150, 180), V(150, 250), V(110, 290), V(0, 290), V(-60, 250), V(-60, 160), V(-90, 120), V(-90, 40), V(-50, 0)],
    boxes: [.12, .44, .74], pads: [[.06, 4], [.3, -4], [.58, 0], [.86, 4]], ramps: [], coins: [[.03, -5], [.2, 5], [.38, 0], [.52, -5], [.66, 5], [.92, 0]] },
  { name: 'Hafen', sub: 'Sonnenuntergang', theme: 'harbor', W: 13,
    pts: [V(0, 0), V(150, 0), V(230, 30), V(260, 110), V(230, 190), V(140, 210, 4), V(60, 180, 9), V(0, 200, 6), V(-80, 240), V(-170, 200), V(-190, 110), V(-140, 40), V(-70, 10)],
    water: [[.28, .44], [.68, .80]], boxes: [.12, .5, .84], pads: [[.24, 0], [.66, -4], [.93, 4]], ramps: [[.46, 0]], coins: [[.05, 0], [.32, -6], [.36, 6], [.6, 0], [.74, 0]] },
  { name: 'Fischmarkt', sub: 'Früh am Sonntag', theme: 'market', W: 12,
    pts: [V(0, 0), V(110, -10), V(170, 30), V(160, 100), V(100, 120), V(70, 170), V(110, 220), V(60, 270), V(-30, 260), V(-60, 200), V(-20, 150), V(-80, 110), V(-140, 80), V(-120, 10), V(-60, -10)],
    hall: [.10, .22], boxes: [.08, .36, .62, .86], pads: [[.30, 0], [.55, -4], [.79, 4]], ramps: [[.70, 0]], coins: [[.04, 0], [.15, 5], [.27, -5], [.46, 0], [.92, 0]] },
];
const THEMES = {
  park: { sky: [0x4a8ae8, 0xcfe6ff, 0xeaf4ff], fog: [0xcfe6ff, 250, 950], sun: [0xfff2dc, 2.6, [120, 200, 80]], hemi: [0xbfdcff, 0x5a8a3a, 1.1], road: 'asphalt', curb: 'curb', off: 'grass', ground: 'grass', exp: 1.05 },
  night: { sky: [0x0a0618, 0x2a1448, 0x40205a], fog: [0x1a0e2e, 140, 650], sun: [0xa8b4ff, 1.3, [-60, 160, 40]], hemi: [0x8a7ad0, 0x403060, 1.5], road: 'asphaltN', curb: 'curbN', off: 'pave', ground: 'pave', exp: 1.35, stars: 1 },
  harbor: { sky: [0x3a3a8a, 0xff8a5a, 0xffd08a], fog: [0xf0a080, 220, 900], sun: [0xffb070, 2.4, [-200, 70, 60]], hemi: [0xffc0a0, 0x3a4a6a, .9], road: 'asphalt', curb: 'curb', off: 'pave', ground: 'water', exp: 1.1 },
  market: { sky: [0x7ab0e8, 0xffe8d0, 0xfff4e8], fog: [0xf4e4d4, 140, 700], sun: [0xffe0b0, 2.2, [150, 120, -60]], hemi: [0xe0e8ff, 0x8a7a6a, 1.1], road: 'cobble', curb: 'curb', off: 'pave', ground: 'pave', exp: 1.05 },
};

export const N = 900;
export function computeTrack(td) {
  const curve = new THREE.CatmullRomCurve3(td.pts, true, 'centripetal');
  const L = curve.getLength(), frames = [];
  for (let i = 0; i < N; i++) {
    const u = i / N, p = curve.getPointAt(u), t = curve.getTangentAt(u); t.y = 0; t.normalize();
    frames.push({ p, t, s: new THREE.Vector3(t.z, 0, -t.x), u, water: 0, hall: 0 }); // s zeigt nach links
  }
  for (const [a, b] of td.water || []) for (let i = Math.floor(a * N); i < b * N; i++) frames[i].water = 1;
  if (td.hall) for (let i = Math.floor(td.hall[0] * N); i < td.hall[1] * N; i++) frames[i].hall = 1;
  // Krümmung (für Kurven-Erkennung der Gegner)
  for (let i = 0; i < N; i++) { const a = frames[(i + N - 6) % N].t, b = frames[(i + 6) % N].t; frames[i].k = Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z); }
  return { curve, L, frames, W: td.W, td };
}

export function buildWorld(scene, trk, ctx) {
  const td = trk.td, th = THEMES[td.theme], { frames, W } = trk, grp = new THREE.Group(); scene.add(grp);
  // Himmel
  const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(th.sky[0]) }, b: { value: new THREE.Color(th.sky[1]) }, c: { value: new THREE.Color(th.sky[2]) } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 a,b,c;varying vec3 p;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}void main(){float y=p.y;vec3 col=y>0.?mix(b,a,pow(y,.55)):c;' + (th.stars ? 'vec2 q=floor(p.xz/(p.y+.3)*260.);if(y>.08&&h(q)>.996)col+=vec3(.8);' : '') + 'gl_FragColor=vec4(col,1.);}' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), skyM); sky.renderOrder = -1; grp.add(sky); ctx.sky = sky;
  scene.fog = new THREE.Fog(th.fog[0], th.fog[1], th.fog[2]);
  ctx.sun.color.set(th.sun[0]); ctx.sun.intensity = th.sun[1]; ctx.sunDir = new THREE.Vector3(...th.sun[2]).normalize();
  ctx.hemi.color.set(th.hemi[0]); ctx.hemi.groundColor.set(th.hemi[1]); ctx.hemi.intensity = th.hemi[2]; ctx.R.toneMappingExposure = th.exp; ctx.night = !!th.stars;

  // Streifen entlang der Strecke (nur wo cond(i) wahr)
  function strip(o0, o1, y0, y1, mat, vRep, cond = () => true, cast = false) {
    const pos = [], uv = [], idx = []; let len = 0, n = 0, prevOk = false;
    for (let j = 0; j <= N; j++) {
      const i = j % N, f = frames[i]; if (j) len += f.p.distanceTo(frames[(j - 1) % N].p);
      const ok = cond(i);
      const a = f.p.clone().addScaledVector(f.s, o0), b = f.p.clone().addScaledVector(f.s, o1);
      const Y = (y) => y < -50 ? y + 100 : f.p.y + y; pos.push(a.x, Y(y0), a.z, b.x, Y(y1), b.z); uv.push(0, len / vRep, 1, len / vRep);
      if (j && ok && prevOk) { const k = n * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
      prevOk = ok; n++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = cast; grp.add(m); return m;
  }
  const roadT = T[th.road], mat = (o) => new THREE.MeshStandardMaterial({ roughness: .85, ...o });
  // Hinweis: s zeigt nach links. Streifen von +o (links) nach -o (rechts) damit die Fläche nach oben zeigt
  strip(W, -W, .05, .05, mat({ map: roadT, roughness: th.stars ? .45 : .85, metalness: th.stars ? .2 : 0 }), 26);
  const land = (i) => !frames[i].water, wat = (i) => frames[i].water;
  strip(W + 2.2, W, .15, .15, mat({ map: T[th.curb], roughness: .6 }), 8, land);
  strip(-W, -W - 2.2, .15, .15, mat({ map: T[th.curb], roughness: .6 }), 8, land);
  const offT = T[th.off].clone(); offT.needsUpdate = true; offT.repeat.set(2, 1);
  const RUN = td.theme === 'night' ? 7 : td.theme === 'market' ? 9 : 22;
  strip(W + 2.2 + RUN, W + 2.2, .02, .02, mat({ map: offT }), 10, land);
  strip(-W - 2.2, -W - 2.2 - RUN, .02, .02, mat({ map: offT }), 10, land);
  ctx.edge = W + 2.2 + RUN; // äußere Grenze (Mauer)
  // Böschung bis zum Boden
  const gy = td.theme === 'harbor' ? -4 : -.4;
  const skirtM = mat({ color: td.theme === 'harbor' ? 0x8a8a92 : td.theme === 'park' ? 0x6a8a3a : 0x55555f, side: THREE.DoubleSide });
  strip(W + 2.2 + RUN + 12, W + 2.2 + RUN, gy - 100, .02, skirtM, 10, land);
  strip(-W - 2.2 - RUN, -W - 2.2 - RUN - 12, .02, gy - 100, skirtM, 10, land);
  // Wasser-Abschnitt: Kaimauer direkt an der Straße
  if (td.water) { const qm = mat({ color: 0x9a9aa4, side: THREE.DoubleSide }); strip(W + .6, W, -6, .05, qm, 6, wat); strip(-W, -W - .6, .05, -6, qm, 6, wat);
    const ed = mat({ color: 0xffd23a }); strip(W + .7, W, .3, .3, ed, 6, wat); strip(-W, -W - .7, .3, .3, ed, 6, wat); }
  // Boden
  const gT = (th.ground === 'water' ? T.water : T[th.ground]).clone(); gT.needsUpdate = true; gT.repeat.set(th.ground === 'grass' ? 60 : 40, th.ground === 'grass' ? 60 : 40);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600), th.ground === 'water' ? new THREE.MeshStandardMaterial({ map: gT, color: 0xc0d0ff, roughness: .15, metalness: .4 }) : mat({ map: gT, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = gy; ground.receiveShadow = true; grp.add(ground); ctx.ground = ground; ctx.groundY = gy; ctx.waterTex = th.ground === 'water' ? gT : null;

  // Start/Ziel
  {
    const f = frames[0], g = new THREE.Group();
    const c1 = mat({ color: td.theme === 'night' ? 0x1a1a22 : 0xc81e2c }), white = mat({ color: 0xffffff });
    for (const sd of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.6, 13, 1.6), c1); c.position.set(sd * (W + 2.6), 6.5, 0); c.castShadow = true; g.add(c); }
    const sT = signTex('KIEZ-KART', td.theme === 'night' ? '#ff4ad0' : '#ffffff', td.theme === 'night' ? '#1a1a22' : '#c81e2c');
    const ban = new THREE.Mesh(new THREE.BoxGeometry(2 * W + 7, 3.4, .8), [white, white, white, white, new THREE.MeshBasicMaterial({ map: sT }), new THREE.MeshBasicMaterial({ map: sT })]); ban.position.y = 12.5; g.add(ban);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, 3), mat({ map: T.check })); line.rotation.x = -Math.PI / 2; line.position.y = .09; g.add(line);
    g.position.copy(f.p); g.lookAt(f.p.clone().add(f.t)); grp.add(g);
    // Startplätze-Markierungen
  }
  // Turbo-Felder
  ctx.pads = [];
  for (const [u, lat] of td.pads) {
    const i = Math.round(u * N) % N, f = frames[i];
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(6, 10), new THREE.MeshStandardMaterial({ map: T.pad.clone(), emissive: 0xff8a00, emissiveIntensity: .7 }));
    pad.material.map.needsUpdate = true; pad.position.copy(f.p).addScaledVector(f.s, lat); pad.position.y += .1; pad.rotation.order = 'YXZ'; pad.rotation.y = Math.atan2(f.t.x, f.t.z); pad.rotation.x = -Math.PI / 2; grp.add(pad);
    ctx.pads.push({ i, lat, mesh: pad });
  }
  // Schanzen
  ctx.ramps = [];
  for (const [u, lat] of td.ramps) {
    const i = Math.round(u * N) % N, f = frames[i];
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(9, 0); sh.lineTo(9, 2.4); sh.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 10, bevelEnabled: false }); geo.translate(-9, 0, -5); geo.rotateY(-Math.PI / 2);
    const rm = new THREE.Mesh(geo, [mat({ color: 0xff8a1a }), mat({ map: tex(64, 64, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#111' : '#ffd23a'; g.beginPath(); g.moveTo(k * 16 - 64, 64); g.lineTo(k * 16 - 48, 64); g.lineTo(k * 16 + 16, 0); g.lineTo(k * 16, 0); g.fill(); } }) })]);
    rm.position.copy(f.p).addScaledVector(f.s, lat); rm.rotation.y = Math.atan2(f.t.x, f.t.z); rm.castShadow = rm.receiveShadow = true; grp.add(rm);
    ctx.ramps.push({ i, lat, half: 5 });
  }
  // Kisten und Münzen
  ctx.boxes = []; ctx.coins = [];
  for (const u of td.boxes) { const i = Math.round(u * N) % N, f = frames[i]; for (const o of [-.62, -.21, .21, .62]) { const m = makeBoxMesh(); m.position.copy(f.p).addScaledVector(f.s, o * W); grp.add(m); ctx.boxes.push({ pos: m.position.clone(), mesh: m, t: 0 }); } }
  for (const [u, lat] of td.coins) { const i0 = Math.round(u * N); for (let k = 0; k < 5; k++) { const f = frames[(i0 + k * 4) % N]; const m = makeCoinMesh(); m.position.copy(f.p).addScaledVector(f.s, lat); grp.add(m); ctx.coins.push({ pos: m.position.clone(), mesh: m, t: 0 }); } }

  // Platz neben der Strecke prüfen
  const free = (p, r) => { for (let i = 0; i < N; i += 3) { const f = frames[i]; const dx = p.x - f.p.x, dz = p.z - f.p.z; if (dx * dx + dz * dz < r * r) return false; } return true; };
  // ---- Deko je Thema
  if (td.theme === 'park') decoPark(grp, trk, ctx, free);
  if (td.theme === 'night') decoCity(grp, trk, ctx, free);
  if (td.theme === 'harbor') decoHarbor(grp, trk, ctx, free);
  if (td.theme === 'market') decoMarket(grp, trk, ctx, free);
  return grp;
}

function hills(grp, n, r0, col) {
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = r0 + srnd() * 220;
    const h = new THREE.Mesh(new THREE.SphereGeometry(90 + srnd() * 100, 20, 12), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(col[0] + srnd() * .05, col[1], col[2] + srnd() * .1), roughness: 1 }));
    h.scale.y = .45; h.position.set(60 + Math.cos(a) * r, -10, 110 + Math.sin(a) * r); grp.add(h); }
}
function trees(grp, trk, free, n, d0, d1, colH) {
  const { frames, W } = trk;
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.7, 1, 5, 8), new THREE.MeshStandardMaterial({ color: 0x7a4a2a }), n);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(4.2, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: .9 }), n);
  trunks.castShadow = crowns.castShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let k = 0, tries = 0;
  while (k < n && tries++ < 5000) { const f = frames[(srnd() * N) | 0], p = f.p.clone().addScaledVector(f.s, (srnd() < .5 ? -1 : 1) * (W + d0 + srnd() * d1));
    if (!free(p, W + d0 - 2)) continue; const sc = .8 + srnd() * .8; p.y = 0;
    m.compose(new THREE.Vector3(p.x, 2.5 * sc, p.z), q, new THREE.Vector3(sc, sc, sc)); trunks.setMatrixAt(k, m);
    m.compose(new THREE.Vector3(p.x, 7.5 * sc, p.z), q, new THREE.Vector3(sc, sc * 1.15, sc)); crowns.setMatrixAt(k, m); crowns.setColorAt(k, col.setHSL(colH + srnd() * .08, .55, .3 + srnd() * .14)); k++; }
  trunks.count = crowns.count = k; grp.add(trunks, crowns);
}
function decoPark(grp, trk, ctx, free) {
  hills(grp, 28, 560, [.27, .45, .36]);
  trees(grp, trk, free, 170, 26, 90, .25);
  // Reifenstapel an der äußeren Grenze in Kurven
  const tyres = new THREE.InstancedMesh(new THREE.TorusGeometry(.9, .4, 8, 14), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .9 }), 600);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)); let k = 0;
  for (let i = 0; i < N && k < 590; i += 4) { const f = trk.frames[i]; if (Math.abs(f.k) < .05) continue; const side = f.k > 0 ? -1 : 1;
    const p = f.p.clone().addScaledVector(f.s, side * (ctx.edge + .5)); for (let h = 0; h < 2; h++) { m.compose(new THREE.Vector3(p.x, p.y + .4 + h * .8, p.z), q, new THREE.Vector3(1, 1, 1)); tyres.setMatrixAt(k++, m); } }
  tyres.count = k; tyres.castShadow = true; grp.add(tyres);
  // Blumenbeete
  for (let i = 0; i < 30; i++) { const f = trk.frames[(srnd() * N) | 0], p = f.p.clone().addScaledVector(f.s, (srnd() < .5 ? -1 : 1) * (trk.W + 8 + srnd() * 10));
    const b = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 6), new THREE.MeshStandardMaterial({ color: [0xff5a8a, 0xffd23a, 0xffffff, 0xb05aff][i % 4], roughness: .8 })); b.scale.y = .4; b.position.set(p.x, p.y, p.z); grp.add(b); }
}
function decoCity(grp, trk, ctx, free) {
  const { frames, W } = trk, cols = ['#4a3a5a', '#3a2a3a', '#5a4a4a', '#2a3a4a', '#4a4a3a'];
  const facM = cols.map(c => new THREE.MeshStandardMaterial({ map: facade(c, true), emissive: 0xffffff, emissiveMap: null, roughness: .9 }));
  facM.forEach(m => { m.emissiveMap = m.map; m.emissiveIntensity = .55; });
  const roofM = new THREE.MeshStandardMaterial({ color: 0x1a1a22 });
  const signs = [['TATTOO', '#ff4ad0'], ['CONRAD INK', '#3ae0ff'], ['BAR', '#ffd23a'], ['KIEZ', '#ff4a4a'], ['IMBISS', '#7aff5a'], ['HOTEL', '#ff8a2a'], ['KIOSK', '#3ae0ff'], ['CLUB', '#b05aff']];
  let si = 0;
  for (const side of [-1, 1]) for (let i = 0; i < N; i += 11) {
    const f = frames[i], d = 18 + srnd() * 10, h = 18 + srnd() * 34, off = ctx.edge + 1 + d / 2;
    const p = f.p.clone().addScaledVector(f.s, side * off); if (!free(p, ctx.edge + d * .5 - 2)) continue;
    const b = new THREE.Mesh(new THREE.BoxGeometry(17, h, d), [facM[i % 5], facM[(i + 1) % 5], roofM, roofM, facM[(i + 2) % 5], facM[(i + 3) % 5]]);
    const tx = facM[0].map; b.position.set(p.x, h / 2 - .4, p.z); b.rotation.y = Math.atan2(f.t.x, f.t.z); b.castShadow = false; b.receiveShadow = true; grp.add(b);
    if (i % 2 === 0) { const [t, c] = signs[si++ % signs.length]; const s = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: signTex(t, c, '#0a0a12'), toneMapped: false }));
      s.position.copy(f.p).addScaledVector(f.s, side * (ctx.edge + .9)); s.position.y = 7 + srnd() * 6; s.rotation.y = Math.atan2(f.t.x, f.t.z) + (side > 0 ? Math.PI / 2 : -Math.PI / 2); grp.add(s); }
  }
  // Laternen
  const poleM = new THREE.MeshStandardMaterial({ color: 0x222230 }), lampM = new THREE.MeshBasicMaterial({ color: 0xffe0a0 });
  for (let i = 0; i < N; i += 30) for (const side of [-1, 1]) { const f = frames[(i + (side > 0 ? 15 : 0)) % N], p = f.p.clone().addScaledVector(f.s, side * (ctx.edge + .6));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.2, .25, 9, 6), poleM); pole.position.set(p.x, p.y + 4.5, p.z); grp.add(pole);
    const l = new THREE.Mesh(new THREE.SphereGeometry(.7, 10, 8), lampM); l.position.set(p.x, p.y + 9.2, p.z); grp.add(l);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(6, 20), new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.set(p.x, p.y + .12, p.z); grp.add(pool); }
  // Neon-Bögen über der Straße
  for (const u of [.25, .55, .8]) { const f = frames[Math.round(u * N)], c = [0xff4ad0, 0x3ae0ff, 0xffd23a][Math.round(u * 4) % 3];
    const a = new THREE.Mesh(new THREE.TorusGeometry(W + 3, .35, 8, 40, Math.PI), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); a.position.copy(f.p); a.rotation.y = Math.atan2(f.t.x, f.t.z) + Math.PI / 2; grp.add(a); }
}
function decoHarbor(grp, trk, ctx, free) {
  const { frames, W } = trk;
  // Containerstapel und Kräne am Kai
  const cCols = [0xc83a2a, 0x2a6ac8, 0x3aa04a, 0xe8a020, 0x8a3ab0, 0x2aa0a0];
  const ribT = tex(64, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, 0, 2, h); } });
  for (let i = 0; i < N; i += 14) { const f = frames[i]; if (f.water) continue; for (const side of [-1, 1]) { if (srnd() < .35) continue;
    const p = f.p.clone().addScaledVector(f.s, side * (ctx.edge + 4)); if (!free(p, ctx.edge + 1)) continue;
    const st = 1 + (srnd() * 3 | 0); for (let h = 0; h < st; h++) { const c = new THREE.Mesh(new THREE.BoxGeometry(12, 5, 5), new THREE.MeshStandardMaterial({ map: ribT, color: cCols[(srnd() * 6) | 0], roughness: .7 }));
      c.position.set(p.x, p.y + 2.5 + h * 5, p.z); c.rotation.y = Math.atan2(f.t.x, f.t.z) + Math.PI / 2 + (srnd() - .5) * .2; c.castShadow = h === 0; grp.add(c); } } }
  const craneM = new THREE.MeshStandardMaterial({ color: 0xd83a2a, roughness: .6 });
  for (const [x, z, r] of [[120, -70, 0], [330, 120, 1.2], [-60, 120, 2.4], [-250, 160, .5], [60, 290, -.6]]) {
    const g = new THREE.Group(); for (const [a, b] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.4, 40, 1.4), craneM); l.position.set(a, 20, b); g.add(l); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(70, 3, 3), craneM); top.position.set(15, 42, 0); g.add(top); const cab = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 8), new THREE.MeshStandardMaterial({ color: 0xffd23a })); cab.position.set(0, 38, 0); g.add(cab);
    g.position.set(x, -4, z); g.rotation.y = r; grp.add(g); }
  // Schiffe
  for (const [x, z, r, c] of [[0, 420, .2, 0x2a2a3a], [420, 60, 1.4, 0x8a2a2a], [-380, 300, 2.2, 0x2a4a6a]]) {
    const s = new THREE.Group(); const hull = new THREE.Mesh(new THREE.BoxGeometry(140, 14, 26), new THREE.MeshStandardMaterial({ color: c })); hull.position.y = 3; s.add(hull);
    const br = new THREE.Mesh(new THREE.BoxGeometry(20, 16, 22), new THREE.MeshStandardMaterial({ color: 0xf0f0f0 })); br.position.set(-50, 18, 0); s.add(br);
    for (let k = 0; k < 6; k++) { const ct = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 22), new THREE.MeshStandardMaterial({ color: cCols[k] })); ct.position.set(-25 + k * 14, 13, 0); s.add(ct); }
    s.position.set(x, -4, z); s.rotation.y = r; grp.add(s); }
  // Poller am Kai
  const bm = new THREE.MeshStandardMaterial({ color: 0x2a2a30 });
  for (let i = 0; i < N; i += 9) { const f = frames[i]; if (f.water) continue; for (const side of [-1, 1]) { const p = f.p.clone().addScaledVector(f.s, side * (ctx.edge + .3)); const b = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 1.2, 8), bm); b.position.set(p.x, p.y + .6, p.z); grp.add(b); } }
  // Sonne
  const sun = new THREE.Mesh(new THREE.CircleGeometry(80, 32), new THREE.MeshBasicMaterial({ color: 0xffe0a0, fog: false })); sun.position.set(-1500, 120, 300); sun.lookAt(0, 0, 0); grp.add(sun);
}
function decoMarket(grp, trk, ctx, free) {
  const { frames, W } = trk;
  hills(grp, 18, 620, [.08, .15, .55]);
  // Fischauktionshalle über einem Abschnitt
  const [a, b] = trk.td.hall, i0 = Math.floor(a * N), i1 = Math.floor(b * N), brickT = T.brick.clone(); brickT.needsUpdate = true; brickT.repeat.set(4, 2);
  const wallM = new THREE.MeshStandardMaterial({ map: brickT, roughness: .9 }), roofM = new THREE.MeshStandardMaterial({ color: 0x3a5a6a, roughness: .6, side: THREE.DoubleSide }), glassM = new THREE.MeshStandardMaterial({ color: 0xbfe0ff, emissive: 0x8ab0d0, emissiveIntensity: .4, transparent: true, opacity: .7, side: THREE.DoubleSide });
  for (let i = i0; i < i1; i += 6) { const f = frames[i], f2 = frames[Math.min(i + 6, N - 1)], len = f.p.distanceTo(f2.p) + .6, yaw = Math.atan2(f.t.x, f.t.z);
    for (const side of [-1, 1]) { const p = f.p.clone().lerp(f2.p, .5).addScaledVector(f.s, side * (ctx.edge + 1)); const w = new THREE.Mesh(new THREE.BoxGeometry(2, 16, len), wallM); w.position.set(p.x, p.y + 8, p.z); w.rotation.y = yaw; grp.add(w);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(len * .6, 6), glassM); win.position.set(p.x - side * f.s.x * 1.1, p.y + 9, p.z - side * f.s.z * 1.1); win.rotation.y = yaw + Math.PI / 2; grp.add(win); }
    const c = f.p.clone().lerp(f2.p, .5); const roof = new THREE.Mesh(new THREE.BoxGeometry(2 * ctx.edge + 4, .6, len), (i / 6) % 3 === 0 ? glassM : roofM); roof.position.set(c.x, c.y + 16.3, c.z); roof.rotation.y = yaw; grp.add(roof);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2 * ctx.edge + 4, 1, .8), new THREE.MeshStandardMaterial({ color: 0x2a3a4a })); beam.position.set(c.x, c.y + 15.5, c.z); beam.rotation.y = yaw; grp.add(beam);
    if ((i / 6) % 4 === 0) { const l = new THREE.PointLight(0xffe0b0, 40, 40, 1.5); l.position.set(c.x, c.y + 12, c.z); grp.add(l); } }
  // Giebel am Eingang
  for (const i of [i0, i1]) { const f = frames[i % N]; const g = new THREE.Mesh(new THREE.BoxGeometry(2 * ctx.edge + 6, 6, 2), wallM); g.position.copy(f.p); g.position.y += 19; g.rotation.y = Math.atan2(f.t.x, f.t.z); grp.add(g);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(22, 4), new THREE.MeshBasicMaterial({ map: signTex('FISCHAUKTIONSHALLE', '#fff', '#2a4a5a') })); s.position.copy(f.p); s.position.y += 19; s.position.addScaledVector(f.t, i === i0 ? -1.1 : 1.1); s.rotation.y = Math.atan2(f.t.x, f.t.z) + (i === i0 ? Math.PI : 0); grp.add(s); }
  // Marktstände mit Schirmen
  const umbT = tex(128, 32, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#fff' : ['#c81e2c', '#2a6ac8', '#3aa04a'][(k / 2 | 0) % 3]; g.fillRect(k * 16, 0, 16, 32); } });
  for (let i = 0; i < N; i += 13) { const f = frames[i]; if (f.hall) continue; for (const side of [-1, 1]) { if (srnd() < .4) continue;
    const p = f.p.clone().addScaledVector(f.s, side * (ctx.edge + 4)); if (!free(p, ctx.edge + 1)) continue;
    const st = new THREE.Group(); const tbl = new THREE.Mesh(new THREE.BoxGeometry(6, 2, 3), new THREE.MeshStandardMaterial({ color: 0x8a5a2a })); tbl.position.y = 1; st.add(tbl);
    const ice = new THREE.Mesh(new THREE.BoxGeometry(5.6, .3, 2.6), new THREE.MeshStandardMaterial({ color: 0xe0f0ff })); ice.position.y = 2.1; st.add(ice);
    for (let k = 0; k < 5; k++) { const fi = new THREE.Mesh(new THREE.SphereGeometry(.35, 8, 6), new THREE.MeshStandardMaterial({ color: 0x9ab0c0, metalness: .6, roughness: .3 })); fi.scale.set(2.2, .6, 1); fi.position.set(-2 + k, 2.4, (k % 2 - .5) * .8); st.add(fi); }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 6, 6), new THREE.MeshStandardMaterial({ color: 0xdddddd })); pole.position.y = 3; st.add(pole);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(5, 2, 8, 1, true), new THREE.MeshStandardMaterial({ map: umbT, side: THREE.DoubleSide })); umb.position.y = 6.5; st.add(umb);
    st.position.set(p.x, p.y, p.z); st.rotation.y = Math.atan2(f.t.x, f.t.z); grp.add(st); } }
  // Fischkisten-Stapel an Kurven als Mauer
  const crate = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 1.2, 1.4), new THREE.MeshStandardMaterial({ color: 0x5a8ac8, roughness: .7 }), 700);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
  for (let i = 0; i < N && k < 690; i += 3) { const f = frames[i]; if (f.hall || Math.abs(f.k) < .05) continue; const side = f.k > 0 ? -1 : 1, p = f.p.clone().addScaledVector(f.s, side * (ctx.edge + .6)); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(f.t.x, f.t.z));
    for (let h = 0; h < 2; h++) { m.compose(new THREE.Vector3(p.x, p.y + .6 + h * 1.2, p.z), q, new THREE.Vector3(1, 1, 1)); crate.setMatrixAt(k++, m); } }
  crate.count = k; crate.castShadow = true; grp.add(crate);
  // Möwen am Himmel
  ctx.gulls = []; for (let i = 0; i < 8; i++) { const g = new THREE.Mesh(new THREE.ConeGeometry(.8, 3, 3), new THREE.MeshBasicMaterial({ color: 0xffffff })); g.rotation.z = Math.PI / 2; g.scale.set(1, 1, .2); grp.add(g); ctx.gulls.push({ m: g, a: i, r: 120 + i * 20 }); }
}
