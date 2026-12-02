const test = require('node:test');
const assert = require('node:assert/strict');
const KD = require('../js/core.js');
const DAYS = require('../js/questions.js');

const ALL = DAYS.flat().map(KD.buildQuestion);

test('there is a full month of 7-question days with no repeated questions', () => {
  assert.ok(DAYS.length >= 30, `${DAYS.length} days`);
  for (const day of DAYS) assert.equal(day.length, KD.PER_DAY);
  assert.equal(ALL.length, DAYS.length * 7);
  const texts = ALL.map((q) => q.q.toLowerCase());
  assert.equal(new Set(texts).size, texts.length, 'no question text repeats');
});

test('tiers use Krillion point levels and a perfect day is 700', () => {
  assert.deepEqual(KD.TIERS.map((t) => t.pts), [10, 15, 30, 60, 85, 100]);
  assert.deepEqual(KD.TIERS.map((t) => t.name), ['Just dirt', 'Sprout', 'Clover', 'Dandelion', 'Daikon', 'Golden root']);
  assert.equal(KD.MAX_DAY_SCORE, 700);
  assert.equal(KD.TIME_LIMIT, 25);
});

test('every question has exactly one golden root', () => {
  for (const raw of DAYS.flat()) {
    assert.equal(typeof raw.a.golden, 'string', raw.q);
    const q = KD.buildQuestion(raw);
    assert.equal(q.answers.filter((a) => a.tier === 5).length, 1, raw.q);
  }
});

test('every question is easy to score on: 4+ answers and a dirt or sprout answer', () => {
  for (const q of ALL) {
    assert.ok(q.answers.length >= 4, `${q.q} has ${q.answers.length}`);
    assert.ok(q.answers.filter((a) => a.tier <= 2).length >= 2, `${q.q} needs at least two easy answers`);
    assert.ok(q.answers.some((a) => a.tier <= 1), q.q);
  }
});

test('no alias belongs to two answers in the same question', () => {
  for (const q of ALL) {
    const seen = new Map();
    for (const ans of q.answers) {
      for (const al of ans.aliases) {
        for (const key of ['c:' + al.c, 's:' + al.s, 'l:' + al.l]) {
          const owner = seen.get(key);
          assert.ok(!owner || owner === ans, `${q.q}: "${al.n}" used by "${owner && owner.display}" and "${ans.display}"`);
          seen.set(key, ans);
        }
      }
    }
  }
});

test('every alias and display name matches its own answer', () => {
  let n = 0;
  for (const q of ALL) {
    for (const ans of q.answers) {
      for (const al of ans.aliases) {
        const m = KD.matchAnswer(q, al.n);
        assert.ok(m.ok && m.answer === ans, `${q.q}: "${al.n}"`);
        n++;
      }
    }
  }
  assert.ok(n > 600, `only ${n} aliases`);
});

test('single-letter typos get a "did you mean" for the right answer at least 97% of the time', () => {
  let total = 0, right = 0;
  for (const q of ALL) {
    for (const ans of q.answers) {
      for (const al of ans.aliases) {
        if (al.c.length < 5) continue;
        for (let i = 0; i < al.c.length; i++) {
          const typo = al.c.slice(0, i) + al.c.slice(i + 1);
          const m = KD.matchAnswer(q, typo);
          total++;
          if ((m.ok || m.reason === 'suggest') && m.answer.tier === ans.tier) right++;
        }
      }
    }
  }
  const rate = right / total;
  assert.ok(total > 3000, `only ${total} typos tested`);
  assert.ok(rate >= 0.97, `typo accuracy ${(rate * 100).toFixed(1)}%`);
});

test('random junk is rejected at least 99.5% of the time', () => {
  const r = KD.rng(42);
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  let total = 0, accepted = 0;
  for (const q of ALL) {
    for (let i = 0; i < 400; i++) {
      const len = 4 + Math.floor(r() * 9);
      let s = '';
      for (let k = 0; k < len; k++) s += letters[Math.floor(r() * 26)];
      total++;
      const m = KD.matchAnswer(q, s);
      if (m.ok || m.reason === 'suggest') accepted++;
    }
  }
  assert.ok(accepted / total <= 0.005, `${accepted} of ${total} junk answers accepted`);
});

test('off-topic answers are rejected everywhere', () => {
  const offTopic = ['pikachu', 'sasuke', 'spongebob', 'quesadilla', 'giraffe', 'kangaroo', 'toyota', 'basketball', 'minecraft', 'tuesday'];
  for (const q of ALL) for (const w of offTopic) assert.equal(KD.matchAnswer(q, w).ok, false, `${q.q} took "${w}"`);
});

test('plurals and possessives are accepted without a prompt', () => {
  const find = (start) => ALL.find((x) => x.q.startsWith(start));
  const place = find('Name a place in the Chiikawa world');
  for (const [typed, want] of [["Chiikawa's house", "Chiikawa's house"], ['chiikawas house', "Chiikawa's house"], ['Hachiwares cave', "Hachiware's cave"], ['caves', "Hachiware's cave"]]) {
    const m = KD.matchAnswer(place, typed);
    assert.ok(m.ok, typed);
    assert.equal(m.answer.display, want, typed);
  }
  const item = find('Name an item a character carries');
  assert.equal(KD.matchAnswer(item, 'guitars').answer.display, 'Guitar');
  assert.equal(KD.matchAnswer(item, 'swords').answer.display, "Rakko's sword");
  const monsters = find('Name a monster or enemy');
  assert.equal(KD.matchAnswer(monsters, 'goblin').answer.display, 'Goblins');
  assert.equal(KD.matchAnswer(monsters, 'the witches').ok, true);
});

test('filler words get the try-again message', () => {
  for (const w of ['the', '  The ', 'idk', '', '???']) {
    const m = KD.matchAnswer(ALL[0], w);
    assert.equal(m.ok, false);
    assert.equal(m.reason, 'stop', JSON.stringify(w));
  }
});

test('matching ignores case, accents, punctuation, word order and "-san"', () => {
  const q = ALL[0];
  const name = (s) => KD.matchAnswer(q, s).answer && KD.matchAnswer(q, s).answer.display;
  assert.equal(name('HACHIWARE!!'), 'Hachiware');
  assert.equal(name('Kuri-Manjū'), 'Kurimanju');
  assert.equal(name('pochette no yoroi-san'), 'Pochette no Yoroi-san');
  assert.equal(name('Rōdō no Yoroi San'), 'Rōdō no Yoroi-san');
  assert.equal(name('it is rakko'), 'Rakko');
  const co = ALL.find((x) => x.q.startsWith('Name a company'));
  assert.equal(KD.matchAnswer(co, 'Kobo Doga').answer.display, 'Doga Kobo');
});

test('root depth strictly separates tiers', () => {
  const stats = KD.TIERS.map((_, t) => {
    const depths = [], branches = [], pixels = [];
    for (let i = 0; i < 500; i++) {
      const root = KD.generateRoot(`seed-${t}-${i}`, t);
      depths.push(root.depth);
      branches.push(root.branches.length);
      pixels.push(root.main.length + root.branches.reduce((s, b) => s + b.length, 0));
      for (const [x, y] of root.main.concat(root.branches.flat())) {
        assert.ok(Math.abs(x) <= KD.ROOT_MAX_X, `x=${x}`);
        assert.ok(y >= 0 && y <= root.depth, `y=${y} depth=${root.depth}`);
      }
      assert.equal(root.main.length, root.depth + 1);
    }
    const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
    return { min: Math.min(...depths), max: Math.max(...depths), branches: mean(branches), pixels: mean(pixels) };
  });
  for (let t = 0; t < stats.length; t++) {
    const [lo, hi] = KD.TIERS[t].depth;
    assert.ok(stats[t].min >= lo && stats[t].max <= hi, `tier ${t}`);
    if (t > 0) {
      assert.ok(stats[t].min > stats[t - 1].max, `tier ${t} overlaps tier ${t - 1}`);
      assert.ok(stats[t].branches > stats[t - 1].branches, `tier ${t} branches`);
      assert.ok(stats[t].pixels > stats[t - 1].pixels * 1.3, `tier ${t} root size`);
    }
  }
});

test('a golden root goes far deeper than anything else', () => {
  const [, daikonMax] = KD.TIERS[4].depth;
  const [goldenMin] = KD.TIERS[5].depth;
  assert.ok(goldenMin >= daikonMax * 2.5, `golden ${goldenMin} vs daikon ${daikonMax}`);
  const gap = (t) => KD.TIERS[t].depth[0] / KD.TIERS[t - 1].depth[1];
  for (let t = 1; t < 5; t++) assert.ok(gap(5) > gap(t), 'the jump to golden is the biggest jump');
});

test('roots are wiry, not straight lines', () => {
  let bent = 0;
  for (let i = 0; i < 300; i++) {
    const root = KD.generateRoot(`wiry-${i}`, 3);
    const xs = new Set(root.main.map(([x]) => x));
    if (xs.size >= 3) bent++;
  }
  assert.ok(bent / 300 >= 0.9, `${bent}/300 dandelion roots wander`);
});

test('side roots are thinner than the main root', () => {
  for (let t = 2; t < KD.TIERS.length; t++) {
    let mainTop = 0;
    for (let i = 0; i < 200; i++) {
      const root = KD.generateRoot(`thin-${t}-${i}`, t);
      mainTop += root.thick[0];
      assert.equal(root.thick[root.thick.length - 1], 1, 'tip is 1px');
      for (let k = 1; k < root.thick.length; k++) assert.ok(root.thick[k] <= root.thick[k - 1], 'main root tapers');
      assert.ok(root.hairs.length > 0, 'has root hairs');
    }
    assert.ok(mainTop / 200 >= 2, `tier ${t} main root starts at ${mainTop / 200}px, side roots are 1px`);
  }
  const top = (t) => KD.generateRoot('x', t).thick[0];
  assert.ok(top(4) > top(3) && top(3) > top(0), 'daikon is the fattest, dirt the thinnest');
});

test('unlocks come in order and the last one needs a perfect day', () => {
  const at = KD.UNLOCKS.map((u) => u.at);
  for (let i = 1; i < at.length; i++) assert.ok(at[i] > at[i - 1]);
  assert.equal(at[at.length - 1], KD.MAX_DAY_SCORE);
  assert.ok(at[0] <= KD.TIERS[0].pts, 'any answer unlocks the first item');
  assert.equal(new Set(KD.UNLOCKS.map((u) => u.id)).size, KD.UNLOCKS.length);
  assert.equal(KD.unlockedAt(0).length, 0);
  assert.equal(KD.unlockedAt(700).length, KD.UNLOCKS.length);
  const typical = KD.unlockedAt(10 + 15 + 30 + 60 + 15 + 10 + 30).length;
  assert.ok(typical >= 5, `a typical 170 point day unlocks ${typical} items`);
});

test('every unlock item has a drawing with even rows', () => {
  globalThis.KD = Object.assign(globalThis.KD || {}, KD);
  require('../js/sprites.js');
  const { ITEMS, ICON, PURIN, TUFT } = globalThis.KD.SPR;
  const procedural = new Set(['lanterns', 'island', 'fireworks', 'balloon']);
  for (const u of KD.UNLOCKS) assert.ok(ITEMS[u.id] || procedural.has(u.id), u.id);
  for (const [name, rows] of Object.entries({ ...ITEMS, ...ICON, PURIN, TUFT })) {
    for (const row of rows) assert.equal(row.length, rows[0].length, `${name} row "${row}"`);
  }
});

test('a typo is never accepted outright: it asks "did you mean" with a fix that then matches', () => {
  const q = ALL[0];
  const m = KD.matchAnswer(q, 'Hachwire');
  assert.equal(m.ok, false);
  assert.equal(m.reason, 'suggest');
  assert.equal(m.answer.display, 'Hachiware');
  const fixed = KD.matchAnswer(q, m.text);
  assert.ok(fixed.ok && fixed.answer === m.answer);
  let n = 0;
  for (const qq of ALL) {
    for (const ans of qq.answers) {
      for (const al of ans.aliases) {
        if (al.c.length < 5) continue;
        const sm = KD.matchAnswer(qq, al.c.slice(0, -1) + (al.c.endsWith('q') ? 'z' : 'q'));
        if (sm.reason !== 'suggest') continue;
        const again = KD.matchAnswer(qq, sm.text);
        assert.ok(again.ok && again.answer === sm.answer, `"${sm.text}" should match after correcting`);
        assert.ok(sm.text.length <= 40);
        n++;
      }
    }
  }
  assert.ok(n > 500, `${n} corrections checked`);
});

test('each day gets its own set piece and props, the same every time', () => {
  assert.deepEqual(KD.dailyScene(5), KD.dailyScene(5));
  const pieces = new Set(), combos = new Set();
  let rainbows = 0, balloons = 0;
  for (let d = 1; d <= 200; d++) {
    const sc = KD.dailyScene(d);
    assert.ok(KD.SET_PIECES.includes(sc.piece));
    assert.ok(sc.props.length >= 4 && sc.props.length <= 6, `${sc.props.length} props`);
    assert.equal(new Set(sc.props).size, sc.props.length, 'no repeated prop');
    for (const p of sc.props) assert.ok(KD.PROP_POOL.includes(p));
    pieces.add(sc.piece); combos.add(sc.piece + sc.props.join());
    rainbows += sc.rainbow; balloons += sc.balloons;
  }
  assert.equal(pieces.size, KD.SET_PIECES.length, 'every set piece shows up');
  assert.ok(combos.size > 100, `${combos.size} different looks in 200 days`);
  for (const [name, n] of [['rainbow', rainbows], ['balloons', balloons]]) assert.ok(n >= 10 && n <= 70, `${name} on ${n} of 200 days`);
});

test('every daily prop has a drawing', () => {
  globalThis.KD = Object.assign(globalThis.KD || {}, KD);
  require('../js/sprites.js');
  const { PROPS, MOON } = globalThis.KD.SPR;
  for (const p of KD.PROP_POOL) {
    if (p === 'chimes' || PROPS[p]) assert.ok(PROPS[p], p);
    for (const row of PROPS[p]) assert.equal(row.length, PROPS[p][0].length, `${p} row "${row}"`);
  }
  for (const row of MOON) assert.equal(row.length, MOON[0].length);
});

test('roots are the same for the same seed and differ between seeds', () => {
  assert.deepEqual(KD.generateRoot('a', 4), KD.generateRoot('a', 4));
  assert.notDeepEqual(KD.generateRoot('a', 4).main, KD.generateRoot('b', 4).main);
});

test('deeper tiers throw more dirt and shake harder', () => {
  for (let t = 1; t < KD.TIERS.length; t++) {
    const a = KD.effects(t - 1), b = KD.effects(t);
    for (const k of ['particles', 'shake', 'hitStop', 'tugMs', 'chunkChance']) assert.ok(b[k] > a[k], `${k} at tier ${t}`);
  }
  assert.ok(KD.effects(5).particles >= 5 * KD.effects(0).particles);
});

test('the daily rotation starts Dec 1 2026 and cycles through all 7 sets', () => {
  assert.equal(KD.dayNumber(new Date(2026, 11, 1, 0, 1)), 1);
  assert.equal(KD.dayNumber(new Date(2026, 11, 1, 23, 59)), 1);
  assert.equal(KD.dayNumber(new Date(2026, 11, 2, 0, 0)), 2);
  assert.equal(KD.dayNumber(new Date(2027, 0, 1)), 32);
  const n = DAYS.length, counts = Array(n).fill(0);
  for (let d = 0; d < n * 2; d++) counts[KD.setIndex(KD.dayNumber(new Date(2026, 11, 1 + d)), n)]++;
  assert.deepEqual(counts, Array(n).fill(2), 'every day of the month comes up once per cycle');
  for (let d = 1; d < 90; d++) assert.notEqual(KD.setIndex(d, n), KD.setIndex(d + 1, n));
});

test('share text sums points and shows one mark per question', () => {
  const allGold = Array(7).fill({ tier: 5 });
  assert.match(KD.shareText(1, allGold), /^Kusa Daily No\.001 · 700\/700\n/);
  const mixed = [{ tier: 0 }, { tier: 1 }, { tier: 2 }, { tier: 3 }, { tier: 4 }, { tier: 5 }, null];
  assert.equal(KD.score(mixed), 10 + 15 + 30 + 60 + 85 + 100);
  assert.equal([...KD.shareText(9, mixed).split('\n')[1].matchAll(/🟫|🌱|🍀|🌼|🥕|🌟|▫️/gu)].length, 7);
});

test('every fan guess from the December 2026 playtest is still accepted on the first Enter', () => {
  const guesses = require('./fan-guesses.json');
  let n = 0;
  const missed = [];
  for (const [text, list] of Object.entries(guesses)) {
    const q = ALL.find((x) => x.q === text);
    assert.ok(q, `question "${text}" still exists`);
    for (const g of list) {
      n++;
      if (!KD.matchAnswer(q, g).ok) missed.push(`${text}: ${g}`);
    }
  }
  assert.deepEqual(missed, []);
  assert.ok(n >= 3800, `${n} guesses checked`);
});
