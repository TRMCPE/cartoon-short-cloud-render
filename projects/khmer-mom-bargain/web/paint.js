// Deterministic Canvas2D painted textures for Authentic Cambodian Open-Air Market (ផ្សារបន្លែខ្មែរ):
// Red-ochre laterite market ground, paved concrete market lane, woven split-bamboo Chong-ae trays,
// fresh banana-leaf table liners, rainbow-striped market umbrella canopy, royal-blue striped sun tarps,
// mustard-ochre Khmer shophouses with forest-green louvered shutters, cobalt Khmer market signboard,
// 10,000 Riel cardboard stall price tag, and sugar palm bark.
// Strictly uses { willReadFrequently: true } on every 2D canvas context (anti-glitch locked).
import * as THREE from './lib/three.module.js';

export const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
export const tex = (c, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
export const texClamp = (c) => {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

/** Sunlit Cambodian village grass & rice-edge greenery */
export function grass(seed = 14) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#5ea63c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 85; i++) {
    g.fillStyle = hsl(90 + r() * 20, 48, 36 + r() * 16, 0.5);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 22 + r() * 42, 14 + r() * 26, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 820; i++) {
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = hsl(86 + r() * 24, 52, 28 + r() * 20, 0.8); g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y - 5 - r() * 7); g.stroke();
  }
  return c;
}

/** Authentic Cambodian Red-Terracotta Laterite Market Earth (ដីក្រហមផ្សារខ្មែរ) */
export function lateriteEarth(seed = 23) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#c97848'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 95; i++) {
    g.fillStyle = hsl(22 + r() * 10, 52, 52 + r() * 16, 0.36);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 26 + r() * 50, 14 + r() * 28, r() * 3, 0, 7); g.fill();
  }
  // Subtle compacted darker market wheel/footpath ruts
  g.fillStyle = 'rgba(138,68,36,0.22)';
  g.fillRect(0, 128, 512, 64);
  g.fillRect(0, 320, 512, 64);
  for (let i = 0; i < 360; i++) {
    g.fillStyle = r() > 0.5 ? 'rgba(255,235,205,0.42)' : 'rgba(128,64,34,0.38)';
    g.beginPath(); g.arc(r() * 512, r() * 512, 1.4 + r() * 2.5, 0, 7); g.fill();
  }
  return c;
}

/** Paved Cambodian Open-Air Market Walkway Slabs (ផ្លូវដើរក្នុងផ្សារ) */
export function marketWalkway(seed = 37) {
  const [c, g] = cv(512, 512), r = rng(seed), s = 128;
  g.fillStyle = '#9b968e'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    const x = col * s, y = row * s;
    const warm = (row + col) % 2 === 0;
    g.fillStyle = warm ? hsl(32, 18, 72 + (r() - 0.5) * 6) : hsl(28, 14, 67 + (r() - 0.5) * 6);
    g.fillRect(x + 3, y + 3, s - 6, s - 6);
    g.strokeStyle = 'rgba(255,250,240,0.34)'; g.lineWidth = 2;
    g.strokeRect(x + 5, y + 5, s - 10, s - 10);
  }
  for (let i = 0; i < 180; i++) {
    g.fillStyle = r() > 0.5 ? 'rgba(95,82,68,0.20)' : 'rgba(255,252,245,0.24)';
    g.beginPath(); g.arc(r() * 512, r() * 512, 1.5 + r() * 2.4, 0, 7); g.fill();
  }
  return c;
}

/** Woven Split-Bamboo Chong-ae Basket Weave (ចង្អេរឫស្សីត្បាញ — #C9A468 & #6B4A2B) */
export function bambooWeave(seed = 51) {
  const [c, g] = cv(256, 256), r = rng(seed), step = 16;
  g.fillStyle = '#cfa96b'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const alt = ((x / step + y / step) | 0) % 2 === 0;
      g.fillStyle = alt ? hsl(37, 52, 60 + r() * 7) : hsl(33, 46, 46 + r() * 7);
      g.fillRect(x + 1, y + 1, step - 2, step - 2);
      g.strokeStyle = 'rgba(88,56,24,0.32)'; g.lineWidth = 1;
      g.strokeRect(x + 0.5, y + 0.5, step - 1, step - 1);
    }
  }
  return c;
}

/** Fresh Glossy Green Banana Leaf Stall Liner (ស្លឹកចេកក្រាលតូបបន្លែ) */
export function bananaLeafTex(seed = 64) {
  const [c, g] = cv(512, 256), r = rng(seed);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#369936');
  gr.addColorStop(0.5, '#49b642');
  gr.addColorStop(1, '#2f8830');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  // Central pale yellow-green leaf midrib
  g.fillStyle = '#9be065'; g.fillRect(0, 122, 512, 12);
  // Parallel diagonal banana-leaf veins
  g.strokeStyle = 'rgba(28,84,26,0.38)'; g.lineWidth = 2.2;
  for (let x = -40; x < 540; x += 14) {
    g.beginPath(); g.moveTo(x, 124); g.lineTo(x + 28, 4); g.stroke();
    g.beginPath(); g.moveTo(x, 132); g.lineTo(x + 28, 252); g.stroke();
  }
  // Glossy morning water droplets on leaf
  for (let i = 0; i < 24; i++) {
    g.fillStyle = 'rgba(230,255,235,0.45)';
    g.beginPath(); g.ellipse(r() * 512, r() * 256, 4 + r() * 5, 2.5 + r() * 3, -0.2, 0, 7); g.fill();
  }
  return c;
}

/** Giant Rainbow-Striped Cambodian Market Umbrella Canopy (ឆ័ត្រផ្សារពណ៌ឥន្ទធនូ) */
export function rainbowUmbrellaTex() {
  const [c, g] = cv(512, 512);
  const cols = ['#e63946', '#ffb703', '#1d78d8', '#2a9d5c', '#f77f00', '#8338ec', '#e63946', '#ffb703'];
  const cx = 256, cy = 256;
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
    g.fillStyle = cols[i];
    g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 360, a0, a1); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * 360, cy + Math.sin(a0) * 360); g.stroke();
  }
  return c;
}

/** Classic Cambodian Blue-and-White Striped Market Sun Tarp (តង់ឆ្នូតខៀវស) */
export function blueWhiteTarpTex() {
  const [c, g] = cv(256, 256);
  for (let x = 0; x < 256; x += 32) {
    g.fillStyle = (x / 32) % 2 === 0 ? '#1b64c2' : '#f2f6fc';
    g.fillRect(x, 0, 32, 256);
  }
  g.strokeStyle = 'rgba(15,45,95,0.22)'; g.lineWidth = 2;
  for (let y = 0; y < 256; y += 16) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
  }
  return c;
}

/** Mustard-Ochre Khmer Shophouse Stucco Wall (ផ្ទះល្វែងផ្សារខ្មែរ) */
export function shophouseMustard(seed = 44) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#ecc454'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 80; i++) {
    g.fillStyle = hsl(43 + r() * 7, 74, 58 + r() * 14, 0.34);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 28 + r() * 52, 18 + r() * 34, r() * 3, 0, 7); g.fill();
  }
  return c;
}

/** Forest-Green Louvered Shophouse Window Shutters (បង្អួចស្លាបព្រិលបៃតងចាស់) */
export function greenShutterTex() {
  const [c, g] = cv(256, 512);
  g.fillStyle = '#1f6e43'; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = '#124529'; g.lineWidth = 10; g.strokeRect(8, 8, 240, 496);
  for (let y = 32; y < 484; y += 22) {
    g.fillStyle = '#31915c'; g.fillRect(20, y, 216, 9);
    g.fillStyle = '#144d2e'; g.fillRect(20, y + 9, 216, 6);
  }
  return c;
}

/** Terracotta Clay Roof Tiles (ក្បឿងក្រហម) */
export function clayTileRoof(seed = 11) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#8a311e'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    const x = col * 32 + (row % 2) * 16, y = row * 32;
    g.fillStyle = hsl(14 + r() * 7, 64, 46 + r() * 9);
    g.beginPath(); g.ellipse(x + 16, y + 16, 14, 17, 0, 0, Math.PI); g.lineTo(x + 2, y); g.fill();
    g.fillStyle = 'rgba(255,224,190,0.24)'; g.fillRect(x + 6, y + 2, 5, 20);
  }
  return c;
}

/** Crisp Vector Cambodian Riel Currency Glyph (៛) — 100% immune to headless Linux missing fonts! */
function strokeRielSymbol(g, cx, cy, h, color) {
  const w = h * 0.52;
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = Math.max(3, h * 0.12);
  // Vertical main stem + top Khmer flame curl
  g.beginPath();
  g.moveTo(cx, cy + h * 0.44);
  g.lineTo(cx, cy - h * 0.30);
  g.quadraticCurveTo(cx - w * 0.35, cy - h * 0.48, cx + w * 0.35, cy - h * 0.42);
  g.stroke();
  // S-curve body wrapping the stem
  g.beginPath();
  g.moveTo(cx + w * 0.48, cy - h * 0.16);
  g.bezierCurveTo(cx - w * 0.62, cy - h * 0.22, cx - w * 0.58, cy + h * 0.06, cx + w * 0.05, cy + h * 0.04);
  g.bezierCurveTo(cx + w * 0.62, cy + h * 0.04, cx + w * 0.56, cy + h * 0.34, cx - w * 0.46, cy + h * 0.28);
  g.stroke();
  g.restore();
}

/** Cobalt-Blue & Gold Authentic Cambodian Market Header Signboard */
export function khmerMarketSignTex() {
  const [c, g] = cv(768, 220);
  g.fillStyle = '#1455b8'; g.fillRect(0, 0, 768, 220);
  g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.strokeRect(12, 12, 744, 196);
  g.strokeStyle = '#ffd644'; g.lineWidth = 5; g.strokeRect(26, 26, 716, 168);
  // Ornate Golden Khmer Kbach Medallion + Fresh Veggie Crest in center
  g.fillStyle = '#ffd644';
  for (let i = -2; i <= 2; i++) {
    const mx = 384 + i * 74, mh = i === 0 ? 48 : Math.abs(i) === 1 ? 36 : 26;
    g.beginPath();
    g.moveTo(mx - 26, 148);
    g.quadraticCurveTo(mx, 148 - mh * 1.6, mx + 26, 148);
    g.closePath(); g.fill();
  }
  g.fillRect(240, 148, 288, 14);
  // Flanking Painted Veggie Icons (Morning Glory, Chilies & Limes)
  for (const sx of [112, 656]) {
    g.fillStyle = '#52d65a';
    g.beginPath(); g.ellipse(sx - 16, 110, 26, 14, -0.5, 0, 7); g.fill();
    g.beginPath(); g.ellipse(sx + 16, 110, 26, 14, 0.5, 0, 7); g.fill();
    g.fillStyle = '#ff3b3b';
    g.beginPath(); g.arc(sx, 124, 13, 0, 7); g.fill();
  }
  return c;
}

/** Hand-Painted Cardboard Market Stall Price Sign («10,000៛» / «5,000៛!») */
export function priceSignTex(slashed = false) {
  const [c, g] = cv(384, 220);
  g.fillStyle = '#e3ba82'; g.fillRect(0, 0, 384, 220);
  g.strokeStyle = '#5c3c1e'; g.lineWidth = 10; g.strokeRect(6, 6, 372, 208);
  g.fillStyle = '#fff9eb'; g.fillRect(18, 18, 348, 184);
  if (!slashed) {
    g.fillStyle = '#c91c24';
    g.font = 'bold 68px "DejaVu Sans", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('10,000', 170, 114);
    strokeRielSymbol(g, 326, 112, 62, '#c91c24');
  } else {
    g.fillStyle = '#8c8c8c';
    g.font = 'bold 42px "DejaVu Sans", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('10,000', 176, 66);
    strokeRielSymbol(g, 276, 65, 38, '#8c8c8c');
    g.strokeStyle = '#e01e26'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(78, 84); g.lineTo(306, 48); g.stroke();
    g.fillStyle = '#158a3e';
    g.font = 'bold 66px "DejaVu Sans", sans-serif';
    g.fillText('5,000', 168, 148);
    strokeRielSymbol(g, 298, 146, 58, '#158a3e');
  }
  return c;
}

/** Green-Dial Cambodian Market Spring Scale Face (មុខជញ្ជីងផ្សារ) */
export function scaleDialTex() {
  const [c, g] = cv(256, 256);
  g.fillStyle = '#1e824c'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#f8f9fa';
  g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#1e272e'; g.lineWidth = 8; g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(128 + Math.cos(a) * 76, 128 + Math.sin(a) * 76);
    g.lineTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90);
    g.lineWidth = 4; g.stroke();
  }
  // Red pointer needle
  g.strokeStyle = '#e02424'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(128, 128); g.lineTo(176, 78); g.stroke();
  g.fillStyle = '#1e272e'; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
  return c;
}

/** Pale ash-grey Cambodian Sugar Palm trunk with horizontal leaf-scar rings (ដើមត្នោត) */
export function sugarPalmBark(seed = 41) {
  const [c, g] = cv(128, 256), r = rng(seed);
  g.fillStyle = '#867e72'; g.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 14) {
    g.fillStyle = r() > 0.5 ? 'rgba(65,58,48,0.42)' : 'rgba(182,174,160,0.28)';
    g.fillRect(0, y, 128, 4);
  }
  return c;
}

export function beam(seed = 2, base = [26, 46, 34]) {
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = hsl(base[0], base[1], base[2]); g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 36; k++) {
    g.strokeStyle = hsl(base[0] - 3, base[1], base[2] - 8 - r() * 10, 0.45); g.lineWidth = 1 + r() * 3;
    g.beginPath(); const x = r() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 8, 170, x - 8, 340, x + r() * 10 - 5, 512); g.stroke();
  }
  return c;
}

export function radial(col = '0,0,0', a = 0.55) {
  const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.55, `rgba(${col},${a * 0.6})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
}
