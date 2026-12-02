(function (root) {
  const C = { k: '#5a3446', w: '#ffffff', p: '#ff9cbf', g: '#4fb594', G: '#7fcf9a', r: '#e85d8f', R: '#d9455f', y: '#ffe08a', Y: '#fbe7a8', l: '#c9b6ff', s: '#a9d8ff', c: '#8fb0dc', m: '#9be3c9', b: '#b98a5e', B: '#8a5f3e', o: '#f3a3c2', n: '#fff6f9', q: '#c8b8c0', Q: '#a8949e', d: '#3c2430' };

  const PURIN = [
    '....kkkkkk....',
    '...kBBBBBBk...',
    '...kBBBBBBk...',
    '..kYBBBBBBYk..',
    '..kYYBYYBYYk..',
    '..kYwYYYYYYk..',
    '..kYkYYYYkYk..',
    '..kYpYkkYpYk..',
    '..kYYYYYYYYk..',
    '.kYYYYYYYYYYk.',
    '.kkkkkkkkkkkk.',
  ];
  const PURIN_BLINK = PURIN.map((row, i) => (i === 6 ? '..kYYYYYYYYk..' : row));
  const PURIN_HAPPY = PURIN.map((row, i) => (i === 5 ? '..kYwYYYYYYk..' : i === 6 ? '..kYkkYYkkYk..' : i === 7 ? '..kpYYkkYYpk..' : i === 8 ? '..kYYYrrYYYk..' : row));

  const ICON = {
    dirt: ['........', '........', '........', '........', '..b.b...', '.bbbbbb.', 'bbBbbBbb', 'BBBBBBBB'],
    sprout: ['........', '.gg..gg.', 'gggggggg', '.gg.gg..', '...gg...', '...b....', '...b....', '....b...'],
    clover: ['..gg.gg.', '.gGggGgg', '.gggggg.', '..gGgg..', '.gggggg.', '..g.g...', '...g....', '...g....'],
    dandelion: ['..yyyy..', '.yyyyyy.', '.yyRyyy.', '..yyyy..', '...gg...', '.gggg...', '...g....', '...b....'],
    daikon: ['.g.gg.g.', '..gggg..', '...gg...', '..wwww..', '..wwww..', '..wwnw..', '...ww...', '...w....'],
    golden: ['y.....y.', '..gg.g..', '...gg...', '.yyyyyy.', '..yyyy..', '..yyRy..', '...yy...', 'y..y...y'],
  };
  const ITEMS = {
    basket: ['..g.G.g..', '.B.gGg.B.', '..B...B..', 'bbbbbbbbb', 'bBbBbBbBb', 'bbbbbbbbb', '.bBbBbBb.'],
    sickle: ['..QQQ..', '.Q...Q.', '......Q', '......Q', '.....Q.', '....B..', '...B...', '..B....', '.B.....'],
    board: ['BBBBBBBBBBBBBB', 'BbbbbbbbbbbbbB', 'BbnnbbyyybbpbB', 'BbnnbbyyybbpbB', 'BbnnbbbbbbbbbB', 'BbbbbppbbnnnbB', 'BbyybppbbnnnbB', 'BbyybbbbbbbbbB', 'BBBBBBBBBBBBBB', '.B..........B.', '.B..........B.', '.B..........B.', '.B..........B.'],
    ramen: ['.kkkkkkkkk.', 'kYYnYYYYGYk', '.RRRRRRRRR.', '.RnRRRRRnR.', '..RRRRRRR..', '...kkkkk...', '..BBBBBBB..', '..B.....B..', '..B.....B..'],
    house: ['.......rr.......', '......rrrr......', '.....rrrrrr.....', '....rrrrrrrr....', '...rrrrrrrrrr...', '..rrrrrrrrrrrr..', '.RRRRRRRRRRRRRR.', '..nnnnnnnnnnnn..', '..nssnnnnBBBnn..', '..nssnnnnBBBnn..', '..nnnnnnnBBBnn..', '..nnnnnnnBBynn..', '..nnnnnnnBBBnn..'],
    line: ['B......................B', 'BkkkkkkkkkkkkkkkkkkkkkkB', 'B.ppp...mmm....lll.....B', 'B.ppp...mmm....lll.....B', 'B.p.p...m.m....l.l.....B', 'B.p.p...m.m....l.l.....B', 'B......................B', 'B......................B', 'B......................B', 'B......................B', 'B......................B'],
    lemons: ['..yy.yy...', '.yyyyyyyy.', 'bbbbbbbbbb', 'bBbbBbbBbb', 'bbbbbbbbbb', 'bBbbBbbBbb', 'bbbbbbbbbb'],
    guitar: ['..kk..', '..BB..', '..BB..', '..BB..', '..BB..', '..BB..', '.rrrr.', 'rrrrrr', 'rrkkrr', '.rkkr.', 'rrrrrr', 'rrrrrr', '.rrrr.'],
    books: ['..lllll..', '.sssssss.', '.sssssss.', 'rrrrrrrr.', 'rrrrrrrr.', '.mmmmmmmm', '.mmmmmmmm', 'yyyyyyyy.'],
    wand: ['..y..', '.yyy.', 'yyyyy', '.yyy.', '.y.y.', '..r..', '..p..', '..p..', '..p..', '..p..', '..p..', '..p..'],
    camera: ['...kk....', 'kkkkkkkkk', 'kQQQkQQQk', 'kQQnnnQQk', 'kQQnknQQk', 'kQQnnnQQk', 'kkkkkkkkk', '....B....', '...B.B...', '..B...B..', '.B.....B.', 'B.......B'],
    sword: ['..y..', '..B..', '..B..', 'yyyyy', '..nQ.', '..nQ.', '..nQ.', '..nQ.', '..nQ.', '..nQ.', '..nQ.', '..nQ.'],
    cave: ['......GGGGGGG.......', '....GGgggggggGG.....', '...GgQQQQQQQQQgG....', '..GQQQQQQQQQQQQQG...', '..QQQQQQddddQQQQQ...', '.QQQQQdddddddQQQQQ..', '.QQQQddddddddddQQQ..', 'QQQQQddddddddddQQQQ.', 'QQQQdddddddddddQQQQQ', 'QQQQddddyddddddQQQQQ', 'QQQQdddddddddddQQQQQ', 'QQQQdddddddddddQQQQQ'],
  };
  Object.assign(ITEMS, {
    tent: ['......r......', '.....rnr.....', '....rnnnr....', '...rnnrnnr...', '..rnnrkrnnr..', '.rnnrkkkrnnr.', 'rnnrkkkkkrnnr', 'rrrrkkkkkrrrr'],
    campfire: ['..B...B..', '.BbB.BbB.', 'BBBBBBBBB', 'QQ.QQQ.QQ'],
    mushrooms: ['.RRR....', 'RnRnR.rr', 'RRRRRrnr', '..n...n.', '..n...n.'],
    can: ['......k...', '.ssss.k...', 'ssssssskk.', 'ssssssss.k', 'ssssssss..', '.ssssss...'],
    bento: ['kkkkkkkkkk', 'kwwwkGGRyk', 'kwkwkGRRyk', 'kwwwkyyGGk', 'kkkkkkkkkk', '.BBBBBBBB.'],
    kite: ['....r....', '...rpr...', '..rpppr..', '.rpppppr.', 'rrrrrrrrr', '.rpppppr.', '..rpppr..', '...rpr...', '....r....'],
  });
  const PROPS = {
    mailbox: ['.rrrr.', 'rrrrrr', 'rrnrrr', 'rrrrrr', '..B...', '..B...', '..B...'],
    scarecrow: ['...yy...', '..yYYy..', '..ykky..', 'BBBbbBBB', '...bb...', '...pp...', '...B....', '...B....', '..B.B...'],
    wheelbarrow: ['.........B', 'bbbbbbbbB.', 'bBbbbbbB..', '.bbbbbb...', '..kk......', '.k..k.....'],
    blanket: ['..b.b.....', '.bBbB.....', 'rnrnrnrnrn', 'nrnrnrnrnr'],
    lantern: ['..QQ..', '.QQQQ.', 'QQQQQQ', '.QyyQ.', '.QQQQ.', '..QQ..', '.QQQQ.'],
    chimes: ['BBBBBBB', 'B.k.k.k', 'B.k.k.k', 'B.s.s.s', 'B.s.s.s', 'B...s..', 'B......', 'B......'],
  };
  const MOON = ['..yyy...', '.yYYyy..', 'yYYYy...', 'yYYy....', 'yYYy....', 'yYYYy...', '.yYYyy..', '..yyy...'];
  const TREE = ['....GGGGGG....', '..GGggggggGG..', '.GggggGggggggG', 'GggGgggggggGgG', 'GgggggggGggggG', 'GggggGgggggggG', '.GgggggggggGG.', '..GGggggGGG...', '....GGBBGG....', '......BB......', '......BB......', '......BB......', '.....BBBB.....'];
  const BUSH = ['..GGGG..', '.GgggGG.', 'GgGggggG', 'GggggGgG', '.GGGGGG.'];
  function drawRowsK(ctx, rows, x, y, k) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.') continue;
        ctx.fillStyle = C[ch];
        ctx.fillRect(x + i * k, y + j * k, k, k);
      }
    }
  }
  const TUFT = ['.g...g.', '.gG.Gg.', '..gGg..', 'g.gGg.g', '.ggGgg.', '..ggg..'];
  const CLOUD = ['....wwww........', '..wwwwwwww......', '.wwwwwwwwwww....', 'wwwwwwwwwwwwwww.', 'oooooooooooooooo'];

  const rects = (rows) => rows.map((r, y) => [...r].map((ch, x) => (ch === '.' ? '' : `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${C[ch]}"/>`)).join('')).join('');
  const svg = (rows, label, cls) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges"${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}>${rects(rows)}</svg>`;

  function drawRows(ctx, rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.') continue;
        ctx.fillStyle = C[ch];
        ctx.fillRect(x + i, y + j, 1, 1);
      }
    }
  }

  const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C[f] || f}"/>`;
  const GY = 50;
  const tuft = (x, h) => R(x, GY - h, 2, h, 'g') + R(x - 2, GY - h + 3, 2, h - 3, 'G') + R(x + 2, GY - h + 2, 2, h - 2, 'G');
  const PLACES = [
    { id: 'house', w: 60, draw: () => R(14, 30, 32, 20, 'n') + R(12, 28, 36, 3, 'r') + R(16, 24, 28, 4, 'r') + R(20, 20, 20, 4, 'r') + R(26, 16, 8, 4, 'r') + R(18, 31, 24, 1, 'q')
      + R(26, 38, 8, 12, 'B') + R(32, 44, 1, 1, 'y') + R(17, 35, 6, 6, 's') + R(19, 35, 1, 6, 'n') + R(17, 37, 6, 1, 'n') + R(38, 35, 6, 6, 's') + R(40, 35, 1, 6, 'n') + R(38, 37, 6, 1, 'n')
      + R(4, 44, 5, 6, 'G') + R(3, 46, 7, 3, 'g') + R(50, 43, 6, 7, 'G') + R(49, 45, 8, 3, 'g') },
    { id: 'garden', w: 76, draw: () => [6, 14, 22, 34, 44, 52, 62, 70].map((x, i) => tuft(x, 8 + (i * 5) % 9)).join('')
      + [[27, 40, 'p'], [38, 42, 'y'], [58, 41, 'n'], [18, 43, 'l']].map(([x, y, f]) => R(x + 1, y + 2, 1, GY - y - 2, 'g') + R(x, y, 3, 2, f) + R(x + 1, y, 1, 1, f === 'y' ? 'r' : 'y')).join('')
      + R(48, 44, 10, 6, 'b') + R(49, 42, 8, 2, 'B') + R(50, 40, 2, 2, 'g') + R(54, 39, 2, 3, 'g') },
    { id: 'ramen', w: 70, draw: () => R(8, 22, 54, 4, 'R') + R(10, 18, 50, 4, 'R') + R(12, 26, 46, 24, 'b') + R(12, 26, 46, 2, 'B')
      + [0, 1, 2, 3, 4].map((i) => R(14 + i * 9, 28, 8, 12, i % 2 ? 'R' : 'n')).join('') + R(14, 28, 45, 1, 'k')
      + R(12, 42, 46, 3, 'B') + R(26, 38, 8, 4, 'n') + R(27, 37, 6, 1, 'q') + R(28, 33, 1, 3, 'n') + R(30, 31, 1, 4, 'n') + R(32, 33, 1, 3, 'n')
      + R(62, 28, 5, 7, 'R') + R(63, 27, 3, 1, 'k') + R(63, 35, 3, 1, 'k') + R(64, 29, 1, 5, 'y') + R(64, 24, 1, 3, 'k') + R(62, 24, 2, 1, 'k') },
    { id: 'grove', w: 72, draw: () => R(12, 36, 4, 14, 'B') + R(4, 22, 20, 14, 'g') + R(6, 18, 16, 4, 'g') + R(8, 16, 12, 2, 'G') + R(6, 24, 4, 3, 'G')
      + R(48, 32, 4, 18, 'B') + R(40, 16, 20, 16, 'G') + R(42, 12, 16, 4, 'G') + R(44, 10, 12, 2, 'g') + R(52, 20, 4, 3, 'g')
      + R(28, 44, 2, 6, 'n') + R(25, 40, 8, 4, 'R') + R(26, 41, 2, 1, 'n') + R(31, 42, 1, 1, 'n') + R(34, 46, 2, 4, 'n') + R(32, 43, 6, 3, 'R') + R(34, 44, 1, 1, 'n')
      + R(62, 46, 2, 4, 'n') + R(60, 43, 6, 3, 'y') },
    { id: 'pond', water: C.s, w: 64, draw: () => R(8, GY, 48, 3, 's') + R(12, GY + 3, 40, 2, 's') + R(18, GY + 1, 8, 1, 'n') + R(36, GY + 2, 6, 1, 'n')
      + R(27, GY, 9, 1, 'g') + R(14, GY, 5, 1, 'g') + R(15, GY - 1, 2, 1, 'p') + R(42, GY, 6, 1, 'g') + R(29, GY - 3, 5, 3, 'G') + R(29, GY - 4, 1, 1, 'k') + R(33, GY - 4, 1, 1, 'k')
      + R(4, 36, 1, 14, 'B') + R(6, 38, 1, 12, 'g') + R(3, 34, 3, 3, 'B') + R(58, 38, 1, 12, 'g') + R(60, 36, 1, 14, 'B') + R(59, 34, 3, 3, 'B') },
    { id: 'shop', w: 62, draw: () => R(10, 26, 3, 24, 'B') + R(49, 26, 3, 24, 'B') + [0, 1, 2, 3, 4, 5].map((i) => R(8 + i * 8, 20, 8, 6, i % 2 ? 'n' : 'p')).join('') + R(8, 26, 48, 2, 'r')
      + R(12, 40, 40, 10, 'b') + R(12, 40, 40, 2, 'B') + R(16, 34, 7, 6, 'p') + R(17, 33, 5, 1, 'r') + R(26, 35, 6, 5, 'y') + R(35, 34, 7, 6, 's') + R(36, 33, 5, 1, 'c') + R(45, 36, 4, 4, 'm') },
  ];

  function panorama() {
    let off = 0;
    const parts = PLACES.map((p) => { const g = `<g transform="translate(${off} 0)">${p.draw()}</g>`; off += p.w; return g; }).join('');
    const W = off, H = 60;
    const ground = R(0, GY, W, 10, 'g') + R(0, GY, W, 2, 'G') + Array.from({ length: Math.floor(W / 7) }, (_, i) => R(i * 7 + 3, GY + 4 + (i % 3) * 2, 2, 1, 'B')).join('');
    const strip = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMinYMax meet" shape-rendering="crispEdges">${ground}${parts}</svg>`;
    return strip + strip;
  }

  function clouds() {
    return [[6, 190, 70, 0], [14, 120, 110, -40], [28, 240, 90, -70], [40, 90, 140, -20], [20, 150, 100, -90]]
      .map(([t, w, d, del]) => `<svg class="cloud" style="top:${t}%;width:${w}px;animation-duration:${d}s;animation-delay:${del}s" viewBox="0 0 16 5" shape-rendering="crispEdges">${rects(CLOUD)}</svg>`).join('');
  }

  function sparks() {
    return Array.from({ length: 20 }, (_, i) => `<i class="spark${i % 3 ? '' : ' s'}" style="left:${(i * 37) % 100}%;animation-duration:${14 + (i * 7) % 12}s;animation-delay:${-(i * 3.1) % 26}s"></i>`).join('');
  }

  root.KD = Object.assign(root.KD || {}, { SPR: { C, PURIN, PURIN_BLINK, PURIN_HAPPY, ICON, ITEMS, PROPS, MOON, TREE, BUSH, drawRowsK, TUFT, svg, rects, drawRows, panorama, clouds, sparks, PLACES, GY, CLOUD } });
})(globalThis);
