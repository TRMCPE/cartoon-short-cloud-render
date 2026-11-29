// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
                                   
const SH_SKIN     = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH     = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT     = [0.62, 0.62, 0.7];

                                              
                      
                                                                                                                             
                                                                                                                                
                
  
                           

const rad = (d        ) => (d * Math.PI) / 180;
const clamp = (x        , a        , b        ) => Math.max(a, Math.min(b, x));
export const mul = (c        , m    ) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v        , k        ) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c        , k        ) => mul(c, [k, k, k]);
export const mix = (a        , b        , t        ) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s        ) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed        , k        ) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts      , a        , cx        , cy        )       =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q    , a        , c    )     => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a    , b    , t        )     => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a    , k    , b    , n = 10)       => {
  const c     = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out       = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN         = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER         = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID         = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT         = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra                  = {})         => {
  const o         = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0)         => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o         = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g                          ;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot                  = null;
  constructor(g                          ) { this.g = g; }
  P(x        , y        )     {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts      , close         ) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts      , fill               , ol         ) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx        , cy        , rx        , ry        , fill               , ol         , a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts      , fill        , w        , ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts      , w        , fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx        , cy        , rx        , ry        , a0        , a1        , w        , fill = INK) {
    const pts       = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx        , cy        , r        , fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts      , fn            ) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts      , base        , shadow        , light        , R        , shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts      , base        , shadow        , light        , flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts      , w0        , thick        , k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out       = [], inn       = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r      ) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts      , fill        , w        , rim        , cap                = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx        , cy        , rx        , ry        , a0 = 0, a1 = 360, rot = 0, n = 48)       => {
  const r = rad(rot), pts       = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0        , y0        , x1        , y1        , r        , n = 8)       => {
  const pts       = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p     , a    , b    , wa        , wb        , col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
                                                                                                                                             

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx        , cy        , B      , n = 72)       => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts       = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed        , a = 118, facing = 0)       => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light        ) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
                                                                                                                                
                                                 
                                                                                                               
                                                                                                                            
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE                                                                             = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
};
const halfLid = (k      )       => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k      , lid        )       =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b                              ) => (b === true ? 1 : Number(b) || 0);

const eye = (p     , kind      , x        , ey        , u        , side        , look        , skin        ) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s       = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p     , mx        , y        , rx        , ry        , u        , tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p     , kind        , mx        , my        , u        , k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s       = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p     , cx        , cy        , W        , expr      , facing        , look        , lid        , brim         ,
  skin        , moustache         , stout = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p     , hx        , hy        , W        , expr      , lid        , brim         , skin        , moustache         , stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p     , o        , H      , cx        , hc        , light        , thick        , ow        , side         ) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p     , o        , hp      , H      , cx        , hc        , light        , seed        , facing        , side         ) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts      ) => rotPts(pts, a, cx, hc);
  const sag = (yb        , wb        )       => {
    const base       = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
    const keep = (x        , y        ) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03]      );
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap  : o.hair ;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
                                
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
                                                                    

const BUILD                                                                        = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

                         
                                                                                                                                            
                                                               
                                                                                      
                                                     
  

const footStroke = (p     , a    , b    , w        , col        ) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p     , o        , opts           ) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h     = [300 + side * 15 * u, hipY], k     = [300 + side * 36 * u, hipY + 0.2 * HH], f     = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs                 = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]]         ) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k     = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T       = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side        )     => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side        , fwd        )               => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0     = [300 + 47 * u, torsoBot + 0.12 * HH], R1     = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
                                                   
  const arms        = [];
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a     ) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0     = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D       = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress , mul(o.dress , SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw       = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt , 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts      ) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

                        
                                                                                                                                    
                                                                                                                         
                                                 
                                                                                                     
                          
  

/** two-bone leg, knee bending forward (+x) */
const ik = (hip    , ank    , l1        , l2        )     => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p     , o        , opts          ) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H       = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
                                                        
  const legs         = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph        ) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]]         )
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]]         ) {
      const knee     = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip     = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u]      ) : ik(hip, L.ank, l1, l2);
    const hp0     = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T       = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S     = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang        )               => {
    const e     = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0     = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1     = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near              , far                     ;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN     = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg     = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt , 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p     , o        , kick        , expr      , light = DEF_LIGHT, blink         = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p     , kind        , col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p     , t        , col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p     , t        ) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts       = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p     , t        ) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p     , t        ) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts       = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p     , t        ) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p     , t        ) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p     ) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]]                                          ) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p     , seed        ) => {
  const blobs                             = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]]         ) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p     ) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p     ) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]]         ) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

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
    const bg = rrect(80, 340, 520, 520, 32);
    p.shadedFill(bg, "#fff8e7", "#f2d694", light, 205, 0.4);
    p.inkRing(bg, 10, thick);
    g.save();
    g.fillStyle = "#d90429";
    g.font = 'bold 70px "DejaVu Sans", sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("10,000", 236, 434);
    g.fillText("!", 474, 434);
    g.restore();
    drawVectorRiel(p, 426, 430, 62, "#d90429");
  } else if (kind === "priceSlash5k") {
    // Dramatic Half-Price Slash: Crossed-out 10,000៛ -> Glowing Emerald 5,000៛ (-50%)!
    const bg = rrect(78, 290, 522, 590, 34);
    p.shadedFill(bg, "#1a2433", "#0e141d", light, 210, 0.4);
    p.inkRing(bg, 10.5, thick);
    g.save();
    g.fillStyle = "#adb5bd";
    g.font = 'bold 48px "DejaVu Sans", sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("10,000", 262, 368);
    g.restore();
    drawVectorRiel(p, 404, 366, 42, "#adb5bd");
    // Fiery red diagonal sword slash across 10,000៛!
    p.band([[135, 398], [465, 338]], "#ff2a55", 14, 3.5, "round");
    g.save();
    g.fillStyle = "#38ef7d";
    g.font = 'bold 78px "DejaVu Sans", sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("5,000", 244, 492);
    g.fillText("!", 466, 492);
    g.restore();
    drawVectorRiel(p, 418, 488, 66, "#38ef7d");
    drawSparkleStar(p, 120, 320, 26, GOLD_STAR, 4);
    drawSparkleStar(p, 482, 548, 28, GOLD_STAR, 4);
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
    const bg = rrect(78, 300, 522, 560, 22);
    p.poly(bg, "rgba(8,28,36,0.90)", 8);
    // Cyan corner targeting brackets
    for (const [bx, sx] of [[102, 1], [498, -1]]) {
      for (const [by, sy] of [[320, 1], [540, -1]]) {
        p.stroke([[bx, by + sy * 28], [bx, by], [bx + sx * 28, by]], 6, "#00f5d4");
      }
    }
    g.save();
    g.fillStyle = "#00f5d4";
    g.font = 'bold 36px "DejaVu Sans", monospace';
    g.textAlign = "center";
    g.fillText("AI SCAN: 99%", 300, 380);
    g.fillStyle = "#ffd644";
    g.font = 'bold 52px "DejaVu Sans", sans-serif';
    g.fillText("MAX: 5,000", 264, 470);
    g.restore();
    drawVectorRiel(p, 456, 454, 46, "#ffd644");
    const scanY = 330 + ((k * 120) % 190);
    p.stroke([[108, scanY], [492, scanY]], 4.5, "#ff2a55");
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
    const board = rrect(105, 340, 495, 535, 18);
    p.shadedFill(board, "#1e5638", "#123824", light, 190, 0.4);
    p.inkRing(board, 9.5, thick);
    g.save();
    g.fillStyle = "#ffffff";
    g.font = 'bold 36px "DejaVu Sans", sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("10,000 = 10,000", 300, 438);
    g.restore();
    // Giant Red X over textbook math!
    p.band([[165, 372], [435, 504]], "#ff2a55", 16, 3.5, "round");
    p.band([[435, 372], [165, 504]], "#ff2a55", 16, 3.5, "round");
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
