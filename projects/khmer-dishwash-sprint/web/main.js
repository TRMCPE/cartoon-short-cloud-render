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
  grass: texM(P.grass(6), 40, 40),
  path: texM(P.gardenPath(14), 6, 2),
  tile: texM(P.courtyardTile(12), 5, 3),
  bathTile: texM(P.bathWallTile(21), 2, 2),
  teak: texM(P.planks(1, 28, 44, 48), 3, 2),
  creamWall: texM(P.plaster(8, 40, 38, 89), 4, 2),
  mintCab: toon({ color: '#6fd1b8' }),
  skyTrim: toon({ color: '#3b8ac4' }),
  bathDoor: toon({ color: '#3298d4' }),
  beam: texM(P.beam(2), 1, 2),
  roof: texM(P.clayTileRoof(9), 5, 2),
  white: toon({ color: '#f7f5ef' }),
  porcelain: toon({ color: '#ffffff' }),
  chrome: toon({ color: '#cfd9e2' }),
  stainless: toon({ color: '#b4c2cf' }),
  gold: toon({ color: '#ffd23f' }),
  coral: toon({ color: '#e05848' }),
  plateDirty: toon({ color: '#f5ebd6' }),
  sauceStain: toon({ color: '#d46528' }),
  plateClean: toon({ color: '#ffffff' }),
  rackBlue: toon({ color: '#2b8cd6' }),
  soapGreen: toon({ color: '#2eb872' }),
  spongeYellow: toon({ color: '#ffe14d' }),
  curryOrange: toon({ color: '#e87a24' }),
  redRibbon: toon({ color: '#e63946' }),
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

// 1. Clean Rollo Lawn & Garden Courtyard
const lawn = add(new THREE.PlaneGeometry(480, 480), M.grass, 0, DECK - 0.02, 0, world, { cast: false });
lawn.rotation.x = -Math.PI / 2;

const gardenWalk = add(new THREE.PlaneGeometry(20.0, 3.0), M.path, 0, DECK + 0.004, 3.1, world, { cast: false });
gardenWalk.rotation.x = -Math.PI / 2;

// ============================================================================
// CLEAN ROLLO CAMBODIAN FAMILY HOME — 3 OPEN SIGHTLINE ZONES:
//   Zone A (x = -3.60): Dining Table & Chairs
//   Zone B (x = +0.20): Kitchen Sink, Wall Clock, Dirty Dish Mountain & Clean Rack
//   Zone C (x = +4.35): Bathroom Doorway & Open-Front Cutaway Toilet Booth
// ============================================================================
const houseG = new THREE.Group();
houseG.position.set(0, DECK, 0);
world.add(houseG);

let feastPropsGroup, emptyBowlsGroup, restingSpoonsGroup;
let dirtyDishPileGroup, cleanDishRackGroup, clockMinHand, clockHourHand;
let bathFrontFacadeGroup, bathDoorPivot, doorPadlockGroup, finishRibbonGroup;

{
  // Wide tiled terrace pad (x = -7.4..+7.4, z = -3.2..+2.2) — 100% open front sightlines!
  add(tbox(14.8, 0.08, 5.5, 2), M.tile, 0, -0.03, -0.50, houseG, { cast: false });
  add(box(15.0, 0.10, 0.18), M.white, 0, 0.01, 2.28, houseG, { cast: false });

  // Outer roof columns strictly at x = -7.05 & +7.05 so [-6.8..+6.8] is 100% unobstructed!
  for (const px of [-7.05, 7.05]) {
    add(box(0.38, 0.18, 0.38), M.white, px, 0.09, 1.95, houseG);
    add(tbox(0.24, 3.65, 0.24, 1.5), M.beam, px, 1.98, 1.95, houseG);
  }

  // Main back house wall for Dining + Kitchen zones (x = -7.0..+3.35, strictly behind at z = -2.85)
  add(tbox(10.35, 3.75, 1.8, 2), M.creamWall, -1.82, 1.87, -3.65, houseG);
  add(tbox(10.40, 0.88, 0.08, 2), M.teak, -1.82, 0.44, -2.73, houseG);

  // Clean bright windows behind Dining (x = -3.60) & left flank (x = -5.85)
  for (const wx of [-5.85, -3.60, -1.55]) {
    add(box(1.32, 1.20, 0.12), M.white, wx, 1.92, -2.72, houseG);
    add(box(1.12, 1.00, 0.08), M.skyTrim, wx, 1.92, -2.68, houseG);
    add(box(1.40, 0.10, 0.18), M.beam, wx, 1.28, -2.67, houseG);
  }

  // Porch beam & clean terracotta hipped roof (cast: false so warm sunlight evenly illuminates wall, clock & actors!)
  add(tbox(15.2, 0.22, 3.2, 2), M.white, 0, 3.76, -2.10, houseG, { cast: false });
  for (const s of [-1, 1]) {
    const rf = add(tbox(15.8, 0.22, 3.6, 2), M.roof, 0, 4.75, -2.35 + s * 1.55, houseG, { cast: false });
    rf.rotation.x = s * 0.52;
  }
  add(box(15.9, 0.16, 0.26), M.white, 0, 5.55, -2.35, houseG, { cast: false });

  // --------------------------------------------------------------------------
  // ZONE A: KHMER FAMILY DINING TABLE & CHAIRS (x = -3.60, z = -0.62)
  // --------------------------------------------------------------------------
  const dineG = new THREE.Group();
  dineG.position.set(-3.60, 0, -0.62);
  houseG.add(dineG);

  // Teak Dining Table (width 1.12 so seated brothers at x = -4.42 and x = -2.78 never clip!)
  add(tbox(1.12, 0.08, 0.72, 1.5), M.teak, 0, 0.60, 0, dineG);
  for (const [lx, lz] of [[-0.48, -0.28], [0.48, -0.28], [-0.48, 0.28], [0.48, 0.28]]) {
    add(tbox(0.08, 0.60, 0.08, 1), M.beam, lx, 0.30, lz, dineG);
  }

  // Left & Right Teak Dining Chairs (placed behind seated brother cards at dz = -0.24)
  for (const cxOff of [-0.84, 0.84]) {
    const ch = new THREE.Group();
    ch.position.set(cxOff, 0, -0.22);
    dineG.add(ch);
    add(tbox(0.68, 0.08, 0.48, 1.5), M.teak, 0, 0.43, 0, ch);
    add(box(0.60, 0.06, 0.42), M.coral, 0, 0.49, 0.01, ch);
    for (const [lx, lz] of [[-0.27, -0.18], [0.27, -0.18], [-0.27, 0.18], [0.27, 0.18]]) {
      add(tbox(0.07, 0.43, 0.07, 1), M.beam, lx, 0.215, lz, ch);
    }
    add(tbox(0.66, 0.44, 0.08, 1.5), M.beam, 0, 0.72, -0.21, ch);
  }

  // Dinner Feast Props (visible during lively dinner before bowls are emptied!)
  feastPropsGroup = new THREE.Group();
  feastPropsGroup.position.set(0, 0.64, 0);
  dineG.add(feastPropsGroup);
  // Silver Rice Pot (ឆ្នាំងបាយ) in back-center + golden curry bowl in front-center
  add(new THREE.CylinderGeometry(0.15, 0.13, 0.16, 16), M.stainless, 0, 0.08, -0.12, feastPropsGroup);
  add(new THREE.SphereGeometry(0.145, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.white, 0, 0.15, -0.12, feastPropsGroup);
  add(new THREE.CylinderGeometry(0.14, 0.09, 0.09, 16), M.white, 0, 0.045, 0.12, feastPropsGroup);
  add(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 14), M.curryOrange, 0, 0.085, 0.12, feastPropsGroup);
  for (const px of [-0.34, 0.34]) {
    add(new THREE.CylinderGeometry(0.13, 0.10, 0.03, 16), M.porcelain, px, 0.015, 0.04, feastPropsGroup);
    add(new THREE.SphereGeometry(0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.porcelain, px, 0.025, 0.04, feastPropsGroup);
  }

  // Tall Empty Rice Bowl Stacks («ញ៉ាំអស់បាយរាប់ចាន!»)
  emptyBowlsGroup = new THREE.Group();
  emptyBowlsGroup.position.set(0, 0.64, 0);
  emptyBowlsGroup.visible = false;
  dineG.add(emptyBowlsGroup);
  for (const [sx, count] of [[-0.30, 5], [0.28, 5], [0.0, 3]]) {
    for (let k = 0; k < count; k++) {
      const bw = add(
        new THREE.CylinderGeometry(0.115, 0.075, 0.055, 14),
        k % 2 ? M.porcelain : M.plateDirty,
        sx + (k % 2) * 0.012,
        0.028 + k * 0.048,
        sx === 0 ? -0.10 : 0.05,
        emptyBowlsGroup
      );
      bw.rotation.z = (k % 2 ? 1 : -1) * 0.04;
    }
  }

  // Resting Silver Spoons on table («ដាក់ស្លាបព្រាចុះភ្លាម»)
  restingSpoonsGroup = new THREE.Group();
  restingSpoonsGroup.position.set(0, 0.65, 0.18);
  restingSpoonsGroup.visible = false;
  dineG.add(restingSpoonsGroup);
  for (const sx of [-0.36, 0.36]) {
    add(box(0.18, 0.016, 0.03), M.chrome, sx, 0.01, 0, restingSpoonsGroup);
    add(new THREE.SphereGeometry(0.032, 10, 8), M.chrome, sx + (sx < 0 ? 0.09 : -0.09), 0.01, 0, restingSpoonsGroup).scale.set(1.3, 0.4, 0.9);
  }

  // --------------------------------------------------------------------------
  // ZONE B: KITCHEN SINK, WALL CLOCK, MOUNT DISHMORE & CLEAN RACK (x = +0.25, z = -1.22)
  // --------------------------------------------------------------------------
  const sinkG = new THREE.Group();
  sinkG.position.set(0.25, 0, -1.22);
  houseG.add(sinkG);

  // Clean Mint Cabinet + Warm Teak Countertop + Stainless Sink Rim
  add(box(2.08, 0.78, 0.68), M.mintCab, 0, 0.39, 0, sinkG);
  add(tbox(2.18, 0.07, 0.74, 1.5), M.teak, 0, 0.815, 0, sinkG);
  // Cabinet doors & gold knobs
  for (const dx of [-0.50, 0.50]) {
    add(box(0.86, 0.58, 0.03), M.white, dx, 0.39, 0.345, sinkG);
    add(new THREE.SphereGeometry(0.032, 10, 8), M.gold, dx + (dx < 0 ? 0.32 : -0.32), 0.42, 0.37, sinkG);
  }
  // Sink basin rim & curved chrome gooseneck faucet
  add(box(0.92, 0.04, 0.52), M.stainless, -0.36, 0.86, 0, sinkG);
  add(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 10), M.chrome, -0.36, 1.03, -0.22, sinkG);
  const spout = add(new THREE.TorusGeometry(0.11, 0.024, 8, 16, Math.PI), M.chrome, -0.36, 1.19, -0.11, sinkG);
  spout.rotation.y = Math.PI / 2;
  // Green Dish Soap Bottle + Yellow Sponge on counter center
  add(new THREE.CylinderGeometry(0.048, 0.055, 0.20, 12), M.soapGreen, 0.16, 0.95, -0.16, sinkG);
  add(new THREE.CylinderGeometry(0.02, 0.025, 0.05, 10), M.white, 0.16, 1.07, -0.16, sinkG);
  add(box(0.13, 0.045, 0.09), M.spongeYellow, 0.16, 0.87, 0.12, sinkG);

  // Round Wall Clock above Sink («ចំម៉ោងលាងចាន»!)
  const clockG = new THREE.Group();
  clockG.position.set(0.25, 2.26, -2.70);
  houseG.add(clockG);
  const cRim = add(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 24), M.coral, 0, 0, 0, clockG);
  cRim.rotation.x = Math.PI / 2;
  const cFace = add(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 24), M.porcelain, 0, 0, 0.005, clockG);
  cFace.rotation.x = Math.PI / 2;
  clockHourHand = new THREE.Group();
  clockHourHand.position.set(0, 0, 0.05);
  clockG.add(clockHourHand);
  add(box(0.032, 0.15, 0.015), M.beam, 0, 0.06, 0, clockHourHand, { cast: false });
  clockMinHand = new THREE.Group();
  clockMinHand.position.set(0, 0, 0.055);
  clockG.add(clockMinHand);
  add(box(0.024, 0.22, 0.015), M.redRibbon, 0, 0.09, 0, clockMinHand, { cast: false });

  // DYNAMIC PROP 1: Towering Leaning Mountain of Dirty Plates & Bowls («គំនរចានប្រឡាក់» / «ភ្នំចាន»!)
  dirtyDishPileGroup = new THREE.Group();
  dirtyDishPileGroup.position.set(-0.36, 0.88, 0.02);
  sinkG.add(dirtyDishPileGroup);
  for (let i = 0; i < 13; i++) {
    const wobX = Math.sin(i * 1.4) * 0.038 + (i > 7 ? (i - 7) * 0.014 : 0);
    const wobZ = Math.cos(i * 1.7) * 0.025;
    const yP = i * 0.056;
    const isBowl = i % 3 === 2;
    const dish = add(
      new THREE.CylinderGeometry(isBowl ? 0.16 : 0.22, isBowl ? 0.10 : 0.16, isBowl ? 0.065 : 0.036, 16),
      M.plateDirty,
      wobX,
      yP,
      wobZ,
      dirtyDishPileGroup
    );
    dish.rotation.z = Math.sin(i * 2.1) * 0.11;
    dish.rotation.x = Math.cos(i * 1.5) * 0.07;
    if (i % 2 === 0) {
      const st = add(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 10), M.sauceStain, wobX + 0.03, yP + 0.022, wobZ, dirtyDishPileGroup);
      st.rotation.z = dish.rotation.z;
    }
  }

  // DYNAMIC PROP 2: Sparkling Clean Dish Drying Rack («ចានស្អាតដាក់លើធ្នើរអស់»!)
  cleanDishRackGroup = new THREE.Group();
  cleanDishRackGroup.position.set(0.60, 0.86, 0.0);
  cleanDishRackGroup.visible = false;
  sinkG.add(cleanDishRackGroup);
  // Blue rack tray & side rails
  add(box(0.74, 0.04, 0.46), M.rackBlue, 0, 0.02, 0, cleanDishRackGroup);
  add(box(0.74, 0.14, 0.03), M.rackBlue, 0, 0.10, -0.21, cleanDishRackGroup);
  add(box(0.74, 0.14, 0.03), M.rackBlue, 0, 0.10, 0.21, cleanDishRackGroup);
  // 8 upright gleaming snow-white clean plates slotted neatly in rack!
  for (let i = 0; i < 8; i++) {
    const px = -0.28 + i * 0.08;
    const pl = add(new THREE.CylinderGeometry(0.18, 0.18, 0.024, 18), M.plateClean, px, 0.21, 0, cleanDishRackGroup);
    pl.rotation.z = Math.PI / 2 - 0.14;
  }

  // --------------------------------------------------------------------------
  // ZONE C: BATHROOM ALCOVE, HINGED DOOR & CUTAWAY TOILET BOOTH (x = +4.35, z = -1.25)
  // --------------------------------------------------------------------------
  const bathG = new THREE.Group();
  bathG.position.set(4.35, 0, 0);
  houseG.add(bathG);

  // Tiled interior bathroom back wall (z = -2.72) & left/right alcove walls (x = -0.95, +0.95, z = -1.95)
  add(tbox(1.96, 3.65, 0.16, 1.5), M.bathTile, 0, 1.82, -2.72, bathG);
  add(tbox(0.16, 3.65, 1.56, 1.5), M.creamWall, -0.96, 1.82, -1.95, bathG);
  add(tbox(0.16, 3.65, 1.56, 1.5), M.creamWall, 0.96, 1.82, -1.95, bathG);
  // Upper doorway header lintel & jambs grouped for clean dollhouse cutaway in interior bathroom shots!
  bathFrontFacadeGroup = new THREE.Group();
  bathG.add(bathFrontFacadeGroup);
  add(tbox(2.08, 1.28, 0.18, 1.5), M.creamWall, 0, 3.02, -1.18, bathFrontFacadeGroup);
  add(box(0.56, 0.26, 0.06), M.skyTrim, 0, 2.58, -1.07, bathFrontFacadeGroup);
  add(box(0.46, 0.18, 0.07), M.porcelain, 0, 2.58, -1.06, bathFrontFacadeGroup);

  // Narrow doorframe jambs at x = -0.70 and +0.70 (z = -1.18)
  add(tbox(0.68, 2.38, 0.18, 1.5), M.creamWall, -0.70, 1.19, -1.18, bathFrontFacadeGroup);
  add(tbox(0.68, 2.38, 0.18, 1.5), M.creamWall, 0.70, 1.19, -1.18, bathFrontFacadeGroup);
  add(tbox(0.10, 2.34, 0.22, 1.5), M.beam, -0.40, 1.17, -1.18, bathFrontFacadeGroup);
  add(tbox(0.10, 2.34, 0.22, 1.5), M.beam, 0.40, 1.17, -1.18, bathFrontFacadeGroup);

  // Clean 3D Porcelain Toilet inside Bathroom Booth (at z = -1.96, behind Younger Bro at z = -1.52!)
  const toiletG = new THREE.Group();
  toiletG.position.set(0, 0, -1.96);
  bathG.add(toiletG);
  add(new THREE.CylinderGeometry(0.22, 0.18, 0.40, 16), M.porcelain, 0, 0.20, 0.06, toiletG);
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 16), M.porcelain, 0, 0.42, 0.06, toiletG);
  add(box(0.44, 0.46, 0.22), M.porcelain, 0, 0.66, -0.18, toiletG);
  add(box(0.48, 0.05, 0.26), M.porcelain, 0, 0.90, -0.18, toiletG);
  add(box(0.08, 0.03, 0.04), M.chrome, -0.16, 0.82, -0.06, toiletG);

  // Bathroom Coral Towel on rack & Toilet Paper Roll on side wall
  add(box(0.46, 0.03, 0.04), M.chrome, -0.52, 1.58, -2.60, bathG);
  add(box(0.36, 0.44, 0.05), M.coral, -0.52, 1.36, -2.58, bathG);
  add(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 14), M.porcelain, 0.78, 0.88, -1.78, bathG).rotation.z = Math.PI / 2;

  // Hinged 3D Cyan Bathroom Door (hinge at x = -0.36, z = -1.16, width 0.72)
  bathDoorPivot = new THREE.Group();
  bathDoorPivot.position.set(-0.36, 0, -1.16);
  bathG.add(bathDoorPivot);
  add(box(0.72, 2.26, 0.07), M.bathDoor, 0.36, 1.13, 0, bathDoorPivot);
  add(box(0.52, 0.76, 0.09), M.white, 0.36, 1.62, 0, bathDoorPivot);
  add(box(0.52, 0.76, 0.09), M.white, 0.36, 0.64, 0, bathDoorPivot);
  add(new THREE.SphereGeometry(0.048, 12, 10), M.gold, 0.62, 1.06, 0.06, bathDoorPivot);

  // 3D Golden Padlock on door handle when locked!
  doorPadlockGroup = new THREE.Group();
  doorPadlockGroup.position.set(0.62, 0.94, 0.11);
  doorPadlockGroup.visible = false;
  bathDoorPivot.add(doorPadlockGroup);
  add(box(0.18, 0.18, 0.07), M.gold, 0, 0, 0, doorPadlockGroup);
  add(new THREE.TorusGeometry(0.055, 0.018, 8, 16, Math.PI), M.chrome, 0, 0.10, 0, doorPadlockGroup);

  // Dynamic 3D Olympic Finish Ribbon stretched across Sprint Runway (x = +3.35, z = +0.35)
  finishRibbonGroup = new THREE.Group();
  finishRibbonGroup.position.set(3.35, 0, 0.35);
  finishRibbonGroup.visible = false;
  houseG.add(finishRibbonGroup);
  for (const rz of [-0.55, 0.55]) {
    add(new THREE.CylinderGeometry(0.03, 0.03, 1.25, 10), M.white, 0, 0.62, rz, finishRibbonGroup);
    add(new THREE.SphereGeometry(0.055, 10, 8), M.gold, 0, 1.26, rz, finishRibbonGroup);
  }
  add(box(0.04, 0.13, 1.10), M.redRibbon, 0, 0.96, 0, finishRibbonGroup);
}

// ============================================================================
// CLEAN ROLLO GARDEN FENCE, TREES & DISTANT HILLS (strictly behind at z <= -3.5)
// ============================================================================
{
  for (const fxBase of [-10.2, 10.2]) {
    const fg = new THREE.Group();
    fg.position.set(fxBase, DECK, -2.6);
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
  cleanTree(-8.8, -4.4, 6.6, 1.0);
  cleanTree(8.6, -4.2, 6.5, 0.96);
  cleanTree(-13.5, -9.5, 7.4, 1.1);
  cleanTree(13.2, -9.8, 7.2, 1.08);

  for (const [bx, bz, r] of [[-7.55, 0.6, 0.58], [-8.05, 0.2, 0.44], [7.55, 0.6, 0.56], [8.02, 0.15, 0.42]]) {
    add(new THREE.SphereGeometry(r, 12, 10), M.bush, bx, r * 0.72, bz, world).scale.set(1.15, 0.82, 1.05);
  }

  const rm = P.rng(109);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.88 + (i / 9) * Math.PI * 0.82, d = 210 + rm() * 100;
    const h = add(new THREE.SphereGeometry(40 + rm() * 26, 16, 10), M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, world, { cast: false });
    h.scale.y = 0.42 + rm() * 0.20;
  }
}

// Painted billboard clouds
const clouds = [];
{
  const r = P.rng(92);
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

// Dynamic 3D Escape-War Shockwave Rings & Champion Golden Aura
const alertRings = [];
for (let i = 0; i < 3; i++) {
  const rm = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.40, 32),
    new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffd23f' : '#ff2e3b', side: THREE.DoubleSide, transparent: true, opacity: 0.78, depthWrite: false })
  );
  rm.userData.ndSkip = true;
  rm.visible = false;
  scene.add(rm);
  alertRings.push(rm);
}

const champAuraMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(2.6, 2.6),
  new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,218,75', 0.56)), transparent: true, depthWrite: false })
);
champAuraMesh.userData.ndSkip = true;
champAuraMesh.visible = false;
scene.add(champAuraMesh);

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
  feastPropsGroup.visible = !S.dinnerFinished;
  emptyBowlsGroup.visible = !!S.dinnerFinished;
  restingSpoonsGroup.visible = !!S.spoonsDropped;

  dirtyDishPileGroup.visible = !S.dishesClean;
  cleanDishRackGroup.visible = !!S.dishesClean;

  // Wall clock hands (7:00 PM dishwashing hour -> spins to 8:00 PM during 1-hour bathroom stall!)
  const hrDeg = S.clockSpin ? -210 - (f * 3.5) : S.dishesClean ? -240 : -210;
  const mnDeg = S.clockSpin ? -(f * 28.0) : -((f * 0.4) % 360);
  clockHourHand.rotation.z = rx(hrDeg);
  clockMinHand.rotation.z = rx(mnDeg);

  // Bathroom Door & Dollhouse Cutaway Booth
  bathFrontFacadeGroup.visible = !S.bathCutaway;
  bathDoorPivot.visible = !S.bathCutaway;
  bathDoorPivot.rotation.y = rx(S.bathDoorAngle ?? 0);
  doorPadlockGroup.visible = !!S.doorLocked;

  finishRibbonGroup.visible = !!S.showFinishRibbon;

  if (S.alertPulse) {
    const [ax, ay, az] = S.alertPos || [-3.60, 1.45, -0.45];
    alertRings.forEach((rm, idx) => {
      rm.visible = true;
      const ph = ((f * 0.065) + idx / 3) % 1;
      rm.position.set(ax, ay, az);
      rm.quaternion.copy(camera.quaternion);
      rm.scale.setScalar(0.45 + ph * 1.45);
      rm.material.opacity = (1 - ph) * 0.55;
    });
  } else {
    alertRings.forEach((rm) => { rm.visible = false; });
  }

  if (S.champAura) {
    const [cx, cy, cz] = S.champAuraPos || [0.45, 1.12, 0.45];
    champAuraMesh.visible = true;
    champAuraMesh.position.set(cx, cy, cz);
    champAuraMesh.scale.setScalar(1.0 + 0.08 * Math.sin(f * 0.22));
    champAuraMesh.quaternion.copy(camera.quaternion);
  } else {
    champAuraMesh.visible = false;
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
