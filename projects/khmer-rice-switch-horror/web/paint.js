// Clean Rollo-Style Canvas2D Painted Textures for 'khmer-rice-switch-horror' (100% deterministic, CPU rasterized).
import * as THREE from './lib/three.module.js';

export const rng = (seed) => {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
};

const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })];
};

export const tex = (c, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

export function grass(seed = 7) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#68a646';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    g.fillStyle = hsl(92 + r() * 16, 40, 40 + r() * 12, 0.42);
    g.beginPath();
    g.ellipse(r() * 512, r() * 512, 24 + r() * 44, 14 + r() * 26, r() * 3, 0, 7);
    g.fill();
  }
  for (let i = 0; i < 700; i++) {
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = hsl(88 + r() * 22, 44, 32 + r() * 20, 0.72);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + r() * 3 - 1.5, y - 5 - r() * 6);
    g.stroke();
  }
  return c;
}

export function gardenPath(seed = 15) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#dba874';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 110; i++) {
    g.fillStyle = hsl(28 + r() * 8, 42, 58 + r() * 16, 0.45);
    g.beginPath();
    g.ellipse(r() * 512, r() * 512, 8 + r() * 22, 5 + r() * 12, r() * 3, 0, 7);
    g.fill();
  }
  return c;
}

export function courtyardTile(seed = 13) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#9c7860';
  g.fillRect(0, 0, 512, 512);
  const n = 4, s = 512 / n;
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const x = col * s, y = row * s;
      const warm = (row + col) % 2 === 0;
      const L = (warm ? 69 : 75) + (r() - 0.5) * 3;
      g.fillStyle = hsl(warm ? 24 : 36, warm ? 40 : 34, L);
      g.beginPath();
      g.roundRect(x + 4, y + 4, s - 8, s - 8, 8);
      g.fill();
      g.fillStyle = 'rgba(255,250,240,0.22)';
      g.fillRect(x + 10, y + 8, s - 20, 6);
    }
  }
  return c;
}

export function kitchenWallTile(seed = 23) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#9ec7ba';
  g.fillRect(0, 0, 512, 512);
  const n = 6, s = 512 / n;
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const x = col * s, y = row * s;
      const L = 88 + (r() - 0.5) * 4;
      g.fillStyle = hsl(168, 44, L);
      g.beginPath();
      g.roundRect(x + 3, y + 3, s - 6, s - 6, 6);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.40)';
      g.fillRect(x + 8, y + 7, s - 18, 5);
    }
  }
  return c;
}

export function planks(seed = 1, hue = 28, sat = 44, lig = 48) {
  const [c, g] = cv(512, 512), r = rng(seed), n = 6, w = 512 / n;
  for (let i = 0; i < n; i++) {
    const L = lig + (r() - 0.5) * 6;
    g.fillStyle = hsl(hue, sat, L);
    g.fillRect(i * w, 0, w, 512);
    for (let k = 0; k < 8; k++) {
      g.strokeStyle = hsl(hue - 3, sat - 4, L - 9 - r() * 5, 0.36);
      g.lineWidth = 1.4 + r() * 1.6;
      g.beginPath();
      const x = i * w + 6 + r() * (w - 12);
      g.moveTo(x, 0);
      g.bezierCurveTo(x + 4, 170, x - 4, 340, x + 2, 512);
      g.stroke();
    }
    g.fillStyle = 'rgba(36,22,14,0.72)';
    g.fillRect(i * w, 0, 3, 512);
  }
  return c;
}

export function beam(seed = 2, base = [28, 42, 36]) {
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = hsl(base[0], base[1], base[2]);
  g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 22; k++) {
    g.strokeStyle = hsl(base[0] - 2, base[1], base[2] - 8 - r() * 6, 0.36);
    g.lineWidth = 1.5 + r() * 2;
    g.beginPath();
    const x = r() * 256;
    g.moveTo(x, 0);
    g.bezierCurveTo(x + 6, 170, x - 6, 340, x + 3, 512);
    g.stroke();
  }
  return c;
}

export function plaster(seed = 8, hue = 40, sat = 38, lig = 89) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = hsl(hue, sat, lig);
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 22; i++) {
    g.fillStyle = hsl(hue, sat - 8, lig - 5 + r() * 6, 0.32);
    g.beginPath();
    g.ellipse(r() * 256, r() * 256, 14 + r() * 28, 8 + r() * 16, 0, 0, 7);
    g.fill();
  }
  return c;
}

export function clayTileRoof(seed = 9) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#8c3220';
  g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const x = col * 32 + (row % 2) * 16, y = row * 32;
      g.fillStyle = hsl(14 + r() * 6, 58, 44 + r() * 8);
      g.beginPath();
      g.ellipse(x + 16, y + 16, 14, 16, 0, 0, Math.PI);
      g.lineTo(x + 2, y);
      g.fill();
      g.fillStyle = 'rgba(255,228,196,0.22)';
      g.fillRect(x + 6, y + 3, 5, 20);
    }
  }
  return c;
}

export function rawRiceWater(seed = 31) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#b9ecff';
  g.fillRect(0, 0, 256, 256);
  // Crisp white raw rice grains visible beneath cool clear water
  for (let i = 0; i < 120; i++) {
    g.fillStyle = i % 3 === 0 ? '#ffffff' : '#eef8ff';
    g.beginPath();
    g.ellipse(18 + r() * 220, 18 + r() * 220, 7.5, 3.6, r() * Math.PI, 0, 7);
    g.fill();
  }
  g.strokeStyle = 'rgba(255,255,255,0.65)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(128, 128, 86, 0.2, 1.8);
  g.stroke();
  return c;
}

export function radial(col = '0,0,0', a = 0.55) {
  const [c, g] = cv(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${col},${a})`);
  gr.addColorStop(0.55, `rgba(${col},${a * 0.6})`);
  gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return c;
}
