(function (root) {
  const KD = root.KD;
  const { C, PURIN, PURIN_BLINK, PURIN_HAPPY, ICON, TUFT, ITEMS, PROPS, MOON, TREE, BUSH, drawRows, drawRowsK } = KD.SPR;
  const LAYERS = [[0, '#7fcf9a', ''], [2, '#4fb594', ''], [6, '#c9906a', 'TOPSOIL'], [24, '#b07b57', 'PEBBLES'], [50, '#a46a52', 'CLAY'], [86, '#8f5a4c', 'DEEP CLAY'], [135, '#7c5560', 'BEDROCK'], [185, '#5f4250', 'DEEP ROCK'], [245, '#4b3b58', 'CRYSTAL CAVES'], [298, '#7a5530', 'GOLDEN CORE'], [360, '#3c2430', '']];
  const layerAt = (y) => { let c = LAYERS[0][1]; for (const [d, col] of LAYERS) if (y >= d) c = col; return c; };
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
    return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
  };
  const ease = {
    inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    out: (p) => 1 - Math.pow(1 - p, 3),
    expo: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
    bounce: (p) => {
      const n = 7.5625, d = 2.75;
      if (p < 1 / d) return n * p * p;
      if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75;
      if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375;
      return n * (p -= 2.625 / d) * p + 0.984375;
    },
  };
  const ROOT_COL = [
    ['#c08a62', '#9c6a48', '#d9a77d'], ['#c08a62', '#9c6a48', '#d9a77d'], ['#c99366', '#9c6a48', '#e2b48a'],
    ['#d6a06a', '#a3714a', '#f0c793'], ['#fff6f9', '#b89aa8', '#d8c4cc'], ['#f2b632', '#c98a12', '#fff3b0'],
  ];
  const SLOTS = {
    sickle: 24, mushrooms: 42, ramen: 62, house: 116, can: 152, books: 236, camera: 258, sword: 304, tent: 318, cave: 348,
    basket: -42, guitar: -58, board: -90, lemons: -138, bento: -162, wand: -178, line: -290, campfire: -336,
  };
  const SPOTS = { props: [-424, -314, -114, 88, 280, 392], piece: { '-1': -210, 1: 204 }, trees: [-265, -140, 150, 260], kite: 112, poles: [-166, 173], island: -390 };
  const ANIM = {
    basket: 'sparkle', wand: 'sparkle', line: 'sway', guitar: 'notes', ramen: 'steam', bento: 'steam', house: 'smoke', campfire: 'flame',
    camera: 'flash', sickle: 'glint', sword: 'glint', can: 'drip', books: 'sparkle', mushrooms: 'sparkle', cave: 'glow', board: 'flutter', tent: 'glow',
  };
  const K = 2;
  const LEAF = [['#a0715a', '#8a5f3e'], ['#4fb594', '#7fcf9a'], ['#4fb594', '#9be3c9'], ['#ffe08a', '#ffd34d'], ['#fff6f9', '#7fcf9a'], ['#ffd34d', '#fff3b0']];
  const BURIED = {
    pouch: ['.kk.', 'krrk', 'rrrr', 'rrrr', '.rr.'],
    lemon: ['.yyy.', 'yyyyy', 'yyyyy', '.yyy.'],
    cap: ['RRRR', 'nRRn'],
    hilt: ['y.....', 'yyyyyy', 'y.....'],
    shell: ['..o..', '.ooo.', 'onono', 'ooooo'],
    bento: ['kkkkkk', 'kwkGRk', 'kwkyGk', 'kkkkkk'],
  };
  const FISH = ['..q.q.q.q..', 'q.q.q.q.q.q', 'qqqqqqqqqqq', 'q.q.q.q.q.q', '..q.q.q.q..'];
  const PLANE = ['n......', 'nnn....', 'nnnnnnn', '.qqq...'];
  const BALLOON = ['...BBBBBB...', '.BBBBBBBBBB.', 'BBBBBBBBBBBB', 'YYYYYYYYYYYY', 'YYkYYYYYYkYY', 'YYYYpkkpYYYY', 'YYYYYYYYYYYY', '.YYYYYYYYYY.', '..YYYYYYYY..', '...k....k...', '...k....k...', '...bbbbbb...', '...bbbbbb...'];
  const WEATHER = ['sun', 'fluff', 'rain', 'petals', 'snow', 'fluff', 'petals'];
  const POP = ['#ff8fb8', '#ffe08a', '#9be3c9', '#c9b6ff', '#fff6f9'];

  function line(g, pts, sy) {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
      for (let k = 0; k <= n; k++) g.fillRect(Math.round(ax + ((bx - ax) * k) / n), sy(Math.round(ay + ((by - ay) * k) / n)), 1, 1);
    }
  }

  class Scene {
    constructor(canvas, hooks) {
      this.cv = canvas;
      this.out = canvas.getContext('2d');
      this.buf = document.createElement('canvas');
      this.mid = document.createElement('canvas');
      this.mg = this.mid.getContext('2d');
      this.g = this.buf.getContext('2d');
      this.hooks = Object.assign({ sound() {}, depth() {}, layer() {}, slam() {} }, hooks || {});
      this.reduced = false;
      this.decor = new Map();
      this.zoom = 1; this.shake = 0;
      this.camZ = 1.06; this.camFx = 0; this.camFy = -10; this.typeKick = 0; this.jolt = 0; this.urgency = 0;
      this.resize();
      addEventListener('resize', () => this.resize());
      this.reset();
      this.last = performance.now();
      const loop = (now) => { requestAnimationFrame(loop); this.frame(now); };
      requestAnimationFrame(loop);
    }

    resize() {
      let s = Math.max(2, Math.floor(innerHeight / 230));
      while (s > 2 && innerWidth / s < 200) s--;
      this.s = s;
      this.VW = innerWidth / s; this.VH = innerHeight / s;
      this.W = Math.ceil(this.VW * 2.8); this.H = Math.ceil(this.VH * 2.8);
      this.offY = (this.H - this.VH) / 2;
      this.SURF = Math.round(this.offY + this.VH * 0.62);
      this.CAM0 = -this.SURF;
      this.TOP = -this.SURF - 420; this.BOTTOM = 420 + this.H;
      this.AX = Math.round(this.W / 2) + 8;
      this.PX = this.AX - 17;
      this.buf.width = this.W; this.buf.height = this.H;
      const dpr = Math.min(2, devicePixelRatio || 1);
      this.cv.width = Math.round(innerWidth * dpr); this.cv.height = Math.round(innerHeight * dpr);
      this.cv.style.width = innerWidth + 'px'; this.cv.style.height = innerHeight + 'px';
      this.g.imageSmoothingEnabled = false;
      this.out.imageSmoothingEnabled = false;
      this.world = this.prerender();
      const r = KD.rng(11);
      this.flowers = Array.from({ length: Math.round(this.W / 6) }, () => ({ x: Math.floor(r() * this.W), h: 2 + Math.floor(r() * 4), c: POP[Math.floor(r() * 4)], ph: r() * 6 }));
      this.bushes = Array.from({ length: Math.round(this.W / 60) }, () => Math.floor(r() * this.W));
      this.trees = SPOTS.trees.map((o) => this.AX + o);
      if (this.mode === 'idle' || !this.mode) this.camY = this.CAM0;
      if (!this.camFx) this.camFx = this.AX;
    }

    prerender() {
      const { W, TOP, BOTTOM } = this;
      const cv = document.createElement('canvas');
      cv.width = W; cv.height = BOTTOM - TOP;
      const g = cv.getContext('2d');
      const at = (y) => y - TOP;
      const sky = ['#f7a8c4', '#fab0c9', '#fdbad0', '#ffc6da', '#ffcfe0', '#ffd8e6', '#ffe4ee'];
      const band = (-TOP) / sky.length;
      sky.forEach((col, i) => {
        g.fillStyle = col; g.fillRect(0, Math.floor(at(TOP + i * band)), W, Math.ceil(band) + 1);
        if (i) { g.fillStyle = sky[i - 1]; for (let x = 0; x < W; x += 2) g.fillRect(x + (i % 2), Math.floor(at(TOP + i * band)), 1, 1); }
      });
      const r = KD.rng(7);
      g.fillStyle = 'rgba(255,246,249,.5)';
      for (let i = 0; i < W / 6; i++) g.fillRect(Math.floor(r() * W), Math.floor(at(TOP + r() * (-TOP - 40))), 1, 1);
      g.fillStyle = '#e8b4d8';
      for (let x = 0; x < W; x++) { const h = 14 + Math.round(6 * Math.sin(x / 41 + 0.7) + 4 * Math.sin(x / 17 + 2.1)); g.fillRect(x, at(-h), 1, h); }
      g.fillStyle = '#f3a3c2';
      for (let x = 0; x < W; x++) { const h = 6 + Math.round(4 * Math.sin(x / 23) + 3 * Math.sin(x / 9 + 1)); g.fillRect(x, at(-h), 1, h); }
      g.fillStyle = '#efb3cb';
      for (let x = 0; x < W; x++) { const h = 3 + Math.round(2 * Math.sin(x / 15 + 2)); g.fillRect(x, at(-h), 1, h); }
      for (let i = 0; i < LAYERS.length; i++) {
        const [d, col] = LAYERS[i];
        const next = i < LAYERS.length - 1 ? LAYERS[i + 1][0] : BOTTOM;
        g.fillStyle = col; g.fillRect(0, at(d), W, next - d);
        if (i > 1) { g.fillStyle = LAYERS[i - 1][1]; for (let x = 0; x < W; x += 3) g.fillRect(x + (i % 3), at(d), 1, 1); }
      }
      for (let i = 0; i < W * 1.4; i++) {
        const x = Math.floor(r() * W), y = 5 + Math.floor(r() * (BOTTOM - 5));
        g.fillStyle = shade(layerAt(y), r() < 0.5 ? 0.82 : 1.14);
        g.fillRect(x, at(y), 1, 1);
      }
      for (let i = 0; i < W / 4; i++) {
        const x = Math.floor(r() * W), y = 21 + Math.floor(r() * 18);
        g.fillStyle = r() < 0.5 ? '#d8b49a' : '#8f6a50';
        g.fillRect(x, at(y), 2 + Math.floor(r() * 2), 1 + Math.floor(r() * 2));
      }
      for (let i = 0; i < W / 7; i++) {
        const x = Math.floor(r() * W), y = 98 + Math.floor(r() * 90);
        g.fillStyle = r() < 0.5 ? '#6a4752' : '#94707c';
        g.fillRect(x, at(y), 3 + Math.floor(r() * 5), 2 + Math.floor(r() * 3));
      }
      for (let x = 0; x < W; x++) {
        if (r() < 0.6) { g.fillStyle = r() < 0.5 ? '#4fb594' : '#7fcf9a'; const h = 1 + Math.floor(r() * 3); g.fillRect(x, at(-h), 1, h); }
        if (r() < 0.03) { g.fillStyle = POP[Math.floor(r() * 4)]; g.fillRect(x, at(-3), 1, 1); }
      }
      this.buried = [];
      const near = [[12, 'cap'], [30, 'shell'], [56, 'lemon'], [82, 'pouch'], [150, 'hilt'], [292, 'bento']];
      for (const [d, id] of near) this.buried.push({ id, x: this.AX + Math.round((r() - 0.5) * 44), y: d, seen: false });
      const ids = Object.keys(BURIED);
      for (let i = 0; i < W / 40; i++) this.buried.push({ id: ids[Math.floor(r() * ids.length)], x: Math.floor(r() * W), y: 10 + Math.floor(r() * 220), seen: true });
      for (const b of this.buried) drawRows(g, BURIED[b.id], b.x, at(b.y));
      for (let i = 0; i < Math.max(2, W / 160); i++) {
        const fx = Math.floor(r() * (W - 20)), fy = 60 + Math.floor(r() * 60);
        if (Math.abs(fx - this.AX) < 50) continue;
        g.globalAlpha = 0.55; drawRows(g, FISH, fx, at(fy)); g.globalAlpha = 1;
      }
      for (let i = 0; i < Math.max(2, W / 140); i++) {
        const nx = Math.floor(r() * (W - 14)), ny = 30 + Math.floor(r() * 70);
        if (Math.abs(nx - this.AX) < 44) continue;
        g.fillStyle = 'rgba(255,240,200,.5)';
        for (let x = 0; x < 12; x++) g.fillRect(nx + x, at(ny + Math.round(Math.sin(x / 1.6) * 1.5)), 1, 1);
        for (let x = 0; x < 12; x++) g.fillRect(nx + x, at(ny + 3 + Math.round(Math.sin(x / 1.6 + 1) * 1.5)), 1, 1);
      }
      this.burrow = { x: this.AX - 90 - Math.floor(r() * 30), y: 64 };
      const bw = this.burrow;
      g.fillStyle = '#4a2e3a';
      for (let j = -5; j <= 5; j++) { const half = Math.round(13 * Math.sqrt(1 - (j / 6) ** 2)); g.fillRect(bw.x - half, at(bw.y + j), half * 2, 1); }
      g.fillStyle = '#8a5f3e'; g.fillRect(bw.x - 12, at(bw.y + 5), 24, 1);
      g.fillStyle = '#b98a5e'; g.fillRect(bw.x - 7, at(bw.y + 2), 8, 3); g.fillRect(bw.x + 3, at(bw.y + 3), 5, 2);
      g.fillStyle = '#4a2e3a';
      for (let y = 1; y < bw.y - 5; y++) g.fillRect(bw.x + 8 + Math.round(Math.sin(y / 6) * 3), at(y), 2, 1);
      this.crystals = [];
      for (let i = 0; i < W / 14; i++) {
        const cx = Math.floor(r() * W), cy = 252 + Math.floor(r() * 42), h = 3 + Math.floor(r() * 7), c = r() < 0.5 ? '#c9b6ff' : '#9be3c9';
        this.crystals.push({ x: cx, y: cy, h, c });
        g.fillStyle = c; g.fillRect(cx, at(cy - h), 2, h); g.fillRect(cx - 1, at(cy - h + 2), 1, h - 2); g.fillRect(cx + 2, at(cy - h + 1), 1, h - 1);
        g.fillStyle = '#fff6f9'; g.fillRect(cx, at(cy - h), 1, 1);
      }
      const cave = { x0: this.AX + 34, x1: this.AX + 168, top: [], bot: [], tips: [], shrooms: [] };
      for (let x = cave.x0; x <= cave.x1; x++) {
        const u = (x - cave.x0) / (cave.x1 - cave.x0);
        const bulge = Math.sin(u * Math.PI);
        cave.top.push(Math.round(270 - bulge * 20 + Math.sin(x / 5) * 2 + (r() < 0.2 ? 1 : 0)));
        cave.bot.push(Math.round(272 + bulge * 21 + Math.sin(x / 7 + 2) * 1.5));
      }
      cave.top.forEach((t, i) => {
        const x = cave.x0 + i, b = cave.bot[i];
        g.fillStyle = '#3a2a46'; g.fillRect(x, at(t - 1), 1, 1); g.fillRect(x, at(b), 1, 1);
        g.fillStyle = '#2a1d33'; g.fillRect(x, at(t), 1, b - t);
        g.fillStyle = '#33253f'; g.fillRect(x, at(t), 1, Math.min(4, b - t));
      });
      for (let i = 0; i < 14; i++) {
        const k = 4 + Math.floor(r() * (cave.top.length - 8)), x = cave.x0 + k, t = cave.top[k], len = 3 + Math.floor(r() * 7);
        g.fillStyle = '#5a4868';
        for (let j = 0; j < len; j++) g.fillRect(x - Math.max(0, Math.floor((len - j) / 4)), at(t + j), 1 + 2 * Math.max(0, Math.floor((len - j) / 4)), 1);
        g.fillStyle = '#7d6a8e'; g.fillRect(x, at(t + len - 1), 1, 1);
        cave.tips.push({ x, y: t + len, floor: cave.bot[k], ph: r() * 3000 });
      }
      for (let i = 0; i < 10; i++) {
        const k = 3 + Math.floor(r() * (cave.bot.length - 6)), x = cave.x0 + k, b = cave.bot[k], len = 2 + Math.floor(r() * 6);
        g.fillStyle = '#5a4868';
        for (let j = 0; j < len; j++) { const w = Math.max(0, Math.floor((len - j) / 3)); g.fillRect(x - w, at(b - 1 - j), 1 + w * 2, 1); }
      }
      const mid = Math.floor(cave.top.length / 2), poolY = cave.bot[mid] - 3;
      cave.pool = { x0: cave.x0 + mid - 22, x1: cave.x0 + mid + 22, y: poolY };
      g.fillStyle = '#5f8fc4'; g.fillRect(cave.pool.x0, at(poolY), 44, 3);
      g.fillStyle = '#a9d8ff'; g.fillRect(cave.pool.x0 + 2, at(poolY), 40, 1);
      for (let i = 0; i < 9; i++) {
        const k = 5 + Math.floor(r() * (cave.bot.length - 10)), x = cave.x0 + k;
        if (x > cave.pool.x0 - 3 && x < cave.pool.x1 + 3) continue;
        cave.shrooms.push({ x, y: cave.bot[k], c: i % 2 ? '#9be3c9' : '#c9b6ff', ph: r() * 6 });
      }
      for (let i = 0; i < 5; i++) {
        const k = 6 + Math.floor(r() * (cave.top.length - 12));
        const x = cave.x0 + k, y = cave.bot[k];
        if (x > cave.pool.x0 - 3 && x < cave.pool.x1 + 3) continue;
        g.fillStyle = r() < 0.5 ? '#c9b6ff' : '#9be3c9'; g.fillRect(x, at(y - 6), 2, 6); g.fillRect(x - 1, at(y - 4), 1, 4); g.fillRect(x + 2, at(y - 5), 1, 5);
        g.fillStyle = '#fff6f9'; g.fillRect(x, at(y - 6), 1, 1);
      }
      this.cave = cave;
      this.spring = { x: Math.round((cave.pool.x0 + cave.pool.x1) / 2), y: poolY + 2 };
      this.glints = Array.from({ length: Math.round(W / 3) }, () => { const y = 90 + Math.floor(r() * 280); return { x: Math.floor(r() * W), y, ph: r() * 40, gold: y > 298 }; });
      for (let i = 0; i < W / 12; i++) {
        const mx = Math.floor(r() * W);
        if (r() < 0.5) { g.fillStyle = C.R; g.fillRect(mx - 1, at(-3), 3, 1); g.fillStyle = C.n; g.fillRect(mx, at(-2), 1, 2); }
        else { g.fillStyle = C.G; g.fillRect(mx - 1, at(-3), 1, 1); g.fillRect(mx + 1, at(-3), 1, 1); g.fillStyle = C.g; g.fillRect(mx, at(-2), 1, 2); }
      }
      return cv;
    }

    setDay(dow) { this.weather = WEATHER[((dow % 7) + 7) % 7]; }

    setScene(sc) { this.daily = sc; }

    cloudAt(i, now) {
      const w = 14 + i * 5;
      return { w, x: Math.round(((now / (900 + i * 400) + i * 97) % (this.W + 60)) - 30), y: -this.SURF * (0.5 + i * 0.1) - i * 6 };
    }

    moonAt() { return { x: Math.round(this.AX + this.VW * 0.34), y: -Math.round(this.VH * 0.46) }; }

    toWorld(cx, cy) {
      const v = this.view;
      if (!v) return null;
      const bx = v.x0 + (cx / innerWidth) * v.sw, by = v.y0 + (cy / innerHeight) * v.sh;
      return { x: bx, y: by + this.camY };
    }

    click(cx, cy, now) {
      const p = this.toWorld(cx, cy);
      if (!p) return null;
      const inBox = (x, y, w, h, pad = 3) => p.x >= x - pad && p.x <= x + w + pad && p.y >= y - pad && p.y <= y + h + pad;
      if (inBox(this.PX, -12 - this.dy, 14, 12)) {
        this.pokes = (this.pokes || []).filter((t) => now - t < 1000).concat(now);
        this.purinPoke = now;
        if (this.pokes.length >= 3) { this.purinSpin = now; this.pokes = []; }
        this.spawn(this.PX + 7, -16 - this.dy, (Math.random() - 0.5) * 0.3, -0.4, '#ff8fb8', 1, 'heart');
        return this.purinSpin === now ? 'spin' : 'purin';
      }
      const m = this.moonAt();
      if (inBox(m.x, m.y, 8, 8, 4)) {
        this.moonClicks = (this.moonClicks || []).filter((t) => now - t < 4000).concat(now);
        for (let i = 0; i < 6; i++) this.spawn(m.x + 4, m.y + 4, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, C.y, 1, 'spark');
        if (this.moonClicks.length >= 3) { this.meteorsUntil = now + 6000; this.moonClicks = []; return 'meteors'; }
        return 'moon';
      }
      for (let i = 0; i < 4; i++) {
        const cl = this.cloudAt(i, now);
        if (inBox(cl.x - 2, cl.y - 3, cl.w + 4, 6, 3)) {
          this.pudding = this.pudding || [];
          this.pudding[i] = !this.pudding[i];
          return 'pudding';
        }
      }
      for (const [id, d] of this.decor) {
        const box = this.decorBox(id, now);
        if (box && inBox(box.x, box.y, box.w, box.h, 2)) { this.poke(id, d, box, now); return 'item:' + id; }
      }
      for (const pr of this.propSpots()) {
        if (inBox(pr.x, pr.y, pr.w, pr.h, 2)) { this.propPoke = { id: pr.id, at: now }; this.spawn(pr.x + pr.w / 2, pr.y, 0, -0.2, C.y, 1, 'spark'); return 'prop:' + pr.id; }
      }
      return null;
    }

    decorBox(id, now) {
      if (ITEMS[id] && SLOTS[id] != null) { const rows = ITEMS[id]; return { x: this.AX + SLOTS[id], y: -rows.length * K, w: rows[0].length * K, h: rows.length * K }; }
      if (id === 'kite') return { x: this.AX + 120 + Math.round(Math.sin(now / 1300) * 8), y: -Math.round(this.VH * 0.42), w: 18, h: 18 };
      if (id === 'balloon') return { x: this.AX - 150, y: -Math.round(this.VH * 0.5), w: 24, h: 26 };
      if (id === 'island') return { x: this.AX + SPOTS.island - 10, y: -20, w: 60, h: 24 };
      return null;
    }

    poke(id, d, box, now) {
      d.poke = now;
      const cx = box.x + box.w / 2, top = box.y;
      const n = (k) => { for (let i = 0; i < k; i++) this.spawn(cx + (Math.random() - 0.5) * box.w, top + Math.random() * 4, (Math.random() - 0.5) * 0.5, -0.3 - Math.random() * 0.4, POP[i % POP.length], 1, 'spark'); };
      if (id === 'ramen' || id === 'bento') for (let i = 0; i < 6; i++) this.spawn(cx + (Math.random() - 0.5) * 8, top - 2, (Math.random() - 0.5) * 0.2, -0.35, '#fff6f9', 2, 'puff');
      else if (id === 'guitar') for (let i = 0; i < 4; i++) this.spawn(cx + (i - 2) * 3, top - 2 - i * 3, (Math.random() - 0.5) * 0.3, -0.4, i % 2 ? C.r : C.k, 1, 'note');
      else if (id === 'lemons') this.spawn(box.x + box.w, -2, 0.9, 0, C.y, 2, 'roll');
      else if (id === 'board') for (let i = 0; i < 3; i++) this.spawn(cx, top + 4, (Math.random() - 0.5) * 1.5, -1.2, '#fff6f9', 2, 'leaf');
      else if (id === 'camera') d.flashAt = now;
      else if (id === 'house' || id === 'campfire') for (let i = 0; i < 5; i++) this.spawn(cx + (Math.random() - 0.5) * 6, top, (Math.random() - 0.5) * 0.3, -0.5, id === 'house' ? '#efe3ea' : '#ffd34d', id === 'house' ? 3 : 1, id === 'house' ? 'puff' : 'ember');
      else if (id === 'can') for (let i = 0; i < 6; i++) this.spawn(box.x + box.w + 1, top + 6, 0.3 + Math.random() * 0.4, 0, C.s, 1, 'drop');
      else n(id === 'wand' ? 14 : 7);
    }

    propSpots() {
      if (!this.daily) return [];
      const offs = SPOTS.props;
      return this.daily.props.map((id, i) => {
        if (id === 'chimes') return { id, x: this.AX + offs[i], y: -16, w: 14, h: 16 };
        const rows = PROPS[id];
        return { id, x: this.AX + offs[i], y: -rows.length * K, w: rows[0].length * K, h: rows.length * K, rows };
      });
    }

    drawScenery(g, now, sy) {
      const sc = this.daily;
      if (!sc) return;
      if (sc.rainbow) {
        const cx = this.AX - 40, cy = 0, cols = ['#ff8fb8', '#ffd34d', '#9be3c9', '#a9d8ff', '#c9b6ff'];
        g.globalAlpha = 0.5;
        for (let b = 0; b < cols.length; b++) {
          const r = 120 - b * 4;
          g.fillStyle = cols[b];
          for (let a = 0; a <= 240; a++) { const th = Math.PI + (a / 240) * Math.PI, y = Math.round(cy + Math.sin(th) * r * 0.6), h = Math.min(3, -y); if (h > 0) g.fillRect(Math.round(cx + Math.cos(th) * r), sy(y), 2, h); }
        }
        g.globalAlpha = 1;
      }
      if (sc.balloons) {
        const t = (now / 38000) % 1, bx = Math.round(-20 + (this.W + 40) * t), by = -Math.round(this.VH * 0.55) + Math.round(Math.sin(now / 900) * 4);
        [['#ff8fb8', 0, 0], ['#ffd34d', 6, -4], ['#9be3c9', 11, 1]].forEach(([c, ox, oy]) => {
          g.fillStyle = C.k; g.fillRect(bx + ox + 2, sy(by + oy + 6), 1, 8);
          g.fillStyle = c; g.fillRect(bx + ox, sy(by + oy), 5, 5); g.fillRect(bx + ox + 1, sy(by + oy - 1), 3, 7);
          g.fillStyle = '#fff6f9'; g.fillRect(bx + ox + 1, sy(by + oy + 1), 1, 1);
        });
      }
      const x = this.AX + SPOTS.piece[sc.side];
      if (sc.piece === 'windmill') {
        for (let j = 0; j < 34; j++) { const half = 5 + Math.round((j / 34) * 4); g.fillStyle = j === 0 ? C.k : C.n; g.fillRect(x - half, sy(-34 + j), half * 2, 1); g.fillStyle = C.k; g.fillRect(x - half - 1, sy(-34 + j), 1, 1); g.fillRect(x + half, sy(-34 + j), 1, 1); }
        g.fillStyle = C.r; g.fillRect(x - 6, sy(-38), 12, 4); g.fillRect(x - 4, sy(-40), 8, 2);
        g.fillStyle = C.B; g.fillRect(x - 2, sy(-8), 4, 8); g.fillStyle = C.s; g.fillRect(x - 2, sy(-24), 4, 4);
        const ang = now / 1600, hy = -32;
        for (let b = 0; b < 4; b++) {
          const th = ang + (b * Math.PI) / 2;
          for (let r = 2; r <= 18; r++) {
            const px = Math.round(x + Math.cos(th) * r), py = sy(hy + Math.sin(th) * r);
            g.fillStyle = C.B; g.fillRect(px, py, 1, 1);
            if (r > 6) { g.fillStyle = C.n; for (let o = 1; o <= 3; o++) g.fillRect(Math.round(px - Math.sin(th) * o), Math.round(py + Math.cos(th) * o), 1, 1); }
          }
        }
        g.fillStyle = C.k; g.fillRect(x - 1, sy(hy) - 1, 3, 3);
      } else if (sc.piece === 'cherry') {
        g.fillStyle = C.B; g.fillRect(x - 2, sy(-18), 4, 18); g.fillRect(x - 6, sy(-20), 4, 2); g.fillRect(x + 2, sy(-22), 4, 2);
        const blobs = [[0, -30, 14], [-12, -24, 9], [12, -26, 10], [-6, -36, 9], [7, -38, 8]];
        for (const [ox, oy, r] of blobs) for (let j = -r; j <= r; j++) { const half = Math.round(Math.sqrt(r * r - j * j)); g.fillStyle = (j + ox) % 3 ? '#ffb7cf' : '#ff8fb8'; g.fillRect(x + ox - half, sy(oy + j * 0.7), half * 2, 1); }
        if (!this.reduced && Math.random() < 0.08) this.spawn(x + (Math.random() - 0.5) * 30, -26, (Math.random() - 0.5) * 0.4, 0.3, Math.random() < 0.5 ? '#ffb7cf' : '#ff8fb8', 1, 'petal');
      } else if (sc.piece === 'bridge') {
        g.fillStyle = '#7fb8e8'; g.fillRect(x - 24, sy(0), 48, 4); g.fillStyle = '#a9d8ff'; g.fillRect(x - 24, sy(0), 48, 1);
        g.fillStyle = C.n; for (let i = 0; i < 4; i++) g.fillRect(x - 22 + ((Math.floor(now / 300) * 5 + i * 13) % 44), sy(1), 2, 1);
        for (let i = -20; i <= 20; i++) { const h = Math.round(8 * (1 - (i / 20) ** 2)); g.fillStyle = i % 3 ? C.b : C.B; g.fillRect(x + i, sy(-h - 2), 1, 2); if (i % 5 === 0) { g.fillStyle = C.B; g.fillRect(x + i, sy(-h - 7), 1, 5); } }
        for (let i = -20; i <= 20; i++) { const h = Math.round(8 * (1 - (i / 20) ** 2)); g.fillStyle = C.B; g.fillRect(x + i, sy(-h - 7), 1, 1); }
      } else if (sc.piece === 'lighthouse') {
        const lx = x, base = 0;
        for (let j = 0; j < 22; j++) { const half = 2 + Math.round((j / 22) * 2); g.fillStyle = Math.floor(j / 4) % 2 ? C.R : C.n; g.fillRect(lx - half, sy(base - 22 + j), half * 2, 1); }
        g.fillStyle = C.k; g.fillRect(lx - 3, sy(base - 25), 6, 3);
        const on = Math.floor(now / 700) % 2;
        g.fillStyle = on ? C.y : '#fff3b0'; g.fillRect(lx - 2, sy(base - 24), 4, 1);
        if (on) { g.globalAlpha = 0.25; g.fillStyle = C.y; for (let r = 3; r < 40; r++) g.fillRect(lx + sc.side * -r, sy(base - 24) - Math.floor(r / 8), 1, 1 + Math.floor(r / 6)); g.globalAlpha = 1; }
      }
    }

    drawProps(g, now, sy) {
      for (const pr of this.propSpots()) {
        if (pr.x + pr.w < 0 || pr.x > this.W) continue;
        const poked = this.propPoke && this.propPoke.id === pr.id && now - this.propPoke.at < 500;
        const hop = poked && !this.reduced ? Math.round(Math.sin(((now - this.propPoke.at) / 500) * Math.PI) * 4) : 0;
        if (pr.id === 'chimes') {
          const amp = poked ? 2 : 1;
          g.fillStyle = C.B; g.fillRect(pr.x, sy(-16), 1, 16); g.fillRect(pr.x, sy(-16), 12, 1);
          for (let i = 0; i < 3; i++) {
            const sw = Math.sin(now / 500 + i) * amp, len = 4 + (i % 2) * 2, cx = pr.x + 3 + i * 4;
            g.fillStyle = C.k; g.fillRect(cx, sy(-15), 1, 3);
            g.fillStyle = C.s; for (let j = 0; j < len; j++) g.fillRect(cx + Math.round((sw * (j + 1)) / len), sy(-12 + j), 1, 1);
          }
          continue;
        }
        drawRowsK(g, pr.rows, pr.x, sy(pr.y - hop), K);
        if (pr.id === 'lantern' && Math.floor(now / 400) % 3) { g.globalAlpha = 0.4; g.fillStyle = C.y; g.fillRect(pr.x, sy(pr.y + 4), pr.w, 6); g.globalAlpha = 1; }
      }
    }

    drawGrass(g, now, sy) {
      const hx = this.holeX();
      const wave = this.grassWave && now - this.grassWave.t0 < 1800 && !this.reduced ? this.grassWave : null;
      for (let x = 0; x < this.W; x += 3) {
        const h = 2 + ((x * 7) % 3);
        let off = Math.sin(now / 900 + x / 11) * 0.6;
        if (wave) { const age = (now - wave.t0) / 1800; off += wave.amp * (1 - age) * Math.sin((x - hx) / 7 - (now - wave.t0) / 90) * Math.exp(-Math.abs(x - hx) / 160); }
        g.fillStyle = x % 2 ? C.g : C.G;
        g.fillRect(x, sy(-h + 1), 1, h - 1);
        g.fillRect(x + Math.round(off), sy(-h), 1, 1);
      }
    }

    drawMoon(g, now, sy) {
      const m = this.moonAt();
      const p = Math.min(1, (this.score || 0) / 600);
      g.globalAlpha = 0.55 + 0.45 * p;
      drawRows(g, MOON, m.x, sy(m.y));
      g.globalAlpha = 1;
    }


    drawSky(g, now, sy) {
      const p = Math.min(1, (this.score || 0) / 600);
      const horizon = sy(0);
      if (p > 0.02) {
        g.globalAlpha = 0.42 * p; g.fillStyle = '#b98ad8'; g.fillRect(0, 0, this.W, Math.max(0, horizon - 40));
        g.globalAlpha = 0.3 * p; g.fillStyle = '#ffb38a'; g.fillRect(0, Math.max(0, horizon - 40), this.W, 40);
        g.globalAlpha = 1;
      }
      if (p > 0.45) {
        const r = KD.rng(5);
        for (let i = 0; i < this.W / 5; i++) {
          const x = Math.floor(r() * this.W), y = Math.floor(r() * Math.max(1, horizon - 50)), tw = (now / 300 + i * 7) % 20;
          if (tw < 14) { g.globalAlpha = Math.min(1, (p - 0.45) * 2.5); g.fillStyle = tw < 2 ? C.y : C.n; g.fillRect(x, y, 1, 1); g.globalAlpha = 1; }
        }
      }
      if (this.weather === 'sun' && p < 0.5) {
        g.globalAlpha = 0.1;
        g.fillStyle = '#fff6f9';
        for (let k = 0; k < 4; k++) { const off = ((now / 80) + k * 70) % (this.W + 200) - 100; for (let y = 0; y < horizon; y += 2) g.fillRect(Math.round(off + y * 0.6), y, 10, 2); }
        g.globalAlpha = 1;
      }
    }

    drawWeather(g, now, sy, f) {
      const w = this.weather || 'fluff';
      this.wx = this.wx || [];
      const horizon = sy(0);
      const rate = { rain: 3, snow: 0.8, petals: 0.35, fluff: 0.25, sun: 0.1 }[w];
      this.wacc = (this.wacc || 0) + rate * f;
      while (this.wacc >= 1) {
        this.wacc -= 1;
        const kind = w === 'sun' ? 'fluff' : w;
        this.wx.push({ x: Math.random() * this.W, y: -4, kind, ph: Math.random() * 6, v: kind === 'rain' ? 4 + Math.random() * 2 : kind === 'snow' ? 0.4 + Math.random() * 0.3 : 0.25 + Math.random() * 0.2 });
      }
      if (Math.random() < 0.06 * f && w !== 'rain') this.wx.push({ x: Math.random() * this.W, y: -4, kind: Math.random() < 0.5 ? 'petals' : 'fluff', ph: Math.random() * 6, v: 0.3 });
      for (const q of this.wx) {
        q.y += q.v * f;
        q.x += (q.kind === 'rain' ? -0.6 : Math.sin(now / 900 + q.ph) * 0.4 + 0.15) * f;
        if (q.kind === 'rain') { g.fillStyle = 'rgba(169,216,255,.75)'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 3); }
        else if (q.kind === 'snow') { g.fillStyle = '#ffffff'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); }
        else if (q.kind === 'petals') { g.fillStyle = Math.floor(q.ph * 10) % 2 ? '#ff8fb8' : '#ffc6da'; g.fillRect(Math.round(q.x), Math.round(q.y), 2, 1); }
        else { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); g.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 1, 1, 1); g.fillRect(Math.round(q.x) + 1, Math.round(q.y) - 1, 1, 1); }
      }
      this.wx = this.wx.filter((q) => q.y < horizon + 2 && q.y < this.H && q.x > -10 && q.x < this.W + 10);
      if (this.wx.length > 600) this.wx.splice(0, this.wx.length - 600);
      const pf = Math.min(1, (this.score || 0) / 600);
      if (pf > 0.35) {
        for (let i = 0; i < 18; i++) {
          if ((now / 260 + i * 5) % 12 > 7) continue;
          const x = Math.round((i * 53 + Math.sin(now / 1500 + i) * 20) % this.W), y = horizon - 6 - ((i * 13) % 26) + Math.round(Math.sin(now / 700 + i) * 3);
          g.fillStyle = '#fff3b0'; g.fillRect(x, y, 1, 1);
          g.globalAlpha = 0.35; g.fillStyle = C.y; g.fillRect(x - 1, y - 1, 3, 3); g.globalAlpha = 1;
        }
      }
      this.plane = this.plane || { t0: now + 8000 };
      const pt = (now - this.plane.t0) / 16000;
      if (pt >= 0 && pt <= 1) {
        const x = Math.round(-10 + (this.W + 20) * pt), y = Math.round(horizon * 0.35 + Math.sin(pt * 12) * 6);
        drawRows(g, PLANE, x, y);
      } else if (pt > 1) this.plane.t0 = now + 15000 + Math.random() * 20000;
    }

    drawUnderground(g, now, sy) {
      for (const gl of this.glints) {
        if (((now / 120 + gl.ph) % 40) < 2) { g.fillStyle = gl.gold ? '#ffd34d' : '#fff6f9'; g.fillRect(gl.x, sy(gl.y), 1, 1); g.fillRect(gl.x - 1, sy(gl.y), 3, 1); }
      }
      for (const c of this.crystals) {
        const a = 0.25 + 0.2 * Math.sin(now / 500 + c.x);
        g.globalAlpha = a; g.fillStyle = c.c; g.fillRect(c.x - 2, sy(c.y - c.h - 1), 6, c.h + 2); g.globalAlpha = 1;
      }
      const cv = this.cave;
      if (cv) {
        for (const m of cv.shrooms) {
          const a = 0.35 + 0.3 * Math.sin(now / 700 + m.ph);
          g.globalAlpha = a; g.fillStyle = m.c; g.fillRect(m.x - 3, sy(m.y - 6), 7, 6); g.globalAlpha = 1;
          g.fillStyle = '#fff6f9'; g.fillRect(m.x, sy(m.y - 2), 1, 2);
          g.fillStyle = m.c; g.fillRect(m.x - 1, sy(m.y - 3), 3, 1);
        }
        for (const t of cv.tips) {
          const cyc = (now + t.ph) % 3000, fall = cyc - 2000;
          if (fall < 0) { if (cyc > 1500) { g.fillStyle = '#a9d8ff'; g.fillRect(t.x, sy(t.y), 1, 1); } continue; }
          const y = t.y + (fall / 1000) ** 2 * 60;
          if (y < t.floor - 1) { g.fillStyle = '#a9d8ff'; g.fillRect(t.x, sy(y), 1, 2); }
          else if (fall < 1000) { g.fillStyle = '#d6ecff'; g.fillRect(t.x - 1, sy(t.floor - 2), 3, 1); }
        }
        for (let i = 0; i < 12; i++) {
          const u = ((now / 9000 + i * 0.137) % 1);
          const x = Math.round(cv.x0 + 8 + ((i * 37) % (cv.x1 - cv.x0 - 16)) + Math.sin(now / 1300 + i) * 4);
          const k = Math.max(0, Math.min(cv.top.length - 1, x - cv.x0));
          const y = Math.round(cv.bot[k] - 4 - u * (cv.bot[k] - cv.top[k] - 8));
          g.globalAlpha = Math.sin(u * Math.PI) * 0.9; g.fillStyle = i % 3 ? '#fff3b0' : '#9be3c9'; g.fillRect(x, sy(y), 1, 1); g.globalAlpha = 1;
        }
        const pl = cv.pool;
        g.fillStyle = '#d6ecff'; g.fillRect(pl.x0 + 4 + (Math.floor(now / 350) % 9) * 4, sy(pl.y + 1), 3, 1);
      }
      const sp = this.spring;
      g.fillStyle = '#fff6f9'; g.fillRect(sp.x - 9 + (Math.floor(now / 400) % 4) * 4, sy(sp.y - 2), 3, 1);
      const bw = this.burrow;
      const fl = Math.floor(now / 150) % 3;
      g.globalAlpha = 0.35; g.fillStyle = C.y; g.fillRect(bw.x - 3 - fl, sy(bw.y - 4) - fl, 6 + fl * 2, 6 + fl * 2); g.globalAlpha = 1;
      g.fillStyle = C.k; g.fillRect(bw.x, sy(bw.y - 4), 1, 1);
      g.fillStyle = C.y; g.fillRect(bw.x - 1, sy(bw.y - 3), 3, 3);
    }

    reset() {
      this.mode = 'idle';
      this.root = null; this.tier = 0; this.particles = []; this.camY = this.CAM0; this.dy = 0; this.prevDy = 0;
      this.bloomAt = 0; this.popAt = 0; this.happyAt = 0;
      this.reveal = 0; this.flash = 0; this.emitAcc = 0; this.snapState = null; this.ring = null; this.layerSeen = 1;
      this.hooks.depth(null);
    }

    setScore(pts, animate) {
      this.score = pts;
      for (const u of KD.unlockedAt(pts)) {
        if (this.decor.has(u.id)) continue;
        this.decor.set(u.id, { t0: animate ? performance.now() : -1e9 });
        if (animate && !this.reduced) {
          const p = this.decorPos(u.id);
          if (p) for (let i = 0; i < 16; i++) this.spawn(p.x + Math.random() * 12 - 2, p.y - Math.random() * 14, (Math.random() - 0.5) * 0.8, -Math.random() * 0.6, POP[i % POP.length], 1, 'spark');
        }
      }
    }

    decorPos(id) {
      if (SLOTS[id] != null) { const rows = ITEMS[id]; return { x: this.AX + SLOTS[id], y: -rows.length * K }; }
      if (id === 'kite') return { x: this.AX + 120, y: -Math.round(this.VH * 0.42) };
      if (id === 'balloon') return { x: this.AX - 140, y: -Math.round(this.VH * 0.5) };
      if (id === 'island') return { x: this.AX + SPOTS.island + 10, y: -14 };
      if (id === 'lanterns') return { x: this.AX, y: -50 };
      return { x: this.AX, y: -80 };
    }

    play(rootData, tier) {
      this.reset();
      this.root = rootData; this.tier = tier;
      this.eff = KD.effects(tier);
      const D = rootData.depth;
      this.diveTarget = D < 20 ? this.CAM0 : Math.max(this.CAM0, Math.round(D - this.offY - this.VH * 0.58));
      const moved = this.diveTarget > this.CAM0;
      this.phases = [
        ['dive', D < 20 ? 380 : 520 + D * 9],
        ['hold', 520 + tier * 60],
        ['rise', moved ? 380 : 120],
        ['tug', this.eff.tugMs],
        ['stop', this.eff.hitStop],
        ['yank', 480 + D * 4 + (tier >= 3 ? 500 : 0)],
        ['settle', 700],
      ];
      this.mode = 'pull';
      this.start = performance.now();
      this.fired = {};
      if (this.reduced) this.start -= this.phases.reduce((s, p) => s + p[1], 0);
      return new Promise((res) => { this.done = res; });
    }

    snap() {
      this.reset();
      this.mode = 'snap';
      this.eff = KD.effects(0);
      this.start = performance.now();
      this.fired = {};
      this.snapState = { tx: 0, ty: 0, vx: 1.1, vy: -3.2 };
      return new Promise((res) => { this.done = res; });
    }

    skip() {
      if (this.mode !== 'pull') return;
      const el = performance.now() - this.start;
      let acc = 0;
      for (const [name, dur] of this.phases) {
        if (name === 'tug') { if (el < acc) this.start -= acc - el; return; }
        acc += dur;
      }
    }

    phase(now) {
      const el = now - this.start;
      let acc = 0;
      for (const [name, dur] of this.phases) {
        if (el < acc + dur) return { name, p: (el - acc) / dur, t: el - acc };
        acc += dur;
      }
      return { name: 'apex', p: 1, t: el - acc };
    }

    once(key, fn) { if (!this.fired[key]) { this.fired[key] = true; fn(); } }

    spawn(x, y, vx, vy, c, size, kind) {
      if (this.particles.length > 900) this.particles.shift();
      this.particles.push({ x, y, vx, vy, c, size, kind: kind || 'dirt', life: 0, landed: 0 });
    }

    holeX() { return this.AX + (this.root ? this.root.main[0][0] : 0); }

    burst(n, depth, power, blades) {
      const t = this.tier, hx = this.holeX();
      for (let i = 0; i < n; i++) {
        const y = depth == null ? Math.random() * 8 : depth;
        const big = Math.random() < this.eff.chunkChance;
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const v = (1.6 + Math.random() * 3) * (1 + t * 0.22) * (power || 1);
        this.spawn(hx + (Math.random() * 4 - 2), -1, Math.cos(a) * v, Math.sin(a) * v, shade(layerAt(y), 0.82 + Math.random() * 0.4), big ? 2 + (t >= 4 && Math.random() < 0.3 ? 1 : 0) : 1);
      }
      if (blades) for (let i = 0; i < 4 + t * 3; i++) this.spawn(hx + Math.random() * 6 - 3, -2, (Math.random() - 0.5) * 4, -2 - Math.random() * 3, Math.random() < 0.5 ? '#4fb594' : '#7fcf9a', 1, 'blade');
    }

    update(now, dt) {
      let f = dt / 16.67;
      if (this.mode === 'pull') {
        const ph = this.phase(now);
        const D = this.root.depth, t = this.tier, T = KD.TIERS[t];
        this.ph = ph;
        if (ph.name === 'dive') {
          this.once('dive', () => this.hooks.sound('dive', t));
          this.camY = this.CAM0 + (this.diveTarget - this.CAM0) * ease.inOut(ph.p);
          this.reveal = D * Math.min(1, ph.p * 1.06);
          while (this.layerSeen < LAYERS.length && this.reveal >= LAYERS[this.layerSeen][0]) {
            const [, , name] = LAYERS[this.layerSeen];
            if (name) { this.hooks.layer(name); this.hooks.sound('layer', this.layerSeen); this.shake = Math.max(this.shake, 1 + this.layerSeen * 0.4); }
            this.layerSeen++;
          }
          for (const b of this.buried) {
            if (b.seen || b.y > this.reveal) continue;
            b.seen = true;
            this.hooks.sound('treasure', t);
            for (let i = 0; i < 10; i++) this.spawn(b.x + 2 + (Math.random() - 0.5) * 10, b.y + (Math.random() - 0.5) * 8, 0, -0.1, i % 2 ? C.y : C.n, 1, 'spark');
          }
          this.hooks.depth(Math.round(this.reveal));
        } else if (ph.name === 'hold') {
          this.reveal = D; this.camY = this.diveTarget;
          this.hooks.depth(D, true);
        } else if (ph.name === 'rise') {
          this.reveal = D;
          this.camY = this.diveTarget + (this.CAM0 - this.diveTarget) * ease.inOut(ph.p);
          this.hooks.depth(null);
          if (ph.p > 0.45) this.once('bloom', () => {
            this.bloomAt = now;
            this.hooks.sound('bloom', t);
            if (!this.reduced) for (let i = 0; i < 6 + t * 2; i++) { const a = (i / (6 + t * 2)) * Math.PI * 2; this.spawn(this.holeX() + Math.cos(a) * 6, -6 + Math.sin(a) * 5, Math.cos(a) * 0.4, Math.sin(a) * 0.4 - 0.2, LEAF[t][i % 2], 1, 'spark'); }
          });
        } else if (ph.name === 'tug' || ph.name === 'stop') {
          this.reveal = D; this.camY = this.CAM0;
          if (ph.name === 'tug') {
            this.once('tug', () => this.hooks.sound('tug', t));
            this.shake = Math.max(this.shake, this.eff.shake * 0.3 * ph.p);
            if (Math.random() < 0.15 + t * 0.06) this.burst(1, 2, 0.4);
          }
        } else {
          this.reveal = D;
          if (ph.name === 'yank') {
            this.once('yank', () => {
              this.hooks.sound('pop', t);
              if (!this.reduced) {
                this.shake = this.eff.shake;
                this.flash = t >= 5 ? 1 : t >= 3 ? 0.6 : t >= 2 ? 0.25 : 0;
                this.zoom = 1 + this.eff.punch;
                if (this.eff.ring) this.ring = { t0: now, max: this.eff.ring };
                this.burst(Math.round(this.eff.particles * 0.45), 3, 1.2, true);
                this.popAt = now;
                if (t >= 2) this.grassWave = { t0: now, amp: 1 + t * 0.8 };
                for (let i = 0; i < 6 + t * 7; i++) this.spawn(this.holeX() + (Math.random() - 0.5) * 8, -8, (Math.random() - 0.5) * (2 + t * 0.4), -1.5 - Math.random() * (2 + t * 0.5), LEAF[t][i % 2], i % 3 ? 1 : 2, 'leaf');
              }
            });
            const e = t >= 3 ? ease.expo(ph.p) : ease.out(ph.p);
            this.dy = (D + 8) * e;
          } else {
            this.dy = D + 8;
            this.once('settle', () => {
              this.hooks.sound('chime', t);
              this.hooks.slam(t);
              this.hooks.sound('happy', t);
              this.happyAt = now;
              if (!this.reduced) for (let i = 0; i < 1 + Math.min(4, t); i++) this.spawn(this.PX + 9 + (Math.random() - 0.5) * 10, -18 - this.dy - i * 4, (Math.random() - 0.5) * 0.3, -0.35, i % 2 ? '#ff8fb8' : '#e85d8f', 1, 'heart');
              if (this.done) { const d = this.done; this.done = null; setTimeout(d, this.reduced ? 0 : 200); }
            });
            if (ph.name === 'settle' && ph.t < 520) f *= this.eff.slowmo;
            if (t === 5 && !this.reduced && Math.random() < 0.05) {
              const sx = Math.random() * this.W, sy0 = this.camY + Math.random() * 30;
              for (let i = 0; i < 8; i++) this.spawn(sx - i * 2, sy0 - i, 2.6, 1.2, i < 2 ? '#ffffff' : C.y, 1, 'streak');
            }
            if (t === 5 && !this.reduced) {
              if (Math.random() < 0.5) {
                const [x, y] = this.root.main[Math.floor(Math.random() * this.root.main.length)];
                this.spawn(this.AX + x + (Math.random() * 16 - 8), y - this.dy + (Math.random() * 6 - 3), 0, -0.05, Math.random() < 0.5 ? C.y : C.n, 1, 'spark');
              }
              if (ph.name === 'settle' || (ph.name === 'apex' && ph.t < 2500)) {
                if (Math.random() < 0.6) this.spawn(Math.random() * this.W, this.camY - 4, (Math.random() - 0.5) * 0.6, 0.4 + Math.random() * 0.5, ['#ff8fb8', '#ffe08a', '#fff6f9', '#e85d8f'][Math.floor(Math.random() * 4)], 1, 'petal');
              }
            }
          }
          if (!this.reduced) {
            const per = (this.eff.particles * 0.7) / D;
            for (let y = Math.floor(this.prevDy) + 1; y <= Math.min(D, Math.floor(this.dy)); y++) {
              this.emitAcc += per;
              while (this.emitAcc >= 1) {
                this.emitAcc -= 1;
                const big = Math.random() < this.eff.chunkChance;
                const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
                const v = (1.5 + Math.random() * 2.8) * (1 + t * 0.2);
                this.spawn(this.AX + this.root.main[y][0] + (Math.random() * 3 - 1.5), -1, Math.cos(a) * v, Math.sin(a) * v, shade(layerAt(y), 0.8 + Math.random() * 0.4), big ? 2 : 1);
              }
            }
          }
          this.prevDy = this.dy;
          const mid = -(this.dy + 18) / 2;
          this.camY = Math.min(this.CAM0, Math.round(mid - this.H / 2));
        }
      } else if (this.mode === 'snap') {
        const el = now - this.start;
        this.once('tug', () => this.hooks.sound('tug', 0));
        if (el > 480) {
          this.once('snap', () => { this.hooks.sound('snap', 0); this.burst(6, 1, 0.6); });
          const s = this.snapState;
          s.vy += 0.2 * f; s.tx += s.vx * f; s.ty += s.vy * f;
          if (s.ty > 0) { s.ty = 0; s.vx = 0; s.vy = 0; }
        }
        if (el > 1300) this.once('done', () => { if (this.done) { const d = this.done; this.done = null; d(); } });
      }

      if (!this.reduced) this.emit(now, f);
      if (this.meteorsUntil && now < this.meteorsUntil && !this.reduced && Math.random() < 0.25 * f) {
        const sx = Math.random() * this.W, sy0 = this.camY + Math.random() * this.H * 0.25 + this.offY;
        for (let i = 0; i < 8; i++) this.spawn(sx - i * 2, sy0 - i, 2.8, 1.3, i < 2 ? '#ffffff' : C.y, 1, 'streak');
      }
      if (this.decor.has('fireworks') && !this.reduced && Math.random() < 0.012 * f) {
        const x = 20 + Math.random() * (this.W - 40), y = this.camY + 20 + Math.random() * this.H * 0.3;
        const c = POP[Math.floor(Math.random() * 4)];
        for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; this.spawn(x, y, Math.cos(a) * 1.4, Math.sin(a) * 1.4, c, 1, 'fw'); }
      }

      for (const p of this.particles) {
        p.life += f;
        if (p.kind === 'spark' || p.kind === 'puff' || p.kind === 'ember' || p.kind === 'streak') { p.x += p.vx * f; p.y += p.vy * f; continue; }
        if (p.kind === 'note') { p.x += (p.vx + Math.sin(p.life / 10) * 0.25) * f; p.y += p.vy * f; continue; }
        if (p.kind === 'fw') { p.vx *= Math.pow(0.95, f); p.vy = p.vy * Math.pow(0.95, f) + 0.03 * f; p.x += p.vx * f; p.y += p.vy * f; continue; }
        if (p.kind === 'heart') { p.x += (p.vx + Math.sin(p.life / 9) * 0.2) * f; p.y += p.vy * f; continue; }
        if (p.kind === 'roll') { p.x += p.vx * f; p.vx *= Math.pow(0.985, f); p.y = -2; if (Math.abs(p.vx) < 0.05) p.landed += f; continue; }
        if (p.kind === 'leaf') { if (p.vy < 0.6) p.vy += 0.08 * f; p.vx *= Math.pow(0.97, f); p.x += (p.vx + Math.sin(p.life / 7) * 0.35) * f; p.y += p.vy * f; if (p.y >= -1) { p.y = -1; p.landed += f; } continue; }
        if (p.kind === 'petal') { p.x += (p.vx + Math.sin(p.life / 12) * 0.3) * f; p.y += p.vy * f; if (p.y >= -1) { p.y = -1; p.landed += f; } continue; }
        if (!p.landed) {
          p.vy += 0.2 * f; p.vx *= Math.pow(0.995, f); p.x += p.vx * f; p.y += p.vy * f;
          if (p.y >= -p.size + 1 && p.vy > 0) {
            p.y = -p.size + 1;
            if (p.vy > 1.3) { p.vy *= -0.3; p.vx *= 0.5; } else { p.landed = 1; p.vx = 0; p.vy = 0; }
          }
        } else p.landed += f;
      }
      this.particles = this.particles.filter((p) => {
        if (p.kind === 'spark') return p.life < 44;
        if (p.kind === 'puff') return p.life < 70;
        if (p.kind === 'note') return p.life < 80;
        if (p.kind === 'ember') return p.life < 36;
        if (p.kind === 'heart') return p.life < 80;
        if (p.kind === 'streak') return p.life < 30;
        if (p.kind === 'fw') return p.life < 60;
        return p.landed < 120 && p.x > -20 && p.x < this.W + 20;
      });

      const df = dt / 16.67;
      this.shake *= Math.pow(0.87, df);
      this.flash *= Math.pow(0.82, df);
      this.zoom = 1 + (this.zoom - 1) * Math.pow(0.86, df);
      this.rig(now, df);
    }

    nudge() { this.typeKick = Math.min(1.5, this.typeKick + 0.5); }
    bump() { this.jolt = 6; }

    rig(now, df) {
      const k = (rate) => 1 - Math.pow(rate, df);
      const hx = this.holeX(), ph = this.mode === 'pull' ? this.ph : null;
      let tz = 1.06 + 0.012 * Math.sin(now / 7000) + this.urgency * 0.1 + this.typeKick * 0.02;
      let fx = hx - 8 + Math.sin(now / 11000) * 8, fy = -10, rate = 0.96, bias = 0, pan = 0.15;
      if (ph) {
        const D = this.root.depth, t = this.tier;
        const tip = this.root.main[Math.min(D, Math.max(0, Math.floor(this.reveal)))];
        if (ph.name === 'dive') { tz = 1.12 + 0.12 * ph.p; fx = this.AX + tip[0]; fy = tip[1]; rate = 0.9; }
        else if (ph.name === 'hold') { tz = 1.28; fx = this.AX + tip[0]; fy = tip[1]; rate = 0.9; }
        else if (ph.name === 'rise') { tz = 1.1; fx = hx; fy = -6; rate = 0.86; }
        else if (ph.name === 'tug' || ph.name === 'stop') {
          const p = ph.name === 'stop' ? 1 : ph.p;
          tz = 1.16 + t * 0.04 * p; fx = hx - 6; fy = -6; rate = 0.88;
        } else if (ph.name === 'apex' && ph.t > 900) {
          tz = 1.3 + 0.015 * Math.sin(now / 1800); fx = hx - 6; fy = -this.dy - 12; rate = 0.95; bias = -0.06; pan = 0.9;
        } else {
          const fit = (this.VH * 0.62) / (this.dy + 40);
          bias = 0.17;
          tz = Math.max(0.42, Math.min(1.08, fit)) + (ph.name === 'yank' ? 0 : 0.015 * Math.sin(now / 1800));
          fx = hx + Math.sin(now / 2300) * 6; fy = -(this.dy + 18) / 2; rate = ph.name === 'yank' ? 0.84 : 0.93;
        }
      } else if (this.mode === 'snap') { tz = 1.18; fx = hx - 6; fy = -8; rate = 0.88; }
      this.camZ += (tz - this.camZ) * k(rate);
      this.camFx += (fx - this.camFx) * k(0.88);
      this.camFy += (fy - this.camFy) * k(0.88);
      this.bias = (this.bias || 0) + (bias - (this.bias || 0)) * k(0.9);
      this.pan = (this.pan || 0.15) + (pan - (this.pan || 0.15)) * k(0.95);
      this.typeKick *= Math.pow(0.95, df);
      this.jolt *= Math.pow(0.82, df);
    }

    blit(now) {
      const z = this.reduced ? 1 : Math.max(0.42, this.camZ * this.zoom);
      const sw = this.VW / z, sh = this.VH / z;
      const fx = this.camFx, fy = this.camFy - this.camY;
      let cx = fx + (this.W / 2 - fx) / z, cy = fy + (this.H / 2 - fy) / z;
      const pw = this.reduced ? 0.15 : (this.pan || 0.15);
      cx += (fx - cx) * Math.max(0.18, pw); cy += (fy - cy) * pw; cy -= sh * this.bias;
      if (!this.reduced) {
        if (this.shake > 0.15) { const a = this.shake * 0.5; cx += (Math.random() * 2 - 1) * a; cy += (Math.random() * 2 - 1) * a; }
        if (this.jolt > 0.2) cx += Math.sin(now / 22) * this.jolt * 0.4;
      }
      cx = Math.max(sw / 2, Math.min(this.W - sw / 2, cx));
      cy = Math.max(sh / 2, Math.min(this.H - sh / 2, cy));
      const x0 = cx - sw / 2, y0 = cy - sh / 2;
      const n = Math.max(1, Math.ceil(this.cv.width / sw));
      const ix = Math.max(0, Math.floor(x0)), iy = Math.max(0, Math.floor(y0));
      const iw = Math.min(this.W - ix, Math.ceil(sw) + 2), ih = Math.min(this.H - iy, Math.ceil(sh) + 2);
      if (this.mid.width !== iw * n || this.mid.height !== ih * n) { this.mid.width = iw * n; this.mid.height = ih * n; }
      this.mg.imageSmoothingEnabled = false;
      this.mg.drawImage(this.buf, ix, iy, iw, ih, 0, 0, iw * n, ih * n);
      this.out.imageSmoothingEnabled = true;
      this.out.imageSmoothingQuality = 'high';
      this.view = { x0, y0, sw, sh };
      this.out.drawImage(this.mid, (x0 - ix) * n, (y0 - iy) * n, sw * n, sh * n, 0, 0, this.cv.width, this.cv.height);
    }

    emit(now, f) {
      for (const [id] of this.decor) {
        const a = ANIM[id];
        if (!a || SLOTS[id] == null) continue;
        const rows = ITEMS[id], x = this.AX + SLOTS[id], w = rows[0].length * K, top = -rows.length * K;
        const chance = (p) => Math.random() < p * f;
        if (a === 'steam' && chance(0.08)) this.spawn(x + w * (0.3 + Math.random() * 0.4), top - 1, (Math.random() - 0.5) * 0.15, -0.25, '#fff6f9', 2, 'puff');
        else if (a === 'smoke' && chance(0.06)) this.spawn(x + w * 0.72, top + 2, 0.1 + Math.random() * 0.1, -0.3, '#efe3ea', 3, 'puff');
        else if (a === 'notes' && chance(0.025)) this.spawn(x + w / 2, top - 2, (Math.random() - 0.5) * 0.3, -0.35, Math.random() < 0.5 ? C.r : C.k, 1, 'note');
        else if (a === 'flame' && chance(0.12)) this.spawn(x + w / 2 + (Math.random() - 0.5) * 8, top - 6, (Math.random() - 0.5) * 0.3, -0.5 - Math.random() * 0.4, Math.random() < 0.5 ? '#ffd34d' : C.R, 1, 'ember');
        else if (a === 'sparkle' && chance(0.03)) this.spawn(x + Math.random() * w, top + Math.random() * rows.length * K, 0, -0.1, Math.random() < 0.5 ? C.y : C.n, 1, 'spark');
        else if (a === 'drip' && chance(0.04)) this.spawn(x + w + 1, top + 6, 0.2, 0.2, C.s, 1, 'drop');
        else if (a === 'glow' && chance(0.02)) this.spawn(x + w / 2 + (Math.random() - 0.5) * w * 0.4, top + rows.length * K * 0.7, (Math.random() - 0.5) * 0.2, -0.15, C.y, 1, 'spark');
      }
      if (this.decor.has('wand') && Math.random() < 0.04 * f) { const x = this.AX + SLOTS.wand; this.spawn(x + 5 + (Math.random() - 0.5) * 12, -ITEMS.wand.length * K - 2 + (Math.random() - 0.5) * 8, 0, -0.1, POP[Math.floor(Math.random() * 4)], 1, 'spark'); }
    }

    sway(y, now) {
      if (this.mode !== 'pull' || !this.ph) return 0;
      const n = this.ph.name;
      if (n !== 'yank' && n !== 'settle' && n !== 'apex') return 0;
      const D = this.root.depth;
      const since = now - this.start - this.phases.slice(0, 5).reduce((s, p) => s + p[1], 0);
      const amp = 1.2 + 6 * Math.exp(-since / 900);
      return Math.round(Math.sin(now / 280) * amp * Math.pow(y / D, 1.3));
    }

    drawRoot(g, now, ghost) {
      const r = this.root, D = r.depth;
      const [main, side, hi] = ROOT_COL[this.tier];
      const sy = (y) => Math.round(y - this.dy - this.camY);
      const show = (y) => y <= this.reveal && (ghost ? y - this.dy > 0 : y - this.dy <= 0);
      g.globalAlpha = ghost ? 0.85 : 1;
      g.fillStyle = side;
      for (const br of r.hairs) for (const [x, y] of br) if (show(y)) g.fillRect(this.AX + x + this.sway(y, now), sy(y), 1, 1);
      g.fillStyle = main;
      for (const br of r.branches) for (const [x, y] of br) if (show(y)) g.fillRect(this.AX + x + this.sway(y, now), sy(y), 1, 1);
      for (let i = 0; i < r.main.length; i++) {
        const [x, y] = r.main[i];
        if (!show(y)) continue;
        const w = r.thick[i];
        const px = this.AX + x + this.sway(y, now) - Math.floor((w - 1) / 2);
        g.fillStyle = main; g.fillRect(px, sy(y), w, 1);
        if (w >= 3) { g.fillStyle = side; g.fillRect(px + w - 1, sy(y), 1, 1); g.fillStyle = hi; g.fillRect(px, sy(y), 1, 1); }
        else if (w === 2) { g.fillStyle = hi; g.fillRect(px, sy(y), 1, 1); }
      }
      if (ghost && this.mode === 'pull' && this.ph && this.ph.name === 'dive' && Math.floor(now / 90) % 2) {
        const tip = r.main[Math.min(r.main.length - 1, Math.floor(this.reveal))];
        g.fillStyle = C.y;
        g.fillRect(this.AX + tip[0] - 1, sy(tip[1]), 3, 1); g.fillRect(this.AX + tip[0], sy(tip[1]) - 1, 1, 3);
      }
      if (this.tier === 5 && !ghost && Math.floor(now / 160) % 2) {
        g.fillStyle = hi;
        for (let i = 1; i < r.main.length; i += 7) { const [x, y] = r.main[i]; if (y - this.dy <= 0) g.fillRect(this.AX + x + this.sway(y, now), sy(y), 1, 1); }
      }
      g.globalAlpha = 1;
    }

    drawAmbient(g, now, sy) {
      for (const x of this.trees) {
        const sway = Math.round(Math.sin(now / 1700 + x) * 0.6);
        drawRowsK(g, TREE, x - 14 + sway, sy(-TREE.length * K), K);
      }
      for (const x of this.bushes) drawRowsK(g, BUSH, x, sy(-BUSH.length * K), K);
      for (const fl of this.flowers) {
        const sway = Math.round(Math.sin(now / 900 + fl.ph) * 1.2);
        g.fillStyle = C.g; g.fillRect(fl.x, sy(-fl.h), 1, fl.h);
        g.fillStyle = fl.c; g.fillRect(fl.x - 1 + sway, sy(-fl.h - 2), 3, 2);
        g.fillStyle = C.y; g.fillRect(fl.x + sway, sy(-fl.h - 2), 1, 1);
      }
    }

    drawDecor(g, now, sy) {
      for (const [id, d] of this.decor) {
        const age = now - d.t0;
        const drop = age < 600 ? Math.round((1 - ease.bounce(Math.min(1, age / 600))) * 60) : 0;
        if (ITEMS[id] && SLOTS[id] != null) {
          const rows = ITEMS[id], a = ANIM[id];
          let x = this.AX + SLOTS[id], y = -rows.length * K - drop;
          const w = rows[0].length * K;
          if (x + w < 0 || x > this.W) continue;
          if (a === 'sway') x += Math.round(Math.sin(now / 800) * 1.5);
          if (d.poke && now - d.poke < 450 && !this.reduced) y -= Math.round(Math.sin(((now - d.poke) / 450) * Math.PI) * 5);
          drawRowsK(g, rows, x, sy(y), K);
          if (d.flashAt && now - d.flashAt < 160) { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x - 10, sy(y) - 10, w + 20, 24); }
          const ty = sy(y);
          if (a === 'glint') {
            const i = Math.floor(now / 90) % 30;
            if (i < rows.length) { const cols = [...rows[i]].flatMap((ch, j) => (ch === '.' ? [] : [j])), mid = rows[i].length / 2, c = cols.reduce((a2, b) => (Math.abs(b - mid) < Math.abs(a2 - mid) ? b : a2)); g.fillStyle = '#ffffff'; g.fillRect(x + c * K, ty + i * K, K, K); }
          }
          if (a === 'flash' && Math.floor(now / 100) % 34 === 0) { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x - 6, ty - 6, w + 12, 16); }
          if (a === 'flutter' && Math.floor(now / 400) % 2) { g.fillStyle = C.n; g.fillRect(x + K * 2, ty + K * 2 - 2, K * 2, 2); }
          if (a === 'flame') {
            const fl = Math.floor(now / 110) % 3;
            g.fillStyle = C.R; g.fillRect(x + 6, ty - 8 + fl, 6, 9 - fl);
            g.fillStyle = '#ffd34d'; g.fillRect(x + 7, ty - 6 + fl, 4, 6 - fl);
            g.fillStyle = '#fff3b0'; g.fillRect(x + 8, ty - 3, 2, 3);
          }
          if (a === 'glow' && id === 'tent' && Math.floor(now / 600) % 3) { g.fillStyle = 'rgba(255,224,138,.55)'; g.fillRect(x + 10, ty + 10, 6, 6); }
        } else if (id === 'balloon') {
          const bx = this.AX - 150 + Math.round(Math.sin(now / 2100) * 10), by = -Math.round(this.VH * 0.5) + Math.round(Math.sin(now / 1100) * 3) - drop;
          drawRowsK(g, BALLOON, bx, sy(by), K);
        } else if (id === 'kite') {
          const kx = this.AX + 120 + Math.round(Math.sin(now / 1300) * 8), ky = -Math.round(this.VH * 0.42) + Math.round(Math.sin(now / 900) * 4) - drop;
          const ax = this.AX + SPOTS.kite;
          g.fillStyle = C.k;
          const pts = [];
          for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([Math.round(ax + (kx + 9 - ax) * u), Math.min(-1, Math.round((ky + 18) * u + Math.sin(u * Math.PI) * 10))]); }
          line(g, pts, sy);
          const tail = [[kx + 9, ky + 17]];
          for (let i = 1; i <= 6; i++) tail.push([kx + 9 + Math.round(Math.sin(now / 200 + i) * 2), ky + 18 + i * 4]);
          g.fillStyle = C.k; line(g, tail, sy);
          for (let i = 1; i <= 6; i++) { g.fillStyle = i % 2 ? C.r : C.y; g.fillRect(tail[i][0] - 1, sy(tail[i][1]), 2, 2); }
          drawRowsK(g, ITEMS.kite, kx, sy(ky), K);
        } else if (id === 'lanterns') {
          const x0 = Math.max(0, this.AX + SPOTS.poles[0]), x1 = Math.min(this.W, this.AX + SPOTS.poles[1] + 1);
          g.fillStyle = C.B;
          for (const px of [x0, x1 - 1]) { g.fillRect(px, sy(-80 - drop), 1, 80 + drop); g.fillRect(px - 1, sy(-81 - drop), 3, 1); }
          for (let x = x0; x < x1; x++) {
            const u = (x - x0) / (x1 - x0), yy = -78 + Math.round(Math.sin(u * Math.PI) * 10) - drop;
            g.fillStyle = C.k; g.fillRect(x, sy(yy), 1, 1);
            if ((x - x0) % 22 === 11) {
              const sw = Math.round(Math.sin(now / 700 + x));
              g.fillStyle = C.R; g.fillRect(x - 2 + sw, sy(yy + 1), 5, 7);
              g.fillStyle = Math.floor(now / 400 + x) % 2 ? C.y : '#ffd34d'; g.fillRect(x + sw, sy(yy + 2), 1, 5);
            }
          }
        } else if (id === 'island') {
          const x = this.AX + SPOTS.island;
          if (x + 50 < 0 || x - 10 > this.W) continue;
          const y = -drop, wave = Math.floor(now / 500) % 2;
          g.fillStyle = '#7fb8e8'; g.fillRect(x - 10, sy(0), 60, 4);
          g.fillStyle = '#a9d8ff'; g.fillRect(x - 10, sy(0), 60, 1);
          g.fillStyle = C.n; for (let i = 0; i < 5; i++) g.fillRect(x - 8 + i * 12 + wave * 3, sy(1), 3, 1);
          g.fillStyle = C.Y; g.fillRect(x, sy(y - 3), 40, 3); g.fillRect(x + 6, sy(y - 5), 28, 2);
          g.fillStyle = C.B; g.fillRect(x + 24, sy(y - 17), 2, 12);
          g.fillStyle = C.g; g.fillRect(x + 18, sy(y - 19), 14, 2); g.fillRect(x + 16, sy(y - 17), 4, 2); g.fillRect(x + 30, sy(y - 17), 4, 2);
        }
      }
    }

    frame(now) {
      const dt = Math.min(50, now - this.last);
      this.last = now;
      const cur = this.mode === 'pull' ? this.phase(now) : null;
      if (cur && cur.name === 'stop') this.ph = cur;
      else this.update(now, dt);
      const g = this.g, cam = Math.round(this.camY), W = this.W, H = this.H;
      g.clearRect(0, 0, W, H);
      g.drawImage(this.world, 0, cam - this.TOP, W, H, 0, 0, W, H);
      const sy = (y) => Math.round(y - cam);

      for (let i = 0; i < 4; i++) {
        const cl = this.cloudAt(i, now), x = cl.x, y = sy(cl.y), w = cl.w;
        if (this.pudding && this.pudding[i]) {
          g.fillStyle = C.k; g.fillRect(x - 1, y - 5, w + 2, 9);
          g.fillStyle = '#fbe7a8'; g.fillRect(x, y - 1, w, 4);
          g.fillStyle = '#8a5f3e'; g.fillRect(x + 1, y - 4, w - 2, 3);
          g.fillStyle = '#5a3446'; g.fillRect(x + Math.round(w * 0.3), y + 1, 1, 1); g.fillRect(x + Math.round(w * 0.7), y + 1, 1, 1);
        } else {
          g.fillStyle = '#fff6f9';
          g.fillRect(x, y, w, 2); g.fillRect(x + 3, y - 2, w - 7, 2); g.fillRect(x - 2, y + 2, w + 4, 1);
        }
      }

      this.drawUnderground(g, now, sy);
      this.drawSky(g, now, sy);
      this.drawMoon(g, now, sy);
      this.drawScenery(g, now, sy);
      this.drawAmbient(g, now, sy);
      this.drawProps(g, now, sy);
      this.drawDecor(g, now, sy);
      this.drawGrass(g, now, sy);
      if (!this.reduced) this.drawWeather(g, now, sy, dt / 16.67);

      if (this.ring) {
        const age = now - this.ring.t0, p = age / 520;
        if (p >= 1) this.ring = null;
        else {
          const rad = Math.round(this.ring.max * ease.out(p));
          g.globalAlpha = 1 - p; g.fillStyle = C.n;
          for (let a = 0; a < 64; a++) { const th = (a / 64) * Math.PI * 2; g.fillRect(Math.round(this.holeX() + Math.cos(th) * rad), sy(Math.sin(th) * rad * 0.45), 2, 1); }
          g.globalAlpha = 1;
        }
      }

      if (this.root && this.dy > 0) {
        g.fillStyle = '#4a2e3a';
        const r = this.root;
        for (let i = 0; i < r.main.length; i++) {
          const [x, y] = r.main[i];
          if (y > this.dy) break;
          const w = r.thick[i];
          g.fillRect(this.AX + x - Math.floor((w - 1) / 2), sy(y), w, 1);
        }
        g.fillRect(this.holeX() - 3, sy(0), 7, 2);
      }
      if (this.root && this.reveal > 0) this.drawRoot(g, now, true);

      if (this.mode === 'pull' && this.tier === 5 && this.dy > 0) {
        const cx = this.holeX(), cy = sy(-this.dy * 0.55);
        g.globalAlpha = 0.18; g.fillStyle = C.y;
        for (let k = 0; k < 8; k++) {
          const th = now / 1400 + (k / 8) * Math.PI * 2;
          for (let d = 10; d < 90; d += 2) g.fillRect(Math.round(cx + Math.cos(th) * d), Math.round(cy + Math.sin(th) * d), 1 + Math.floor(d / 30), 1 + Math.floor(d / 30));
        }
        g.globalAlpha = 1;
      }

      const tug = this.mode === 'pull' && this.ph && (this.ph.name === 'tug' || this.ph.name === 'stop');
      const tugP = tug ? (this.ph.name === 'stop' ? 1 : this.ph.p) : 0;
      const jit = tug ? Math.round(Math.sin(now / 20) * (0.6 + tugP * (1.2 + this.tier * 0.3))) : 0;
      const ax0 = this.holeX();

      if (this.root && this.dy > 0) this.drawRoot(g, now, false);

      const bloomed = this.mode === 'pull' && this.bloomAt;
      if (bloomed) {
        const out = this.dy > 4;
        const since = now - (out && this.popAt ? this.popAt : this.bloomAt);
        const seq = out ? [1, 2, 3, 4, 4, 3] : [1, 2, 2, 1];
        const k = since < seq.length * 70 && !this.reduced ? seq[Math.floor(since / 70)] : out ? 3 : 1;
        const bob = out && since > 600 ? Math.round(Math.sin(now / 420)) : 0;
        const icon = ICON[KD.TIERS[this.tier].key];
        const px = ax0 + jit + this.sway(0, now) - 4 * k;
        const py = sy(-8 * k - this.dy + 2 + bob);
        g.fillStyle = C.k;
        for (let j = 0; j < icon.length; j++) for (let i = 0; i < icon[j].length; i++) if (icon[j][i] !== '.') g.fillRect(px + i * k - 1, py + j * k - 1, k + 2, k + 2);
        drawRowsK(g, icon, px, py, k);
      } else if (!(this.mode === 'snap' && this.fired.snap)) {
        const tx = ax0 - 3 + jit + (this.mode === 'pull' ? this.sway(0, now) : Math.round(Math.sin(now / 900) * 0.6));
        drawRows(g, TUFT, tx, sy(-6 - this.dy));
      } else {
        const s = this.snapState;
        drawRows(g, TUFT, Math.round(ax0 - 3 + s.tx), sy(-6 + s.ty));
      }

      let pyOff = 0, pxOff = 0;
      if (this.mode === 'idle') pyOff = Math.sin(now / 520) > 0.55 ? -1 : 0;
      if (tug) { pxOff = -1 - Math.round(tugP * 2) + (Math.floor(now / 50) % 2 ? -1 : 0); pyOff = Math.floor(now / 70) % 2 ? 1 : 0; }
      let pY = -11 - this.dy + pyOff;
      if (this.mode === 'snap' && this.fired.snap) { pxOff = -4; pY = -11 + (now - this.start < 700 ? -3 : 0); }
      const happy = this.mode === 'pull' && this.happyAt;
      if (happy && !this.reduced) { const h = (now - this.happyAt) % 900; pY -= h < 260 ? Math.round(Math.sin((h / 260) * Math.PI) * 3) : 0; }
      const blink = Math.floor(now / 140) % 26 === 0;
      let rows = happy ? PURIN_HAPPY : blink ? PURIN_BLINK : PURIN;
      if (this.purinPoke && now - this.purinPoke < 420 && !this.reduced) { pxOff += Math.round(Math.sin((now - this.purinPoke) / 35) * 2); rows = PURIN_HAPPY; }
      if (this.purinSpin && now - this.purinSpin < 720 && !this.reduced) { const st = now - this.purinSpin; pY -= Math.round(Math.sin((st / 720) * Math.PI) * 7); if (Math.floor(st / 90) % 2) rows = rows.map((r) => r.split('').reverse().join('')); }
      drawRows(g, rows, this.PX + pxOff + (this.dy > 0 ? 3 : 0), sy(pY));

      if (tug) {
        g.fillStyle = '#4a2e3a';
        const n = Math.floor(tugP * (2 + this.tier * 1.5));
        for (let i = 1; i <= n; i++) { g.fillRect(ax0 - 2 - i * 2, sy(0) + (i % 2), 2, 1); g.fillRect(ax0 + 2 + i * 2, sy(0) + ((i + 1) % 2), 2, 1); }
      }

      for (const p of this.particles) {
        const x = Math.round(p.x), y = sy(p.y);
        if (p.kind === 'spark') {
          if (Math.floor(p.life / 5) % 2) continue;
          g.fillStyle = p.c; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
          continue;
        }
        if (p.kind === 'fw') { g.globalAlpha = Math.max(0, 1 - p.life / 60); g.fillStyle = p.c; g.fillRect(x, y, 1, 1); g.globalAlpha = 1; continue; }
        if (p.kind === 'puff') { g.globalAlpha = Math.max(0, 0.85 - p.life / 80); g.fillStyle = p.c; const sz = p.size + Math.floor(p.life / 25); g.fillRect(x, y, sz, sz); g.globalAlpha = 1; continue; }
        if (p.kind === 'streak') { g.globalAlpha = Math.max(0, 1 - p.life / 30); g.fillStyle = p.c; g.fillRect(x, y, 2, 1); g.globalAlpha = 1; continue; }
        if (p.kind === 'ember') { g.globalAlpha = Math.max(0, 1 - p.life / 36); g.fillStyle = p.c; g.fillRect(x, y, 1, 1); g.globalAlpha = 1; continue; }
        if (p.kind === 'heart') { g.globalAlpha = Math.max(0, 1 - p.life / 80); g.fillStyle = p.c; g.fillRect(x, y, 2, 1); g.fillRect(x + 3, y, 2, 1); g.fillRect(x, y + 1, 5, 1); g.fillRect(x + 1, y + 2, 3, 1); g.fillRect(x + 2, y + 3, 1, 1); g.globalAlpha = 1; continue; }
        if (p.kind === 'note') { g.globalAlpha = Math.max(0, 1 - p.life / 80); g.fillStyle = p.c; g.fillRect(x, y + 3, 2, 2); g.fillRect(x + 1, y, 1, 3); g.fillRect(x + 2, y, 1, 1); g.globalAlpha = 1; continue; }
        g.globalAlpha = p.landed > 80 ? Math.max(0, 1 - (p.landed - 80) / 40) : 1;
        g.fillStyle = p.c;
        if (p.kind === 'blade') g.fillRect(x, y, 1, 2);
        else g.fillRect(x, y, p.size, p.size);
      }
      g.globalAlpha = 1;
      if (this.flash > 0.02) { g.fillStyle = `rgba(255,246,249,${this.flash})`; g.fillRect(0, 0, W, H); }
      this.blit(now);
    }
  }

  KD.Scene = Scene;
  KD.SCENE_ART = { K, SLOTS, SPOTS, ANIM, BALLOON, BURIED, FISH, PLANE };
})(globalThis);
