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

