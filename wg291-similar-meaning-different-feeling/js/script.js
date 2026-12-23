'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { feelings, learn, practise, complete, sets } = DATA;
  const FEELINGS = Object.keys(feelings);
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fill = (sentence, values) => sentence.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const focus = (element) => element?.focus({ preventScroll: true });
  const shuffle = (list) => {
    const mixed = [...list];
    for (let i = mixed.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
  };
  /** Play a short movement (a class in style.css) from its start. */
  const move = (element, name) => {
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
  };

  let scale = 1;
  const fitStage = () => {
    scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const x = (window.innerWidth - 1920 * scale) / 2;
    const y = (window.innerHeight - 1080 * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);
  /* A long press must not open the browser menu. The right mouse button still works. */
  document.addEventListener('contextmenu', (event) => { if (event.pointerType !== 'mouse') event.preventDefault(); });
  /* Older Android browsers (before Chrome 102) do not know "inert": nothing behind an open window may react. */
  if (!('inert' in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, 'inert', {
      get() { return this.hasAttribute('inert'); },
      set(on) { this.toggleAttribute('inert', Boolean(on)); }
    });
    document.addEventListener('focusin', ({ target }) => { if (target.closest('[inert]')) target.blur(); });
  }

  /* ==========================================================================
     STATE AND SCREENS
     ========================================================================== */

  const finished = new Set();                    // the sets already sorted; kept until the page is reloaded
  let round = null;                              // the set being sorted
  let shownAt = -Infinity;
  let flight = null;                             // the word flying to its jar

  const SCREENS = ['home', 'learn', 'sets', 'sort', 'done'];
  const show = (screen, tab = '', counter = '') => {
    shownAt = performance.now();
    stopWord();
    flight?.cancel();
    $('#confetti').innerHTML = '';
    SCREENS.forEach((id) => { $(`#${id}`).hidden = id !== screen; });
    stage.dataset.step = screen;
    $('#tab').textContent = tab;
    $('#counter').textContent = counter;
  };

  const goHome = () => {
    show('home');
    focus($('#learnBtn'));
  };

  const face = (feeling) => `<img class="face" src="assets/images/face-${feeling}.svg" alt=""><span class="feeling">${feelings[feeling]}</span>`;
  const jar = (feeling, layers) => `<span class="jar"><img src="assets/images/jar.svg" alt=""><span class="layers">${'<i></i>'.repeat(layers)}</span><img class="shine" src="assets/images/jar-shine.svg" alt=""></span>`;

  const drawStars = (selector, newest = -1) => {
    const star = '<path d="M30 4L37.5 21L56 22.5L42 35L46.5 53L30 43.5L13.5 53L18 35L4 22.5L22.5 21Z"/>';
    $(selector).innerHTML = sets.map((_, i) => `<svg viewBox="0 0 60 58" class="${i < finished.size ? 'is-on' : ''} ${i === newest ? 'is-new' : ''}">${star}</svg>`).join('');
    $(selector).setAttribute('aria-label', fill(practise.stars, { n: finished.size }));
  };

  /* ==========================================================================
     LEARN
     ========================================================================== */

  const openLearn = () => {
    show('learn', learn.tab);
    $('#learn').classList.remove('is-answered');
    $('#learnText').textContent = learn.text;
    $('#concept').hidden = true;
    $('#goBtn').hidden = true;
    $('#sentences').innerHTML = shuffle(learn.cards).map(({ feeling, sentence, note }, i) => `
      <button type="button" data-feeling="${feeling}" style="--place: ${i}">
        ${face(feeling)}<span class="words-of">${sentence}</span><span class="note">${note}</span>
      </button>`).join('');
    focus($('#learnText'));
  };

  $('#sentences').addEventListener('click', ({ target }) => {
    const card = target.closest('[data-feeling]');
    if (!card || card.disabled) return;
    card.classList.add('is-picked');
    $('#learn').classList.add('is-answered');
    $('#learnText').textContent = card.dataset.feeling === 'positive' ? learn.yes : learn.goodTry;
    // Positive, neutral, negative: the same order as the jars.
    FEELINGS.forEach((feeling, i) => {
      const item = $(`#sentences [data-feeling="${feeling}"]`);
      item.disabled = true;
      item.style.setProperty('--place', i);
    });
    $('#concept').hidden = false;
    $('#goBtn').hidden = false;
    stage.dataset.step = 'learned';
    focus($('#goBtn'));
  });

  /* ==========================================================================
     THE THREE SETS
     ========================================================================== */

  const openSets = () => {
    show('sets', practise.tab);
    $('#setList').innerHTML = sets.map(({ id, name, trios }, i) => `
      <button type="button" data-set="${i}" class="${finished.has(i) ? 'is-done' : ''}">
        ${finished.has(i) ? `<span class="tick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13L10 19L20 6"/></svg>${practise.done}</span>` : ''}
        <img src="assets/images/${id}-icon.svg" alt=""><b>${name}</b><span>${fill(practise.setSize, { all: trios.length })}</span>
      </button>`).join('');
    drawStars('#setStars');
    focus($('#setsText'));
  };

  $('#setList').addEventListener('click', ({ target }) => {
    const card = target.closest('[data-set]');
    if (!card) return;
    const set = Number(card.dataset.set);
    round = { set, trios: shuffle(sets[set].trios), index: 0 };
    $('#jars').innerHTML = FEELINGS.map((feeling) => `<button type="button" data-jar="${feeling}">${face(feeling)}${jar(feeling, 0)}</button>`).join('');
    openTrio();
  });

  /* ==========================================================================
     SORTING
     ========================================================================== */

  let sound = null;
  const stopWord = () => {
    sound?.pause();
    sound = null;
  };

  const drawGap = (word, look = '') => {
    const gap = $('#gap');
    gap.textContent = word;
    gap.className = `gap ${look}`.trim();
    if (!word) gap.innerHTML = `<span class="sr-only">${practise.gap}</span>`;
    $('#listenBtn').disabled = !word;
  };
  const tell = (html, look = '') => {
    $('#feedback').className = `feedback ${look}`.trim();
    $('#feedback p').innerHTML = html;
  };
  const wordOf = (feeling) => round.words[FEELINGS.indexOf(feeling)];

  const openTrio = () => {
    const { set, trios, index } = round;
    const { sentence, words } = trios[index];
    show('sort', fill(practise.tabSet, { set: sets[set].name }), fill(practise.count, { n: index + 1, all: trios.length }));
    Object.assign(round, { words, picked: '', placed: [], busy: false });
    const [before, after] = sentence.split('___');
    // The speaker and the first letters after the gap stay on one line.
    const close = after.match(/^\S*/)[0];
    $('#sentence').innerHTML = `${before}<span class="keep"><span id="gap"></span><button id="listenBtn" type="button" aria-label="${practise.listen}"><img src="assets/images/speaker-icon.svg" alt=""></button>${close}</span>${after.slice(close.length)}`;
    drawGap('');
    $('#words').innerHTML = shuffle(FEELINGS).map((feeling) => `<button type="button" data-word="${feeling}" aria-pressed="false">${wordOf(feeling).word}</button>`).join('');
    $$('#jars [data-jar]').forEach((item) => {
      $('.sticker', item)?.remove();
      item.setAttribute('aria-label', fill(practise.jar, { feeling: feelings[item.dataset.jar] }));
    });
    $('#nextBtn').hidden = true;
    tell('', 'is-empty');
    focus($('#sentence'));
  };

  $('#sentence').addEventListener('click', ({ target }) => {
    if (!target.closest('#listenBtn')) return;
    stopWord();
    sound = new Audio(`assets/audio/${$('#gap').textContent}.mp3`);
    sound.play().catch(() => {});
  });

  /* Android: no sound while the app is in the background. */
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopWord(); });

  const pick = (feeling) => {
    round.picked = feeling;
    $$('#words button').forEach((tag) => tag.setAttribute('aria-pressed', String(tag.dataset.word === feeling)));
  };
  $('#words').addEventListener('click', ({ target }) => {
    const tag = target.closest('[data-word]');
    if (!tag || round.busy) return;
    stopWord();
    pick(tag.dataset.word);
    drawGap(wordOf(tag.dataset.word).word, 'is-tried');
  });

  $('#jars').addEventListener('click', ({ target }) => {
    const item = target.closest('[data-jar]');
    if (!item || round.busy || round.placed.length === FEELINGS.length) return;
    const feeling = item.dataset.jar;
    const { picked } = round;
    if (!picked) {
      move(item, 'is-shaking');
      tell(practise.pickWord, 'is-wrong');
      return;
    }
    const tag = $(`#words [data-word="${picked}"]`);
    if (picked !== feeling) {
      stopWord();
      move(item, 'is-shaking');
      move(tag, 'is-back');
      tell(fill(practise.wrong, { word: wordOf(picked).word }), 'is-wrong');
      pick('');
      drawGap('');
      return;
    }
    round.busy = true;
    round.placed.push(feeling);
    pick('');
    tag.classList.add('is-gone');
    tell('', 'is-empty');
    tag.disabled = true;
    fly(tag, item, () => land(item, feeling));
  });

  /** The word flies from the tray into the jar. */
  const fly = (tag, item, then) => {
    if (calm.matches) {
      then();
      return;
    }
    const at = (element) => {
      const frame = stage.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      return { x: (box.left + box.width / 2 - frame.left) / scale, y: (box.top + box.height / 2 - frame.top) / scale };
    };
    const from = at(tag);
    const to = at($('.jar', item));
    const word = document.createElement('span');
    word.className = 'flying';
    word.textContent = tag.textContent;
    word.style.left = `${from.x}px`;
    word.style.top = `${from.y}px`;
    $('#sort').append(word);
    const go = (part, lift, look) => `translate(-50%, -50%) translate(${(to.x - from.x) * part}px, ${(to.y - from.y) * part - lift}px) ${look}`;
    flight = word.animate([
      { transform: go(0, 0, 'rotate(-3deg)') }, { transform: go(0.5, 150, 'rotate(-12deg)') }, { transform: go(1, 0, 'rotate(8deg) scale(.6)') }
    ], { duration: 650, easing: 'ease-in-out' });
    flight.onfinish = () => {
      word.remove();
      flight = null;
      then();
    };
    flight.oncancel = () => {
      word.remove();
      flight = null;
    };
  };

  const REACTION = { positive: 'is-bouncing', neutral: 'is-shrugging', negative: 'is-squished' };
  const land = (item, feeling) => {
    const { word, meaning } = wordOf(feeling);
    $('.layers', item).insertAdjacentHTML('beforeend', '<i></i>');
    $('.jar', item).insertAdjacentHTML('beforeend', `<span class="sticker">${word}</span>${feeling === 'negative' ? '<span class="rain"><i></i><i></i><i></i><i></i></span>' : ''}`);
    $$('.rain', item).slice(0, -1).forEach((old) => old.remove());
    item.setAttribute('aria-label', fill(practise.jarWith, { feeling: feelings[feeling], word }));
    move(item, REACTION[feeling]);
    drawGap(word, 'is-right');
    tell(fill(practise.correct, { word, feeling: feelings[feeling].toLowerCase(), meaning }), 'is-right');
    round.busy = false;
    if (round.placed.length < FEELINGS.length) return;
    $('#nextBtn').textContent = round.index === round.trios.length - 1 ? practise.finish : practise.next;
    $('#nextBtn').hidden = false;
    focus($('#nextBtn'));
  };

  $('#nextBtn').addEventListener('click', () => {
    round.index += 1;
    if (round.index < round.trios.length) openTrio();
    else openDone();
  });

  /* ==========================================================================
     SET COMPLETE
     ========================================================================== */

  const openDone = () => {
    const { set } = round;
    const isNew = !finished.has(set);
    finished.add(set);
    const all = finished.size === sets.length;
    show('done', fill(practise.tabSet, { set: sets[set].name }));
    $('#doneTitle').textContent = fill(complete.title, { set: sets[set].name });
    $('#doneText').textContent = all ? complete.all : complete.some;
    $('#setsBtn').textContent = all ? complete.back : complete.again;
    drawStars('#doneStars', isNew ? finished.size - 1 : -1);
    $('#fullJars').innerHTML = FEELINGS.map((feeling) => `<div data-jar="${feeling}">${face(feeling)}${jar(feeling, 7)}</div>`).join('');
    focus($('#doneTitle'));
    if (calm.matches) return;
    window.lottie.loadAnimation({
      container: $('#confetti'), renderer: 'svg', loop: false, autoplay: true, rendererSettings: { preserveAspectRatio: 'xMidYMid slice' },
      animationData: JSON.parse(JSON.stringify(window.LOTTIE_DATA.confetti))
    }).addEventListener('complete', () => { $('#confetti').innerHTML = ''; });
  };

  /* A double tap must not reach the screen that has just appeared. Keyboard clicks have detail 0. */
  document.addEventListener('click', (event) => {
    if (event.detail > 0 && performance.now() - shownAt < 500) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter') event.preventDefault();
  });

  /* ==========================================================================
     TEXT AND START
     ========================================================================== */

  const card = ({ title, text }) => `<b>${title}</b><span>${text}</span>`;
  $('#learnBtn').innerHTML = card(DATA.home.learn);
  $('#practiseBtn').innerHTML = card(DATA.home.practise);
  $('#concept b').textContent = learn.term;
  $('#concept p').innerHTML = learn.meaning;
  $('#goBtn').textContent = learn.go;
  $('#setsText').textContent = practise.pickSet;
  $('#sortText').textContent = practise.text;
  $('#homeBtn').setAttribute('aria-label', DATA.homeButton);
  $('#learnBtn').addEventListener('click', openLearn);
  ['#practiseBtn', '#goBtn', '#setsBtn'].forEach((selector) => $(selector).addEventListener('click', openSets));
  $('#homeBtn').addEventListener('click', goHome);
  show('home');
  shownAt = -Infinity;                          // the first tap after loading always counts
});
