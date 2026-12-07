/* ==========================================================================
   wg245 Alliteration Adventure (English, Grades 6-8)

   Learn mode: one line at a time; the learner taps every word that begins
   with the repeated sound and presses Check, avoiding spelling traps. Rounds
   of 10 lines mixing tongue twisters, literary lines and slogans.
   Challenge mode (Word Waterfall): words drift down; catch a describing word
   and a naming word with the same first sound to make a phrase before the
   timer runs out.

   Behaviour and copy: storyboard en_en_7_wg245.docx and its HTML prototype.
   Layout and look: en_en_7_wg245.xd. Animations: assets/anim/.
   Content: js/content-data.js.
   ========================================================================== */
(function () {
  'use strict';

  const { ITEXT, LINES, LEARN, CHALLENGE: CH } = window.AA_CONTENT;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const headline = (list, n) => list.find(([min]) => n >= min)[1];

  /* ---------- stage scaling (1920 x 1080 design px) ---------- */
  const outer = $('#outer');
  let scale = 1;
  function fitStage() {
    scale = Math.min(innerWidth / 1920, innerHeight / 1080);
    outer.style.width = `${1920 * scale}px`;
    outer.style.height = `${1080 * scale}px`;
    document.documentElement.style.setProperty('--s', scale);
  }
  fitStage();
  addEventListener('resize', fitStage);

  /* centre of an element in stage coordinates */
  function stagePoint(el) {
    const r = el.getBoundingClientRect();
    const o = outer.getBoundingClientRect();
    return { x: (r.left - o.left + r.width / 2) / scale, y: (r.top - o.top + r.height / 2) / scale };
  }

  /* ---------- screens and modes ---------- */
  const container = $('#container');
  let mode = 'learn';
  let learnScreen = 'line';

  function setScreen(name) {
    container.dataset.screen = name;
    if (mode === 'learn') learnScreen = name;
  }

  function setMode(m) {
    if (m === mode && container.dataset.mode === m) return;
    mode = m;
    container.dataset.mode = m;
    $$('.mode').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.m === m)));
    $('#learn').hidden = m !== 'learn';
    $('#challenge').hidden = m !== 'challenge';
    stopGame();
    stopLottie('learnFx');
    stopLottie('chFx');
    if (m === 'challenge') {
      play();
    } else {
      setScreen(learnScreen);
      if (learnScreen === 'learnDone') finishRound(true);
    }
  }

  $$('.mode').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.m)));
  // Arrow keys move between the two tabs (tablist pattern).
  $('.modes').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = mode === 'learn' ? 'challenge' : 'learn';
    setMode(next);
    $(`.mode[data-m="${next}"]`).focus();
  });

  /* ---------- Lottie ---------- */
  const anims = {};
  function playLottie(slot, key, el) {
    stopLottie(slot);
    if (reduce || !window.lottie || !window.LOTTIE_DATA || !window.LOTTIE_DATA[key]) return false;
    anims[slot] = lottie.loadAnimation({
      container: el,
      renderer: 'svg',
      loop: false,
      autoplay: true,
      animationData: JSON.parse(JSON.stringify(window.LOTTIE_DATA[key]))
    });
    return true;
  }
  function stopLottie(slot) {
    if (anims[slot]) { anims[slot].destroy(); anims[slot] = null; }
  }

  /* confetti burst (Confetti_correct pair.json) centred on a stage point */
  const confettiFx = $('#confettiFx');
  function confettiAt(pt) {
    confettiFx.style.left = `${pt.x}px`;
    confettiFx.style.top = `${pt.y}px`;
    playLottie('confetti', 'confetti', confettiFx);
  }

  /* falling confetti pieces across the stage (round / game complete) */
  const burstLayer = $('#burstLayer');
  const COLOURS = ['#cd9d00', '#02ad85', '#e01294', '#4d50b9', '#fff82c', '#46b118'];
  function rain(count) {
    if (reduce) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.style.left = `${Math.random() * 1920}px`;
      p.style.top = '-30px';
      p.style.background = COLOURS[i % COLOURS.length];
      burstLayer.appendChild(p);
      const dx = (Math.random() - 0.5) * 300;
      p.animate(
        [{ transform: 'translate(0, 0) rotate(0)' }, { transform: `translate(${dx}px, 1140px) rotate(${360 + Math.random() * 720}deg)` }],
        { duration: 2200 + Math.random() * 2000, delay: Math.random() * 800, easing: 'ease-in', fill: 'both' }
      ).onfinish = () => p.remove();
    }
  }

  /* letter-by-letter bouncing headline */
  function letters(el, text) {
    el.textContent = '';
    el.setAttribute('aria-label', text);
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch === ' ' ? ' ' : ch;
      s.style.animationDelay = `${i * 40}ms`;
      el.appendChild(s);
    });
  }
  const bounceHtml = (text) => [...text].map((ch, i) =>
    `<span style="animation-delay:${i * 35}ms">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');

  /* popper lottie on a results card, or a still emoji when motion is reduced */
  function celebrate(slot, fxEl, emojiEl, emoji) {
    emojiEl.textContent = emoji;
    fxEl.querySelectorAll('svg').forEach((s) => s.remove());
    const ok = playLottie(slot, 'popper', fxEl);
    fxEl.classList.toggle('static', !ok);
  }

  /* ======================================================================
     LEARN
     ====================================================================== */
  const PER = LEARN.perRound;
  const isHit = (w) => w[0] === '*';
  const isTrap = (w) => w[0] === '!';
  const clean = (w) => w.replace(/^[*!]/, '');
  const bare = (w) => clean(w).replace(/[^A-Za-z’']/g, '');
  const sound = (s) => `/${s}/`;

  const queues = {};
  LEARN.cats.forEach((c) => { queues[c] = shuffle(LINES.filter((x) => x.cat === c)); });
  function take(c, n) {
    // No line repeats until every line of that type has been used.
    if (queues[c].length < n) {
      const left = new Set(queues[c]);
      queues[c] = queues[c].concat(shuffle(LINES.filter((x) => x.cat === c && !left.has(x))));
    }
    return queues[c].splice(0, n);
  }

  const L = { round: 1, idx: 0, items: [], results: [], tries: 0, locked: false };

  function newRound() {
    const lead = LEARN.cats[(L.round - 1) % LEARN.cats.length];
    L.items = shuffle(LEARN.cats.flatMap((c) => take(c, c === lead ? 4 : 3)));
    L.results = Array(PER).fill(null);
    L.idx = 0;
  }

  const lcard = $('#lcard');
  const lineWrap = $('#lineWrap');
  const wordsEl = $('#words');
  const fb = $('#fb');
  const checkBtn = $('#checkBtn');
  const retryBtn = $('#retryBtn');
  const showBtn = $('#showBtn');
  const nextBtn = $('#nextBtn');
  const tiles = () => $$('#words .word');
  const pressed = (b) => b.getAttribute('aria-pressed') === 'true';

  function tracker() {
    const r = L.results;
    const score = r.filter((x) => x === 'first' || x === 'second').length;
    // the bar fills as lines are answered (XD status_bar: yellow on black)
    const done = r.filter(Boolean).length;
    $('#lfill').style.width = `${(done / PER) * 100}%`;
    $('#lbar').setAttribute('aria-valuenow', done);
    $('#lnum').textContent = `${done}/${PER}`;
    $('#lLine').textContent = `${Math.min(L.idx + 1, PER)} of ${PER}`;
    $('#lCorrect').textContent = score;
  }

  function animate(el, cls) {
    el.classList.remove('in', 'shake', 'win');
    void el.offsetWidth;
    if (!reduce) el.classList.add(cls);
  }

  /* shrink the tiles one step if a long line + panel would not fit */
  function fit() {
    lcard.classList.remove('compact');
    if (lcard.scrollHeight > lcard.clientHeight + 1) lcard.classList.add('compact');
  }

  function renderLine() {
    tracker();
    const it = L.items[L.idx];
    L.tries = 0;
    L.locked = false;
    wordsEl.textContent = '';
    it.t.split(' / ').forEach((line, li) => {
      if (li) {
        const br = document.createElement('span');
        br.className = 'lb';
        br.setAttribute('aria-hidden', 'true');
        wordsEl.appendChild(br);
      }
      line.split(' ').filter(Boolean).forEach((w) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'word';
        b.textContent = clean(w);
        b.dataset.h = isHit(w) ? '1' : '0';
        b.dataset.t = isTrap(w) ? '1' : '0';
        b.dataset.w = bare(w);
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => toggle(b));
        wordsEl.appendChild(b);
      });
    });
    $('#src').textContent = it.src || '';
    fb.hidden = true;
    fb.className = 'fb';
    fb.innerHTML = '';
    checkBtn.hidden = false;
    checkBtn.disabled = true;
    retryBtn.hidden = true;
    showBtn.hidden = false;
    nextBtn.hidden = true;
    animate(lineWrap, 'in');
    fit();
  }

  function toggle(b) {
    if (L.locked || b.disabled) return;
    b.setAttribute('aria-pressed', pressed(b) ? 'false' : 'true');
    checkBtn.disabled = !tiles().some(pressed);
  }

  function trapNoteHtml(words) {
    const it = L.items[L.idx];
    if (!words.length) return '';
    return `<p class="trapnote">🪤 <b>Spelling ${words.length > 1 ? 'traps' : 'trap'}:</b> ${words.map((w) => esc(it.traps[w])).join(' ')}</p>`;
  }

  function showPanel(cls, html) {
    fb.className = `fb ${cls}`;
    fb.innerHTML = html;
    fb.hidden = false;
    // re-run the entrance so a second wrong answer is noticed
    fb.style.animation = 'none';
    void fb.offsetWidth;
    fb.style.animation = '';
    fit();
  }

  checkBtn.addEventListener('click', () => {
    if (L.locked) return;
    L.tries++;
    const bs = tiles();
    const ok = bs.every((b) => (b.dataset.h === '1') === pressed(b));
    if (ok) { reveal(true); return; }

    L.locked = true;
    const wrong = bs.filter((b) => pressed(b) && b.dataset.h !== '1');
    const missed = bs.filter((b) => !pressed(b) && b.dataset.h === '1').length;
    bs.forEach((b) => { b.disabled = true; });
    wrong.forEach((b) => b.classList.add('miss'));
    const trapped = wrong.filter((b) => b.dataset.t === '1').map((b) => b.dataset.w);
    const parts = [];
    if (wrong.length) parts.push(`${wrong.length} tapped word${wrong.length > 1 ? 's don’t' : ' doesn’t'} belong (crossed out)`);
    if (missed) parts.push(`${missed} pattern word${missed > 1 ? 's are' : ' is'} still to find`);
    const it = L.items[L.idx];
    showPanel('try',
      `<p><span class="head">Not quite!</span> ${parts.join(', and ')}.</p>` +
      (trapped.length ? `<p>Careful: a word you tapped starts with the right letter but makes a different sound. Say it aloud!</p>${trapNoteHtml(trapped)}` : '') +
      `<p>Hint: listen for the <b>${sound(it.s)}</b> sound at the start of words.</p>`);
    animate(lineWrap, 'shake');
    checkBtn.hidden = true;
    retryBtn.hidden = false;
    retryBtn.focus({ preventScroll: true });
  });

  retryBtn.addEventListener('click', () => {
    L.locked = false;
    tiles().forEach((b) => {
      b.disabled = false;
      if (b.classList.contains('miss')) {
        b.classList.remove('miss');
        b.setAttribute('aria-pressed', 'false');
      }
    });
    fb.hidden = true;
    fb.innerHTML = '';
    retryBtn.hidden = true;
    checkBtn.hidden = false;
    checkBtn.disabled = !tiles().some(pressed);
    fit();
    (tiles().find((b) => !pressed(b)) || checkBtn).focus({ preventScroll: true });
  });

  showBtn.addEventListener('click', () => {
    L.locked = true;
    reveal(false);
  });

  /* first letter of a pattern word as a gold tile */
  function tileFirst(b) {
    const m = b.textContent.match(/^([^A-Za-z]*)([A-Za-z])(.*)$/);
    if (!m) return;
    b.textContent = '';
    const t = document.createElement('span');
    t.className = reduce ? 'lt' : 'lt pop';
    t.textContent = m[2];
    b.append(m[1], t, m[3]);
  }

  function reveal(ok) {
    const it = L.items[L.idx];
    const bs = tiles();
    bs.forEach((b) => {
      const on = pressed(b);
      b.disabled = true;
      b.classList.remove('miss');
      if (b.dataset.h === '1') {
        tileFirst(b);
        b.classList.add(on ? 'hit' : 'missed');
      } else if (b.dataset.t === '1') {
        b.classList.add('trap');
        if (on) b.classList.add('miss');
      } else if (on) {
        b.classList.add('miss');
      }
    });
    const traps = bs.filter((b) => b.dataset.t === '1').map((b) => b.dataset.w);
    L.results[L.idx] = ok ? (L.tries === 1 ? 'first' : 'second') : 'shown';

    if (ok) {
      showPanel('good',
        `<p class="cele">${bounceHtml(`${pick(LEARN.cheers)} ${pick(LEARN.emoji)}`)}</p>` +
        (traps.length ? `<p><b>You dodged the ${traps.length > 1 ? 'traps' : 'trap'}!</b></p>` : '') +
        trapNoteHtml(traps) +
        `<p>${esc(it.fb)}</p>`);
      animate(lineWrap, 'win');
      confettiAt(stagePoint(wordsEl));
    } else {
      const notes = [];
      if (bs.some((b) => b.classList.contains('missed'))) notes.push(', and dashed ones are the ones you hadn’t tapped');
      if (bs.some((b) => b.classList.contains('miss'))) notes.push('. Crossed-out words don’t belong');
      showPanel('bad',
        `<div class="fb-in"><p><b>Here’s the answer:</b> The repeated sound is <b>${sound(it.s)}</b>. ` +
        `The highlighted words carry the pattern${notes.join('')}.</p>${trapNoteHtml(traps)}<p>${esc(it.fb)}</p></div>`);
    }
    checkBtn.hidden = true;
    retryBtn.hidden = true;
    showBtn.hidden = true;
    nextBtn.hidden = false;
    nextBtn.textContent = L.idx === PER - 1 ? 'See my score' : 'Next line';
    fit();
    tracker();
    nextBtn.focus({ preventScroll: true });
  }

  nextBtn.addEventListener('click', () => {
    stopLottie('confetti');
    L.idx++;
    if (L.idx >= PER) finishRound();
    else renderLine();
  });

  function finishRound(quiet) {
    tracker();
    setScreen('learnDone');
    const r = L.results;
    const first = r.filter((x) => x === 'first').length;
    const correct = r.filter((x) => x === 'first' || x === 'second').length;
    letters($('#learnTitle'), headline(LEARN.headlines, correct));
    $('#learnSub').textContent = `You found the pattern in ${correct} of ${PER} lines${first ? `, and ${first} on the very first try` : ''}.`;
    celebrate('learnFx', $('#learnFx'), $('#learnEmoji'), correct >= 7 ? '🏆' : '🎉');
    if (!quiet) {
      rain(90);
      setTimeout(() => rain(60), 600);
      $('#learnTitle').focus({ preventScroll: true });
    }
  }

  $('#moreBtn').addEventListener('click', () => {
    stopLottie('learnFx');
    L.round++;
    newRound();
    setScreen('line');
    renderLine();
    const t = tiles()[0];
    if (t) t.focus({ preventScroll: true });
  });

  $('#toChallengeBtn').addEventListener('click', () => {
    // the next visit to Learn starts a fresh round
    stopLottie('learnFx');
    L.round++;
    newRound();
    learnScreen = 'line';
    renderLine();
    setMode('challenge');
    $('#tabChallenge').focus({ preventScroll: true });
  });

  /* ======================================================================
     CHALLENGE (Word Waterfall)
     ====================================================================== */
  const BANK = CH.BANK;
  const SOUNDS = Object.keys(BANK);
  const MAIN_SOUNDS = SOUNDS.filter((s) => !CH.digraphs.includes(s));
  const INFO = {};
  SOUNDS.forEach((s) => ['a', 'n'].forEach((k) => BANK[s][k].forEach((w) => { INFO[w] = { s, k }; })));
  const KIND = { a: 'describing word', n: 'naming word' };

  const arena = $('#arena');
  const msg = $('#msg');
  const cdEl = $('#cd');
  const overBtn = $('#overBtn');
  let best = 0;
  try { best = +localStorage.getItem('wg245-best') || 0; } catch (e) { /* storage blocked */ }
  let G = null;
  let paused = false;

  const lead = (w) => ({ ph: 2, kn: 2, sh: 2, ch: 2, th: 2 }[w.slice(0, 2)] || 1);
  const tileWord = (w) => { const n = lead(w); return `<span class="lt">${esc(w.slice(0, n))}</span>${esc(w.slice(n))}`; };
  const why = (w) => (CH.NOTES[w] ? ` (${CH.NOTES[w]})` : '');

  function say(html, cls) {
    msg.className = `msg ${cls || ''}`;
    msg.innerHTML = html;
    void msg.offsetWidth;
    if (html) msg.classList.add('show');
  }

  function hud() {
    const t = G ? G.time : CH.round;
    $('#tfill').style.width = `${(Math.min(t, CH.round) / CH.round) * 100}%`;
    $('#tbar').classList.toggle('low', t <= CH.low && !!G && G.phase === 'run');
    $('#tnum').textContent = `${Math.ceil(t)} s`;
    $('#pCount').textContent = G ? G.phrases.length : 0;
    $('#pBest').textContent = Math.max(best, G ? G.phrases.length : 0);
  }

  function stopGame() {
    if (G) {
      G.cancelled = true;
      cancelAnimationFrame(G.raf);
      G = null;
    }
    $$('#arena .fall, #fxPhrase .flash').forEach((el) => el.remove());
    cdEl.textContent = '';
    say('');
    stopLottie('confetti');
  }

  function play() {
    stopGame();
    stopLottie('chFx');
    setScreen('play');
    G = {
      snd: null, time: CH.round, phrases: [], tray: { a: null, n: null }, words: [],
      phase: 'cd', cd: 1.95, cdShown: '', spawnIn: 0, last: performance.now(), lock: false,
      active: shuffle(MAIN_SOUNDS).slice(0, 2), nextKind: 'a', raf: 0
    };
    resetTray();
    hud();
    G.raf = requestAnimationFrame(loop);
  }

  function resetTray() {
    G.snd = null;
    G.tray = { a: null, n: null };
    G.lock = false;
    $('#scHead').textContent = 'Catch any word';
    $('#scSub').textContent = 'Then find a partner with the same first sound.';
    ['A', 'N'].forEach((k) => {
      const slot = $(`#slot${k}`);
      slot.className = 'slot';
      slot.innerHTML = `<span class="slot-w">?</span><small>${KIND[k.toLowerCase()]}</small>`;
    });
    overBtn.hidden = true;
  }

  function showSound() {
    $('#scHead').innerHTML = `Your sound: <span class="snd">${esc(BANK[G.snd].label)}</span>`;
    $('#scSub').textContent = `Now catch a ${G.tray.a ? KIND.n : KIND.a} with this sound.`;
  }

  function fillSlot(o) {
    G.tray[o.k] = o.w;
    const slot = $(o.k === 'a' ? '#slotA' : '#slotN');
    slot.className = 'slot';
    void slot.offsetWidth;
    slot.className = 'slot filled';
    slot.innerHTML = `<span class="slot-w">${tileWord(o.w)}</span><small>${KIND[o.k]}</small>`;
  }

  function chooseWord() {
    const onScreen = new Set(G.words.map((o) => o.w));
    const kind = G.nextKind;
    const free = (list) => list.filter((w) => !onScreen.has(w) && INFO[w] && INFO[w].k === kind);
    const r = Math.random();
    if (G.snd) {
      // matching partners appear more often, with look-alike decoys mixed in
      const need = G.tray.a ? 'n' : 'a';
      if (kind === need && r < 0.5) { const l = free(BANK[G.snd][need]); if (l.length) return pick(l); }
      if (r < 0.7) { const l = free(CH.LOOK[G.snd] || []); if (l.length) return pick(l); }
    }
    // mostly the two "active" sounds, so pairs are easy to find, plus the odd surprise
    const s = Math.random() < 0.85 ? pick(G.active) : pick(SOUNDS);
    const l = free(BANK[s][kind]);
    if (l.length) return pick(l);
    const fallback = free(SOUNDS.flatMap((sound) => BANK[sound][kind]));
    return fallback.length ? pick(fallback) : null;
  }

  function spawn() {
    const w = chooseWord();
    if (!w) return;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'fall';
    el.textContent = w;
    arena.appendChild(el);
    const W = arena.clientWidth;
    const lw = W / CH.lanes;
    const ow = el.offsetWidth;
    const taken = new Set(G.words.filter((o) => o.y < 120).map((o) => o.lane));
    let lane = Math.floor(Math.random() * CH.lanes);
    for (let i = 0; i < CH.lanes && taken.has(lane); i++) lane = (lane + 1) % CH.lanes;
    const x = Math.max(10, Math.min(W - ow - 10, lane * lw + (lw - ow) * (0.15 + Math.random() * 0.7)));
    const o = { el, w, ...INFO[w], x, y: -95, lane, dead: false };
    el.style.transform = `translate(${x}px, ${o.y}px)`;
    el.addEventListener('click', () => tap(o));
    G.words.push(o);
    G.nextKind = G.nextKind === 'a' ? 'n' : 'a';
  }

  function loop(t) {
    if (!G || G.cancelled) return;
    const dt = Math.max(0, Math.min(0.05, (t - G.last) / 1000));
    G.last = t;
    if (!paused && !document.hidden) {
      if (G.phase === 'cd') {
        G.cd -= dt;
        const show = G.cd > 0 ? String(Math.ceil(G.cd / 0.65 - 1e-6)) : 'Go!';
        if (show !== G.cdShown) {
          G.cdShown = show;
          cdEl.innerHTML = `<span>${show}</span>`;
        }
        if (G.cd <= -0.45) {
          G.phase = 'run';
          cdEl.textContent = '';
          say('Catch any word to start your phrase!');
        }
      } else {
        G.time = Math.max(0, G.time - dt);
        const H = arena.clientHeight;
        const speed = (H + 95) / CH.fallSeconds;
        G.spawnIn -= dt * 1000;
        if (G.spawnIn <= 0 && G.words.length < CH.maxWords) {
          spawn();
          G.spawnIn = CH.spawnGap;
        }
        G.words.forEach((o) => {
          o.y += speed * dt;
          o.el.style.transform = `translate(${o.x}px, ${o.y}px)`;
          if (o.y > H) { o.dead = true; o.el.remove(); }
        });
        G.words = G.words.filter((o) => !o.dead);
        hud();
        if (G.time <= 0) { end(); return; }
      }
    }
    G.raf = requestAnimationFrame(loop);
  }

  function removeWord(o, cls) {
    o.dead = true;
    o.el.disabled = true;
    o.el.classList.add(cls);
    setTimeout(() => o.el.remove(), 500);
    G.words = G.words.filter((x) => x !== o);
  }

  function flash(html) {
    const d = document.createElement('div');
    d.className = 'flash';
    d.innerHTML = html;
    $('#fxPhrase').appendChild(d);
    setTimeout(() => d.remove(), 1300);
  }

  function tap(o) {
    if (!G || G.phase !== 'run' || o.dead || G.lock || paused) return;

    // first word of a phrase: anything goes
    if (!G.snd) {
      removeWord(o, 'good');
      G.snd = o.s;
      fillSlot(o);
      showSound();
      overBtn.hidden = false;
      say(`Great start! Your sound is ${esc(BANK[o.s].label)}${esc(why(o.w))}. Find a ${o.k === 'a' ? KIND.n : KIND.a} that matches.`, 'good');
      return;
    }

    const same = o.s === G.snd;
    if (same && G.tray[o.k]) {
      // same sound, same kind: just swap it in
      removeWord(o, 'good');
      fillSlot(o);
      say(`Swapped in “${esc(o.w)}”. Now find a ${o.k === 'a' ? KIND.n : KIND.a}.`, 'good');
      return;
    }

    if (same) {
      removeWord(o, 'good');
      fillSlot(o);
      const phrase = `${G.tray.a} ${G.tray.n}`;
      G.lock = true;
      G.phrases.push(phrase);
      G.time += CH.bonus;
      // keep one easy sound coming, swap the other
      G.active = shuffle(MAIN_SOUNDS.filter((s) => s !== G.snd)).slice(0, 1).concat(pick(SOUNDS.filter((s) => s !== G.snd)));
      const p = $('#pnum');
      p.classList.remove('bump');
      void p.offsetWidth;
      p.classList.add('bump');
      hud();
      flash(`${esc(pick(CH.cheers))} ${pick(CH.emoji)}<br><span class="ph">${phrase.split(' ').map(tileWord).join(' ')}</span>`);
      say(`+1 phrase and +${CH.bonus} seconds! Catch any word to start your next phrase.`, 'good');
      confettiAt(stagePoint(arena));
      const me = G;
      setTimeout(() => { if (G === me && G.phase === 'run') resetTray(); }, 800);
      return;
    }

    // different sound
    removeWord(o, 'bad');
    G.time = Math.max(0, G.time - CH.penalty);
    hud();
    arena.classList.remove('shake');
    void arena.offsetWidth;
    if (!reduce) arena.classList.add('shake');
    const trap = (CH.LOOK[G.snd] || []).includes(o.w);
    const reason = trap
      ? `🪤 Spelling trap! “${esc(o.w)}” looks like a ${esc(BANK[G.snd].label)} word, but it starts with ${esc(BANK[o.s].label)}${esc(why(o.w))}.`
      : `“${esc(o.w)}” starts with ${esc(BANK[o.s].label)}, but your phrase uses ${esc(BANK[G.snd].label)}.`;
    say(`−${CH.penalty} seconds. ${reason} Stuck? Tap <b>Start over</b> to pick a new sound.`, 'bad');
  }

  overBtn.addEventListener('click', () => {
    if (!G || G.lock) return;
    resetTray();
    say('Phrase emptied. Catch any word to start again.');
  });

  function end() {
    const phrases = G.phrases.slice();
    const n = phrases.length;
    const isBest = n > best && n > 0;
    if (n > best) {
      best = n;
      try { localStorage.setItem('wg245-best', String(best)); } catch (e) { /* storage blocked */ }
    }
    stopGame();
    hud();
    $('#tnum').textContent = '0 s';
    $('#tfill').style.width = '0%';
    $('#pCount').textContent = n;
    setScreen('results');

    letters($('#chTitle'), headline(CH.headlines, n));
    $('#chSub').textContent = `You made ${n} alliterative phrase${n === 1 ? '' : 's'}${isBest ? ' — a new personal best!' : ''}`;
    $('#phrases').innerHTML = n
      ? phrases.map((p) => `<li>${p.split(' ').map(tileWord).join(' ')}</li>`).join('')
      : '<li class="tip-line">Tip: catch any word, then look for a partner that starts with the same sound.</li>';
    if (n >= 1) {
      celebrate('chFx', $('#chFx'), $('#chEmoji'), n >= 4 ? '🏆' : '🎉');
      rain(70);
      setTimeout(() => rain(50), 600);
    } else {
      stopLottie('chFx');
      $('#chFx').querySelectorAll('svg').forEach((s) => s.remove());
      $('#chEmoji').textContent = '💪';
      $('#chFx').classList.add('static');
    }
    $('#chTitle').focus({ preventScroll: true });
  }

  $('#againBtn').addEventListener('click', play);

  /* ---------- start ---------- */
  $('#learnItext').textContent = ITEXT.learn;
  $('#chItext').textContent = ITEXT.challenge;
  newRound();
  renderLine();
  setScreen('line');
  hud();

  // For the Help tour: which screen is showing, and pause the game while it is open.
  window.ALLITERATION = {
    mode: () => mode,
    screen: () => container.dataset.screen,
    pause: (on) => { paused = !!on; },
    playing: () => !!G
  };
}());
