(function () {
  const KD = globalThis.KD;
  const { TIERS, SPR } = KD;
  const $ = (id) => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PREFIX = 'kusa-daily:v1:';
  const store = {
    get(k, d) { try { const v = localStorage.getItem(PREFIX + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch { return; } },
  };

  const dayNo = Math.max(1, KD.dayNumber(new Date()));
  const QUESTIONS = KD.QUESTIONS[KD.setIndex(dayNo, KD.QUESTIONS.length)].map(KD.buildQuestion);
  const dayLabel = String(dayNo).padStart(3, '0');
  const saveKey = 'day:' + dayNo;
  const save = store.get(saveKey, null) || { results: Array(KD.PER_DAY).fill(null), started: {}, done: false };
  const persist = () => store.set(saveKey, save);

  const Snd = {
    ctx: null,
    on: store.get('sound', true),
    ac() {
      if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; this.ctx = new A(); }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(f, d, { type = 'square', vol = 0.05, slide = 0, at = 0 } = {}) {
      if (!this.on) return;
      const c = this.ac(); if (!c) return;
      const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.02);
    },
    noise(d, vol, at = 0, freq = 1400) {
      if (!this.on) return;
      const c = this.ac(); if (!c) return;
      const buf = c.createBuffer(1, Math.floor(c.sampleRate * d), c.sampleRate), data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
      const src = c.createBufferSource(), flt = c.createBiquadFilter(), g = c.createGain();
      src.buffer = buf; flt.type = 'lowpass'; flt.frequency.value = freq; g.gain.value = vol;
      src.connect(flt).connect(g).connect(c.destination); src.start(c.currentTime + at);
    },
    play(ev, tier = 0) {
      if (ev === 'dive') this.tone(620, 0.35 + tier * 0.1, { slide: 0.3, vol: 0.025, type: 'triangle' });
      else if (ev === 'layer') this.tone(300 - tier * 20, 0.08, { vol: 0.035 });
      else if (ev === 'tug') for (let i = 0; i < 3 + tier * 2; i++) this.tone(90 + i * 18, 0.07, { at: i * 0.09, vol: 0.03 + i * 0.002 });
      else if (ev === 'pop') {
        this.noise(0.2 + tier * 0.12, 0.12 + tier * 0.04, 0, 900 + tier * 300);
        this.tone(220 + tier * 40, 0.22, { slide: 3.2, vol: 0.05 });
        if (tier >= 3) this.tone(70, 0.35 + tier * 0.08, { slide: 0.5, vol: 0.12, type: 'sine' });
      }
      else if (ev === 'chime') [523, 659, 784, 1047, 1319, 1568].slice(0, tier + 1).forEach((f, i) => this.tone(f, 0.2, { at: i * 0.07, vol: 0.03, type: 'triangle' }));
      else if (ev === 'snap') { this.tone(220, 0.16, { slide: 0.5, vol: 0.05 }); this.noise(0.08, 0.06); }
      else if (ev === 'bad') { this.tone(170, 0.1, { vol: 0.035 }); this.tone(125, 0.14, { at: 0.09, vol: 0.035 }); }
      else if (ev === 'tick') this.tone(900, 0.03, { vol: 0.018 });
      else if (ev === 'move') this.tone(700, 0.025, { vol: 0.015 });
      else if (ev === 'squeak') this.tone(880, 0.09, { slide: 1.6, vol: 0.03, type: 'triangle' });
      else if (ev === 'spin') [660, 880, 1100, 1320].forEach((f, i) => this.tone(f, 0.07, { at: i * 0.05, vol: 0.025, type: 'triangle' }));
      else if (ev === 'tink') this.tone(1568, 0.12, { vol: 0.02, type: 'triangle' });
      else if (ev === 'meteors') [1568, 1319, 1175, 988, 784].forEach((f, i) => this.tone(f, 0.18, { at: i * 0.09, vol: 0.025, type: 'triangle' }));
      else if (ev === 'boing') this.tone(220, 0.25, { slide: 2.5, vol: 0.04, type: 'sine' });
      else if (ev === 'strum') [392, 494, 587, 784].forEach((f, i) => this.tone(f, 0.3, { at: i * 0.03, vol: 0.02, type: 'square' }));
      else if (ev === 'clang') { this.tone(1320, 0.15, { vol: 0.025, type: 'square' }); this.noise(0.05, 0.03); }
      else if (ev === 'shutter') { this.noise(0.04, 0.05, 0, 3000); this.noise(0.04, 0.04, 0.07, 3000); }
      else if (ev === 'chimes') [1760, 2093, 1568].forEach((f, i) => this.tone(f, 0.3, { at: i * 0.12, vol: 0.015, type: 'triangle' }));
      else if (ev === 'poke') this.tone(523, 0.06, { slide: 1.5, vol: 0.025, type: 'triangle' });
      else if (ev === 'bloom') [659, 988, 1319].slice(0, 2 + (tier >= 3 ? 1 : 0)).forEach((f, i) => this.tone(f, 0.1, { at: i * 0.06, vol: 0.03, type: 'triangle' }));
      else if (ev === 'happy') [1047, 1319, 1047].forEach((f, i) => this.tone(f, 0.07, { at: 0.25 + i * 0.09, vol: 0.022, type: 'square' }));
      else if (ev === 'treasure') [1319, 1760].forEach((f, i) => this.tone(f, 0.08, { at: i * 0.05, vol: 0.02, type: 'triangle' }));
      else if (ev === 'unlock') [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.12, { at: i * 0.06, vol: 0.025, type: 'triangle' }));
      else if (ev === 'start') [392, 523, 659].forEach((f, i) => this.tone(f, 0.12, { at: i * 0.08, vol: 0.03, type: 'triangle' }));
    },
  };

  const Music = {
    on: store.get('music', true), playing: false, step: 0, next: 0, timer: null, gain: null,
    lead: [76, 0, 79, 0, 81, 79, 76, 0, 74, 0, 76, 0, 72, 0, 0, 0, 69, 0, 72, 0, 74, 72, 69, 0, 67, 0, 69, 0, 74, 0, 0, 0,
      79, 0, 76, 0, 74, 76, 79, 0, 81, 0, 79, 0, 76, 0, 74, 0, 72, 0, 74, 0, 76, 0, 79, 0, 76, 0, 74, 0, 72, 0, 0, 0],
    bass: [48, 55, 48, 55, 45, 52, 45, 52, 41, 48, 41, 48, 43, 50, 43, 50],
    hz: (m) => 440 * Math.pow(2, (m - 69) / 12),
    note(c, m, t, d, type, vol) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(this.hz(m), t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(this.gain); o.start(t); o.stop(t + d + 0.05);
    },
    start() {
      if (!this.on || this.playing) return;
      const c = Snd.ac(); if (!c) return;
      if (!this.gain) { this.gain = c.createGain(); this.gain.gain.value = 0.55; this.gain.connect(c.destination); }
      this.playing = true; this.next = c.currentTime + 0.1;
      const eighth = 60 / 88 / 2;
      this.timer = setInterval(() => {
        while (this.next < c.currentTime + 0.25) {
          const i = this.step % this.lead.length;
          if (this.lead[i]) this.note(c, this.lead[i], this.next, eighth * 1.6, 'triangle', 0.05);
          if (i % 2 === 0) this.note(c, this.bass[Math.floor(i / 2) % this.bass.length], this.next, eighth * 1.7, 'square', 0.012);
          if (i % 8 === 4) this.note(c, 96, this.next, 0.04, 'triangle', 0.008);
          this.next += eighth; this.step++;
        }
      }, 30);
    },
    stop() { clearInterval(this.timer); this.timer = null; this.playing = false; },
    duck(v) { if (this.gain && Snd.ctx) this.gain.gain.setTargetAtTime(v, Snd.ctx.currentTime, 0.2); },
  };

  $('clouds').innerHTML = SPR.clouds();
  $('sparks').innerHTML = SPR.sparks();
  $('pano').innerHTML = SPR.panorama();
  $('heroBuddy').innerHTML = '<div class="sway">' + SPR.svg(SPR.PURIN, 'Purin, your little pudding') + '</div>';
  const icon = (key, cls) => SPR.svg(SPR.ICON[key], '', cls || 'icon-sm');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const crt = $('crt'), crtBtn = $('crtBtn'), sndBtn = $('sndBtn');
  const setCrt = (on) => { crt.classList.toggle('on', on); crtBtn.setAttribute('aria-pressed', on); crtBtn.firstChild.textContent = on ? 'CRT ' : 'CRT OFF '; store.set('crt', on); };
  const setSnd = (on) => { Snd.on = on; sndBtn.setAttribute('aria-pressed', on); sndBtn.firstChild.textContent = on ? 'SOUND ' : 'MUTED '; store.set('sound', on); };
  setCrt(store.get('crt', true));
  setSnd(Snd.on);
  const musicBtn = $('musicBtn');
  const setMusic = (on) => { Music.on = on; musicBtn.setAttribute('aria-pressed', on); musicBtn.firstChild.textContent = on ? 'MUSIC ' : 'NO MUSIC '; store.set('music', on); if (on) Music.start(); else Music.stop(); };
  musicBtn.onclick = () => setMusic(!Music.on);
  musicBtn.firstChild.textContent = Music.on ? 'MUSIC ' : 'NO MUSIC ';
  musicBtn.setAttribute('aria-pressed', Music.on);
  crtBtn.onclick = () => setCrt(!crt.classList.contains('on'));
  sndBtn.onclick = () => setSnd(!Snd.on);

  $('ladder').innerHTML = TIERS.slice().reverse().map((t) => `<div class="tier">${icon(t.key)}<div><b style="color:${t.color}">${t.name}</b><p>${t.line}</p></div><span class="pts" style="color:${t.color}">${t.pts} pts</span></div>`).join('');
  const help = $('help');
  $('helpBtn').onclick = () => help.showModal();
  $('helpClose').onclick = () => help.close();
  help.addEventListener('close', () => { if (view === 'play' && !busy && banner.hidden) field.focus(); });

  let view = 'title';
  const show = (v) => {
    view = v;
    ['title', 'play', 'end'].forEach((n) => { $(n).hidden = n !== v; });
    document.body.classList.toggle('playing', v !== 'title');
    $('hud').hidden = v !== 'play';
  };

  const scene = new KD.Scene($('scene'), {
    sound: (ev, tier) => Snd.play(ev, tier),
    depth: (cm, final) => {
      const el = $('depth');
      if (cm == null) { el.hidden = true; el.classList.remove('final'); return; }
      el.hidden = false;
      $('depthNum').textContent = cm;
      el.classList.toggle('final', !!final);
    },
    layer: (name) => {
      const em = $('layerName');
      em.textContent = name;
      em.classList.remove('flash'); void em.offsetWidth; em.classList.add('flash');
    },
    slam: (tier) => {
      if (tier < 2) return;
      const el = $('slam'), t = TIERS[tier];
      el.textContent = t.name.toUpperCase() + '!';
      el.style.color = t.color;
      el.style.textShadow = `-4px 0 0 var(--mint), 4px 0 0 var(--rose), 0 7px 0 var(--ink)`;
      el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
    },
  });
  scene.reduced = reduced;
  scene.setDay(new Date().getDay());
  scene.setScene(KD.dailyScene(dayNo));
  KD.scene = scene;
  scene.setScore(KD.score(save.results), false);

  $('dayNo').textContent = `DAILY · No. ${dayLabel}`;
  function refreshTitle() {
    const answered = save.results.filter((r) => r !== null).length;
    $('startBtn').textContent = save.done ? "SEE TODAY'S PATCH" : answered ? `KEEP PULLING (${answered + 1} OF 7)` : 'START PULLING';
  }
  refreshTitle();
  function start() {
    Snd.play('start');
    Music.start();
    if (save.done) return showEnd();
    show('play');
    nextQuestion();
  }
  $('startBtn').onclick = start;
  $('homeBtn').onclick = () => { if (!busy) { stopTimer(); refreshTitle(); show('title'); } };

  let qi = -1, busy = false, timerId = null, lastTick = -1, pending = null;
  const form = $('answerForm'), field = $('field'), toast = $('toast'), timer = $('timer'), qcard = $('qcard'), banner = $('banner');

  function hud(bump) {
    const total = KD.score(save.results);
    $('score').textContent = total;
    if (bump) { const c = $('score').parentElement; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
    $('pips').innerHTML = save.results.map((r, i) => `<i class="pip${r !== null ? ' done' : i === qi ? ' now' : ''}"></i>`).join('');
    $('pipText').textContent = `${Math.min(qi + 1, 7)} of 7`;
  }

  function nextQuestion() {
    qi = save.results.findIndex((r) => r === null);
    if (qi === -1) return finish();
    const q = QUESTIONS[qi];
    $('qLabel').textContent = `QUESTION ${qi + 1} OF 7`;
    $('qText').textContent = q.q;
    banner.hidden = true;
    qcard.hidden = false;
    qcard.classList.remove('away');
    toast.hidden = true;
    pending = null;
    field.value = '';
    field.disabled = false;
    scene.reset();
    hud();
    if (!save.started[qi]) { save.started[qi] = Date.now(); persist(); }
    startTimer(save.started[qi] + KD.TIME_LIMIT * 1000);
    setTimeout(() => field.focus({ preventScroll: true }), 20);
  }

  function startTimer(deadline) {
    stopTimer();
    const tick = () => {
      const left = Math.max(0, deadline - Date.now());
      const s = Math.ceil(left / 1000);
      timer.textContent = s;
      timer.style.setProperty('--left', (left / (KD.TIME_LIMIT * 1000)) * 100 + '%');
      timer.classList.toggle('low', s <= 5);
      scene.urgency = busy ? 0 : Math.max(0, (8 - left / 1000) / 8);
      timer.setAttribute('aria-label', `${s} seconds left`);
      if (s <= 5 && s !== lastTick && s > 0) Snd.play('tick');
      lastTick = s;
      if (left <= 0) timeout();
    };
    tick();
    if (!busy) timerId = setInterval(tick, 100);
  }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; scene.urgency = 0; }

  function say(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    toast.classList.remove('pop'); void toast.offsetWidth; toast.classList.add('pop');
    field.classList.remove('nope'); void field.offsetWidth; field.classList.add('nope');
    scene.bump();
    Snd.play('bad');
  }

  field.addEventListener('input', () => { pending = null; toast.hidden = true; scene.nudge(); });

  form.addEventListener('submit', (e) => { e.preventDefault(); submit(); });

  async function submit() {
    if (busy || qi < 0) return;
    if (pending && field.value === pending.typed) field.value = pending.text;
    pending = null;
    const input = field.value;
    const m = KD.matchAnswer(QUESTIONS[qi], input);
    if (m.reason === 'suggest') {
      pending = { typed: input, text: m.text };
      toast.innerHTML = `did you mean “${esc(m.text)}”? <kbd>Enter</kbd>`;
      toast.hidden = false;
      toast.classList.remove('pop'); void toast.offsetWidth; toast.classList.add('pop');
      Snd.play('move');
      return;
    }
    if (!m.ok) {
      const w = m.word && m.word.length <= 14 ? m.word : '';
      return say(m.reason === 'stop' ? (w ? `“${w}” isn’t an answer, try again` : 'type an answer first') : 'no roots there, try again');
    }
    stopTimer();
    busy = true;
    Music.duck(0.25);
    const rootData = KD.generateRoot(`${dayNo}-${qi}-${m.answer.display}`, m.answer.tier);
    const res = { input: input.trim(), display: m.answer.display, tier: m.answer.tier, cm: rootData.depth };
    save.results[qi] = res;
    persist();
    field.blur();
    qcard.classList.add('away');
    $('skipHint').hidden = reduced;
    await scene.play(rootData, m.answer.tier);
    if (navigator.vibrate && !reduced && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate([30 + m.answer.tier * 40]);
    reveal(res);
  }

  async function timeout() {
    if (busy || qi < 0) return;
    stopTimer();
    busy = true;
    save.results[qi] = { input: '', display: '', tier: null, timeout: true };
    persist();
    field.blur();
    qcard.classList.add('away');
    await scene.snap();
    reveal(save.results[qi]);
  }

  function reveal(res) {
    Music.duck(0.55);
    $('skipHint').hidden = true;
    const last = save.results.every((r) => r !== null);
    let body;
    if (res.timeout) {
      body = `${icon('dirt', 'rev-icon miss')}<div><div class="rank" style="color:var(--ink2)">TOO SLOW</div><div class="meta">The weed slipped out of Purin's hands · +0</div></div>`;
    } else {
      const t = TIERS[res.tier];
      const typed = res.input && KD.norm(res.input) !== KD.norm(res.display) ? ` · you typed “${esc(res.input)}”` : '';
      body = `${icon(t.key, 'rev-icon')}<div><div class="rank" style="color:${t.color}">${t.name.toUpperCase()}</div>
        <div class="said">“${esc(res.display)}” <span class="gain">+${t.pts}</span></div><div class="meta">${res.cm || t.pts}cm root${typed}</div></div>`;
    }
    banner.innerHTML = `${body}<button class="btn" id="nextBtn">${last ? 'SEE ALL ROOTS' : 'NEXT WEED'} <kbd>Enter</kbd></button>`;
    banner.hidden = false;
    qcard.hidden = true;
    const before = KD.score(save.results.map((r, i) => (i === qi ? null : r)));
    const total = KD.score(save.results);
    hud(total > before);
    const fresh = KD.UNLOCKS.filter((u) => u.at > before && u.at <= total);
    scene.setScore(total, true);
    if (fresh.length) {
      const u = fresh[fresh.length - 1];
      const el = $('unlock');
      el.innerHTML = `<b>NEW IN YOUR PATCH</b>${esc(u.name)} · ${esc(u.nod)}`;
      el.hidden = false;
      Snd.play('unlock');
      clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; }, 3400);
    }
    $('nextBtn').onclick = advance;
    busy = false;
    readyAt = performance.now() + 250;
  }

  let readyAt = 0;
  function advance() {
    if (busy || banner.hidden || performance.now() < readyAt) return;
    Snd.play('start');
    $('unlock').hidden = true;
    if (save.results.every((r) => r !== null)) finish(); else nextQuestion();
  }

  function finish() {
    stopTimer();
    if (!save.done) {
      save.done = true;
      persist();
      const st = store.get('stats', { lastDay: 0, streak: 0, best: 0, played: 0 });
      st.streak = st.lastDay === dayNo - 1 ? st.streak + 1 : 1;
      st.lastDay = dayNo;
      st.played += 1;
      st.best = Math.max(st.best, KD.score(save.results));
      store.set('stats', st);
    }
    showEnd();
  }

  let page = 0, countdownId = null;
  function showEnd() {
    show('end');
    refreshTitle();
    scene.reset();
    page = 0;
    renderPage();
    clearInterval(countdownId);
    countdownId = setInterval(() => { if (page === 0) tickCountdown(); }, 1000);
  }

  function tickCountdown() {
    const el = $('countdown'); if (!el) return;
    const now = new Date();
    if (KD.dayNumber(now) !== dayNo) { el.textContent = 'A fresh patch is ready. Reload to play.'; return; }
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const s = Math.max(0, Math.floor((next - now) / 1000));
    const p = (n) => String(n).padStart(2, '0');
    el.textContent = `Next patch in ${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
  }

  function renderPage() {
    const el = $('endPage');
    $('pageText').textContent = `${page + 1} / 8`;
    if (page === 0) {
      const total = KD.score(save.results);
      const st = store.get('stats', { streak: 1, best: total });
      const log = save.results.map((r, i) => {
        const has = r && r.tier != null;
        return `<div><span style="height:${Math.max(2, (has ? TIERS[r.tier].pts : 0) * 0.78)}%"></span>${has ? icon(TIERS[r.tier].key) : icon('dirt', 'icon-sm miss')}<em>${i + 1}</em></div>`;
      }).join('');
      el.innerHTML = `<div class="endhead"><b class="fh big-score">${total}</b><span class="label">DAY ${dayLabel} DONE</span></div>
        <div class="tiny-text">out of ${KD.MAX_DAY_SCORE} · streak ${st.streak} · best ${st.best}</div>
        <div class="log">${log}</div>
        <div class="end-actions"><button class="btn mint" id="copyBtn">COPY RESULT <kbd>S</kbd></button></div>
        <p class="countdown" id="countdown"></p>`;
      $('copyBtn').onclick = copy;
      tickCountdown();
      return;
    }
    const i = page - 1, q = QUESTIONS[i], r = save.results[i];
    const mine = r && r.tier != null ? q.answers.find((a) => a.display === r.display) : null;
    const yours = mine ? `Your root: <b style="color:${TIERS[r.tier].color};text-shadow:1px 1px 0 var(--ink)">${esc(mine.display)}</b> · ${TIERS[r.tier].name} · +${TIERS[r.tier].pts}` : 'Your root: none, it slipped away';
    const rows = TIERS.map((t, k) => [t, k]).reverse().map(([t, k]) => {
      const names = q.answers.filter((a) => a.tier === k).map((a) => `<span class="${a === mine ? 'mine' : ''}">${esc(a.display)}</span>`);
      return names.length ? `<li>${icon(t.key)}<b style="color:${t.color}">${t.name}</b><span>${names.join(' · ')}</span></li>` : '';
    }).join('');
    el.innerHTML = `<div class="qpage"><div class="label">QUESTION ${i + 1} OF 7 · EVERY ROOT, RANKED</div><h2 class="q">${esc(q.q)}</h2>
      <div class="mine-row">${yours}</div><ul class="ranks">${rows}</ul></div>`;
    const list = el.querySelector('.ranks');
    let fs = parseFloat(getComputedStyle(list.querySelector('li')).fontSize);
    while (el.scrollHeight > el.clientHeight + 1 && fs > 11) { fs -= 1; list.style.setProperty('--rank-fs', fs + 'px'); }
  }
  addEventListener('resize', () => { if (!$('end').hidden && page > 0) renderPage(); });
  const flip = (d) => { page = (page + d + 8) % 8; renderPage(); Snd.play('move'); };
  $('prevBtn').onclick = () => flip(-1);
  $('nextPageBtn').onclick = () => flip(1);

  async function copy() {
    const btn = $('copyBtn');
    const text = KD.shareText(dayNo, save.results);
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
    }
    if (btn) { btn.firstChild.textContent = ok ? 'COPIED! ' : 'COPY FAILED '; setTimeout(() => { if (btn.isConnected) btn.firstChild.textContent = 'COPY RESULT '; }, 1600); }
  }

  document.addEventListener('keydown', (e) => {
    if (help.open) return;
    const typing = document.activeElement === field;
    if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === 'h' || k === '?') { e.preventDefault(); return help.showModal(); }
      if (k === 'm') return setSnd(!Snd.on);
      if (k === 'c') return setCrt(!crt.classList.contains('on'));
      if (k === 'n') return setMusic(!Music.on);
    }
    if (view === 'title' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return start(); }
    if (view === 'play') {
      if (busy && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); return scene.skip(); }
      if (!banner.hidden && (e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); return advance(); }
      if (!busy && banner.hidden && !typing && e.key.length === 1 && !e.ctrlKey && !e.metaKey) field.focus();
    }
    if (view === 'end') {
      if (e.key === 'ArrowRight') { e.preventDefault(); flip(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); flip(-1); }
      else if (e.key.toLowerCase() === 's') { if (page !== 0) { page = 0; renderPage(); } copy(); }
    }
  });
  addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
  addEventListener('touchmove', (e) => { if (!e.target.closest('dialog')) e.preventDefault(); }, { passive: false });
  document.addEventListener('mousedown', (e) => {
    if (view === 'play' && !busy && banner.hidden && !e.target.closest('button, input, a, dialog, summary')) e.preventDefault();
  });
  const sceneEl = $('scene');
  sceneEl.addEventListener('mousedown', (e) => e.preventDefault());
  sceneEl.addEventListener('pointerdown', (e) => {
    if (scene.mode === 'pull' && busy) return scene.skip();
    const hit = scene.click(e.clientX, e.clientY, performance.now());
    if (view === 'play' && !busy && banner.hidden) setTimeout(() => field.focus({ preventScroll: true }), 0);
    if (!hit) return;
    if (hit === 'purin') Snd.play('squeak');
    else if (hit === 'spin') Snd.play('spin');
    else if (hit === 'moon') Snd.play('tink');
    else if (hit === 'meteors') Snd.play('meteors');
    else if (hit === 'pudding') Snd.play('boing');
    else if (hit === 'item:guitar') Snd.play('strum');
    else if (hit === 'item:sword' || hit === 'item:sickle') Snd.play('clang');
    else if (hit === 'item:camera') Snd.play('shutter');
    else if (hit === 'prop:chimes') Snd.play('chimes');
    else Snd.play('poke');
  });
})();
