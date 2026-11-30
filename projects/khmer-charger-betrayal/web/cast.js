// ---------------- Clean Rollo-Style Khmer Sibling Cast & Charger Betrayal Props ----------------
// Built on toonbase.js (Pen, headBlob, blobPts, faceFront, inkRing, shadedFill, gradFill).
// Strict Clean Rollo Visual Style: solid readable color blocks, expressive bean-head silhouettes, zero clutter.

FACE.heartbreak = { eye: ["shock", "shock"], brow: [-6, 5], mouth: "wave" };
FACE.sneakGrin = { eye: ["slit", "happy"], brow: [4, -4], mouth: "smirk" };
FACE.gamerFocus = { eye: ["dot", "slit"], brow: [5, 3], mouth: "teeth" };
FACE.sweetSmile = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "smileWide" };
FACE.frozenShock = { eye: ["shock", "shock"], brow: [-8, -8], mouth: "O" };
FACE.earRage = { eye: ["slit", "slit"], brow: [9, -5], mouth: "teeth" };
FACE.shoutFury = { eye: ["shock", "slit"], brow: [9, -4], mouth: "O" };
FACE.aloofDeadpan = { eye: ["lid", "lid"], brow: [-2, -2], mouth: "o" };
FACE.smugChill = { eye: ["happy", "lid"], brow: [-3, 2], mouth: "smirk" };
FACE.sadSlump = { eye: ["lid", "lid"], brow: [-4, 4], mouth: "frown" };
FACE.questionLook = { eye: ["dot", "lid"], brow: [-5, 3], mouth: "smirk" };

const CB_TEAL = "#1f9d8b";
const CB_NAVY = "#23344d";
const CB_ORANGE = "#f58229";
const CB_DENIM = "#2e547a";
const CB_GOLD = "#ffd23f";
const CB_RED = "#e63946";
const CB_GREEN = "#2ecc71";
const CB_SKY = "#2b8cd6";
const CB_CORAL = "#e05347";

export const SIBLING_ROLES = {
  olderBro: {
    skin: "#eab68c",
    top: CB_TEAL,
    collar: CB_NAVY,
    shorts: CB_NAVY,
    shoes: "#262224",
    hair: "spiky",
    hairCol: "#1e1618",
    isKid: false,
  },
  youngerBro: {
    skin: "#f0be95",
    top: CB_ORANGE,
    collar: CB_GOLD,
    shorts: CB_DENIM,
    shoes: "#e0483b",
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

/** Clean Smartphone Prop (state: 'low' red, 'high' green, 'game' horizontal) */
const drawPhoneProp = (p, x, y, u, mode = "low", ang = 0) => {
  const horiz = mode === "game";
  const w = (horiz ? 23 : 13) * u, h = (horiz ? 13 : 23) * u;
  const c = Math.cos(ang), s = Math.sin(ang);
  const R = (dx, dy) => [x + dx * c - dy * s, y + dx * s + dy * c];
  const body = [R(-w, -h), R(w, -h), R(w, h), R(-w, h)];
  p.poly(body, "#1d2432", 3.4 * u);
  const sw = w - 2.6 * u, sh = h - 3.6 * u;
  const scrCol = mode === "low" ? "#ffdfe0" : mode === "high" ? "#d7f9e6" : "#dceeff";
  p.poly([R(-sw, -sh), R(sw, -sh), R(sw, sh), R(-sw, sh)], scrCol, 1.8 * u);
  const barCol = mode === "low" ? CB_RED : CB_GREEN;
  if (!horiz) {
    // Clean battery bar inside phone screen
    p.poly([R(-6 * u, -6 * u), R(6 * u, -6 * u), R(6 * u, 7 * u), R(-6 * u, 7 * u)], WHITE, 2.0 * u);
    const fillTop = mode === "low" ? 3 * u : -4.5 * u;
    p.poly([R(-4.5 * u, fillTop), R(4.5 * u, fillTop), R(4.5 * u, 5.8 * u), R(-4.5 * u, 5.8 * u)], barCol, 0);
  } else {
    p.poly([R(-9 * u, -4 * u), R(9 * u, -4 * u), R(9 * u, 4 * u), R(-9 * u, 4 * u)], CB_RED, 2.0 * u);
  }
};

/** Clean White Charger Brick + Prongs + Short Cord */
const drawChargerBrickProp = (p, x, y, u, ang = 0) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  const R = (dx, dy) => [x + dx * c - dy * s, y + dx * s + dy * c];
  // Metal prongs
  p.band([R(14 * u, -5 * u), R(24 * u, -5 * u)], "#9aa5b4", 3.4 * u, 1.6 * u, "round");
  p.band([R(14 * u, 5 * u), R(24 * u, 5 * u)], "#9aa5b4", 3.4 * u, 1.6 * u, "round");
  // White adapter block
  p.poly([R(-14 * u, -12 * u), R(14 * u, -12 * u), R(14 * u, 12 * u), R(-14 * u, 12 * u)], WHITE, 3.4 * u);
  // Dangling white cord loop
  p.line([R(-14 * u, 0), R(-28 * u, 8 * u), R(-24 * u, 26 * u), R(-10 * u, 34 * u)], WHITE, 4.2 * u, true);
};

/** Clean Soft Cushion / Pillow Prop for the playful sibling chase */
const drawChasePillowProp = (p, x, y, u, ang = -0.3) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  const R = (dx, dy) => [x + dx * c - dy * s, y + dx * s + dy * c];
  p.poly([R(-22 * u, -16 * u), R(22 * u, -16 * u), R(20 * u, 16 * u), R(-20 * u, 16 * u)], CB_GOLD, 3.6 * u);
  p.band([R(-12 * u, 0), R(12 * u, 0)], CB_CORAL, 4.5 * u, 0, "round");
};

/** White Bath Towel draped cleanly over shoulders */
const drawShoulderTowel = (p, tcx, chin, HH, u, ow) => {
  const yTop = chin + 0.08 * HH;
  const L = rrect(tcx - 36 * u, yTop, tcx - 17 * u, yTop + 56 * u, 5 * u);
  const R = rrect(tcx + 17 * u, yTop, tcx + 36 * u, yTop + 56 * u, 5 * u);
  p.poly(L, "#f8fbff", ow * 0.68);
  p.poly(R, "#f8fbff", ow * 0.68);
  p.band([[tcx - 34 * u, yTop + 44 * u], [tcx - 19 * u, yTop + 44 * u]], CB_SKY, 4 * u, 0);
  p.band([[tcx + 19 * u, yTop + 44 * u], [tcx + 34 * u, yTop + 44 * u]], CB_SKY, 4 * u, 0);
};

/** Cartoon Ear Steam Jets on Character Card («ហុយផ្សែងតាមត្រចៀក») — angled diagonally so 100% inside 600px card! */
const drawEarSteamJets = (p, cx, hc, H, u, wv) => {
  const puff = (Math.sin(wv * 3.2) + 1) * 0.5;
  for (const s of [-1, 1]) {
    const bx = cx + s * (H.a + 4 * u), by = hc - 8 * u;
    const x1 = bx + s * (22 + puff * 10) * u, y1 = by - (20 + puff * 10) * u;
    const x2 = bx + s * (38 + puff * 14) * u, y2 = by - (40 + puff * 16) * u;
    p.stroke([[bx, by], [x1, y1]], 7 * u, INK);
    p.stroke([[bx, by], [x1, y1]], 4.5 * u, WHITE);
    p.ell(x1, y1, 14 * u, 12 * u, WHITE, 3.2 * u);
    p.ell(x2, y2, 19 * u, 16 * u, WHITE, 3.2 * u);
  }
};

/** Seated Character (Older Bro gaming on couch OR Younger Bro chilling by corner charger) */
const drawSeatedSibling = (p, O, opts) => {
  const {
    expr = "neutral", blink = 0, look = 0, facing = 1, seed = 2,
    tilt = 0, headTilt = 0, bob = 0, wv = 0, sitPose = "gameLow",
  } = opts;
  const light = rad(-120), thick = thickAngle(light), skin = O.skin;
  const lid = lidOf(blink);
  const headR = O.isKid ? 107 : 115;
  const H = headBlob(seed, headR, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const sole = 972, ow = 5 * u;
  const hipY = 744 - bob * 85;
  const torsoBot = 762 - bob * 85;
  const chin = torsoBot - (O.isKid ? 0.96 : 1.04) * HH, hc = chin - H.b;
  const legCol = mix(skin, INK, 0.2), armCol = mix(skin, INK, 0.16);

  p.rot = null;
  for (const side of [-1, 1]) {
    const hx = 300 + side * 19 * u;
    const kx = 300 + side * 32 * u + facing * 10 * u;
    const ky = hipY + 34 * u;
    const fx = 300 + side * 30 * u + facing * 8 * u;
    const fy = sole - 6 * u;
    p.stroke(curve([hx, hipY + 10 * u], [kx, ky], [fx, fy]), 5.8 * u, legCol);
    p.stroke([[fx - 5 * u, fy], [fx + (facing || side) * 14 * u, fy - 2 * u]], 7.4 * u + 3, INK);
    p.stroke([[fx - 5 * u, fy], [fx + (facing || side) * 14 * u, fy - 2 * u]], 7.4 * u, O.shoes);
  }
  const shorts = rrect(300 - 42 * u, hipY - 12 * u, 300 + 42 * u, hipY + 32 * u, 12 * u);
  p.shadedFill(shorts, O.shorts, mul(O.shorts, SH_CLOTH), light, 42 * u, 0.4);
  p.inkRing(shorts, ow * 0.9, thick);

  p.rot = tilt ? [rad(tilt), 300, hipY] : null;
  const T = {
    a: (O.isKid ? 0.38 : 0.41) * W, b: 0.52 * (torsoBot - (chin - 0.18 * HH)),
    nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = 300 + 2 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const shL = [tcx - 0.84 * T.a, chin + 0.14 * HH];
  const shR = [tcx + 0.84 * T.a, chin + 0.14 * HH];

  if (sitPose === "smugLounge") {
    p.stroke(curve(shL, [shL[0] - 24 * u, hc + 10 * u], [300 - 18 * u, hc - 8 * u]), 5.4 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 24 * u, hc + 10 * u], [300 + 18 * u, hc - 8 * u]), 5.4 * u, armCol);
  }

  p.gradFill(tp, O.top, mul(O.top, SH_CLOTH), light);
  p.clip(tp, () => {
    p.ell(tcx + 3 * u * facing, chin + 2 * u, 17 * u, 10.5 * u, O.collar, 2.4 * u);
  });
  p.inkRing(tp, ow, thick);

  const Ah = tilt + headTilt;
  const [cpx, cpy] = rotAbout([300, chin], rad(tilt), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawCleanHair(p, O, H, 300, hc, light, thick, ow, u, facing);
  faceFront(p, 300, hc, W, expr, facing, look, lid, false, skin, undefined, false);

  p.rot = tilt ? [rad(tilt), 300, hipY] : null;
  if (sitPose === "gameLow") {
    const gx = tcx + 6 * u * facing, gy = tcy + 8 * u + Math.sin(wv * 4.2) * 3 * u;
    p.stroke(curve(shL, [shL[0] - 16 * u, tcy + 12 * u], [gx - 18 * u, gy + 2 * u]), 5.4 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 16 * u, tcy + 12 * u], [gx + 18 * u, gy + 2 * u]), 5.4 * u, armCol);
    drawPhoneProp(p, gx, gy, u * 1.15, "game", Math.sin(wv * 4.5) * 0.06);
    p.dot(gx - 18 * u, gy + 2 * u, 5.6 * u, skin);
    p.dot(gx + 18 * u, gy + 2 * u, 5.6 * u, skin);
  }
};

/** Standing / Walking / Acting Clean Rollo Sibling Character */
export const siblingChar = (p, roleKey, opts = {}) => {
  const O = typeof roleKey === "string" ? SIBLING_ROLES[roleKey] : roleKey;
  if (opts.mode === "sit") return drawSeatedSibling(p, O, opts);

  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3,
    tilt = 0, headTilt = 0, bob = 0, step = 0, wv = 0,
    pose = "stand", towel = false, angryFlush = false, earSteam = false,
  } = opts;

  const light = rad(-120), thick = thickAngle(light);
  const skin = angryFlush ? mix(O.skin, "#ff4d4d", 0.34) : O.skin;
  const lid = lidOf(blink);
  const headR = O.isKid ? 107 : 115;
  const H = headBlob(seed, headR, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.isKid ? 0.96 : 1.08, legsL = O.isKid ? 1.16 : 1.32, sole = 975;
  const isRun = pose === "chaseRun" || pose === "chaseAttack";
  const strideScale = isRun ? 1.65 : 1.0;
  const walkBob = step ? Math.abs(Math.cos(Math.PI * 2 * step)) * (isRun ? 0.055 : 0.025) * HH : 0;
  const torsoBot = sole - legsL * HH - bob * HH - walkBob;
  const chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const ow = 5 * u, cx = 300;
  const legCol = mix(O.skin, INK, 0.21), armCol = mix(O.skin, INK, 0.16);
  const dir = facing || 1;

  p.rot = null;
  // Legs + sporty shoes
  for (const side of [-1, 1]) {
    const ph = step + (side > 0 ? 0.5 : 0);
    const up = step ? Math.max(0, Math.sin(Math.PI * 2 * ph)) * 30 * strideScale * u : 0;
    const stride = step ? Math.cos(Math.PI * 2 * ph) * 18 * strideScale * u * dir : 0;
    const hx = cx + side * 16 * u, fx = cx + side * 21 * u + stride, fy = sole - 5 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, O.shoes);
  }

  // Shorts
  const sway = step ? 1.4 * Math.sin(Math.PI * 2 * step) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), cx, hipY] : null;
  const shorts = rrect(cx - 34 * u, hipY - 8 * u, cx + 34 * u, hipY + 34 * u, 10 * u);
  p.shadedFill(shorts, O.shorts, mul(O.shorts, SH_CLOTH), light, 34 * u, 0.4);
  p.inkRing(shorts, ow * 0.88, thick);

  // Bean Torso
  const T = {
    a: (O.isKid ? 0.37 : 0.40) * W,
    b: 0.53 * (torsoBot - (chin - 0.18 * HH)),
    nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const shL = [tcx - 0.85 * T.a, chin + 0.13 * HH];
  const shR = [tcx + 0.85 * T.a, chin + 0.13 * HH];

  if (pose === "stand" || pose === "happyWalk" || pose === "chaseRun") {
    const sw = step ? Math.sin(Math.PI * 2 * step) * (isRun ? 34 : 18) * u : 0;
    for (const [s, sh, dSw] of [[-1, shL, -sw], [1, shR, sw]]) {
      const hy = isRun ? tcy - 6 * u - s * sw * 0.4 : torsoBot + 4 * u;
      const hx = sh[0] + s * (isRun ? 24 : 10) * u + dSw;
      p.stroke(curve(sh, [sh[0] + s * 16 * u, tcy + 8 * u], [hx, hy]), 5.5 * u, armCol);
      p.dot(hx, hy, 5.6 * u, O.skin);
    }
  }

  p.gradFill(tp, O.top, mul(O.top, SH_CLOTH), light);
  p.clip(tp, () => {
    p.ell(tcx + 3 * u * facing, chin + 2 * u, 17 * u, 10.5 * u, O.collar, 2.4 * u);
  });
  p.inkRing(tp, ow, thick);
  if (towel) drawShoulderTowel(p, tcx, chin, HH, u, ow);

  // Head
  const Ah = A + headTilt;
  const [cpx, cpy] = rotAbout([cx, chin], rad(A), [cx, hipY]);
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (earSteam) drawEarSteamJets(p, cx, hc, H, u, wv);
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawCleanHair(p, O, H, cx, hc, light, thick, ow, u, facing);
  faceFront(p, cx, hc, W, expr, facing, look, lid, false, skin, undefined, false);

  // Front expressive arms & props
  p.rot = A ? [rad(A), cx, hipY] : null;
  const shF = dir > 0 ? shR : shL, shB = dir > 0 ? shL : shR;

  if (pose === "heartbreak") {
    p.stroke(curve(shL, [shL[0] - 20 * u, tcy + 4 * u], [tcx - 10 * u, tcy - 8 * u]), 5.5 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 20 * u, tcy + 4 * u], [tcx + 10 * u, tcy - 8 * u]), 5.5 * u, armCol);
    p.dot(tcx - 10 * u, tcy - 8 * u, 5.8 * u, O.skin);
    p.dot(tcx + 10 * u, tcy - 8 * u, 5.8 * u, O.skin);
  } else if (pose === "sneakCharger") {
    p.stroke(curve(shB, [shB[0] - dir * 16 * u, tcy + 8 * u], [tcx - dir * 26 * u, hipY - 4 * u]), 5.4 * u, armCol);
    p.dot(tcx - dir * 26 * u, hipY - 4 * u, 5.5 * u, O.skin);
    const hx = tcx + dir * 64 * u, hy = tcy - 14 * u + Math.sin(wv * 2.5) * 4 * u;
    p.stroke(curve(shF, [shF[0] + dir * 24 * u, tcy + 2 * u], [hx, hy]), 5.6 * u, armCol);
    drawChargerBrickProp(p, hx + dir * 10 * u, hy - 4 * u, u * 1.15, dir > 0 ? 0.1 : Math.PI - 0.1);
    p.dot(hx, hy, 5.8 * u, O.skin);
  } else if (pose === "plugWall") {
    p.stroke(curve(shB, [shB[0] - dir * 14 * u, tcy + 10 * u], [tcx - dir * 24 * u, hipY - 4 * u]), 5.4 * u, armCol);
    p.dot(tcx - dir * 24 * u, hipY - 4 * u, 5.5 * u, O.skin);
    const hx = tcx + dir * 68 * u, hy = tcy - 18 * u;
    p.stroke(curve(shF, [shF[0] + dir * 26 * u, tcy - 4 * u], [hx, hy]), 5.6 * u, armCol);
    p.dot(hx, hy, 6.0 * u, O.skin);
  } else if (pose === "frozenPhone") {
    const px = tcx + dir * 18 * u, py = tcy - 12 * u;
    p.stroke(curve(shL, [shL[0] - 20 * u, tcy + 6 * u], [px - 14 * u, py + 6 * u]), 5.5 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 20 * u, tcy + 6 * u], [px + 14 * u, py + 6 * u]), 5.5 * u, armCol);
    drawPhoneProp(p, px, py - 8 * u, u * 1.22, "low", 0);
    p.dot(px - 14 * u, py + 6 * u, 5.8 * u, O.skin);
    p.dot(px + 14 * u, py + 6 * u, 5.8 * u, O.skin);
  } else if (pose === "pointUnplugged") {
    const lx = tcx - dir * 40 * u, ly = tcy - 6 * u;
    p.stroke(curve(shB, [shB[0] - dir * 18 * u, tcy + 8 * u], [lx, ly]), 5.4 * u, armCol);
    drawPhoneProp(p, lx - dir * 4 * u, ly - 10 * u, u * 1.12, "low", -0.15 * dir);
    p.dot(lx, ly, 5.6 * u, O.skin);
    const rx_ = tcx + dir * 74 * u, ry = tcy + 6 * u;
    p.stroke(curve(shF, [shF[0] + dir * 24 * u, tcy + 4 * u], [rx_, ry]), 5.6 * u, armCol);
    p.dot(rx_, ry, 5.8 * u, O.skin);
  } else if (pose === "earRageFists") {
    const j = Math.sin(wv * 5) * 4 * u;
    p.stroke(curve(shL, [shL[0] - 28 * u, tcy + 4 * u], [tcx - 48 * u, tcy - 18 * u + j]), 5.8 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 28 * u, tcy + 4 * u], [tcx + 48 * u, tcy - 18 * u - j]), 5.8 * u, armCol);
    p.dot(tcx - 48 * u, tcy - 18 * u + j, 6.8 * u, skin);
    p.dot(tcx + 48 * u, tcy - 18 * u - j, 6.8 * u, skin);
  } else if (pose === "shoutAccuse") {
    const lx = tcx - dir * 36 * u, ly = tcy - 4 * u;
    p.stroke(curve(shB, [shB[0] - dir * 16 * u, tcy + 8 * u], [lx, ly]), 5.4 * u, armCol);
    drawPhoneProp(p, lx, ly - 10 * u, u * 1.1, "low", -0.12 * dir);
    p.dot(lx, ly, 5.6 * u, O.skin);
    const px = tcx + dir * 84 * u, py = tcy - 16 * u + Math.sin(wv * 3.5) * 5 * u;
    p.stroke(curve(shF, [shF[0] + dir * 28 * u, tcy - 6 * u], [px, py]), 5.7 * u, armCol);
    p.band([[px, py], [px + dir * 18 * u, py - 2 * u]], O.skin, 7.5 * u, 2.6 * u, "round");
    p.dot(px, py, 5.8 * u, O.skin);
  } else if (pose === "aloofExcuse") {
    const lx = tcx - 52 * u, ly = tcy - 10 * u;
    const rx_ = tcx + 54 * u, ry = tcy - 14 * u + Math.sin(wv * 2) * 3 * u;
    p.stroke(curve(shL, [shL[0] - 20 * u, tcy + 8 * u], [lx, ly]), 5.4 * u, armCol);
    p.dot(lx, ly, 5.8 * u, O.skin);
    p.stroke(curve(shR, [shR[0] + 20 * u, tcy + 8 * u], [rx_, ry]), 5.5 * u, armCol);
    drawPhoneProp(p, rx_ + 6 * u, ry - 14 * u, u * 1.15, "high", 0.14);
    p.dot(rx_, ry, 5.8 * u, O.skin);
  } else if (pose === "chaseAttack") {
    p.stroke(curve(shB, [shB[0] - dir * 20 * u, tcy + 6 * u], [tcx - dir * 36 * u, tcy + 14 * u]), 5.5 * u, armCol);
    p.dot(tcx - dir * 36 * u, tcy + 14 * u, 5.6 * u, O.skin);
    const hx = shF[0] + dir * 24 * u, hy = hc - 26 * u + Math.sin(wv * 4.2) * 8 * u;
    p.stroke(curve(shF, [shF[0] + dir * 28 * u, chin], [hx, hy]), 5.8 * u, armCol);
    drawChasePillowProp(p, hx + dir * 8 * u, hy - 14 * u, u * 1.12, -0.35 * dir);
    p.dot(hx, hy, 6.0 * u, O.skin);
  } else if (pose === "sadLowPhone") {
    p.stroke(curve(shL, [shL[0] - 16 * u, tcy + 12 * u], [tcx - 28 * u, hipY - 2 * u]), 5.4 * u, armCol);
    p.dot(tcx - 28 * u, hipY - 2 * u, 5.5 * u, O.skin);
    const rx_ = tcx + 46 * u, ry = tcy + 2 * u;
    p.stroke(curve(shR, [shR[0] + 18 * u, tcy + 10 * u], [rx_, ry]), 5.4 * u, armCol);
    drawPhoneProp(p, rx_ + 6 * u, ry - 10 * u, u * 1.15, "low", 0.16);
    p.dot(rx_, ry, 5.6 * u, O.skin);
  } else if (pose === "victoryHighPhone") {
    const lx = tcx - 50 * u, ly = tcy - 18 * u + Math.sin(wv * 2.5) * 4 * u;
    const rx_ = tcx + 52 * u, ry = tcy - 22 * u - Math.sin(wv * 2.5) * 4 * u;
    p.stroke(curve(shL, [shL[0] - 22 * u, tcy], [lx, ly]), 5.5 * u, armCol);
    drawChargerBrickProp(p, lx - 8 * u, ly - 6 * u, u * 1.08, -0.2);
    p.dot(lx, ly, 5.6 * u, O.skin);
    p.stroke(curve(shR, [shR[0] + 22 * u, tcy], [rx_, ry]), 5.5 * u, armCol);
    drawPhoneProp(p, rx_ + 8 * u, ry - 12 * u, u * 1.18, "high", 0.18);
    p.dot(rx_, ry, 5.6 * u, O.skin);
  } else if (pose === "askViewerCharger") {
    p.stroke(curve(shL, [shL[0] - 18 * u, tcy + 10 * u], [tcx - 32 * u, hipY - 4 * u]), 5.4 * u, armCol);
    p.dot(tcx - 32 * u, hipY - 4 * u, 5.5 * u, O.skin);
    const rx_ = tcx + 54 * u, ry = tcy - 12 * u + Math.sin(wv * 2) * 3 * u;
    p.stroke(curve(shR, [shR[0] + 20 * u, tcy + 4 * u], [rx_, ry]), 5.5 * u, armCol);
    drawChargerBrickProp(p, rx_ + 10 * u, ry - 6 * u, u * 1.15, 0.1);
    p.dot(rx_, ry, 5.8 * u, O.skin);
  } else if (pose === "waveCTA") {
    p.stroke(curve(shL, [shL[0] - 16 * u, tcy + 10 * u], [tcx - 26 * u, hipY - 2 * u]), 5.4 * u, armCol);
    p.dot(tcx - 26 * u, hipY - 2 * u, 5.5 * u, O.skin);
    const wx = shR[0] + 34 * u + Math.sin(wv * 3.4) * 14 * u;
    const wy = hc - 14 * u;
    p.stroke(curve(shR, [shR[0] + 24 * u, chin + 10 * u], [wx, wy]), 5.6 * u, armCol);
    p.dot(wx, wy, 6.0 * u, O.skin);
  }
};

/** Clean Bold Battery Percentage Pill Badge (12%, 89%, 100%, 4%, 98%) */
const drawBatteryCard = (p, cx, cy, pct, charging = false) => {
  const low = pct <= 15;
  const fillCol = low ? CB_RED : CB_GREEN;
  const bgCol = low ? "#fff2f2" : "#f0fff5";
  // Outer card pill
  p.poly(rrect(cx - 134, cy - 68, cx + 134, cy + 68, 28), bgCol, 10);
  // Battery terminal cap on right
  p.poly(rrect(cx + 134, cy - 22, cx + 150, cy + 22, 6), INK, 0);
  // Inner battery level bar
  const barW = Math.max(18, Math.round(236 * (pct / 100)));
  p.poly(rrect(cx - 118, cy - 52, cx - 118 + barW, cy + 52, 16), fillCol, 0);
  if (charging) {
    const bx = cx - 84, by = cy;
    p.poly([
      [bx + 8, by - 36], [bx - 18, by + 2], [bx + 2, by + 2],
      [bx - 10, by + 38], [bx + 20, by - 4], [bx + 2, by - 4],
    ], CB_GOLD, 5);
  }
  // Crisp numeric text
  const g = p.g;
  g.save();
  g.font = "900 64px 'DejaVu Sans', Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineWidth = 11;
  g.strokeStyle = INK;
  g.lineJoin = "round";
  const tx = charging ? cx + 20 : cx;
  const label = `${pct}%`;
  g.strokeText(label, tx, cy + 3);
  g.fillStyle = WHITE;
  g.fillText(label, tx, cy + 3);
  g.restore();
};

/** Clean Rollo 2D Visual Icon & Gag Cards (upper card canvas so y=76% subtitle zone stays 100% clear) */
export const fxIconCard = (p, kind, opts = {}) => {
  const { pulse = 0, pct = 100 } = opts;
  p.rot = null;
  const cx = 300, cy = 360 + Math.sin(pulse) * 8;

  if (kind === "batteryLow") {
    drawBatteryCard(p, cx, cy, pct, false);
  } else if (kind === "batteryHigh") {
    drawBatteryCard(p, cx, cy, pct, true);
  } else if (kind === "brokenHeartBolt") {
    // Cracked crimson cartoon heart of sibling betrayal!
    const pts = [];
    for (let i = 0; i < 32; i++) {
      const t = (i / 32) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push([cx + x * 5.8, cy + y * 5.8]);
    }
    p.poly(pts, CB_RED, 10);
    p.stroke([[cx + 4, cy - 52], [cx - 14, cy - 12], [cx + 12, cy + 16], [cx - 8, cy + 68]], 10, WHITE);
    p.stroke([[cx + 4, cy - 52], [cx - 14, cy - 12], [cx + 12, cy + 16], [cx - 8, cy + 68]], 5, INK);
  } else if (kind === "clock1h") {
    p.ell(cx, cy, 86, 86, WHITE, 10);
    p.ell(cx, cy, 72, 72, "#eef6ff", 4);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      p.dot(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58, i % 3 === 0 ? 5 : 3, INK);
    }
    const aMin = pulse * 1.8;
    p.stroke([[cx, cy], [cx + Math.cos(aMin) * 48, cy + Math.sin(aMin) * 48]], 8, CB_SKY);
    p.stroke([[cx, cy], [cx + 28, cy - 16]], 10, INK);
    p.dot(cx, cy, 8, CB_RED);
  } else if (kind === "shockBolts") {
    for (const [dx, dy, s] of [[-78, -20, -1], [0, -56, 1], [78, -20, 1]]) {
      const bx = cx + dx, by = cy + dy;
      p.poly([
        [bx + s * 12, by - 46], [bx - s * 20, by + 2], [bx + s * 4, by + 2],
        [bx - s * 14, by + 50], [bx + s * 24, by - 4], [bx + s * 2, by - 4],
      ], CB_GOLD, 7);
    }
  } else if (kind === "unpluggedAlert") {
    p.ell(cx, cy, 86, 86, "#fff4f4", 10);
    drawChargerBrickProp(p, cx - 12, cy - 4, 2.5, 0);
    p.band([[cx - 56, cy - 56], [cx + 56, cy + 56]], CB_RED, 15, 4, "round");
  } else if (kind === "fireHeat") {
    // Bold cartoon flame badge for steaming hot phone!
    const outer = [
      [cx, cy - 98], [cx + 52, cy - 34], [cx + 68, cy + 28],
      [cx + 36, cy + 84], [cx - 36, cy + 84], [cx - 68, cy + 28], [cx - 48, cy - 38],
    ];
    p.poly(outer, "#ff5722", 10);
    const inner = [
      [cx, cy - 42], [cx + 28, cy + 4], [cx + 32, cy + 52],
      [cx, cy + 72], [cx - 32, cy + 52], [cx - 26, cy + 4],
    ];
    p.poly(inner, CB_GOLD, 5);
  } else if (kind === "clashCloud") {
    const bolt = [
      [cx + 18, cy - 105], [cx - 36, cy - 8], [cx + 6, cy - 8],
      [cx - 24, cy + 102], [cx + 44, cy - 2], [cx + 2, cy - 2],
    ];
    p.poly(bolt, CB_GOLD, 9);
    for (const [dx, dy] of [[-78, -42], [80, -36], [-72, 46], [76, 50]]) {
      drawStar4(p, cx + dx, cy + dy, 22, 8, CB_RED, 5);
    }
  } else if (kind === "questionBadge") {
    p.ell(cx, cy, 82, 82, CB_GOLD, 10);
    p.arc(cx, cy - 22, 26, 24, 195, 425, 14, INK);
    p.stroke([[cx + 12, cy - 2], [cx, cy + 14], [cx, cy + 24]], 14, INK);
    p.dot(cx, cy + 48, 9, INK);
  } else if (kind === "likeBadge") {
    p.ell(cx, cy, 84, 84, CB_SKY, 10);
    p.poly(rrect(cx - 42, cy - 6, cx - 16, cy + 42, 6), WHITE, 6);
    p.poly([
      [cx - 14, cy - 4], [cx - 2, cy - 44], [cx + 14, cy - 40],
      [cx + 10, cy - 10], [cx + 42, cy - 10], [cx + 36, cy + 40], [cx - 14, cy + 40],
    ], CB_GOLD, 6);
  } else if (kind === "commentBadge") {
    p.ell(cx, cy - 6, 86, 72, CB_CORAL, 10);
    p.poly([[cx - 28, cy + 52], [cx - 48, cy + 88], [cx + 4, cy + 58]], CB_CORAL, 8);
    p.ell(cx, cy - 6, 78, 64, CB_CORAL, 0);
    for (const dx of [-32, 0, 32]) p.dot(cx + dx, cy - 6, 11, WHITE);
  }
};
