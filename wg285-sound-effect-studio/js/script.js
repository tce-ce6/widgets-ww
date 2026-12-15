/* ==========================================================================
   Sound Effects Studio
   Every screen is laid out in the design's 1920x1080 units and scaled as one.
   ========================================================================== */
(function () {
  'use strict';

  const D = window.STUDIO_DATA;
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const stage = $('stage');
  const modalStage = $('modal-stage');
  const modals = $$('.modal');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- stage ---------- */

  function fitStage() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    const t = `translate(${(innerWidth - 1920 * s) / 2}px, ${(innerHeight - 1080 * s) / 2}px) scale(${s})`;
    stage.style.transform = t;
    modalStage.style.transform = t;
  }
  fitStage();
  addEventListener('resize', fitStage);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (tag === 'button') n.type = 'button';
    return n;
  };

  /* ---------- state ---------- */

  const START = () => ({ session: 0, i: 0, score: 0, tier: [0, 0], cleared: [false, false], streak: 0, best: 0, clock: 'standard' });
  const G = START();

  /* ---------- sound ---------- */

  let soundOn = true;
  let playing = null;
  function stopSound() { if (playing) { playing.pause(); playing = null; } }
  function play(file) {
    stopSound();
    if (!soundOn) return;
    playing = new Audio(`./assets/audio/${file}.mp3`);
    const p = playing.play();
    if (p && p.catch) p.catch(() => {});
  }

  /* ---------- confetti ---------- */

  function confetti(host, name) {
    host.innerHTML = '';
    if (calm) return;
    lottie.loadAnimation({
      container: host, renderer: 'svg', loop: false, autoplay: true,
      animationData: JSON.parse(JSON.stringify(window.LOTTIE_DATA[name]))
    }).addEventListener('complete', function () { host.innerHTML = ''; });
  }

  /* ---------- screens ---------- */

  function show(name) {
    stopTimer();
    stage.dataset.screen = name;
    $$('.screen').forEach((s) => s.classList.toggle('is-active', s.dataset.screen === name));
    $('homeBtn').disabled = ['intro', 'teach', 'home'].includes(name);
    $('hud').hidden = name !== 'spot' && name !== 'poem';
    $('progress').hidden = name !== 'spot';
    if (name === 'home') [0, 1].forEach((k) => $(`session${k}`).classList.toggle('is-done', G.cleared[k]));
  }

  function openModal(modal, focus) {
    modal.hidden = false;
    document.body.classList.add('has-modal');
    focus.focus();
  }
  function closeModals() {
    modals.forEach((m) => { m.hidden = true; });
    $('party').innerHTML = '';
    document.body.classList.remove('has-modal');
  }

  /* ---------- score ---------- */

  const mult = () => (G.streak >= 5 ? 3 : G.streak >= 3 ? 2 : 1);
  function drawScore() { $('score').textContent = String(G.score).padStart(3, '0'); }
  function addPoints(n) { G.score += n; G.tier[G.session] += n; drawScore(); }
  function award(firstTry) {
    if (!firstTry) { G.streak = 0; addPoints(5); return; }
    G.streak += 1;
    G.best = Math.max(G.best, G.streak);
    addPoints(10 * mult());
    if (mult() > 1) {
      const c = $('combo');
      c.textContent = `×${mult()} combo!`;
      c.classList.remove('is-on');
      void c.offsetWidth;
      c.classList.add('is-on');
    }
  }

  function feedback(box, kind, html) {
    box.className = `feedback ${kind ? `is-on is-${kind}` : ''}`;
    box.innerHTML = html ? `<span>${html}</span>` : '';
  }

  /* ---------- sessions ---------- */

  function openGate(k) {
    G.session = k;
    show(k === 0 ? 'gate-spot' : 'gate-poem');
  }

  function begin(k) {
    G.session = k;
    G.i = 0;
    G.streak = 0;
    G.score -= G.tier[k];      // a session played again replaces its old points
    G.tier[k] = 0;
    $('combo').classList.remove('is-on');
    drawScore();
    render();
  }

  function render() { if (G.session === 0) renderSpot(); else renderPoem(); }
  function advance() {
    G.i += 1;
    if (G.i < 5) render(); else sessionCleared();
  }

  function sessionCleared() {
    const k = G.session;
    G.cleared[k] = true;
    if (G.cleared[0] && G.cleared[1]) { report(); return; }
    $('unlockTitle').textContent = `Unlocked: ${D.badges[k]}`;
    $('unlockPoints').textContent = `+${G.tier[k]} points this session.`;
    $('unlockNote').textContent = G.best >= 3 ? `Best combo run: ${G.best} in a row — keep it going.` : 'Nicely done. Keep listening.';
    $('unlockBtn').textContent = `Enter : ${D.sessions[1 - k]}`;
    openModal($('unlockModal'), $('unlockBtn'));
  }

  /* ---------- session 1: spot it ---------- */

  function renderSpot() {
    const item = D.spot[G.i];
    let firstTry = true;
    let solved = false;
    show('spot');
    $('progressText').textContent = `${G.i + 1} / 5`;
    $('progressFill').style.width = `${(G.i + 1) * 20}%`;
    $('spotItext').textContent = D.itext.spot;
    $('spotConfetti').innerHTML = '';
    $('spotNext').hidden = true;
    feedback($('spotFeedback'));
    const box = $('sentence');
    box.innerHTML = '';
    box.classList.remove('is-solved');
    item.line.split(' ').forEach((token) => {
      const b = el('button', 'word', token);
      const word = token.toLowerCase().replace(/[^a-z]/g, '');
      b.addEventListener('click', () => {
        if (solved || b.classList.contains('is-wrong')) return;
        if (word !== item.answer) {
          firstTry = false;
          b.classList.add('is-wrong');
          feedback($('spotFeedback'), 'wrong', D.feedback.spotWrong);
          return;
        }
        solved = true;
        b.classList.add('is-right');
        box.classList.add('is-solved');
        play(item.sound);
        award(firstTry);
        feedback($('spotFeedback'), 'right', `<b>Got it!</b> ${item.note}`);
        confetti($('spotConfetti'), 'correct');
        $('spotNext').hidden = false;
        $('spotNext').focus({ preventScroll: true });
      });
      box.append(b);
    });
  }

  /* ---------- session 2: complete the poem ---------- */

  let timer = null;
  let paused = false;
  function stopTimer() { clearInterval(timer); timer = null; }
  document.addEventListener('tour:open', () => { paused = true; });
  document.addEventListener('tour:close', () => { paused = false; });

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function renderPoem() {
    const round = D.poems[G.i];
    const base = D.clocks.find((c) => c.id === G.clock).ms;
    const total = Math.round(base * (1 - G.i * 0.07));   // each level is a little quicker
    let left = total;
    let picked = null;
    let solved = 0;
    let ended = false;
    const tried = new Set();
    const slots = [];
    const box = $('poemFeedback');

    show('poem');
    feedback(box);
    $('genre').textContent = `Level ${G.i + 1} · ${round.genre}`;
    $('poemItext').textContent = D.itext.poem;
    $('poemNext').hidden = false;   // Next stays on screen for the whole poem
    $('poemConfetti').innerHTML = '';
    $('timer').hidden = !total;

    const poem = $('poem');
    poem.innerHTML = '';
    round.lines.forEach((line) => {
      const row = el('div', 'poem-line');
      line.split('{}').forEach((text, k) => {
        if (k > 0) {
          const slot = el('button', 'blank', '____');
          slot.dataset.answer = round.answers[slots.length];
          slot.setAttribute('aria-label', 'blank');
          slot.addEventListener('click', () => place(slot));
          slots.push(slot);
          row.append(slot);
        }
        if (text) row.append(el('span', '', text));
      });
      poem.append(row);
    });

    const bank = $('bank');
    bank.innerHTML = '';
    const words = shuffle([...round.answers, ...round.distractors]);
    const gap = words.length > 7 ? 16 : 30;
    bank.classList.toggle('is-tight', words.length > 7);
    bank.style.gap = `${gap}px`;
    bank.style.setProperty('--w', `${Math.min(224, (1760 - gap * (words.length - 1)) / words.length)}px`);
    words.forEach((w) => {
      const chip = el('button', 'chip', w);
      chip.addEventListener('click', () => {
        if (ended || chip.classList.contains('is-used')) return;
        $$('.chip', bank).forEach((c) => c.classList.remove('is-picked'));
        chip.classList.add('is-picked');
        picked = chip;
        feedback(box);
        slots.forEach((s) => s.classList.remove('is-wrong'));
      });
      bank.append(chip);
    });

    function place(slot) {
      if (ended || slot.classList.contains('is-right')) return;
      slots.forEach((s) => s.classList.remove('is-wrong'));
      if (!picked) { feedback(box, 'info', D.feedback.pickFirst); return; }
      if (picked.textContent !== slot.dataset.answer) {
        tried.add(slot);
        picked.classList.remove('is-shaking');
        void slot.offsetWidth;
        slot.classList.add('is-wrong');
        picked.classList.add('is-shaking');
        feedback(box, 'wrong', D.feedback.poemWrong);
        return;
      }
      fill(slot, 'is-right');
      play(D.sounds[slot.dataset.answer]);
      picked.classList.remove('is-picked');
      picked = null;
      solved += 1;
      feedback(box);
      award(!tried.has(slot));
      if (solved === slots.length) end(false);
    }

    function fill(slot, cls) {
      slot.textContent = slot.dataset.answer;
      slot.classList.remove('is-wrong');
      slot.classList.add(cls);
      slot.removeAttribute('aria-label');
      const chip = $$('.chip', bank).find((c) => c.textContent === slot.dataset.answer);
      chip.classList.add('is-used');
      chip.setAttribute('aria-disabled', 'true');
    }

    function end(timeUp) {
      ended = true;
      stopTimer();
      $$('.chip', bank).forEach((c) => c.classList.remove('is-picked'));
      if (timeUp) {
        G.streak = 0;
        slots.filter((s) => !s.classList.contains('is-right')).forEach((s) => fill(s, 'is-shown'));
        feedback(box, 'info', `${D.feedback.timeUp} You completed ${solved} of ${slots.length}.`);
      } else {
        const bonus = total ? Math.round(left / total * 12) : 0;
        if (bonus) addPoints(bonus);
        feedback(box, 'right', `<b>${D.feedback.poemRight}${bonus ? ` +${bonus} speed bonus!` : ''}</b>`);
        confetti($('poemConfetti'), 'correct');
      }
      $('poemNext').focus({ preventScroll: true });
    }

    function drawTimer() {
      const sec = Math.ceil(left / 1000);
      $('timerFill').style.width = `${left / total * 100}%`;
      $('timerText').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
      $('timer').classList.toggle('is-urgent', left <= 5000);
    }
    if (total) {
      let last = Date.now();
      drawTimer();
      timer = setInterval(() => {
        const now = Date.now();
        if (!paused) left = Math.max(0, left - (now - last));
        last = now;
        drawTimer();
        if (left <= 0) end(true);
      }, 100);
    }
  }

  /* ---------- report ---------- */

  function report() {
    const frac = G.score / 100;
    const ear = G.score / 200;   // 5 lines and 15 blanks, 10 points each
    const earWord = ear >= 1.2 ? 'Golden-eared' : ear >= 0.9 ? 'Sharp-eared' : ear >= 0.55 ? 'Keen-eared' : 'Still-training';
    const speed = { fast: 'lightning-fast', relaxed: 'unhurried', standard: 'steady-handed' }[G.clock];
    $('reportRank').textContent = D.ranks.find((r) => frac >= r[0])[1];
    $('reportScore').textContent = `${G.score} points · best combo run ${G.best} in a row.`;
    $('barSpot').textContent = G.tier[0];
    $('barPoem').textContent = G.tier[1];
    $('reportProfile').textContent = `Your studio profile: ${earWord} and ${speed}.`;
    openModal($('reportModal'), $('replayBtn'));
    confetti($('party'), 'party');
  }

  function restart() {
    Object.assign(G, START());
    closeModals();
    stopSound();
    drawScore();
    drawClocks();
    show('intro');
  }

  /* ---------- fixed content and buttons ---------- */

  D.chips.forEach((word) => {
    const c = el('button', 'chip', word);
    const burst = el('i', 'burst');
    c.append(burst);
    c.addEventListener('click', () => { play(word); confetti(burst, 'bubble'); });
    $('introChips').append(c);
  });

  $('teachCard').innerHTML = `<h3>${D.teach.title}</h3><p>${D.teach.text}</p>${D.teach.examples.map((x) => `<p class="example">${x}</p>`).join('')}`;

  $$('.gate-text').forEach((box, k) => D.gates[k].forEach((t) => box.append(el('p', '', t))));

  function drawClocks() {
    $$('#clocks button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.id === G.clock)));
  }
  D.clocks.forEach((c) => {
    const b = el('button', 'clock');
    b.dataset.id = c.id;
    b.setAttribute('role', 'radio');
    b.append(el('span', '', c.name), el('b', '', c.note));
    b.addEventListener('click', () => { G.clock = c.id; drawClocks(); });
    $('clocks').append(b);
  });
  drawClocks();

  const on = (id, fn) => $(id).addEventListener('click', fn);
  on('enterBtn', () => { stopSound(); show('teach'); });
  on('teachBtn', () => show('home'));
  on('session0', () => openGate(0));
  on('session1', () => openGate(1));
  $$('[data-begin]').forEach((b) => b.addEventListener('click', () => begin(Number(b.dataset.begin))));
  on('spotNext', advance);
  on('poemNext', () => { stopTimer(); advance(); });
  on('homeBtn', () => { stopSound(); show('home'); });
  on('unlockBtn', () => { closeModals(); openGate(1 - G.session); });
  on('replayBtn', restart);
  on('helpBtn', () => document.dispatchEvent(new CustomEvent('tour:help')));
  on('soundBtn', () => {
    soundOn = !soundOn;
    if (!soundOn) stopSound();
    $('soundBtn').setAttribute('aria-pressed', String(soundOn));
  });

  show('intro');
}());
