'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const $ = (id) => document.getElementById(id);
  const body = document.body;
  const stage = $('stage');
  const modalStage = $('modal-stage');
  const introScreen = $('screen-intro');
  const caseScreen = $('screen-case');
  const jurisTabs = $('jurisTabs');
  const jurisDesc = $('jurisDesc');
  const jurisDescText = $('jurisDescText');
  const jurisCaret = $('jurisCaret');
  const beginBtn = $('beginBtn');
  const casePill = $('casePill');
  const sceneImg = $('sceneImg');
  const sceneCaption = $('sceneCaption');
  const cfFields = $('cfFields');
  const chipGrid = $('chipGrid');
  const resetBtn = $('resetBtn');
  const caseLive = $('caseLive');
  const setModal = $('setCompleteModal');
  const setTitle = $('setCompleteTitle');
  const setMsg = $('setCompleteMsg');
  const tryHarderBtn = $('tryHarderBtn');
  const startAgainBtn = $('startAgainBtn');

  let scale = 1;
  const fitStage = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    scale = Math.min(vw / 1920, vh / 1080);
    const t = `translate(${(vw - 1920 * scale) / 2}px, ${(vh - 1080 * scale) / 2}px) scale(${scale})`;
    stage.style.transform = t;
    modalStage.style.transform = t;
  };
  fitStage();
  window.addEventListener('resize', fitStage);

  /* ---------- Modal backdrop sync ---------- */
  const modals = [...document.querySelectorAll('.modal')];
  const syncModals = () => body.classList.toggle('has-modal', modals.some((m) => !m.hidden));
  const mo = new MutationObserver(syncModals);
  modals.forEach((m) => mo.observe(m, { attributes: true, attributeFilter: ['hidden'] }));
  syncModals();

  /* ---------- Confetti Lottie ---------- */
  let confettiAnim = null;
  if (window.lottie && window.WG347_ANIMS && window.WG347_ANIMS.confetti) {
    confettiAnim = window.lottie.loadAnimation({
      container: $('setConfetti'),
      renderer: 'svg',
      loop: false,
      autoplay: false,
      animationData: window.WG347_ANIMS.confetti
    });
  }

  /* ---------- Helpers ---------- */
  const shuffle = (arr) => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  const state = {
    activeTabKey: null,
    setIdx: 0,
    caseIdx: 0,
    selectedChipId: null,
    filled: {},
    advancing: false,
    advanceTimer: null
  };

  const showScreen = (name) => {
    body.dataset.screen = name;
    stage.dataset.screen = name;
    introScreen.hidden = name !== 'intro';
    introScreen.classList.toggle('is-active', name === 'intro');
    caseScreen.hidden = name !== 'case';
    caseScreen.classList.toggle('is-active', name === 'case');
  };

  /* ---------- Screen 1: Intro ---------- */
  $('introItext').textContent = DATA.intro.itext;
  beginBtn.textContent = DATA.intro.begin;

  jurisTabs.innerHTML = DATA.intro.tabs.map((tab) => (
    `<button class="juris-tab" type="button" role="tab" aria-selected="false" data-key="${tab.key}">${tab.label}</button>`
  )).join('');

  const positionCaret = (tabEl) => {
    const descRect = jurisDesc.getBoundingClientRect();
    const tabRect = tabEl.getBoundingClientRect();
    const x = (tabRect.left + tabRect.width / 2 - descRect.left) / scale;
    jurisCaret.style.left = `${Math.max(40, Math.min(1385, x))}px`;
  };

  jurisTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.juris-tab');
    if (!btn) return;
    const key = btn.dataset.key;
    const allTabs = [...jurisTabs.querySelectorAll('.juris-tab')];
    if (state.activeTabKey === key) {
      state.activeTabKey = null;
      allTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      jurisDesc.hidden = true;
      return;
    }
    state.activeTabKey = key;
    const info = DATA.intro.tabs.find((t) => t.key === key);
    allTabs.forEach((t) => {
      const on = t.dataset.key === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    jurisDescText.textContent = info.desc;
    jurisDesc.hidden = false;
    positionCaret(btn);
  });

  window.addEventListener('resize', () => {
    if (!jurisDesc.hidden && state.activeTabKey) {
      const active = jurisTabs.querySelector(`.juris-tab[data-key="${state.activeTabKey}"]`);
      if (active) positionCaret(active);
    }
  });

  beginBtn.addEventListener('click', () => {
    loadCase(0, 0);
    showScreen('case');
  });

  /* ---------- Screen 2: Case Activity ---------- */
  $('caseItext').textContent = DATA.caseUi.itext;
  tryHarderBtn.textContent = DATA.caseUi.tryHarder;
  startAgainBtn.textContent = DATA.caseUi.startAgain;

  const clearSelection = () => {
    if (state.selectedChipId) {
      const prev = chipGrid.querySelector(`.chip[data-id="${state.selectedChipId}"]`);
      if (prev) prev.classList.remove('is-selected');
    }
    state.selectedChipId = null;
  };

  const renderFields = () => {
    cfFields.innerHTML = DATA.caseUi.fields.map((f) => (
      `<div class="cf-row">
        <div class="cf-label-wrap">
          <div class="cf-label">${f.label}</div>
          <div class="cf-prompt">${f.prompt}</div>
        </div>
        <button class="cf-drop" type="button" data-field="${f.id}" aria-label="${f.label}: ${DATA.caseUi.tapPlaceholder}">
          <span class="cf-drop-hint">${DATA.caseUi.tapPlaceholder}</span>
        </button>
      </div>`
    )).join('');
  };

  const loadCase = (setIdx, caseIdx) => {
    if (state.advanceTimer) {
      clearTimeout(state.advanceTimer);
      state.advanceTimer = null;
    }
    state.setIdx = setIdx;
    state.caseIdx = caseIdx;
    state.filled = {};
    state.selectedChipId = null;
    state.advancing = false;

    const setObj = DATA.sets[setIdx];
    const caseObj = setObj.cases[caseIdx];
    casePill.textContent = `Set ${setObj.label} — Case ${caseIdx + 1} of ${setObj.cases.length}`;
    sceneImg.src = caseObj.img;
    sceneImg.alt = caseObj.caption;
    sceneCaption.textContent = caseObj.caption;
    renderFields();

    const mixed = shuffle(caseObj.chips);
    chipGrid.innerHTML = mixed.map((chip) => (
      `<button class="chip" type="button" data-id="${chip.id}" aria-pressed="false">${chip.text}</button>`
    )).join('');
    caseLive.textContent = `Set ${setObj.label}, Case ${caseIdx + 1} of ${setObj.cases.length}.`;
  };

  chipGrid.addEventListener('click', (e) => {
    if (state.advancing) return;
    const btn = e.target.closest('.chip');
    if (!btn || btn.classList.contains('is-used')) return;
    const id = btn.dataset.id;
    if (state.selectedChipId === id) {
      btn.setAttribute('aria-pressed', 'false');
      clearSelection();
      return;
    }
    if (state.selectedChipId) {
      const prev = chipGrid.querySelector(`.chip[data-id="${state.selectedChipId}"]`);
      if (prev) prev.setAttribute('aria-pressed', 'false');
    }
    clearSelection();
    state.selectedChipId = id;
    btn.classList.add('is-selected');
    btn.setAttribute('aria-pressed', 'true');
  });

  cfFields.addEventListener('click', (e) => {
    if (state.advancing) return;
    const drop = e.target.closest('.cf-drop');
    if (!drop || !state.selectedChipId) return;
    const fieldId = drop.dataset.field;
    if (state.filled[fieldId]) return;

    const caseObj = DATA.sets[state.setIdx].cases[state.caseIdx];
    const chipId = state.selectedChipId;
    const chipEl = chipGrid.querySelector(`.chip[data-id="${chipId}"]`);

    if (chipId === caseObj.correct[fieldId]) {
      const chipText = caseObj.chips.find((c) => c.id === chipId).text;
      state.filled[fieldId] = chipId;
      drop.classList.add('is-filled');
      drop.textContent = chipText;
      drop.setAttribute('aria-label', `${DATA.caseUi.fields.find((f) => f.id === fieldId).label}: ${chipText}`);
      if (chipEl) {
        chipEl.classList.remove('is-selected');
        chipEl.classList.add('is-used');
        chipEl.disabled = true;
      }
      state.selectedChipId = null;
      caseLive.textContent = `Placed: ${chipText}.`;

      if (Object.keys(state.filled).length === DATA.caseUi.fields.length) {
        state.advancing = true;
        state.advanceTimer = setTimeout(() => {
          state.advanceTimer = null;
          if (state.caseIdx < DATA.sets[state.setIdx].cases.length - 1) {
            loadCase(state.setIdx, state.caseIdx + 1);
          } else {
            openSetComplete();
          }
        }, 650);
      }
    } else if (chipEl) {
      chipEl.classList.remove('is-selected', 'is-wrong');
      chipEl.setAttribute('aria-pressed', 'false');
      void chipEl.offsetWidth;
      chipEl.classList.add('is-wrong');
      setTimeout(() => chipEl.classList.remove('is-wrong'), 420);
      state.selectedChipId = null;
    }
  });

  resetBtn.addEventListener('click', () => loadCase(state.setIdx, state.caseIdx));

  /* ---------- Set Complete Modal ---------- */
  const openSetComplete = () => {
    const label = DATA.sets[state.setIdx].label;
    const isFinal = state.setIdx === DATA.sets.length - 1;
    setTitle.textContent = DATA.caseUi.setCompleteTitle.replace('{set}', label);
    setMsg.textContent = isFinal
      ? DATA.caseUi.finalSetMsg
      : DATA.caseUi.setCompleteMsg.replace('{set}', label);
    tryHarderBtn.hidden = isFinal;
    setModal.hidden = false;
    stage.inert = true;
    if (confettiAnim && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      confettiAnim.goToAndPlay(0, true);
    }
    (isFinal ? startAgainBtn : tryHarderBtn).focus({ preventScroll: true });
  };

  const closeSetComplete = () => {
    setModal.hidden = true;
    stage.inert = false;
  };

  tryHarderBtn.addEventListener('click', () => {
    closeSetComplete();
    loadCase(state.setIdx + 1, 0);
  });

  startAgainBtn.addEventListener('click', () => {
    closeSetComplete();
    state.activeTabKey = null;
    [...jurisTabs.querySelectorAll('.juris-tab')].forEach((t) => {
      t.classList.remove('is-active');
      t.setAttribute('aria-selected', 'false');
    });
    jurisDesc.hidden = true;
    loadCase(0, 0);
    showScreen('intro');
    beginBtn.focus({ preventScroll: true });
  });

  showScreen('intro');
});
