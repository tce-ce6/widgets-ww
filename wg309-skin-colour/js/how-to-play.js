/* Guided Help tour for Skin Colour: A Polygenic Trait (wg309). Opens only from the Help button. Engine from wg259. */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const tour = $('#tour');
  const spot = $('#tourSpot');
  const layer = $('#tourDemo');
  const card = $('#tourCard');
  const stage = $('#stage');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HAND = '<svg viewBox="0 0 24 24" width="44" height="44"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff" stroke="#2a0a40" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  let stepIndex = 0;
  let token = 0;
  let steps = [];
  let opener = null;
  let tourMode = 'help'; // 'help' | 'guide' | 'afterCross'
  const seenGuides = { build: false, cross: false, afterCross: false };
  const tourFull = $('#tourFull');

  const wait = (ms, tok) => new Promise((resolve, reject) =>
    setTimeout(() => tok === token ? resolve() : reject(new Error('cancel')), ms));

  const shown = (el) => el && !el.closest('[hidden], .is-used');

  /** Box around every visible match, so a row of items is framed tightly. */
  const rectOf = (selector) => {
    const rects = $$(selector).filter(shown).map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height);
    if (!rects.length) return null;
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const right = Math.max(...rects.map((r) => r.right));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };

  const centreOf = (el) => {
    if (!shown(el)) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  function make(cls, pt, html) {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html || '';
    el.style.left = `${pt.x}px`;
    el.style.top = `${pt.y}px`;
    layer.appendChild(el);
    return el;
  }

  const ripple = (pt) => {
    const el = make('tour-ripple', pt);
    setTimeout(() => el.remove(), 700);
  };

  const slide = (el, from, to, duration) => el.animate([
    { left: `${from.x}px`, top: `${from.y}px` },
    { left: `${to.x}px`, top: `${to.y}px` }
  ], { duration, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });

  function clearDemo() {
    layer.innerHTML = '';
  }

  /** The hand taps each point in turn, then starts over. */
  async function tapLoop(tok, getPoints) {
    try {
      while (true) {
        const points = getPoints().filter(Boolean);
        if (!points.length) return;
        const first = points[0];
        const hand = make('tour-hand', { x: first.x + 70, y: first.y + 60 }, HAND);
        let previous = { x: first.x + 70, y: first.y + 60 };
        for (const point of points) {
          slide(hand, previous, point, 650);
          await wait(700, tok);
          hand.classList.add('is-press');
          ripple(point);
          await wait(200, tok);
          hand.classList.remove('is-press');
          previous = point;
          await wait(500, tok);
        }
        await wait(700, tok);
        layer.innerHTML = '';
        await wait(400, tok);
      }
    } catch (error) {
      // A step change cancels this loop.
    }
  }

  const tapAll = (selectors) => (tok) => tapLoop(tok, () => selectors.map((selector) => centreOf($(selector))));
  const step = (title, text, selectors, ...taps) => ({
    title,
    text,
    target: () => [].concat(selectors).map(rectOf).find(Boolean) || null,
    anim: taps.length ? tapAll(taps) : null
  });

  const RESTART = step('Restart', 'Press <b>“Restart”</b> to take this screen back to the beginning.', '#restartBtn', '#restartBtn');
  const INSIGHT = step('Insight', 'Press <b>“Insight”</b> to read the main points.', '#insightBtn', '#insightBtn');
  const SHADES = step('Genotypes and their shades', 'Each genotype you make is added under its shade. <b>“Show all”</b> fills in every genotype.', '#shadesHead > *', '#showBtn');

  /** The genes that still need something: 'gene A and gene C'. */
  const listOf = (genes) => genes.map((gene) => `gene ${gene}`).join(', ').replace(/, ([^,]*)$/, ' and $1');

  /** What to do next on the first screen (only the next step, no Restart/Insight). */
  const nextInBuild = () => {
    const picked = $('.token[aria-pressed="true"]')?.dataset.allele;
    const emptyIn = (gene) => $$(`[data-gene="${gene}"] .place:not(.is-full)`).length;
    const open = ['A', 'B', 'C'].filter(emptyIn);
    const { found, most, left } = stage.dataset;
    if (found === '27') return [step('All found', 'You found all 27 genotypes. Press <b>“Go to The Polygenic Cross”</b> to cross two parents.', '#wellDone', '#goBtn')];
    if (picked) {
      const gene = picked.toUpperCase();
      const text = emptyIn(gene) ? `Now tap an empty gene ${gene} place.` : `Now tap a gene ${gene} place to replace its allele.`;
      return [step('Tap a place', `You picked ${picked}. ${text}`, `.gene[data-gene="${gene}"]`, `[data-place="${gene}1"]`)];
    }
    if (!$('.place.is-full')) {
      return [
        step('Pick an allele', 'Pick an allele here. Capital letters add pigment. Small letters add none.', '#tray', '.token'),
        step('Fill the places', 'Drag it into an empty place of its own gene. Each gene needs two alleles.', '.gene', '.place')
      ];
    }
    if (open.length > 1) return [step('Fill the places', `Fill the empty places for ${listOf(open)}. Each gene needs two alleles, capital or small.`, '.gene', '.token', '.place:not(.is-full)')];
    if (open.length) {
      const [gene] = open;
      const pair = `${gene} or ${gene.toLowerCase()}`;
      const text = emptyIn(gene) === 2 ? `Fill the two gene ${gene} places. Drag ${pair} into them.` : `Fill the empty gene ${gene} place. Drag ${pair} into it.`;
      return [step('Fill the places', text, `.gene[data-gene="${gene}"]`, `[data-allele="${gene}"]`, `[data-gene="${gene}"] .place:not(.is-full)`)];
    }
    if (!$('#seeBtn').disabled) return [step('See shade', 'All six places are filled. Press <b>“See shade”</b> to colour the hand.', '#seeBtn', '#seeBtn')];
    return [
      step('Make a new genotype', 'Drag a new allele onto a filled place to make a new genotype. Then press <b>“See shade”</b>.', '.gene', '.token', '.place'),
      step('Still to find', `You have found ${found} of 27 genotypes. Each empty box is a genotype still to find. The ${most} shade has the most left: ${left}.`, '#shadesHead > *')
    ];
  };

  /** What to do next on the second screen (only the next step, no Restart/Insight). */
  const nextInCross = () => {
    for (const n of [1, 2]) {
      const missing = $$(`#parent${n} .options`).filter((row) => !$('[aria-pressed="true"]', row)).map((row) => row.getAttribute('aria-label').slice(-1));
      if (missing.length) return [step(`Parent ${n}`, `Choose Parent ${n}’s genotype. Pick an option for ${listOf(missing)}.`, `#parent${n}`, `#parent${n} .option`)];
    }
    if (!$('#crossBtn').disabled) return [step('Make the cross', 'Both parents are set. Press <b>“Make the cross”</b> to see all their possible children.', '#crossBtn', '#crossBtn')];
    const { done } = stage.dataset;
    return [
      !done.includes('box') && step('All possible children', 'Tap any box to see that child’s skin shade.', '#children header', '#board button'),
      !done.includes('bar') && step('Ratio of each shade', 'Tap a bar to highlight the boxes of that shade in the checkerboard.', '#ratio header', '#bars button:not(:disabled)'),
      !done.includes('row') && $$('#list li').length > 1 && step('Crosses you have made', 'Tap a row in the list to see that cross again.', '#crosses header', '#list li:last-child button'),
      step('A new cross', 'Change one or both parents’ genotypes, then press <b>“Make the cross”</b> for a new cross.', '#parent1, #parent2', '#parent1 .option[aria-pressed="false"]', '#parent2 .option[aria-pressed="false"]')
    ].filter(Boolean);
  };

  /* Contextual Help steps (next-step tips only). */
  const STEPS = {
    get build() { return nextInBuild(); },
    get cross() { return nextInCross(); }
  };

  /* Complete screen guides opened automatically on first visit and from "Full guide". */
  const fullGuideFor = (screenName) => {
    if (screenName === 'build') {
      return [
        step('Pick an allele', 'Pick an allele here. Capital letters add pigment. Small letters add none.', '#tray', '.token'),
        step('Fill the places', 'Drag alleles into the empty places for Gene A, Gene B and Gene C. Each gene needs two alleles.', '.gene', '.token', '.place'),
        step('See shade', 'Once all six places are filled, press <b>“See shade”</b> to colour the hand.', '#seeBtn', '#seeBtn'),
        SHADES,
        step('Switch screens', 'Press <b>“Build a Genotype”</b> or <b>“The Polygenic Cross”</b> to switch screens at any time.', '#tabs'),
        RESTART,
        INSIGHT
      ];
    }
    if (screenName === 'cross') {
      const resultsVisible = !$('#children').hidden;
      return [
        step('Parent 1', 'Choose Parent 1’s genotype by picking one option for Gene A, Gene B and Gene C.', '#parent1', '#parent1 .option'),
        step('Parent 2', 'Choose Parent 2’s genotype by picking one option for Gene A, Gene B and Gene C.', '#parent2', '#parent2 .option'),
        step('Make the cross', 'When both parents are set, press <b>“Make the cross”</b> to see all their possible children.', '#crossBtn', '#crossBtn'),
        resultsVisible && step('All possible children', 'Tap any box to see that child’s skin shade.', '#children header', '#board button'),
        resultsVisible && step('Ratio of each shade', 'Tap a bar to highlight the boxes of that shade in the checkerboard.', '#ratio header', '#bars button:not(:disabled)'),
        resultsVisible && step('Crosses you have made', 'Tap a row in the list to see that cross again.', '#crosses header', '#list button'),
        resultsVisible && step('A new cross', 'Change one or both parents’ genotypes, then press <b>“Make the cross”</b> for a new cross.', '#parent1, #parent2', '#parent1 .option[aria-pressed="false"]', '#parent2 .option[aria-pressed="false"]'),
        RESTART,
        INSIGHT
      ].filter(Boolean);
    }
    return [];
  };

  /* Short 3-step guide shown automatically after the first cross. */
  const AFTER_CROSS = [
    step('All possible children', 'Tap any box to see that child’s skin shade.', '#children header', '#board button'),
    step('Ratio of each shade', 'Tap a bar to highlight the boxes of that shade in the checkerboard.', '#ratio header', '#bars button:not(:disabled)'),
    step('Crosses you have made', 'Every cross you make is saved here. Tap a row to see that cross again, or change the parents and press <b>“Make the cross”</b> for a new cross.', '#crosses header', '#list button')
  ];

  const currentSteps = () => (STEPS[stage.dataset.step] || []).filter((item) => item.target());

  function placeCard(rect) {
    const margin = 12;
    const gap = 18;
    const width = window.innerWidth;
    const height = window.innerHeight;
    card.style.width = '';
    let cardWidth = card.offsetWidth;
    let cardHeight = card.offsetHeight;
    let left;
    let top;

    if (!rect) {
      left = (width - cardWidth) / 2;
      top = (height - cardHeight) / 2;
    } else {
      left = rect.left + rect.width / 2 - cardWidth / 2;
      if (rect.bottom + gap + cardHeight <= height - margin) {
        top = rect.bottom + gap;
      } else if (rect.top - gap - cardHeight >= margin) {
        top = rect.top - gap - cardHeight;
      } else {
        // beside the target: on small screens the card narrows to fit the space
        const space = Math.max(rect.left, width - rect.right) - gap - margin;
        if (space < cardWidth && space >= 240) {
          card.style.width = `${space}px`;
          cardWidth = space;
          cardHeight = card.offsetHeight;
        }
        top = Math.min(height - cardHeight - margin, Math.max(margin, rect.top + 20));
        left = rect.left + rect.width / 2 < width / 2
          ? rect.right + gap
          : rect.left - gap - cardWidth;
      }
    }

    card.style.left = `${Math.max(margin, Math.min(width - cardWidth - margin, left))}px`;
    card.style.top = `${Math.max(margin, Math.min(height - cardHeight - margin, top))}px`;
  }

  function go(index) {
    stepIndex = index;
    token += 1;
    const tok = token;
    clearDemo();
    const step = steps[index];
    const rect = step.target();
    const pad = 10;

    if (rect) {
      spot.hidden = false;
      Object.assign(spot.style, {
        left: `${rect.left - pad}px`,
        top: `${rect.top - pad}px`,
        width: `${rect.width + pad * 2}px`,
        height: `${rect.height + pad * 2}px`
      });
    } else {
      spot.hidden = true;
    }

    $('#tourCount').textContent = `Step ${index + 1} / ${steps.length}`;
    $('#tourTitle').textContent = step.title;
    $('#tourText').innerHTML = step.text;
    tourFull.hidden = !(tourMode === 'help' && index === steps.length - 1);
    $('#tourBack').hidden = index === 0;
    $('#tourNext').textContent = index === steps.length - 1 ? 'Got it' : 'Next';
    $('#tourDots').innerHTML = steps.map((_, i) => `<i class="${i === index ? 'on' : ''}"></i>`).join('');
    card.classList.remove('enter');
    void card.offsetWidth;
    card.classList.add('enter');
    placeCard(rect);
    if (step.anim && !reduceMotion) step.anim(tok);
  }

  function openWith(list, mode) {
    steps = list.filter((item) => item.target());
    if (!steps.length) return;
    tourMode = mode;
    opener = document.activeElement;
    tour.classList.add('is-open', 'no-anim');
    tour.setAttribute('aria-hidden', 'false');
    stage.inert = true;
    go(0);
    requestAnimationFrame(() => requestAnimationFrame(() => tour.classList.remove('no-anim')));
    $('#tourNext').focus({ preventScroll: true });
  }

  function open() {
    openWith(currentSteps(), 'help');
  }

  function openFullGuide() {
    const list = fullGuideFor(stage.dataset.step);
    if (!list.length) return;
    tourMode = 'guide';
    steps = list.filter((item) => item.target());
    go(0);
    $('#tourNext').focus({ preventScroll: true });
  }

  function close() {
    token += 1;
    clearDemo();
    tour.classList.remove('is-open');
    tour.setAttribute('aria-hidden', 'true');
    stage.inert = false;
    if (opener && document.body.contains(opener)) opener.focus({ preventScroll: true });
  }

  stage.addEventListener('wg309:screen', ({ detail }) => {
    const name = detail && detail.screen;
    if ((name !== 'build' && name !== 'cross') || seenGuides[name]) return;
    seenGuides[name] = true;
    requestAnimationFrame(() => {
      if (stage.dataset.step === name && !tour.classList.contains('is-open')) {
        openWith(fullGuideFor(name), 'guide');
      }
    });
  });

  stage.addEventListener('wg309:cross', () => {
    if (seenGuides.afterCross) return;
    seenGuides.afterCross = true;
    requestAnimationFrame(() => {
      if (stage.dataset.step === 'cross' && !tour.classList.contains('is-open')) {
        openWith(AFTER_CROSS, 'afterCross');
      }
    });
  });

  $('#helpBtn').addEventListener('click', open);
  tourFull.addEventListener('click', openFullGuide);
  $('#tourSkip').addEventListener('click', close);
  $('#tourBack').addEventListener('click', () => {
    if (stepIndex > 0) go(stepIndex - 1);
  });
  $('#tourNext').addEventListener('click', () => {
    if (stepIndex < steps.length - 1) go(stepIndex + 1);
    else close();
  });

  document.addEventListener('keydown', (event) => {
    if (!tour.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      event.stopImmediatePropagation();
      close();
    }
    if (event.key === 'ArrowRight') $('#tourNext').click();
    if (event.key === 'ArrowLeft' && !$('#tourBack').hidden) $('#tourBack').click();
  }, true);

  window.addEventListener('resize', () => {
    if (tour.classList.contains('is-open')) go(stepIndex);
  });
}());
