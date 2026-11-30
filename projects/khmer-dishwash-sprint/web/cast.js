// ---------------- Clean Rollo-Style Khmer Dishwash Sprint Cast & Graphic Prop Cards ----------------
// Built on toonbase.js (Pen, headBlob, blobPts, faceFront, inkRing, shadedFill, gradFill).
// Strict Clean Rollo Visual Style: solid readable color blocks, expressive bean-head silhouettes, zero busy patterns.

FACE.baffledDoc   = { eye: ["shock", "lid"], brow: [-6, 4], mouth: "wave" };
FACE.agonyFake    = { eye: ["squeeze", "squeeze"], brow: [-7, -7], mouth: "teeth" };
FACE.slyPeek      = { eye: ["squeeze", "dot"], brow: [-5, 4], mouth: "smirk" };
FACE.feastLaugh   = { eye: ["happy", "happy"], brow: [-4, -4], mouth: "laugh" };
FACE.happyMunch   = { eye: ["happy", "dot"], brow: [-2, -2], mouth: "grin" };
FACE.freezeShock  = { eye: ["shock", "shock"], brow: [-8, -8], mouth: "o" };
FACE.momLaser     = { eye: ["slit", "slit"], brow: [7, 5], mouth: "frown" };
FACE.sprintGrit   = { eye: ["shock", "squeeze"], brow: [6, -5], mouth: "O" };
FACE.chillPhone   = { eye: ["happy", "happy"], brow: [-2, -2], mouth: "smileWide" };
FACE.cryWaterfall = { eye: ["squeeze", "squeeze"], brow: [-8, -8], mouth: "O" };
FACE.exhaustedWipe = { eye: ["lid", "lid"], brow: [-5, -4], mouth: "wave" };
FACE.fakeInnocent = { eye: ["shock", "shock"], brow: [-6, -6], mouth: "o" };
FACE.deadpanFury  = { eye: ["slit", "slit"], brow: [8, 8], mouth: "teeth" };
FACE.proudChamp   = { eye: ["happy", "dot"], brow: [-3, 4], mouth: "grin" };

const DW_CORAL  = "#d94b3d";
const DW_SKY    = "#2b8cd6";
const DW_NAVY   = "#263850";
const DW_DENIM  = "#2c4969";
const DW_GOLD   = "#ffd23f";
const DW_ROSE   = "#c93b6b";
const DW_PLUM   = "#3d2645";
const DW_TEAL   = "#2596be";
const DW_MINT   = "#2eb89a";
const DW_RED    = "#e63946";
const DW_PINK   = "#ff5c7c";
const DW_TEAR   = "#4cc9f0";
const DW_SPONGE = "#ffe14d";

export const FAMILY_ROLES = {
  olderBro: {
    skin: "#eab68c",
    top: DW_CORAL,
    collar: DW_NAVY,
    shorts: DW_NAVY,
    shoes: "#2b2628",
    hair: "spiky",
    hairCol: "#1e1618",
    isKid: false,
    isMom: false,
    isDoc: false,
  },
  youngerBro: {
    skin: "#f0be95",
    top: DW_SKY,
    collar: DW_GOLD,
    shorts: DW_DENIM,
    shoes: "#e6483b",
    hair: "tousled",
    hairCol: "#23191b",
    isKid: true,
    isMom: false,
    isDoc: false,
  },
  khmerMom: {
    skin: "#e8b088",
    top: DW_ROSE,
    collar: "#ffe185",
    shorts: DW_PLUM,
    shoes: "#5e2b40",
    hair: "momBun",
    hairCol: "#1c1518",
    isKid: false,
    isMom: true,
    isDoc: false,
  },
  doctor: {
    skin: "#edd0b4",
    top: "#f6f9fc",
    collar: DW_TEAL,
    shorts: "#2f3e52",
    shoes: "#20242b",
    hair: "sidePart",
    hairCol: "#262024",
    isKid: false,
    isMom: false,
    isDoc: true,
  },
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

const drawCleanHair = (p, O, H, cx, hc, light, thick, ow, u, facing, behind = false) => {
  const crown = hc - H.b, hCol = O.hairCol, dir = facing || 1;
  if (behind) {
    if (O.hair === "momBun") {
      // Clean solid chignon bun behind head + simple gold pin (zero busy clutter)
      const bx = cx - dir * H.a * 0.78, by = hc - 0.24 * H.b;
      p.ell(bx, by, 23 * u, 21 * u, hCol, ow * 0.84);
      p.stroke([[bx - 14 * u, by - 14 * u], [bx + 12 * u, by + 10 * u]], 3.8 * u, DW_GOLD);
      p.dot(bx - 14 * u, by - 14 * u, 5.2 * u, DW_GOLD);
    }
    return;
  }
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
  } else if (O.hair === "tousled") {
    p.poly([
      [cx - dir * 8 * u, crown + 5 * u],
      [cx + dir * 16 * u, crown - 17 * u],
      [cx + dir * 18 * u, crown + 5 * u],
      [cx + dir * 38 * u, crown - 9 * u],
      [cx + dir * 28 * u, crown + 14 * u],
    ], hCol, ow * 0.7);
  } else if (O.hair === "sidePart") {
    p.poly([
      [cx - dir * 26 * u, crown + 10 * u],
      [cx - dir * 6 * u, crown - 10 * u],
      [cx + dir * 26 * u, crown - 8 * u],
      [cx + dir * 40 * u, crown + 10 * u],
      [cx + dir * 16 * u, crown + 14 * u],
    ], hCol, ow * 0.68);
  }
};

/** Cartoon waterfall tears & sweat / anger overlays */
const drawFaceOverlays = (p, cx, hc, W, facing, wv, opts) => {
  const u = W / 100, fx = cx + 7 * u * facing;
  if (opts.cryTears) {
    for (const side of [-1, 1]) {
      const ex = fx + side * 14 * u, ey = hc + 4 * u;
      const wig = Math.sin(wv * 3 + side) * 2.5 * u;
      const stream = [
        [ex - 4 * u, ey],
        [ex + 4 * u, ey],
        [ex + 8 * u + wig, ey + 44 * u],
        [ex - 6 * u + wig, ey + 44 * u],
      ];
      p.poly(stream, DW_TEAR, 2.2 * u);
      p.ell(ex + side * 12 * u, ey + 36 * u + (wv * 6 % 14) * u, 4.2 * u, 5.8 * u, "#9ee6ff", 2.0 * u);
    }
  }
  if (opts.sweatDrop) {
    const sx = cx - (facing || 1) * 34 * u, sy = hc - 16 * u + Math.sin(wv * 2.5) * 3 * u;
    p.poly([[sx, sy - 9 * u], [sx + 5.5 * u, sy + 2 * u], [sx, sy + 7 * u], [sx - 5.5 * u, sy + 2 * u]], "#8ce0ff", 2.2 * u);
  }
  if (opts.angerVein) {
    const vx = cx - (facing || -1) * 26 * u, vy = hc - 28 * u;
    const sc = 1 + 0.14 * Math.sin(wv * 4);
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      p.stroke([[vx + dx * 3 * u * sc, vy + dy * 9 * u * sc], [vx + dx * 3 * u * sc, vy + dy * 3 * u * sc], [vx + dx * 9 * u * sc, vy + dy * 3 * u * sc]], 3.2 * u, DW_RED);
    }
  }
};

/** Props in clean 2D design units */
const drawRiceBowlProp = (p, x, y, u) => {
  // Fluffy white rice mound + clean ceramic bowl
  p.ell(x, y - 5 * u, 16 * u, 11 * u, WHITE, 2.8 * u);
  const bowl = [
    [x - 19 * u, y - 4 * u],
    [x + 19 * u, y - 4 * u],
    [x + 12 * u, y + 13 * u],
    [x - 12 * u, y + 13 * u],
  ];
  p.poly(bowl, "#fff8eb", 3.2 * u);
  p.band([[x - 17 * u, y + 1 * u], [x + 17 * u, y + 1 * u]], DW_SKY, 3.2 * u, 0);
};

const drawSpoonProp = (p, x, y, u, ang = -0.5) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  const R = (dx, dy) => [x + dx * c - dy * s, y + dx * s + dy * c];
  p.band([R(-16 * u, 0), R(10 * u, 0)], "#dce4ec", 3.8 * u, 2.0 * u, "round");
  const [bx, by] = R(15 * u, 0);
  p.ell(bx, by, 7.5 * u, 5.0 * u, "#eef3f8", 2.4 * u, 0, 360, (ang * 180) / Math.PI);
};

const drawPhoneProp = (p, x, y, u, glowing = true) => {
  const body = rrect(x - 12 * u, y - 22 * u, x + 12 * u, y + 22 * u, 4 * u);
  p.poly(body, "#1f2532", 3.2 * u);
  const scr = rrect(x - 9.5 * u, y - 17 * u, x + 9.5 * u, y + 16 * u, 2 * u);
  p.poly(scr, glowing ? "#9ef5ff" : "#dce6f2", 1.6 * u);
  if (glowing) {
    p.poly([[x - 3 * u, y - 5 * u], [x + 6 * u, y], [x - 3 * u, y + 5 * u]], DW_CORAL, 1.6 * u);
  }
};

const drawSpongeProp = (p, x, y, u, wv = 0) => {
  const top = rrect(x - 16 * u, y - 10 * u, x + 16 * u, y - 4 * u, 2.5 * u);
  p.poly(top, "#2ca568", 2.8 * u);
  const body = rrect(x - 16 * u, y - 5 * u, x + 16 * u, y + 10 * u, 3 * u);
  p.poly(body, DW_SPONGE, 3.0 * u);
  // Cute floating blue soap bubbles!
  const bOff = Math.sin(wv * 2.4) * 3 * u;
  p.ell(x - 10 * u, y - 16 * u + bOff, 5.5 * u, 5.5 * u, "#c4f3ff", 2.0 * u);
  p.ell(x + 9 * u, y - 21 * u - bOff, 7.0 * u, 7.0 * u, "#e0faff", 2.2 * u);
  p.ell(x + 2 * u, y - 29 * u + bOff, 4.2 * u, 4.2 * u, WHITE, 1.8 * u);
};

const drawClipboardProp = (p, x, y, u) => {
  const board = rrect(x - 16 * u, y - 22 * u, x + 16 * u, y + 22 * u, 3.5 * u);
  p.poly(board, "#c48449", 3.2 * u);
  const paper = rrect(x - 12 * u, y - 16 * u, x + 12 * u, y + 18 * u, 2 * u);
  p.poly(paper, WHITE, 1.8 * u);
  p.poly(rrect(x - 7 * u, y - 24 * u, x + 7 * u, y - 17 * u, 2 * u), "#8a96a6", 2.2 * u);
  // Red medical '?' on chart
  p.stroke([[x - 5 * u, y - 4 * u], [x + 5 * u, y + 6 * u]], 2.8 * u, DW_RED);
  p.stroke([[x + 5 * u, y - 4 * u], [x - 5 * u, y + 6 * u]], 2.8 * u, DW_RED);
};

const drawBellyPainArcs = (p, cx, cy, u, wv) => {
  const k = 1 + 0.16 * Math.sin(wv * 4.2);
  for (const s of [-1, 1]) {
    const x0 = cx + s * 38 * u * k;
    p.stroke([
      [x0, cy - 14 * u],
      [x0 + s * 9 * u, cy - 5 * u],
      [x0 + s * 2 * u, cy + 3 * u],
      [x0 + s * 11 * u, cy + 12 * u],
    ], 3.4 * u, DW_RED);
  }
};

/** Seated Character (Dining Chair OR Bathroom Toilet!) */
const drawSeatedFamily = (p, O, opts) => {
  const {
    expr = "neutral", blink = 0, look = 0, facing = 1, seed = 2,
    tilt = 0, headTilt = 0, bob = 0, wv = 0, sitPose = "relax",
    sweatDrop = false, cryTears = false, angerVein = false,
  } = opts;
  const light = rad(-120), thick = thickAngle(light), skin = O.skin;
  const lid = lidOf(blink);
  const headR = O.isKid ? 108 : 115;
  const H = headBlob(seed, headR, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const sole = 972, ow = 5 * u;
  const hipY = 742 - bob * 90;
  const torsoBot = 760 - bob * 90;
  const chin = torsoBot - (O.isKid ? 0.96 : 1.04) * HH, hc = chin - H.b;
  const legCol = mix(skin, INK, 0.2), armCol = mix(skin, INK, 0.16);
  const dir = facing || 1;

  p.rot = null;
  // Bent seated legs & shoes
  const kickBob = sitPose === "scrollPhoneSit" ? Math.sin(wv * 2.4) * 8 * u : 0;
  for (const side of [-1, 1]) {
    const hx = 300 + side * 20 * u;
    const kx = 300 + side * 32 * u + dir * 12 * u;
    const ky = hipY + 34 * u;
    const fx = 300 + side * 30 * u + dir * 8 * u;
    const fy = sole - 6 * u + (side > 0 ? kickBob : -kickBob);
    p.stroke(curve([hx, hipY + 10 * u], [kx, ky], [fx, fy]), 6.0 * u, legCol);
    p.stroke([[fx - 5 * u, fy], [fx + (facing || side) * 15 * u, fy - 2 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - 5 * u, fy], [fx + (facing || side) * 15 * u, fy - 2 * u]], 7.5 * u, O.shoes);
  }
  const shorts = rrect(300 - 43 * u, hipY - 12 * u, 300 + 43 * u, hipY + 32 * u, 12 * u);
  p.shadedFill(shorts, O.shorts, mul(O.shorts, SH_CLOTH), light, 43 * u, 0.4);
  p.inkRing(shorts, ow * 0.92, thick);

  // Upper body
  p.rot = tilt ? [rad(tilt), 300, hipY] : null;
  const T = {
    a: (O.isKid ? 0.38 : 0.41) * W,
    b: 0.52 * (torsoBot - (chin - 0.18 * HH)),
    nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = 300 + 2 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const shL = [tcx - 0.84 * T.a, chin + 0.14 * HH];
  const shR = [tcx + 0.84 * T.a, chin + 0.14 * HH];

  if (sitPose === "relax" || sitPose === "dropSpoon") {
    p.stroke(curve(shL, [shL[0] - 18 * u, shL[1] + 44 * u], [300 - 34 * u, hipY + 16 * u]), 5.4 * u, armCol);
    p.dot(300 - 34 * u, hipY + 16 * u, 5.6 * u, skin);
    if (sitPose === "relax") {
      p.stroke(curve(shR, [shR[0] + 18 * u, shR[1] + 44 * u], [300 + 34 * u, hipY + 16 * u]), 5.4 * u, armCol);
      p.dot(300 + 34 * u, hipY + 16 * u, 5.6 * u, skin);
    }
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
  drawCleanHair(p, O, H, 300, hc, light, thick, ow, u, facing, true);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawCleanHair(p, O, H, 300, hc, light, thick, ow, u, facing, false);
  faceFront(p, 300, hc, W, expr, facing, look, lid, false, skin, undefined, false);
  drawFaceOverlays(p, 300, hc, W, facing, wv, { cryTears, sweatDrop, angerVein });

  // Front expressive seated arms
  p.rot = tilt ? [rad(tilt), 300, hipY] : null;
  if (sitPose === "eatRice") {
    const shBowl = dir > 0 ? shL : shR, shSp = dir > 0 ? shR : shL;
    const bx = tcx + dir * 24 * u, by = tcy + 10 * u;
    p.stroke(curve(shBowl, [bx - dir * 16 * u, by + 12 * u], [bx, by + 6 * u]), 5.4 * u, armCol);
    drawRiceBowlProp(p, bx + dir * 6 * u, by, u * 1.12);
    p.dot(bx, by + 6 * u, 5.6 * u, skin);

    const lift = Math.sin(wv * 2.8) * 10 * u;
    const sx = tcx + dir * 48 * u, sy = chin + 22 * u + lift;
    p.stroke(curve(shSp, [shSp[0] + dir * 24 * u, tcy - 6 * u], [sx, sy]), 5.5 * u, armCol);
    drawSpoonProp(p, sx + dir * 6 * u, sy - 4 * u, u * 1.1, dir > 0 ? -0.35 : Math.PI + 0.35);
    p.dot(sx, sy, 5.6 * u, skin);
  } else if (sitPose === "fullBelly") {
    const pat = Math.sin(wv * 3.0) * 3 * u;
    p.stroke(curve(shL, [shL[0] - 20 * u, tcy + 8 * u], [tcx - 14 * u, tcy + 20 * u + pat]), 5.5 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 20 * u, tcy + 8 * u], [tcx + 14 * u, tcy + 20 * u - pat]), 5.5 * u, armCol);
    p.ell(tcx - 14 * u, tcy + 20 * u + pat, 7 * u, 5.5 * u, skin, 2.6 * u);
    p.ell(tcx + 14 * u, tcy + 20 * u - pat, 7 * u, 5.5 * u, skin, 2.6 * u);
  } else if (sitPose === "dropSpoon") {
    const shF = dir > 0 ? shR : shL;
    const hx = tcx + dir * 56 * u, hy = tcy + 16 * u;
    p.stroke(curve(shF, [shF[0] + dir * 24 * u, tcy + 8 * u], [hx, hy]), 5.5 * u, armCol);
    drawSpoonProp(p, hx + dir * 10 * u, hy + 2 * u, u * 1.05, dir > 0 ? 0.15 : Math.PI - 0.15);
    p.dot(hx, hy, 5.8 * u, skin);
  } else if (sitPose === "clutchBellySit") {
    p.stroke(curve(shL, [shL[0] - 20 * u, tcy + 14 * u], [tcx - 10 * u, tcy + 24 * u]), 5.6 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 20 * u, tcy + 14 * u], [tcx + 12 * u, tcy + 22 * u]), 5.6 * u, armCol);
    p.ell(tcx - 8 * u, tcy + 24 * u, 8 * u, 5.5 * u, skin, 2.8 * u);
    p.ell(tcx + 10 * u, tcy + 22 * u, 8 * u, 5.5 * u, skin, 2.8 * u);
    drawBellyPainArcs(p, tcx, tcy + 20 * u, u, wv);
  } else if (sitPose === "scrollPhoneSit") {
    const px = tcx + dir * 18 * u, py = tcy - 2 * u + Math.sin(wv * 2.0) * 2.5 * u;
    p.stroke(curve(shL, [shL[0] - 12 * u, tcy + 14 * u], [px - 10 * u, py + 12 * u]), 5.4 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 16 * u, tcy + 14 * u], [px + 10 * u, py + 10 * u]), 5.4 * u, armCol);
    drawPhoneProp(p, px, py - 4 * u, u * 1.22, true);
    p.dot(px - 10 * u, py + 12 * u, 5.4 * u, skin);
    p.dot(px + 10 * u, py + 10 * u, 5.4 * u, skin);
  }
};

/** Standing / Running / Acting Clean Rollo Family & Doctor Cast */
export const familyChar = (p, roleKey, opts = {}) => {
  const O = typeof roleKey === "string" ? FAMILY_ROLES[roleKey] : roleKey;
  if (opts.mode === "sitChair") return drawSeatedFamily(p, O, opts);

  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3,
    tilt = 0, headTilt = 0, bob = 0, step = 0, run = false, wv = 0,
    pose = "stand", cryTears = false, sweatDrop = false, angerVein = false,
    gloves = false,
  } = opts;

  const light = rad(-120), thick = thickAngle(light), skin = O.skin;
  const lid = lidOf(blink);
  const headR = O.isKid ? 107 : 115;
  const H = headBlob(seed, headR, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.isKid ? 0.96 : 1.08, legsL = O.isKid ? 1.16 : 1.32, sole = 975;
  const strideMul = run ? 2.15 : 1.0;
  const walkBob = step ? Math.abs(Math.cos(Math.PI * 2 * step)) * (run ? 0.065 : 0.025) * HH : 0;
  const torsoBot = sole - legsL * HH - bob * HH - (run ? 0.03 * HH : 0) + walkBob;
  const chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const ow = 5 * u, cx = 300;
  const legCol = O.isDoc ? O.shorts : mix(skin, INK, 0.21);
  const armCol = O.isDoc ? "#e8eef5" : mix(skin, INK, 0.16);
  const handCol = gloves ? "#ffe14d" : skin;
  const dir = facing || 1;

  p.rot = null;
  // Legs + shoes
  for (const side of [-1, 1]) {
    const ph = step + (side > 0 ? 0.5 : 0);
    const up = step ? Math.max(0, Math.sin(Math.PI * 2 * ph)) * (run ? 54 : 28) * u : 0;
    const stride = step ? Math.cos(Math.PI * 2 * ph) * 17 * strideMul * u * dir : 0;
    const hx = cx + side * 16 * u, fx = cx + side * 20 * u + stride, fy = sole - 5 * u - up;
    const kneeX = (hx + fx) / 2 + (run ? dir * 12 * u : side * 2 * u);
    const kneeY = (hipY + fy) / 2 - (run ? 8 * u : 0);
    p.stroke(curve([hx, hipY], [kneeX, kneeY], [fx, fy]), (O.isDoc ? 7.2 : 5.8) * u, legCol);
    p.stroke([[fx - side * 3 * u, fy], [fx + (run ? dir * 16 : side * 13) * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + (run ? dir * 16 : side * 13) * u, fy + 0.5 * u]], 7.5 * u, O.shoes);
  }

  // Shorts / Skirt / Trousers
  const sway = step ? (run ? 2.6 : 1.2) * Math.sin(Math.PI * 2 * step) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), cx, hipY] : null;
  if (O.isMom) {
    // Clean solid A-line Khmer sampot/skirt (no busy floral clutter)
    const sk = [
      [cx - 34 * u, hipY - 8 * u],
      [cx + 34 * u, hipY - 8 * u],
      [cx + 42 * u, sole - 26 * u],
      [cx - 42 * u, sole - 26 * u],
    ];
    p.shadedFill(sk, O.shorts, mul(O.shorts, SH_CLOTH), light, 40 * u, 0.4);
    p.inkRing(sk, ow * 0.9, thick);
  } else {
    const shorts = rrect(cx - 34 * u, hipY - 8 * u, cx + 34 * u, hipY + 34 * u, 10 * u);
    p.shadedFill(shorts, O.shorts, mul(O.shorts, SH_CLOTH), light, 34 * u, 0.4);
    p.inkRing(shorts, ow * 0.88, thick);
  }

  // Clean Rollo Bean Torso
  const T = {
    a: (O.isKid ? 0.37 : 0.40) * W,
    b: 0.53 * (torsoBot - (chin - 0.18 * HH)),
    nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const shL = [tcx - 0.85 * T.a, chin + 0.13 * HH];
  const shR = [tcx + 0.85 * T.a, chin + 0.13 * HH];

  if (pose === "stand") {
    const sw = step ? Math.sin(Math.PI * 2 * step) * 18 * u : 0;
    for (const [s, sh, dSw] of [[-1, shL, -sw], [1, shR, sw]]) {
      const hx = sh[0] + s * 10 * u + dSw, hy = torsoBot + 4 * u;
      p.stroke(curve(sh, [sh[0] + s * 14 * u, tcy + 10 * u], [hx, hy]), 5.4 * u, armCol);
      p.dot(hx, hy, 5.5 * u, handCol);
    }
  }

  p.gradFill(tp, O.top, mul(O.top, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.isDoc) {
      // Clean teal V-scrubs + white lab-coat lapel + stethoscope!
      p.poly([[tcx - 16 * u, chin - 4 * u], [tcx + 16 * u, chin - 4 * u], [tcx, tcy + 6 * u]], O.collar, 2.2 * u);
      p.stroke([[tcx, tcy + 6 * u], [tcx, torsoBot + 8 * u]], 2.4 * u, "#cfd8e3");
    } else {
      p.ell(tcx + 3 * u * facing, chin + 2 * u, 17 * u, 10.5 * u, O.collar, 2.4 * u);
    }
  });
  p.inkRing(tp, ow, thick);

  if (O.isDoc) {
    // Clean stethoscope loop + silver chest disc
    p.arc(tcx, chin + 10 * u, 24 * u, 20 * u, 15, 165, 3.6 * u, "#2f3e52");
    p.ell(tcx + 14 * u, chin + 30 * u, 6.5 * u, 6.5 * u, "#dfe7f0", 2.4 * u);
  }

  // Head
  const Ah = A + headTilt;
  const [cpx, cpy] = rotAbout([cx, chin], rad(A), [cx, hipY]);
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  drawCleanHair(p, O, H, cx, hc, light, thick, ow, u, facing, true);
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawCleanHair(p, O, H, cx, hc, light, thick, ow, u, facing, false);
  faceFront(p, cx, hc, W, expr, facing, look, lid, false, skin, undefined, false);
  drawFaceOverlays(p, cx, hc, W, facing, wv, { cryTears, sweatDrop, angerVein });

  // Front expressive arms & props
  p.rot = A ? [rad(A), cx, hipY] : null;
  if (pose === "docShrug") {
    // Clipboard in left hand, baffled open shrug on right hand
    const lx = tcx - 46 * u, ly = tcy + 2 * u;
    p.stroke(curve(shL, [shL[0] - 20 * u, tcy + 12 * u], [lx, ly]), 6.0 * u, armCol);
    drawClipboardProp(p, lx - 4 * u, ly - 4 * u, u * 1.08);
    p.dot(lx, ly, 5.6 * u, skin);

    const rx_ = tcx + 58 * u, ry = tcy - 14 * u + Math.sin(wv * 2.2) * 4 * u;
    p.stroke(curve(shR, [shR[0] + 22 * u, tcy + 10 * u], [rx_, ry]), 6.0 * u, armCol);
    p.ell(rx_ + 6 * u, ry - 2 * u, 8.5 * u, 5.5 * u, skin, 2.6 * u, 0, 360, -20);
  } else if (pose === "clutchBelly" || pose === "jumpUpBelly") {
    const sq = Math.sin(wv * 3.8) * 3 * u;
    p.stroke(curve(shL, [shL[0] - 20 * u, tcy + 8 * u], [tcx - 10 * u, tcy + 22 * u + sq]), 5.6 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 20 * u, tcy + 8 * u], [tcx + 12 * u, tcy + 20 * u - sq]), 5.6 * u, armCol);
    p.ell(tcx - 8 * u, tcy + 22 * u + sq, 8 * u, 5.5 * u, skin, 2.8 * u);
    p.ell(tcx + 10 * u, tcy + 20 * u - sq, 8 * u, 5.5 * u, skin, 2.8 * u);
    drawBellyPainArcs(p, tcx, tcy + 18 * u, u, wv);
  } else if (pose === "sprintBelly") {
    // One hand clutching belly, other arm pumping furiously like an Olympic sprinter!
    const shClutch = dir > 0 ? shL : shR;
    const shPump = dir > 0 ? shR : shL;
    p.stroke(curve(shClutch, [shClutch[0] - dir * 10 * u, tcy + 12 * u], [tcx + dir * 8 * u, tcy + 20 * u]), 5.6 * u, armCol);
    p.ell(tcx + dir * 10 * u, tcy + 20 * u, 7.8 * u, 5.5 * u, skin, 2.6 * u);

    const pump = Math.sin(Math.PI * 2 * step) * 34 * u;
    const px = shPump[0] + dir * (22 * u + pump), py = tcy - 8 * u - Math.abs(pump) * 0.35;
    p.stroke(curve(shPump, [shPump[0] + dir * 8 * u, tcy + 14 * u], [px, py]), 5.8 * u, armCol);
    p.dot(px, py, 6.0 * u, skin);
    drawBellyPainArcs(p, tcx, tcy + 18 * u, u, wv);
  } else if (pose === "lockedOutBang") {
    const shBelly = dir > 0 ? shL : shR, shBang = dir > 0 ? shR : shL;
    p.stroke(curve(shBelly, [shBelly[0] - dir * 14 * u, tcy + 12 * u], [tcx, tcy + 22 * u]), 5.5 * u, armCol);
    p.ell(tcx + dir * 2 * u, tcy + 22 * u, 7.8 * u, 5.5 * u, skin, 2.6 * u);

    const bang = Math.sin(wv * 5.0) * 7 * u;
    const bx = tcx + dir * 64 * u + bang, by = hc + 18 * u;
    p.stroke(curve(shBang, [shBang[0] + dir * 24 * u, tcy - 6 * u], [bx, by]), 5.8 * u, armCol);
    p.dot(bx, by, 6.5 * u, skin);
  } else if (pose === "momCrossGlare") {
    p.stroke(curve(shL, [shL[0] - 8 * u, tcy + 10 * u], [tcx + 20 * u, tcy + 4 * u]), 5.6 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 8 * u, tcy + 10 * u], [tcx - 20 * u, tcy + 8 * u]), 5.6 * u, armCol);
    p.dot(tcx + 20 * u, tcy + 4 * u, 5.6 * u, skin);
    p.dot(tcx - 20 * u, tcy + 8 * u, 5.6 * u, skin);
  } else if (pose === "sadSponge") {
    // Yellow dishwashing gloves + soapy sponge drooping sadly
    const lx = tcx - 32 * u, ly = hipY + 2 * u;
    p.stroke(curve(shL, [shL[0] - 16 * u, tcy + 16 * u], [lx, ly]), 5.6 * u, armCol);
    p.ell(lx, ly, 7.2 * u, 5.8 * u, "#ffe14d", 2.6 * u);

    const rx_ = tcx + 46 * u, ry = tcy + 8 * u + Math.sin(wv * 1.8) * 3 * u;
    p.stroke(curve(shR, [shR[0] + 20 * u, tcy + 12 * u], [rx_, ry]), 5.6 * u, armCol);
    drawSpongeProp(p, rx_ + 8 * u, ry - 2 * u, u * 1.15, wv);
    p.ell(rx_, ry, 7.2 * u, 5.8 * u, "#ffe14d", 2.6 * u);
  } else if (pose === "tiredSponge") {
    // Wiping forehead sweat with left hand, holding sponge in right hand
    const wx = cx - 22 * u, wy = hc - 18 * u;
    p.stroke(curve(shL, [shL[0] - 26 * u, chin + 10 * u], [wx, wy]), 5.5 * u, armCol);
    p.ell(wx, wy, 7.5 * u, 5.5 * u, "#ffe14d", 2.6 * u);

    const rx_ = tcx + 46 * u, ry = tcy + 6 * u;
    p.stroke(curve(shR, [shR[0] + 18 * u, tcy + 12 * u], [rx_, ry]), 5.6 * u, armCol);
    drawSpongeProp(p, rx_ + 8 * u, ry - 2 * u, u * 1.08, wv);
    p.ell(rx_, ry, 7.2 * u, 5.8 * u, "#ffe14d", 2.6 * u);
  } else if (pose === "strollStretch") {
    // Refreshed stretch walking out of bathroom!
    const lx = shL[0] - 26 * u, ly = hc - 10 * u + Math.sin(wv * 2) * 4 * u;
    const rx_ = shR[0] + 26 * u, ry = hc - 10 * u - Math.sin(wv * 2) * 4 * u;
    p.stroke(curve(shL, [shL[0] - 22 * u, chin + 12 * u], [lx, ly]), 5.4 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 22 * u, chin + 12 * u], [rx_, ry]), 5.4 * u, armCol);
    p.dot(lx, ly, 5.8 * u, skin);
    p.dot(rx_, ry, 5.8 * u, skin);
  } else if (pose === "fakeOhAsk") {
    // Hand to cheek in fake innocent shock («អូ! លាងរួចបាត់ហើយមែន?»), other palm gesturing to clean rack!
    const shCheek = dir > 0 ? shL : shR;
    const shGest = dir > 0 ? shR : shL;
    const ckX = cx - dir * 20 * u, ckY = hc + 18 * u;
    p.stroke(curve(shCheek, [shCheek[0] - dir * 16 * u, chin + 22 * u], [ckX, ckY]), 5.4 * u, armCol);
    p.ell(ckX, ckY, 6.2 * u, 8.2 * u, skin, 2.6 * u);

    const gx = tcx + dir * 60 * u, gy = tcy - 8 * u + Math.sin(wv * 2.4) * 3 * u;
    p.stroke(curve(shGest, [shGest[0] + dir * 22 * u, tcy + 6 * u], [gx, gy]), 5.5 * u, armCol);
    p.ell(gx + dir * 6 * u, gy - 2 * u, 8.5 * u, 5.5 * u, skin, 2.6 * u, 0, 360, -16 * dir);
  } else if (pose === "champPhone") {
    // Proud winner holding glowing phone & #1 victory hand!
    const lx = tcx - 48 * u, ly = tcy - 12 * u + Math.sin(wv * 2.2) * 4 * u;
    p.stroke(curve(shL, [shL[0] - 20 * u, tcy + 4 * u], [lx, ly]), 5.5 * u, armCol);
    drawPhoneProp(p, lx - 6 * u, ly - 12 * u, u * 1.15, true);
    p.dot(lx, ly, 5.6 * u, skin);

    const rx_ = shR[0] + 28 * u, ry = hc - 18 * u + Math.cos(wv * 2.4) * 4 * u;
    p.stroke(curve(shR, [shR[0] + 22 * u, chin + 8 * u], [rx_, ry]), 5.6 * u, armCol);
    p.dot(rx_, ry, 6.0 * u, skin);
    p.band([[rx_, ry], [rx_, ry - 15 * u]], skin, 5.2 * u, 2.2 * u, "round");
  } else if (pose === "waveCTA") {
    p.stroke(curve(shL, [shL[0] - 16 * u, tcy + 10 * u], [tcx - 26 * u, hipY - 2 * u]), 5.4 * u, armCol);
    p.dot(tcx - 26 * u, hipY - 2 * u, 5.5 * u, skin);
    const wx = shR[0] + 34 * u + Math.sin(wv * 3.4) * 14 * u;
    const wy = hc - 14 * u;
    p.stroke(curve(shR, [shR[0] + 24 * u, chin + 10 * u], [wx, wy]), 5.6 * u, armCol);
    p.dot(wx, wy, 6.0 * u, skin);
  }
};

/** Clean Rollo 2D Visual Icon & Gag Cards (upper canvas cy=360 so y=76% subtitle zone stays 100% clear) */
export const fxIconCard = (p, kind, opts = {}) => {
  const { pulse = 0 } = opts;
  p.rot = null;
  const cx = 300, cy = 360 + Math.sin(pulse) * 8;

  if (kind === "medMysteryBadge") {
    p.ell(cx, cy, 88, 88, WHITE, 10);
    // Clean teal medical cross + red '?' overlay
    p.poly(rrect(cx - 18, cy - 52, cx + 18, cy + 52, 6), "#a8e6f5", 5);
    p.poly(rrect(cx - 52, cy - 18, cx + 52, cy + 18, 6), "#a8e6f5", 5);
    p.arc(cx, cy - 22, 24, 22, 195, 425, 14, DW_RED);
    p.stroke([[cx + 10, cy - 2], [cx, cy + 12], [cx, cy + 22]], 14, DW_RED);
    p.dot(cx, cy + 44, 9, DW_RED);
  } else if (kind === "bellyAcheBolt") {
    p.ell(cx, cy, 78, 78, DW_GOLD, 10);
    const bolt = [
      [cx + 14, cy - 56], [cx - 24, cy - 4], [cx + 4, cy - 4],
      [cx - 16, cy + 56], [cx + 30, cy - 2], [cx + 2, cy - 2],
    ];
    p.poly(bolt, DW_RED, 7);
    for (const [dx, dy] of [[-78, -36], [80, -34], [-74, 40], [76, 42]]) {
      drawStar4(p, cx + dx, cy + dy, 18, 6, DW_RED, 4);
    }
  } else if (kind === "health100Badge") {
    p.ell(cx, cy, 82, 82, "#d8f8ee", 10);
    drawHeart(p, cx, cy + 6, 28, DW_PINK, 7);
    drawStar4(p, cx - 56, cy - 46, 22, 8, DW_GOLD, 5);
    drawStar4(p, cx + 58, cy - 40, 18, 6, DW_GOLD, 5);
  } else if (kind === "momAlertEye") {
    const tri = [[cx, cy - 86], [cx + 92, cy + 68], [cx - 92, cy + 68]];
    p.poly(tri, DW_GOLD, 10);
    p.band([[cx, cy - 36], [cx, cy + 16]], INK, 16, 0, "round");
    p.dot(cx, cy + 42, 10, INK);
  } else if (kind === "escapeWarClash") {
    const bolt = [
      [cx + 18, cy - 108], [cx - 38, cy - 8], [cx + 6, cy - 8],
      [cx - 24, cy + 104], [cx + 46, cy - 2], [cx + 2, cy - 2],
    ];
    p.poly(bolt, DW_GOLD, 9);
    for (const [dx, dy] of [[-80, -44], [82, -38], [-74, 48], [78, 52]]) {
      drawStar4(p, cx + dx, cy + dy, 22, 8, DW_RED, 5);
    }
  } else if (kind === "olympicStopwatch") {
    // Clean golden stopwatch + speed lines
    p.poly(rrect(cx - 18, cy - 104, cx + 18, cy - 80, 5), DW_GOLD, 7);
    p.ell(cx, cy, 80, 80, DW_GOLD, 10);
    p.ell(cx, cy, 62, 62, WHITE, 6);
    const a = pulse * 1.8;
    p.stroke([[cx, cy], [cx + Math.cos(a) * 42, cy + Math.sin(a) * 42]], 10, DW_RED);
    p.dot(cx, cy, 8, INK);
    for (const dy of [-36, 0, 36]) {
      p.band([[cx - 135, cy + dy], [cx - 95, cy + dy]], DW_SKY, 10, 3, "round");
    }
  } else if (kind === "padlockBadge") {
    p.arc(cx, cy - 28, 38, 42, 180, 360, 16, "#cad4e0");
    p.arc(cx, cy - 28, 38, 42, 180, 360, 6, WHITE);
    p.poly(rrect(cx - 62, cy - 24, cx + 62, cy + 72, 16), DW_GOLD, 10);
    p.dot(cx, cy + 16, 13, INK);
    p.poly([[cx - 6, cy + 18], [cx + 6, cy + 18], [cx + 10, cy + 48], [cx - 10, cy + 48]], INK, 0);
  } else if (kind === "phoneFunBubble") {
    p.poly(rrect(cx - 108, cy - 72, cx + 108, cy + 72, 32), WHITE, 10);
    p.dot(cx - 38, cy + 98, 13, WHITE);
    p.ell(cx - 38, cy + 98, 13, 13, null, 7);
    // Play triangle + happy musical note
    p.poly(rrect(cx - 74, cy - 36, cx + 6, cy + 36, 14), DW_CORAL, 7);
    p.poly([[cx - 44, cy - 18], [cx - 16, cy], [cx - 44, cy + 18]], WHITE, 0);
    p.ell(cx + 44, cy + 18, 14, 10, DW_SKY, 5);
    p.stroke([[cx + 56, cy + 16], [cx + 56, cy - 28], [cx + 78, cy - 20]], 8, INK);
  } else if (kind === "oneHourClock") {
    p.ell(cx, cy, 82, 82, WHITE, 10);
    p.ell(cx, cy, 68, 68, "#fff6d6", 5);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      p.dot(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54, 4, INK);
    }
    const fast = pulse * 2.2;
    p.stroke([[cx, cy], [cx + Math.cos(fast * 0.25) * 32, cy + Math.sin(fast * 0.25) * 32]], 10, INK);
    p.stroke([[cx, cy], [cx + Math.cos(fast) * 48, cy + Math.sin(fast) * 48]], 8, DW_RED);
    p.dot(cx, cy, 8, INK);
  } else if (kind === "sadRainCloud") {
    const blobs = [[-48, 6, 38], [0, -16, 48], [48, 6, 38], [0, 16, 44]];
    for (const [dx, dy, r] of blobs) p.ell(cx + dx, cy + dy, r, r * 0.82, "#6c7b95", 8);
    for (const [dx, dy] of [[-48, 6], [0, -16], [48, 6], [0, 16]]) p.ell(cx + dx, cy + dy, 34, 28, "#6c7b95", 0);
    const dropOff = (pulse * 12) % 24;
    for (const dx of [-38, 0, 38]) {
      const dy = cy + 56 + dropOff + (dx === 0 ? 10 : 0);
      p.ell(cx + dx, dy, 7, 13, DW_TEAR, 4);
    }
  } else if (kind === "cleanSparkles") {
    const k = 1 + 0.14 * Math.sin(pulse * 2);
    drawStar4(p, cx, cy - 18, 46 * k, 15 * k, DW_GOLD, 6);
    drawStar4(p, cx - 64, cy + 28, 30 * k, 10 * k, "#7ce8ff", 5);
    drawStar4(p, cx + 66, cy + 22, 34 * k, 11 * k, DW_GOLD, 5);
  } else if (kind === "questionOhBubble") {
    p.poly(rrect(cx - 88, cy - 72, cx + 88, cy + 72, 32), WHITE, 10);
    p.dot(cx - 28, cy + 96, 13, WHITE);
    p.ell(cx - 28, cy + 96, 13, 13, null, 7);
    p.arc(cx, cy - 18, 24, 22, 195, 425, 13, DW_SKY);
    p.stroke([[cx + 10, cy], [cx, cy + 14], [cx, cy + 22]], 13, DW_SKY);
    p.dot(cx, cy + 44, 9, DW_SKY);
  } else if (kind === "strategyCrown") {
    p.ell(cx, cy, 86, 86, "#fff8db", 10);
    const crown = [
      [cx - 54, cy + 34], [cx - 62, cy - 26], [cx - 26, cy + 4],
      [cx, cy - 42], [cx + 26, cy + 4], [cx + 62, cy - 26], [cx + 54, cy + 34],
    ];
    p.poly(crown, DW_GOLD, 8);
    p.dot(cx, cy - 44, 9, DW_RED);
    p.dot(cx - 62, cy - 28, 8, DW_SKY);
    p.dot(cx + 62, cy - 28, 8, DW_SKY);
  } else if (kind === "spongeVictimBadge") {
    p.ell(cx, cy, 84, 84, "#e6f6ff", 10);
    drawSpongeProp(p, cx, cy + 16, 2.7, pulse);
  } else if (kind === "likeBadge") {
    p.ell(cx, cy, 84, 84, DW_SKY, 10);
    p.poly(rrect(cx - 42, cy - 6, cx - 16, cy + 42, 6), WHITE, 6);
    p.poly([
      [cx - 14, cy - 4], [cx - 2, cy - 44], [cx + 14, cy - 40],
      [cx + 10, cy - 10], [cx + 42, cy - 10], [cx + 36, cy + 40], [cx - 14, cy + 40],
    ], DW_GOLD, 6);
  } else if (kind === "commentBadge") {
    p.ell(cx, cy - 6, 86, 72, DW_CORAL, 10);
    p.poly([[cx - 28, cy + 52], [cx - 48, cy + 88], [cx + 4, cy + 58]], DW_CORAL, 8);
    p.ell(cx, cy - 6, 78, 64, DW_CORAL, 0);
    for (const dx of [-32, 0, 32]) p.dot(cx + dx, cy - 6, 11, WHITE);
  }
};
