/* Linear Inequalities in real life (wg262)
   Three everyday situations. The student sets the numbers, finds the best whole number by trial,
   then answers six questions that build and solve the linear inequality.
   Game logic follows the reference prototype; layout follows the XD. */
(function () {
  'use strict';

  const C = window.LINEQ_CONTENT;
  const TX = C.text;
  const rs = C.rs;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const pic = $('pic');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- stage scaling ---------- */
  let stageScale = 1;
  let stageOrigin = [0, 0];
  function fitStage() {
    stageScale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stageOrigin = [(window.innerWidth - 1920 * stageScale) / 2, (window.innerHeight - 1080 * stageScale) / 2];
    stage.style.transform = `translate(${stageOrigin[0]}px, ${stageOrigin[1]}px) scale(${stageScale})`;
  }
  function stageRect(el) {
    const r = el.getBoundingClientRect();
    const x = (r.left - stageOrigin[0]) / stageScale;
    const y = (r.top - stageOrigin[1]) / stageScale;
    return { left: x, top: y, right: x + r.width / stageScale, bottom: y + r.height / stageScale };
  }

  /* ---------- helpers ---------- */
  function make(tag, cls, parent, html) {
    const e = document.createElement(tag);
    if (tag === 'button') e.type = 'button';
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function replay(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function focusIn(root, sel) {
    const e = root.querySelector(sel || 'button:not(:disabled)');
    if (e) e.focus({ preventScroll: true });
  }
  // make one line of text smaller until it fits
  function fitText(el, size, maxW) {
    let s = size;
    el.style.fontSize = `${s}px`;
    while (el.offsetWidth > maxW && s > 14) { s -= 1; el.style.fontSize = `${s}px`; }
  }
  // the largest scale (up to 1) at which n items of w × h fit in W × H, and how many go in a row
  function fitGrid(n, w, h, W, H, maxGap) {
    let best = { s: 0, cols: 1, gap: maxGap };
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const gap = Math.min(maxGap, (W / cols) * 0.12, (H / rows) * 0.12);
      const s = Math.min(1, (W - gap * (cols - 1)) / (cols * w), (H - gap * (rows - 1)) / (rows * h));
      if (s >= best.s) best = { s, cols, gap };
    }
    return best;
  }

  /* ---------- state: each situation keeps its own numbers, answer and place in the questions ---------- */
  const list = C.scenarios;
  list.forEach((sc) => { sc.st = { solved: false, fb: null, quiz: null, view: 'play' }; });
  let cur = list[0];
  const OVERSHOOT = 5; // how far past the answer the student can go
  const maxN = (sc) => Math.max(1, sc.best(sc.S)) + OVERSHOOT;

  function resetAnswer() {
    cur.st.solved = false;
    cur.st.fb = null;
    cur.st.quiz = null;
  }

  /* ======================================================================
     The picture
     ====================================================================== */
  const R = {};
  // keep n children of one kind; new ones drop in
  function syncItems(wrap, n, cls, html) {
    while (wrap.children.length > n) wrap.lastElementChild.remove();
    while (wrap.children.length < n) make('div', `${cls} drop`, wrap, html);
  }
  function setGrid(wrap, g, w, h) {
    wrap.style.setProperty('--w', `${w * g.s}px`);
    wrap.style.setProperty('--h', `${h * g.s}px`);
    wrap.style.setProperty('--s', g.s);
    wrap.style.gap = `${g.gap}px`;
    wrap.style.width = `${g.cols * w * g.s + (g.cols - 1) * g.gap + 0.5}px`;
  }
  function buildPic() {
    pic.innerHTML = '';
    if (cur.key === 'lift') {
      R.plate = make('p', 'plate', pic);
      R.person = make('div', 'person', pic, '<img src="assets/svg/person.svg" alt="">');
      R.ptag = make('span', 'kg-tag', R.person);
      R.boxes = make('div', 'boxes', pic);
      R.doors = make('div', 'doors', pic, '<div class="door door--l"></div><div class="door door--r"></div>');
      const g = make('div', 'gauge', pic);
      R.fill = make('div', 'gauge-fill', g);
      make('div', 'gauge-cap', g);
    } else if (cur.key === 'savings') {
      make('div', 'jar', pic);
      make('div', 'jar-rim', pic);
      R.money = make('div', 'money', pic);
      R.start = make('div', 'layer layer--start', R.money, '<span></span>');
      R.weeks = make('div', '', R.money);
      R.goal = make('div', 'goal', pic);
      R.price = make('span', 'price', R.goal);
    } else {
      R.phone = make('div', 'phone', pic);
      make('div', 'batt-cap', pic);
      make('div', 'batt-neck', pic);
      make('div', 'batt', pic);
      R.level = make('div', 'batt-level', make('div', 'batt-in', pic));
      R.limit = make('div', 'batt-limit', pic);
      R.pct = make('p', 'pct', pic);
      R.vids = make('div', 'vids', pic);
    }
  }

  const drawPic = {
    lift(S, solved) {
      const one = S.n === 1;
      R.plate.textContent = `Capacity ≤ ${S.C} kg`;
      R.ptag.textContent = `${S.p} kg`;
      R.person.style.left = one ? '191px' : '24px';
      R.boxes.style.left = one ? '353px' : '156px';
      const g = fitGrid(S.n, 148, 106, 460, 370, 6);
      setGrid(R.boxes, g, 148, 106);
      syncItems(R.boxes, S.n, 'box', '<img src="assets/svg/box.svg" alt=""><span class="kg-tag"></span>');
      [...R.boxes.children].forEach((b) => {
        b.lastElementChild.textContent = `${S.b} kg`;
        b.lastElementChild.hidden = g.s < 0.4;
      });
      const L = cur.val(S);
      R.fill.style.height = `${Math.min(100, (L / (S.C * 1.25)) * 100)}%`;
      R.fill.classList.toggle('over', L > S.C);
      R.doors.classList.toggle('closed', solved);
    },
    savings(S) {
      // the price line sits at 292.5px until the savings go well past it
      const px = 292.5 / Math.max(S.T, cur.val(S) / 1.2);
      const layer = (el, bottom, h, text) => {
        el.style.bottom = `${bottom}px`;
        el.style.height = `${h}px`;
        const s = el.firstElementChild;
        s.textContent = text;
        s.hidden = h < 16;
        s.style.fontSize = `${Math.min(24, h * 0.78)}px`;
      };
      layer(R.start, 0, S.a * px, `already ${rs(S.a)}`);
      syncItems(R.weeks, S.n, 'layer layer--week', '<span></span>');
      [...R.weeks.children].forEach((w, i) => layer(w, (S.a + i * S.s) * px, S.s * px, `week ${i + 1} · ${rs(S.s)}`));
      R.goal.style.bottom = `${40 + S.T * px}px`;
      R.price.textContent = `Price ${rs(S.T)}`;
    },
    battery(S) {
      const V = Math.max(0, cur.val(S));
      const low = cur.bad(S);
      R.level.style.height = `${V}%`;
      R.limit.style.top = `${400 - S.L * 2.41}px`;
      R.phone.classList.toggle('low', low);
      R.level.classList.toggle('low', low);
      R.pct.textContent = `${V}%`;
      setGrid(R.vids, fitGrid(S.n, 62.7, 43.8, 270, 60, 6), 62.7, 43.8);
      syncItems(R.vids, S.n, 'vid', '<img src="assets/svg/video.svg" alt="">');
    },
  };

  function drawScene() {
    const S = cur.S;
    const st = cur.status(S, cur.st.solved);
    drawPic[cur.key](S, cur.st.solved);
    $('lamp').textContent = st.lamp[0];
    $('lamp').className = `lamp ${st.lamp[1]}`;
    $('read').innerHTML = st.read;
    fitText($('read'), 38, 675 - 48 - $('lamp').offsetWidth);
    $('sum').innerHTML = `<span>${st.sum}<em class="${st.ok ? 'yes' : 'no'}">${st.note}</em></span>`;
    fitText($('sum').firstElementChild, 24, 680);
  }

  /* ======================================================================
     Set the numbers, try it out
     ====================================================================== */
  let inputs = {};
  function buildFields() {
    const box = $('fields');
    box.innerHTML = '';
    inputs = {};
    cur.fields.forEach((f) => {
      const id = `f-${f.k}`;
      const row = make('div', `field${f.pre ? ' field--pre' : ''}`, box);
      make('label', '', row, `${f.label}:`).htmlFor = id;
      const v = make('span', 'field-val', row);
      if (f.pre) make('span', 'unit', v, f.pre);
      const t = make('input', 'field-num', v);
      Object.assign(t, { type: 'text', inputMode: 'numeric', autocomplete: 'off', maxLength: 4, id });
      if (f.unit) make('span', 'unit', v, f.unit);
      const r = make('input', 'range', row);
      Object.assign(r, { type: 'range', min: f.min, max: f.max, step: f.step });
      r.setAttribute('aria-label', f.label);
      inputs[f.k] = { t, r };
      const set = (raw) => {
        const val = Math.min(f.max, Math.max(f.min, Math.round(raw / f.step) * f.step));
        if (cur.S[f.k] !== val) {
          cur.S[f.k] = val;
          cur.S.n = Math.min(cur.S.n, maxN(cur));
          resetAnswer(); // the answer and the questions were for the old numbers
        }
        renderPlay();
      };
      r.addEventListener('input', () => set(Number(r.value)));
      t.addEventListener('input', () => { t.value = t.value.replace(/\D/g, ''); });
      t.addEventListener('focus', () => t.select());
      t.addEventListener('change', () => set(t.value === '' ? cur.S[f.k] : Number(t.value)));
      t.addEventListener('keydown', (e) => { if (e.key === 'Enter') t.blur(); });
    });
  }

  function renderPlay() {
    const S = cur.S;
    const { solved } = cur.st;
    cur.fields.forEach((f) => {
      const { t, r } = inputs[f.k];
      t.value = S[f.k];
      r.value = S[f.k];
      r.style.setProperty('--p', `${17.5 + ((S[f.k] - f.min) / (f.max - f.min)) * (878 - 35)}px`);
    });
    const setup = cur.setup(S);
    $('count').textContent = `${cur.count}: ${S.n}`;
    $('addBtn').disabled = solved || S.n >= maxN(cur);
    $('remBtn').disabled = solved || S.n <= 1;
    $('checkBtn').disabled = solved || !!setup;
    const fb = setup ? { kind: 'setup', t: TX.adjust, d: setup } : cur.st.fb;
    $('feedback').hidden = !fb;
    if (fb) {
      $('feedback').className = `feedback feedback--${fb.kind}`;
      $('feedback').innerHTML = `<strong>${fb.t}</strong><span>${fb.d}</span>`;
    }
    $('buildBtn').hidden = !solved;
    drawScene();
  }

  function move(d) {
    const n = cur.S.n + d;
    if (cur.st.solved || n < 1 || n > maxN(cur)) return false;
    cur.S.n = n;
    cur.st.fb = null;
    renderPlay();
    if (d > 0 && cur.bad(cur.S)) replay($('scene'), 'shake');
    return true;
  }
  // one click moves by one; holding the button repeats
  function wireStep(btn, d) {
    let t = 0;
    let held = false;
    const stop = () => clearTimeout(t);
    const tick = (ms) => { t = setTimeout(() => { held = true; if (move(d)) tick(90); }, ms); };
    btn.addEventListener('pointerdown', () => { stop(); held = false; tick(450); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((e) => btn.addEventListener(e, stop));
    window.addEventListener('blur', stop);
    btn.addEventListener('click', () => { if (!held) move(d); held = false; });
  }
  wireStep($('addBtn'), 1);
  wireStep($('remBtn'), -1);

  $('checkBtn').addEventListener('click', () => {
    const fb = cur.judge(cur.S);
    cur.st.fb = fb;
    cur.st.solved = fb.kind === 'good';
    renderPlay();
    if (fb.kind === 'bad') replay($('scene'), 'shake');
    if (cur.st.solved) $('buildBtn').focus({ preventScroll: true });
  });

  $('newBtn').addEventListener('click', () => {
    const key = (s) => cur.fields.map((f) => s[f.k]).join();
    for (let i = 0; i < 300; i++) {
      const c = { ...cur.S, ...cur.random() };
      const inRange = cur.fields.every((f) => c[f.k] >= f.min && c[f.k] <= f.max);
      if (inRange && !cur.setup(c) && key(c) !== key(cur.S)) { Object.assign(cur.S, c); break; }
    }
    cur.S.n = 1;
    resetAnswer();
    renderPlay();
  });

  /* ======================================================================
     Build the inequality: six questions, then the full solution
     ====================================================================== */
  function showView(v) {
    cur.st.view = v;
    $('play').hidden = v !== 'play';
    $('quizCard').hidden = v !== 'quiz';
    if (v === 'quiz') renderQuiz();
  }
  $('buildBtn').addEventListener('click', () => {
    if (!cur.st.quiz) cur.st.quiz = { i: 0, qs: cur.quiz(cur.S) };
    showView('quiz');
    focusIn($('quizBody'));
  });
  $('quizClose').addEventListener('click', () => {
    showView('play');
    $('buildBtn').focus({ preventScroll: true });
  });

  // done, wrong, pick and msg are kept on each question, so closing the card loses nothing
  function renderQuiz() {
    const Z = cur.st.quiz;
    const body = $('quizBody');
    body.innerHTML = '';
    if (Z.i >= Z.qs.length) { renderSolution(body); return; }
    const q = Z.qs[Z.i];
    $('quizTitle').textContent = TX.quizTitle;
    $('quizProg').textContent = TX.progress(Z.i + 1, Z.qs.length);
    make('p', 'q-text', body, q.q);
    const work = make('div', 'q-work', body);
    work.id = 'quizWork';
    if (q.type === 'mcq') renderMcq(q, work); else renderFill(q, work);
    const fb = make('p', `q-fb${q.done ? ' ok' : ''}`, body, q.done ? q.why : q.msg || '');
    fb.setAttribute('role', 'status');
    if (q.done) {
      const b = make('button', 'btn btn--next', body, Z.i === Z.qs.length - 1 ? TX.seeSolution : TX.next);
      b.addEventListener('click', () => {
        Z.i++;
        renderQuiz();
        if (Z.i === Z.qs.length) { burst(); $('quizClose').focus({ preventScroll: true }); } else focusIn(body);
      });
      b.focus({ preventScroll: true });
    }
  }
  const wrongMsg = (m) => `${TX.notQuite} ${m}`;

  function renderMcq(q, work) {
    q.wrong = q.wrong || [];
    q.opts.forEach((o, j) => {
      const bad = q.wrong.includes(j);
      const b = make('button', `opt${bad ? ' no' : ''}${q.done && j === q.ans ? ' yes' : ''}`, work, o);
      b.disabled = bad || !!q.done;
      b.addEventListener('click', () => {
        if (j === q.ans) q.done = true;
        else { q.wrong.push(j); q.msg = wrongMsg(q.hint); }
        renderQuiz();
        if (!q.done) {
          replay($('quizWork').children[j], 'shake');
          focusIn($('quizWork'));
        }
      });
    });
  }

  const escSign = (o) => (o === '<' ? '&lt;' : o);
  // two boxes (sign and number) filled by tapping the tiles below them
  function renderFill(q, work) {
    q.pick = q.pick || q.parts.map(() => null);
    q.bad = q.bad || [];
    const eq = make('div', 'eq', work, `<span>${q.lhs}</span>`);
    q.parts.forEach((p, k) => {
      const v = q.pick[k];
      make('span', `slot${v === null ? ' empty' : ''}${q.done ? ' yes' : ''}${q.bad.includes(k) ? ' no' : ''}`, eq, v === null ? '?' : escSign(p.opts[v]));
    });
    q.parts.forEach((p, k) => {
      const row = make('div', 'tiles', work);
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', p.label);
      make('span', 'tiles-lbl', row, `${p.label}:`);
      p.opts.forEach((o, j) => {
        const on = q.pick[k] === j;
        const b = make('button', `tile${on ? ' on' : ''}`, row, escSign(o));
        b.setAttribute('aria-pressed', String(on));
        b.dataset.t = `${k}-${j}`;
        b.disabled = !!q.done;
        b.addEventListener('click', () => {
          q.pick[k] = j;
          q.bad = [];
          q.msg = '';
          renderQuiz();
          focusIn($('quizBody'), `[data-t="${k}-${j}"]`);
        });
      });
    });
    if (q.done) return;
    const c = make('button', 'btn btn--qcheck', work, TX.check);
    c.addEventListener('click', () => {
      if (q.pick.includes(null)) q.msg = TX.fillAll;
      else {
        q.bad = [0, 1].filter((k) => q.pick[k] !== q.parts[k].ans);
        if (q.bad.length) q.msg = wrongMsg(q.bad.map((k) => q.parts[k].hint).join(' '));
        else q.done = true;
      }
      renderQuiz();
      if (!q.done) {
        focusIn($('quizBody'), '.btn--qcheck');
        $('quizBody').querySelectorAll('.slot.no').forEach((s) => replay(s, 'shake'));
      }
    });
  }

  function renderSolution(body) {
    const sol = cur.solution(cur.S);
    $('quizTitle').textContent = TX.solutionTitle;
    $('quizProg').textContent = TX.allDone;
    const ol = make('ol', 'steps', body);
    sol.steps.forEach(([why, eq, cls]) => make('li', cls || '', ol, `<span class="why">${why}</span><span class="step-eq">${eq}</span>`));
    make('p', 'answer', body, sol.answer);
    make('div', 'nl', body, numberLine(sol.line));
    make('p', 'nl-cap', body, sol.cap);
  }

  // up to 14 whole numbers; a longer line is cut to the part around the boundary
  function numberLine({ q, m, label, on, ring, more }) {
    const last = Math.max(m + (more ? 3 : 2), Math.ceil(q) + 1);
    const first = last > 13 ? last - 10 : 0;
    const W = 780;
    const x0 = first ? 64 : 30;
    const x1 = W - 60;
    const y = 48;
    const px = (v) => x0 + ((v - first) * (x1 - x0)) / (last - first);
    const ink = '#5a6775';
    const ok = '#1e9b3c';
    let s = `<svg viewBox="0 0 ${W} 88" width="${W}" height="88" role="img" aria-label="Number line. Allowed: ${more ? `${m} and every whole number after it` : `0 to ${m}`}.">`;
    s += `<line x1="${first ? 34 : x0 - 14}" y1="${y}" x2="${x1 + 40}" y2="${y}" stroke="${ink}" stroke-width="2"/><path d="M${x1 + 46} ${y}l-11-6v12z" fill="${ink}"/>`;
    if (first) s += `<text x="18" y="${y + 5}" text-anchor="middle" font-size="22" fill="${more ? ink : ok}">…</text>`;
    for (let i = first; i <= last; i++) {
      const f = on(i);
      s += `<circle cx="${px(i)}" cy="${y}" r="9" fill="${f ? ok : '#fff'}" stroke="${f ? ok : ink}" stroke-width="2"/>`;
      s += `<text x="${px(i)}" y="${y + 34}" text-anchor="middle" font-size="20">${i}</text>`;
    }
    if (more) s += `<text x="${x1 + 26}" y="${y - 10}" text-anchor="middle" font-size="24" font-weight="700" fill="${ok}">…</text>`;
    if (!Number.isInteger(q)) {
      s += `<line x1="${px(q)}" y1="${y - 24}" x2="${px(q)}" y2="${y + 12}" stroke="#e9751a" stroke-width="4"/><text x="${px(q)}" y="${y - 29}" text-anchor="middle" font-size="19" font-weight="700" fill="#b4500a">${label}</text>`;
    } else if (ring) {
      s += `<circle cx="${px(q)}" cy="${y}" r="14" fill="none" stroke="#ff2626" stroke-width="3"/><text x="${px(q)}" y="${y - 22}" text-anchor="middle" font-size="18" font-weight="700" fill="#e00000">${TX.notAllowed}</text>`;
    }
    return `${s}</svg>`;
  }

  /* ---------- confetti: the shared Lottie animation, played over the task panel ---------- */
  const CONFETTI_SIZE = 720;
  function burst() {
    if (reduce || !window.lottie || !window.CONFETTI_ANIM) return;
    const c = make('div', 'confetti-lottie', $('fx'));
    Object.assign(c.style, { left: `${1369 - CONFETTI_SIZE / 2}px`, top: '200px', width: `${CONFETTI_SIZE}px`, height: `${CONFETTI_SIZE}px` });
    const anim = window.lottie.loadAnimation({
      container: c, renderer: 'svg', loop: false, autoplay: true,
      animationData: JSON.parse(JSON.stringify(window.CONFETTI_ANIM)), // lottie changes the data it is given
    });
    let over = false;
    const done = () => { if (!over) { over = true; anim.destroy(); c.remove(); } };
    anim.addEventListener('complete', done);
    setTimeout(done, 4000);
  }

  /* ======================================================================
     Tabs
     ====================================================================== */
  function select(sc) {
    cur = sc;
    list.forEach((s) => {
      s.btn.setAttribute('aria-selected', String(s === cur));
      s.btn.tabIndex = s === cur ? 0 : -1;
    });
    $('sceneTitle').textContent = cur.title;
    $('lede').textContent = cur.lede;
    $('remBtn').textContent = cur.rem;
    $('addBtn').textContent = cur.add;
    $('checkBtn').textContent = cur.check;
    buildPic();
    buildFields();
    renderPlay();
    showView(cur.st.view);
  }
  list.forEach((sc, i) => {
    const b = make('button', `tab tab--${sc.key}`, $('tabs'), sc.tab);
    b.setAttribute('role', 'tab');
    b.addEventListener('click', () => { if (sc !== cur) select(sc); });
    b.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      const t = list[(i + d + list.length) % list.length];
      select(t);
      t.btn.focus({ preventScroll: true });
    });
    sc.btn = b;
  });

  /* ======================================================================
     How to play: a spotlight with one short text per step
     ====================================================================== */
  const tour = { i: 0, steps: [], lastFocus: null };
  function tourFor() {
    if (cur.st.view === 'play') return C.tour.play;
    const Z = cur.st.quiz;
    return Z.i >= Z.qs.length ? C.tour.solution : C.tour[Z.qs[Z.i].type];
  }
  function startTour() {
    Object.assign(tour, { i: 0, steps: tourFor(), lastFocus: document.activeElement });
    document.body.classList.add('has-tour');
    $('tour').hidden = false;
    showStep();
  }
  function endTour() {
    $('tour').hidden = true;
    document.body.classList.remove('has-tour');
    if (tour.lastFocus && tour.lastFocus.isConnected) tour.lastFocus.focus({ preventScroll: true });
  }
  function showStep() {
    const n = tour.steps.length;
    $('tourStep').textContent = `Step ${tour.i + 1} of ${n}`;
    $('tourText').textContent = tour.steps[tour.i].text;
    $('tourPrev').disabled = tour.i === 0;
    $('tourNext').textContent = tour.i === n - 1 ? 'Done' : 'Next';
    positionTour();
    $('tourNext').focus({ preventScroll: true });
  }
  function positionTour() {
    if ($('tour').hidden) return;
    const r = stageRect(document.querySelector(tour.steps[tour.i].sel));
    const card = $('tourCard');
    const pad = 10;
    Object.assign($('tourSpot').style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.right - r.left + pad * 2}px`, height: `${r.bottom - r.top + pad * 2}px` });
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const gap = pad + 24;
    const inX = (x) => Math.min(Math.max(x, 24), 1920 - cw - 40);
    const inY = (y) => Math.min(Math.max(y, 40), 1080 - ch - 24);
    let left;
    let top;
    if (r.left - gap - cw > 20) { left = r.left - gap - cw; top = inY(r.top); }
    else if (r.right + gap + cw < 1880) { left = r.right + gap; top = inY(r.top); }
    else { left = inX(r.left); top = r.bottom + gap + ch < 1060 ? r.bottom + gap : inY(r.top - gap - ch); }
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  }
  $('helpBtn').addEventListener('click', startTour);
  $('tourNext').addEventListener('click', () => { if (tour.i < tour.steps.length - 1) { tour.i++; showStep(); } else endTour(); });
  $('tourPrev').addEventListener('click', () => { if (tour.i > 0) { tour.i--; showStep(); } });
  $('tourSkip').addEventListener('click', endTour);
  document.addEventListener('keydown', (e) => {
    if ($('tour').hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); endTour(); }
    if (e.key === 'Tab') {
      const f = [$('tourSkip'), $('tourPrev'), $('tourNext')].filter((b) => !b.disabled);
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* ---------- start ---------- */
  $('setHead').textContent = TX.setNumbers;
  $('newBtn').textContent = TX.newNumbers;
  $('tryHead').textContent = TX.tryIt;
  $('buildBtn').textContent = TX.build;
  window.addEventListener('resize', () => { fitStage(); positionTour(); });
  fitStage();
  select(cur);
  // text is measured to fit, so measure it again once Roboto has loaded
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawScene);
}());
