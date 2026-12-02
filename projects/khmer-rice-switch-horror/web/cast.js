// ---------------- Clean Rollo-Style Khmer Rice-Switch Horror Cast & Graphic Prop Cards ----------------
// Built on toonbase.js (Pen, headBlob, blobPts, faceFront, inkRing, shadedFill, gradFill).
// Strict Clean Rollo Visual Style: solid readable color blocks, expressive bean-head silhouettes, zero busy patterns.

FACE.horrorScream  = { eye: ["shock", "shock"], brow: [-8, -8], mouth: "O" };
FACE.proudSalute   = { eye: ["happy", "dot"], brow: [-3, 4], mouth: "grin" };
FACE.focusMeasure  = { eye: ["dot", "squeeze"], brow: [4, -5], mouth: "smirk" };
FACE.chillPhone    = { eye: ["happy", "happy"], brow: [-2, -2], mouth: "laugh" };
FACE.freshSmile    = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "smileWide" };
FACE.yellowShock   = { eye: ["shock", "shock"], brow: [-9, -9], mouth: "O" };
FACE.soulDrain     = { eye: ["lid", "shock"], brow: [-7, -7], mouth: "wave" };
FACE.panicSweat    = { eye: ["shock", "squeeze"], brow: [6, -7], mouth: "teeth" };
FACE.sheepishGrin  = { eye: ["squeeze", "squeeze"], brow: [-6, -6], mouth: "teeth" };
FACE.fakeQuestion  = { eye: ["shock", "dot"], brow: [-6, 5], mouth: "o" };
FACE.momStrict     = { eye: ["dot", "dot"], brow: [6, 5], mouth: "frown" };
FACE.momLaser      = { eye: ["slit", "slit"], brow: [8, 8], mouth: "frown" };
FACE.momBroomFury  = { eye: ["slit", "slit"], brow: [9, 9], mouth: "O" };
FACE.cryFlee       = { eye: ["squeeze", "squeeze"], brow: [-8, -8], mouth: "O" };

const RC_SKY    = "#2b8cd6";
const RC_NAVY   = "#263850";
const RC_GOLD   = "#ffd23f";
const RC_CORAL  = "#e04f3e";
const RC_ROSE   = "#c93b6b";
const RC_PLUM   = "#43284d";
const RC_TEAL   = "#249ea0";
const RC_MINT   = "#2eb872";
const RC_RED    = "#e63946";
const RC_ICE    = "#64d8ff";
const RC_TEAR   = "#4cc9f0";
const RC_STRAW  = "#eab84b";

export const CAST_ROLES = {
  kidYou: {
    skin: "#edb990",
    top: RC_SKY,
    collar: RC_GOLD,
    shorts: RC_NAVY,
    shoes: RC_CORAL,
    hair: "spiky",
    hairCol: "#1f171a",
    isKid: true,
    isMom: false,
  },
  khmerMom: {
    skin: "#e7b088",
    top: RC_ROSE,
    collar: "#ffe185",
    shorts: RC_PLUM,
    shoes: "#5e2b40",
    hair: "momBun",
    hairCol: "#1c1518",
    isKid: false,
    isMom: true,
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

const drawCleanHairOrHelmet = (p, O, H, cx, hc, light, thick, ow, u, facing, helmet = false, behind = false) => {
  const crown = hc - H.b, hCol = O.hairCol, dir = facing || 1;
  if (behind) {
    if (O.hair === "momBun" && !helmet) {
      const bx = cx - dir * H.a * 0.78, by = hc - 0.24 * H.b;
      p.ell(bx, by, 23 * u, 21 * u, hCol, ow * 0.84);
      p.stroke([[bx - 14 * u, by - 14 * u], [bx + 12 * u, by + 10 * u]], 3.8 * u, RC_GOLD);
      p.dot(bx - 14 * u, by - 14 * u, 5.2 * u, RC_GOLD);
    }
    return;
  }
  if (helmet) {
    // Clean solid pastel-gold Rollo scooter helmet
    const shell = ellPts(cx, hc - 0.34 * H.b, H.a * 1.12, H.b * 0.78, 174, 366, 0, 40);
    p.shadedFill(shell, "#ffe066", "#d4a82a", light, H.a * 1.1, 0.32);
    p.inkRing(shell, ow * 0.86, thick);
    p.band([[cx - H.a * 1.05, hc - 0.32 * H.b], [cx + H.a * 1.05, hc - 0.32 * H.b]], RC_CORAL, 6.5 * u, 2.0 * u, "round");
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
  }
};

const drawFaceOverlays = (p, cx, hc, W, facing, wv, opts) => {
  const u = W / 100, fx = cx + 7 * u * facing;
  if (opts.paleShock) {
    // Subtle vertical blue dread shading across forehead (classic cartoon "soul leaving" look!)
    const gloom = ellPts(cx, hc - 26 * u, 42 * u, 22 * u, 185, 355, 0, 24);
    p.poly(gloom, "rgba(110,185,235,0.34)", 0);
  }
  if (opts.cryTears) {
    for (const side of [-1, 1]) {
      const ex = fx + side * 14 * u, ey = hc + 4 * u;
      const wig = Math.sin(wv * 3 + side) * 2.5 * u;
      p.poly([
        [ex - 4 * u, ey],
        [ex + 4 * u, ey],
        [ex + 8 * u + wig, ey + 44 * u],
        [ex - 6 * u + wig, ey + 44 * u],
      ], RC_TEAR, 2.2 * u);
      p.ell(ex + side * 12 * u, ey + 34 * u + ((wv * 6) % 14) * u, 4.2 * u, 5.8 * u, "#9ee6ff", 2.0 * u);
    }
  }
  if (opts.sweatDrop) {
    const sx = cx - (facing || 1) * 34 * u, sy = hc - 16 * u + Math.sin(wv * 2.6) * 3 * u;
    p.poly([[sx, sy - 9 * u], [sx + 5.5 * u, sy + 2 * u], [sx, sy + 7 * u], [sx - 5.5 * u, sy + 2 * u]], "#8ce0ff", 2.2 * u);
  }
  if (opts.angerVein) {
    const vx = cx - (facing || -1) * 26 * u, vy = hc - 28 * u;
    const sc = 1 + 0.14 * Math.sin(wv * 4);
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      p.stroke([
        [vx + dx * 3 * u * sc, vy + dy * 9 * u * sc],
        [vx + dx * 3 * u * sc, vy + dy * 3 * u * sc],
        [vx + dx * 9 * u * sc, vy + dy * 3 * u * sc],
      ], 3.2 * u, RC_RED);
    }
  }
};

// ---------------- Clean 2D Props ----------------
const drawPhoneProp = (p, x, y, u, glowing = true) => {
  p.poly(rrect(x - 12 * u, y - 22 * u, x + 12 * u, y + 22 * u, 4 * u), "#1f2532", 3.2 * u);
  p.poly(rrect(x - 9.5 * u, y - 17 * u, x + 9.5 * u, y + 16 * u, 2 * u), glowing ? "#9ef5ff" : "#dce6f2", 1.6 * u);
  if (glowing) {
    p.poly([[x - 3 * u, y - 5 * u], [x + 6 * u, y], [x - 3 * u, y + 5 * u]], RC_CORAL, 1.6 * u);
  }
};

const drawMarketBasket = (p, x, y, u) => {
  // Clean coral woven-style market tote + fresh leafy greens peeking out
  p.ell(x - 6 * u, y - 12 * u, 8 * u, 10 * u, RC_MINT, 2.4 * u);
  p.ell(x + 7 * u, y - 11 * u, 8 * u, 9 * u, "#4cc968", 2.4 * u);
  p.arc(x, y - 8 * u, 13 * u, 14 * u, 185, 355, 3.8 * u, RC_GOLD);
  p.poly([
    [x - 19 * u, y - 8 * u],
    [x + 19 * u, y - 8 * u],
    [x + 15 * u, y + 18 * u],
    [x - 15 * u, y + 18 * u],
  ], RC_CORAL, 3.2 * u);
  p.band([[x - 16 * u, y + 2 * u], [x + 16 * u, y + 2 * u]], "#ffe185", 3.4 * u, 0);
};

const drawRiceWashBowl = (p, x, y, u, wv) => {
  // Snowy white rice mound + silver inner pot + splashing blue water drops
  p.ell(x, y - 5 * u, 19 * u, 10 * u, WHITE, 2.6 * u);
  p.poly([
    [x - 22 * u, y - 5 * u],
    [x + 22 * u, y - 5 * u],
    [x + 17 * u, y + 16 * u],
    [x - 17 * u, y + 16 * u],
  ], "#cfd9e4", 3.2 * u);
  const b = Math.sin(wv * 3.2) * 4 * u;
  p.ell(x - 14 * u, y - 17 * u + b, 3.8 * u, 5.2 * u, RC_ICE, 2.0 * u);
  p.ell(x + 15 * u, y - 19 * u - b, 3.8 * u, 5.2 * u, RC_ICE, 2.0 * u);
};

const drawPlugHead = (p, x, y, u, dir = 1) => {
  // Prongs + clean black molded 2-prong plug + curved cord
  p.band([[x + dir * 8 * u, y - 4 * u], [x + dir * 17 * u, y - 4 * u]], "#cfd9e4", 3.2 * u, 1.8 * u, "round");
  p.band([[x + dir * 8 * u, y + 4 * u], [x + dir * 17 * u, y + 4 * u]], "#cfd9e4", 3.2 * u, 1.8 * u, "round");
  p.poly(rrect(x - 9 * u, y - 9 * u, x + 9 * u, y + 9 * u, 3 * u), "#262b36", 2.8 * u);
};

const drawHairdryerProp = (p, x, y, u, dir = 1, wv = 0, blow = true) => {
  // Clean bold coral-red & teal cartoon hairdryer + wavy hot air blast!
  p.poly(rrect(x - 6 * u, y + 4 * u, x + 5 * u, y + 25 * u, 3.5 * u), "#2b3342", 2.8 * u);
  p.poly(rrect(x - 18 * u, y - 10 * u, x + 16 * u, y + 8 * u, 6 * u), RC_CORAL, 3.2 * u);
  p.poly(rrect(x + dir * 14 * u, y - 7 * u, x + dir * 24 * u, y + 5 * u, 2.5 * u), RC_TEAL, 2.8 * u);
  p.dot(x - dir * 8 * u, y - 1 * u, 4.5 * u, RC_GOLD);
  if (blow) {
    for (const [dy, ph] of [[-7, 0], [0, 1.6], [7, 3.1]]) {
      const x0 = x + dir * 28 * u;
      const w1 = Math.sin(wv * 4 + ph) * 4 * u;
      p.stroke([
        [x0, y + dy * u],
        [x0 + dir * 14 * u, y + dy * u + w1],
        [x0 + dir * 28 * u, y + dy * u - w1],
        [x0 + dir * 42 * u, y + dy * u + w1 * 0.6],
      ], 3.4 * u, dy === 0 ? RC_GOLD : "#ff6b35");
    }
  }
};

const drawKhmerBroomProp = (p, x, y, u, ang = -0.55) => {
  // Iconic clean golden-straw Khmer broom (អំបោសផ្ទះខ្មែរ) with red neck binding!
  const c = Math.cos(ang), s = Math.sin(ang);
  const R = (dx, dy) => [x + dx * c - dy * s, y + dx * s + dy * c];
  // Bamboo handle
  p.band([R(0, 30 * u), R(0, -48 * u)], "#b87a44", 6.2 * u, 2.8 * u, "round");
  // Fan-shaped golden broom head
  const fan = [
    R(-7 * u, -46 * u),
    R(7 * u, -46 * u),
    R(32 * u, -96 * u),
    R(12 * u, -102 * u),
    R(-12 * u, -102 * u),
    R(-32 * u, -96 * u),
  ];
  p.poly(fan, RC_STRAW, 3.4 * u);
  // Crisp broom bristle lines (minimal, clean)
  p.stroke([R(-10 * u, -58 * u), R(-18 * u, -95 * u)], 2.2 * u, "#b88428");
  p.stroke([R(0, -58 * u), R(0, -98 * u)], 2.2 * u, "#b88428");
  p.stroke([R(10 * u, -58 * u), R(18 * u, -95 * u)], 2.2 * u, "#b88428");
  // Red binding collar
  p.poly([R(-9 * u, -44 * u), R(9 * u, -44 * u), R(11 * u, -54 * u), R(-11 * u, -54 * u)], RC_RED, 2.6 * u);
};

// ---------------- Special Mode 1: Reclining on Daybed Scrolling Phone ----------------
const drawLoungePhone = (p, O, opts) => {
  const { expr = "chillPhone", blink = 0, facing = -1, seed = 3, bob = 0, wv = 0 } = opts;
  const light = rad(-120), thick = thickAngle(light), skin = O.skin;
  const lid = lidOf(blink);
  const H = headBlob(seed, 108, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const ow = 5 * u, dir = facing || -1;
  const hipX = 300 - dir * 18 * u, hipY = 790 - bob * 70;
  const legCol = mix(skin, INK, 0.2), armCol = mix(skin, INK, 0.16);

  p.rot = null;
  // Playfully kicking bent legs stretched toward dir!
  for (const side of [-1, 1]) {
    const kick = Math.sin(wv * 2.5 + (side > 0 ? Math.PI : 0)) * 16 * u;
    const kx = hipX + dir * 56 * u, ky = hipY - 12 * u + side * 6 * u;
    const fx = hipX + dir * 108 * u, fy = hipY - 4 * u + kick;
    p.stroke(curve([hipX, hipY + side * 6 * u], [kx, ky], [fx, fy]), 6.0 * u, legCol);
    p.stroke([[fx, fy + 4 * u], [fx + dir * 10 * u, fy - 12 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx, fy + 4 * u], [fx + dir * 10 * u, fy - 12 * u]], 7.5 * u, O.shoes);
  }

  const shorts = rrect(hipX - 32 * u, hipY - 22 * u, hipX + 32 * u, hipY + 22 * u, 11 * u);
  p.shadedFill(shorts, O.shorts, mul(O.shorts, SH_CLOTH), light, 32 * u, 0.4);
  p.inkRing(shorts, ow * 0.9, thick);

  // Reclined torso leaning against pillow
  const leanDeg = -dir * 26;
  p.rot = [rad(leanDeg), hipX, hipY];
  const torsoBot = hipY + 4 * u;
  const chin = torsoBot - 0.94 * HH, hc = chin - H.b;
  const T = {
    a: 0.38 * W, b: 0.52 * (torsoBot - (chin - 0.18 * HH)),
    nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = hipX, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  p.gradFill(tp, O.top, mul(O.top, SH_CLOTH), light);
  p.clip(tp, () => p.ell(tcx + 3 * u * dir, chin + 2 * u, 17 * u, 10.5 * u, O.collar, 2.4 * u));
  p.inkRing(tp, ow, thick);

  // Head propped forward toward phone screen!
  const headDeg = leanDeg + dir * 18;
  const [cpx, cpy] = rotAbout([hipX, chin], rad(leanDeg), [hipX, hipY]);
  p.rot = [rad(headDeg), hipX, chin, cpx - hipX, cpy - chin];
  const hp = blobPts(hipX, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawCleanHairOrHelmet(p, O, H, hipX, hc, light, thick, ow, u, facing, false, false);
  faceFront(p, hipX, hc, W, expr, facing, 0.2 * dir, lid, false, skin, undefined, false);

  // Arms holding glowing smartphone up!
  p.rot = [rad(leanDeg), hipX, hipY];
  const shL = [tcx - 0.80 * T.a, chin + 0.14 * HH];
  const shR = [tcx + 0.80 * T.a, chin + 0.14 * HH];
  const px = tcx + dir * 56 * u, py = chin + 12 * u + Math.sin(wv * 2.2) * 3 * u;
  p.stroke(curve(shL, [tcx + dir * 24 * u, tcy + 8 * u], [px - 6 * u, py + 12 * u]), 5.4 * u, armCol);
  p.stroke(curve(shR, [tcx + dir * 28 * u, tcy + 2 * u], [px + 6 * u, py + 10 * u]), 5.4 * u, armCol);
  drawPhoneProp(p, px, py - 4 * u, u * 1.24, true);
  p.dot(px - 6 * u, py + 12 * u, 5.4 * u, skin);
  p.dot(px + 6 * u, py + 10 * u, 5.4 * u, skin);
};

// ---------------- Special Mode 2: Mom Riding Her 3D Scooter ----------------
const drawMotoRider = (p, O, opts) => {
  const { expr = "momStrict", blink = 0, facing = 1, seed = 8, bob = 0, wv = 0, helmet = true } = opts;
  const light = rad(-120), thick = thickAngle(light), skin = O.skin;
  const lid = lidOf(blink);
  const H = headBlob(seed, 114, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const ow = 5 * u, dir = facing || 1;
  const hipY = 748 - bob * 70, torsoBot = 764 - bob * 70;
  const chin = torsoBot - 1.02 * HH, hc = chin - H.b;
  const legCol = mix(skin, INK, 0.2), armCol = mix(skin, INK, 0.16);

  p.rot = null;
  for (const side of [-1, 1]) {
    const hx = 300 + side * 14 * u;
    const kx = 300 + dir * 32 * u + side * 8 * u, ky = hipY + 32 * u;
    const fx = 300 + dir * 28 * u + side * 8 * u, fy = 946;
    p.stroke(curve([hx, hipY + 10 * u], [kx, ky], [fx, fy]), 6.0 * u, legCol);
    p.stroke([[fx - 4 * u, fy], [fx + dir * 15 * u, fy]], 7.5 * u + 3, INK);
    p.stroke([[fx - 4 * u, fy], [fx + dir * 15 * u, fy]], 7.5 * u, O.shoes);
  }
  const sk = [
    [300 - 32 * u, hipY - 8 * u],
    [300 + 32 * u, hipY - 8 * u],
    [300 + 38 * u + dir * 12 * u, 886],
    [300 - 28 * u + dir * 6 * u, 886],
  ];
  p.shadedFill(sk, O.shorts, mul(O.shorts, SH_CLOTH), light, 36 * u, 0.4);
  p.inkRing(sk, ow * 0.9, thick);

  const T = {
    a: 0.40 * W, b: 0.52 * (torsoBot - (chin - 0.18 * HH)),
    nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = 300 + 4 * u * dir, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  p.gradFill(tp, O.top, mul(O.top, SH_CLOTH), light);
  p.clip(tp, () => p.ell(tcx + 3 * u * dir, chin + 2 * u, 17 * u, 10.5 * u, O.collar, 2.4 * u));
  p.inkRing(tp, ow, thick);

  drawCleanHairOrHelmet(p, O, H, 300, hc, light, thick, ow, u, facing, helmet, true);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawCleanHairOrHelmet(p, O, H, 300, hc, light, thick, ow, u, facing, helmet, false);
  faceFront(p, 300, hc, W, expr, facing, 0.3 * dir, lid, false, skin, undefined, false);

  // Hands gripping scooter handlebars forward
  const shF = [tcx + dir * 18 * u, chin + 0.15 * HH];
  const gx = 300 + dir * 68 * u, gy = tcy + 6 * u + Math.sin(wv * 4) * 1.8 * u;
  p.stroke(curve(shF, [tcx + dir * 42 * u, tcy + 14 * u], [gx, gy]), 5.8 * u, armCol);
  p.dot(gx, gy, 6.2 * u, skin);
};

// ---------------- Special Mode 3: Floating Cartoon Ghost Soul («ព្រលឹងហោះបាត់អស់ពីខ្លួន!») ----------------
const drawGhostSoul = (p, O, opts) => {
  const { facing = -1, seed = 3, wv = 0 } = opts;
  const light = rad(-120), thick = thickAngle(light);
  const H = headBlob(seed, 102, facing), W = 2 * H.a, u = W / 100, ow = 4.6 * u;
  const cx = 300, hc = 430;
  const ghostFill = "#e6fbff", ghostShade = "#a5e8ff";
  const tailSway = Math.sin(wv * 3.0) * 18 * u;

  p.rot = null;
  // Wavy ghost sheet body tapering to a cute wispy tail!
  const body = [
    [cx - 38 * u, hc + 64 * u],
    [cx + 38 * u, hc + 64 * u],
    [cx + 42 * u + tailSway * 0.4, hc + 160 * u],
    [cx + 16 * u + tailSway * 0.8, hc + 235 * u],
    [cx + tailSway * 1.3, hc + 292 * u],
    [cx - 22 * u + tailSway * 0.7, hc + 225 * u],
    [cx - 40 * u + tailSway * 0.3, hc + 152 * u],
  ];
  p.shadedFill(body, ghostFill, ghostShade, light, 42 * u, 0.35);
  p.inkRing(body, ow * 0.85, thick);

  // Cute limp ghost hands waving bye-bye
  p.stroke(curve([cx - 34 * u, hc + 90 * u], [cx - 62 * u, hc + 70 * u], [cx - 72 * u, hc + 48 * u + Math.sin(wv * 3) * 6 * u]), 5.4 * u, ghostShade);
  p.dot(cx - 72 * u, hc + 48 * u + Math.sin(wv * 3) * 6 * u, 5.8 * u, ghostFill);
  p.stroke(curve([cx + 34 * u, hc + 90 * u], [cx + 62 * u, hc + 70 * u], [cx + 72 * u, hc + 48 * u - Math.sin(wv * 3) * 6 * u]), 5.4 * u, ghostShade);
  p.dot(cx + 72 * u, hc + 48 * u - Math.sin(wv * 3) * 6 * u, 5.8 * u, ghostFill);

  // Ghost bean-head + golden halo ring!
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, ghostFill, ghostShade, light, H.a, 0.32);
  p.inkRing(hp, ow, thick);
  faceFront(p, cx, hc, W, "yellowShock", facing, 0, 0, false, ghostFill, undefined, false);
  p.ell(cx, hc - H.b - 22 * u, 32 * u, 8.5 * u, null, 4.2 * u);
  p.arc(cx, hc - H.b - 22 * u, 32 * u, 8.5 * u, 0, 360, 4.2 * u, RC_GOLD);
};

// ---------------- Main Standing / Running / Acting Cast ----------------
export const castChar = (p, roleKey, opts = {}) => {
  const O = typeof roleKey === "string" ? CAST_ROLES[roleKey] : roleKey;
  if (opts.mode === "loungePhone") return drawLoungePhone(p, O, opts);
  if (opts.mode === "rideMoto") return drawMotoRider(p, O, opts);
  if (opts.mode === "ghostSoul") return drawGhostSoul(p, O, opts);

  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3,
    tilt = 0, headTilt = 0, bob = 0, step = 0, run = false, wv = 0,
    pose = "stand", helmet = false,
    cryTears = false, sweatDrop = false, angerVein = false, paleShock = false,
  } = opts;

  const light = rad(-120), thick = thickAngle(light), skin = O.skin;
  const lid = lidOf(blink);
  const headR = O.isKid ? 108 : 115;
  const H = headBlob(seed, headR, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.isKid ? 0.96 : 1.08, legsL = O.isKid ? 1.16 : 1.32, sole = 975;
  const strideMul = run ? 2.15 : 1.0;
  const walkBob = step ? Math.abs(Math.cos(Math.PI * 2 * step)) * (run ? 0.065 : 0.025) * HH : 0;
  const torsoBot = sole - legsL * HH - bob * HH - (run ? 0.03 * HH : 0) + walkBob;
  const chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const ow = 5 * u, cx = 300;
  const legCol = mix(skin, INK, 0.21), armCol = mix(skin, INK, 0.16);
  const dir = facing || 1;

  p.rot = null;
  for (const side of [-1, 1]) {
    const ph = step + (side > 0 ? 0.5 : 0);
    const up = step ? Math.max(0, Math.sin(Math.PI * 2 * ph)) * (run ? 54 : 28) * u : 0;
    const stride = step ? Math.cos(Math.PI * 2 * ph) * 17 * strideMul * u * dir : 0;
    const hx = cx + side * 16 * u, fx = cx + side * 20 * u + stride, fy = sole - 5 * u - up;
    const kneeX = (hx + fx) / 2 + (run ? dir * 12 * u : side * 2 * u);
    const kneeY = (hipY + fy) / 2 - (run ? 8 * u : 0);
    p.stroke(curve([hx, hipY], [kneeX, kneeY], [fx, fy]), 5.8 * u, legCol);
    p.stroke([[fx - side * 3 * u, fy], [fx + (run ? dir * 16 : side * 13) * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + (run ? dir * 16 : side * 13) * u, fy + 0.5 * u]], 7.5 * u, O.shoes);
  }

  const sway = step ? (run ? 2.6 : 1.2) * Math.sin(Math.PI * 2 * step) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), cx, hipY] : null;
  if (O.isMom) {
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

  const T = {
    a: (O.isKid ? 0.37 : 0.40) * W,
    b: 0.53 * (torsoBot - (chin - 0.18 * HH)),
    nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const shL = [tcx - 0.85 * T.a, chin + 0.13 * HH];
  const shR = [tcx + 0.85 * T.a, chin + 0.13 * HH];

  // Behind-torso props (e.g. hiding hairdryer behind back!)
  if (pose === "hideDryerBack") {
    const shBack = dir > 0 ? shL : shR;
    const bx = tcx - dir * 36 * u, by = hipY - 2 * u;
    p.stroke(curve(shBack, [shBack[0] - dir * 16 * u, tcy + 12 * u], [bx, by]), 5.4 * u, armCol);
    drawHairdryerProp(p, bx - dir * 8 * u, by - 4 * u, u * 0.95, -dir, wv, false);
    p.dot(bx, by, 5.5 * u, skin);
  }

  if (pose === "stand" || pose === "soulLeaveShock") {
    const sw = step ? Math.sin(Math.PI * 2 * step) * 18 * u : 0;
    const limp = pose === "soulLeaveShock" ? 8 * u : 0;
    for (const [s, sh, dSw] of [[-1, shL, -sw], [1, shR, sw]]) {
      const hx = sh[0] + s * 10 * u + dSw, hy = torsoBot + 4 * u + limp;
      p.stroke(curve(sh, [sh[0] + s * 14 * u, tcy + 10 * u], [hx, hy]), 5.4 * u, armCol);
      p.dot(hx, hy, 5.5 * u, skin);
    }
  }

  p.gradFill(tp, O.top, mul(O.top, SH_CLOTH), light);
  p.clip(tp, () => p.ell(tcx + 3 * u * facing, chin + 2 * u, 17 * u, 10.5 * u, O.collar, 2.4 * u));
  p.inkRing(tp, ow, thick);

  // Head
  const Ah = A + headTilt;
  const [cpx, cpy] = rotAbout([cx, chin], rad(A), [cx, hipY]);
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  drawCleanHairOrHelmet(p, O, H, cx, hc, light, thick, ow, u, facing, helmet, true);
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawCleanHairOrHelmet(p, O, H, cx, hc, light, thick, ow, u, facing, helmet, false);
  faceFront(p, cx, hc, W, expr, facing, look, lid, false, skin, undefined, false);
  drawFaceOverlays(p, cx, hc, W, facing, wv, { cryTears, sweatDrop, angerVein, paleShock });

  // Front expressive arms & props
  p.rot = A ? [rad(A), cx, hipY] : null;
  if (pose === "horrorScream") {
    for (const [s, sh] of [[-1, shL], [1, shR]]) {
      const hx = cx + s * 38 * u, hy = hc + 18 * u;
      p.stroke(curve(sh, [sh[0] + s * 22 * u, chin + 12 * u], [hx, hy]), 5.6 * u, armCol);
      p.ell(hx, hy, 6.2 * u, 11 * u, skin, 2.6 * u);
    }
  } else if (pose === "saluteOkay") {
    // Crisp forehead salute + confident thumbs up!
    const sx = cx - 34 * u, sy = hc - 22 * u;
    p.stroke(curve(shL, [shL[0] - 28 * u, chin - 4 * u], [sx, sy]), 5.6 * u, armCol);
    p.ell(sx + 6 * u, sy, 9.5 * u, 5.2 * u, skin, 2.6 * u, 0, 360, -18);

    const tx = shR[0] + 34 * u, ty = tcy - 10 * u;
    p.stroke(curve(shR, [shR[0] + 18 * u, tcy + 8 * u], [tx, ty]), 5.6 * u, armCol);
    p.dot(tx, ty, 6.2 * u, skin);
    p.band([[tx, ty - 2 * u], [tx, ty - 14 * u]], skin, 5.0 * u, 2.2 * u, "round");
  } else if (pose === "washRice") {
    const bx = tcx + dir * 24 * u, by = tcy + 8 * u + Math.sin(wv * 3.0) * 3 * u;
    p.stroke(curve(shL, [shL[0] - 10 * u, tcy + 14 * u], [bx - 16 * u, by + 4 * u]), 5.5 * u, armCol);
    drawRiceWashBowl(p, bx, by, u * 1.12, wv);
    const swirl = Math.cos(wv * 3.4) * 8 * u;
    p.stroke(curve(shR, [shR[0] + 16 * u, tcy - 2 * u], [bx + swirl, by - 6 * u]), 5.5 * u, armCol);
    p.dot(bx - 16 * u, by + 4 * u, 5.6 * u, skin);
    p.dot(bx + swirl, by - 6 * u, 5.8 * u, skin);
  } else if (pose === "knuckleMeasure") {
    // Classic 1-knuckle rice water check!
    const shRest = dir > 0 ? shL : shR, shMeas = dir > 0 ? shR : shL;
    p.stroke(curve(shRest, [shRest[0] - dir * 12 * u, tcy + 12 * u], [tcx - dir * 24 * u, hipY - 2 * u]), 5.4 * u, armCol);
    p.dot(tcx - dir * 24 * u, hipY - 2 * u, 5.5 * u, skin);

    const mx = tcx + dir * 56 * u, my = tcy - 12 * u;
    p.stroke(curve(shMeas, [shMeas[0] + dir * 22 * u, tcy - 6 * u], [mx, my]), 5.6 * u, armCol);
    p.dot(mx, my, 6.0 * u, skin);
    // Extended downward index finger with red 1-knuckle line!
    p.band([[mx, my + 2 * u], [mx, my + 24 * u]], skin, 5.2 * u, 2.4 * u, "round");
    p.stroke([[mx - 9 * u, my + 14 * u], [mx + 9 * u, my + 14 * u]], 2.8 * u, RC_RED);
  } else if (pose === "plugCord") {
    const shF = dir > 0 ? shR : shL, shB = dir > 0 ? shL : shR;
    p.stroke(curve(shB, [shB[0] - dir * 14 * u, tcy + 10 * u], [tcx - dir * 26 * u, hipY - 4 * u]), 5.4 * u, armCol);
    p.dot(tcx - dir * 26 * u, hipY - 4 * u, 5.5 * u, skin);

    const px = tcx + dir * 64 * u, py = tcy - 10 * u;
    p.stroke(curve(shF, [shF[0] + dir * 24 * u, tcy - 4 * u], [px, py]), 5.6 * u, armCol);
    drawPlugHead(p, px + dir * 8 * u, py, u * 1.05, dir);
    p.dot(px, py, 5.8 * u, skin);
  } else if (pose === "openLidSmile") {
    const shF = dir > 0 ? shR : shL, shB = dir > 0 ? shL : shR;
    p.stroke(curve(shB, [shB[0] - dir * 14 * u, tcy + 10 * u], [tcx - dir * 24 * u, hipY - 4 * u]), 5.4 * u, armCol);
    p.dot(tcx - dir * 24 * u, hipY - 4 * u, 5.5 * u, skin);

    const lx = tcx + dir * 56 * u, ly = chin + 12 * u;
    p.stroke(curve(shF, [shF[0] + dir * 24 * u, tcy - 8 * u], [lx, ly]), 5.6 * u, armCol);
    p.dot(lx, ly, 6.0 * u, skin);
  } else if (pose === "headClutchPanic") {
    for (const [s, sh] of [[-1, shL], [1, shR]]) {
      const hx = cx + s * 42 * u, hy = hc - 20 * u + Math.sin(wv * 4 + s) * 3 * u;
      p.stroke(curve(sh, [sh[0] + s * 28 * u, chin - 4 * u], [hx, hy]), 5.6 * u, armCol);
      p.ell(hx, hy, 6.5 * u, 9.5 * u, skin, 2.6 * u);
    }
  } else if (pose === "panicPressSwitch") {
    const shF = dir > 0 ? shR : shL, shB = dir > 0 ? shL : shR;
    const hx = cx - dir * 36 * u, hy = hc - 14 * u;
    p.stroke(curve(shB, [shB[0] - dir * 22 * u, chin], [hx, hy]), 5.5 * u, armCol);
    p.ell(hx, hy, 6.2 * u, 8.8 * u, skin, 2.6 * u);

    const jab = Math.abs(Math.sin(wv * 5.0)) * 9 * u;
    const jx = tcx + dir * 60 * u, jy = tcy + 14 * u + jab;
    p.stroke(curve(shF, [shF[0] + dir * 24 * u, tcy - 2 * u], [jx, jy]), 5.8 * u, armCol);
    p.dot(jx, jy, 6.0 * u, skin);
    p.band([[jx, jy], [jx + dir * 10 * u, jy + 12 * u]], skin, 5.0 * u, 2.2 * u, "round");
  } else if (pose === "hairdryerBlast") {
    const shB = dir > 0 ? shL : shR, shF = dir > 0 ? shR : shL;
    p.stroke(curve(shB, [shB[0] - dir * 14 * u, tcy + 10 * u], [tcx - dir * 22 * u, hipY - 4 * u]), 5.4 * u, armCol);
    p.dot(tcx - dir * 22 * u, hipY - 4 * u, 5.5 * u, skin);

    const dx = tcx + dir * 56 * u, dy = tcy - 6 * u + Math.sin(wv * 4.5) * 3 * u;
    p.stroke(curve(shF, [shF[0] + dir * 22 * u, tcy + 4 * u], [dx, dy + 14 * u]), 5.8 * u, armCol);
    drawHairdryerProp(p, dx + dir * 6 * u, dy, u * 1.16, dir, wv, true);
    p.dot(dx, dy + 14 * u, 6.0 * u, skin);
  } else if (pose === "hideDryerBack") {
    const shF = dir > 0 ? shR : shL;
    const wx = shF[0] + dir * 26 * u, wy = tcy - 6 * u;
    p.stroke(curve(shF, [shF[0] + dir * 18 * u, tcy + 8 * u], [wx, wy]), 5.5 * u, armCol);
    p.ell(wx + dir * 4 * u, wy, 7.5 * u, 5.5 * u, skin, 2.6 * u);
  } else if (pose === "sheepishScratch" || pose === "awkwardPointPot") {
    const shSc = dir > 0 ? shL : shR, shPt = dir > 0 ? shR : shL;
    const sx = cx - dir * 32 * u, sy = hc - 26 * u + Math.sin(wv * 2.8) * 3 * u;
    p.stroke(curve(shSc, [shSc[0] - dir * 26 * u, chin - 6 * u], [sx, sy]), 5.5 * u, armCol);
    p.dot(sx, sy, 6.0 * u, skin);

    if (pose === "awkwardPointPot") {
      const px = tcx + dir * 62 * u, py = tcy - 4 * u + Math.sin(wv * 2.4) * 2.5 * u;
      p.stroke(curve(shPt, [shPt[0] + dir * 22 * u, tcy + 6 * u], [px, py]), 5.6 * u, armCol);
      p.dot(px, py, 5.8 * u, skin);
      p.band([[px, py], [px + dir * 16 * u, py - 2 * u]], skin, 5.0 * u, 2.2 * u, "round");
    } else {
      p.stroke(curve(shPt, [shPt[0] + dir * 14 * u, tcy + 12 * u], [tcx + dir * 22 * u, hipY - 2 * u]), 5.4 * u, armCol);
      p.dot(tcx + dir * 22 * u, hipY - 2 * u, 5.5 * u, skin);
    }
  } else if (pose === "fleeBroom") {
    const flail = Math.sin(wv * 4.5) * 16 * u;
    const lx = shL[0] - 32 * u, ly = hc - 24 * u + flail;
    const rx_ = shR[0] + 32 * u, ry = hc - 24 * u - flail;
    p.stroke(curve(shL, [shL[0] - 24 * u, chin], [lx, ly]), 5.8 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 24 * u, chin], [rx_, ry]), 5.8 * u, armCol);
    p.dot(lx, ly, 6.2 * u, skin);
    p.dot(rx_, ry, 6.2 * u, skin);
  } else if (pose === "momFingerWarn") {
    const shBag = dir > 0 ? shL : shR, shW = dir > 0 ? shR : shL;
    const bx = tcx - dir * 36 * u, by = tcy + 16 * u;
    p.stroke(curve(shBag, [shBag[0] - dir * 16 * u, tcy + 8 * u], [bx, by - 6 * u]), 5.6 * u, armCol);
    drawMarketBasket(p, bx, by + 6 * u, u * 1.05);
    p.dot(bx, by - 6 * u, 5.8 * u, skin);

    const wag = Math.sin(wv * 3.4) * 5 * u;
    const wx = tcx + dir * 56 * u, wy = chin + 6 * u + wag;
    p.stroke(curve(shW, [shW[0] + dir * 24 * u, tcy - 6 * u], [wx, wy]), 5.8 * u, armCol);
    p.dot(wx, wy, 6.0 * u, skin);
    p.band([[wx, wy], [wx + dir * 4 * u, wy - 17 * u]], skin, 5.2 * u, 2.3 * u, "round");
  } else if (pose === "momCarryBag" || pose === "momOpenPot") {
    const shBag = dir > 0 ? shL : shR, shF = dir > 0 ? shR : shL;
    const bx = tcx - dir * 36 * u, by = tcy + 16 * u;
    p.stroke(curve(shBag, [shBag[0] - dir * 16 * u, tcy + 8 * u], [bx, by - 6 * u]), 5.6 * u, armCol);
    drawMarketBasket(p, bx, by + 6 * u, u * 1.05);
    p.dot(bx, by - 6 * u, 5.8 * u, skin);

    const fx = tcx + dir * 56 * u, fy = pose === "momOpenPot" ? chin + 14 * u : hipY - 2 * u;
    p.stroke(curve(shF, [shF[0] + dir * 20 * u, tcy], [fx, fy]), 5.6 * u, armCol);
    p.dot(fx, fy, 5.8 * u, skin);
  } else if (pose === "momCrossGlare") {
    p.stroke(curve(shL, [shL[0] - 8 * u, tcy + 10 * u], [tcx + 20 * u, tcy + 4 * u]), 5.6 * u, armCol);
    p.stroke(curve(shR, [shR[0] + 8 * u, tcy + 10 * u], [tcx - 20 * u, tcy + 8 * u]), 5.6 * u, armCol);
    p.dot(tcx + 20 * u, tcy + 4 * u, 5.6 * u, skin);
    p.dot(tcx - 20 * u, tcy + 8 * u, 5.6 * u, skin);
  } else if (pose === "momBroomChase") {
    const shBroom = dir > 0 ? shR : shL, shPump = dir > 0 ? shL : shR;
    const pump = Math.sin(Math.PI * 2 * step) * 26 * u;
    const px = shPump[0] - dir * 18 * u + pump, py = tcy + 6 * u;
    p.stroke(curve(shPump, [shPump[0] - dir * 12 * u, tcy + 12 * u], [px, py]), 5.6 * u, armCol);
    p.dot(px, py, 5.8 * u, skin);

    const sw = Math.sin(wv * 4.2) * 0.22;
    const bx = shBroom[0] + dir * 28 * u, by = hc - 18 * u;
    p.stroke(curve(shBroom, [shBroom[0] + dir * 22 * u, chin + 4 * u], [bx, by]), 6.0 * u, armCol);
    drawKhmerBroomProp(p, bx, by, u * 1.15, dir * (0.45 + sw));
    p.dot(bx, by, 6.4 * u, skin);
  } else if (pose === "momProudBroom") {
    p.stroke(curve(shL, [shL[0] - 18 * u, tcy + 8 * u], [tcx - 28 * u, hipY - 2 * u]), 5.5 * u, armCol);
    p.dot(tcx - 28 * u, hipY - 2 * u, 5.6 * u, skin);
    const bx = tcx + 52 * u, by = tcy + 6 * u;
    p.stroke(curve(shR, [shR[0] + 20 * u, tcy + 6 * u], [bx, by]), 5.6 * u, armCol);
    drawKhmerBroomProp(p, bx + 4 * u, by + 32 * u, u * 1.08, 0.12);
    p.dot(bx, by, 6.0 * u, skin);
  } else if (pose === "shrugQuestion") {
    for (const [s, sh] of [[-1, shL], [1, shR]]) {
      const hx = sh[0] + s * 36 * u, hy = tcy - 10 * u + Math.sin(wv * 2.2) * 3 * u;
      p.stroke(curve(sh, [sh[0] + s * 20 * u, tcy + 10 * u], [hx, hy]), 5.6 * u, armCol);
      p.ell(hx + s * 6 * u, hy - 2 * u, 8.5 * u, 5.5 * u, skin, 2.6 * u, 0, 360, -18 * s);
    }
  } else if (pose === "waveCTA") {
    p.stroke(curve(shL, [shL[0] - 16 * u, tcy + 10 * u], [tcx - 26 * u, hipY - 2 * u]), 5.4 * u, armCol);
    p.dot(tcx - 26 * u, hipY - 2 * u, 5.5 * u, skin);
    const wx = shR[0] + 34 * u + Math.sin(wv * 3.4) * 14 * u, wy = hc - 14 * u;
    p.stroke(curve(shR, [shR[0] + 24 * u, chin + 10 * u], [wx, wy]), 5.6 * u, armCol);
    p.dot(wx, wy, 6.0 * u, skin);
  }
};

// ---------------- Clean Rollo 2D Visual Badges (cy=360 keeps y=76% subtitle zone 100% clear) ----------------
export const fxIconCard = (p, kind, opts = {}) => {
  const { pulse = 0 } = opts;
  p.rot = null;
  const cx = 300, cy = 360 + Math.sin(pulse) * 8;

  if (kind === "horrorClapper") {
    // Clean movie clapperboard + spooky lightning bolt («កុនរន្ធត់បំផុតក្នុងជីវិត!»)
    p.poly(rrect(cx - 88, cy - 42, cx + 88, cy + 78, 14), "#1f2430", 10);
    p.poly(rrect(cx - 90, cy - 78, cx + 90, cy - 42, 8), WHITE, 9);
    for (const dx of [-56, 0, 56]) {
      p.poly([[cx + dx - 16, cy - 76], [cx + dx + 8, cy - 76], [cx + dx - 4, cy - 44], [cx + dx - 28, cy - 44]], INK, 0);
    }
    const bolt = [
      [cx + 10, cy - 26], [cx - 22, cy + 16], [cx + 2, cy + 16],
      [cx - 12, cy + 62], [cx + 24, cy + 14], [cx, cy + 14],
    ];
    p.poly(bolt, RC_GOLD, 6);
  } else if (kind === "switchForgotAlert") {
    // Yellow WARM LED + UP rocker switch alert («ភ្លេចចុចកុងតាក់!»)
    p.ell(cx, cy, 88, 88, "#fff8db", 10);
    p.poly(rrect(cx - 46, cy - 34, cx + 46, cy + 48, 12), WHITE, 8);
    // Yellow WARM dot glowing at top
    p.dot(cx - 18, cy - 12, 12, RC_GOLD);
    p.ell(cx - 18, cy - 12, 12, 12, null, 5);
    p.dot(cx + 18, cy - 12, 10, "#cad4e0");
    // Unpressed UP switch lever + red down-arrow prompt
    p.poly(rrect(cx - 24, cy + 6, cx + 24, cy + 28, 6), "#ffb703", 6);
    p.poly([[cx + 58, cy - 26], [cx + 76, cy - 26], [cx + 76, cy + 8], [cx + 88, cy + 8], [cx + 67, cy + 34], [cx + 46, cy + 8], [cx + 58, cy + 8]], RC_RED, 5);
  } else if (kind === "hotRiceSpeech") {
    // Speech bubble with steaming hot fluffy white rice bowl («ដាំបាយទុកផងណា... ឃ្លាន!»)
    p.poly(rrect(cx - 104, cy - 76, cx + 104, cy + 72, 30), WHITE, 10);
    p.dot(cx - 34, cy + 98, 13, WHITE);
    p.ell(cx - 34, cy + 98, 13, 13, null, 7);
    p.ell(cx, cy + 2, 46, 30, "#fffdf7", 7);
    p.poly([[cx - 52, cy + 4], [cx + 52, cy + 4], [cx + 34, cy + 48], [cx - 34, cy + 48]], RC_SKY, 8);
    for (const dx of [-24, 0, 24]) {
      const w = Math.sin(pulse * 2 + dx) * 5;
      p.stroke([[cx + dx, cy - 30], [cx + dx + w, cy - 46], [cx + dx - w, cy - 60]], 6.5, RC_CORAL);
    }
  } else if (kind === "greenCheckBadge") {
    p.ell(cx, cy, 82, 82, RC_MINT, 10);
    p.stroke([[cx - 34, cy + 4], [cx - 8, cy + 30], [cx + 38, cy - 24]], 18, WHITE);
    drawStar4(p, cx - 72, cy - 48, 22, 7, RC_GOLD, 5);
    drawStar4(p, cx + 74, cy - 42, 18, 6, RC_GOLD, 5);
  } else if (kind === "cleanSparkles") {
    const k = 1 + 0.14 * Math.sin(pulse * 2);
    drawStar4(p, cx, cy - 18, 46 * k, 15 * k, RC_GOLD, 6);
    drawStar4(p, cx - 64, cy + 28, 30 * k, 10 * k, "#7ce8ff", 5);
    drawStar4(p, cx + 66, cy + 22, 34 * k, 11 * k, RC_GOLD, 5);
  } else if (kind === "knuckleRulerBadge") {
    // Clean circular zoom showing finger tip + blue water level at 1st knuckle («មួយថ្នាំងដៃ»)
    p.ell(cx, cy, 86, 86, WHITE, 10);
    p.poly(rrect(cx - 58, cy + 4, cx + 58, cy + 54, 18), "#a8ecff", 5);
    p.poly(rrect(cx - 18, cy - 58, cx + 18, cy + 36, 16), "#edb990", 7);
    p.stroke([[cx - 38, cy + 4], [cx + 38, cy + 4]], 8, RC_RED);
  } else if (kind === "phoneFunBubble") {
    p.poly(rrect(cx - 108, cy - 72, cx + 108, cy + 72, 32), WHITE, 10);
    p.dot(cx - 38, cy + 98, 13, WHITE);
    p.ell(cx - 38, cy + 98, 13, 13, null, 7);
    p.poly(rrect(cx - 74, cy - 36, cx + 6, cy + 36, 14), RC_CORAL, 7);
    p.poly([[cx - 44, cy - 18], [cx - 16, cy], [cx - 44, cy + 18]], WHITE, 0);
    p.ell(cx + 44, cy + 18, 14, 10, RC_SKY, 5);
    p.stroke([[cx + 56, cy + 16], [cx + 56, cy - 28], [cx + 78, cy - 20]], 8, INK);
  } else if (kind === "twoHourClock") {
    p.ell(cx, cy, 82, 82, WHITE, 10);
    p.ell(cx, cy, 68, 68, "#fff6d6", 5);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      p.dot(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54, 4, INK);
    }
    const fast = pulse * 2.4;
    p.stroke([[cx, cy], [cx + Math.cos(fast * 0.25) * 32, cy + Math.sin(fast * 0.25) * 32]], 10, INK);
    p.stroke([[cx, cy], [cx + Math.cos(fast) * 48, cy + Math.sin(fast) * 48]], 8, RC_RED);
    p.dot(cx, cy, 8, INK);
  } else if (kind === "motoSoundBadge") {
    const tri = [[cx, cy - 84], [cx + 90, cy + 68], [cx - 90, cy + 68]];
    p.poly(tri, RC_GOLD, 10);
    p.band([[cx, cy - 34], [cx, cy + 16]], INK, 16, 0, "round");
    p.dot(cx, cy + 42, 10, INK);
    for (const s of [-1, 1]) {
      p.arc(cx + s * 68, cy + 6, 28, 44, s > 0 ? -42 : 138, s > 0 ? 42 : 222, 9, RC_CORAL);
    }
  } else if (kind === "yellowLightShock") {
    const k = 1 + 0.12 * Math.sin(pulse * 3);
    p.ell(cx, cy, 86 * k, 86 * k, "#fff3b0", 9);
    p.ell(cx, cy, 52, 52, RC_GOLD, 9);
    p.ell(cx - 14, cy - 14, 14, 10, WHITE, 0);
    for (const aDeg of [0, 45, 90, 135, 180, 225, 270, 315]) {
      const a = rad(aDeg);
      p.band([[cx + Math.cos(a) * 70, cy + Math.sin(a) * 70], [cx + Math.cos(a) * 102, cy + Math.sin(a) * 102]], RC_CORAL, 10, 3, "round");
    }
  } else if (kind === "icySnowflakeBadge") {
    p.ell(cx, cy, 86, 86, "#e3f8ff", 10);
    for (const aDeg of [0, 60, 120]) {
      const a = rad(aDeg);
      p.band([[cx - Math.cos(a) * 56, cy - Math.sin(a) * 56], [cx + Math.cos(a) * 56, cy + Math.sin(a) * 56]], "#2496d6", 11, 3, "round");
    }
    p.dot(cx, cy, 12, WHITE);
  } else if (kind === "hairdryerHeatBadge") {
    p.ell(cx, cy, 84, 84, "#fff0e5", 10);
    for (const dy of [-28, 0, 28]) {
      const w = Math.sin(pulse * 3 + dy) * 10;
      p.stroke([[cx - 48, cy + dy], [cx - 14, cy + dy + w], [cx + 18, cy + dy - w], [cx + 50, cy + dy]], 11, dy === 0 ? RC_RED : "#ff8c24");
    }
  } else if (kind === "tooLateRedX") {
    p.ell(cx, cy, 84, 84, "#ffe5e8", 10);
    p.band([[cx - 42, cy - 42], [cx + 42, cy + 42]], RC_RED, 20, 5, "round");
    p.band([[cx + 42, cy - 42], [cx - 42, cy + 42]], RC_RED, 20, 5, "round");
  } else if (kind === "brokenPotQuestion") {
    p.poly(rrect(cx - 92, cy - 72, cx + 92, cy + 72, 32), WHITE, 10);
    p.dot(cx - 28, cy + 96, 13, WHITE);
    p.ell(cx - 28, cy + 96, 13, 13, null, 7);
    p.arc(cx, cy - 18, 24, 22, 195, 425, 13, RC_SKY);
    p.stroke([[cx + 10, cy], [cx, cy + 14], [cx, cy + 22]], 13, RC_SKY);
    p.dot(cx, cy + 44, 9, RC_SKY);
  } else if (kind === "momRageBolt") {
    const bolt = [
      [cx + 18, cy - 104], [cx - 38, cy - 8], [cx + 6, cy - 8],
      [cx - 24, cy + 100], [cx + 46, cy - 2], [cx + 2, cy - 2],
    ];
    p.poly(bolt, RC_GOLD, 9);
    for (const [dx, dy] of [[-78, -42], [80, -38], [-72, 46], [76, 50]]) {
      drawStar4(p, cx + dx, cy + dy, 22, 8, RC_RED, 5);
    }
  } else if (kind === "khmerHorrorTrophy") {
    p.ell(cx, cy, 88, 88, "#fff7d6", 10);
    p.poly([[cx - 44, cy - 40], [cx + 44, cy - 40], [cx + 28, cy + 16], [cx - 28, cy + 16]], RC_GOLD, 8);
    p.poly(rrect(cx - 12, cy + 14, cx + 12, cy + 38, 4), RC_GOLD, 7);
    p.poly(rrect(cx - 34, cy + 36, cx + 34, cy + 54, 6), "#b87a44", 7);
    drawStar4(p, cx, cy - 14, 20, 7, WHITE, 4);
  } else if (kind === "likeBadge") {
    p.ell(cx, cy, 84, 84, RC_SKY, 10);
    p.poly(rrect(cx - 42, cy - 6, cx - 16, cy + 42, 6), WHITE, 6);
    p.poly([
      [cx - 14, cy - 4], [cx - 2, cy - 44], [cx + 14, cy - 40],
      [cx + 10, cy - 10], [cx + 42, cy - 10], [cx + 36, cy + 40], [cx - 14, cy + 40],
    ], RC_GOLD, 6);
  } else if (kind === "commentBadge") {
    p.ell(cx, cy - 6, 86, 72, RC_CORAL, 10);
    p.poly([[cx - 28, cy + 52], [cx - 48, cy + 88], [cx + 4, cy + 58]], RC_CORAL, 8);
    p.ell(cx, cy - 6, 78, 64, RC_CORAL, 0);
    for (const dx of [-32, 0, 32]) p.dot(cx + dx, cy - 6, 11, WHITE);
  }
};
