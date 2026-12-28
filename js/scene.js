// The scroll story: a jewelled padlock unlocks, blooms, releases media cards, and they land in a phone.
import * as THREE from '../vendor/three.module.min.js';
import { C, art, phone as drawPhone } from './art.js';

const { PI, sin, cos, asin, acos, max, min } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const seg = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function createScene(canvas, { reduced = false } = {}) {
  const small = matchMedia('(max-width: 760px)').matches;
  const R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  R.shadowMap.enabled = !small; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60);
  cam.position.z = 11;

  // Studio: softboxes in a wine room, baked into reflections.
  {
    const room = new THREE.Scene(); room.background = new THREE.Color('#2a0815');
    const box = (w, h, x, y, z, col, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    box(5, 5, -6, 6, 5, '#fff0dc', 9); box(1.4, 9, 7, 1, 3, '#ffe2c0', 8); box(9, 2, 0, -7, 3, '#c22a48', 2.2);
    box(6, 1.2, 1, 8, -2, '#ffffff', 7); box(2, 7, -8, -1, -2, '#ff9a8c', 2.4); box(3, 1.2, 4, 5, 8, '#ffe8d0', 1.6); box(9, 1.6, -3, -4, 8, '#ff6a5a', .5); box(3, 6, -7, 1, 6, '#ffdcb8', 3);
    const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(room, .035).texture; pm.dispose();
  }
  const key = new THREE.DirectionalLight('#fff0dd', 2.1); key.position.set(-4, 6, 7);
  key.castShadow = !small; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .03;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); scene.add(key);

  const phys = o => new THREE.MeshPhysicalMaterial(o);
  const gold = phys({ color: '#e6b877', metalness: 1, roughness: .2, clearcoat: .4, clearcoatRoughness: .2 });
  const satin = phys({ color: '#c99655', metalness: 1, roughness: .38 });
  const dark = phys({ color: '#3a0817', metalness: .3, roughness: .4, clearcoat: 1, clearcoatRoughness: .12 });
  const blue = phys({ color: C.blue, metalness: .1, roughness: .3, clearcoat: 1, clearcoatRoughness: .1, side: 2, flatShading: true, emissive: '#0b6ea8', emissiveIntensity: .35 });
  const mesh = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const roundRect = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5); return s; };
  const extrude = (s, depth, b = .04, n = 4) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: n, curveSegments: 28 });
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.redraw = () => { draw(g, w, h); t.needsUpdate = true; }; return t; };

  // Engraved sunburst under red enamel.
  const rays = canvasTex(1024, 1024, (g) => { const im = g.createImageData(1024, 1024), d = im.data; for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) { const X = x - 512, Y = y - 512, r = Math.hypot(X, Y), a = Math.atan2(Y, X), k = .5 + .5 * sin(a * 116 + sin(r * .06) * 1.3), f = .36 + .34 * k + .4 * Math.exp(-r / 190), i = (y * 1024 + x) * 4; d[i] = min(255, 205 * f); d[i + 1] = 22 * f * f; d[i + 2] = 54 * f; d[i + 3] = 255; } g.putImageData(im, 0, 0); });
  rays.repeat.set(1 / 2.7, 1 / 2.7); rays.offset.set(.5, .5); rays.wrapS = rays.wrapT = THREE.RepeatWrapping;
  const enamel = phys({ map: rays, bumpMap: rays, bumpScale: 1.1, metalness: .3, roughness: .42, clearcoat: .55, clearcoatRoughness: .08, envMapIntensity: .6 });
  const world = new THREE.Group(); scene.add(world);

  // Padlock -------------------------------------------------------------
  const lock = new THREE.Group(); world.add(lock);
  const HW = 1.3, HH = 1.12;
  {
    const ring = roundRect(HW * 2, HH * 2, .5); ring.holes.push(roundRect(HW * 2 - .26, HH * 2 - .26, .4));
    mesh(extrude(ring, .78, .06, 6), gold, lock, 0, 0, -.39);
    mesh(extrude(roundRect(HW * 2 - .1, HH * 2 - .1, .46), .06, .02), dark, lock, 0, 0, -.38);
  }
  const shackle = new THREE.Group(); shackle.position.set(.78, HH - .3, 0); lock.add(shackle);
  {
    class U extends THREE.Curve { getPoint(t, v = new THREE.Vector3()) { const L = 1.0, r = .78, A = PI * r, T = L * 2 + A + .5, d = t * T; if (d < L) return v.set(-r, d, 0); if (d < L + A) { const a = PI - (d - L) / r; return v.set(r * cos(a), L + r * sin(a), 0); } return v.set(r, L - (d - L - A), 0); } }
    mesh(new THREE.TubeGeometry(new U(), 90, .185, 28), gold, shackle, -.78, 0, 0);
    for (const x of [-.78, .78]) { const c = mesh(new THREE.TorusGeometry(.215, .055, 16, 40), satin, lock, x, HH + .01, 0); c.rotation.x = PI / 2; }
  }
  // Four enamel plates, hinged at the outer corners so they open like petals.
  const quad = (sx, sy, i, W = HW - .15, H = HH - .15, r = .38, Ri = .5) => {
    const g = .012 + i, q = Ri + i, a0 = asin(g / q), a1 = acos(g / q), P = [], n = 14;
    P.push([W - i, g]);
    for (let k = 0; k <= n; k++) { const a = k / n * PI / 2; P.push([W - r + (r - i) * cos(a), H - r + (r - i) * sin(a)]); }
    P.push([g, H - i]);
    for (let k = 0; k <= n; k++) { const a = mix(a1, a0, k / n); P.push([q * cos(a), q * sin(a)]); }
    return new THREE.Shape(P.map(([x, y]) => new THREE.Vector2(x * sx, y * sy)));
  };
  const petals = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([sx, sy]) => {
    const c = V(sx * (HW - .3), sy * (HH - .3), .3), g = new THREE.Group(); g.position.copy(c); lock.add(g);
    const a = new THREE.Group(); a.position.set(-c.x, -c.y, 0); g.add(a);
    mesh(extrude(quad(sx, sy, 0), .06, .025), gold, a);
    mesh(extrude(quad(sx, sy, .075), .05, .03, 5), enamel, a, 0, 0, .06);
    mesh(extrude(quad(sx, sy, .07), .03, .015), enamel, a, 0, 0, -.035);
    return { g, axis: V(-sy, sx, 0).normalize(), sx, sy };
  });
  const dial = new THREE.Group(); lock.add(dial);
  {
    const d = mesh(new THREE.CylinderGeometry(.46, .47, .14, 64), dark, dial); d.rotation.x = PI / 2;
    mesh(new THREE.TorusGeometry(.465, .05, 20, 80), gold, dial, 0, 0, .06);
    mesh(new THREE.TorusGeometry(.35, .012, 10, 70), satin, dial, 0, 0, .075);
    const tick = new THREE.BoxGeometry(.014, .05, .02);
    for (let i = 0; i < 32; i++) { const a = i / 32 * PI * 2, t = mesh(tick, satin, dial, sin(a) * .39, cos(a) * .39, .075); t.rotation.z = -a; }
  }
  const glowTex = canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,240,205,1)'); r.addColorStop(.25, 'rgba(255,196,120,.6)'); r.addColorStop(.6, 'rgba(220,70,70,.16)'); r.addColorStop(1, 'rgba(160,20,50,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); lock.add(glow); glow.position.z = .1;
  const inner = new THREE.PointLight('#ffc27a', 0, 7, 1.6); inner.position.z = .7; lock.add(inner);

  // Paper plane ---------------------------------------------------------
  const plane = new THREE.Group(); world.add(plane);
  {
    const v = [[0, 0, 1.15], [-.82, .16, -.8], [-.13, .02, -.62], [.13, .02, -.62], [.82, .16, -.8], [0, -.42, -.56]];
    const f = [[0, 2, 1], [0, 4, 3], [0, 5, 2], [0, 3, 5]], pos = [];
    f.forEach(t => t.forEach(i => pos.push(...v[i])));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, blue); m.castShadow = true; plane.add(m);
  }

  // Media cards ---------------------------------------------------------
  const face = (w, h, r) => { const g = new THREE.ShapeGeometry(roundRect(w, h, r), 16), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };
  // [kind, w, h, wide target, tall target, rotX, rotY, rotZ]
  const cards = [
    ['photo', 1.75, 1.3, [-2.4, 1.0, .7], [-1.0, 1.72, .7], .08, .42, .07],
    ['video', 2.0, 1.2, [2.3, 1.1, .4], [1.0, 1.12, 1.0], .05, -.42, -.06],
    ['audio', 1.8, .62, [2.35, -.32, .9], [1.1, -1.05, 1.2], -.04, -.36, .05],
    ['file', 1.0, 1.32, [1.8, -1.62, 1.0], [-1.2, -.95, .9], -.05, .4, -.08],
    ['text', 1.25, .9, [-2.45, -.42, 1.0], [.1, 2.95, -.6], .02, .4, -.05]
  ].map(([k, w, h, wide, tall, rx, ry, rz], i) => {
    const g = new THREE.Group(); world.add(g);
    mesh(extrude(roundRect(w + .07, h + .07, .13), .035, .015), gold, g, 0, 0, -.03);
    const t = canvasTex(640, Math.round(640 * h / w), art[k]), m = new THREE.MeshPhysicalMaterial({ map: t, roughness: .34, clearcoat: .7, clearcoatRoughness: .1, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .34, envMapIntensity: .55 });
    const f = mesh(face(w, h, .1), m, g, 0, 0, .026); f.castShadow = false;
    return { k, g, w, h, wide: V(...wide), tall: V(...tall), rot: [rx, ry, rz], i };
  });

  // Phone on its plinth -------------------------------------------------
  const phone = new THREE.Group(); world.add(phone);
  const screenTex = canvasTex(500, 1090, (g, w, h) => { g.save(); g.scale(w / 610, w / 610); drawPhone(g, 610, h * 610 / w); g.restore(); });
  const handset = new THREE.Group(); phone.add(handset);
  {
    mesh(extrude(roundRect(1.62, 3.36, .26), .13, .045, 6), gold, handset, 0, 0, -.15);
    mesh(extrude(roundRect(1.53, 3.27, .22), .03, .01), phys({ color: '#0d0206', roughness: .15, clearcoat: 1 }), handset, 0, 0, .025);
    const s = mesh(face(1.45, 3.17, .17), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }), handset, 0, 0, .072); s.castShadow = false;
    const pl = mesh(new THREE.CylinderGeometry(1.55, 1.62, .2, 90), dark, phone, 0, -1.86, 0);
    mesh(new THREE.TorusGeometry(1.56, .03, 12, 110), gold, phone, 0, -1.76, 0).rotation.x = PI / 2; pl.receiveShadow = true;
  }

  // Message bubbles drift where the reference has petals ----------------
  const N = small ? 24 : 36, bubbles = [];
  const bub = (() => { const s = roundRect(.5, .34, .13); const g = extrude(s, .05, .03, 3); const t = new THREE.Shape(); t.moveTo(-.2, -.06); t.lineTo(-.02, -.12); t.lineTo(-.25, -.27); t.closePath(); return [g, extrude(t, .04, .02, 2)]; })();
  const red = phys({ color: '#b4142f', roughness: .3, clearcoat: 1, clearcoatRoughness: .12, metalness: .05 });
  const inst = bub.map(g => { const m = new THREE.InstancedMesh(g, red, N); m.frustumCulled = false; world.add(m); return m; });
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const a = rnd() * PI * 2, r = 1.9 + rnd() * 3.4; bubbles.push({ x: cos(a) * r * 1.35, y: sin(a) * r * .85, z: -3.4 + rnd() * 6.2, s: .5 + rnd() * .85, a: rnd() * 6, b: rnd() * 6, v: .25 + rnd() * .5, early: i < 7 }); const b = bubbles[i]; if (Math.abs(b.x) < 2.1) b.z = -1.2 - Math.abs(b.z) * .6; }
  const M = new THREE.Object3D();

  const D = small ? 70 : 150, dp = new Float32Array(D * 3);
  for (let i = 0; i < D; i++) { dp[i * 3] = (rnd() - .5) * 11; dp[i * 3 + 1] = (rnd() - .5) * 7; dp[i * 3 + 2] = (rnd() - .5) * 6; }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dp, 3)), new THREE.PointsMaterial({ map: glowTex, color: '#ffd59a', size: .075, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dust);

  // Frame ---------------------------------------------------------------
  let tier = 0, W = 0, H = 0, tall = false, fit = 1, side = 0, base = V(0, 0, 0);
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    R.setPixelRatio(min(devicePixelRatio || 1, [small ? 1.6 : 2, 1.2, .85][tier])); R.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    const vh = 2 * Math.tan(cam.fov * PI / 360) * cam.position.z, vw = vh * cam.aspect;
    tall = cam.aspect < .95;
    fit = tall ? min(.86, vw / 4.15) : min(.94, vw / 9.6);
    base.set(tall ? 0 : min(1.35, vw * .115), tall ? vh * .13 : -.2, 0); side = tall ? 0 : min(1.25, vw * .085);
  };
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { ptr.tx = e.clientX / innerWidth - .5; ptr.ty = e.clientY / innerHeight - .5; }, { passive: true });

  const lay = new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0)).premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), PI * .78));
  const q = new THREE.Quaternion(), e3 = new THREE.Euler(), t3 = V(0, 0, 0), look = new THREE.Matrix4();
  const path = new THREE.CatmullRomCurve3([V(0, 0, .5), V(-.5, .8, 1.9), V(-2.2, 1.9, 1.2), V(-.6, 2.7, -1.2), V(2.4, 2.3, -.8), V(3.6, .6, .6)]);

  // p: hero progress 0..1. end: 0..1 while the closing section is on screen.
  function draw(p, end, time) {
    const t = reduced ? 0 : time;
    ptr.x += (ptr.tx - ptr.x) * .05; ptr.y += (ptr.ty - ptr.y) * .05;
    const fin = end > 0;
    world.position.copy(base); world.scale.setScalar(fit);
    if (!tall && !fin) world.position.x -= .5 * seg(p, .36, .5) * (1 - seg(p, .68, .82));
    const turn = fin ? 1 : seg(p, .1, .21), lift = fin ? 1 : seg(p, .17, .28), open = fin ? 1 : seg(p, .24, .42);
    const gone = fin ? 0 : seg(p, .68, .8), land = fin ? 0 : seg(p, .7, .86);

    lock.visible = gone < .995; lock.scale.setScalar(mix(1, .3, gone) * (fin ? .8 : mix(1, tall ? .8 : .86, open)));
    lock.position.set(fin ? (tall ? 0 : .9) : 0, (fin ? (tall ? -.75 : -1.1) : mix(-.4, -.62, Math.max(lift, open)) + .42 * open) - gone * 3.2, -gone * 5 + sin(open * PI) * .7);
    lock.rotation.set(.1 + ptr.y * .25 + (fin ? -.42 : open * -.06), -.42 + .42 * open + sin(t * .45) * .1 * (1 - open * .6) + ptr.x * .4, sin(t * .3) * .015);
    shackle.position.y = HH - .3 + lift * .62; shackle.rotation.y = -seg(lift, .4, 1) * .75;
    dial.rotation.z = -turn * PI; dial.position.z = .4 - seg(open, 0, .3) * .55; dial.scale.setScalar(1 - seg(open, .1, .5) * .96); dial.visible = open < .6;
    petals.forEach((k, i) => { const o = seg(open, .12 + i * .07, .72 + i * .07); k.g.quaternion.setFromAxisAngle(k.axis, o * 2.6 + (o ? sin(t * .8 + i) * .025 * o : 0)); });
    glow.material.opacity = open * (1 - gone) * (.4 + sin(t * 1.4) * .04); glow.scale.setScalar(2.4 + open * 1.5); inner.intensity = open * (1 - gone) * 9;

    // plane: emblem on the dial, then it flies the path and leaves
    const fly = fin ? 0 : seg(p, .26, .58);
    plane.visible = fin || fly < .999;
    if (fin) {
      const k = seg(end, .1, 1), bob = sin(t * 1.1) * .1;
      tall ? plane.position.set(mix(-.6, .3, k), mix(-1, 1.7, k) + bob, 1.4) : plane.position.set(mix(.6, 1.75, k), mix(-1.4, .95, k) + bob, 1.6);
      plane.quaternion.setFromEuler(e3.set(-.5 + sin(t * .9) * .05, 1.05 + ptr.x * .4, .42 + sin(t * .7) * .06, 'YXZ')); plane.scale.setScalar(tall ? .95 : 1.15);
    } else if (fly === 0) {
      plane.position.set(0, 0, .56).applyEuler(lock.rotation).multiplyScalar(lock.scale.x).add(lock.position);
      plane.quaternion.setFromEuler(lock.rotation).multiply(q.setFromAxisAngle(V(0, 0, 1), -turn * PI * 2)).multiply(lay); plane.scale.setScalar(.27);
    } else {
      path.getPointAt(fly, plane.position); path.getTangentAt(fly, t3); look.lookAt(t3, V(0, 0, 0), V(0, 1, 0)); q.setFromRotationMatrix(look);
      plane.quaternion.setFromEuler(lock.rotation).multiply(lay).slerp(q, seg(fly, 0, .25)); plane.scale.setScalar(mix(.27, .5, seg(fly, 0, .4)) * (1 - seg(fly, .86, 1)));
    }

    const mid = V(side, .25, .3);
    for (const c of cards) {
      const o = fin ? 0 : seg(p, .33 + c.i * .025, .5 + c.i * .025), b = seg(p, .69 + c.i * .014, .82 + c.i * .014), T = tall ? c.tall : c.wide;
      c.g.visible = o > .002 && b < .985 && !(tall && c.k === 'text'); if (!c.g.visible) continue;
      c.g.position.set(mix(mix(0, T.x, o), mid.x, b), mix(mix(0, T.y, o) + sin(o * PI) * .35 + sin(t * .7 + c.i * 1.7) * .05 * o, mid.y, b), mix(mix(-.1, T.z, o) + sin(o * PI) * 1.1, mid.z, b));
      c.g.rotation.set(c.rot[0] + (1 - o) * .9 + ptr.y * .2, c.rot[1] * o + (1 - o) * (c.i % 2 ? 2 : -2) + ptr.x * .3 + sin(t * .5 + c.i) * .05 + b * 1.2, c.rot[2] * o + (1 - o) * .6);
      c.g.scale.setScalar(mix(.05, tall ? .8 : .88, o) * mix(1, .12, b));
    }

    phone.visible = land > .002;
    phone.position.set(side, mix(-6.2, tall ? .28 : .34, land), 0); phone.scale.setScalar(tall ? .98 : 1.16); phone.rotation.x = .07;
    handset.rotation.set(0, mix(-2.4, -.34, land) + sin(t * .5) * .06 + ptr.x * .45, 0);

    const burst = fin ? 1 : seg(p, .25, .5), fall = seg(p, .72, .95);
    bubbles.forEach((b, i) => {
      const k = b.early ? mix(1.15, 1, burst) : burst, d = b.early ? 1 : k, yy = ((b.y + 3.6 - t * b.v * .13 - fall * 1.2) % 7.2 + 7.2) % 7.2 - 3.6;
      M.position.set(b.x * d, yy * d, b.z * d); M.rotation.set(b.a + t * b.v * .5 + burst * 2, b.b + t * b.v * .4 + p * 4, b.a + t * .1);
      M.scale.setScalar(b.s * (b.early ? 1 : min(1, k * 1.4)) * (tall ? .85 : 1)); M.updateMatrix(); inst.forEach(m => m.setMatrixAt(i, M.matrix));
    });
    inst.forEach(m => m.instanceMatrix.needsUpdate = true);
    dust.rotation.y = t * .02; dust.position.y = sin(t * .2) * .15;
    cam.position.x = ptr.x * .35; cam.position.y = -ptr.y * .25; cam.lookAt(0, 0, 0);
    R.render(scene, cam);
  }
  // Screen position of a card corner, for the leader lines.
  const spot = V(0, 0, 0);
  const anchor = (k, dx, dy) => { const c = cards.find(c => c.k === k); spot.set(c.w * dx, c.h * dy, .02); c.g.localToWorld(spot).project(cam); return [(spot.x * .5 + .5) * W, (-spot.y * .5 + .5) * H]; };
  size();
  // Screen centre of the phone, so the disc can sit behind it.
  const focus = () => { spot.set(side, tall ? .3 : .2, 0); world.localToWorld(spot).project(cam); return [(spot.x * .5 + .5) * W, (-spot.y * .5 + .5) * H]; };
  const easier = () => { if (tier > 1) return false; tier++; R.shadowMap.enabled = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); size(); return tier < 2; };
  return { draw, size, easier, anchor, focus, isTall: () => tall, refreshText: () => screenTex.redraw() };
}
