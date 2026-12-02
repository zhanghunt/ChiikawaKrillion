const KD = require('../js/core.js');
globalThis.KD = KD;
require('../js/sprites.js');
require('../js/pull.js');
const { SPR, SCENE_ART, Scene } = globalThis.KD;

function pixelCanvas() {
  const px = new Map();
  const ctx = {
    fillStyle: '#000', globalAlpha: 1,
    fillRect(x, y, w, h) {
      if (this.globalAlpha < 0.5 || /^rgba/.test(this.fillStyle)) return;
      for (let j = Math.floor(y); j < Math.ceil(y + h); j++) for (let i = Math.floor(x); i < Math.ceil(x + w); i++) px.set(i + ',' + j, this.fillStyle);
    },
    clearRect() {}, drawImage() {},
  };
  return { ctx, px };
}

function rowPixels(rows) {
  const px = new Map();
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') px.set(x + ',' + y, SPR.C[ch]); }));
  return px;
}

function rectPixels(svg) {
  const px = new Map();
  for (const m of svg.matchAll(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="([^"]+)"\/>/g)) {
    const [x, y, w, h] = m.slice(1, 5).map(Number);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px.set(i + ',' + j, m[5]);
  }
  return px;
}

const xy = (k) => k.split(',').map(Number);

function components(px) {
  const seen = new Set(), out = [];
  for (const start of px.keys()) {
    if (seen.has(start)) continue;
    const comp = [], stack = [start];
    seen.add(start);
    while (stack.length) {
      const k = stack.pop();
      comp.push(k);
      const [x, y] = xy(k);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const n = (x + dx) + ',' + (y + dy);
        if (px.has(n) && !seen.has(n)) { seen.add(n); stack.push(n); }
      }
    }
    out.push(comp);
  }
  return out;
}

function box(keys) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const k of keys) { const [x, y] = xy(k); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
}

const floating = (px, groundY) => components(px).filter((c) => box(c).y1 < groundY - 1);

const AX = 700;
function scene(extra) {
  const s = Object.create(Scene.prototype);
  return Object.assign(s, { AX, W: 1400, H: 900, VH: 300, VW: 500, reduced: true, decor: new Map(), trees: [], bushes: [], flowers: [], daily: null, spawn() {} }, extra);
}

function paint(fn) {
  const { ctx, px } = pixelCanvas();
  fn(ctx, (y) => Math.round(y));
  return px;
}

module.exports = { SPR, SCENE_ART, KD: globalThis.KD, pixelCanvas, rowPixels, rectPixels, components, box, floating, scene, paint, AX, xy };
