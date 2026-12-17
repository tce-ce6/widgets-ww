/* Building Linear Equations (wg244)
   Four everyday situations, each with Total = fixed amount + amount per unit × x.
   The student sets the prices, fills a table, builds the rule and then forms and solves an equation.
   Game logic follows the reference prototype; layout follows the XD. */
(function () {
  'use strict';

  const C = window.LEQ_CONTENT;
  const TX = C.text;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const pic = $('pic');
  const body = $('rpBody');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rs = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };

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

  /* ---------- DOM helpers ---------- */
  function make(tag, cls, parent, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function place(e, left, top, w, h) {
    if (left !== null && left !== undefined) e.style.left = `${left}px`;
    if (top !== null && top !== undefined) e.style.top = `${top}px`;
    if (w) e.style.width = `${w}px`;
    if (h) e.style.height = `${h}px`;
    return e;
  }
  function button(cls, parent, html, label) {
    const b = make('button', cls, parent, html);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    return b;
  }

  /* ---------- state ---------- */
  const S = C.situations;
  S.forEach((s) => { s.state = { base: s.base[3], rate: s.rate[3], x: s.x0 }; });
  let cur = S[0];
  let step = 0;
  let P = null;
  let tourOpen = false;
  const B = () => cur.state.base;
  const R = () => cur.state.rate;

  function decoy() {
    let d;
    do { d = rand(2, 9); } while (d === B() || d === R());
    return d;
  }
  function freshProgress() {
    const d = decoy();
    P = {
      done: [false, false, false, false],
      tried: false, // step 1: a slider has been moved
      moved: [false, false, false, false], // Next has been pressed on this step
      t1: { vals: {}, shown: {}, active: 0, done: false },
      t2: { sub: 0, slots: [null, null, null], decoy: d, order: shuffle([0, 1, 2, 3]), testX: 4 },
      t3: null,
    };
    newQuestion();
  }
  function newQuestion() {
    let x;
    do { x = rand(3, cur.max - 1); } while (P.t3 && x === P.t3.x);
    P.t3 = {
      x, T: B() + R() * x, name: C.names[rand(0, C.names.length - 1)],
      sub: 0, slots: [null, null, null], decoy: decoy(), order: shuffle([0, 1, 2, 3]),
    };
    P.done[3] = false;
  }

  /* ======================================================================
     The picture (left panel)
     ====================================================================== */
  const KM = 42.15; // taxi: stage pixels per km on the road
  const SC = {};
  function drawScene() {
    pic.innerHTML = '';
    $('sceneTab').textContent = cur.panel;
    $('story').textContent = cur.story;
    $('meterLbl').textContent = TX.totalLabel;
    if (cur.key === 'taxi') {
      place(make('div', 'road', pic));
      place(make('div', 'road-lines', pic));
      for (let i = 0; i <= cur.max; i++) {
        const x = 195 + i * KM;
        place(make('div', `tick${i % 5 === 0 ? ' tick--major' : ''}`, pic), x);
        if (i % 5 === 0) place(make('span', 'tick-num', pic, i), x);
      }
      place(make('div', 'start-line', pic));
      SC.badge = place(make('div', 'badge', pic), 195.5, 250);
      const car = make('img', 'taxi', pic);
      car.src = 'assets/svg/taxi.svg'; car.alt = '';
      SC.car = place(car, 114, 396.9);
      SC.pill = place(make('div', 'pill pill--taxi', pic), 199.5, 337);
      SC.cells = null;
    } else {
      const d = cur.device;
      const g = cur.grid;
      const im = make('img', 'device', pic);
      im.src = d.src; im.alt = '';
      place(im, d.box[0], d.box[1], d.box[2], d.box[3]);
      SC.badge = place(make('div', 'badge', pic), d.cx, d.badgeTop);
      if (d.caption) place(make('p', 'caption', pic, d.caption), d.cx, d.captionTop);
      SC.pill = place(make('div', 'pill', pic), d.cx, d.pillTop);
      SC.car = null;
      SC.cells = [];
      for (let i = 0; i < cur.max; i++) {
        const c = place(make('div', 'cell', pic), g.x0 + (i % g.cols) * g.dx, g.y0 + Math.floor(i / g.cols) * g.dy, g.w, g.h);
        place(make('span', 'u', c, esc(g.label(i + 1))), null, g.labelTop);
        SC.cells.push({ c, p: place(make('span', 'p', c), null, g.priceTop) });
      }
    }
  }
  // show a value of x in the picture; the Total box shows the amount or "?"
  function showRide(x, reveal) {
    cur.state.x = x;
    SC.badge.innerHTML = `<small>${esc(cur.badge)}</small><b>${rs(B())}</b>`;
    // taxi: once the prices are set (step 2 onwards) the pill shows the chosen fare per km
    SC.pill.textContent = SC.car && step > 0 ? `${rs(R())}/km` : `x = ${x} ${cur.unit(x)}`;
    if (SC.car) {
      SC.car.style.left = `${114 + x * KM}px`;
      SC.pill.style.left = `${199.5 + x * KM}px`;
    } else {
      SC.cells.forEach((k, i) => { k.c.classList.toggle('on', i < x); k.p.textContent = `+${rs(R())}`; });
    }
    $('total').textContent = reveal ? rs(B() + R() * x) : '₹?';
  }
  function pop() {
    const m = $('meter');
    m.classList.remove('pop');
    void m.offsetWidth;
    m.classList.add('pop');
    later(() => m.classList.remove('pop'), 220);
  }

  /* ======================================================================
     Chrome: tabs, stepper, back / next
     ====================================================================== */
  $('selectLbl').textContent = TX.selectSituation;
  S.forEach((s) => {
    const b = button('tab', $('tabs'), esc(s.tab));
    b.setAttribute('role', 'tab');
    b.addEventListener('click', () => {
      if (s === cur && step === 0) return;
      cur = s; step = 0;
      drawScene(); freshProgress(); render();
    });
    s.btn = b;
  });
  const STEP_X = [385, 677, 941, 1218];
  C.steps.forEach((name, i) => {
    const b = button('sbtn', $('stepper'), `<span class="n">${i + 1}</span><span class="t">${esc(name)}</span>`);
    b.style.left = `${STEP_X[i] - 370}px`;
    b.addEventListener('click', () => { if (step !== i) { step = i; render(); } });
  });
  $('backBtn').textContent = TX.back;
  $('backBtn').addEventListener('click', () => { if (step > 0) { step--; render(); } });
  $('nextBtn').addEventListener('click', () => { if (step < 3) { P.moved[step] = true; step++; render(); } });

  function markDone(i) { P.done[i] = true; chrome(); }
  function chrome() {
    S.forEach((s) => s.btn.setAttribute('aria-selected', String(s === cur)));
    document.querySelectorAll('.sbtn').forEach((b, i) => {
      if (i === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.classList.toggle('done', P.done[i] && i !== step);
    });
    $('backBtn').disabled = step === 0;
    $('nextBtn').hidden = step === 3;
    $('nextBtn').textContent = step < 3 ? TX.next + C.steps[step + 1] : '';
    // Next blinks once the activity is finished, until it is pressed
    $('nextBtn').classList.toggle('blink', step < 3 && P.done[step] && !P.moved[step] && (step > 0 || P.tried));
  }

  function render() {
    clearTimers();
    chrome();
    $('taskTab').textContent = C.steps[step];
    body.innerHTML = '';
    [renderPrices, renderTable, renderRule, renderEquation][step]();
    if (tourOpen) requestAnimationFrame(positionTour);
  }

  /* ---------- feedback ---------- */
  // kind: bad | good | info | hint | yes
  function fbHtml(kind, html) {
    if (kind === 'hint') return `<div class="hintbox"><img src="assets/svg/bulb.svg" alt=""><span>${html}</span></div>`;
    if (kind === 'yes') return `<div class="yesbox">${html}</div>`;
    return `<p class="fb-text fb-text--${kind}">${html}</p>`;
  }
  function setFb(el, kind, html) {
    el.innerHTML = kind ? fbHtml(kind, html) : '';
  }
  function actsRow(parent, opts) {
    const row = make('div', 'acts', parent);
    const out = {};
    if (opts.check !== false) out.check = button('btn btn--check', row, TX.check);
    out.hint = button('btn btn--hint', row, TX.hint);
    out.show = button('btn btn--show', row, TX.showAnswer);
    return out;
  }
  function numInput(cls, label) {
    const i = make('input', cls);
    i.type = 'text';
    i.inputMode = 'numeric';
    i.autocomplete = 'off';
    i.maxLength = 4;
    i.setAttribute('aria-label', label);
    i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, ''); i.classList.remove('no'); });
    return i;
  }
  const numOf = (el) => (el && el.value.trim() !== '' ? Number(el.value) : NaN);
  function shake(el) {
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }

  /* ======================================================================
     Step 1: set the prices
     ====================================================================== */
  function renderPrices() {
    $('lead').textContent = '';
    const st = cur.state;
    place(make('p', 's-lbl', body, `${esc(cur.baseName)} <small>${TX.paidOnce}</small>`), null, 157);
    place(make('p', 's-lbl', body, esc(cur.rateName)), null, 330);
    place(make('p', 's-lbl', body, TX.tryIt + esc(cur.xTry)), null, 502);
    const cb = place(make('div', 's-chip s-chip--base', body), null, 142);
    const cr = place(make('div', 's-chip s-chip--rate', body), null, 313);
    const cx = place(make('div', 's-chip s-chip--x', body), null, 486);
    const slider = (cls, top, [min, max, stp], value, label) => {
      const r = make('input', `range ${cls}`, body);
      Object.assign(r, { type: 'range', min, max, step: stp, value });
      r.setAttribute('aria-label', label);
      return place(r, null, top);
    };
    const sb = slider('range--base', 199, cur.base, st.base, cur.baseName);
    const sr = slider('range--rate', 372, cur.rate, st.rate, cur.rateName);
    const sx = slider('range--x', 544, [0, cur.max, 1], st.x, cur.xName);
    const sum = make('div', 'sum', body);
    sum.setAttribute('aria-live', 'polite');

    const fill = (r) => {
      const f = (r.value - r.min) / (r.max - r.min);
      r.style.setProperty('--p', `${17.5 + f * 565}px`);
    };
    const upd = () => {
      [sb, sr, sx].forEach(fill);
      const x = Number(sx.value);
      cb.innerHTML = `<small>₹</small>${B()}`;
      cr.innerHTML = `<small>₹</small>${R()}`;
      cx.textContent = `${x} ${cur.chipUnit(x)}`;
      showRide(x, true);
      sum.textContent = `${rs(B())} + ${x} × ${rs(R())} = ${rs(B() + R() * x)}`;
    };
    // a new price makes the table, rule and question out of date, so they start again
    sb.addEventListener('input', () => { st.base = Number(sb.value); freshProgress(); markDone(0); upd(); });
    sr.addEventListener('input', () => { st.rate = Number(sr.value); freshProgress(); markDone(0); upd(); });
    sx.addEventListener('input', upd);
    [sb, sr, sx].forEach((r) => r.addEventListener('change', () => { P.tried = true; chrome(); }));
    markDone(0);
    upd();
  }

  /* ======================================================================
     Step 2: fill the table
     ====================================================================== */
  const XS = [0, 1, 2, 3, 4, 5];
  function renderTable() {
    $('lead').textContent = cur.key === 'taxi' ? TX.tableLead : TX.tableLeadOther;
    const t = P.t1;
    const v = t.vals;
    const firstEmpty = () => XS.find((k) => v[k] === undefined);
    if (t.active === undefined || (v[t.active] !== undefined && !t.done)) t.active = firstEmpty();

    const tbl = make('div', 'tbl', body);
    make('p', 't-head', tbl, esc(cur.tableHead));
    place(make('p', 't-head', tbl, `${esc(cur.total)} ₹`), null, 133);
    const xc = [];
    const ins = [];
    XS.forEach((x) => {
      const c = place(button('box xc', tbl, String(x), `x = ${x}`), x * 95, 43);
      xc.push(c);
      const i = numInput('box tin', `${cur.total} for x = ${x}`);
      tbl.appendChild(i);
      place(i, x * 95, 176);
      if (v[x] !== undefined) { i.value = v[x]; i.readOnly = true; i.classList.add('ok'); if (t.shown[x]) i.classList.add('shown'); }
      ins.push(i);
    });
    const changeRow = [];
    changeRow.push(place(make('p', 't-head', tbl, TX.change), 0, 238));
    XS.slice(1).forEach((x) => changeRow.push(place(make('p', 't-change', tbl, `+${R()}`), x * 95, 238)));
    const showChange = (on) => changeRow.forEach((e) => { e.hidden = !on; });
    showChange(t.done);

    const A = actsRow(body, {});
    place(A.check.parentNode, null, 545);
    const fb = place(make('div', 'fb', body), null, 640);
    fb.setAttribute('role', 'status');

    function say(kind, html) {
      fb.style.top = `${{ hint: 633, yes: 697, bad: 640 }[kind] || 616}px`;
      setFb(fb, kind, html);
    }
    function sayDone(lastMsg) {
      fb.style.top = '616px';
      fb.innerHTML = `<p class="note">At x = 0 you still pay <span class="amt">${rs(B())}</span>, the ${esc(cur.baseName.toLowerCase())}.<br>Each time x goes up by 1, the ${esc(cur.total.toLowerCase())} goes up by <span class="amt">${rs(R())}</span>.</p>${lastMsg ? fbHtml('yes', lastMsg) : ''}`;
      fb.style.gap = '23px';
    }
    function dims() {
      ins.forEach((i, x) => {
        i.classList.toggle('on', x === t.active && v[x] === undefined);
        i.classList.toggle('dim', x !== t.active && v[x] === undefined);
      });
      xc.forEach((c, x) => c.classList.toggle('on', x === t.active));
    }
    function activate(x, focus) {
      if (x === undefined) return;
      t.active = x;
      dims();
      showRide(x, v[x] !== undefined);
      if (focus && v[x] === undefined) ins[x].focus({ preventScroll: true });
    }
    function lockActs(on) { [A.check, A.hint, A.show].forEach((b) => { b.disabled = on; }); }
    function accept(x, shown) {
      const n = B() + R() * x;
      const el = ins[x];
      v[x] = n;
      if (shown) t.shown[x] = true;
      el.value = n; el.readOnly = true;
      el.classList.remove('no', 'on', 'dim');
      el.classList.add('ok');
      if (shown) el.classList.add('shown');
      showRide(x, true); pop();
      const msg = `${rs(B())} + ${x} × ${rs(R())} = ${rs(n)}`;
      const nx = firstEmpty();
      if (nx === undefined) {
        t.done = true;
        showChange(true);
        sayDone(shown ? `Answer: ${msg}` : `Yes! ${msg}`);
        lockActs(true);
        dims();
        markDone(1);
      } else {
        if (shown) say('hint', `Answer: ${msg}`); else say('yes', `Yes! ${msg}`);
        activate(nx, true);
      }
    }
    function check() {
      const x = t.active;
      if (x === undefined || v[x] !== undefined) return;
      const n = numOf(ins[x]);
      if (Number.isNaN(n)) { say('bad', `Type the ${esc(cur.total.toLowerCase())} for x = ${x} first.`); ins[x].focus({ preventScroll: true }); return; }
      if (n === B() + R() * x) accept(x, false);
      else {
        ins[x].classList.add('no');
        shake(ins[x]);
        say('bad', `Not yet for x = ${x}. ${TX.tryAgain}`);
      }
    }
    XS.forEach((x) => {
      xc[x].addEventListener('click', () => activate(x, true));
      ins[x].addEventListener('focus', () => { if (t.active !== x) activate(x, false); });
      ins[x].addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    });
    A.check.addEventListener('click', check);
    A.hint.addEventListener('click', () => {
      const x = t.active;
      if (x === undefined || v[x] !== undefined) return;
      if (x === 0) say('hint', 'At x = 0 you have not used anything yet. Which amount do you still pay?');
      else if (v[x - 1] !== undefined) say('hint', `The ${esc(cur.total.toLowerCase())} for x = ${x - 1} was ${rs(v[x - 1])}. ${esc(cur.oneMore)} adds ${rs(R())}.`);
      else say('hint', `Start with ${rs(B())}. Then add ${x} × ${rs(R())} = ${rs(R() * x)}.`);
    });
    A.show.addEventListener('click', () => { if (t.active !== undefined && v[t.active] === undefined) accept(t.active, true); });

    if (t.done) { sayDone(''); lockActs(true); }
    activate(t.active === undefined ? 5 : t.active, false);
    if (!t.done) later(() => { if (ins[t.active]) ins[t.active].focus({ preventScroll: true }); }, 60);
  }

  /* ======================================================================
     Shared by steps 3 and 4: the column, tiles and the list of answers
     ====================================================================== */
  function column(top) {
    const col = place(make('div', 'col', body), 1223, top, 600);
    col.style.display = 'flex';
    col.style.flexDirection = 'column';
    return col;
  }
  function doneList(parent, items, fresh) {
    const list = make('div', 'done-list', parent);
    list.style.position = 'relative';
    list.style.left = '34px';
    items.forEach((html, i) => {
      const d = make('div', `ans${fresh && i === items.length - 1 ? ' in' : ''}`, list, `<img src="assets/svg/tick.svg" alt="">${html}`);
      d.setAttribute('role', 'listitem');
    });
    list.setAttribute('role', 'list');
    list.hidden = !items.length;
    return list;
  }
  function feedbackBox(parent) {
    const fb = make('div', 'fb', parent);
    fb.style.position = 'relative';
    fb.style.left = '11px';
    fb.setAttribute('role', 'status');
    return fb;
  }
  // slots: indexes into tiles (or null); tiles: [{v, cls}]
  function slotBtn(t, i, tiles, locked) {
    const idx = t.slots[i];
    const tl = idx === null ? null : tiles[idx];
    const b = button(`box slot${tl ? ' filled' : ''}${!locked && t.slots.indexOf(null) === i ? ' next' : ''}`, null, tl ? esc(tl.v) : '?', `Box ${i + 1}${tl ? `: ${tl.v}` : ''}`);
    if (!tl || locked) b.disabled = true;
    b.dataset.slot = i;
    return b;
  }
  function wireTiles(row, t, rerender) {
    row.querySelectorAll('[data-tile]').forEach((b) => b.addEventListener('click', () => {
      const i = t.slots.indexOf(null);
      if (i < 0) return;
      t.slots[i] = Number(b.dataset.tile);
      rerender(true);
    }));
    row.querySelectorAll('[data-slot]').forEach((b) => b.addEventListener('click', () => {
      t.slots[Number(b.dataset.slot)] = null;
      rerender(true);
    }));
  }
  function tileRow(parent, t, tiles, locked) {
    const row = make('div', 'tiles', parent);
    t.order.forEach((i) => {
      const used = t.slots.includes(i);
      const b = button(`box tile${used ? ' used' : ''}`, row, esc(tiles[i].v));
      b.dataset.tile = i;
      if (used || locked) b.disabled = true;
    });
    return row;
  }
  function focusTile() {
    const b = body.querySelector('[data-tile]:not(:disabled)') || body.querySelector('.btn--check:not(:disabled)');
    if (b) b.focus({ preventScroll: true });
  }

  /* ======================================================================
     Step 3: build the rule
     ====================================================================== */
  function renderRule(keepFocus) {
    $('lead').textContent = TX.oneAtATime;
    body.innerHTML = '';
    const t = P.t2;
    const b = B();
    const r = R();
    const tiles = [{ v: String(b) }, { v: 'x' }, { v: String(r) }, { v: String(t.decoy) }];
    const done = [];
    if (t.sub > 0) done.push(`The changing quantity is <b class="c-x">x</b> = ${esc(cur.xShort)}`);
    if (t.sub > 1) done.push(`<b class="c-b">${rs(b)}</b> is paid once. <b class="c-r">${rs(r)}</b> is paid for ${esc(cur.each)}.`);
    if (t.sub > 2) done.push(`${esc(cur.total)} = <span class="c-b">${b}</span> + <span class="c-r">${r}</span> × <span class="c-x">x</span> = <span class="c-b">${b}</span> + <span class="c-r">${r}</span><span class="c-x">x</span>`);

    // the answers so far come first, under the lead line; the next question follows them
    const col = column(done.length ? 193 : 237);
    doneList(col, done, keepFocus === 'fresh');
    const ask = make('p', 'ask', col);
    if (done.length) ask.style.marginTop = '28px';
    ask.style.position = 'relative';
    ask.style.left = '0';
    const work = make('div', 'work', col);
    work.style.position = 'relative';
    work.style.left = '0';
    work.style.marginTop = '15px';
    let A = null;
    if (t.sub < 3) {
      A = actsRow(col, { check: t.sub === 2 });
      A.hint.parentNode.style.position = 'relative';
      A.hint.parentNode.style.left = '0';
      A.hint.parentNode.style.marginTop = t.sub === 2 ? '59px' : '50px';
    }
    const fb = feedbackBox(col);
    fb.style.marginTop = done.length ? '30px' : '51px';
    const say = (kind, html) => setFb(fb, kind, html);
    const lock = () => body.querySelectorAll('button, input').forEach((e) => { e.disabled = true; });

    if (t.sub < 2) {
      showRide(cur.state.x || 3, true);
      const correct = t.sub === 0 ? 2 : 0;
      ask.textContent = t.sub === 0 ? `Which one changes from one ${cur.ride} to the next?` : 'Which amount is paid only once?';
      const opts = t.sub === 0
        ? [[0, `${cur.baseName} ${rs(b)}`], [1, `${cur.rateName} ${rs(r)}`], [2, cur.xName]]
        : [[1, rs(r)], [0, rs(b)]];
      const wrap = make('div', 'choices', work);
      opts.forEach(([a, label]) => {
        const btn = button('box choice', wrap, esc(label));
        btn.addEventListener('click', () => {
          if (a === correct) {
            btn.classList.add('right');
            lock();
            say('good', t.sub === 0 ? `The changing quantity is x = ${esc(cur.xShort)}` : `${rs(b)} is paid once. ${rs(r)} is paid for ${esc(cur.each)}.`);
            later(() => { t.sub++; renderRule('fresh'); }, 1300);
          } else {
            wrap.querySelectorAll('.choice').forEach((c) => c.classList.remove('wrong'));
            btn.classList.add('wrong');
            shake(btn);
            say('bad', t.sub === 0
              ? `${esc(label)} is the same for every ${esc(cur.ride)}. ${TX.tryAgain}`
              : `${rs(r)} is paid again for ${esc(cur.each)}, so it grows. ${TX.tryAgain}`);
          }
        });
      });
      A.hint.addEventListener('click', () => say('hint', t.sub === 0
        ? `The prices stay the same every time. What is different from one ${esc(cur.ride)} to the next? Look at the picture.`
        : 'Look at your table: which amount did you pay even when x = 0?'));
      A.show.addEventListener('click', () => {
        const btn = wrap.children[opts.findIndex((o) => o[0] === correct)];
        btn.classList.add('right');
        lock();
        say('hint', t.sub === 0 ? `Answer: ${esc(cur.xName)}. It changes, so we call it x.` : `Answer: ${rs(b)}, the ${esc(cur.baseName.toLowerCase())}.`);
        later(() => { t.sub++; renderRule('fresh'); }, 1800);
      });
      if (keepFocus) wrap.firstChild.focus({ preventScroll: true });
    } else if (t.sub === 2) {
      showRide(cur.state.x || 5, true);
      ask.textContent = 'Put the pieces in the right places.';
      const eq = make('div', 'eq', work);
      make('span', '', eq, `${esc(cur.total)} =`);
      eq.appendChild(slotBtn(t, 0, tiles));
      make('span', 'op', eq, '+');
      eq.appendChild(slotBtn(t, 1, tiles));
      make('span', 'op', eq, '×');
      eq.appendChild(slotBtn(t, 2, tiles));
      tileRow(work, t, tiles);
      wireTiles(work, t, renderRule);
      A.check.disabled = t.slots.includes(null);
      A.check.addEventListener('click', () => {
        const vals = t.slots.map((i) => tiles[i].v);
        if (vals[0] === String(b) && vals[1] === String(r) && vals[2] === 'x') {
          lock();
          say('good', `Yes! ${esc(cur.total)} = ${b} + ${r}x`);
          later(() => { t.sub = 3; markDone(2); renderRule('fresh'); }, 1300);
          return;
        }
        let msg;
        if (t.slots.includes(3)) msg = `${t.decoy} is just one ${esc(cur.ride)}. Use x so the rule works every time.`;
        else if (vals[0] !== String(b)) msg = `Not yet. ${TX.tryAgain}`;
        else msg = `${rs(r)} is paid for ${esc(cur.each)}, so it goes next to ×.`;
        say('bad', msg);
        shake(eq);
        lock();
        later(() => { t.slots = [null, null, null]; renderRule(true); say('bad', msg); }, 1500);
      });
      A.hint.addEventListener('click', () => say('hint', `First box: the amount paid once. Then the amount paid for ${esc(cur.each)}, × the quantity that changes.`));
      A.show.addEventListener('click', () => {
        t.slots = [0, 2, 1];
        renderRule();
        lock();
        setFb(body.querySelector('.fb'), 'hint', `Answer: ${esc(cur.total)} = ${b} + ${r} × x`);
        later(() => { t.sub = 3; markDone(2); renderRule('fresh'); }, 1800);
      });
      if (keepFocus) focusTile();
    } else {
      ask.textContent = 'Test your rule. Change x and compare with the Total.';
      const rg = make('input', 'range range--x range--test', work);
      Object.assign(rg, { type: 'range', min: 0, max: cur.max, step: 1, value: t.testX });
      rg.setAttribute('aria-label', 'x');
      rg.style.marginTop = '8px';
      const sum = make('div', 'test-sum', work);
      sum.setAttribute('aria-live', 'polite');
      const upd = () => {
        const x = Number(rg.value);
        t.testX = x;
        rg.style.setProperty('--p', `${17.5 + (x / cur.max) * 565}px`);
        showRide(x, true);
        sum.innerHTML = `<span><span class="c-b">${b}</span> + <span class="c-r">${r}</span> × <span class="c-x">${x}</span> = ${rs(b + r * x)}</span>`;
      };
      rg.addEventListener('input', upd);
      upd();
      say('good', 'The rule gives the same total as the picture for every x.');
      if (keepFocus) rg.focus({ preventScroll: true });
    }
  }

  /* ======================================================================
     Step 4: make the equation and solve it
     ====================================================================== */
  function renderEquation(keepFocus) {
    $('lead').textContent = TX.oneAtATime;
    body.innerHTML = '';
    const q = P.t3;
    const b = B();
    const r = R();
    const T = q.T;
    const tiles = [{ v: String(T) }, { v: String(r) }, { v: String(q.decoy) }, { v: String(b) }];
    const done = [];
    if (q.sub > 0) done.push(`Equation: <span class="c-b">${b}</span> + <span class="c-r">${r}</span><span class="c-x">x</span> = ${T}`);
    if (q.sub > 1) done.push(`Take away ${b}: <span class="c-r">${r}</span><span class="c-x">x</span> = ${T - b}`);
    if (q.sub > 2) done.push(`Divide by ${r}: <span class="c-x">x</span> = ${q.x}`);

    const col = column(197);
    const qt = make('p', 'q-text', col, esc(cur.q(q.name, T)));
    qt.style.position = 'relative';
    qt.style.left = '0'; qt.style.top = '0';
    const let_ = make('p', 'let', col, `Let <span class="c-x">x</span> = ${esc(cur.xShort)}. Rule: ${esc(cur.total)} = <span class="c-b">${b}</span> + <span class="c-r">${r}</span><span class="c-x">x</span>`);
    Object.assign(let_.style, { position: 'relative', left: '0', top: '0', marginTop: '24px' });
    // the answers so far sit above the move that comes next
    doneList(col, done, keepFocus === 'fresh').style.marginTop = '22px';
    const work = make('div', 'work', col);
    Object.assign(work.style, { position: 'relative', left: '0', marginTop: '34px' });

    // the equation row stays on screen; it is built from tiles in the first move
    const locked = q.sub > 0;
    if (locked) q.slots = [3, 1, 0];
    const eq = make('div', 'eq', work);
    eq.appendChild(slotBtn(q, 0, tiles, locked));
    make('span', 'op', eq, '+');
    eq.appendChild(slotBtn(q, 1, tiles, locked));
    make('span', 'op c-x', eq, 'x');
    make('span', 'op', eq, '=');
    eq.appendChild(slotBtn(q, 2, tiles, locked));

    let inp = null;
    if (q.sub === 0 || q.sub === 3) tileRow(work, q, tiles, q.sub === 3);
    else if (q.sub < 3) {
      const row = make('div', 'eq', work);
      row.style.marginTop = '23px';
      if (q.sub === 1) {
        make('span', '', row, `Take away ${b}:`).style.fontWeight = '400';
        make('span', '', row, `<span class="c-r">${r}</span><span class="c-x">x</span> =`);
      } else {
        make('span', '', row, `Divide by ${r}:`).style.fontWeight = '400';
        make('span', '', row, '<span class="c-x">x</span> =');
      }
      inp = numInput('box num-in', q.sub === 1 ? `${r}x equals` : 'x equals');
      row.appendChild(inp);
    }

    const A = actsRow(col, {});
    Object.assign(A.hint.parentNode.style, { position: 'relative', left: '0', marginTop: q.sub === 0 ? '31px' : '31px' });
    const fb = feedbackBox(col);
    fb.style.marginTop = '20px';
    const say = (kind, html) => setFb(fb, kind, html);
    const lock = () => body.querySelectorAll('.btn, [data-tile], [data-slot], input').forEach((e) => { e.disabled = true; });

    if (q.sub < 3) showRide(0, false);

    if (q.sub === 0) {
      wireTiles(work, q, renderEquation);
      A.check.disabled = q.slots.includes(null);
      A.check.addEventListener('click', () => {
        const v = q.slots.map((i) => tiles[i].v);
        if (v[0] === String(b) && v[1] === String(r) && v[2] === String(T)) { q.sub = 1; renderEquation('fresh'); return; }
        let msg;
        if (q.slots.includes(2)) msg = `${q.decoy} is not in this question. ${TX.tryAgain}`;
        else if (v[2] !== String(T)) msg = 'After “=” goes the total paid in the question.';
        else msg = `Not yet. Follow the rule. ${TX.tryAgain}`;
        say('bad', msg);
        shake(eq);
        lock();
        later(() => { q.slots = [null, null, null]; renderEquation(true); say('bad', msg); }, 1500);
      });
      A.hint.addEventListener('click', () => say('hint', `Copy the rule ${b} + ${r}x on the left. On the right of “=”, put the total paid.`));
      A.show.addEventListener('click', () => {
        q.slots = [3, 1, 0];
        renderEquation();
        lock();
        setFb(body.querySelector('.fb'), 'hint', `Answer: ${b} + ${r}x = ${T}`);
        later(() => { q.sub = 1; renderEquation('fresh'); }, 1800);
      });
      if (keepFocus) focusTile();
    } else if (q.sub < 3) {
      const want = q.sub === 1 ? T - b : q.x;
      const advance = () => { q.sub++; if (q.sub === 3) markDone(3); renderEquation('fresh'); };
      const go = () => {
        const n = numOf(inp);
        if (Number.isNaN(n)) { say('bad', TX.typeFirst); inp.focus({ preventScroll: true }); return; }
        if (n === want) advance();
        else { inp.classList.add('no'); shake(inp); say('bad', `Not yet. ${TX.tryAgain}`); }
      };
      A.check.addEventListener('click', go);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
      A.hint.addEventListener('click', () => say('hint', q.sub === 1
        ? `${b} + ${r}x = ${T}. Take ${b} away from both sides: ${T} − ${b} = ?`
        : `${r}x means ${r} × x = ${T - b}. Which number times ${r} gives ${T - b}? Work out ${T - b} ÷ ${r}.`));
      A.show.addEventListener('click', () => {
        inp.value = want;
        inp.classList.add('shown');
        lock();
        say('hint', q.sub === 1 ? `Answer: ${T} − ${b} = ${T - b}` : `Answer: ${T - b} ÷ ${r} = ${q.x}`);
        later(advance, 1800);
      });
      later(() => { if (inp && !inp.disabled) inp.focus({ preventScroll: true }); }, 60);
    } else {
      // solved: show the answer in the picture
      lock();
      later(() => { showRide(q.x, true); pop(); burst(); }, 250);
      const nb = button('btn btn--show next-q blink', col, TX.nextQuestion);
      Object.assign(nb.style, { position: 'relative', left: '0', top: '0', marginTop: '8px', alignSelf: 'center' });
      nb.addEventListener('click', () => { newQuestion(); renderEquation(true); chrome(); });
      nb.focus({ preventScroll: true });
      fb.remove();
    }
  }

  /* ---------- confetti: the shared Lottie animation, played over the task panel ---------- */
  const CONFETTI_SIZE = 620;
  function burst() {
    if (reduce || !window.lottie || !window.CONFETTI_ANIM) return;
    const c = make('div', 'confetti-lottie', $('fx'));
    Object.assign(c.style, { left: `${1523 - CONFETTI_SIZE / 2}px`, top: `${240}px`, width: `${CONFETTI_SIZE}px`, height: `${CONFETTI_SIZE}px` });
    const anim = window.lottie.loadAnimation({
      container: c, renderer: 'svg', loop: false, autoplay: true,
      animationData: JSON.parse(JSON.stringify(window.CONFETTI_ANIM)), // lottie changes the data it is given
    });
    const done = () => { anim.destroy(); c.remove(); };
    anim.addEventListener('complete', done);
    setTimeout(() => { if (c.isConnected) done(); }, 4000);
  }

  /* ======================================================================
     How to play: a spotlight with one short sentence per step
     ====================================================================== */
  const tour = { i: 0, lastFocus: null };
  const tourSteps = () => C.tour[step];
  function startTour() {
    tourOpen = true;
    tour.i = 0; tour.lastFocus = document.activeElement;
    document.body.classList.add('has-tour');
    $('tour').hidden = false;
    showStep();
  }
  function endTour() {
    tourOpen = false;
    $('tour').hidden = true;
    document.body.classList.remove('has-tour');
    if (tour.lastFocus && tour.lastFocus.focus && tour.lastFocus.isConnected) tour.lastFocus.focus({ preventScroll: true });
  }
  function showStep() {
    const list = tourSteps();
    $('tourStep').textContent = `Step ${tour.i + 1} of ${list.length}`;
    $('tourText').textContent = list[tour.i].text;
    $('tourPrev').disabled = tour.i === 0;
    $('tourNext').textContent = tour.i === list.length - 1 ? 'Done' : 'Next';
    requestAnimationFrame(positionTour);
    $('tourNext').focus({ preventScroll: true });
  }
  function positionTour() {
    if ($('tour').hidden) return;
    const st = tourSteps()[tour.i];
    const root = st && document.querySelector(st.sel);
    const spot = $('tourSpot');
    const card = $('tourCard');
    if (!root) { spot.style.width = '0px'; card.style.left = `${960 - card.offsetWidth / 2}px`; card.style.top = '400px'; return; }
    const els = [root, ...root.querySelectorAll('*')].filter((e) => e.getClientRects().length && !(e instanceof SVGElement));
    const rs2 = els.filter((e) => !(e.id === 'rpBody')).map(stageRect).filter((r) => r.right > r.left && r.bottom > r.top);
    const r = { left: Math.min(...rs2.map((x) => x.left)), top: Math.min(...rs2.map((x) => x.top)), right: Math.max(...rs2.map((x) => x.right)), bottom: Math.max(...rs2.map((x) => x.bottom)) };
    const pad = 10;
    spot.style.left = `${r.left - pad}px`; spot.style.top = `${r.top - pad}px`;
    spot.style.width = `${r.right - r.left + pad * 2}px`; spot.style.height = `${r.bottom - r.top + pad * 2}px`;
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    let left;
    let top;
    if (r.left - pad - 20 - cw > 20) { left = r.left - pad - 20 - cw; top = Math.min(Math.max(r.top, 24), 1080 - ch - 24); }
    else if (r.bottom + pad + 20 + ch < 1060) { left = Math.min(Math.max(r.left, 24), 1920 - cw - 24); top = r.bottom + pad + 20; }
    else if (r.top - pad - 20 - ch > 20) { left = Math.min(Math.max(r.left, 24), 1920 - cw - 24); top = r.top - pad - 20 - ch; }
    else { left = Math.min(r.right + pad + 20, 1920 - cw - 24); top = Math.min(Math.max(r.top, 24), 1080 - ch - 24); }
    card.style.left = `${left}px`; card.style.top = `${top}px`;
  }
  $('helpBtn').addEventListener('click', startTour);
  $('tourNext').addEventListener('click', () => { if (tour.i < tourSteps().length - 1) { tour.i++; showStep(); } else endTour(); });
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

  window.addEventListener('resize', () => { fitStage(); positionTour(); });
  fitStage();
  drawScene();
  freshProgress();
  render();
}());
