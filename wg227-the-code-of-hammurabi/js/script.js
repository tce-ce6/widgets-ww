(function () {
  'use strict';

  const D = window.WIDGET_DATA;
  const CASES = D.cases;
  const TOTAL = CASES.length;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');

  /* ---------- stage ---------- */
  function fitStage() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(${(innerWidth - 1920 * s) / 2}px, ${(innerHeight - 1080 * s) / 2}px) scale(${s})`;
  }
  function stageRect(el) {
    const r = el.getBoundingClientRect();
    const g = stage.getBoundingClientRect();
    const s = g.width / 1920;
    return {
      left: (r.left - g.left) / s, top: (r.top - g.top) / s,
      right: (r.right - g.left) / s, bottom: (r.bottom - g.top) / s
    };
  }

  /* ---------- fixed text ---------- */
  const TEXT = {
    homeKicker: D.home.kicker, homeIntro: D.home.intro, homeQuestion: D.home.question, finalBtn: D.home.final,
    gateBtn: D.ui.openGate, ruleHeading: D.ui.ruleHeading, after: D.ui.after, spoken: D.ui.spoken,
    answerHeading: D.ui.answerHeading, yourLabel: D.ui.yourRuling, codeLabel: D.ui.codeRuling,
    ruleBtn: D.ui.ancientBtn, travelBtn: D.ui.travel, todayHeading: D.ui.today, todayTag: D.ui.tag,
    thenLabel: D.ui.then, nowLabel: D.ui.now, closeCaseBtn: D.ui.closeCase, signHeading: D.ui.today,
    closedTop: D.ui.caseClosed, rulebookTitle: D.ui.rulebook,
    popupItext: D.itext.ancient, popupHeading: D.ui.ancientHeading, popupClose: D.ui.close,
    bigToday: `${D.ui.today}<small>${D.ui.todaySub}</small>`,
    finalMany: D.final.many, finalOne: D.final.one, finalLine: D.final.line,
    againBtn: D.final.again, finalHomeBtn: D.final.home
  };
  Object.keys(TEXT).forEach((id) => { $(id).innerHTML = TEXT[id]; });

  $('chain').innerHTML = D.final.chain.map((t, i) =>
    `${i ? '<svg class="step" viewBox="0 0 36 57" aria-hidden="true"><path d="M18 3V54M4 39 18 54 32 39"/></svg>' : ''}<p class="step">${t}</p>`).join('');
  $('unfair').innerHTML = `<h3>${D.final.unfairHeading}</h3>${D.final.unfair.map(([b, t]) => `<p class="step"><b>${b}</b> ${t}</p>`).join('')}`;
  $('slots').innerHTML = CASES.map(() => '<span class="slot"></span>').join('');
  $('homeSeals').innerHTML = CASES.map((c, i) =>
    `<div class="home-seal"><span class="slot"></span><span class="chip">${D.ui.petitioner(i + 1)}</span><span class="word"></span></div>`).join('');
  $('ring').innerHTML = CASES.map((c, i) =>
    `<div class="ring-seal step"><b>${D.ui.petitioner(i + 1)}</b><img src="./assets/svg/seal-${i + 1}.svg" alt=""><span class="chip">${c.seal}</span></div>`).join('');

  /* ---------- animations ---------- */
  const load = (id, data) => lottie.loadAnimation({
    container: $(id), renderer: 'svg', loop: false, autoplay: false, animationData: data
  });
  const DOOR = { shut: 30, open: 69, end: 102 };
  const STELE = { dark: 30, lit: 43, end: 120 };
  const REVEAL_MS = 1500;
  window.ANIM.stele.layers.find((l) => l.refId === 'image_0').cl = 'stele-shade';
  const door = load('doorAnim', window.ANIM.door);
  const steleAnim = load('steleAnim', window.ANIM.stele);

  function openDoor() {
    $('doorAnim').classList.remove('is-closing');
    door.playSegments([DOOR.shut, DOOR.end], true);
  }
  function closeDoor() {
    $('doorAnim').classList.add('is-closing'); // no sparkles on the way back
    door.playSegments([DOOR.open, DOOR.shut], true);
  }
  function setStele(lit) {
    steleAnim.setSpeed(1);
    steleAnim.resetSegments(true);
    steleAnim.goToAndStop(lit ? STELE.end : 0, true);
    $('stele').classList.toggle('is-lit', lit);
  }

  /* ---------- run control: Home can stop anything, Help pauses the automatic parts ---------- */
  const ABORT = Symbol('abort');
  let abortRun = () => {};
  let abortP;
  function newRun() {
    abortRun();
    abortP = new Promise((_, rej) => { abortRun = () => rej(ABORT); });
    abortP.catch(() => {});
  }
  const until = (p) => Promise.race([p, abortP]);
  const sleep = (ms) => until(new Promise((r) => { setTimeout(r, ms); }));
  async function wait(ms) {
    await sleep(ms);
    while (!$('tour').hidden) await sleep(120);
  }
  const run = (fn) => {
    newRun();
    fn().catch((e) => { if (e !== ABORT) throw e; });
  };
  const tapped = (btn) => until(new Promise((res) => {
    btn.onclick = () => { btn.onclick = null; SFX.tick(); res(); };
  }));

  /* ---------- small helpers ---------- */
  const earned = new Set();
  let phase = 'home'; // which set of help steps applies
  let openingSeen = false;

  const show = (id, on = true) => { $(id).hidden = !on; };
  const focusOn = (el) => el.focus({ preventScroll: true });
  const itext = (t) => { $('instruction').innerHTML = t || ''; };
  const scene = (screen) => { stage.dataset.screen = screen; };
  const call = (title, sub) => {
    $('call').innerHTML = title ? `<b>${title}</b>${sub ? `<span>${sub}</span>` : ''}` : '';
  };
  const restart = (el, cls) => {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  };

  function fillSlot(el, i) {
    const got = earned.has(i);
    el.classList.toggle('is-earned', got);
    el.innerHTML = got ? `<img src="./assets/svg/seal-${i + 1}.svg" alt="${CASES[i].seal}">` : '?';
  }
  function drawRulebook() {
    [...$('slots').children].forEach(fillSlot);
    $('solved').textContent = D.ui.solved(earned.size, TOTAL);
  }

  /* put every part of the stage back to its resting state */
  function clearScene() {
    ['petition', 'spoken', 'answer', 'today', 'closed', 'stamp', 'popup', 'finalA', 'finalB', 'gateBtn'].forEach((id) => show(id, false));
    $('bigToday').classList.remove('is-on');
    $('petitionerToday').classList.remove('is-on');
    $('petitioner').className = 'is-hidden';
    stage.classList.remove('is-shaking', 'is-flaring');
    $('flash').classList.remove('is-on');
    $('stele').classList.remove('is-ready', 'is-busy');
    $('stele').tabIndex = -1;
    $('stele').onclick = null;
    $('stele').onkeydown = null;
    $('counter').textContent = '';
    door.goToAndStop(0, true);
    SFX.stopDoor();
    setStele(false);
    itext('');
    call('');
  }

  /* ---------- the gate ---------- */
  async function askToOpen(i) {
    scene('gate');
    phase = 'gate';
    itext(i ? D.itext.openNext : D.itext.openFirst);
    show('gateBtn');
    focusOn($('gateBtn'));
    await tapped($('gateBtn'));
    show('gateBtn', false);
    call('');
  }

  async function enter(c, i) {
    const pet = $('petitioner');
    phase = 'watch';
    scene('gate');
    $('counter').textContent = D.ui.counter(i + 1, TOTAL);
    $('petitionerImg').src = `./assets/images/petitioner-${i + 1}.png`;
    $('petitionerToday').src = `./assets/images/petitioner-${i + 1}-today.png`;
    $('petitionerToday').style.left = `${c.todayX}px`;
    pet.className = 'is-hidden at-gate';
    pet.style.left = `${c.x}px`;
    await until($('petitionerImg').decode().catch(() => {}));
    // the arch is centred on x 965, whatever the width of the figure
    pet.style.setProperty('--gate-x', `${965 - (c.x + $('petitionerImg').naturalWidth / 2)}px`);

    itext(D.itext.enter);
    SFX.gong();
    call(D.ui.call(i + 1));
    await wait(1400);

    openDoor();
    SFX.door();
    await wait(900);
    pet.classList.remove('is-hidden');
    await wait(1000);
    call('');
    pet.classList.add('is-walking');
    pet.classList.remove('at-gate');
    for (let k = 0; k < 5; k++) {
      SFX.drum(0.18);
      await wait(500);
    }
    pet.classList.remove('is-walking');
    closeDoor();
    await wait(600);
  }

  /* ---------- how would you rule? ---------- */
  async function askRuling(c) {
    scene('case');
    $('bubble').textContent = c.petition;
    $('choices').className = 'choices';
    $('after').classList.remove('is-on');
    $('choices').innerHTML = c.options.map((t, k) =>
      `<button class="choice" type="button"><b>${'ABC'[k]}.</b>${t}</button>`).join('');
    show('petition');
    phase = 'rule';
    itext(D.itext.rule);
    const btns = [...$('choices').children];
    const picked = await until(new Promise((res) => {
      btns.forEach((b, k) => b.addEventListener('click', () => {
        b.classList.add('is-picked');
        $('choices').classList.add('is-locked');
        btns.forEach((x) => { x.disabled = true; });
        SFX.tick();
        res(k);
      }, { once: true }));
    }));
    phase = 'watch';
    await wait(500);
    $('after').classList.add('is-on');
    SFX.drum(0.5);
    await wait(900);
    return picked;
  }

  /* ---------- the stele ---------- */
  async function reveal() {
    const stele = $('stele');
    phase = 'stele';
    itext(D.itext.stele);
    $('steleLabel').textContent = D.ui.steleTap;
    stele.classList.add('is-ready');
    stele.tabIndex = 0;
    focusOn(stele);
    await until(new Promise((res) => {
      stele.onclick = res;
      stele.onkeydown = (e) => {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); res(); }
      };
    }));
    stele.onclick = null;
    stele.onkeydown = null;
    stele.tabIndex = -1;

    phase = 'watch';
    stele.classList.replace('is-ready', 'is-busy');
    stage.classList.add('is-flaring');
    $('steleLabel').textContent = D.ui.steleBusy;
    // slow the 13 frames of the light rising so that they fill the 1.5 seconds
    steleAnim.setSpeed(((STELE.lit - STELE.dark) / steleAnim.frameRate) / (REVEAL_MS / 1000));
    steleAnim.playSegments([STELE.dark, STELE.end], true);
    let left = REVEAL_MS;
    for (let gap = 420; left > 0; gap *= 0.78) {
      const ms = Math.min(Math.max(gap, 110), left);
      SFX.drum(0.35 + 0.6 * (1 - left / REVEAL_MS));
      await sleep(ms);
      left -= ms;
    }
    steleAnim.setSpeed(1);
    SFX.reveal();
    stele.classList.remove('is-busy');
    stele.classList.add('is-lit');
    stage.classList.remove('is-flaring');
    restart($('flash'), 'is-on');
    restart(stage, 'is-shaking');
    show('petition', false);
    show('spoken');
    await wait(1200);
    stage.classList.remove('is-shaking');
  }

  /* ---------- Hammurabi's answer ---------- */
  async function showAnswer(c, picked) {
    const same = picked === c.answer;
    $('answerQ').textContent = c.question || '';
    $('answerText').textContent = c.ruling;
    $('tiers').innerHTML = (c.tiers || []).map(([who, what]) => `<tr><th scope="row">${who}</th><td>${what}</td></tr>`).join('');
    $('yourRuling').textContent = c.options[picked];
    $('codeRuling').textContent = c.options[c.answer];
    $('ask').textContent = c.tiers ? D.ui.askUnfair : (same ? D.ui.askSame : D.ui.askDiffer);
    $('answer').classList.toggle('is-unfair', !!c.tiers);
    $('popupText').textContent = c.ancient;
    show('answer');
    phase = 'answer';
    itext(D.itext.compare);
    await tapped($('travelBtn'));
    show('answer', false);
    show('spoken', false);
  }
  function closePopup() {
    if ($('popup').hidden) return;
    show('popup', false);
    itext(D.itext.travel);
    focusOn($('ruleBtn'));
  }
  $('ruleBtn').addEventListener('click', () => {
    SFX.tick();
    show('popup');
    focusOn($('popupClose'));
  });
  $('popupClose').addEventListener('click', () => { SFX.tick(); closePopup(); });

  /* ---------- today ---------- */
  async function showToday(c, i) {
    phase = 'watch';
    itext('');
    SFX.whoosh();
    scene('today');
    $('petitioner').classList.add('is-hidden');
    $('petitionerToday').classList.add('is-on');
    $('bigToday').classList.add('is-on');
    await wait(2200);
    $('bigToday').classList.remove('is-on');
    await wait(400);
    $('todayText').textContent = c.today;
    $('thenText').textContent = c.then;
    $('nowText').textContent = c.now;
    $('todayTag').hidden = !c.tiers;
    $('signIcon').src = `./assets/svg/case-${i + 1}.svg`;
    show('today');
    phase = 'today';
    itext(D.itext.today);
    await tapped($('closeCaseBtn'));
    show('today', false);
    $('petitionerToday').classList.remove('is-on');
  }

  /* ---------- case closed ---------- */
  async function closeCase(c, i) {
    const stamp = $('stamp');
    const slot = $('slots').children[i];
    phase = 'watch';
    scene('closed');
    setStele(false);
    itext(D.itext.closed);
    $('closedWord').textContent = c.seal;
    show('closed');
    stamp.src = `./assets/svg/seal-${i + 1}.svg`;
    stamp.style.transform = '';
    show('stamp');
    restart(stamp, 'is-stamped');
    await sleep(330);
    SFX.thud();
    await wait(1700);

    // the seal shrinks and flies into its own slot
    const r = stageRect(slot);
    const s = (r.right - r.left) / 374;
    show('closed', false);
    stamp.classList.remove('is-stamped');
    void stamp.offsetWidth;
    stamp.style.transform = `translate(${(r.left + r.right) / 2 - 960}px, ${(r.top + r.bottom) / 2 - 441}px) scale(${s})`;
    await wait(900);
    earned.add(i);
    drawRulebook();
    show('stamp', false);
    stamp.style.transform = '';
    restart(slot, 'is-new');
    SFX.drum(0.5);
    await wait(700);
    slot.classList.remove('is-new');
  }

  /* ---------- the court: five petitioners, one after another ---------- */
  async function court() {
    for (let i = 0; i < TOTAL; i++) {
      const c = CASES[i];
      if (i === 0 && !openingSeen) {
        call(D.opening.title, D.opening.sub);
        await askToOpen(i);
        openingSeen = true;
      } else if (i > 0) {
        await askToOpen(i);
      }
      await enter(c, i);
      const picked = await askRuling(c);
      await reveal();
      await showAnswer(c, picked);
      await showToday(c, i);
      await closeCase(c, i);
    }
    scene('gate');
    $('counter').textContent = '';
    itext('');
    SFX.gong();
    call(D.ui.courtClosed);
    await wait(2600);
    startFinal();
  }
  function startCourt() {
    earned.clear();
    drawRulebook();
    show('home', false);
    show('homeBtn');
    run(async () => { clearScene(); await court(); });
  }

  /* ---------- the final word ---------- */
  async function finalWord() {
    const steps = (id) => [...$(id).querySelectorAll('.step')];
    [...steps('finalA'), ...steps('finalB')].forEach((el) => el.classList.remove('is-on'));
    scene('final');
    phase = 'watch';
    show('finalA');
    await wait(400);
    $('finalA').querySelector('.final-stele').classList.add('is-on');
    await wait(600);
    for (const el of $('ring').children) {
      el.classList.add('is-on');
      SFX.drum(0.35);
      await wait(350);
    }
    await wait(300);
    SFX.gong();
    $('finalMany').classList.add('is-on');
    await wait(1300);
    SFX.drum(0.8);
    $('finalOne').classList.add('is-on');
    await wait(3000);
    show('finalA', false);

    show('finalB');
    await wait(300);
    const list = [...steps('chain'), $('unfair'), ...steps('unfair'), $('finalLine')];
    for (const el of list) {
      const arrow = el.tagName === 'svg';
      el.classList.add('is-on');
      if (!arrow) SFX.drum(0.4);
      await wait(arrow ? 350 : 900);
    }
    SFX.reveal();
    $('finalB').querySelector('.final-btns').classList.add('is-on');
  }
  function startFinal() {
    show('home', false);
    show('homeBtn');
    run(async () => { clearScene(); await finalWord(); });
  }

  /* ---------- home ---------- */
  function goHome() {
    newRun();
    clearScene();
    const done = earned.size === TOTAL;
    [...$('homeSeals').children].forEach((el, i) => {
      fillSlot(el.querySelector('.slot'), i);
      el.querySelector('.word').textContent = earned.has(i) ? CASES[i].seal : '';
    });
    $('startBtn').textContent = done ? D.home.again : D.home.start;
    $('startBtn').classList.toggle('pill--ring', !done);
    show('finalBtn', done);
    scene('home');
    phase = 'home';
    show('home');
    show('homeBtn', false);
  }
  $('startBtn').addEventListener('click', () => { SFX.tick(); startCourt(); });
  $('finalBtn').addEventListener('click', () => { SFX.tick(); startFinal(); });
  $('againBtn').addEventListener('click', () => { SFX.tick(); startCourt(); });
  $('finalHomeBtn').addEventListener('click', () => { SFX.tick(); goHome(); });
  $('homeBtn').addEventListener('click', () => { SFX.tick(); goHome(); focusOn($('startBtn')); });

  /* ---------- sound ---------- */
  $('soundBtn').addEventListener('click', () => {
    SFX.muted = !SFX.muted;
    $('soundBtn').classList.toggle('is-muted', SFX.muted);
    $('soundBtn').setAttribute('aria-label', SFX.muted ? 'Turn sound on' : 'Turn sound off');
  });

  /* ---------- how to play ---------- */
  const tour = { i: 0, steps: [], lastFocus: null };
  const visible = (sel) => [...document.querySelectorAll(sel)].find((el) => el.getClientRects().length) || null;

  function startTour() {
    tour.steps = D.tour[$('popup').hidden ? phase : 'popup'].filter((s) => visible(s.target));
    if (!tour.steps.length) return;
    tour.i = 0;
    tour.lastFocus = document.activeElement;
    show('tour');
    showStep();
  }
  function endTour() {
    show('tour', false);
    if (tour.lastFocus && tour.lastFocus.isConnected) focusOn(tour.lastFocus);
  }
  function showStep() {
    const n = tour.steps.length;
    $('tourStep').textContent = `Step ${tour.i + 1} of ${n}`;
    $('tourText').textContent = tour.steps[tour.i].text;
    $('tourPrev').disabled = tour.i === 0;
    $('tourNext').textContent = tour.i === n - 1 ? 'Done' : 'Next';
    positionTour();
    focusOn($('tourNext'));
  }
  function positionTour() {
    if ($('tour').hidden) return;
    const target = visible(tour.steps[tour.i].target);
    if (!target) { endTour(); return; }
    const r = stageRect(target);
    const pad = 10;
    Object.assign($('tourSpot').style, {
      left: `${r.left - pad}px`,
      top: `${r.top - pad}px`,
      width: `${r.right - r.left + pad * 2}px`,
      height: `${r.bottom - r.top + pad * 2}px`
    });
    const cw = $('tourCard').offsetWidth;
    const ch = $('tourCard').offsetHeight;
    const gap = pad + 24;
    const inX = (x) => Math.min(Math.max(x, 24), 1920 - cw - 40);
    const inY = (y) => Math.min(Math.max(y, 40), 1080 - ch - 24);
    let left;
    let top;
    if (r.right + gap + cw < 1880) { left = r.right + gap; top = inY(r.top); }
    else if (r.left - gap - cw > 20) { left = r.left - gap - cw; top = inY(r.top); }
    else { left = inX(r.left); top = r.bottom + gap + ch < 1060 ? r.bottom + gap : inY(r.top - gap - ch); }
    $('tourCard').style.left = `${left}px`;
    $('tourCard').style.top = `${top}px`;
  }
  $('helpBtn').addEventListener('click', startTour);
  $('tourNext').addEventListener('click', () => {
    if (tour.i < tour.steps.length - 1) { tour.i += 1; showStep(); } else endTour();
  });
  $('tourPrev').addEventListener('click', () => { if (tour.i > 0) { tour.i -= 1; showStep(); } });
  $('tourSkip').addEventListener('click', endTour);

  /* keep the keyboard inside whichever dialog is open; Esc closes it */
  document.addEventListener('keydown', (e) => {
    const inTour = !$('tour').hidden;
    if (!inTour && $('popup').hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (inTour) endTour(); else closePopup();
    } else if (e.key === 'Tab') {
      const list = (inTour ? [$('tourSkip'), $('tourPrev'), $('tourNext')] : [$('popupClose')]).filter((b) => !b.disabled);
      const at = list.indexOf(document.activeElement);
      e.preventDefault();
      focusOn(list[(at + (e.shiftKey ? -1 : 1) + list.length) % list.length]);
    }
  });

  /* ---------- start ---------- */
  window.addEventListener('resize', () => { fitStage(); positionTour(); });
  fitStage();
  drawRulebook();
  goHome();
}());
