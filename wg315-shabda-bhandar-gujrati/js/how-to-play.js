(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const tour = $('#tour');
  const spot = $('#tourSpot');
  const card = $('#tourCard');
  const helpBtn = $('#help-btn');
  const count = $('#tourCount');
  const title = $('#tourTitle');
  const text = $('#tourText');
  const dots = $('#tourDots');
  const back = $('#tourBack');
  const next = $('#tourNext');
  let stepIndex = 0;
  let steps = [];
  let opener = null;

  const shown = (el) => {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  function unionRect(selectors) {
    let left = 1e9;
    let top = 1e9;
    let right = -1e9;
    let bottom = -1e9;
    let found = false;
    selectors.forEach((selector) => {
      $$(selector).filter(shown).forEach((el) => {
        const rect = el.getBoundingClientRect();
        left = Math.min(left, rect.left);
        top = Math.min(top, rect.top);
        right = Math.max(right, rect.right);
        bottom = Math.max(bottom, rect.bottom);
        found = true;
      });
    });
    if (!found) return null;
    return {
      left: Math.max(0, left),
      top: Math.max(0, top),
      right: Math.min(innerWidth, right),
      bottom: Math.min(innerHeight, bottom)
    };
  }

  function getSteps() {
    const gameArea = $('#gameArea');
    if (gameArea && shown(gameArea) && !gameArea.classList.contains('hidden')) {
      return [{
        title: 'શબ્દ સમૂહ સાંભળો',
        text: 'શબ્દ સમૂહ  સાંભળવા માટે <b>ધ્વનિ ચિહ્નને</b> સ્પર્શ કરો.',
        target: () => unionRect(['#phraseAudioBtn'])
      }, {
        title: 'સાચો જવાબ પસંદ કરો',
        text: 'આપેલ પરપોટામાંથી શબ્દ સમૂહનો સાચો જવાબ પસંદ કરો.',
        target: () => unionRect(['.bubble'])
      }, {
        title: 'આગળની પ્રશ્ર્ન',
        text: 'સાચો જવાબ મળ્યા પછી <b>આગળના શબ્દ સમૂહ</b> પર જાઓ.',
        target: () => unionRect(['#correctOverlay', '#wrongOverlay'])
      }, {
        title: 'મદદ ફરી જોઈએ?',
        text: 'જો તમને મદદની જરૂર હોય, તો ખૂણામાં આપેલા <b>મદદ</b> પર સ્પર્શ કરો..',
        target: () => unionRect(['#help-btn'])
      }];
    }
    return [{
      title: 'મદદ ફરી જોઈએ?',
      text: 'આ રમત વિશે માર્ગદર્શન જોઈતું હોય તો <b>મદદ</b> બટન પર ટેપ કરો.',
      target: () => unionRect(['#help-btn'])
    }];
  }

  function placeCard(rect) {
    if (!rect) rect = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    const margin = 12;
    const width = card.offsetWidth;
    const height = card.offsetHeight;
    let left = rect.right + 18;
    if (left + width > innerWidth - margin) left = rect.left - width - 18;
    left = Math.max(margin, Math.min(left, innerWidth - width - margin));
    let top = rect.top;
    top = Math.max(margin, Math.min(top, innerHeight - height - margin));
    card.style.left = left + 'px';
    card.style.top = top + 'px';
  }

  function render() {
    const step = steps[stepIndex];
    const rect = step.target();
    if (rect) {
      spot.style.left = rect.left + 'px';
      spot.style.top = rect.top + 'px';
      spot.style.width = Math.max(1, rect.right - rect.left) + 'px';
      spot.style.height = Math.max(1, rect.bottom - rect.top) + 'px';
    } else {
      spot.style.width = '0';
      spot.style.height = '0';
    }
    count.textContent = `પગલું ${stepIndex + 1} / ${steps.length}`;
    title.textContent = step.title;
    text.innerHTML = step.text;
    dots.innerHTML = steps.map((_, i) => `<i class="${i === stepIndex ? 'on' : ''}"></i>`).join('');
    back.hidden = stepIndex === 0;
    next.textContent = stepIndex === steps.length - 1 ? 'પૂર્ણ' : 'આગળ';
    placeCard(rect);
  }

  function open() {
    opener = document.activeElement;
    steps = getSteps();
    stepIndex = 0;
    tour.classList.add('is-open');
    tour.setAttribute('aria-hidden', 'false');
    render();
  }

  function close() {
    tour.classList.remove('is-open');
    tour.setAttribute('aria-hidden', 'true');
    if (opener) opener.focus();
  }

  helpBtn.addEventListener('click', open);
  $('#tourSkip').addEventListener('click', close);
  back.addEventListener('click', () => { if (stepIndex > 0) { stepIndex--; render(); } });
  next.addEventListener('click', () => {
    if (stepIndex >= steps.length - 1) close();
    else { stepIndex++; render(); }
  });
  window.addEventListener('resize', () => { if (tour.classList.contains('is-open')) render(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && tour.classList.contains('is-open')) close(); });
})();
