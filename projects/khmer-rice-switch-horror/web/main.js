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
  grass: texM(P.grass(7), 40, 40),
  path: texM(P.gardenPath(15), 6, 2),
  tile: texM(P.courtyardTile(13), 5, 3),
  kitchenTile: texM(P.kitchenWallTile(23), 3, 2),
  rawRiceWater: texM(P.rawRiceWater(31), 1, 1),
  teak: texM(P.planks(1, 28, 44, 48), 3, 2),
  creamWall: texM(P.plaster(8, 40, 38, 89), 4, 2),
  mintCab: toon({ color: '#5ec8af' }),
  skyTrim: toon({ color: '#2b8cd6' }),
  cushionBlue: toon({ color: '#4da6e8' }),
  beam: texM(P.beam(2), 1, 2),
  roof: texM(P.clayTileRoof(9), 5, 2),
  white: toon({ color: '#f7f5ef' }),
  porcelain: toon({ color: '#ffffff' }),
  chrome: toon({ color: '#cfd9e2' }),
  stainless: toon({ color: '#b4c2cf' }),
  darkSlate: toon({ color: '#232936' }),
  tireBlack: toon({ color: '#1c2028' }),
  cordBlack: toon({ color: '#222630' }),
  gold: toon({ color: '#ffd23f' }),
  coral: toon({ color: '#e04f3e' }),
  motoRed: toon({ color: '#dc3535' }),
  redAccent: toon({ color: '#e63946' }),
  leafGreen: toon({ color: '#39b566' }),
  broomStraw: toon({ color: '#eab84b' }),
  bamboo: toon({ color: '#b87a44' }),
  iceBlue: toon({ color: '#7ce4ff' }),
  ledOff: toon({ color: '#4c5566' }),
  warmYellowOn: new THREE.MeshBasicMaterial({ color: '#ffdf38' }),
  cookRedOn: new THREE.MeshBasicMaterial({ color: '#ff3b30' }),
  headlightOn: new THREE.MeshBasicMaterial({ color: '#fff8c4' }),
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

// 1. Clean Rollo Lawn & Front Driveway Path
const lawn = add(new THREE.PlaneGeometry(480, 480), M.grass, 0, DECK - 0.02, 0, world, { cast: false });
lawn.rotation.x = -Math.PI / 2;

const frontWalk = add(new THREE.PlaneGeometry(22.0, 3.2), M.path, -1.0, DECK + 0.004, 3.15, world, { cast: false });
frontWalk.rotation.x = -Math.PI / 2;
const gateDrive = add(new THREE.PlaneGeometry(3.2, 6.2), M.path, -4.45, DECK + 0.005, 0.45, world, { cast: false });
gateDrive.rotation.x = -Math.PI / 2;

// ============================================================================
// CLEAN ROLLO CAMBODIAN FAMILY HOME — 3 UNOBSTRUCTED SIGHTLINE ZONES:
//   Zone A (x = -4.45): Front Gate & Mom's Dynamic 3D Red Scooter (ម៉ូតូម៉ែ)
//   Zone B (x = +0.15): Open Kitchen Counter, Hero 3D Electric Rice Cooker, Wall Outlet & Broom
//   Zone C (x = +4.10): Cozy Daybed Lounge (ដេកលេងទូរស័ព្ទ)
// ============================================================================
const houseG = new THREE.Group();
houseG.position.set(0, DECK, 0);
world.add(houseG);

let frontGatePivot, motoGroup, motoWheelF, motoWheelR, motoBeamMesh, motoMarketBag;
let cookerLidPivot, cookerLeverPivot, warmLedMesh, cookLedMesh, warmGlowMesh, cookGlowMesh;
let coldIceCrystalsGroup, plugPluggedGroup, plugUnpluggedGroup, wallBroomGroup;
let clockHourHand, clockMinHand;

{
  // Wide tiled veranda terrace (x = -2.6..+6.8, z = -3.0..+2.15) — 100% open front sightlines!
  add(tbox(9.6, 0.08, 5.2, 2), M.tile, 2.10, -0.03, -0.45, houseG, { cast: false });
  add(box(9.8, 0.10, 0.18), M.white, 2.10, 0.01, 2.18, houseG, { cast: false });

  // Outer roof columns strictly at x = -2.45 (behind z = -2.45!) and far right x = +6.75 so front stage is 100% clear!
  for (const [px, pz] of [[-2.45, -2.45], [6.75, 1.85]]) {
    add(box(0.36, 0.18, 0.36), M.white, px, 0.09, pz, houseG);
    add(tbox(0.24, 3.65, 0.24, 1.5), M.beam, px, 1.98, pz, houseG);
  }

  // Main back house wall behind Kitchen + Lounge (x = -2.55..+6.75, strictly behind at z = -2.75)
  add(tbox(9.35, 3.75, 1.6, 2), M.creamWall, 2.10, 1.87, -3.55, houseG);
  add(tbox(9.40, 0.86, 0.08, 2), M.teak, 2.10, 0.43, -2.71, houseG);
  // Tiled kitchen backsplash behind Zone B
  add(tbox(2.90, 1.15, 0.06, 1.2), M.kitchenTile, 0.15, 1.42, -2.69, houseG);

  // Clean bright windows behind Lounge (x = +3.45 & +5.25)
  for (const wx of [3.35, 5.15]) {
    add(box(1.28, 1.18, 0.12), M.white, wx, 1.92, -2.70, houseG);
    add(box(1.08, 0.98, 0.08), M.skyTrim, wx, 1.92, -2.66, houseG);
    add(box(1.36, 0.10, 0.18), M.beam, wx, 1.28, -2.65, houseG);
  }

  // Warm terracotta hipped roof (cast: false so bright sunlight illuminates kitchen & rice cooker!)
  add(tbox(9.9, 0.22, 3.2, 2), M.white, 2.10, 3.76, -2.05, houseG, { cast: false });
  for (const s of [-1, 1]) {
    const rf = add(tbox(10.4, 0.22, 3.5, 2), M.roof, 2.10, 4.72, -2.30 + s * 1.50, houseG, { cast: false });
    rf.rotation.x = s * 0.52;
  }
  add(box(10.5, 0.16, 0.26), M.white, 2.10, 5.50, -2.30, houseG, { cast: false });

  // --------------------------------------------------------------------------
  // ZONE A: FRONT YARD GATE & MOM'S DYNAMIC 3D CARTOON SCOOTER (x = -4.45)
  // --------------------------------------------------------------------------
  const gateG = new THREE.Group();
  gateG.position.set(-4.45, 0, -2.15);
  houseG.add(gateG);
  for (const gx of [-1.45, 1.45]) {
    add(box(0.42, 1.68, 0.42), M.white, gx, 0.84, 0, gateG);
    add(box(0.50, 0.14, 0.50), M.coral, gx, 1.72, 0, gateG);
  }
  // Hinged Clean Rollo Sky-Blue & White Front Gate Leaf
  frontGatePivot = new THREE.Group();
  frontGatePivot.position.set(-1.24, 0, 0);
  gateG.add(frontGatePivot);
  add(box(2.44, 0.09, 0.07), M.skyTrim, 1.22, 1.26, 0, frontGatePivot);
  add(box(2.44, 0.09, 0.07), M.skyTrim, 1.22, 0.32, 0, frontGatePivot);
  for (let px = 0.14; px <= 2.35; px += 0.28) {
    add(box(0.09, 1.18, 0.06), M.white, px, 0.80, 0, frontGatePivot);
  }

  // Dynamic 3D Classic Khmer Mom Red Scooter (ម៉ូតូម៉ែ) — faces +X in local coords!
  motoGroup = new THREE.Group();
  motoGroup.position.set(-4.45, 0, 0.55);
  world.add(motoGroup);
  {
    // Wheels (radius 0.26)
    motoWheelR = new THREE.Group();
    motoWheelR.position.set(-0.54, 0.26, 0);
    motoGroup.add(motoWheelR);
    add(new THREE.TorusGeometry(0.20, 0.068, 10, 22), M.tireBlack, 0, 0, 0, motoWheelR);
    add(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 14), M.chrome, 0, 0, 0, motoWheelR).rotation.x = Math.PI / 2;
    add(box(0.24, 0.03, 0.06), M.white, 0, 0, 0, motoWheelR);

    motoWheelF = new THREE.Group();
    motoWheelF.position.set(0.56, 0.26, 0);
    motoGroup.add(motoWheelF);
    add(new THREE.TorusGeometry(0.20, 0.068, 10, 22), M.tireBlack, 0, 0, 0, motoWheelF);
    add(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 14), M.chrome, 0, 0, 0, motoWheelF).rotation.x = Math.PI / 2;
    add(box(0.24, 0.03, 0.06), M.white, 0, 0, 0, motoWheelF);

    // Step-through floorboard, rear red body cowling & front red leg shield
    add(box(0.76, 0.09, 0.34), M.darkSlate, -0.02, 0.28, 0, motoGroup);
    add(box(0.66, 0.34, 0.38), M.motoRed, -0.44, 0.48, 0, motoGroup);
    add(box(0.62, 0.11, 0.34), M.darkSlate, -0.42, 0.70, 0, motoGroup); // padded seat
    // Front angled steering column & white/red leg apron
    const stem = add(box(0.16, 0.72, 0.36), M.white, 0.40, 0.62, 0, motoGroup);
    stem.rotation.z = 0.22;
    const shield = add(box(0.12, 0.56, 0.44), M.motoRed, 0.34, 0.54, 0, motoGroup);
    shield.rotation.z = 0.22;
    add(box(0.28, 0.12, 0.26), M.motoRed, 0.56, 0.48, 0, motoGroup); // front mudguard

    // Handlebars & round glowing headlight
    add(new THREE.CylinderGeometry(0.024, 0.024, 0.68, 10), M.chrome, 0.33, 0.98, 0, motoGroup).rotation.x = Math.PI / 2;
    add(box(0.16, 0.16, 0.22), M.motoRed, 0.38, 0.98, 0, motoGroup);
    const hl = add(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 16), M.headlightOn, 0.47, 0.98, 0, motoGroup, { cast: false });
    hl.rotation.z = Math.PI / 2;

    // Dramatic volumetric headlight cone (ndSkip so zero black outline box!)
    const coneGeo = new THREE.ConeGeometry(0.62, 2.2, 20, 1, true);
    coneGeo.translate(0, -1.1, 0);
    coneGeo.rotateZ(Math.PI / 2 - 0.12);
    motoBeamMesh = new THREE.Mesh(
      coneGeo,
      new THREE.MeshBasicMaterial({ color: '#fff3a1', transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
    );
    motoBeamMesh.position.set(0.50, 0.97, 0);
    motoBeamMesh.userData.ndSkip = true;
    motoGroup.add(motoBeamMesh);

    // Rear silver rack + removable full market basket (កន្ត្រកផ្សារ)
    add(box(0.28, 0.04, 0.32), M.chrome, -0.82, 0.70, 0, motoGroup);
    motoMarketBag = new THREE.Group();
    motoMarketBag.position.set(-0.82, 0.72, 0);
    motoGroup.add(motoMarketBag);
    add(box(0.28, 0.24, 0.30), M.coral, 0, 0.12, 0, motoMarketBag);
    add(new THREE.SphereGeometry(0.10, 10, 8), M.leafGreen, -0.05, 0.27, -0.04, motoMarketBag);
    add(new THREE.SphereGeometry(0.09, 10, 8), M.leafGreen, 0.06, 0.26, 0.05, motoMarketBag);
  }

  // --------------------------------------------------------------------------
  // ZONE B: KITCHEN COUNTER + HERO 3D ELECTRIC RICE COOKER + WALL OUTLET + BROOM (x = +0.15)
  // --------------------------------------------------------------------------
  const kitchenG = new THREE.Group();
  kitchenG.position.set(0.15, 0, -1.05);
  houseG.add(kitchenG);

  // Clean Mint-Teal Kitchen Cabinet + Warm Teak Countertop
  add(box(2.24, 0.78, 0.72), M.mintCab, 0, 0.39, 0, kitchenG);
  add(tbox(2.36, 0.07, 0.78, 1.5), M.teak, 0, 0.815, 0, kitchenG);
  for (const dx of [-0.54, 0.54]) {
    add(box(0.92, 0.58, 0.03), M.white, dx, 0.39, 0.365, kitchenG);
    add(new THREE.SphereGeometry(0.034, 10, 8), M.gold, dx + (dx < 0 ? 0.34 : -0.34), 0.42, 0.39, kitchenG);
  }

  // Clean Electrical Outlet Pillar on Right Edge of Countertop (x = +0.96, y = 1.08) — 100% visible in close-ups!
  const outletG = new THREE.Group();
  outletG.position.set(0.92, 0.85, -0.18);
  kitchenG.add(outletG);
  add(box(0.24, 0.46, 0.16), M.creamWall, 0, 0.23, 0, outletG);
  add(box(0.16, 0.22, 0.03), M.porcelain, 0, 0.26, 0.085, outletG);
  // Socket holes
  add(box(0.02, 0.05, 0.02), M.darkSlate, -0.03, 0.29, 0.098, outletG, { cast: false });
  add(box(0.02, 0.05, 0.02), M.darkSlate, 0.03, 0.29, 0.098, outletG, { cast: false });

  // HERO 3D ELECTRIC RICE COOKER (ឆ្នាំងដាំបាយអគ្គិសនី) centered at x = -0.05 on kitchen counter!
  const cookerG = new THREE.Group();
  cookerG.position.set(-0.05, 0.85, 0.02);
  kitchenG.add(cookerG);
  {
    // Base ring & clean white/coral cylindrical body
    add(new THREE.CylinderGeometry(0.27, 0.29, 0.06, 24), M.darkSlate, 0, 0.03, 0, cookerG);
    add(new THREE.CylinderGeometry(0.27, 0.265, 0.30, 24), M.porcelain, 0, 0.21, 0, cookerG);
    add(new THREE.CylinderGeometry(0.274, 0.274, 0.05, 24), M.coral, 0, 0.33, 0, cookerG);
    // Side black handles
    for (const sx of [-1, 1]) {
      add(box(0.08, 0.05, 0.14), M.darkSlate, sx * 0.29, 0.28, 0, cookerG);
    }
    // Inner metallic rim + Raw Rice in Cold Water surface!
    add(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 22), M.stainless, 0, 0.355, 0, cookerG);
    const riceSurf = add(new THREE.CircleGeometry(0.225, 22), M.rawRiceWater, 0, 0.368, 0, cookerG, { cast: false });
    riceSurf.rotation.x = -Math.PI / 2;

    // 3D Cold Ice Crystals («ត្រាំទឹកត្រជាក់ស្រេប!»)
    coldIceCrystalsGroup = new THREE.Group();
    coldIceCrystalsGroup.position.set(0, 0.39, 0);
    coldIceCrystalsGroup.visible = false;
    cookerG.add(coldIceCrystalsGroup);
    for (const [ix, iz, ry] of [[-0.08, 0.04, 0.4], [0.09, -0.03, 1.1], [0.01, 0.09, 0.8], [-0.03, -0.09, 0.2]]) {
      const ic = add(box(0.065, 0.065, 0.065), M.iceBlue, ix, 0.02, iz, coldIceCrystalsGroup);
      ic.rotation.set(0.35, ry, 0.25);
    }

    // Hinged 3D Rice Cooker Lid (opens backward around z = -0.24!)
    cookerLidPivot = new THREE.Group();
    cookerLidPivot.position.set(0, 0.36, -0.24);
    cookerG.add(cookerLidPivot);
    add(new THREE.CylinderGeometry(0.25, 0.27, 0.06, 24), M.porcelain, 0, 0.03, 0.24, cookerLidPivot);
    add(new THREE.SphereGeometry(0.24, 22, 10, 0, Math.PI * 2, 0, 0.55), M.porcelain, 0, 0.01, 0.24, cookerLidPivot);
    // Bridge top handle + silver steam cap
    add(box(0.16, 0.04, 0.06), M.darkSlate, 0, 0.12, 0.24, cookerLidPivot);
    add(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 12), M.chrome, 0.09, 0.09, 0.16, cookerLidPivot);

    // Front Control Panel (facing +Z straight toward camera!)
    const panelG = new THREE.Group();
    panelG.position.set(0, 0.19, 0.268);
    cookerG.add(panelG);
    add(box(0.20, 0.20, 0.025), M.darkSlate, 0, 0, 0, panelG);

    // Left LED = YELLOW WARM LIGHT (ភ្លើងពណ៌លឿង!) | Right LED = RED COOK LIGHT
    warmLedMesh = add(new THREE.SphereGeometry(0.030, 14, 12), M.ledOff, -0.048, 0.048, 0.016, panelG, { cast: false });
    cookLedMesh = add(new THREE.SphereGeometry(0.030, 14, 12), M.ledOff, 0.048, 0.048, 0.016, panelG, { cast: false });

    // Soft additive halos for unmistakable visual clarity (ndSkip = true!)
    warmGlowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.28),
      new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,222,45', 0.88)), transparent: true, depthWrite: false })
    );
    warmGlowMesh.position.set(-0.048, 0.048, 0.035);
    warmGlowMesh.userData.ndSkip = true;
    warmGlowMesh.visible = false;
    panelG.add(warmGlowMesh);

    cookGlowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.24),
      new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,65,50', 0.82)), transparent: true, depthWrite: false })
    );
    cookGlowMesh.position.set(0.048, 0.048, 0.035);
    cookGlowMesh.userData.ndSkip = true;
    cookGlowMesh.visible = false;
    panelG.add(cookGlowMesh);

    // Physical Rocker Switch Lever (UP = forgotten WARM, DOWN = pressed COOK!)
    cookerLeverPivot = new THREE.Group();
    cookerLeverPivot.position.set(0, -0.038, 0.014);
    panelG.add(cookerLeverPivot);
    add(box(0.10, 0.042, 0.065), M.coral, 0, 0, 0.028, cookerLeverPivot);
  }

  // Power Cord States: Unplugged (resting on counter) vs Plugged into Outlet Pillar!
  plugUnpluggedGroup = new THREE.Group();
  kitchenG.add(plugUnpluggedGroup);
  add(box(0.46, 0.022, 0.022), M.cordBlack, 0.42, 0.87, -0.06, plugUnpluggedGroup);
  add(box(0.07, 0.045, 0.05), M.cordBlack, 0.66, 0.88, -0.04, plugUnpluggedGroup);

  plugPluggedGroup = new THREE.Group();
  plugPluggedGroup.visible = false;
  kitchenG.add(plugPluggedGroup);
  const cordArc = add(box(0.72, 0.024, 0.024), M.cordBlack, 0.54, 0.98, -0.08, plugPluggedGroup);
  cordArc.rotation.z = 0.28;
  add(box(0.08, 0.055, 0.06), M.cordBlack, 0.92, 1.13, -0.07, plugPluggedGroup);

  // Round Wall Clock above Kitchen («ពីរម៉ោងក្រោយមក»!)
  const clockG = new THREE.Group();
  clockG.position.set(0.15, 2.30, -2.66);
  houseG.add(clockG);
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 24), M.coral, 0, 0, 0, clockG).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 24), M.porcelain, 0, 0, 0.005, clockG).rotation.x = Math.PI / 2;
  clockHourHand = new THREE.Group();
  clockHourHand.position.set(0, 0, 0.05);
  clockG.add(clockHourHand);
  add(box(0.032, 0.15, 0.015), M.beam, 0, 0.06, 0, clockHourHand, { cast: false });
  clockMinHand = new THREE.Group();
  clockMinHand.position.set(0, 0, 0.055);
  clockG.add(clockMinHand);
  add(box(0.024, 0.22, 0.015), M.redAccent, 0, 0.09, 0, clockMinHand, { cast: false });

  // 3D Leaning Khmer Broom beside Kitchen Cabinet («អំបោស» — vanishes when Mom grabs it!)
  wallBroomGroup = new THREE.Group();
  wallBroomGroup.position.set(1.48, 0, -1.02);
  wallBroomGroup.rotation.z = 0.14;
  houseG.add(wallBroomGroup);
  add(new THREE.CylinderGeometry(0.024, 0.024, 1.12, 10), M.bamboo, 0, 0.88, 0, wallBroomGroup);
  add(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 12), M.redAccent, 0, 0.35, 0, wallBroomGroup);
  const broomFan = add(new THREE.ConeGeometry(0.22, 0.38, 12), M.broomStraw, 0, 0.18, 0, wallBroomGroup);
  broomFan.scale.set(1.0, 1.0, 0.32);

  // --------------------------------------------------------------------------
  // ZONE C: COZY WOODEN DAYBED LOUNGE («រត់ទៅដេកលេងទូរស័ព្ទយ៉ាងសប្បាយចិត្ត!», x = +4.10)
  // --------------------------------------------------------------------------
  const loungeG = new THREE.Group();
  loungeG.position.set(4.10, 0, -0.78);
  houseG.add(loungeG);
  add(tbox(1.92, 0.10, 0.88, 1.5), M.teak, 0, 0.38, 0, loungeG);
  add(tbox(1.92, 0.48, 0.10, 1.5), M.beam, 0, 0.66, -0.40, loungeG); // backrest
  for (const [lx, lz] of [[-0.86, -0.36], [0.86, -0.36], [-0.86, 0.36], [0.86, 0.36]]) {
    add(tbox(0.09, 0.38, 0.09, 1), M.beam, lx, 0.19, lz, loungeG);
  }
  add(box(1.82, 0.12, 0.80), M.cushionBlue, 0, 0.49, 0.02, loungeG);
  const pillow = add(new THREE.CylinderGeometry(0.13, 0.13, 0.68, 14), M.coral, 0.68, 0.61, 0.02, loungeG);
  pillow.rotation.x = Math.PI / 2;
}

// ============================================================================
// CLEAN ROLLO GARDEN FENCE, TREES & DISTANT HILLS (strictly behind sightlines!)
// ============================================================================
{
  for (const fxBase of [-9.4, 10.2]) {
    const fg = new THREE.Group();
    fg.position.set(fxBase, DECK, -2.15);
    world.add(fg);
    add(box(5.6, 0.09, 0.08), M.white, 0, 0.82, 0, fg);
    add(box(5.6, 0.09, 0.08), M.white, 0, 0.36, 0, fg);
    for (let x = -2.6; x <= 2.61; x += 0.65) {
      add(box(0.11, 1.04, 0.11), M.white, x, 0.52, 0, fg);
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
  cleanTree(-8.4, -4.5, 6.6, 1.0);
  cleanTree(8.6, -4.2, 6.5, 0.96);
  cleanTree(-13.5, -9.5, 7.4, 1.1);
  cleanTree(13.2, -9.8, 7.2, 1.08);

  for (const [bx, bz, r] of [[-6.8, -1.5, 0.54], [7.45, 0.6, 0.56], [7.95, 0.15, 0.42]]) {
    add(new THREE.SphereGeometry(r, 12, 10), M.bush, bx, r * 0.72, bz, world).scale.set(1.15, 0.82, 1.05);
  }

  const rm = P.rng(113);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.88 + (i / 9) * Math.PI * 0.82, d = 210 + rm() * 100;
    const h = add(new THREE.SphereGeometry(40 + rm() * 26, 16, 10), M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, world, { cast: false });
    h.scale.y = 0.42 + rm() * 0.20;
  }
}

// Painted billboard clouds
const clouds = [];
{
  const r = P.rng(94);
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

// Dynamic 3D Shockwave Rings & Golden Trophy Aura
const alertRings = [];
for (let i = 0; i < 3; i++) {
  const rm = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.40, 32),
    new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffd23f' : '#ff3b30', side: THREE.DoubleSide, transparent: true, opacity: 0.78, depthWrite: false })
  );
  rm.userData.ndSkip = true;
  rm.visible = false;
  scene.add(rm);
  alertRings.push(rm);
}

const trophyAuraMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(2.6, 2.6),
  new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,218,75', 0.56)), transparent: true, depthWrite: false })
);
trophyAuraMesh.userData.ndSkip = true;
trophyAuraMesh.visible = false;
scene.add(trophyAuraMesh);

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
  // 1. Front Yard Gate & Mom's 3D Scooter
  frontGatePivot.rotation.y = rx(S.gateAngle ?? 0);
  motoGroup.visible = S.motoVisible !== false;
  if (S.motoPos) {
    motoGroup.position.set(S.motoPos[0], S.motoPos[1], S.motoPos[2]);
  }
  motoGroup.rotation.y = rx(S.motoYaw ?? 0);
  const spin = S.motoWheelSpin ?? 0;
  motoWheelF.rotation.z = -spin;
  motoWheelR.rotation.z = -spin;
  motoBeamMesh.visible = !!S.motoBeamOn;
  motoMarketBag.visible = !!S.motoHasMarketBag;

  // 2. Hero 3D Electric Rice Cooker, Lid, Switch Lever & Glowing LEDs!
  cookerLidPivot.rotation.x = rx(S.lidAngle ?? 0);
  const plugged = !!S.plugInserted;
  const leverDown = !!S.cookerLeverDown;
  plugPluggedGroup.visible = plugged;
  plugUnpluggedGroup.visible = !plugged;

  // Lever tilts UP (+22 deg) when forgotten, clicks DOWN (-22 deg) when pressed!
  cookerLeverPivot.rotation.x = rx(leverDown ? 24 : -22);

  const warmOn = plugged && !leverDown;
  const cookOn = plugged && leverDown;
  warmLedMesh.material = warmOn ? M.warmYellowOn : M.ledOff;
  cookLedMesh.material = cookOn ? M.cookRedOn : M.ledOff;
  warmGlowMesh.visible = warmOn;
  cookGlowMesh.visible = cookOn;
  if (warmOn) {
    const pulse = S.warmPulse ? 1.18 + 0.24 * Math.sin(f * 0.45) : 0.85;
    warmGlowMesh.scale.setScalar(pulse);
  }
  if (cookOn) {
    cookGlowMesh.scale.setScalar(0.95 + 0.12 * Math.sin(f * 0.35));
  }

  // Cold ice crystals floating in raw soaked rice!
  coldIceCrystalsGroup.visible = !!S.showColdIce;
  if (S.showColdIce) {
    coldIceCrystalsGroup.rotation.y = f * 0.025;
  }

  // 3. Kitchen Wall Clock & Leaning Khmer Broom
  const hrDeg = S.clockSpin ? -90 - (f * 3.8) : S.twoHoursPassed ? -150 : -90;
  const mnDeg = S.clockSpin ? -(f * 30.0) : -((f * 0.4) % 360);
  clockHourHand.rotation.z = rx(hrDeg);
  clockMinHand.rotation.z = rx(mnDeg);

  wallBroomGroup.visible = !S.broomTaken;

  // 4. Alert Shockwave Rings & Trophy Aura
  if (S.alertPulse) {
    const [ax, ay, az] = S.alertPos || [0.10, 1.15, -0.75];
    alertRings.forEach((rm, idx) => {
      rm.visible = true;
      const ph = ((f * 0.065) + idx / 3) % 1;
      rm.position.set(ax, ay, az);
      rm.quaternion.copy(camera.quaternion);
      rm.scale.setScalar(0.42 + ph * 1.45);
      rm.material.opacity = (1 - ph) * 0.56;
    });
  } else {
    alertRings.forEach((rm) => { rm.visible = false; });
  }

  if (S.trophyAura) {
    const [cx, cy, cz] = S.trophyAuraPos || [0.0, 1.15, 0.45];
    trophyAuraMesh.visible = true;
    trophyAuraMesh.position.set(cx, cy, cz);
    trophyAuraMesh.scale.setScalar(1.0 + 0.08 * Math.sin(f * 0.22));
    trophyAuraMesh.quaternion.copy(camera.quaternion);
  } else {
    trophyAuraMesh.visible = false;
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

  // Pass D: Razor-sharp output (cinf === 0)
  dofU.focus.value = D.focus;
  dofU.cinf.value = D.cinf;
  dofU.near.value = D.near || 1;
  renderer.setRenderTarget(null);
  renderer.render(dofScene, fsCam);
};

// Interactive preview scrub support
if (!new URLSearchParams(location.search).has('render')) {
  let f = 0;
  const loop = () => {
    window.renderFrame(f);
    f = (f + 1) % TOTAL;
    requestAnimationFrame(loop);
  };
  loop();
}
window.TOTAL = TOTAL;
window.SHOTS = SHOTS;
