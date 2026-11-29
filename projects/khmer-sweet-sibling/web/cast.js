// ---------------- Clean Rollo-Style Khmer Sibling Cast & Graphic Prop Cards ----------------
// Built on toonbase.js (Pen, headBlob, blobPts, faceFront, inkRing, shadedFill, gradFill).
// Strict Clean Rollo Visual Style: solid readable color blocks, expressive bean-head silhouettes, zero busy patterns.

FACE.bicker = { eye: ["shock", "lid"], brow: [6, -4], mouth: "O" };
FACE.glare = { eye: ["slit", "slit"], brow: [6, 4], mouth: "frown" };
FACE.deafWhistle = { eye: ["dash", "dash"], brow: [-2, -3], mouth: "o" };
FACE.sneakMunch = { eye: ["happy", "lid"], brow: [-3, 2], mouth: "lick" };
FACE.sweetAngel = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "smileWide" };
FACE.sirenShock = { eye: ["shock", "shock"], brow: [-7, -6], mouth: "wave" };
FACE.suspect = { eye: ["slit", "lid"], brow: [5, -4], mouth: "smirk" };
FACE.slyWhisper = { eye: ["lid", "happy"], brow: [-3, 3], mouth: "smirk" };
FACE.puppyPlea = { eye: ["dot", "dot"], brow: [-4, 3], mouth: "smile" };
FACE.sourLemon = { eye: ["squeeze", "slit"], brow: [7, 5], mouth: "wave" };
FACE.aloof = { eye: ["lid", "lid"], brow: [-3, -2], mouth: "dash" };
FACE.fondSigh = { eye: ["lid", "lid"], brow: [-2, 3], mouth: "wave" };

const SB_CORAL = "#d94b3d";
const SB_SKY = "#2b8cd6";
const SB_NAVY = "#263850";
const SB_DENIM = "#2c4969";
const SB_GOLD = "#ffd23f";
const SB_GOLD_SH = "#d49b1a";
const SB_WALLET = "#7a4424";
const SB_RIEL = "#2eb89a";
const SB_PINK = "#ff5c7c";
const SB_RED = "#e63946";

export const SIBLING_ROLES = {
  olderBro: {
    skin: "#eab68c",
    top: SB_CORAL,
    collar: SB_NAVY,
    shorts: SB_NAVY,
    shoes: "#2b2628",
    hair: "spiky",
    hairCol: "#1e1618",
    isKid: false,
  },
  youngerBro: {
    skin: "#f0be95",
    top: SB_SKY,
    collar: SB_GOLD,
    shorts: SB_DENIM,
    shoes: "#e6483b",
    hair: "tousled",
    hairCol: "#23191b",
    isKid: true,
  },
};

const drawCleanHair = (p, O, H, cx, hc, light, thick, ow, u, facing) => {
  const crown = hc - H.b, hCol = O.hairCol, dir = facing || 1;
  const cap = ellPts(cx, hc - 0.39 * H.b, H.a * 1.04, H.b * 0.68, 178, 362, 0, 40);
  p.shadedFill(cap, hCol, "#100b0c", light, H.a, 0.35);
  p.inkRing(cap, ow * 0.82, thick);
  if (O.hair === "spiky") {
    p.poly([
      [cx - dir * 18 * u, crown + 6 * u],
      [cx + dir * 6 * u, crown - 22 * u],
      [cx + dir * 14 * u, crown + 4 * u],
      [cx + dir * 34 * u, crown - 16 * u],
      [cx + dir * 28 * u, crown + 8 * u],
      [cx + dir * 46 * u, crown - 4 * u],
      [cx + dir * 32 * u, crown + 16 * u],
    ], hCol, ow * 0.7);
  } else {
    p.poly([
      [cx - dir * 8 * u, crown + 5 * u],
      [cx + dir * 16 * u, crown - 17 * u],
      [cx + dir * 18 * u, crown + 5 * u],
      [cx + dir * 38 * u, crown - 9 * u],
      [cx + dir * 28 * u, crown + 14 * u],
    ], hCol, ow * 0.7);
  }
};

const drawStar4 = (p, cx, cy, rOuter, rInner, col, ol = 0) => {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  p.poly(pts, col, ol);
};

const drawHeart = (p, cx, cy, s, col, ol = 3) => {
  const pts = [];
  for (let i = 0; i < 28; i++) {
    const t = (i / 28) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push([cx + x * s * 0.06, cy + y * s * 0.06]);
  }
  p.poly(pts, col, ol);
};

/** Sparkling starry cartoon eyes overlay («ភ្នែកភ្លឺផ្លេកៗ») */
const drawSparkleEyesOverlay = (p, cx, cy, W, facing, pulse = 0) => {
  const u = W / 100, fx = cx + 7 * u * facing;
  const k = 1 + 0.14 * Math.sin(pulse);
  for (const side of [-1, 1]) {
    const ex = fx + side * 13 * u, ey = cy + 1 * u;
    p.ell(ex, ey, 11.5 * u, 12.5 * u, INK, 2.4 * u);
    drawStar4(p, ex - 1.5 * u, ey - 1.5 * u, 7.8 * u * k, 2.8 * u * k, SB_GOLD, 0);
    p.dot(ex + 3.8 * u, ey + 4.2 * u, 2.3 * u, WHITE);
  }
};

/** Props drawn cleanly in 2D design units */
const drawWaterGlassProp = (p, x, y, u) => {
  const glass = [
    [x - 13 * u, y - 22 * u],
    [x + 13 * u, y - 22 * u],
    [x + 10 * u, y + 20 * u],
    [x - 10 * u, y + 20 * u],
  ];
  p.poly(glass, "#d6f5ff", 3.4 * u);
  const water = [
    [x - 11.5 * u, y - 9 * u],
    [x + 11.5 * u, y - 9 * u],
    [x + 9.2 * u, y + 18 * u],
    [x - 9.2 * u, y + 18 * u],
  ];
  p.poly(water, "#4cc9f0", 0);
  p.stroke([[x - 7 * u, y - 16 * u], [x - 5.5 * u, y + 12 * u]], 2.6 * u, WHITE);
};

const drawWalletProp = (p, x, y, u, hasCash = true, upsideDown = false) => {
  const dir = upsideDown ? -1 : 1;
  if (hasCash && !upsideDown) {
    // Crisp turquoise-green Riel banknotes peeking out the top!
    p.poly(rrect(x - 16 * u, y - 23 * u, x + 14 * u, y - 6 * u, 3 * u), SB_RIEL, 2.8 * u);
    p.poly(rrect(x - 10 * u, y - 26 * u, x + 18 * u, y - 8 * u, 3 * u), "#4ad6b8", 2.8 * u);
  }
  const body = rrect(x - 22 * u, y - 14 * u, x + 22 * u, y + 15 * u, 5 * u);
  p.poly(body, SB_WALLET, 3.6 * u);
  p.poly(rrect(x + 4 * u, y - 5 * u * dir, x + 22 * u, y + 5 * u * dir, 3 * u), "#5c3118", 2.8 * u);
  p.dot(x + 10 * u, y, 2.6 * u, SB_GOLD);
  if (upsideDown) {
    p.stroke([[x - 8 * u, y + 18 * u], [x - 12 * u, y + 30 * u]], 2.4 * u, INK);
    p.stroke([[x + 6 * u, y + 18 * u], [x + 10 * u, y + 30 * u]], 2.4 * u, INK);
  }
};

const drawBanknoteProp = (p, x, y, u, ang = -0.2) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  const R = (dx, dy) => [x + dx * c - dy * s, y + dx * s + dy * c];
  const pts = [R(-24 * u, -12 * u), R(24 * u, -12 * u), R(24 * u, 12 * u), R(-24 * u, 12 * u)];
  p.poly(pts, SB_RIEL, 3.2 * u);
  const inn = [R(-18 * u, -7 * u), R(18 * u, -7 * u), R(18 * u, 7 * u), R(-18 * u, 7 * u)];
  p.poly(inn, "#baf2e4", 1.8 * u);
  const [cx0, cy0] = R(0, 0);
  p.ell(cx0, cy0, 6.5 * u, 5.2 * u, SB_GOLD, 2.0 * u);
};

const drawSnackBagProp = (p, x, y, u, ang = 0.12) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  const R = (dx, dy) => [x + dx * c - dy * s, y + dx * s + dy * c];
  const bag = [R(-17 * u, -22 * u), R(17 * u, -22 * u), R(15 * u, 22 * u), R(-15 * u, 22 * u)];
  p.poly(bag, SB_GOLD, 3.4 * u);
  p.band([R(-17 * u, -21 * u), R(17 * u, -21 * u)], SB_RED, 5 * u, 1.8 * u);
  p.band([R(-15 * u, 21 * u), R(15 * u, 21 * u)], SB_RED, 5 * u, 1.8 * u);
  const [mx, my] = R(0, 1 * u);
  p.ell(mx, my, 9 * u, 7 * u, "#e08e26", 2.4 * u);
};

const drawPhoneProp = (p, x, y, u, lowCredit = true) => {
  const body = rrect(x - 12 * u, y - 22 * u, x + 12 * u, y + 22 * u, 4 * u);
  p.poly(body, "#1f2532", 3.2 * u);
  const scr = rrect(x - 9.5 * u, y - 17 * u, x + 9.5 * u, y + 16 * u, 2 * u);
  p.poly(scr, lowCredit ? "#ffe3e3" : "#d8f8ee", 1.6 * u);
  p.band([[x - 5 * u, y], [x + 5 * u, y]], lowCredit ? SB_RED : SB_RIEL, 4.2 * u, 0, "round");
  if (!lowCredit) p.band([[x, y - 5 * u], [x, y + 5 * u]], SB_RIEL, 4.2 * u, 0, "round");
};

/** Seated Older Brother on the 3D Teak Veranda Chair (x = -0.55, z = -0.35) */
const drawSeatedBro = (p, O, opts) => {
  const {
    expr = "neutral", blink = 0, look = 0, facing = 1, seed = 2,
    tilt = 0, headTilt = 0, bob = 0, wv = 0, sitPose = "relax",
  } = opts;
  const light = rad(-120), thick = thickAngle(light), skin = O.skin;
  const lid = lidOf(blink);
  const H = headBlob(seed, 115, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const sole = 972, ow = 5 * u;
  const hipY = 742 - bob * 90;
  const torsoBot = 760 - bob * 90;
  const chin = torsoBot - 1.04 * HH, hc = chin - H.b;
  const legCol = mix(skin, INK, 0.2), armCol = mix(skin, INK, 0.16);

  p.rot = null;
  // Bent seated legs & clean shorts
  for (const side of [-1, 1]) {
    const hx = 300 + side * 20 * u;
    const kx = 300 + side * 34 * u + facing * 12 * u;
    const ky = hipY + 34 * u;
    const fx = 300 + side * 32 * u + facing * 8 * u;
    const fy = sole - 6 * u;
    p.stroke(curve([hx, hipY + 10 * u], [kx, ky], [fx, fy]), 6.0 * u, legCol);
    p.stroke([[fx - 5 * u, fy], [fx + (facing || side) * 15 * u, fy - 2 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - 5 * u, fy], [fx + (facing || side) * 15 * u, fy - 2 * u]], 7.5 * u, O.shoes);
  }
  const shorts = rrect(300 - 44 * u, hipY - 12 * u, 300 + 44 * u, hipY + 32 * u, 12 * u);
  p.shadedFill(shorts, O.shorts, mul(O.shorts, SH_CLOTH), light, 44 * u, 0.4);
  p.inkRing(shorts, ow * 0.92, thick);

  // Upper body + clean shirt
  p.rot = tilt ? [rad(tilt), 300, hipY] : null;
  const T = {
    a: 0.41 * W, b: 0.52 * (torsoBot - (chin - 0.18 * HH)),
    nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = 300 + 2 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const shL = [tcx - 0.84 * T.a, chin + 0.14 * HH];
  const shR = [tcx + 0.84 * T.a, chin + 0.14 * HH];

  // Back arms (when resting)
  if (sitPose === "relax") {
    p.stroke(curve(shL, [shL[0] - 18 * u, shL[1] + 46 * u], [300 - 34 * u, hipY + 18 * u]), 5.4 * u, armCol);
    p.dot(300 - 34 * u, hipY + 18 * u, 5.6 * u, skin);
    p.stroke(curve(shR, [shR[0] + 18 * u, shR[1] + 46 * u], [300 + 34 * u, hipY + 18 * u]), 5.4 * u, armCol);
    p.dot(300 + 34 * u, hipY + 18 * u, 5.6 * u, skin);
  }

  p.gradFill(tp, O.top, mul(O.top, SH_CLOTH), light);
  p.clip(tp, () => {
    p.ell(tcx + 3 * u * facing, chin + 2 * u, 18 * u, 11 * u, O.collar, 2.5 * u);
  });
  p.inkRing(tp, ow, thick);

  // Head
  const Ah = tilt + headTilt;
  const [cpx, cpy] = rotAbout([300, chin], rad(tilt), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawCleanHair(p, O, H, 300, hc, light, thick, ow, u, facing);
  faceFront(p, 300, hc, W, expr, facing, look, lid, false, skin, undefined, false);

  // Front expressive arms & props
  p.rot = tilt ? [rad(tilt), 300, hipY] : null;
  if (sitPose === "clutchWallet") {
    const wx = tcx + 4 * u * facing, wy = tcy + 6 * u + Math.sin(wv * 2) * 2 * u;
    drawWalletProp(p, wx, wy, u * 1.15, true, false);
    p.stroke(curve(shL, [shL[0] - 18 * u, tcy + 8 * u], [wx - 14 * u, wy + 2 * u]), 5.5 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 18 * u, tcy + 8 * u], [wx + 14 * u, wy + 2 * u]), 5.5 * u, armCol);
    p.dot(wx - 14 * u, wy + 2 * u, 5.8 * u, skin);
    p.dot(wx + 14 * u, wy + 2 * u, 5.8 * u, skin);
  } else if (sitPose === "headSiren") {
    p.stroke(curve(shL, [shL[0] - 28 * u, hc + 18 * u], [300 - H.a - 4 * u, hc - 4 * u]), 5.5 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 28 * u, hc + 18 * u], [300 + H.a + 4 * u, hc - 4 * u]), 5.5 * u, armCol);
    p.dot(300 - H.a - 4 * u, hc - 4 * u, 6.0 * u, skin);
    p.dot(300 + H.a + 4 * u, hc - 4 * u, 6.0 * u, skin);
  } else if (sitPose === "suspect") {
    const wx = tcx - 18 * u, wy = tcy + 22 * u;
    drawWalletProp(p, wx, wy, u * 0.95, true, false);
    p.stroke(curve(shL, [shL[0] - 16 * u, tcy + 18 * u], [wx - 6 * u, wy + 2 * u]), 5.4 * u, armCol);
    p.dot(wx - 6 * u, wy + 2 * u, 5.6 * u, skin);
    // Right hand stroking chin thoughtfully
    p.stroke(curve(shR, [shR[0] + 22 * u, chin + 28 * u], [300 + 14 * u * (facing || 1), chin - 4 * u]), 5.4 * u, armCol);
    p.dot(300 + 14 * u * (facing || 1), chin - 4 * u, 5.6 * u, skin);
  } else if (sitPose === "crossNo") {
    p.stroke(curve(shL, [shL[0] - 10 * u, tcy + 12 * u], [tcx + 22 * u, tcy + 4 * u]), 5.8 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 10 * u, tcy + 12 * u], [tcx - 22 * u, tcy + 8 * u]), 5.8 * u, armCol);
    p.dot(tcx + 22 * u, tcy + 4 * u, 5.8 * u, skin);
    p.dot(tcx - 22 * u, tcy + 8 * u, 5.8 * u, skin);
  } else if (sitPose === "payBill") {
    const wx = tcx - 18 * u, wy = tcy + 18 * u;
    drawWalletProp(p, wx, wy, u * 0.95, false, false);
    p.stroke(curve(shL, [shL[0] - 16 * u, tcy + 14 * u], [wx - 6 * u, wy + 2 * u]), 5.4 * u, armCol);
    p.dot(wx - 6 * u, wy + 2 * u, 5.6 * u, skin);
    const hx = tcx + 76 * u, hy = tcy - 6 * u + Math.sin(wv * 1.8) * 3 * u;
    p.stroke(curve(shR, [shR[0] + 28 * u, tcy + 6 * u], [hx, hy]), 5.5 * u, armCol);
    drawBanknoteProp(p, hx + 18 * u, hy - 6 * u, u * 1.08, -0.18);
    p.dot(hx, hy, 5.8 * u, skin);
  } else if (sitPose === "emptyWallet") {
    const wx = tcx + 12 * u, wy = tcy + 8 * u;
    drawWalletProp(p, wx, wy, u * 1.05, false, true);
    p.stroke(curve(shL, [shL[0] - 18 * u, tcy + 4 * u], [300 - 52 * u, tcy - 8 * u]), 5.4 * u, armCol);
    p.dot(300 - 52 * u, tcy - 8 * u, 5.6 * u, skin);
    p.stroke(curve(shR, [shR[0] + 18 * u, tcy + 10 * u], [wx + 12 * u, wy - 4 * u]), 5.4 * u, armCol);
    p.dot(wx + 12 * u, wy - 4 * u, 5.6 * u, skin);
  }
};

/** Standing / Walking / Acting Clean Rollo Sibling Character */
export const siblingChar = (p, roleKey, opts = {}) => {
  const O = typeof roleKey === "string" ? SIBLING_ROLES[roleKey] : roleKey;
  if (opts.mode === "sitChair") return drawSeatedBro(p, O, opts);

  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3,
    tilt = 0, headTilt = 0, bob = 0, step = 0, wv = 0,
    pose = "stand", sparkleEyes = false,
  } = opts;

  const light = rad(-120), thick = thickAngle(light), skin = O.skin;
  const lid = lidOf(blink);
  const headR = O.isKid ? 107 : 115;
  const H = headBlob(seed, headR, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.isKid ? 0.96 : 1.08, legsL = O.isKid ? 1.16 : 1.32, sole = 975;
  const walkBob = step ? Math.abs(Math.cos(Math.PI * 2 * step)) * 0.025 * HH : 0;
  const torsoBot = sole - legsL * HH - bob * HH + walkBob;
  const chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const ow = 5 * u, cx = 300;
  const legCol = mix(skin, INK, 0.21), armCol = mix(skin, INK, 0.16);
  const dir = facing || 1;

  p.rot = null;
  // Legs + shoes/sandals
  for (const side of [-1, 1]) {
    const ph = step + (side > 0 ? 0.5 : 0);
    const up = step ? Math.max(0, Math.sin(Math.PI * 2 * ph)) * 28 * u : 0;
    const stride = step ? Math.cos(Math.PI * 2 * ph) * 16 * u * dir : 0;
    const hx = cx + side * 16 * u, fx = cx + side * 21 * u + stride, fy = sole - 5 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, O.shoes);
  }

  // Shorts
  const sway = step ? 1.2 * Math.sin(Math.PI * 2 * step) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), cx, hipY] : null;
  const shorts = rrect(cx - 34 * u, hipY - 8 * u, cx + 34 * u, hipY + 34 * u, 10 * u);
  p.shadedFill(shorts, O.shorts, mul(O.shorts, SH_CLOTH), light, 34 * u, 0.4);
  p.inkRing(shorts, ow * 0.88, thick);

  // Clean Rollo Bean Torso
  const T = {
    a: (O.isKid ? 0.37 : 0.40) * W,
    b: 0.53 * (torsoBot - (chin - 0.18 * HH)),
    nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const shL = [tcx - 0.85 * T.a, chin + 0.13 * HH];
  const shR = [tcx + 0.85 * T.a, chin + 0.13 * HH];

  // Back-layer arms for standard walk/stand
  if (pose === "stand" || pose === "aloofWalk") {
    const sw = step ? Math.sin(Math.PI * 2 * step) * 18 * u : 0;
    for (const [s, sh, dSw] of [[-1, shL, -sw], [1, shR, sw]]) {
      const hy = pose === "aloofWalk" ? hipY - 4 * u : torsoBot + 4 * u;
      const hx = pose === "aloofWalk" ? tcx + s * 24 * u : sh[0] + s * 10 * u + dSw;
      p.stroke(curve(sh, [sh[0] + s * 14 * u, tcy + 10 * u], [hx, hy]), 5.4 * u, armCol);
      p.dot(hx, hy, 5.5 * u, skin);
    }
  }

  p.gradFill(tp, O.top, mul(O.top, SH_CLOTH), light);
  p.clip(tp, () => {
    p.ell(tcx + 3 * u * facing, chin + 2 * u, 17 * u, 10.5 * u, O.collar, 2.4 * u);
  });
  p.inkRing(tp, ow, thick);

  // Head
  const Ah = A + headTilt;
  const [cpx, cpy] = rotAbout([cx, chin], rad(A), [cx, hipY]);
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawCleanHair(p, O, H, cx, hc, light, thick, ow, u, facing);
  faceFront(p, cx, hc, W, expr, facing, look, lid, false, skin, undefined, false);
  if (sparkleEyes) drawSparkleEyesOverlay(p, cx, hc, W, facing, wv * 2.2);

  // Front-layer expressive arms & props
  p.rot = A ? [rad(A), cx, hipY] : null;
  if (pose === "bicker") {
    const shF = dir > 0 ? shR : shL, shB = dir > 0 ? shL : shR;
    p.stroke(curve(shB, [shB[0] - dir * 18 * u, tcy + 6 * u], [tcx - dir * 28 * u, hipY - 4 * u]), 5.4 * u, armCol);
    p.dot(tcx - dir * 28 * u, hipY - 4 * u, 5.5 * u, skin);
    const px = tcx + dir * 82 * u, py = tcy - 18 * u + Math.sin(wv * 3) * 5 * u;
    p.stroke(curve(shF, [shF[0] + dir * 26 * u, tcy - 8 * u], [px, py]), 5.6 * u, armCol);
    p.band([[px, py], [px + dir * 18 * u, py - 2 * u]], skin, 7.5 * u, 2.6 * u, "round");
    p.dot(px, py, 5.8 * u, skin);
  } else if (pose === "offerWater") {
    const gx = tcx + dir * 64 * u, gy = tcy - 8 * u + Math.sin(wv * 1.6) * 3 * u;
    p.stroke(curve(shL, [tcx + dir * 18 * u, tcy + 14 * u], [gx - 8 * u, gy + 10 * u]), 5.4 * u, armCol);
    p.stroke(curve(shR, [tcx + dir * 26 * u, tcy + 10 * u], [gx + 8 * u, gy + 10 * u]), 5.4 * u, armCol);
    drawWaterGlassProp(p, gx, gy - 6 * u, u * 1.12);
    p.dot(gx - 8 * u, gy + 10 * u, 5.4 * u, skin);
    p.dot(gx + 8 * u, gy + 10 * u, 5.4 * u, skin);
  } else if (pose === "massage") {
    // Both hands reaching forward-left/right at Older Bro's seated shoulder height (y_cv ~ 548) kneading rhythmically!
    const sq1 = Math.sin(wv * 3.2) * 8 * u, sq2 = Math.cos(wv * 3.2) * 8 * u;
    const h1 = [tcx + dir * 74 * u, 548 + sq1];
    const h2 = [tcx + dir * 52 * u, 558 + sq2];
    p.stroke(curve(shL, [tcx + dir * 22 * u, 566], h2), 5.4 * u, armCol);
    p.stroke(curve(shR, [tcx + dir * 36 * u, 552], h1), 5.6 * u, armCol);
    p.ell(h2[0], h2[1], 7.5 * u, 5.5 * u, skin, 2.8 * u);
    p.ell(h1[0], h1[1], 7.5 * u, 5.5 * u, skin, 2.8 * u);
  } else if (pose === "eagerHands") {
    const sq = Math.sin(wv * 3.5) * 6 * u;
    p.stroke(curve(shL, [shL[0] - 18 * u, tcy - 4 * u], [tcx - 32 * u, tcy - 22 * u + sq]), 5.4 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 18 * u, tcy - 4 * u], [tcx + 32 * u, tcy - 22 * u - sq]), 5.4 * u, armCol);
    p.dot(tcx - 32 * u, tcy - 22 * u + sq, 5.8 * u, skin);
    p.dot(tcx + 32 * u, tcy - 22 * u - sq, 5.8 * u, skin);
  } else if (pose === "whisper") {
    const shF = dir > 0 ? shR : shL, shB = dir > 0 ? shL : shR;
    // Outer arm resting casually on hip (zero arm crossing!)
    p.stroke(curve(shB, [shB[0] - dir * 16 * u, tcy + 10 * u], [tcx - dir * 24 * u, hipY - 4 * u]), 5.2 * u, armCol);
    p.dot(tcx - dir * 24 * u, hipY - 4 * u, 5.4 * u, skin);
    // Front hand cupped cleanly beside mouth whispering toward brother's ear!
    const mx = cx + dir * 28 * u, my = hc + 20 * u;
    p.stroke(curve(shF, [shF[0] + dir * 18 * u, chin + 22 * u], [mx, my]), 5.5 * u, armCol);
    p.ell(mx, my, 6.5 * u, 9.5 * u, skin, 2.8 * u, 0, 360, dir * -18);
  } else if (pose === "askMoney") {
    const shF = dir > 0 ? shR : shL, shB = dir > 0 ? shL : shR;
    p.stroke(curve(shB, [shB[0] - dir * 14 * u, tcy + 12 * u], [tcx - dir * 24 * u, hipY - 2 * u]), 5.2 * u, armCol);
    p.dot(tcx - dir * 24 * u, hipY - 2 * u, 5.4 * u, skin);
    const hx = tcx + dir * 64 * u, hy = tcy - 8 * u + Math.sin(wv * 2.5) * 4 * u;
    p.stroke(curve(shF, [shF[0] + dir * 24 * u, tcy + 6 * u], [hx, hy]), 5.6 * u, armCol);
    p.ell(hx + dir * 6 * u, hy, 9 * u, 5.8 * u, skin, 2.8 * u);
    p.dot(hx + dir * 10 * u, hy - 14 * u, 5.5 * u, SB_GOLD);
  } else if (pose === "showPhone") {
    const shF = dir > 0 ? shR : shL, shB = dir > 0 ? shL : shR;
    p.stroke(curve(shB, [tcx, tcy + 10 * u], [tcx + dir * 16 * u, tcy - 4 * u]), 5.2 * u, armCol);
    p.dot(tcx + dir * 16 * u, tcy - 4 * u, 5.4 * u, skin);
    const hx = tcx + dir * 58 * u, hy = tcy - 18 * u + Math.sin(wv * 2) * 3 * u;
    p.stroke(curve(shF, [shF[0] + dir * 22 * u, tcy + 2 * u], [hx, hy]), 5.6 * u, armCol);
    drawPhoneProp(p, hx + dir * 8 * u, hy - 14 * u, u * 1.15, true);
    p.dot(hx, hy, 5.6 * u, skin);
  } else if (pose === "pointChore") {
    p.stroke(curve(shL, [shL[0] - 18 * u, tcy + 8 * u], [tcx - 28 * u, hipY - 4 * u]), 5.4 * u, armCol);
    p.dot(tcx - 28 * u, hipY - 4 * u, 5.5 * u, skin);
    const px = tcx + 82 * u, py = tcy - 12 * u;
    p.stroke(curve(shR, [shR[0] + 28 * u, tcy - 4 * u], [px, py]), 5.6 * u, armCol);
    p.band([[px, py], [px + 18 * u, py - 2 * u]], skin, 7.5 * u, 2.6 * u, "round");
    p.dot(px, py, 5.8 * u, skin);
  } else if (pose === "plugEars") {
    p.stroke(curve(shL, [shL[0] - 28 * u, hc + 20 * u], [cx - H.a - 3 * u, hc + 2 * u]), 5.5 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 28 * u, hc + 20 * u], [cx + H.a + 3 * u, hc + 2 * u]), 5.5 * u, armCol);
    p.dot(cx - H.a - 3 * u, hc + 2 * u, 6.2 * u, skin);
    p.dot(cx + H.a + 3 * u, hc + 2 * u, 6.2 * u, skin);
  } else if (pose === "glareCross") {
    p.stroke(curve(shL, [shL[0] - 8 * u, tcy + 10 * u], [tcx + 20 * u, tcy + 4 * u]), 5.6 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 8 * u, tcy + 10 * u], [tcx - 20 * u, tcy + 8 * u]), 5.6 * u, armCol);
    p.dot(tcx + 20 * u, tcy + 4 * u, 5.6 * u, skin);
    p.dot(tcx - 20 * u, tcy + 8 * u, 5.6 * u, skin);
  } else if (pose === "eatSnack") {
    // Left hand holding golden snack bag, right hand popping biscuit to mouth!
    const bx = tcx - 38 * u, by = tcy + 4 * u;
    p.stroke(curve(shL, [shL[0] - 20 * u, tcy + 12 * u], [bx, by]), 5.4 * u, armCol);
    drawSnackBagProp(p, bx - 4 * u, by - 6 * u, u * 1.12, -0.14);
    p.dot(bx, by, 5.6 * u, skin);
    const mx = cx + dir * 18 * u, my = hc + 24 * u + Math.sin(wv * 3.5) * 4 * u;
    p.stroke(curve(shR, [shR[0] + 24 * u, chin + 20 * u], [mx, my]), 5.4 * u, armCol);
    p.ell(mx - dir * 4 * u, my - 4 * u, 6.5 * u, 5.5 * u, "#f59f2a", 2.2 * u);
    p.dot(mx, my, 5.4 * u, skin);
  } else if (pose === "sweetClasp") {
    const cxH = tcx + dir * 10 * u, cyH = chin + 16 * u + Math.sin(wv * 2) * 3 * u;
    p.stroke(curve(shL, [shL[0] - 12 * u, tcy + 6 * u], [cxH - 5 * u, cyH]), 5.4 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 12 * u, tcy + 6 * u], [cxH + 5 * u, cyH]), 5.4 * u, armCol);
    p.dot(cxH - 5 * u, cyH, 5.8 * u, skin);
    p.dot(cxH + 5 * u, cyH, 5.8 * u, skin);
  } else if (pose === "charmBow") {
    p.stroke(curve(shL, [shL[0] - 12 * u, tcy + 8 * u], [tcx, tcy + 6 * u]), 5.4 * u, armCol);
    p.dot(tcx, tcy + 6 * u, 5.6 * u, skin);
    const hx = tcx + dir * 62 * u, hy = tcy - 14 * u;
    p.stroke(curve(shR, [shR[0] + dir * 20 * u, tcy + 4 * u], [hx, hy]), 5.5 * u, armCol);
    p.ell(hx + dir * 6 * u, hy - 2 * u, 8.5 * u, 5.5 * u, skin, 2.6 * u, 0, 360, -15 * dir);
  } else if (pose === "stopHandsUp") {
    p.stroke(curve(shL, [shL[0] - 22 * u, tcy - 8 * u], [tcx - 42 * u, chin + 6 * u]), 5.5 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 22 * u, tcy - 8 * u], [tcx + 42 * u, chin + 6 * u]), 5.5 * u, armCol);
    p.dot(tcx - 42 * u, chin + 6 * u, 5.8 * u, skin);
    p.dot(tcx + 42 * u, chin + 6 * u, 5.8 * u, skin);
  } else if (pose === "happyLoot") {
    const lx = tcx - 52 * u, ly = tcy - 18 * u + Math.sin(wv * 2.5) * 5 * u;
    const rx_ = tcx + 54 * u, ry = tcy - 22 * u - Math.sin(wv * 2.5) * 5 * u;
    p.stroke(curve(shL, [shL[0] - 22 * u, tcy], [lx, ly]), 5.5 * u, armCol);
    drawSnackBagProp(p, lx - 6 * u, ly - 10 * u, u * 1.05, -0.2);
    p.dot(lx, ly, 5.6 * u, skin);
    p.stroke(curve(shR, [shR[0] + 22 * u, tcy], [rx_, ry]), 5.5 * u, armCol);
    drawBanknoteProp(p, rx_ + 12 * u, ry - 10 * u, u * 1.12, 0.25);
    p.dot(rx_, ry, 5.6 * u, skin);
  } else if (pose === "shrugWallet") {
    const lx = tcx - 56 * u, ly = tcy - 6 * u;
    const rx_ = tcx + 54 * u, ry = tcy - 4 * u;
    p.stroke(curve(shL, [shL[0] - 20 * u, tcy + 8 * u], [lx, ly]), 5.4 * u, armCol);
    p.dot(lx, ly, 5.8 * u, skin);
    p.stroke(curve(shR, [shR[0] + 20 * u, tcy + 8 * u], [rx_, ry]), 5.4 * u, armCol);
    drawWalletProp(p, rx_ + 8 * u, ry + 4 * u, u * 1.0, false, true);
    p.dot(rx_, ry, 5.8 * u, skin);
  } else if (pose === "waveCTA") {
    p.stroke(curve(shL, [shL[0] - 16 * u, tcy + 10 * u], [tcx - 26 * u, hipY - 2 * u]), 5.4 * u, armCol);
    p.dot(tcx - 26 * u, hipY - 2 * u, 5.5 * u, skin);
    const wx = shR[0] + 34 * u + Math.sin(wv * 3.4) * 14 * u;
    const wy = hc - 14 * u;
    p.stroke(curve(shR, [shR[0] + 24 * u, chin + 10 * u], [wx, wy]), 5.6 * u, armCol);
    p.dot(wx, wy, 6.0 * u, skin);
  }
};

/** Clean Rollo 2D Visual Icon & Gag Cards (upper card canvas so y=76% subtitle zone stays 100% clear) */
export const fxIconCard = (p, kind, opts = {}) => {
  const { pulse = 0, n = 1 } = opts;
  p.rot = null;
  const cx = 300, cy = 360 + Math.sin(pulse) * 8;

  if (kind === "clashBolt") {
    const bolt = [
      [cx + 18, cy - 110], [cx - 38, cy - 8], [cx + 6, cy - 8],
      [cx - 24, cy + 105], [cx + 46, cy - 2], [cx + 2, cy - 2],
    ];
    p.poly(bolt, SB_GOLD, 9);
    for (const [dx, dy] of [[-78, -45], [82, -38], [-72, 48], [78, 52]]) {
      drawStar4(p, cx + dx, cy + dy, 20, 7, SB_RED, 5);
    }
  } else if (kind === "walletShield") {
    const sh = [
      [cx, cy - 105], [cx + 88, cy - 72], [cx + 76, cy + 24],
      [cx, cy + 105], [cx - 76, cy + 24], [cx - 88, cy - 72],
    ];
    p.poly(sh, SB_RED, 10);
    const inn = [
      [cx, cy - 80], [cx + 64, cy - 54], [cx + 54, cy + 16],
      [cx, cy + 78], [cx - 54, cy + 16], [cx - 64, cy - 54],
    ];
    p.poly(inn, SB_GOLD, 6);
    // Bold exclamation mark inside shield
    p.band([[cx, cy - 46], [cx, cy + 12]], INK, 16, 0, "round");
    p.dot(cx, cy + 42, 10, INK);
  } else if (kind === "muteEar") {
    p.ell(cx, cy, 86, 86, WHITE, 10);
    // Clean speaker cone + red slash
    p.poly([[cx - 38, cy - 20], [cx - 12, cy - 20], [cx + 22, cy - 48], [cx + 22, cy + 48], [cx - 12, cy + 20], [cx - 38, cy + 20]], SB_NAVY, 6);
    p.band([[cx - 56, cy - 56], [cx + 56, cy + 56]], SB_RED, 16, 4, "round");
  } else if (kind === "mysteryQ") {
    p.ell(cx, cy, 84, 84, SB_GOLD, 10);
    p.arc(cx, cy - 22, 26, 24, 195, 425, 14, INK);
    p.stroke([[cx + 12, cy - 2], [cx, cy + 14], [cx, cy + 24]], 14, INK);
    p.dot(cx, cy + 48, 9, INK);
  } else if (kind === "sweetHearts") {
    drawHeart(p, cx - 58, cy + 12, 18, SB_PINK, 6);
    drawHeart(p, cx + 54, cy - 18, 22, SB_RED, 6);
    drawStar4(p, cx, cy - 64, 34, 12, SB_GOLD, 6);
    drawStar4(p, cx + 68, cy + 44, 22, 8, SB_GOLD, 5);
  } else if (kind === "notFreeTag") {
    const tag = [
      [cx - 86, cy - 54], [cx + 62, cy - 54], [cx + 98, cy],
      [cx + 62, cy + 54], [cx - 86, cy + 54],
    ];
    p.poly(tag, SB_GOLD, 10);
    p.dot(cx + 66, cy, 10, WHITE);
    p.ell(cx + 66, cy, 10, 10, null, 5);
    // Banknote symbol + bold red slash (NOT FREE!)
    drawBanknoteProp(p, cx - 14, cy, 2.3, 0);
    p.band([[cx - 64, cy - 44], [cx + 38, cy + 44]], SB_RED, 14, 3.5, "round");
  } else if (kind === "countPop") {
    p.ell(cx, cy, 78, 78, SB_GOLD, 10);
    const count = Math.max(1, Math.min(3, n));
    const spacing = 30, startX = cx - ((count - 1) * spacing) / 2;
    for (let i = 0; i < count; i++) {
      p.band([[startX + i * spacing, cy - 32], [startX + i * spacing, cy + 32]], SB_RED, 14, 3.5, "round");
    }
  } else if (kind === "riel5000Bubble") {
    p.poly(rrect(cx - 124, cy - 78, cx + 124, cy + 78, 34), WHITE, 10);
    p.dot(cx - 48, cy + 104, 14, WHITE); p.ell(cx - 48, cy + 104, 14, 14, null, 7);
    drawBanknoteProp(p, cx - 44, cy + 4, 2.4, -0.14);
    drawSnackBagProp(p, cx + 56, cy, 2.2, 0.12);
  } else if (kind === "phoneTopupBubble") {
    p.poly(rrect(cx - 110, cy - 78, cx + 110, cy + 78, 34), WHITE, 10);
    p.dot(cx - 42, cy + 104, 14, WHITE); p.ell(cx - 42, cy + 104, 14, 14, null, 7);
    drawPhoneProp(p, cx - 34, cy + 2, 2.3, false);
    drawBanknoteProp(p, cx + 44, cy + 4, 2.0, 0.16);
  } else if (kind === "sourCloud") {
    const blobs = [[-46, 8, 36], [0, -14, 46], [46, 6, 36], [0, 18, 42]];
    for (const [dx, dy, r] of blobs) p.ell(cx + dx, cy + dy, r, r * 0.82, "#757f96", 8);
    for (const [dx, dy] of [[-46, 8], [0, -14], [46, 6], [0, 18]]) p.ell(cx + dx, cy + dy, 32, 26, "#757f96", 0);
    // Lightning squiggle under storm puff
    p.poly([[cx + 6, cy + 42], [cx - 16, cy + 78], [cx + 4, cy + 78], [cx - 8, cy + 112], [cx + 22, cy + 70], [cx + 2, cy + 70]], SB_GOLD, 5);
  } else if (kind === "wingedRiel") {
    const flap = Math.sin(pulse * 2.4) * 22;
    const wingL = [[cx - 44, cy], [cx - 108, cy - 42 + flap], [cx - 92, cy + 18 + flap * 0.5]];
    const wingR = [[cx + 44, cy], [cx + 108, cy - 42 + flap], [cx + 92, cy + 18 + flap * 0.5]];
    p.poly(wingL, WHITE, 7);
    p.poly(wingR, WHITE, 7);
    drawBanknoteProp(p, cx, cy, 2.5, -0.08);
  } else if (kind === "likeBadge") {
    p.ell(cx, cy, 84, 84, SB_SKY, 10);
    // Crisp Thumbs-Up icon
    p.poly(rrect(cx - 42, cy - 6, cx - 16, cy + 42, 6), WHITE, 6);
    p.poly([
      [cx - 14, cy - 4], [cx - 2, cy - 44], [cx + 14, cy - 40],
      [cx + 10, cy - 10], [cx + 42, cy - 10], [cx + 36, cy + 40], [cx - 14, cy + 40],
    ], SB_GOLD, 6);
  } else if (kind === "commentBadge") {
    p.ell(cx, cy - 6, 86, 72, SB_CORAL, 10);
    p.poly([[cx - 28, cy + 52], [cx - 48, cy + 88], [cx + 4, cy + 58]], SB_CORAL, 8);
    p.ell(cx, cy - 6, 78, 64, SB_CORAL, 0);
    for (const dx of [-32, 0, 32]) p.dot(cx + dx, cy - 6, 11, WHITE);
  }
};
