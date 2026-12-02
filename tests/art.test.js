const test = require('node:test');
const assert = require('node:assert/strict');
const { SPR, SCENE_ART, KD, rowPixels, rectPixels, components, box, scene, paint, AX, xy } = require('./art-harness.js');

const TIMES = Array.from({ length: 40 }, (_, i) => i * 613);
const WATER = ['#a9d8ff', '#7fb8e8', '#5f8fc4'];

const SHEETS = {
  ICON: [SPR.ICON, { stands: false }],
  ITEMS: [SPR.ITEMS, { stands: true }],
  PROPS: [SPR.PROPS, { stands: true }],
  BURIED: [SCENE_ART.BURIED, { stands: false }],
};
const SINGLES = {
  PURIN: [SPR.PURIN, false], PURIN_BLINK: [SPR.PURIN_BLINK, false], PURIN_HAPPY: [SPR.PURIN_HAPPY, false],
  TREE: [SPR.TREE, true], BUSH: [SPR.BUSH, true], TUFT: [SPR.TUFT, true],
  MOON: [SPR.MOON, false], CLOUD: [SPR.CLOUD, false], BALLOON: [SCENE_ART.BALLOON, false], FISH: [SCENE_ART.FISH, false], PLANE: [SCENE_ART.PLANE, false],
};
const LOOSE = {
  'ICON.golden': [4, 'three sparkle pixels twinkle around the golden root'],
  'ITEMS.kite': [1, 'drawn in the sky on its string, not on the ground'],
};
const FLYING = new Set(['ITEMS.kite']);

function allSprites() {
  const out = [];
  for (const [set, [sheet, opt]] of Object.entries(SHEETS)) for (const [k, rows] of Object.entries(sheet)) out.push({ name: `${set}.${k}`, rows, stands: opt.stands && !FLYING.has(`${set}.${k}`) });
  for (const [k, [rows, stands]] of Object.entries(SINGLES)) out.push({ name: k, rows, stands });
  return out;
}

const touchesGround = (comp) => comp.some((k) => xy(k)[1] >= -1);
const describe = (comps) => comps.map((c) => JSON.stringify(box(c))).join(' ');

test('every sprite is one connected piece unless a reason is written down', () => {
  for (const { name, rows } of allSprites()) {
    const n = components(rowPixels(rows)).length;
    const [want, why] = LOOSE[name] || [1];
    assert.equal(n, want, `${name} has ${n} separate pieces${why ? ` (allowed ${want}: ${why})` : ''}`);
  }
});

test('every sprite that stands on the ground has pixels in its bottom row and no empty rows', () => {
  for (const { name, rows, stands } of allSprites()) {
    const width = rows[0].length;
    assert.ok(rows.every((r) => r.length === width), `${name} rows are not all ${width} wide`);
    if (!stands) continue;
    assert.match(rows[rows.length - 1], /[^.]/, `${name} floats: its bottom row is empty`);
    rows.forEach((r, i) => assert.match(r, /[^.]/, `${name} row ${i} is empty, so the top part floats`));
  }
});

test('every sprite sheet entry has a rule here, so new art cannot ship untested', () => {
  const sheetKeys = [SPR.ICON, SPR.ITEMS, SPR.PROPS, SCENE_ART.BURIED].map((s) => Object.keys(s).length).reduce((a, b) => a + b);
  assert.equal(allSprites().length, sheetKeys + Object.keys(SINGLES).length);
  for (const id of Object.keys(SCENE_ART.SLOTS)) assert.ok(SPR.ITEMS[id], `slot ${id} has no sprite`);
  for (const u of KD.UNLOCKS) assert.ok(SPR.ITEMS[u.id] || ['balloon', 'lanterns', 'island', 'fireworks'].includes(u.id), `unlock ${u.id} has no art rule`);
  for (const id of KD.PROP_POOL) assert.ok(SPR.PROPS[id], `prop ${id} has no sprite`);
  for (const id of Object.keys(LOOSE)) assert.ok(allSprites().some((s) => s.name === id), `stale exception ${id}`);
});

test('every panorama place is joined to the ground and its water sits in the ground', () => {
  const GY = SPR.GY;
  assert.equal(new Set(SPR.PLACES.map((p) => p.id)).size, SPR.PLACES.length);
  for (const place of SPR.PLACES) {
    const art = rectPixels(place.draw());
    for (const k of art.keys()) { const [x] = xy(k); assert.ok(x >= 0 && x < place.w, `${place.id} draws outside its ${place.w}px width at ${k}`); }
    const withGround = new Map(art);
    for (let x = -1; x <= place.w; x++) withGround.set(`${x},${GY}`, 'ground');
    const loose = components(withGround).filter((c) => !c.includes(`0,${GY}`));
    assert.equal(loose.length, 0, `${place.id} has floating parts: ${describe(loose)}`);
    for (const [k, col] of art) {
      if (col !== place.water) continue;
      const [x, y] = xy(k);
      assert.ok(y >= GY, `${place.id} water at ${k} sits above the ground line`);
      for (const dx of [-1, 1]) {
        let n = x + dx;
        while (art.get(`${n},${y}`) === place.water) n += dx;
        assert.ok(n >= 0 && n < place.w, `${place.id} water row ${y} spills out of the place`);
      }
    }
  }
});

function grounded(name, px, { water = false } = {}) {
  assert.ok(px.size > 0, `${name} drew nothing`);
  const loose = components(px).filter((c) => !touchesGround(c));
  assert.equal(loose.length, 0, `${name} has parts in the air: ${describe(loose)}`);
  for (const [k, col] of px) {
    const below = xy(k)[1] >= 0, wet = water && (WATER.includes(col) || (below && col === SPR.C.n));
    if (wet) assert.ok(below, `${name} has water above the ground at ${k}`);
    else assert.ok(!below, `${name} pokes into the soil at ${k}`);
  }
}

test('the daily set pieces stand on the ground in every frame', () => {
  for (const piece of KD.SET_PIECES) for (const side of [-1, 1]) for (const now of TIMES) {
    const s = scene({ daily: { piece, side, props: [] } });
    grounded(`${piece} (side ${side}, t=${now})`, paint((g, sy) => s.drawScenery(g, now, sy)), { water: piece === 'bridge' });
  }
});

test('the rainbow meets the ground and sky balloons each keep their string', () => {
  const rb = scene({ daily: { piece: 'none', side: 1, props: [], rainbow: true } });
  grounded('rainbow', paint((g, sy) => rb.drawScenery(g, 0, sy)));
  for (const now of TIMES) {
    const s = scene({ daily: { piece: 'none', side: 1, props: [], balloons: true } });
    const px = paint((g, sy) => s.drawScenery(g, now, sy));
    const strings = [...px].filter(([, c]) => c === SPR.C.k).length;
    assert.equal(strings, 24, `sky balloons at t=${now} lost string pixels`);
    for (const comp of components(px)) {
      const cols = new Set(comp.map((k) => px.get(k)));
      assert.ok(cols.has(SPR.C.k) && cols.size > 1, `a sky balloon at t=${now} is a loose ${cols.has(SPR.C.k) ? 'string' : 'balloon'}`);
    }
  }
});

test('daily props stand on the ground in every frame', () => {
  for (const id of KD.PROP_POOL) for (const now of TIMES) {
    const s = scene({ daily: { piece: 'none', side: 1, props: [id] } });
    const px = paint((g, sy) => s.drawProps(g, now, sy));
    grounded(`${id} t=${now}`, px);
    assert.equal(components(px).length, 1, `${id} t=${now} breaks into pieces`);
  }
});

test('every unlock is grounded or tied down in every frame', () => {
  const sky = { balloon: 'the pudding balloon flies; its basket hangs from ropes', fireworks: 'fireworks are sky particles' };
  for (const u of KD.UNLOCKS) for (const now of TIMES) {
    const s = scene();
    s.decor.set(u.id, { t0: -1e9 });
    const px = paint((g, sy) => s.drawDecor(g, now, sy));
    if (sky[u.id]) { assert.ok(components(px).length <= 1, `${u.id} breaks apart (${sky[u.id]})`); continue; }
    grounded(`${u.id} t=${now}`, px, { water: u.id === 'island' });
    assert.equal(components(px).length, 1, `${u.id} t=${now} has ${components(px).length} separate pieces`);
  }
});

test('trees, bushes and flowers stand on the ground in every frame', () => {
  for (const now of TIMES) {
    const s = scene({ trees: [AX], bushes: [AX + 40], flowers: [2, 3, 4, 5].map((h, i) => ({ x: AX + 80 + i * 6, h, c: '#ff8fb8', ph: i })) });
    grounded(`ambient t=${now}`, paint((g, sy) => s.drawAmbient(g, now, sy)));
  }
});

test('no two things stand in the same spot or draw over each other', () => {
  const now = 0;
  const objs = [];
  const add = (name, layer, fn, thin) => objs.push({ name, layer, thin, px: paint(fn) });
  for (const t of SCENE_ART.SPOTS.trees) add(`tree ${t}`, 'back', (g, sy) => scene({ trees: [AX + t] }).drawAmbient(g, now, sy));
  for (const piece of KD.SET_PIECES) for (const side of [-1, 1]) add(`${piece} ${side}`, 'piece', (g, sy) => scene({ daily: { piece, side, props: [] } }).drawScenery(g, now, sy));
  for (const id of KD.PROP_POOL) SCENE_ART.SPOTS.props.forEach((_, i) => add(`${id} @${i}`, 'prop' + i, (g, sy) => {
    const s = scene({ daily: { piece: 'none', side: 1, props: Array(6).fill(id) } });
    const spot = s.propSpots()[i];
    s.propSpots = () => [spot];
    s.drawProps(g, now, sy);
  }));
  for (const u of KD.UNLOCKS) add(u.id, 'item', (g, sy) => { const s = scene(); s.decor.set(u.id, { t0: -1e9 }); s.drawDecor(g, now, sy); }, u.id === 'kite' || u.id === 'lanterns');
  const foot = (o) => [...o.px.keys()].map(xy).filter(([, y]) => y === -1 || y === -2).map(([x]) => x);
  const near = (a, b) => {
    const pa = a.thin || b.thin ? foot(a).map((x) => `${x},-1`) : [...a.px.keys()];
    const pb = new Set(a.thin || b.thin ? foot(b).map((x) => `${x},-1`) : b.px.keys());
    return pa.some((k) => { const [x, y] = xy(k); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (pb.has(`${x + dx},${y + dy}`)) return true; return false; });
  };
  const together = (a, b) => {
    if (a.layer === b.layer && a.layer !== 'item') return false;
    if (a.layer === 'back' || b.layer === 'back') return (a.layer === 'back' || a.layer === 'piece') && (b.layer === 'back' || b.layer === 'piece');
    return true;
  };
  const clashes = [];
  for (let i = 0; i < objs.length; i++) for (let j = i + 1; j < objs.length; j++) {
    const a = objs[i], b = objs[j];
    if (together(a, b) && near(a, b)) clashes.push(`${a.name} / ${b.name}`);
  }
  assert.deepEqual(clashes, []);
});

test('every daily scene uses only listed set pieces and props', () => {
  for (let d = 0; d < 400; d++) {
    const sc = KD.dailyScene(d);
    assert.ok(KD.SET_PIECES.includes(sc.piece));
    assert.ok(sc.props.length <= SCENE_ART.SPOTS.props.length);
    for (const id of sc.props) assert.ok(KD.PROP_POOL.includes(id));
  }
});
