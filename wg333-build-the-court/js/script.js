/* ==========================================================================
   wg333 — Build the Court (Grade 8 Social Science · The Judiciary)
   Vanilla JS controller (zero fetch calls, file:// compatible).
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  if (!DATA) return;

  const $ = (id) => document.getElementById(id);

  /* Elements */
  const iText = $('itext');
  const screenHome = $('screen-home');
  const screenBuild = $('screen-build');
  const screenCelebrate = $('screen-celebrate');
  const screenCompare = $('screen-compare');
  const homeCards = $('home-cards');
  const homeActions = $('home-actions');
  const compareBtn = $('compare-btn');
  const resetBtn = $('reset-btn');
  const buildCourtName = $('build-court-name');
  const buildCourtImg = $('build-court-img');
  const buildProgress = $('build-progress');
  const floorsList = $('floors-list');
  const proceedWrap = $('proceed-wrap');
  const proceedBtn = $('proceed-btn');
  const celCard = $('cel-card');
  const celStarsLeft = $('cel-stars-left');
  const celStarsRight = $('cel-stars-right');
  const celImg = $('cel-img');
  const celTitle = $('cel-title');
  const celSub = $('cel-sub');
  const celBtn = $('cel-btn');
  const lensRow = $('lens-row');
  const compareCards = $('compare-cards');
  const helpBtn = $('help-btn');
  const homeBtn = $('home-btn');
  const modalStage = $('modal-stage');
  const helpModal = $('help-modal');
  const helpSteps = $('help-steps');
  const helpOk = $('help-ok');

  const TICK_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  const CHEVRON_SVG =
    '<svg class="floor-chevron" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M9 5l7 7-7 7" fill="none" stroke="#646464" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  /* State */
  const state = {
    screen: 'home',
    currentCourt: null,
    openFloor: null,
    doneFloors: { supreme: [], high: [], district: [] },
    courtsDone: [],
    activeLens: 0,
    busy: false
  };

  let audioCtx = null;
  let lastFocus = null;
  let celAnims = [];
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Stage Scaling ---------- */
  function scaleStage() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty('--s', String(s));
  }
  window.addEventListener('resize', scaleStage);
  scaleStage();

  /* Keep body.has-modal synced with visible modals inside #modal-stage */
  function syncModalBackdrop() {
    const open = modalStage && Array.from(modalStage.querySelectorAll('.modal')).some((el) => !el.hidden);
    document.body.classList.toggle('has-modal', Boolean(open));
  }
  if (modalStage && 'MutationObserver' in window) {
    new MutationObserver(syncModalBackdrop).observe(modalStage, {
      attributes: true,
      subtree: true,
      childList: true,
      attributeFilter: ['hidden']
    });
  }

  /* ---------- WebAudio Feedback ---------- */
  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (e) { /* ignore */ }
    }
    return audioCtx;
  }

  function playTone(freqs, dur, type) {
    try {
      const c = getCtx();
      if (!c) return;
      freqs.forEach((f, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const s = c.currentTime + idx * dur * 0.78;
        osc.type = type || 'sine';
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0.0001, s);
        gain.gain.exponentialRampToValueAtTime(0.18, s + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, s + dur);
        osc.connect(gain).connect(c.destination);
        osc.start(s);
        osc.stop(s + dur + 0.03);
      });
    } catch (e) { /* ignore audio errors */ }
  }

  const playChime = () => playTone([587, 784], 0.16, 'sine');
  const playBuzz = () => playTone([220, 175], 0.18, 'triangle');
  const playCelebrate = () => playTone([523, 659, 784, 1047], 0.2, 'sine');

  /* ---------- Theme Helper ---------- */
  function applyCourtTheme(el, courtId) {
    const t = DATA.courts[courtId].theme;
    el.dataset.court = courtId;
    el.style.setProperty('--court-primary', t.primary);
    el.style.setProperty('--court-border', t.border);
    el.style.setProperty('--court-dark', t.dark);
    el.style.setProperty('--court-answer', t.answerText);
    el.style.setProperty('--court-tick', t.tick);
    el.style.setProperty('--court-bush-dark', t.bushDark);
    el.style.setProperty('--court-bush-light', t.bushLight);
    el.style.setProperty('--court-tint', t.tint);
    el.style.setProperty('--court-tint-open', t.tintOpen);
    el.style.setProperty('--court-num-tint', t.numTint);
  }

  /* ---------- Screen Switching ---------- */
  function stopCelebrateAnims() {
    celAnims.forEach((anim) => {
      try { anim.destroy(); } catch (e) { /* ignore */ }
    });
    celAnims = [];
    if (celStarsLeft) celStarsLeft.innerHTML = '';
    if (celStarsRight) celStarsRight.innerHTML = '';
  }

  function playCelebrateAnims() {
    stopCelebrateAnims();
    if (!window.lottie || !window.CEL_STARS_ANIM) return;
    [celStarsLeft, celStarsRight].forEach((container) => {
      if (!container) return;
      const anim = window.lottie.loadAnimation({
        container,
        renderer: 'svg',
        loop: !reduceMotion,
        autoplay: !reduceMotion,
        animationData: JSON.parse(JSON.stringify(window.CEL_STARS_ANIM))
      });
      if (reduceMotion) anim.goToAndStop(48, true);
      celAnims.push(anim);
    });
  }

  function showScreen(name) {
    if (name !== 'celebrate') stopCelebrateAnims();
    state.screen = name;
    screenHome.hidden = name !== 'home';
    screenBuild.hidden = name !== 'build';
    screenCelebrate.hidden = name !== 'celebrate';
    screenCompare.hidden = name !== 'compare';
    homeBtn.hidden = name === 'home';

    const txt = DATA.iText[name] || '';
    iText.textContent = txt;
    iText.hidden = !txt;
  }

  /* ---------- Screen 1: Home ---------- */
  function renderHome() {
    homeCards.innerHTML = '';
    DATA.courtOrder.forEach((courtId) => {
      const c = DATA.courts[courtId];
      const isDone = state.courtsDone.includes(courtId);
      const card = document.createElement('div');
      card.className = 'court-card home-card' + (isDone ? ' is-done' : '');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `${c.name} — ${c.desc}${isDone ? ' (completed)' : ''}`);
      applyCourtTheme(card, courtId);
      card.innerHTML =
        `<div class="court-card-media"><img src="${c.cardImg}" alt="${c.name}" draggable="false"></div>` +
        `<div class="court-card-body">` +
        `<h3 class="home-card-title">${c.name}</h3>` +
        `<p class="home-card-desc">${c.desc}</p>` +
        `<span class="btn-build" aria-hidden="true"><span>Build</span><span class="btn-build-arrow">→</span></span>` +
        `</div>` +
        `<img class="card-tick-badge" src="assets/svg/icon-tick.svg" alt="Completed" draggable="false">`;
      card.addEventListener('click', () => openCourt(courtId));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCourt(courtId);
        }
      });
      homeCards.appendChild(card);
    });

    homeActions.hidden = state.courtsDone.length < DATA.courtOrder.length;
  }

  function goHome() {
    state.currentCourt = null;
    state.openFloor = null;
    state.busy = false;
    renderHome();
    showScreen('home');
  }

  /* ---------- Screen 2: Build ---------- */
  function renderFloors() {
    const courtId = state.currentCourt;
    const court = DATA.courts[courtId];
    const doneList = state.doneFloors[courtId];

    buildProgress.textContent = `${doneList.length}/${court.blocks.length}`;
    proceedWrap.hidden = doneList.length < court.blocks.length;

    floorsList.innerHTML = '';
    court.blocks.forEach((block, fi) => {
      const isDone = doneList.includes(fi);
      const isOpen = state.openFloor === fi;

      const row = document.createElement('div');
      row.className = 'floor' + (isDone ? ' is-done' : '') + (isOpen ? ' is-open' : '');
      row.setAttribute('role', 'listitem');

      const header = document.createElement('button');
      header.type = 'button';
      header.className = 'floor-header';
      header.setAttribute('aria-expanded', String(isOpen));
      header.disabled = isDone;
      header.innerHTML =
        `<span class="floor-badge">${isDone ? TICK_SVG : fi + 1}</span>` +
        `<span class="floor-title">${block.title}</span>` +
        (isDone ? `<span class="floor-locked-ans">${block.opts[block.correct]}</span>` : CHEVRON_SVG);

      header.addEventListener('click', () => toggleFloor(fi));
      row.appendChild(header);

      if (isOpen && !isDone) {
        const body = document.createElement('div');
        body.className = 'floor-body';

        block.opts.forEach((optText, oi) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'opt-btn';
          btn.textContent = optText;
          btn.addEventListener('click', () => pickOption(fi, oi, btn));
          body.appendChild(btn);
        });

        row.appendChild(body);
      }

      floorsList.appendChild(row);
    });
  }

  function openCourt(courtId) {
    state.currentCourt = courtId;
    state.openFloor = null;
    state.busy = false;
    const court = DATA.courts[courtId];
    applyCourtTheme(screenBuild, courtId);
    buildCourtName.textContent = court.name;
    buildCourtImg.src = court.cutoutImg;
    buildCourtImg.alt = court.name;
    renderFloors();
    showScreen('build');
  }

  function toggleFloor(floorIdx) {
    if (state.busy || !state.currentCourt) return;
    if (state.doneFloors[state.currentCourt].includes(floorIdx)) return;
    state.openFloor = state.openFloor === floorIdx ? null : floorIdx;
    renderFloors();
  }

  function pickOption(floorIdx, optIdx, btnEl) {
    if (state.busy || !state.currentCourt) return;
    const courtId = state.currentCourt;
    const block = DATA.courts[courtId].blocks[floorIdx];
    if (state.doneFloors[courtId].includes(floorIdx)) return;

    if (optIdx === block.correct) {
      state.busy = true;
      btnEl.classList.add('is-correct');
      playChime();
      state.doneFloors[courtId].push(floorIdx);
      if (state.doneFloors[courtId].length === DATA.courts[courtId].blocks.length) {
        if (!state.courtsDone.includes(courtId)) state.courtsDone.push(courtId);
      }
      setTimeout(() => {
        state.busy = false;
        state.openFloor = null;
        renderFloors();
      }, 480);
    } else {
      playBuzz();
      btnEl.classList.remove('is-wrong');
      void btnEl.offsetWidth;
      btnEl.classList.add('is-wrong');
      setTimeout(() => btnEl.classList.remove('is-wrong'), 560);
    }
  }

  /* ---------- Screen 2b: Celebration ---------- */
  function openCelebrate(courtId) {
    const court = DATA.courts[courtId];
    applyCourtTheme(celCard, courtId);
    celImg.src = court.cardImg;
    celImg.alt = court.name;
    celTitle.textContent = court.celebrateTitle;
    celSub.textContent = court.celebrateSub;

    const allDone = state.courtsDone.length === DATA.courtOrder.length;
    celBtn.textContent = allDone ? 'Compare all three →' : 'Build another court';
    celBtn.onclick = allDone ? () => openCompare(0) : goHome;

    playCelebrate();
    showScreen('celebrate');
    playCelebrateAnims();
  }

  /* ---------- Screen 3: Compare ---------- */
  function renderCompare(lensIdx) {
    state.activeLens = lensIdx;
    lensRow.innerHTML = '';
    DATA.compareLenses.forEach((lens, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lens-btn' + (idx === lensIdx ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === lensIdx));
      btn.textContent = lens.label;
      btn.addEventListener('click', () => renderCompare(idx));
      lensRow.appendChild(btn);
    });

    const active = DATA.compareLenses[lensIdx];
    compareCards.innerHTML = '';
    DATA.courtOrder.forEach((courtId) => {
      const c = DATA.courts[courtId];
      const card = document.createElement('div');
      card.className = 'court-card';
      applyCourtTheme(card, courtId);
      card.innerHTML =
        `<div class="court-card-media"><img src="${c.cardImg}" alt="${c.name}" draggable="false"></div>` +
        `<div class="court-card-body">` +
        `<h3 class="compare-card-title">${c.name}</h3>` +
        `<p class="compare-card-val">${active[courtId]}</p>` +
        `</div>`;
      compareCards.appendChild(card);
    });
  }

  function openCompare(lensIdx) {
    renderCompare(typeof lensIdx === 'number' ? lensIdx : 0);
    showScreen('compare');
  }

  /* ---------- Reset ---------- */
  function resetAll() {
    state.doneFloors = { supreme: [], high: [], district: [] };
    state.courtsDone = [];
    state.openFloor = null;
    state.currentCourt = null;
    state.busy = false;
    goHome();
  }

  /* ---------- Help Modal ---------- */
  function populateHelp() {
    helpSteps.innerHTML = DATA.helpSteps.map((s) => `<li>${s}</li>`).join('');
  }

  function openHelp() {
    lastFocus = document.activeElement;
    helpModal.hidden = false;
    syncModalBackdrop();
    helpOk.focus();
  }

  function closeHelp() {
    helpModal.hidden = true;
    syncModalBackdrop();
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    else helpBtn.focus();
  }

  /* ---------- Wire Events ---------- */
  proceedBtn.addEventListener('click', () => {
    if (state.currentCourt) openCelebrate(state.currentCourt);
  });
  homeBtn.addEventListener('click', goHome);
  compareBtn.addEventListener('click', () => openCompare(0));
  resetBtn.addEventListener('click', resetAll);
  helpBtn.addEventListener('click', openHelp);
  helpOk.addEventListener('click', closeHelp);
  modalStage.addEventListener('click', (e) => {
    if (e.target === modalStage && !helpModal.hidden) closeHelp();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !helpModal.hidden) closeHelp();
  });

  /* Lightweight QA hook for headless Chrome verification */
  window.wg333Debug = {
    goHome,
    openCourt,
    openFloor: (courtId, fi) => {
      openCourt(courtId);
      state.openFloor = fi;
      renderFloors();
    },
    markOption: (courtId, fi, oi, cls) => {
      openCourt(courtId);
      state.openFloor = fi;
      renderFloors();
      const btns = floorsList.querySelectorAll('.opt-btn');
      if (btns[oi]) btns[oi].classList.add(cls);
    },
    setMixedState: (courtId) => {
      state.doneFloors[courtId] = [0];
      openCourt(courtId);
      state.openFloor = 1;
      renderFloors();
    },
    completeCourt: (courtId) => {
      state.doneFloors[courtId] = [0, 1, 2, 3];
      if (!state.courtsDone.includes(courtId)) state.courtsDone.push(courtId);
      openCourt(courtId);
    },
    completeAllHome: () => {
      DATA.courtOrder.forEach((id) => {
        state.doneFloors[id] = [0, 1, 2, 3];
        if (!state.courtsDone.includes(id)) state.courtsDone.push(id);
      });
      goHome();
    },
    openCelebrate,
    openCompare,
    openHelp
  };

  /* Initialize */
  populateHelp();
  goHome();
}());
