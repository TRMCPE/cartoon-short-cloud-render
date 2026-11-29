import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

// ---------- Strict Native 1080x1920 Resolution Lock ----------
const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- Painted 2-Step Toon Materials ----------
const grad = (() => {
  const d = new Uint8Array([98, 98, 98, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });

const priceTex10k = P.texClamp(P.priceSignTex(false));
const priceTex5k = P.texClamp(P.priceSignTex(true));

const M = {
  grass: texM(P.grass(14), 48, 48),
  laterite: texM(P.lateriteEarth(23), 18, 12),
  walkway: texM(P.marketWalkway(37), 14, 3),
  bambooWeave: texM(P.bambooWeave(51), 2, 2),
  bananaLeaf: toon({ map: P.tex(P.bananaLeafTex(64), 2, 1), side: THREE.DoubleSide }),
  rainbowUmbrella: toon({ map: P.texClamp(P.rainbowUmbrellaTex()), side: THREE.DoubleSide }),
  blueWhiteTarp: toon({ map: P.tex(P.blueWhiteTarpTex(), 3, 2), side: THREE.DoubleSide }),
  orangeTarp: toon({ color: '#f06c24', side: THREE.DoubleSide }),
  mustardWall: texM(P.shophouseMustard(44), 4, 2),
  aquaWall: toon({ color: '#4db6b8' }),
  shutterGreen: toon({ map: P.texClamp(P.greenShutterTex()) }),
  roofTile: texM(P.clayTileRoof(11), 8, 2),
  marketSign: toon({ map: P.texClamp(P.khmerMarketSignTex()) }),
  scaleDial: toon({ map: P.texClamp(P.scaleDialTex()) }),
  palmBark: texM(P.sugarPalmBark(41), 1, 4),
  beam: texM(P.beam(2), 1, 2),
  bambooPole: toon({ color: '#b58d4d' }),
  woodDark: toon({ color: '#6b4426' }),
  whitePlaster: toon({ color: '#f7f4ec' }),
  crimsonTrim: toon({ color: '#a82428' }),
  gold: toon({ color: '#f2c138' }),
  emeraldTrim: toon({ color: '#1d7a4c' }),
  darkDoor: toon({ color: '#2b1e19' }),
  basinTurq: toon({ color: '#1ba39c', side: THREE.DoubleSide }),
  basinPink: toon({ color: '#e84393', side: THREE.DoubleSide }),
  basinRed: toon({ color: '#d63031', side: THREE.DoubleSide }),
  veggieGreen: toon({ color: '#2eb844' }),
  veggieLight: toon({ color: '#78db58' }),
  herbGreen: toon({ color: '#219645' }),
  chiliRed: toon({ color: '#e62229' }),
  limeGreen: toon({ color: '#7be036' }),
  eggplantPurple: toon({ color: '#6c2a8c' }),
  bananaYellow: toon({ color: '#ffe135' }),
  coconutGreen: toon({ color: '#58a832' }),
  terracottaPot: toon({ color: '#b8532e' }),
  scaleGreen: toon({ color: '#1e824c' }),
  chrome: toon({ color: '#dce3eb' }),
  plasticPink: toon({ color: '#ff8fb8', side: THREE.DoubleSide }),
  motoRed: toon({ color: '#9e1c28' }),
  remorkGreen: toon({ color: '#1c5e3c', side: THREE.DoubleSide }),
  tireDark: toon({ color: '#24272b' }),
  palmFrondDry: toon({ color: '#87683e', side: THREE.DoubleSide }),
  palmLeaf: toon({ color: '#467d2c', side: THREE.DoubleSide }),
  paddyGreen: toon({ color: '#6cc239' }),
  bundDirt: toon({ color: '#c4a678' }),
  hillFar: toon({ color: '#7db068' }),
};

// ---------- Anti-Glitch Locked Normal+Depth Shaders ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  transparent: false, blending: THREE.NoBlending, depthWrite: true, depthTest: true,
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
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k;
    uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t);
  }
  return g;
};

// ---------- Sky & Lights ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.ndSkip = true; sky.userData.sky = true; scene.add(sky);

const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.04; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 85, 760);

const DECK = 0.0;
const world = new THREE.Group(); scene.add(world);

// ============================================================================
// 1. CAMBODIAN OPEN-AIR MARKET GROUND & WIDE UNOBSTRUCTED SHOPPING AISLE
// ============================================================================
const lawn = add(new THREE.PlaneGeometry(520, 520), M.grass, 0, DECK - 0.045, 0, world, { cast: false });
lawn.rotation.x = -Math.PI / 2;

const marketEarth = add(new THREE.PlaneGeometry(64, 28), M.laterite, 0, DECK - 0.018, 1.5, world, { cast: false });
marketEarth.rotation.x = -Math.PI / 2;

// Clean Paved Market Shopping Aisle (ផ្លូវដើរមុខតូបបន្លែ: x = -22..+22, z = -1.05..+2.65)
add(tbox(44.0, 0.04, 3.70, 2.2), M.walkway, 0, DECK - 0.005, 0.80, world, { cast: false });
add(box(44.0, 0.06, 0.12), M.whitePlaster, 0, 0.015, 2.66, world, { cast: false });

// 3 Glowing Golden Step Markers on the Market Aisle (Scene 5: «ដើរមិនទាន់បានបីជំហានផង»)!
const stepMarkers = [];
for (let i = 0; i < 3; i++) {
  const grp = new THREE.Group();
  grp.position.set(0.65 + i * 0.82, DECK + 0.024, 0.55);
  grp.visible = false;
  scene.add(grp);
  const ring = add(new THREE.RingGeometry(0.20, 0.30, 24), new THREE.MeshBasicMaterial({ color: '#ffd644', side: THREE.DoubleSide }), 0, 0, 0, grp, { cast: false, receive: false });
  ring.rotation.x = -Math.PI / 2;
  ring.userData.ndSkip = true;
  const inner = add(new THREE.CircleGeometry(0.18, 20), new THREE.MeshBasicMaterial({ color: '#ff8c00', transparent: true, opacity: 0.45, side: THREE.DoubleSide }), 0, -0.002, 0, grp, { cast: false, receive: false });
  inner.rotation.x = -Math.PI / 2;
  inner.userData.ndSkip = true;
  stepMarkers.push(grp);
}

// ============================================================================
// 2. HERO CAMBODIAN VEGETABLE STALL (តូបបន្លែមីងអ្នកលក់ — Center Stage x=0, z=-1.65)
// ============================================================================
const heroStall = new THREE.Group();
heroStall.position.set(0.0, DECK, -1.65);
world.add(heroStall);

let priceSignMesh, scaleNeedleMesh;
{
  // Low Khmer Wooden Display Platform (w=3.56, d=1.24, top at y=0.56 — waist height, never blocks faces!)
  add(tbox(3.56, 0.10, 1.24, 1.5), M.beam, 0, 0.52, 0, heroStall);
  for (const lx of [-1.62, -0.55, 0.55, 1.62]) {
    for (const lz of [-0.52, 0.52]) {
      add(box(0.10, 0.50, 0.10), M.woodDark, lx, 0.25, lz, heroStall);
    }
  }
  // Cross-brace & front woven bamboo apron skirt
  add(tbox(3.36, 0.26, 0.04, 1.0), M.bambooWeave, 0, 0.30, 0.56, heroStall);

  // Raised Wooden Standing Plank Behind Stall for Seller (z = -0.82 -> world z = -2.47, y = 0.12)
  add(tbox(2.40, 0.12, 0.72, 1.5), M.beam, 0, 0.06, -0.82, heroStall);

  // Fresh Glossy Banana Leaves Lining the Stall Table (ស្លឹកចេកក្រាលតូប)!
  for (const bx of [-0.95, 0.0, 0.95]) {
    const leaf = add(new THREE.PlaneGeometry(1.08, 1.06), M.bananaLeaf, bx, 0.576, 0.02, heroStall, { cast: false });
    leaf.rotation.x = -Math.PI / 2;
    leaf.rotation.z = bx * 0.06;
  }

  // --- A. Left Zone (x = -1.25): Cambodian Green Spring Scale (ជញ្ជីងផ្សារ) + 10,000៛ Cardboard Sign ---
  const scaleG = new THREE.Group(); scaleG.position.set(-1.32, 0.57, 0.12); heroStall.add(scaleG);
  add(box(0.32, 0.24, 0.24), M.scaleGreen, 0, 0.12, 0, scaleG);
  const dial = add(new THREE.PlaneGeometry(0.22, 0.22), M.scaleDial, 0, 0.12, 0.125, scaleG, { cast: false });
  scaleNeedleMesh = dial;
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.10, 8), M.chrome, 0, 0.27, 0, scaleG);
  add(new THREE.CylinderGeometry(0.22, 0.16, 0.05, 14), M.chrome, 0, 0.32, 0, scaleG); // shiny weighing pan

  // Cardboard Price Sign on Short Bamboo Stick («10,000៛» -> «5,000៛!»)
  add(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 6), M.bambooPole, -0.92, 0.74, 0.36, heroStall);
  const priceMat = toon({ map: priceTex10k, side: THREE.DoubleSide });
  priceSignMesh = add(new THREE.PlaneGeometry(0.46, 0.27), priceMat, -0.92, 0.92, 0.38, heroStall, { cast: false });
  priceSignMesh.rotation.y = 0.12;

  // --- B. Center Zone (x = -0.35 .. +0.35): Chong-ae Woven Trays of Lush Khmer Greens, Cabbages & Eggplants ---
  const chongAeTray = (tx, tz, r = 0.38) => {
    const tg = new THREE.Group(); tg.position.set(tx, 0.58, tz); heroStall.add(tg);
    add(new THREE.CylinderGeometry(r, r * 0.92, 0.045, 18), M.bambooWeave, 0, 0.022, 0, tg);
    const rim = add(new THREE.TorusGeometry(r, 0.025, 8, 22), M.woodDark, 0, 0.045, 0, tg);
    rim.rotation.x = Math.PI / 2;
    return tg;
  };

  // Tray 1: Crisp Morning Glory & Bok Choy Bundles (ត្រកួន & ស្ពៃតឿ)
  const trayGreens = chongAeTray(-0.42, 0.06, 0.40);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, rad = 0.12 + (i % 2) * 0.12;
    const bnd = add(new THREE.ConeGeometry(0.11, 0.32, 7), i % 2 ? M.veggieGreen : M.veggieLight, Math.cos(a) * rad, 0.13, Math.sin(a) * rad, trayGreens);
    bnd.rotation.z = Math.cos(a) * 0.55; bnd.rotation.x = Math.sin(a) * 0.55;
  }
  add(new THREE.SphereGeometry(0.14, 10, 8), M.veggieLight, -0.05, 0.16, 0.0, trayGreens);
  add(new THREE.SphereGeometry(0.13, 10, 8), M.veggieGreen, 0.12, 0.15, -0.06, trayGreens);

  // Tray 2: Glossy Purple Eggplants (ត្រប់វែង) & Round Pale-Green Cabbages (ស្ពៃក្ដោប)
  const trayCab = chongAeTray(0.26, -0.08, 0.36);
  for (const [cx_, cz_] of [[-0.12, -0.08], [0.12, -0.06], [0.0, 0.12]]) {
    add(new THREE.SphereGeometry(0.135, 12, 10), M.veggieLight, cx_, 0.14, cz_, trayCab);
  }
  for (let k = 0; k < 5; k++) {
    const eg = add(new THREE.CylinderGeometry(0.038, 0.048, 0.26, 8), M.eggplantPurple, -0.14 + k * 0.07, 0.11, 0.16, trayCab);
    eg.rotation.z = 1.35; eg.rotation.y = 0.25 * (k - 2);
  }

  // --- C. Front-Right Bonus Zone (x = +0.62 .. +1.42): CHILIES (ម្ទេស), HERBS (ជី), LIMES (ក្រូចឆ្មារ)! ---
  const plasticBasin = (bx, bz, r, mat) => {
    const bg = new THREE.Group(); bg.position.set(bx, 0.58, bz); heroStall.add(bg);
    add(new THREE.CylinderGeometry(r, r * 0.80, 0.11, 16), mat, 0, 0.055, 0, bg);
    const brim = add(new THREE.TorusGeometry(r, 0.022, 8, 20), mat, 0, 0.11, 0, bg);
    brim.rotation.x = Math.PI / 2;
    return bg;
  };

  // 1. Red Bird's-Eye Chilies Heap (ម្ទេសទុំក្រហម) in Woven Basket at x = +0.66, z = +0.24
  const trayChili = chongAeTray(0.68, 0.24, 0.25);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, rr = (i % 3) * 0.065;
    const ch = add(new THREE.ConeGeometry(0.028, 0.13, 6), M.chiliRed, Math.cos(a) * rr, 0.08 + (i % 2) * 0.03, Math.sin(a) * rr, trayChili);
    ch.rotation.z = 1.15 * Math.cos(a); ch.rotation.x = 1.15 * Math.sin(a);
  }

  // 2. Fragrant Khmer Herbs Heap (ជីរគ្រប់មុខ) in Hot-Pink Plastic Basin at x = +1.06, z = +0.18
  const basinHerb = plasticBasin(1.06, 0.18, 0.23, M.basinPink);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, rr = (i % 2) * 0.09;
    const hb = add(new THREE.SphereGeometry(0.085, 8, 7), i % 2 ? M.herbGreen : M.veggieGreen, Math.cos(a) * rr, 0.13, Math.sin(a) * rr, basinHerb);
    hb.scale.set(1.1, 0.75, 1.1);
  }

  // 3. Round Green Cambodian Limes Heap (ក្រូចឆ្មារ) in Turquoise Plastic Basin at x = +1.44, z = +0.24
  const basinLime = plasticBasin(1.44, 0.24, 0.23, M.basinTurq);
  for (let i = 0; i < 12; i++) {
    const a = (i / 9) * Math.PI * 2, rr = i < 3 ? 0.04 : 0.12;
    const ly = i < 3 ? 0.16 : 0.115;
    add(new THREE.SphereGeometry(0.052, 10, 8), M.limeGreen, Math.cos(a) * rr, ly, Math.sin(a) * rr, basinLime);
  }

  // Hanging Pink Market Plastic Bags on Rear-Right Bamboo Rack (x = +1.68, z = -0.45)
  add(new THREE.CylinderGeometry(0.03, 0.035, 1.55, 8), M.bambooPole, 1.68, 0.78, -0.45, heroStall);
  add(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 6), M.bambooPole, 1.56, 1.48, -0.45, heroStall).rotation.z = Math.PI / 2;
  const bagHang = add(box(0.18, 0.30, 0.04), M.plasticPink, 1.48, 1.30, -0.45, heroStall);
  bagHang.rotation.z = 0.08;

  // Giant Iconic Rainbow-Striped Cambodian Market Umbrella (ឆ័ត្រផ្សារពណ៌ឥន្ទធនូ)
  // Pole placed cleanly at rear-left (x = -1.62, z = -0.85) & canopy high at y = 3.42 so ZERO shots are occluded!
  const umbG = new THREE.Group(); umbG.position.set(-0.15, 0, -0.88); heroStall.add(umbG);
  add(new THREE.CylinderGeometry(0.042, 0.048, 3.55, 10), M.bambooPole, -1.42, 1.77, 0, umbG);
  // Angled support arm to center canopy high above stall
  const arm = add(new THREE.CylinderGeometry(0.032, 0.032, 1.52, 8), M.bambooPole, -0.72, 3.35, 0.12, umbG);
  arm.rotation.z = -1.28;
  const canopy = add(new THREE.ConeGeometry(2.55, 0.72, 8, 1, true), M.rainbowUmbrella, 0.0, 3.56, 0.22, umbG);
  canopy.rotation.x = -0.10; // tilted slightly back so underside colors frame the stall beautifully!
  add(new THREE.ConeGeometry(0.08, 0.22, 8), M.gold, 0.0, 3.98, 0.18, umbG);

  // Woven Storage Baskets (កញ្ជើ) tucked cleanly under the stall platform
  add(new THREE.CylinderGeometry(0.28, 0.22, 0.34, 12), M.bambooWeave, -1.05, 0.17, 0.05, heroStall);
  add(new THREE.CylinderGeometry(0.26, 0.20, 0.32, 12), M.bambooWeave, 1.05, 0.16, 0.05, heroStall);
}

// ============================================================================
// 3. NEIGHBOR STALLS (FRUIT STALL LEFT & SPICE/POTTERY STALL RIGHT) + REMORK!
// ============================================================================
// Left Neighbor: Tropical Banana & Young Coconut Stall (តូបផ្លែឈើ — x = -5.3, z = -2.05)
{
  const leftStall = new THREE.Group(); leftStall.position.set(-5.35, DECK, -2.05); world.add(leftStall);
  add(tbox(2.8, 0.10, 1.2, 1.5), M.beam, 0, 0.54, 0, leftStall);
  for (const lx of [-1.25, 1.25]) for (const lz of [-0.5, 0.5]) add(box(0.09, 0.52, 0.09), M.woodDark, lx, 0.26, lz, leftStall);
  for (const px of [-1.32, 1.32]) add(new THREE.CylinderGeometry(0.038, 0.042, 3.25, 8), M.bambooPole, px, 1.62, -0.45, leftStall);
  const tarpL = add(new THREE.PlaneGeometry(3.2, 2.2), M.blueWhiteTarp, 0, 3.22, -0.05, leftStall);
  tarpL.rotation.x = -1.32;
  // Stacked Green Coconuts (ដូងខ្ចី) & Golden Banana Bunches (ស្និតចេកទុំ)
  for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.14, 10, 8), M.coconutGreen, -0.65 + (i % 3) * 0.28, 0.70 + Math.floor(i / 3) * 0.22, 0.1, leftStall);
  for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(0.15, 0.055, 7, 12, Math.PI), M.bananaYellow, 0.45 + i * 0.22, 0.68, 0.12, leftStall);
}

// Right Neighbor: Terracotta Kampong Chhnang Pots & Dry Goods Stall (តូបឆ្នាំងដី — x = +5.35, z = -2.05)
{
  const rightStall = new THREE.Group(); rightStall.position.set(5.35, DECK, -2.05); world.add(rightStall);
  add(tbox(2.8, 0.10, 1.2, 1.5), M.beam, 0, 0.54, 0, rightStall);
  for (const lx of [-1.25, 1.25]) for (const lz of [-0.5, 0.5]) add(box(0.09, 0.52, 0.09), M.woodDark, lx, 0.26, lz, rightStall);
  add(new THREE.CylinderGeometry(0.04, 0.045, 3.3, 8), M.bambooPole, 0.95, 1.65, -0.48, rightStall);
  const canR = add(new THREE.ConeGeometry(2.05, 0.62, 8, 1, true), M.orangeTarp, 0.15, 3.32, 0.05, rightStall);
  canR.rotation.x = -0.10;
  // Terracotta clay pots & woven Ongrut fish trap
  for (const px of [-0.75, -0.22, 0.30]) {
    add(new THREE.SphereGeometry(0.18, 12, 10), M.terracottaPot, px, 0.74, 0.08, rightStall);
    add(new THREE.CylinderGeometry(0.12, 0.09, 0.08, 10), M.terracottaPot, px, 0.91, 0.08, rightStall);
  }
  add(new THREE.ConeGeometry(0.24, 0.52, 10, 1, true), M.bambooWeave, 0.88, 0.85, 0.05, rightStall);
}

// Authentic Two-Piece Cambodian Remork (រ៉ឺម៉កខ្មែរ) at Stage Left x = -9.4, z = -1.35!
{
  const remG = new THREE.Group(); remG.position.set(-9.4, DECK, -1.35); remG.rotation.y = 0.42; world.add(remG);
  // 1. Front Step-Through Moto
  for (const wx of [0.85, 1.65]) add(new THREE.TorusGeometry(0.28, 0.05, 8, 16), M.tireDark, wx, 0.32, 0, remG);
  add(box(0.82, 0.32, 0.28), M.motoRed, 1.22, 0.52, 0, remG);
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), M.chrome, 1.55, 0.78, 0, remG);
  // 2. Curved Swan-Neck Hitch Bar
  add(box(0.65, 0.06, 0.06), M.tireDark, 0.52, 0.58, 0, remG);
  // 3. Rear 2-Wheeled 4-Pole Canopy Carriage
  for (const wz of [-0.62, 0.62]) add(new THREE.TorusGeometry(0.30, 0.055, 8, 16), M.tireDark, -0.35, 0.34, wz, remG);
  add(box(1.35, 0.14, 1.16), M.woodDark, -0.35, 0.46, 0, remG);
  add(box(1.30, 0.36, 0.10), M.motoRed, -0.35, 0.72, -0.54, remG);
  add(box(1.30, 0.36, 0.10), M.motoRed, -0.35, 0.72, 0.54, remG);
  for (const cx_ of [-0.95, 0.25]) for (const cz_ of [-0.52, 0.52]) {
    add(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 6), M.chrome, cx_, 1.22, cz_, remG);
  }
  add(box(1.48, 0.12, 1.28), M.remorkGreen, -0.35, 1.92, 0, remG);
}

// Step-Through Cambodian Motorbike (ម៉ូតូអាសង់) with Front Basket at Stage Right x = +9.2, z = -1.45
{
  const motoG = new THREE.Group(); motoG.position.set(9.2, DECK, -1.45); motoG.rotation.y = -0.48; world.add(motoG);
  for (const wx of [-0.48, 0.48]) add(new THREE.TorusGeometry(0.28, 0.048, 8, 16), M.tireDark, wx, 0.32, 0, motoG);
  add(box(0.86, 0.28, 0.24), M.motoRed, -0.04, 0.52, 0, motoG);
  add(new THREE.CylinderGeometry(0.025, 0.025, 0.52, 6), M.chrome, 0.38, 0.74, 0, motoG);
  add(box(0.22, 0.20, 0.26), M.chrome, 0.50, 0.80, 0, motoG); // wire front market basket!
}

// ============================================================================
// 4. CAMBODIAN MARKET SHOPHOUSE ROW (ផ្ទះល្វែងផ្សារខ្មែរ) & SUGAR PALM HORIZON
// ============================================================================
const marketHall = new THREE.Group(); marketHall.position.set(0, DECK, -6.85); world.add(marketHall);
{
  // Two-story Mustard-Ochre & Aqua Cambodian Shophouses framing the market background
  add(tbox(22.0, 3.4, 0.5, 2.5), M.mustardWall, 0, 1.70, 0, marketHall);
  add(box(22.2, 0.48, 0.55), M.whitePlaster, 0, 0.24, 0, marketHall);
  add(tbox(22.0, 3.1, 0.5, 2.5), M.mustardWall, 0, 5.05, 0, marketHall);
  add(box(22.4, 0.22, 0.75), M.whitePlaster, 0, 3.45, 0.12, marketHall);

  // Shophouse Bays with Dark Open Archways & Propped Forest-Green Louvered Shutters!
  for (const bx of [-8.0, -4.0, 0.0, 4.0, 8.0]) {
    add(box(1.55, 2.35, 0.56), M.darkDoor, bx, 1.25, 0.02, marketHall);
    add(box(0.28, 6.5, 0.58), M.whitePlaster, bx - 2.0, 3.25, 0.04, marketHall);
    // Upper green louvered windows
    add(box(1.02, 1.36, 0.54), M.darkDoor, bx, 5.05, 0.02, marketHall);
    const shL = add(box(0.46, 1.32, 0.06), M.shutterGreen, bx - 0.42, 5.05, 0.32, marketHall);
    shL.rotation.y = -0.44;
    const shR = add(box(0.46, 1.32, 0.06), M.shutterGreen, bx + 0.42, 5.05, 0.32, marketHall);
    shR.rotation.y = 0.44;
  }
  add(box(0.28, 6.5, 0.58), M.whitePlaster, 10.0, 3.25, 0.04, marketHall);

  // Central Cobalt-Blue Khmer Market Header Banner («ផ្សារបន្លែខ្មែរ»)!
  add(new THREE.PlaneGeometry(4.6, 1.32), M.marketSign, 0, 3.55, 0.54, marketHall, { cast: false });

  // Terracotta Tiled Market Roof + Khmer Finial Gables
  for (const s of [-1, 1]) {
    const rf = add(tbox(22.8, 0.22, 2.6, 2.0), M.roofTile, 0, 7.25, s * 0.98, marketHall);
    rf.rotation.x = s * 0.54;
  }
  add(box(22.9, 0.18, 0.28), M.whitePlaster, 0, 7.92, 0, marketHall);
  add(box(22.9, 0.10, 0.16), M.emeraldTrim, 0, 6.62, 1.85, marketHall);
}

// Distant Emerald Rice Paddies & Bund-Only Sugar Palms (ដើមត្នោត) Behind the Market!
const paddy = add(new THREE.PlaneGeometry(240, 42), M.paddyGreen, 0, DECK - 0.02, -28, world, { cast: false });
paddy.rotation.x = -Math.PI / 2;
add(box(240, 0.28, 0.9), M.bundDirt, 0, 0.12, -16.5, world, { cast: false });

const sugarPalm = (x, z, h = 12.6) => {
  const g = new THREE.Group(); g.position.set(x, DECK, z); world.add(g);
  add(new THREE.CylinderGeometry(0.24, 0.42, 1.1, 12), M.woodDark, 0, 0.55, 0, g);
  add(new THREE.CylinderGeometry(0.15, 0.22, h - 0.85, 12), M.palmBark, 0, 0.85 + (h - 0.85) / 2, 0, g);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const dry = add(new THREE.ConeGeometry(0.36, 1.35, 4), M.palmFrondDry, Math.cos(a) * 0.45, h - 0.55, Math.sin(a) * 0.45, g);
    dry.scale.set(1, 1, 0.22); dry.rotation.order = 'YXZ'; dry.rotation.y = -a + Math.PI / 2; dry.rotation.x = 2.25;
  }
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2, tier = k % 2;
    const frond = add(new THREE.ConeGeometry(0.58, 2.35, 5), M.palmLeaf, Math.cos(a) * 0.95, h + 0.15 + tier * 0.28, Math.sin(a) * 0.95, g);
    frond.scale.set(1, 1, 0.18); frond.rotation.order = 'YXZ';
    frond.rotation.y = -a + Math.PI / 2; frond.rotation.x = tier ? 0.72 : 1.28;
  }
};
[[-21, -16.5, 12.8], [-14.2, -16.5, 13.4], [13.8, -16.5, 12.9], [20.5, -16.5, 13.2], [-5.2, -25.0, 13.6], [6.8, -25.0, 13.3]].forEach(([x, z, h]) => sugarPalm(x, z, h));

// Distant Phnom hills & Painted Billboard Clouds
{
  const rm = P.rng(119);
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI * 0.88 + (i / 10) * Math.PI * 0.88, d = 230 + rm() * 110;
    const h = add(new THREE.SphereGeometry(38 + rm() * 28, 16, 10), M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, world, { cast: false });
    h.scale.y = 0.45 + rm() * 0.22;
  }
}

const clouds = [];
{
  const r = P.rng(94);
  for (let i = 0; i < 12; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400;
    const pen = new T.Pen(c.getContext('2d', { willReadFrequently: true })); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 620 + r() * 240;
    m.position.set(Math.cos(a) * d, 115 + r() * 135, Math.sin(a) * d);
    m.scale.setScalar(150 + r() * 130);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  }
}

// ============================================================================
// 5. DYNAMIC STORY FX MESHES (COMPUTER LASER SCAN, OSCAR SPOTLIGHT, GOLD AURA)
// ============================================================================
// A. Terminator / Computer Veggie Laser Scan Cone (Scene 3: «ភ្នែកគាត់ស្កេនបន្លែដូចកុំព្យូទ័រ!»)
const laserBeamMat = new THREE.MeshBasicMaterial({ color: '#00f5d4', transparent: true, opacity: 0.30, side: THREE.DoubleSide, depthWrite: false });
const laserBeamMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.65), laserBeamMat);
laserBeamMesh.userData.ndSkip = true; laserBeamMesh.visible = false; laserBeamMesh.renderOrder = 3;
scene.add(laserBeamMesh);

const laserLineMat = new THREE.MeshBasicMaterial({ color: '#ff2a55', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
const laserLineMesh = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.035, 0.035), laserLineMat);
laserLineMesh.userData.ndSkip = true; laserLineMesh.visible = false; laserLineMesh.renderOrder = 4;
scene.add(laserLineMesh);

// B. Theatrical Golden Oscar Spotlight Cone (Scene 4: «ក្បាច់សម្តែងកម្រិតអូស្ការ...»)
const oscarConeMat = new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
const oscarConeMesh = new THREE.Mesh(new THREE.ConeGeometry(1.15, 5.2, 20, 1, true), oscarConeMat);
oscarConeMesh.userData.ndSkip = true; oscarConeMesh.visible = false; oscarConeMesh.renderOrder = 1;
scene.add(oscarConeMesh);

// C. Supreme Market Master Golden / Emerald Aura Halo
const auraGoldTex = P.tex(P.radial('255,214,68', 0.62));
const auraCyanTex = P.tex(P.radial('0,245,212', 0.55));
const auraHaloMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(3.2, 3.2),
  new THREE.MeshBasicMaterial({ map: auraGoldTex, transparent: true, depthWrite: false })
);
auraHaloMesh.userData.ndSkip = true; auraHaloMesh.visible = false; scene.add(auraHaloMesh);

// ---------- 2D Bean-Head Billboard Cards ----------
const CW = 1200, CH = 2000, CM = 2.22;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM);
cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.56));

class Card {
  constructor() {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH;
    this.c = c; this.g = c.getContext('2d', { willReadFrequently: true });
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat);
    this.mesh.userData.nd = cardNd(this.t);
    this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = [];
const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- Native 1080x1920 Render Targets & Post-Processing ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };

const inkU = {
  col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) },
  px: { value: 2.5 }, fogCol: { value: new THREE.Color() }, sat: { value: 1.16 },
  lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.16 }, flash: { value: 0 },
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
      float graz = clamp(abs(n.z) / .34, .06, 1.);
      e = max(e, smoothstep(.006, .022, ((ds - d)/d) * graz));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(65., 185., d)*.92);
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

const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 8 }, cinf: { value: 0 }, near: { value: 1 } };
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
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor);
  skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}

function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 28, sc = sun.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200;
  sc.updateProjectionMatrix();
}

function updateWorldState(W_, f) {
  // 1. Stall Price Sign Flip («10,000៛» -> «5,000៛!» after Mom's half-price chop!)
  if (priceSignMesh) {
    priceSignMesh.material.map = W_.priceSlashed ? priceTex5k : priceTex10k;
    priceSignMesh.rotation.z = W_.priceShake ? Math.sin(f * 0.9) * 0.16 : 0;
  }

  // 2. Computer Veggie Scan Laser Sweep (Scene 3)
  if (W_.laserScan) {
    const sweep = Math.sin(f * 0.28) * 1.15;
    laserBeamMesh.visible = true;
    laserBeamMesh.position.set(sweep * 0.45, 1.05, -0.82);
    laserBeamMesh.rotation.x = -0.68;
    laserBeamMesh.rotation.z = sweep * 0.12;
    laserLineMesh.visible = true;
    laserLineMesh.position.set(0.15, 0.72 + Math.sin(f * 0.34) * 0.10, -1.48 + Math.cos(f * 0.28) * 0.28);
  } else {
    laserBeamMesh.visible = false;
    laserLineMesh.visible = false;
  }

  // 3. Oscar-Level Dramatic Walk-Away Spotlight (Scene 4)
  if (W_.oscarSpot) {
    oscarConeMesh.visible = true;
    oscarConeMesh.position.set(W_.oscarPos[0], 2.55, W_.oscarPos[1]);
  } else {
    oscarConeMesh.visible = false;
  }

  // 4. 1-2-3 Market Step Rings (Scene 5: «ដើរមិនទាន់បានបីជំហានផង»)
  const sc = W_.stepCount || 0;
  for (let i = 0; i < 3; i++) {
    stepMarkers[i].visible = i < sc;
    if (i < sc) {
      const pulse = 1.0 + 0.08 * Math.sin((f + i * 7) * 0.32);
      stepMarkers[i].scale.setScalar(pulse);
    }
  }

  // 5. Golden / Cyan Aura Halo
  if (W_.aura) {
    auraHaloMesh.visible = true;
    auraHaloMesh.material.map = W_.auraCyan ? auraCyanTex : auraGoldTex;
    auraHaloMesh.position.set(W_.auraPos[0], W_.auraPos[1], W_.auraPos[2]);
    auraHaloMesh.scale.setScalar((W_.auraScale || 1.0) * (1.0 + 0.08 * Math.sin(f * 0.28)));
    auraHaloMesh.quaternion.copy(camera.quaternion);
  } else {
    auraHaloMesh.visible = false;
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
    if (a.blob !== false && a.y < gnd + 0.85) {
      c.blob.visible = true;
      c.blob.position.set(a.x, gnd + 0.024, a.z);
      c.blob.scale.set((a.blobW || 0.92) * s, 0.58 * s, 1);
    }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0;
      if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();

  const W_ = worldAt(f);
  updateWorldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);

  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);

  // Pass A: Painted Toon Colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);

  // Pass B: Normal + Depth
  const fog = scene.fog; scene.fog = null;
  const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;

  // Pass C: Ink Outlines + Color Grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = C.flash || 0; inkU.vig.value = L.vig ?? 0.16;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);

  // Pass D: Razor-Sharp Output (cinf === 0 enforced)
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};

window.TOTAL = TOTAL;
window.ready = true;
