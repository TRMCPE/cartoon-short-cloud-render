// Clean Rollo-Style Canvas2D Painted Textures (100% deterministic, CPU rasterized).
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

export function grass(seed = 8) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#69a848';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = hsl(94 + r() * 16, 40, 41 + r() * 12, 0.40);
    g.beginPath();
    g.ellipse(r() * 512, r() * 512, 24 + r() * 42, 14 + r() * 24, r() * 3, 0, 7);
    g.fill();
  }
  for (let i = 0; i < 700; i++) {
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = hsl(90 + r() * 20, 44, 33 + r() * 18, 0.72);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + r() * 3 - 1.5, y - 5 - r() * 6);
    g.stroke();
  }
  return c;
}

export function gardenPath(seed = 16) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#ddb07c';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 110; i++) {
    g.fillStyle = hsl(29 + r() * 8, 40, 60 + r() * 15, 0.42);
    g.beginPath();
    g.ellipse(r() * 512, r() * 512, 8 + r() * 22, 5 + r() * 12, r() * 3, 0, 7);
    g.fill();
  }
  return c;
}

export function roomTile(seed = 15) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#b89f88';
  g.fillRect(0, 0, 512, 512);
  const n = 4, s = 512 / n;
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const x = col * s, y = row * s;
      const warm = (row + col) % 2 === 0;
      const L = (warm ? 74 : 79) + (r() - 0.5) * 3;
      g.fillStyle = hsl(warm ? 30 : 36, warm ? 34 : 28, L);
      g.beginPath();
      g.roundRect(x + 4, y + 4, s - 8, s - 8, 8);
      g.fill();
      g.fillStyle = 'rgba(255,252,245,0.24)';
      g.fillRect(x + 10, y + 8, s - 20, 6);
    }
  }
  return c;
}

export function planks(seed = 3, hue = 27, sat = 45, lig = 48) {
  const [c, g] = cv(512, 512), r = rng(seed), n = 6, w = 512 / n;
  for (let i = 0; i < n; i++) {
    const L = lig + (r() - 0.5) * 6;
    g.fillStyle = hsl(hue, sat, L);
    g.fillRect(i * w, 0, w, 512);
    for (let k = 0; k < 7; k++) {
      g.strokeStyle = hsl(hue - 3, sat - 4, L - 9 - r() * 5, 0.36);
      g.lineWidth = 1.4 + r() * 1.5;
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

export function beam(seed = 4, base = [27, 42, 35]) {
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

export function plaster(seed = 10, hue = 42, sat = 40, lig = 90) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = hsl(hue, sat, lig);
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 20; i++) {
    g.fillStyle = hsl(hue, sat - 8, lig - 4 + r() * 5, 0.32);
    g.beginPath();
    g.ellipse(r() * 256, r() * 256, 14 + r() * 28, 8 + r() * 16, 0, 0, 7);
    g.fill();
  }
  return c;
}

export function clayTileRoof(seed = 11) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#8e3422';
  g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const x = col * 32 + (row % 2) * 16, y = row * 32;
      g.fillStyle = hsl(14 + r() * 6, 58, 45 + r() * 8);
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
