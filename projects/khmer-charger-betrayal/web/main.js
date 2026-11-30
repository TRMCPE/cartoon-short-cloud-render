import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

// ---------- Strict Native 1080x1920 Resolution Lock ----------
const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => (a * Math.PI) / 180;

// ---------- Painted 2-Step Toon Materials ----------
const grad = (() => {
  const d = new Uint8Array([158, 152, 146, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });

const M = {
  grass: texM(P.grass(8), 40, 40),
  path: texM(P.gardenPath(16), 6, 2),
  tile: texM(P.roomTile(15), 5, 3),
  teak: texM(P.planks(3, 27, 45, 48), 3, 2),
  creamWall: texM(P.plaster(10, 42, 40, 90), 3, 2),
  skyTrim: toon({ color: '#3b8ac4' }),
  aquaDoor: toon({ color: '#45b7b8' }),
  beam: texM(P.beam(4), 1, 2),
  roof: texM(P.clayTileRoof(11), 4, 2),
  white: toon({ color: '#f9f8f4' }),
  plugWhite: toon({ color: '#ffffff' }),
  darkSlot: toon({ color: '#1e2430' }),
  metalProng: toon({ color: '#9aa5b4' }),
  coralCushion: toon({ color: '#e05848' }),
  goldPillow: toon({ color: '#f5c23b' }),
  phoneCaseA: toon({ color: '#1d2b44' }),
  phoneCaseB: toon({ color: '#2b7cc9' }),
  scrGreen: new THREE.MeshBasicMaterial({ color: '#38e078' }),
  scrRed: new THREE.MeshBasicMaterial({ color: '#ff3b3b' }),
  scrHot: new THREE.MeshBasicMaterial({ color: '#ff5518' }),
  steamWhite: toon({ color: '#ffffff' }),
  trunk: toon({ color: '#6e492e' }),
  canopyA: toon({ color: '#3f8f3d' }),
  canopyB: toon({ color: '#55ab48' }),
  bush: toon({ color: '#4da144' }),
  hillFar: toon({ color: '#7eb36b' }),
};

// ---------- Anti-Glitch Locked Normal+Depth Shaders ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  transparent: false,
  blending: THREE.NoBlending,
  depthWrite: true,
  depthTest: true,
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------- Geometry Helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  parent.add(m);
  return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      uv.setXY(i, (uv.getX(i) * dims[f][0]) / t, (uv.getY(i) * dims[f][1]) / t);
    }
  }
  return g;
};

// ---------- Sky & Lights ----------
const skyU = {
  top: { value: new THREE.Color() },
  hor: { value: new THREE.Color() },
  sunDir: { value: new THREE.Vector3() },
  sunCol: { value: new THREE.Color() },
  sunSize: { value: 0 },
};
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(1200, 32, 16),
  new THREE.ShaderMaterial({
    uniforms: skyU,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
      void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
        float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
        gl_FragColor = vec4(c,1.); }`,
  })
);
sky.userData.ndSkip = true;
sky.userData.sky = true;
scene.add(sky);

const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0015;
sun.shadow.normalBias = 0.04;
sun.shadow.radius = 2;
scene.add(sun);
scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 80, 720);

const DECK = 0.0;
const world = new THREE.Group();
scene.add(world);

// 1. Sunny Front Yard & Chase Path (z = +1.9 .. +4.5)
const lawn = add(new THREE.PlaneGeometry(460, 460), M.grass, 0, DECK - 0.02, 0, world, { cast: false });
lawn.rotation.x = -Math.PI / 2;

const gardenWalk = add(new THREE.PlaneGeometry(18.0, 2.8), M.path, 0, DECK + 0.004, 2.45, world, { cast: false });
gardenWalk.rotation.x = -Math.PI / 2;

// ============================================================================
// CLEAN ROLLO CAMBODIAN OPEN-FRONT FAMILY ROOM & CHARGING STATIONS
// ============================================================================
const houseG = new THREE.Group();
houseG.position.set(0, DECK, 0);
world.add(houseG);

let phoneAGroup, phoneAScreen, chargerRigLeft, unpluggedCordLeft;
let phoneBGroup, phoneBScreen, chargerRigRight;

{
  // Open-front tiled room terrace (x = -5.8..+5.8, z = -3.5..+1.65)
  add(tbox(11.8, 0.08, 5.2, 2), M.tile, 0, -0.03, -0.95, houseG, { cast: false });
  add(box(12.0, 0.10, 0.18), M.white, 0, 0.01, 1.68, houseG, { cast: false });

  // Wide outer columns ONLY at x = -5.55 & +5.55 so [-5.1, +5.1] is 100% unobstructed!
  for (const px of [-5.55, 5.55]) {
    add(box(0.38, 0.18, 0.38), M.white, px, 0.09, 1.45, houseG);
    add(tbox(0.24, 3.55, 0.24, 1.5), M.beam, px, 1.92, 1.45, houseG);
  }

  // Sunlit Back Room Wall (front face at z = -1.65)
  add(tbox(11.6, 3.68, 2.2, 2), M.creamWall, 0, 1.84, -2.75, houseG);
  add(tbox(11.68, 0.72, 0.06, 2), M.teak, 0, 0.36, -1.63, houseG);

  // Center airy sky-framed window (x = -0.05)
  add(box(1.42, 1.24, 0.10), M.white, -0.05, 1.92, -1.61, houseG);
  add(box(1.20, 1.02, 0.06), M.skyTrim, -0.05, 1.92, -1.58, houseG);
  add(box(1.50, 0.09, 0.16), M.beam, -0.05, 1.28, -1.57, houseG);

  // Clean roof overhang (cast: false on high roof slabs so warm toon sun lights the entire room wall cleanly!)
  add(tbox(12.3, 0.20, 2.8, 2), M.white, 0, 3.70, -2.55, houseG, { cast: false });
  for (const s of [-1, 1]) {
    const rf = add(tbox(12.8, 0.22, 3.2, 2), M.roof, 0, 4.60, -2.65 + s * 1.40, houseG, { cast: false });
    rf.rotation.x = s * 0.50;
  }
  add(box(12.9, 0.16, 0.26), M.white, 0, 5.34, -2.65, houseG, { cast: false });

  // Helper to build an unmistakable Rollo Wall Power Socket at (sx, 1.05, -1.61)
  const buildSocket = (sx) => {
    const g = new THREE.Group();
    g.position.set(sx, 1.05, -1.61);
    houseG.add(g);
    add(box(0.34, 0.34, 0.04), M.plugWhite, 0, 0, 0, g);
    add(box(0.24, 0.22, 0.05), M.white, 0, 0, 0.01, g);
    // Bold twin dark outlet slots
    add(box(0.032, 0.095, 0.06), M.darkSlot, -0.048, 0, 0.015, g);
    add(box(0.032, 0.095, 0.06), M.darkSlot, 0.048, 0, 0.015, g);
    return g;
  };
  buildSocket(-1.78);
  buildSocket(1.78);

  // Helper to build a clean Teak Charging Side Table at (tx, 0, -1.30)
  const buildSideTable = (tx) => {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, -1.30);
    houseG.add(tg);
    add(tbox(0.86, 0.08, 0.52, 1.5), M.teak, 0, 0.52, 0, tg);
    for (const [lx, lz] of [[-0.36, -0.20], [0.36, -0.20], [-0.36, 0.20], [0.36, 0.20]]) {
      add(tbox(0.08, 0.50, 0.08, 1), M.beam, lx, 0.25, lz, tg);
    }
    return tg;
  };
  buildSideTable(-1.78);
  buildSideTable(1.78);

  // ---- STATION A (LEFT, x = -1.78): Older Brother's Phone + Charger Rig ----
  phoneAGroup = new THREE.Group();
  phoneAGroup.position.set(-1.78, 0.575, -1.24);
  houseG.add(phoneAGroup);
  add(box(0.18, 0.032, 0.30), M.phoneCaseA, 0, 0, 0, phoneAGroup);
  phoneAScreen = add(box(0.15, 0.036, 0.25), M.scrGreen, 0, 0.003, 0, phoneAGroup, { cast: false });

  chargerRigLeft = new THREE.Group();
  houseG.add(chargerRigLeft);
  // White charger adapter block plugged into Socket A
  add(box(0.15, 0.15, 0.14), M.plugWhite, -1.78, 1.05, -1.52, chargerRigLeft);
  const curveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.78, 0.98, -1.49),
    new THREE.Vector3(-1.86, 0.78, -1.42),
    new THREE.Vector3(-1.82, 0.62, -1.38),
    new THREE.Vector3(-1.78, 0.58, -1.38),
  ]);
  add(new THREE.TubeGeometry(curveL, 20, 0.016, 8, false), M.plugWhite, 0, 0, 0, chargerRigLeft);

  // Unplugged dangling cable hanging cleanly over the front edge of Left Table A (zero leg intersection!)
  unpluggedCordLeft = new THREE.Group();
  houseG.add(unpluggedCordLeft);
  const curveUnplug = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.60, 0.575, -1.20),
    new THREE.Vector3(-1.52, 0.570, -1.03),
    new THREE.Vector3(-1.50, 0.360, -0.98),
    new THREE.Vector3(-1.52, 0.150, -0.99),
  ]);
  add(new THREE.TubeGeometry(curveUnplug, 18, 0.015, 8, false), M.plugWhite, 0, 0, 0, unpluggedCordLeft);
  add(box(0.055, 0.035, 0.075), M.metalProng, -1.60, 0.578, -1.21, unpluggedCordLeft);

  // ---- CENTER LOUNGE COUCH (x = -0.05, z = -1.30): Gaming Daybed ----
  const couchG = new THREE.Group();
  couchG.position.set(-0.05, 0, -1.30);
  houseG.add(couchG);
  add(tbox(1.22, 0.10, 0.54, 1.5), M.teak, 0, 0.42, 0, couchG);
  add(box(1.12, 0.09, 0.48), M.coralCushion, 0, 0.49, 0.02, couchG);
  add(tbox(1.20, 0.42, 0.09, 1.5), M.beam, 0, 0.68, -0.24, couchG);
  const pil = add(box(0.28, 0.22, 0.12), M.goldPillow, -0.38, 0.62, -0.14, couchG);
  pil.rotation.z = 0.22;
  for (const [lx, lz] of [[-0.52, -0.20], [0.52, -0.20], [-0.52, 0.20], [0.52, 0.20]]) {
    add(tbox(0.09, 0.42, 0.09, 1), M.beam, lx, 0.21, lz, couchG);
  }

  // ---- STATION B (RIGHT CORNER, x = +1.78): Younger Brother's Phone + Stolen Charger ----
  phoneBGroup = new THREE.Group();
  phoneBGroup.position.set(1.78, 0.575, -1.24);
  houseG.add(phoneBGroup);
  add(box(0.18, 0.032, 0.30), M.phoneCaseB, 0, 0, 0, phoneBGroup);
  phoneBScreen = add(box(0.15, 0.036, 0.25), M.scrGreen, 0, 0.003, 0, phoneBGroup, { cast: false });

  chargerRigRight = new THREE.Group();
  houseG.add(chargerRigRight);
  add(box(0.15, 0.15, 0.14), M.plugWhite, 1.78, 1.05, -1.52, chargerRigRight);
  const curveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.78, 0.98, -1.49),
    new THREE.Vector3(1.86, 0.78, -1.42),
    new THREE.Vector3(1.82, 0.62, -1.38),
    new THREE.Vector3(1.78, 0.58, -1.38),
  ]);
  add(new THREE.TubeGeometry(curveR, 20, 0.016, 8, false), M.plugWhite, 0, 0, 0, chargerRigRight);

  // ---- BATHROOM DOORWAY (x = +3.55, z = -1.61) ----
  const bathG = new THREE.Group();
  bathG.position.set(3.55, 0, -1.61);
  houseG.add(bathG);
  add(tbox(1.24, 2.28, 0.12, 1.5), M.beam, 0, 1.14, 0, bathG);
  add(box(1.04, 2.14, 0.08), M.aquaDoor, 0, 1.07, 0.03, bathG);
  add(new THREE.SphereGeometry(0.05, 10, 8), M.goldPillow, -0.36, 1.05, 0.09, bathG);
  // Cute circular Shower / Water-Drop badge above bathroom door
  add(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20), M.white, 0, 2.58, 0.03, bathG).rotation.x = Math.PI / 2;
  add(new THREE.SphereGeometry(0.085, 12, 10), M.skyTrim, 0, 2.53, 0.06, bathG);
  add(new THREE.ConeGeometry(0.085, 0.14, 12), M.skyTrim, 0, 2.63, 0.06, bathG);
}

// ============================================================================
// CLEAN ROLLO GARDEN FENCE, TREES & DISTANT HILLS
// ============================================================================
{
  for (const fxBase of [-8.8, 8.8]) {
    const fg = new THREE.Group();
    fg.position.set(fxBase, DECK, -2.2);
    world.add(fg);
    add(box(5.6, 0.09, 0.08), M.white, 0, 0.72, 0, fg);
    add(box(5.6, 0.09, 0.08), M.white, 0, 0.34, 0, fg);
    for (let x = -2.6; x <= 2.61; x += 0.65) {
      add(box(0.11, 0.96, 0.11), M.white, x, 0.48, 0, fg);
    }
  }

  const cleanTree = (x, z, h = 6.4, s = 1) => {
    const g = new THREE.Group();
    g.position.set(x, DECK, z);
    world.add(g);
    add(new THREE.CylinderGeometry(0.22, 0.34, h * 0.52, 10), M.trunk, 0, h * 0.26, 0, g);
    add(new THREE.SphereGeometry(1.95 * s, 14, 12), M.canopyA, 0, h * 0.68, 0, g).scale.set(1.12, 0.86, 1.05);
    add(new THREE.SphereGeometry(1.35 * s, 12, 10), M.canopyB, -0.95 * s, h * 0.58, 0.45, g).scale.set(1.08, 0.82, 1.0);
    add(new THREE.SphereGeometry(1.25 * s, 12, 10), M.canopyB, 0.95 * s, h * 0.60, 0.35, g).scale.set(1.05, 0.80, 1.0);
  };
  cleanTree(-7.6, -4.2, 6.6, 1.0);
  cleanTree(7.4, -4.0, 6.5, 0.96);
  cleanTree(-12.5, -9.5, 7.4, 1.1);
  cleanTree(12.2, -9.8, 7.2, 1.08);

  for (const [bx, bz, r] of [[-5.95, 0.6, 0.58], [-6.45, 0.2, 0.44], [5.95, 0.6, 0.56], [6.42, 0.15, 0.42]]) {
    add(new THREE.SphereGeometry(r, 12, 10), M.bush, bx, r * 0.72, bz, world).scale.set(1.15, 0.82, 1.05);
  }

  const rm = P.rng(119);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.88 + (i / 9) * Math.PI * 0.82, d = 210 + rm() * 100;
    const h = add(new THREE.SphereGeometry(40 + rm() * 26, 16, 10), M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, world, { cast: false });
    h.scale.y = 0.42 + rm() * 0.20;
  }
}

// Painted billboard clouds
const clouds = [];
{
  const r = P.rng(96);
  for (let i = 0; i < 11; i++) {
    const c = document.createElement('canvas');
    c.width = 600;
    c.height = 400;
    const pen = new T.Pen(c.getContext('2d', { willReadFrequently: true }));
    pen.ol = 0;
    pen.g.translate(300, 200);
    pen.g.scale(1.4, 1.2);
    pen.g.translate(-300, -200);
    T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 0.667),
      new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false })
    );
    const a = r() * Math.PI * 2, d = 620 + r() * 240;
    m.position.set(Math.cos(a) * d, 115 + r() * 130, Math.sin(a) * d);
    m.scale.setScalar(150 + r() * 130);
    m.userData.ndSkip = true;
    m.renderOrder = -1;
    scene.add(m);
    clouds.push(m);
  }
}

// ============================================================================
// DYNAMIC 3D GAGS: STEAMING HOT PHONE AURA + PUFFS & DREAM GLOW
// ============================================================================
const hotGlowMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(1.65, 1.65),
  new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,75,25', 0.62)), transparent: true, depthWrite: false })
);
hotGlowMesh.userData.ndSkip = true;
hotGlowMesh.visible = false;
scene.add(hotGlowMesh);

const hotPuffs = [];
for (let i = 0; i < 5; i++) {
  const pm = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#ffffff' : '#ffb36b', transparent: true, opacity: 0.85, depthWrite: false })
  );
  pm.userData.ndSkip = true;
  pm.visible = false;
  scene.add(pm);
  hotPuffs.push(pm);
}

const dreamGlowMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(2.2, 2.2),
  new THREE.MeshBasicMaterial({ map: P.tex(P.radial('80,235,140', 0.50)), transparent: true, depthWrite: false })
);
dreamGlowMesh.userData.ndSkip = true;
dreamGlowMesh.visible = false;
scene.add(dreamGlowMesh);

// ---------- 2D Bean-Head Billboard Cards ----------
const CW = 1200, CH = 2000, CM = 2.22;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM);
cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.54));

class Card {
  constructor() {
    const c = document.createElement('canvas');
    c.width = CW;
    c.height = CH;
    this.c = c;
    this.g = c.getContext('2d', { willReadFrequently: true });
    this.t = new THREE.CanvasTexture(this.c);
    this.t.colorSpace = THREE.SRGBColorSpace;
    this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat);
    this.mesh.userData.nd = cardNd(this.t);
    this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true })
    );
    this.blob.rotation.x = -Math.PI / 2;
    this.blob.userData.ndSkip = true;
    this.blob.renderOrder = 1;
    scene.add(this.mesh);
    scene.add(this.blob);
    this.key = '';
    this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return;
    this.key = key;
    const g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, CW, CH);
    g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g);
    fn(p);
    this.t.needsUpdate = true;
  }
}
const cards = [];
const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- Native 1080x1920 Render Targets & Post-Processing ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(fsGeo, mat));
  return s;
};

const inkU = {
  col: { value: rtColor.texture },
  nd: { value: rtNd.texture },
  res: { value: new THREE.Vector2(W, H) },
  px: { value: 2.5 },
  fogCol: { value: new THREE.Color() },
  sat: { value: 1.15 },
  lift: { value: new THREE.Color(0, 0, 0) },
  gain: { value: new THREE.Color(1, 1, 1) },
  vig: { value: 0.16 },
  flash: { value: 0 },
};
const inkScene = fs(new THREE.ShaderMaterial({
  uniforms: inkU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }`,
}));

const dofU = {
  src: { value: rtInk.texture },
  nd: { value: rtNd.texture },
  res: { value: new THREE.Vector2(W, H) },
  focus: { value: 8 },
  cinf: { value: 0 },
  near: { value: 1 },
};
const dofScene = fs(new THREE.ShaderMaterial({
  uniforms: dofU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  void main(){
    gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.));
  }`,
}));
dofScene.children[0].material.toneMapped = false;

// ---------- Per-Frame World & Actor Updates ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky);
  hemi.groundColor.set(L.ground);
  hemi.intensity = L.hemi;
  sun.color.set(L.sun);
  sun.intensity = L.sunI;
  scene.fog.color.set(L.fog);
  scene.fog.near = L.fogNear;
  scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop);
  skyU.hor.value.set(L.skyHor);
  skyU.sunCol.value.set(L.sunDisc || '#000');
  skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat;
  inkU.gain.value.set(L.gain || '#ffffff');
  inkU.lift.value.set(L.lift || '#000000');
}

function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80);
  sun.target.position.copy(focus);
  const ext = L.shadowExt || 26, sc = sun.shadow.camera;
  sc.left = -ext;
  sc.right = ext;
  sc.top = ext;
  sc.bottom = -ext;
  sc.near = 1;
  sc.far = 200;
  sc.updateProjectionMatrix();
}

function updateWorldState(S, f) {
  phoneAGroup.visible = !S.hidePhoneA;
  phoneBGroup.visible = !S.hidePhoneB;
  phoneAScreen.material = S.phoneACharging ? M.scrGreen : M.scrRed;
  phoneBScreen.material = S.hotPhoneB ? M.scrHot : M.scrGreen;

  chargerRigLeft.visible = !!S.chargerLeft;
  unpluggedCordLeft.visible = !!S.unpluggedLeft;
  chargerRigRight.visible = !!S.chargerRight;

  if (S.hotPhoneB) {
    hotGlowMesh.visible = true;
    hotGlowMesh.position.set(1.78, 0.72, -1.20);
    hotGlowMesh.scale.setScalar(1.0 + 0.14 * Math.sin(f * 0.35));
    hotGlowMesh.quaternion.copy(camera.quaternion);
    hotPuffs.forEach((pm, idx) => {
      pm.visible = true;
      const ph = ((f * 0.045) + idx / hotPuffs.length) % 1;
      const sway = Math.sin(f * 0.18 + idx * 1.7) * 0.10;
      pm.position.set(1.78 + sway, 0.65 + ph * 0.78, -1.22);
      pm.scale.setScalar(0.55 + ph * 1.35);
      pm.material.opacity = (1 - ph) * 0.85;
    });
  } else {
    hotGlowMesh.visible = false;
    hotPuffs.forEach((pm) => { pm.visible = false; });
  }

  if (S.dreamGlowPos) {
    const [dx, dy, dz] = S.dreamGlowPos;
    dreamGlowMesh.visible = true;
    dreamGlowMesh.position.set(dx, dy, dz);
    dreamGlowMesh.scale.setScalar(1.0 + 0.08 * Math.sin(f * 0.22));
    dreamGlowMesh.quaternion.copy(camera.quaternion);
  } else {
    dreamGlowMesh.visible = false;
  }
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true;
    c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1;
    c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff');
    c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    const gnd = a.ground ?? DECK;
    if (a.blob !== false && a.y < gnd + 0.6) {
      c.blob.visible = true;
      c.blob.position.set(a.x, gnd + 0.02, a.z);
      c.blob.scale.set(0.92 * s, 0.58 * s, 1);
    }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) {
        o.userData.vis0 = o.visible;
        o.visible = false;
        return;
      }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0;
      if (o.userData.vis0 !== undefined) {
        o.visible = o.userData.vis0;
        delete o.userData.vis0;
      }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(...C.look);
  camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  const W_ = worldAt(f);
  updateWorldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);

  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);

  // Pass A: Painted Toon Colour
  renderer.setRenderTarget(rtColor);
  renderer.setClearColor(0x000000, 1);
  renderer.clear();
  renderer.render(scene, camera);

  // Pass B: Normal + Depth
  const fog = scene.fog;
  scene.fog = null;
  const sm = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.autoUpdate = false;
  swapForNd(true);
  renderer.setRenderTarget(rtNd);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  renderer.render(scene, camera);
  swapForNd(false);
  scene.fog = fog;
  renderer.shadowMap.enabled = sm;
  renderer.shadowMap.autoUpdate = true;

  // Pass C: Ink Outlines + Color Grade
  const D = dofAt(f);
  inkU.px.value = 2.5;
  inkU.flash.value = C.flash || 0;
  inkU.vig.value = L.vig ?? 0.16;
  renderer.setRenderTarget(rtInk);
  renderer.render(inkScene, fsCam);

  // Pass D: Razor-Sharp Output (cinf === 0 enforced)
  dofU.focus.value = D.focus;
  dofU.cinf.value = D.cinf;
  dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null);
  renderer.render(dofScene, fsCam);
  return true;
};

window.TOTAL = TOTAL;
window.ready = true;
