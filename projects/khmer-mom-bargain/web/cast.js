// ---------------- Authentic Cambodian Market Bargaining Cast + Comedic 2D Gag Cards ----------------
// Built on toonbase.js Pen (design space 600 x 1000, soles at y = 975).
// Implements Khmer Visual Bible recipes: Khao Av Chhoeut floral cotton pajama set, checkered Krama gingham,
// quilted cloth sun hat with neck cape (មួកក្រណាត់បាំងថ្ងៃ), obtuse 118° Duon conical palm hat, and Sampot Samloy.
// Strictly keeps all geometry within 0..600 x 0..1000 so ZERO card clipping ever occurs!

FACE.cluelessChill = { eye: ["dot", "dot"], brow: [0, 0], mouth: "smirk" };
FACE.jackpotGrin   = { eye: ["happy", "happy"], brow: [-5, -5], mouth: "laugh" };
FACE.laserFocus    = { eye: ["slit", "slit"], brow: [6, 6], mouth: "dash" };
FACE.bargainFierce = { eye: ["dot", "dot"], brow: [6, -4], mouth: "O" };
FACE.fierceBargain = { eye: ["dot", "dot"], brow: [6, -4], mouth: "grin" };
FACE.oscarDeadpan  = { eye: ["lid", "lid"], brow: [-2, -2], mouth: "dash" };
FACE.refuseNo      = { eye: ["squeeze", "squeeze"], brow: [5, 5], mouth: "frown" };
FACE.panicYell     = { eye: ["shock", "shock"], brow: [-8, -8], mouth: "O" };
FACE.sweetAuntie   = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "smileWide" };
FACE.tearfulNod    = { eye: ["squeeze", "squeeze"], brow: [-7, 5], mouth: "wave" };
FACE.proudMaster   = { eye: ["happy", "dot"], brow: [-3, 4], mouth: "grin" };

const KRAMA_MAROON  = "#a3222a";
const KRAMA_INDIGO  = "#224382";
const KRAMA_EMERALD = "#236e42";
const GOLD_STAR     = "#ffd644";
const HEART_PINK    = "#ff3b7f";
const TEAR_BLUE     = "#4cc9f0";

export const MARKET_ROLES = {
  youKid: {
    role: "you", skin: "#dfa275", shirt: "#4299e1", pants: "#2b3a55", shoe: "#1d6ec2",
    hair: "tousledBoy", hairCol: "#1a1416", isWoman: false,
  },
  khmerMom: {
    role: "mom", skin: "#d99e70", pajama: "#b82968", shoe: "#d62828",
    hair: "sakBuong", hairCol: "#1c1518", krama: KRAMA_MAROON, isWoman: true,
  },
  sellerAuntie: {
    role: "seller", skin: "#cf9263", blouse: "#e88b28", sampot: "#273a5c", shoe: "#2b2d42",
    hat: "clothSunhat", hatCol: "#34a0a4", hairCol: "#1c1518", isWoman: true,
  },
  shopperAuntie: {
    role: "villagerF", skin: "#d4986a", blouse: "#2a9d8f", sampot: "#6b2d5c", shoe: "#4a3525",
    hat: "duonKrama", krama: KRAMA_INDIGO, hairCol: "#1e181a", isWoman: true,
  },
  uncleFarmer: {
    role: "villagerM", skin: "#c6895c", shirt: "#8ecae6", pants: "#3d5a45", shoe: "#3b2f2f",
    hat: "kramaTurban", krama: KRAMA_EMERALD, hairCol: "#1e181a", isWoman: false,
  },
};

/** Procedural Cambodian Checkered Krama Gingham Fill (Khmer Visual Bible 08 Recipe) */
const drawKramaGingham = (p, x0, y0, w, h, col = KRAMA_MAROON, cell = 9) => {
  const g = p.g;
  g.fillStyle = "#f5f2eb";
  g.fillRect(x0, y0, w, h);
  g.save();
  g.globalAlpha = 0.54;
  g.fillStyle = col;
  for (let x = x0; x < x0 + w; x += cell * 2) g.fillRect(x, y0, cell, h);
  for (let y = y0; y < y0 + h; y += cell * 2) g.fillRect(x0, y, w, cell);
  g.restore();
};

/** Procedural Khao Av Chhoeut Floral Pajama Blossom Scatter (Khmer Visual Bible 08 Recipe) */
const drawFloralPrint = (p, x0, y0, w, h, step = 28) => {
  const g = p.g;
  g.save();
  g.globalAlpha = 0.76;
  let row = 0;
  for (let y = y0 + 10; y < y0 + h - 6; y += step, row++) {
    for (let x = x0 + 10 + (row % 2) * (step * 0.5); x < x0 + w - 6; x += step) {
      g.fillStyle = "#48b858";
      g.fillRect(x + 4, y + 2, 6, 3);
      g.fillStyle = "#ffd9ec";
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.4;
        g.beginPath(); g.arc(x + Math.cos(a) * 4.2, y + Math.sin(a) * 4.2, 2.8, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = "#ffe66d";
      g.beginPath(); g.arc(x, y, 2.4, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
};

/** Helper: 4-Point Sparkle Star */
const drawSparkleStar = (p, cx, cy, r, fill = "#ffffff", ol = 2.5) => {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rad_ = i % 2 === 0 ? r : r * 0.28;
    pts.push([cx + Math.cos(a) * rad_, cy + Math.sin(a) * rad_]);
  }
  p.poly(pts, fill, ol);
};

/** Helper: Crisp Pink Heart Shape */
const drawHeartShape = (p, cx, cy, r, fill = HEART_PINK, ol = 3.2) => {
  const pts = [];
  for (let i = 0; i < 28; i++) {
    const t = (i / 28) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push([cx + (x / 16) * r, cy + (y / 16) * r]);
  }
  p.poly(pts, fill, ol);
};

/** Helper: Cambodian Banknote Bundle (Blue 10,000៛ vs Warm Brown-Orange 5,000៛) */
const drawRielNote = (p, cx, cy, u, is10k = true, fan = false) => {
  const col = is10k ? "#246bce" : "#c96a28";
  const trim = is10k ? "#a8d5ff" : "#ffe0b5";
  const count = fan ? 3 : 1;
  for (let i = 0; i < count; i++) {
    const ang = fan ? (i - 1) * 16 : -10;
    const pts = rotPts([
      [cx - 16 * u, cy - 8.5 * u], [cx + 16 * u, cy - 8.5 * u],
      [cx + 16 * u, cy + 8.5 * u], [cx - 16 * u, cy + 8.5 * u],
    ], rad(ang), cx, cy);
    p.poly(pts, col, 2.3 * u);
    const inPts = rotPts([
      [cx - 11 * u, cy - 4.8 * u], [cx + 11 * u, cy - 4.8 * u],
      [cx + 11 * u, cy + 4.8 * u], [cx - 11 * u, cy + 4.8 * u],
    ], rad(ang), cx, cy);
    p.poly(inPts, trim, 0);
  }
};

/** Helper: Translucent Cambodian Market Plastic Bag with Veggies (Tiny vs Giant Overflowing!) */
const drawVeggieBag = (p, hx, hy, u, giant = false) => {
  const bw = (giant ? 28 : 15) * u, bh = (giant ? 34 : 19) * u;
  const by = hy + bh * 0.62;
  // Leafy greens + bonus chilies/limes poking out top of bag!
  if (giant) {
    p.ell(hx - 10 * u, hy + 8 * u, 11 * u, 16 * u, "#2eb844", 2.4 * u, 0, 360, -22);
    p.ell(hx + 10 * u, hy + 7 * u, 11 * u, 16 * u, "#65d649", 2.4 * u, 0, 360, 20);
    p.ell(hx, hy + 4 * u, 10 * u, 14 * u, "#1e8e3e", 2.4 * u);
    // Red chilies & green lime visible on top!
    p.ell(hx - 6 * u, hy + 11 * u, 4 * u, 9 * u, "#e62229", 2.0 * u, 0, 360, -28);
    p.ell(hx + 7 * u, hy + 12 * u, 6.5 * u, 6.5 * u, "#84e83a", 2.0 * u);
  } else {
    // Sad tiny 2 stalks for clueless shopper!
    p.stroke([[hx - 3 * u, hy + 12 * u], [hx - 7 * u, hy + 1 * u]], 3.6 * u, "#37b24d");
    p.stroke([[hx + 3 * u, hy + 12 * u], [hx + 6 * u, hy + 2 * u]], 3.6 * u, "#51cf66");
  }
  // Pink/ivory translucent Cambodian plastic bag body + twin loop handles
  p.stroke([[hx - 7 * u, hy + 2 * u], [hx - 11 * u, hy + 14 * u]], 3.8 * u, "#ff8fb8");
  p.stroke([[hx + 7 * u, hy + 2 * u], [hx + 11 * u, hy + 14 * u]], 3.8 * u, "#ff8fb8");
  const bagPts = [
    [hx - bw * 0.72, hy + 12 * u], [hx + bw * 0.72, hy + 12 * u],
    [hx + bw, by + bh * 0.45], [hx, by + bh * 0.56], [hx - bw, by + bh * 0.45],
  ];
  p.poly(bagPts, giant ? "#ff9ec4" : "#ffc2d9", 2.8 * u);
  if (giant) {
    // Bulging veggie silhouettes visible inside bag
    p.ell(hx - 8 * u, by + 4 * u, 9 * u, 8 * u, "#44bd52", 0);
    p.ell(hx + 8 * u, by + 6 * u, 8 * u, 7 * u, "#e63946", 0);
  }
};

/** Authentic Khmer Headwear & Hairstyles (sakBuong, clothSunhat, duonKrama, kramaTurban, tousledBoy) */
const drawKhmerHeadwear = (p, O, H, cx, hc, light, thick, ow, u, facing, opts = {}) => {
  const { behindOnly = false, masterCrown = false } = opts;
  const crown = hc - H.b, HH = 2 * H.b, W = 2 * H.a, dir = facing || 1;
  const hCol = O.hairCol || "#1c1518";

  if (behindOnly) {
    if (O.hair === "sakBuong") {
      // Classic Khmer Mother Chignon Bun (សក់បួង) with gold hairpin & jasmine dots!
      const bx = cx - dir * H.a * 0.82, by = hc - 0.18 * H.b;
      p.ell(bx, by, 22 * u, 20 * u, hCol, ow * 0.82);
      p.stroke([[bx - 16 * u, by - 14 * u], [bx + 14 * u, by + 12 * u]], 3.8 * u, GOLD_STAR);
      p.dot(bx - 16 * u, by - 14 * u, 4.8 * u, "#ff4d6d");
    } else if (O.hat === "clothSunhat") {
      // Quilted Cloth Sun-Hat Neck & Cheek Cape (មួកក្រណាត់បាំងថ្ងៃ — #1 Cambodian Market Vendor Hat!)
      const cape = [
        [cx - 0.62 * W, hc - 0.10 * HH], [cx + 0.62 * W, hc - 0.10 * HH],
        [cx + 0.70 * W, hc + 0.62 * HH], [cx - 0.70 * W, hc + 0.62 * HH],
      ];
      p.shadedFill(cape, O.hatCol || "#34a0a4", "#1f686b", light, 0.65 * W, 0.35);
      p.inkRing(cape, ow * 0.82, thick);
    } else if (O.hat === "duonKrama") {
      // Checkered Krama Sun-Hood + Obtuse Duon Back Brim
      const hood = [
        [cx - 0.56 * W, hc - 0.08 * HH], [cx + 0.56 * W, hc - 0.08 * HH],
        [cx + 0.62 * W, hc + 0.58 * HH], [cx - 0.62 * W, hc + 0.58 * HH],
      ];
      p.clip(hood, () => drawKramaGingham(p, cx - 0.65 * W, hc - 0.12 * HH, 1.3 * W, 0.75 * HH, O.krama, 8 * u));
      p.inkRing(hood, ow * 0.78, thick);
      p.ell(cx, crown + 0.24 * HH, 0.78 * W, 0.14 * HH, "#9c7d48", ow * 0.75);
    }
    return;
  }

  // Front Hair / Hat Layer
  if (O.hat === "clothSunhat") {
    // Dark hairline peek + Quilted Dome + Wide Floppy Stitched Sun Visor!
    const dome = ellPts(cx, crown + 0.18 * HH, 0.55 * W, 0.28 * HH, 180, 360, 0, 32);
    p.shadedFill(dome, O.hatCol || "#34a0a4", "#1f686b", light, 0.55 * W, 0.35);
    p.inkRing(dome, ow * 0.82, thick);
    // Floppy quilted visor brim curving cleanly ABOVE eyebrows so eyes stay 100% expressive!
    const visor = [
      [cx - 0.68 * W, crown + 0.26 * HH],
      [cx - 0.36 * W, crown + 0.10 * HH],
      [cx + 0.36 * W, crown + 0.10 * HH],
      [cx + 0.68 * W, crown + 0.26 * HH],
      [cx + 0.42 * W, crown + 0.22 * HH],
      [cx - 0.42 * W, crown + 0.22 * HH],
    ];
    p.shadedFill(visor, "#48bfe3", "#26829e", light, 0.68 * W, 0.35);
    p.inkRing(visor, ow * 0.80, thick);
  } else if (O.hat === "duonKrama") {
    // Authentic Obtuse 118° Cambodian Sugar-Palm Duon Conical Hat (NEVER steep Vietnamese Non La!)
    const cone = [
      [cx, crown - 0.32 * HH],
      [cx + 0.80 * W, crown + 0.22 * HH],
      [cx, crown + 0.28 * HH],
      [cx - 0.80 * W, crown + 0.22 * HH],
    ];
    p.shadedFill(cone, "#d9ba7c", "#a8874a", light, 0.80 * W, 0.35);
    p.inkRing(cone, ow * 0.85, thick);
    for (const ry_ of [0.0, 0.10, 0.19]) {
      const hw = (0.28 + ry_ * 2.4) * W;
      p.stroke([[cx - hw, crown + ry_ * HH], [cx + hw, crown + ry_ * HH]], 1.8 * u, "#7c5e2e");
    }
  } else if (O.hat === "kramaTurban") {
    // Farmer Checkered Krama Turban + Perky Knotted Bunny-Ear Tails!
    const bandPts = rrect(cx - 0.54 * W, crown + 0.02 * HH, cx + 0.54 * W, crown + 0.26 * HH, 8 * u);
    p.clip(bandPts, () => drawKramaGingham(p, cx - 0.56 * W, crown, 1.12 * W, 0.30 * HH, O.krama, 7.5 * u));
    p.inkRing(bandPts, ow * 0.80, thick);
    p.poly([[cx + 22 * u, crown + 4 * u], [cx + 38 * u, crown - 16 * u], [cx + 32 * u, crown + 8 * u]], O.krama, 2.4 * u);
    p.poly([[cx + 28 * u, crown + 6 * u], [cx + 48 * u, crown - 8 * u], [cx + 36 * u, crown + 12 * u]], "#f5f2eb", 2.4 * u);
  } else if (O.hair === "sakBuong") {
    // Sleek Khmer Mom swept crown hair
    const cap = ellPts(cx, hc - 0.42 * H.b, H.a * 1.05, H.b * 0.66, 176, 364, 0, 36);
    p.shadedFill(cap, hCol, "#0c080a", light, H.a, 0.35);
    p.inkRing(cap, ow * 0.82, thick);
    p.poly([
      [cx - H.a * 0.88, crown + 22 * u], [cx - 8 * u, crown + 6 * u],
      [cx + H.a * 0.88, crown + 20 * u], [cx + H.a * 0.76, crown + 6 * u], [cx - H.a * 0.76, crown + 6 * u],
    ], hCol, ow * 0.62);
  } else {
    // Youthful Tousled Khmer Boy Hair ("You")
    const cap = ellPts(cx, hc - 0.40 * H.b, H.a * 1.05, H.b * 0.68, 176, 364, 0, 36);
    p.shadedFill(cap, hCol, "#0c080a", light, H.a, 0.35);
    p.inkRing(cap, ow * 0.82, thick);
    p.poly([
      [cx - dir * 10 * u, crown + 6 * u], [cx + dir * 12 * u, crown - 18 * u],
      [cx + dir * 12 * u, crown + 4 * u], [cx + dir * 34 * u, crown - 14 * u], [cx + dir * 28 * u, crown + 12 * u],
    ], hCol, ow * 0.70);
  }

  // Optional Supreme Market Grandmaster Golden Lotus Headband (Scene 7 Payoff)!
  if (masterCrown) {
    p.band([[cx - 0.52 * W, crown + 16 * u], [cx + 0.52 * W, crown + 16 * u]], GOLD_STAR, 9.5 * u, 2.4 * u, "round");
    p.poly([
      [cx - 14 * u, crown + 16 * u], [cx, crown - 8 * u], [cx + 14 * u, crown + 16 * u],
    ], "#ff2a55", 2.4 * u);
  }
};

/** Main Cambodian Market Character Renderer (Supports Rear Walk-Away View + Expressive Props & Gags!) */
export const khmerMarketChar = (p, key, opts = {}) => {
  const O = typeof key === "string" ? MARKET_ROLES[key] : key;
  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3,
    L = "hang", R = "hang", tilt = 0, headTilt = 0, bob = 0,
    light = rad(-120), step = 0, slowWalk = false, wv = 0,
    backView = false, // True in Scene 4-5 when Mom turns her back dramatically!
    laserEyes = false, waterfallTears = false, sweetHearts = false,
    hold10k = false, hold5k = false, fanMoney = false,
    tinyBagL = false, giantBagL = false, giantBagR = false,
    grabTrio = false, emptyWallet = false, sweat = false, masterCrown = false,
    nodBob = false, headShake = false,
  } = opts;

  const lid = lidOf(blink), skin = O.skin ?? SKIN, dir = facing || 1;
  const headR = O.isWoman ? 111 : 114;
  const H = headBlob(seed, headR, backView ? 0 : facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.isWoman ? 1.05 : 1.08;
  const legsL = O.isWoman ? 1.29 : 1.33;
  const sole = 975;
  const walkBounce = step ? Math.abs(Math.sin(Math.PI * 2 * step)) * (slowWalk ? 0.032 : 0.05) * HH : 0;
  const nodOff = nodBob ? Math.abs(Math.sin(wv * 9.0)) * 10 : 0;
  const torsoBot = sole - legsL * HH - bob * HH - walkBounce;
  const chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const shakeX = headShake ? Math.sin(wv * 14.0) * 10 * u : 0;
  const cx = 300;
  const armCol = mix(skin, INK, 0.16), legSkinCol = mix(skin, INK, 0.18);

  p.rot = null;

  // ---- 1. Legs, Floral Pajama Trousers / Sampot Samloy / Casual Pants & Flip-Flops ----
  for (const side of [-1, 1]) {
    const ph = step + (side > 0 ? 0.5 : 0);
    const amp = step ? (slowWalk ? 16 : 22) : 0;
    const swing = amp ? Math.sin(Math.PI * 2 * ph) * amp * u * dir : 0;
    const up = amp ? Math.max(0, Math.sin(Math.PI * 2 * ph)) * (slowWalk ? 14 : 20) : 0;
    const hx = cx + side * 16 * u, fx = cx + side * 18 * u + swing, fy = sole - 5 * u - up;

    if (O.pajama) {
      // Khmer Mom Matching Floral Cotton Pajama Trousers (ខោអាវឈុតផ្កា)!
      const legPoly = [
        [hx - 9 * u, hipY], [hx + 9 * u, hipY],
        [fx + 8.5 * u, fy - 7 * u], [fx - 8.5 * u, fy - 7 * u],
      ];
      p.gradFill(legPoly, O.pajama, mul(O.pajama, SH_CLOTH), light);
      p.clip(legPoly, () => drawFloralPrint(p, Math.min(hx, fx) - 14 * u, hipY, 36 * u, fy - hipY, 22));
      p.inkRing(legPoly, ow * 0.72, thick);
      p.dot(fx, fy - 4 * u, 4.5 * u, legSkinCol);
    } else if (O.sampot) {
      // Lower ankles under Sampot Samloy
      p.stroke([[hx, hipY], [fx, fy]], 5.6 * u, legSkinCol);
    } else {
      p.band(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), O.pants, 11.8 * u, 2.3 * u, "round");
    }
    // Bright Cambodian Rubber Flip-Flops (ស្បែកជើងផ្ទាត់)!
    p.ell(fx + (backView ? 0 : dir * 4 * u), fy, 12.2 * u, 6.0 * u, O.shoe, 3.0 * u);
  }

  // ---- 2. Torso, Sampot Samloy / Khao Av Chhoeut Floral Blouse / Krama Neck Scarf ----
  const Ah = tilt + headTilt + (nodBob ? Math.sin(wv * 9.0) * 9 : 0);
  const [cpx, cpy] = rotAbout([cx + shakeX, chin + nodOff], rad(tilt), [cx, hipY]);

  if (!backView) {
    p.rot = Ah ? [rad(Ah), cx + shakeX, chin + nodOff, cpx - (cx + shakeX), cpy - (chin + nodOff)] : null;
    drawKhmerHeadwear(p, O, H, cx + shakeX, hc + nodOff, light, thick, ow, u, facing, { behindOnly: true });
  }

  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = {
    a: (0.41 * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.24 * HH)),
    nTop: 2.2, nBot: 2.6, egg: 0.12, asym: backView ? 0 : 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = cx + (backView ? 0 : 3 * u * facing), tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.86 * T.a, chin + 0.12 * HH];

  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.08 + k * u);
    switch (pose) {
      case "quoteTen": // Seller holding up open 5-finger hands ("10,000 Riel!")
        return { pts: [s, [X(20), s[1] + 0.08 * HH], [X(34), s[1] - 0.26 * HH]], front: true };
      case "payOut": // Extending banknote forward toward stall
        return { pts: [s, [tcx + dir * 26 * u, s[1] + 0.20 * HH], [tcx + dir * 56 * u, s[1] + 0.06 * HH]], front: true };
      case "chopFive": // Mom's lightning 5,000-Riel karate-chop / 5-finger slash!
        return { pts: [s, [tcx + dir * 28 * u, s[1] + 0.04 * HH], [tcx + dir * 64 * u, s[1] - 0.14 * HH + Math.sin(wv * 10) * 5 * u]], front: true };
      case "crossNo": // Seller crossing arms / waving NO!
        return { pts: [s, [X(16), s[1] + 0.20 * HH], [tcx - side * 16 * u + shakeX * 0.6, s[1] + 0.16 * HH]], front: true };
      case "oscarFold": // Dramatic dignified folded arm / chin-high walk-away!
        return { pts: [s, [X(16), s[1] + 0.28 * HH], [tcx - side * 12 * u, s[1] + 0.34 * HH]], front: !backView };
      case "callWave": // Seller waving wildly calling Mom back!
        return { pts: [s, [X(22), s[1] - 0.20 * HH], [X(38 + Math.sin(wv * 11 + side) * 12), s[1] - 0.62 * HH]], front: true };
      case "grabBonus": // Mom reaching straight into the chili/herb/lime basins!
        return { pts: [s, [tcx + dir * 30 * u, s[1] + 0.26 * HH], [tcx + dir * 64 * u, s[1] + 0.32 * HH + Math.sin(wv * 8) * 6 * u]], front: true };
      case "sweetClasp": // Sweet polite auntie clasped hand at chest («ថែមប៉ុណ្ណឹងឲ្យមីងផងណាក្មួយ!»)
        return { pts: [s, [X(14), s[1] + 0.26 * HH], [tcx + side * 6 * u + dir * 8 * u, s[1] + 0.22 * HH]], front: true };
      case "wipeTear": // Seller dabbing waterfall tears while nodding!
        return { pts: [s, [X(18), s[1] + 0.06 * HH], [tcx + side * 18 * u, hc + 12 * u]], front: true };
      case "carryBag": // Holding plastic veggie bag cleanly out to the side
        return { pts: [s, [X(18), s[1] + 0.32 * HH], [X(28), torsoBot - 0.02 * HH]], front: true };
      case "victoryUp": // Raising overflowing veggie bag or trophy high!
        return { pts: [s, [X(22), s[1] - 0.14 * HH], [X(36), s[1] - 0.48 * HH]], front: true };
      case "hip":
        return { pts: [s, [X(22), s[1] + 0.30 * HH], [tcx + side * T.a * 0.90, torsoBot - 0.22 * HH]], front: false };
      default: {
        const sw = step ? Math.sin(Math.PI * 2 * (step + (side > 0 ? 0 : 0.5))) * 12 * u : 0;
        return { pts: [s, [X(5), s[1] + 0.45 * HH], [X(4) + sw, chin + 1.00 * HH]], front: false };
      }
    }
  };

  const arms = [arm(-1, L), arm(1, R)];
  const sleeveCol = O.pajama || O.blouse || O.shirt || "#ffffff";
  const longSleeve = !!(O.pajama || O.blouse);

  const drawArm = (a, poseName, isLeft) => {
    const sleeveEnd = lerp2(a.pts[0], a.pts[1], longSleeve ? 0.92 : 0.55);
    p.band([a.pts[0], sleeveEnd], sleeveCol, 11.2 * u, 2.2 * u, "round");
    p.stroke(curve(sleeveEnd, a.pts[1], a.pts[2]), longSleeve ? 7.8 * u : 5.2 * u, longSleeve ? sleeveCol : armCol);
    const [hx_, hy_] = a.pts[2];

    // Bags drawn behind hand grip
    if (isLeft && tinyBagL) drawVeggieBag(p, hx_, hy_, u, false);
    if (isLeft && giantBagL) drawVeggieBag(p, hx_, hy_, u, true);
    if (!isLeft && giantBagR) drawVeggieBag(p, hx_, hy_, u, true);

    p.dot(hx_, hy_, 5.8 * u, skin);
    p.ell(hx_, hy_, 5.8 * u, 5.8 * u, null, 2.2 * u);

    // Open 5-finger hand for 10,000៛ (both hands) or Mom's 5,000៛ chop!
    if (poseName === "quoteTen" || poseName === "chopFive") {
      for (let f_ = -2; f_ <= 2; f_++) {
        const fa = rad(-90 + f_ * 20);
        p.band([[hx_, hy_], [hx_ + Math.cos(fa) * 11 * u, hy_ + Math.sin(fa) * 11 * u]], skin, 3.2 * u, 1.4 * u, "round");
      }
    }
    // Held Banknotes, Empty Wallet, or Bonus Chili/Herb/Lime Trio!
    if (!isLeft && hold10k) drawRielNote(p, hx_ + dir * 10 * u, hy_ - 4 * u, u, true, true);
    if (!isLeft && hold5k) drawRielNote(p, hx_ + dir * 10 * u, hy_ - 4 * u, u, false, false);
    if (fanMoney && !isLeft) drawRielNote(p, hx_, hy_ - 6 * u, u * 1.15, true, true);
    if (!isLeft && emptyWallet) {
      p.poly(rrect(hx_ - 12 * u, hy_ + 2 * u, hx_ + 12 * u, hy_ + 18 * u, 3 * u), "#5c3a21", 2.4 * u);
      p.stroke([[hx_ - 4 * u, hy_ + 18 * u], [hx_ - 8 * u, hy_ + 30 * u]], 2.2 * u, "#e9ecef");
      p.ell(hx_ + 14 * u, hy_ - 6 * u, 5 * u, 3 * u, "#ffffff", 1.5 * u, 0, 360, -25);
    }
    if (!isLeft && grabTrio) {
      // Hand clutching vivid red chilies + green herb sprigs + bright green lime!
      p.stroke([[hx_ + 2 * u, hy_], [hx_ + 14 * u, hy_ - 14 * u]], 4.0 * u, "#219645");
      p.ell(hx_ + 14 * u, hy_ - 14 * u, 7 * u, 4 * u, "#2eb844", 1.8 * u, 0, 360, -30);
      p.ell(hx_ - 6 * u, hy_ - 10 * u, 3.8 * u, 9.5 * u, "#e62229", 1.8 * u, 0, 360, -20);
      p.ell(hx_ + 8 * u, hy_ + 5 * u, 6.2 * u, 6.2 * u, "#7be036", 2.0 * u);
    }
  };

  for (let i = 0; i < 2; i++) if (!arms[i].front) drawArm(arms[i], i === 0 ? L : R, i === 0);

  // Lower Garment Wrap: Sampot Samloy (Seller & Shopper Auntie) or Pajama / Trouser Hip
  if (O.sampot) {
    const skBot = sole - 20 * u;
    const sk = [
      [tcx - 0.90 * T.a, torsoBot - 0.22 * HH], [tcx + 0.90 * T.a, torsoBot - 0.22 * HH],
      [tcx + 0.98 * T.a, skBot], [tcx - 0.98 * T.a, skBot],
    ];
    p.gradFill(sk, O.sampot, mul(O.sampot, SH_CLOTH), light);
    p.clip(sk, () => {
      // Off-center Sampot Bat vertical pleat + woven gold Hol ankle border!
      p.stroke([[tcx + 8 * u, torsoBot - 0.20 * HH], [tcx + 8 * u, skBot]], 2.6 * u, "rgba(12,16,32,0.55)");
      p.band([[tcx - 1.1 * T.a, skBot - 10 * u], [tcx + 1.1 * T.a, skBot - 10 * u]], GOLD_STAR, 6 * u, 0);
    });
    p.inkRing(sk, ow * 0.88, thick);
  } else {
    const hipCol = O.pajama || O.pants;
    const hipBox = [
      [tcx - 0.92 * T.a, torsoBot - 0.20 * HH], [tcx + 0.92 * T.a, torsoBot - 0.20 * HH],
      [tcx + 0.96 * T.a, torsoBot + 0.22 * HH], [tcx - 0.96 * T.a, torsoBot + 0.22 * HH],
    ];
    p.gradFill(hipBox, hipCol, mul(hipCol, SH_CLOTH), light);
    if (O.pajama) p.clip(hipBox, () => drawFloralPrint(p, tcx - T.a, torsoBot - 0.20 * HH, 2 * T.a, 0.44 * HH, 24));
    p.inkRing(hipBox, ow * 0.84, thick);
  }

  // Torso Garment: Khmer Mom's Untucked Floral Khao Av Chhoeut Blouse + Krama OR Seller's Blouse + Money Pouch!
  const topCol = O.pajama || O.blouse || O.shirt;
  p.gradFill(tp, topCol, mul(topCol, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.pajama) {
      drawFloralPrint(p, tcx - T.a * 1.1, chin, T.a * 2.2, torsoBot - chin + 20 * u, 26);
      if (!backView) {
        // Button placket + two iconic front hip patch pockets on Khao Av Chhoeut!
        p.stroke([[tcx + 2 * u * facing, chin + 10 * u], [tcx + 2 * u * facing, torsoBot]], 2.4 * u, "rgba(60,10,35,0.55)");
        for (const iy of [0.24, 0.44, 0.64]) p.dot(tcx + 2 * u * facing, chin + iy * HH, 2.5 * u, "#fff0f6");
        for (const s of [-1, 1]) {
          p.poly(rrect(tcx + s * 18 * u - 9 * u, torsoBot - 24 * u, tcx + s * 18 * u + 9 * u, torsoBot - 8 * u, 2 * u), O.pajama, 1.8 * u);
        }
      }
    } else if (O.role === "seller" && !backView) {
      // Market Seller's Zippered Waist Money Pouch (កាបូបចង្កេះដាក់លុយ)!
      p.band([[tcx - 1.1 * T.a, torsoBot - 0.16 * HH], [tcx + 1.1 * T.a, torsoBot - 0.16 * HH]], "#2b2d42", 7 * u, 1.6 * u);
      p.poly(rrect(tcx - 16 * u, torsoBot - 0.24 * HH, tcx + 16 * u, torsoBot - 0.06 * HH, 5 * u), "#d90429", 2.4 * u);
      p.stroke([[tcx - 10 * u, torsoBot - 0.16 * HH], [tcx + 10 * u, torsoBot - 0.16 * HH]], 2.2 * u, GOLD_STAR);
    }
  });
  p.inkRing(tp, ow, thick);

  // Khmer Mom's Signature Checkered Maroon Krama Draped Over Left Shoulder!
  if (O.krama && O.role === "mom") {
    const kPts = [
      [tcx + 12 * u, chin + 4 * u], [tcx + 28 * u, chin + 8 * u],
      [tcx + 24 * u, torsoBot - 10 * u], [tcx + 8 * u, torsoBot - 12 * u],
    ];
    p.clip(kPts, () => drawKramaGingham(p, tcx + 6 * u, chin, 26 * u, torsoBot - chin, O.krama, 6.5 * u));
    p.inkRing(kPts, ow * 0.68, thick);
  }

  for (let i = 0; i < 2; i++) if (arms[i].front) drawArm(arms[i], i === 0 ? L : R, i === 0);

  // ---- 3. Bean Head (Front/3-4 Expressive OR Dramatic Back-of-Head Oscar Walk-Away!) ----
  p.rot = Ah ? [rad(Ah), cx + shakeX, chin + nodOff, cpx - (cx + shakeX), cpy - (chin + nodOff)] : null;
  const hx = cx + shakeX, hy = hc + nodOff;
  const hp = blobPts(hx, hy, H);

  if (backView) {
    // Full Back-of-Head View when Mom dramatically turns her back on the stall!
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    const backCap = ellPts(hx, hy - 0.08 * H.b, H.a * 1.02, H.b * 0.92, 0, 360, 0, 40);
    p.shadedFill(backCap, O.hairCol, "#0b0709", light, H.a, 0.35);
    p.inkRing(backCap, ow * 0.85, thick);
    // Centered Khmer Chignon Bun (សក់បួង) & Gold Hairpin clearly visible from behind!
    p.ell(hx, hy + 0.05 * H.b, 26 * u, 22 * u, O.hairCol, ow * 0.85);
    p.stroke([[hx - 22 * u, hy - 8 * u], [hx + 22 * u, hy + 14 * u]], 4.2 * u, GOLD_STAR);
    p.dot(hx - 22 * u, hy - 8 * u, 5.5 * u, "#ff4d6d");
  } else {
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    drawKhmerHeadwear(p, O, H, hx, hy, light, thick, ow, u, facing, { behindOnly: false, masterCrown });
    const hasBrim = O.hat === "clothSunhat" || O.hat === "duonKrama";
    faceFront(p, hx, hy, W, expr, facing, look, lid, hasBrim, skin, undefined, false);

    // A. Computer / Terminator Glowing Cyan-Red Scanner Visor Reticles (Scene 3)!
    if (laserEyes) {
      const fx = hx + 7 * u * facing, ey = hy;
      for (const s of [-1, 1]) {
        const ex_ = fx + s * 13 * u;
        p.ell(ex_, ey, 11.5 * u, 8.5 * u, "#00f5d4", 2.4 * u);
        p.dot(ex_, ey, 4.2 * u, "#ff2a55");
        p.stroke([[ex_ - 14 * u, ey], [ex_ + 14 * u, ey]], 1.8 * u, "#ff2a55");
      }
    }

    // B. Seller's Comical Anime Twin Blue Waterfall Tears (Scene 6: «ងក់ក្បាលទាំងទឹកភ្នែក!»)!
    if (waterfallTears) {
      const fx = hx + 7 * u * facing, ey = hy + 3 * u;
      const splash = Math.sin(wv * 10) * 4 * u;
      for (const s of [-1, 1]) {
        const tx = fx + s * 13 * u;
        p.band([[tx, ey], [tx + s * 5 * u, ey + 42 * u]], TEAR_BLUE, 8.5 * u, 2.0 * u, "round");
        p.ell(tx + s * 8 * u, ey + 46 * u + splash * s, 6 * u, 3.8 * u, "#90e0ef", 1.8 * u);
      }
    }

    // C. Mom's Sweet Auntie Floating Cheek Hearts («ញញឹមផ្អែមថា...»)!
    if (sweetHearts) {
      const bobH = Math.sin(wv * 7) * 5 * u;
      drawHeartShape(p, hx - 48 * u, hy - 18 * u + bobH, 10 * u, HEART_PINK, 2.2 * u);
      drawHeartShape(p, hx + 48 * u, hy - 22 * u - bobH, 11 * u, "#ff5c8a", 2.2 * u);
    }

    if (sweat) {
      const sx = hx - dir * 38 * u, sy = hy - 14 * u;
      p.poly([[sx, sy - 14 * u], [sx + 8 * u, sy + 4 * u], [sx, sy + 11 * u], [sx - 8 * u, sy + 4 * u]], "#74d4ff", 2.4 * u);
    }
  }
  p.rot = null;
};

/** Helper: Crisp Vector Cambodian Riel Symbol (៛) on Pen Canvas — Zero Tofu Boxes on Any OS! */
const drawVectorRiel = (p, cx, cy, h, col) => {
  const w = h * 0.52, lw = Math.max(4, h * 0.12);
  p.stroke([[cx, cy + h * 0.44], [cx, cy - h * 0.34], [cx + w * 0.28, cy - h * 0.44]], lw, col);
  p.stroke(curve([cx + w * 0.44, cy - h * 0.16], [cx - w * 0.58, cy - h * 0.12], [cx + w * 0.04, cy + h * 0.04]), lw, col);
  p.stroke(curve([cx + w * 0.04, cy + h * 0.04], [cx + w * 0.58, cy + h * 0.18], [cx - w * 0.42, cy + h * 0.30]), lw, col);
};

/** Rollo-Style 2D Visual Gag, Price-Slash & HUD Prop Cards (Strictly within 60..540 x 180..700!) */
export const drawMarketFx = (p, kind = "price10kTag", k = 0) => {
  const light = rad(-120), thick = thickAngle(light), g = p.g;
  p.rot = null;

  if (kind === "price10kTag") {
    // Bold Floating "10,000៛!" Vendor Price Bubble!
    const bg = rrect(95, 340, 505, 520, 32);
    p.shadedFill(bg, "#fff8e7", "#f2d694", light, 195, 0.4);
    p.inkRing(bg, 10, thick);
    g.save();
    g.fillStyle = "#d90429";
    g.font = 'bold 76px "DejaVu Sans", sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("10,000", 268, 434);
    g.fillText("!", 456, 434);
    g.restore();
    drawVectorRiel(p, 422, 430, 66, "#d90429");
  } else if (kind === "priceSlash5k") {
    // Dramatic Half-Price Slash: Crossed-out 10,000៛ -> Glowing Emerald 5,000៛ (-50%)!
    const bg = rrect(85, 290, 515, 590, 34);
    p.shadedFill(bg, "#1a2433", "#0e141d", light, 205, 0.4);
    p.inkRing(bg, 10.5, thick);
    g.save();
    g.fillStyle = "#adb5bd";
    g.font = 'bold 52px "DejaVu Sans", sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("10,000", 278, 368);
    g.restore();
    drawVectorRiel(p, 392, 366, 44, "#adb5bd");
    // Fiery red diagonal sword slash across 10,000៛!
    p.band([[140, 398], [460, 338]], "#ff2a55", 14, 3.5, "round");
    g.save();
    g.fillStyle = "#38ef7d";
    g.font = 'bold 84px "DejaVu Sans", sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("5,000", 268, 492);
    g.fillText("!", 448, 492);
    g.restore();
    drawVectorRiel(p, 408, 488, 70, "#38ef7d");
    drawSparkleStar(p, 125, 320, 26, GOLD_STAR, 4);
    drawSparkleStar(p, 478, 548, 28, GOLD_STAR, 4);
  } else if (kind === "sellerJackpot") {
    // Flying Banknotes + Gold Coins Erupting Around Overjoyed Seller!
    const bob1 = Math.sin(k * 6) * 16, bob2 = Math.cos(k * 5) * 14;
    drawRielNote(p, 165, 350 + bob1, 3.2, true, false);
    drawRielNote(p, 440, 330 - bob2, 3.2, true, false);
    p.ell(300, 255 + bob2, 34, 34, GOLD_STAR, 6);
    drawSparkleStar(p, 145, 490 - bob1, 30, GOLD_STAR, 5);
    drawSparkleStar(p, 460, 485 + bob1, 32, "#ffffff", 5);
  } else if (kind === "computerHud") {
    // Sci-Fi Terminator / AI Computer Vegetable Scanner Readout («ស្កេនដូចកុំព្យូទ័រ»)!
    const bg = rrect(85, 300, 515, 560, 22);
    p.poly(bg, "rgba(8,28,36,0.90)", 8);
    // Cyan corner targeting brackets
    for (const [bx, sx] of [[108, 1], [492, -1]]) {
      for (const [by, sy] of [[320, 1], [540, -1]]) {
        p.stroke([[bx, by + sy * 28], [bx, by], [bx + sx * 28, by]], 6, "#00f5d4");
      }
    }
    g.save();
    g.fillStyle = "#00f5d4";
    g.font = 'bold 38px "DejaVu Sans", monospace';
    g.textAlign = "center";
    g.fillText("AI SCAN: 99%", 300, 380);
    g.fillStyle = "#ffd644";
    g.font = 'bold 58px "DejaVu Sans", sans-serif';
    g.fillText("MAX: 5,000", 272, 470);
    g.restore();
    drawVectorRiel(p, 448, 452, 50, "#ffd644");
    const scanY = 330 + ((k * 120) % 190);
    p.stroke([[112, scanY], [488, scanY]], 4.5, "#ff2a55");
  } else if (kind === "oscarTrophy") {
    // Gleaming Golden Oscar Statuette + Spotlight Stars («ក្បាច់សម្តែងកម្រិតអូស្ការ»)!
    const bob = Math.sin(k * 4) * 10;
    // Pedestal
    p.poly(rrect(235, 545 + bob, 365, 595 + bob, 10), "#2b2d42", 7);
    p.poly(rrect(252, 520 + bob, 348, 548 + bob, 6), "#d4a017", 6);
    // Golden statuette silhouette (head, broad shoulders, tapered body)
    p.ell(300, 315 + bob, 28, 30, GOLD_STAR, 6.5);
    p.poly([
      [256, 355 + bob], [344, 355 + bob], [322, 520 + bob], [278, 520 + bob],
    ], GOLD_STAR, 6.5);
    p.stroke([[275, 365 + bob], [300, 425 + bob], [325, 365 + bob]], 5.5, "#b8860b");
    drawSparkleStar(p, 195, 335 - bob, 32, "#ffffff", 5);
    drawSparkleStar(p, 405, 375 + bob, 36, GOLD_STAR, 5);
  } else if (kind === "step1" || kind === "step2" || kind === "step3") {
    // Bold Countdown Step Badge ("1", "2", "3" — «ដើរមិនទាន់បានបីជំហានផង»)!
    const num = kind === "step1" ? "1" : kind === "step2" ? "2" : "3!";
    const col = kind === "step3" ? "#ff2a55" : GOLD_STAR;
    p.ell(300, 430, 105, 105, col, 10);
    g.save();
    g.fillStyle = kind === "step3" ? "#ffffff" : "#1e1920";
    g.font = 'bold 118px "DejaVu Sans", sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(num, 300, 436);
    g.restore();
  } else if (kind === "bonusTrioBurst") {
    // Mouthwatering Freebie Combo Burst: Red Chili + Green Herb Leaf + Juicy Lime («ម្ទេស ជី និងក្រូចឆ្មារ»)!
    const bob = Math.sin(k * 6) * 12;
    // Radiant gold starburst behind trio
    const rays = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + k * 0.2;
      const r = i % 2 === 0 ? 185 : 118;
      rays.push([300 + Math.cos(a) * r, 430 + Math.sin(a) * r]);
    }
    p.poly(rays, "#fff3b0", 7);
    // 1. Giant Curved Red Chili (Left)
    p.band(curve([195, 480 + bob], [205, 405 + bob], [245, 355 + bob]), "#e62229", 30, 6.5, "round");
    p.stroke([[245, 355 + bob], [258, 330 + bob]], 8, "#2b8a3e");
    // 2. Fragrant Khmer Herb Sprig (Center-Top)
    p.ell(305, 360 - bob, 32, 52, "#2eb844", 6.5, 0, 360, 10);
    p.ell(338, 385 - bob, 26, 44, "#52d65a", 6.0, 0, 360, 35);
    // 3. Round Green Cambodian Lime (Right)
    p.ell(378, 465 + bob, 46, 44, "#80ed3a", 7.0);
    p.dot(364, 450 + bob, 9, "#d8ffbe");
  } else if (kind === "schoolVsMarket") {
    // Crossed-Out School Chalkboard vs Golden Market Crown («កំពូលវិជ្ជាផ្សារដែលសាលាមិនដែលបង្រៀន!»)
    const board = rrect(125, 340, 475, 535, 18);
    p.shadedFill(board, "#1e5638", "#123824", light, 175, 0.4);
    p.inkRing(board, 9.5, thick);
    g.save();
    g.fillStyle = "#ffffff";
    g.font = 'bold 48px "DejaVu Sans", sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("10,000 = 10,000", 300, 438);
    g.restore();
    // Giant Red X over textbook math!
    p.band([[175, 372], [425, 504]], "#ff2a55", 16, 3.5, "round");
    p.band([[425, 372], [175, 504]], "#ff2a55", 16, 3.5, "round");
  } else if (kind === "likeCommentCta") {
    // Crisp Thumbs-Up LIKE + Comment Speech Bubble Card («កុំភ្លេចចុចឡៃ និងខមិនប្រាប់ផង!»)
    const pulse = 1.0 + 0.06 * Math.sin(k * 7);
    const r1 = 82 * pulse;
    p.ell(215, 430, r1, r1, "#1877f2", 8.5);
    // Crisp white thumbs-up icon inside blue badge
    p.poly(rrect(195, 422, 242, 462, 8), "#ffffff", 4);
    p.band([[208, 422], [216, 392]], "#ffffff", 18, 3.5, "round");
    p.poly(rrect(176, 422, 196, 462, 4), "#dbeafe", 4);

    // Golden-yellow Comment Bubble on right
    p.ell(395, 425, 82, 68, GOLD_STAR, 8.5);
    p.poly([[355, 478], [335, 515], [392, 486]], GOLD_STAR, 7.5);
    for (const dx of [-28, 0, 28]) p.dot(395 + dx, 425, 9.5, "#1e1920");
  }
};
