/* Context-aware Help spotlight tour for wg322 — Map Scale Explorer.
   Never auto-started; only launched when the user taps #helpBtn on inner screens. */
(function () {
  'use strict';

  const TOURS = {
    understand: [
      {
        selector: '.scale-tabs',
        title: 'Choose a Scale Type',
        body: 'Tap any tab to switch between Statement scale, Graphical scale, and Representative Fraction (RF).'
      },
      {
        selector: '#uQuestionBox',
        title: 'Read the Scale and Question',
        body: 'Look at the given scale and fill in the blank box. In "Your own numbers", tap either blank to select which one to fill.'
      },
      {
        selector: '#uKeypad',
        title: 'Number Tiles',
        body: 'Tap the number tiles (0–9 and decimal point) to enter up to 7 digits. Use the delete tile to remove the last digit.'
      },
      {
        selector: '.u-action-bar',
        title: 'Check, Reveal, and Explore',
        body: 'Tap Check to see feedback. Use Show answer for a hint, Next to move to the next question, or New scale for a fresh scale.'
      }
    ],
    picker: [
      {
        selector: '#pickerCard',
        title: 'Pick Any Case',
        body: 'Cases are grouped into Easy, Average, and Difficult. You can solve them in any order—completed cases show a green tick.'
      },
      {
        selector: '#homeBtn',
        title: 'Return Home',
        body: 'Tap the Home button anytime to go back to the start screen.'
      }
    ],
    case: [
      {
        selector: '#caseStoryBox',
        title: 'Read the Situation',
        body: 'Read the story carefully to find out what you need to calculate. Feedback and explanations appear right here.'
      },
      {
        selector: '#mapStage',
        title: 'Measure on the Map',
        body: 'Examine the blank map and any printed scale. When the ruler is visible, drag its body to move it and drag the dark circle to turn it.'
      },
      {
        selector: '#btnToggleRuler',
        title: 'Floating Ruler',
        body: 'Tap Show ruler to place a centimetre ruler over the map. Tap again to hide it.'
      },
      {
        selector: '#caseOptions',
        title: 'Select Your Answer',
        body: 'Tap an option to check your thinking. Wrong answers give a helpful hint so you can try again.'
      }
    ]
  };

  let activeSteps = [];
  let stepIndex = 0;

  const overlay = document.getElementById('htp-overlay');
  const spotlight = document.getElementById('htp-spotlight');
  const card = document.getElementById('htp-card');
  const titleEl = document.getElementById('htp-title');
  const bodyEl = document.getElementById('htp-body');
  const countEl = document.getElementById('htp-step-count');
  const prevBtn = document.getElementById('htp-prev');
  const nextBtn = document.getElementById('htp-next');
  const closeBtn = document.getElementById('htp-close');

  function getActiveView() {
    const active = document.querySelector('.screen.active');
    if (!active) return null;
    if (active.id === 'screen-understand') return 'understand';
    if (active.id === 'screen-picker') return 'picker';
    if (active.id === 'screen-case') return 'case';
    return null;
  }

  function positionStep(instant) {
    const step = activeSteps[stepIndex];
    if (!step) return;
    const target = document.querySelector(step.selector);
    const pad = 10;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let rect = { left: vw / 2 - 120, top: vh / 2 - 60, width: 240, height: 120 };
    if (target) {
      const r = target.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) rect = r;
    }

    const sx = Math.max(8, rect.left - pad);
    const sy = Math.max(8, rect.top - pad);
    const sw = Math.min(vw - sx - 8, rect.width + pad * 2);
    const sh = Math.min(vh - sy - 8, rect.height + pad * 2);

    if (instant) {
      spotlight.style.transition = 'none';
    } else {
      spotlight.style.transition = '';
    }
    spotlight.style.left = sx + 'px';
    spotlight.style.top = sy + 'px';
    spotlight.style.width = sw + 'px';
    spotlight.style.height = sh + 'px';
    if (instant) {
      void spotlight.offsetWidth;
      spotlight.style.transition = '';
    }

    titleEl.textContent = step.title;
    bodyEl.textContent = step.body;
    countEl.textContent = 'Step ' + (stepIndex + 1) + ' of ' + activeSteps.length;
    prevBtn.style.visibility = stepIndex === 0 ? 'hidden' : 'visible';
    nextBtn.textContent = stepIndex === activeSteps.length - 1 ? 'Done' : 'Next';

    // Measure card after text update and position without clipping off viewport
    card.style.left = '0px';
    card.style.top = '0px';
    const cr = card.getBoundingClientRect();
    const cw = cr.width || 400;
    const ch = cr.height || 200;

    let cx = sx + sw / 2 - cw / 2;
    cx = Math.max(16, Math.min(vw - cw - 16, cx));

    let cy = sy + sh + 18;
    if (cy + ch > vh - 16) {
      cy = sy - ch - 18;
    }
    if (cy < 16) {
      cy = Math.max(16, Math.min(vh - ch - 16, sy + sh / 2 - ch / 2));
    }

    card.style.left = cx + 'px';
    card.style.top = cy + 'px';
  }

  function openTour() {
    const view = getActiveView();
    if (!view || !TOURS[view]) return;
    activeSteps = TOURS[view];
    stepIndex = 0;
    overlay.hidden = false;
    positionStep(true);
    nextBtn.focus();
  }

  function closeTour() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    activeSteps = [];
    const hb = document.getElementById('helpBtn');
    if (hb && !hb.closest('[hidden]')) hb.focus();
  }

  prevBtn.addEventListener('click', () => {
    if (stepIndex > 0) {
      stepIndex -= 1;
      positionStep();
    }
  });

  nextBtn.addEventListener('click', () => {
    if (stepIndex < activeSteps.length - 1) {
      stepIndex += 1;
      positionStep();
    } else {
      closeTour();
    }
  });

  closeBtn.addEventListener('click', closeTour);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeTour();
  });

  document.addEventListener('keydown', (e) => {
    if (overlay.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeTour();
    } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
      if (document.activeElement === prevBtn || document.activeElement === closeBtn) return;
      e.preventDefault();
      nextBtn.click();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevBtn.click();
    }
  });

  window.addEventListener('resize', () => {
    if (!overlay.hidden) positionStep(true);
  });

  window.WG322_HELP = { open: openTour, close: closeTour };
})();
