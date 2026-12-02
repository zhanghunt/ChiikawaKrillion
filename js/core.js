(function (root) {
  const TIERS = [
    { key: 'dirt', name: 'Just dirt', pts: 10, depth: [5, 8], layer: 'Grass roots', color: '#a0715a', emoji: '🟫',
      line: 'Everyone pulled this one. A tiny root, right at the surface.' },
    { key: 'sprout', name: 'Sprout', pts: 15, depth: [14, 20], layer: 'Topsoil', color: '#3f9e7f', emoji: '🌱',
      line: 'A common pick, but it held on for a second.' },
    { key: 'clover', name: 'Clover', pts: 30, depth: [32, 40], layer: 'Pebbles', color: '#4fb594', emoji: '🍀',
      line: 'A solid answer with a root down into the pebbles.' },
    { key: 'dandelion', name: 'Dandelion', pts: 60, depth: [62, 74], layer: 'Clay', color: '#e3a91c', emoji: '🌼',
      line: 'Uncommon. A long taproot pulled from the clay.' },
    { key: 'daikon', name: 'Daikon', pts: 85, depth: [100, 115], layer: 'Deep clay', color: '#9d86f0', emoji: '🥕',
      line: 'A real fan pick. A big white root from deep clay.' },
    { key: 'golden', name: 'Golden root', pts: 100, depth: [300, 340], layer: 'Bedrock', color: '#e85d8f', emoji: '🌟',
      line: 'Almost nobody knows this one. Pulled up from bedrock!' },
  ];
  const TIER_INDEX = Object.fromEntries(TIERS.map((t, i) => [t.key, i]));
  const TIME_LIMIT = 25;
  const PER_DAY = 7;
  const MAX_DAY_SCORE = PER_DAY * TIERS[TIERS.length - 1].pts;
  const EPOCH = Date.UTC(2026, 11, 1);
  const ROOT_MAX_X = 36;
  const STOP = new Set(['the', 'a', 'an', 'i', 'idk', 'dunno', 'answer', 'pass', 'skip', 'yes', 'no', 'um', 'uh', 'hmm', 'lol', 'none', 'nothing', 'something', 'anything', 'it', 'is', 'of', 'and', 'or']);

  function norm(s) {
    return String(s)
      .normalize('NFKD').replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/['’`]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .split(' ')
      .filter((w, i) => w && w !== 'san' && !(i === 0 && (w === 'the' || w === 'a' || w === 'an')))
      .join(' ');
  }
  const compact = (n) => n.replace(/ /g, '');
  const single = (w) => {
    if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
    if (w.length > 4 && /(ch|sh|x|z|ss)es$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
    return w;
  };
  const loose = (n) => n.split(' ').map(single).join('');
  const sortedCompact = (n) => n.split(' ').sort().join('');

  function lev(a, b, max = Infinity) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let best = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  function fuzzyAllowance(len) {
    if (len >= 8) return 2;
    if (len >= 4) return 1;
    return 0;
  }

  function buildQuestion(raw) {
    const answers = [];
    for (const t of TIERS) {
      const v = raw.a[t.key];
      if (!v) continue;
      for (const entry of [].concat(v)) {
        const parts = entry.split('|');
        const aliases = parts.map((p) => {
          const n = norm(p);
          return { t: p.trim(), n, c: compact(n), s: sortedCompact(n), l: loose(n) };
        }).filter((a) => a.n);
        answers.push({ display: parts[0], tier: TIER_INDEX[t.key], aliases });
      }
    }
    return { q: raw.q, answers };
  }

  function matchAnswer(question, input) {
    const n = norm(input);
    if (!n || STOP.has(n)) return { ok: false, reason: 'stop', word: String(input).trim() };
    const c = compact(n), s = sortedCompact(n), l = loose(n);
    for (const ans of question.answers) {
      for (const al of ans.aliases) if (al.c === c || al.s === s) return { ok: true, answer: ans, how: 'exact' };
    }
    for (const ans of question.answers) {
      for (const al of ans.aliases) if (al.l === l) return { ok: true, answer: ans, how: 'plural' };
    }
    const padded = ' ' + n + ' ';
    let best = null, bestLen = 0;
    for (const ans of question.answers) {
      for (const al of ans.aliases) {
        if (al.c.length >= 2 && al.c.length > bestLen && padded.includes(' ' + al.n + ' ')) { best = ans; bestLen = al.c.length; }
      }
    }
    if (best) return { ok: true, answer: best, how: 'contains' };
    if (c.length >= 4) {
      let bestD = Infinity, bestAns = null, bestAl = null;
      for (const ans of question.answers) {
        for (const al of ans.aliases) {
          const allow = fuzzyAllowance(al.c.length);
          if (!allow) continue;
          const d = lev(c, al.c, allow);
          if (d <= allow && d < bestD) { bestD = d; bestAns = ans; bestAl = al; }
        }
      }
      if (bestAns) return { ok: false, reason: 'suggest', answer: bestAns, text: bestAl.t[0].toUpperCase() + bestAl.t.slice(1) };
    }
    return { ok: false, reason: 'unlisted' };
  }

  function dayNumber(date = new Date()) {
    const local = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    return Math.floor((local - EPOCH) / 86400000) + 1;
  }
  const setIndex = (dayNo, total = PER_DAY) => (((dayNo - 1) % total) + total) % total;

  function hash(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clampX = (x) => Math.max(-ROOT_MAX_X, Math.min(ROOT_MAX_X, x));

  function generateRoot(seed, tier) {
    const r = rng(hash(String(seed)));
    const [lo, hi] = TIERS[tier].depth;
    const depth = lo + Math.floor(r() * (hi - lo + 1));
    const main = [];
    let x = 0, vx = 0;
    for (let y = 0; y <= depth; y++) {
      vx = (vx + (r() - 0.5) * 0.9) * 0.82;
      x = clampX(x + vx);
      main.push([Math.round(x), y]);
    }
    const branches = [];
    const count = tier * 2 + 1 + Math.floor(r() * (tier + 1));
    for (let i = 0; i < count; i++) {
      const at = 1 + Math.floor(r() * Math.max(1, depth - 2));
      const [sx, sy] = main[at];
      const dir = r() < 0.5 ? -1 : 1;
      const len = 3 + Math.floor(r() * (3 + tier * 3));
      const pts = [];
      let bx = sx, by = sy;
      for (let k = 0; k < len; k++) {
        if (r() < 0.78) bx = clampX(bx + dir);
        if (r() < 0.6) by = Math.min(depth, by + 1);
        if (r() < 0.12) by = Math.max(1, by - 1);
        pts.push([bx, by]);
      }
      branches.push(pts);
    }
    const hairs = [];
    const hairCount = Math.round(branches.reduce((s, b) => s + b.length, 0) * 0.25);
    for (let i = 0; i < hairCount; i++) {
      const br = branches[Math.floor(r() * branches.length)];
      let [hx, hy] = br[Math.floor(r() * br.length)];
      const dir = r() < 0.5 ? -1 : 1;
      const len = 1 + Math.floor(r() * 3);
      const pts = [];
      for (let k = 0; k < len; k++) {
        hx = clampX(hx + (r() < 0.6 ? dir : 0));
        hy = Math.min(depth, hy + (r() < 0.7 ? 1 : 0));
        pts.push([hx, hy]);
      }
      hairs.push(pts);
    }
    const PROFILE = [[1, 0], [2, 0.3], [2, 0.45], [3, 0.6], [5, 0.55], [4, 0.7]];
    const [top, reach] = PROFILE[tier];
    const thick = main.map(([, y]) => {
      const f = y / depth;
      if (f >= reach) return 1;
      return Math.max(1, Math.round(top - (top - 1) * (f / reach)));
    });
    return { depth, main, branches, hairs, thick };
  }

  function effects(tier) {
    return {
      particles: 18 + tier * 34,
      shake: [1, 2, 4, 7, 10, 14][tier],
      hitStop: 40 + tier * 30,
      tugMs: 380 + tier * 190,
      chunkChance: 0.08 + tier * 0.12,
      punch: [0, 0.01, 0.025, 0.045, 0.07, 0.1][tier],
      ring: [0, 0, 26, 40, 58, 80][tier],
      slowmo: [1, 1, 1, 0.5, 0.35, 0.22][tier],
    };
  }

  const UNLOCKS = [
    { at: 10, id: 'basket', name: 'Harvest basket', nod: 'for all that weeding' },
    { at: 25, id: 'sickle', name: 'Weeding sickle', nod: 'the weeding exam' },
    { at: 40, id: 'mushrooms', name: 'Forest mushrooms', nod: 'a walk in the woods' },
    { at: 60, id: 'board', name: 'Job board', nod: 'the daily jobs' },
    { at: 80, id: 'ramen', name: 'Ramen bowl', nod: 'a bowl from Rou' },
    { at: 105, id: 'house', name: 'Little house', nod: 'a cozy home' },
    { at: 130, id: 'can', name: 'Watering can', nod: 'keeping the patch green' },
    { at: 160, id: 'line', name: 'Pajama line', nod: 'handmade pajamas' },
    { at: 190, id: 'lemons', name: 'Lemon crate', nod: 'the lemon factory' },
    { at: 225, id: 'guitar', name: 'Little guitar', nod: 'a song by the fire' },
    { at: 260, id: 'bento', name: 'Bento box', nod: 'lunch after work' },
    { at: 300, id: 'books', name: 'Book stack', nod: 'the used bookstore' },
    { at: 340, id: 'wand', name: 'Magic wand', nod: 'a magical girl outfit' },
    { at: 380, id: 'kite', name: 'Kite', nod: 'a windy day off' },
    { at: 420, id: 'camera', name: 'Camera', nod: 'snapshots of friends' },
    { at: 440, id: 'balloon', name: 'Pudding balloon', nod: 'Purin, but sky-sized' },
    { at: 460, id: 'tent', name: 'Tent', nod: 'a night of camping' },
    { at: 500, id: 'campfire', name: 'Campfire', nod: 'warm hands after a hunt' },
    { at: 540, id: 'sword', name: 'Hunter sword', nod: 'the top hunter' },
    { at: 580, id: 'cave', name: 'Cozy cave', nod: 'a home in the hill' },
    { at: 620, id: 'lanterns', name: 'Lantern string', nod: 'a festival night' },
    { at: 660, id: 'island', name: 'Far island', nod: 'the mermaid island' },
    { at: 700, id: 'fireworks', name: 'Fireworks', nod: 'a perfect patch' },
  ];
  const unlockedAt = (pts) => UNLOCKS.filter((u) => pts >= u.at);

  const SET_PIECES = ['windmill', 'cherry', 'bridge', 'lighthouse'];
  const PROP_POOL = ['mailbox', 'scarecrow', 'wheelbarrow', 'blanket', 'lantern', 'chimes'];
  function dailyScene(dayNo) {
    const r = rng(hash('scene-' + dayNo));
    const piece = SET_PIECES[Math.floor(r() * SET_PIECES.length)];
    const side = r() < 0.5 ? -1 : 1;
    const count = 4 + Math.floor(r() * 3);
    const pool = PROP_POOL.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return { piece, side, props: pool.slice(0, count), rainbow: r() < 0.18, balloons: r() < 0.18 };
  }

  function score(results) {
    return results.reduce((s, r) => s + (r && r.tier != null ? TIERS[r.tier].pts : 0), 0);
  }

  function shareText(dayNo, results) {
    const total = score(results);
    const row = results.map((r) => (r && r.tier != null ? TIERS[r.tier].emoji : '▫️')).join('');
    return `Kusa Daily No.${String(dayNo).padStart(3, '0')} · ${total}/${MAX_DAY_SCORE}\n${row}`;
  }

  const api = { TIERS, TIER_INDEX, TIME_LIMIT, PER_DAY, MAX_DAY_SCORE, EPOCH, ROOT_MAX_X, STOP, norm, lev, buildQuestion, matchAnswer, dayNumber, setIndex, hash, rng, generateRoot, effects, score, shareText, UNLOCKS, unlockedAt, SET_PIECES, PROP_POOL, dailyScene };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KD = Object.assign(root.KD || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
