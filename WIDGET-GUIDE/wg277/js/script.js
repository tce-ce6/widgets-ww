'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { itext, labels, questions, examples, splits } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const nextBtn = $('#nextBtn');
  const showBtn = $('#showBtn');
  const bookBtn = $('#bookBtn');
  const book = $('#book');

  /* ==========================================================================
     STAGE
     ========================================================================== */

  let scale = 1;
  const fitStage = () => {
    scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const x = (window.innerWidth - 1920 * scale) / 2;
    const y = (window.innerHeight - 1080 * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);

  /* ==========================================================================
     STATE
     ========================================================================== */

  // step: slow, fast, find, bridge, question, answer (an example), sandhi, pull, hidden, split, vichchhed, end
  const state = { step: '', example: 0, tubes: new Set(), placed: [false, false], definition: '', blanks: [], split: 0 };
  // grows with every screen, so that an older timer does nothing
  let visit = 0;
  const later = (ms, action) => {
    const now = visit;
    setTimeout(() => { if (now === visit) action(); }, ms);
  };
  const example = () => examples[state.example];
  /** The sounds of the two words of the example. */
  const sounds = () => [example().aSounds.split(' '), example().bSounds.split(' ')];
  const meetAt = (side) => (side ? 0 : sounds()[0].length - 1);
  const isVowel = (sound) => !sound.includes('्');
  const chip = (sound) => `<span class="chip ${isVowel(sound) ? 'is-vowel' : ''}">${sound}</span>`;

  /* ==========================================================================
     SOUND
     ========================================================================== */

  let audio = null;
  const wakeAudio = () => {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio = audio || new Context();
    audio.resume();
  };
  const tone = (from, to, length, type, when, volume) => {
    const t = audio.currentTime + when;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + length + 0.02);
  };
  const notes = (list, gap, length, volume) => list.forEach((f, i) => tone(f, f, length, 'triangle', i * gap, volume));
  const SOUNDS = {
    click: () => tone(700, 500, 0.06, 'triangle', 0, 0.12),
    walk: () => [0, 0.16, 0.32, 0.48].forEach((t, i) => tone(300 + (i % 2) * 60, 260, 0.07, 'triangle', t, 0.16)),
    boom: () => { tone(180, 60, 0.25, 'square', 0, 0.12); notes([900, 1200], 0.08, 0.2, 0.12); },
    break: () => [0, 0.08, 0.16, 0.24].forEach((t, i) => tone(900 + i * 160, 500, 0.06, 'square', t, 0.05)),
    correct: () => notes([659, 784, 1047], 0.1, 0.18, 0.16),
    wrong: () => { tone(260, 180, 0.18, 'square', 0, 0.06); tone(200, 140, 0.22, 'square', 0.16, 0.06); },
    tube: () => { tone(320, 700, 0.18, 'sine', 0, 0.18); notes([784, 1047], 0.12, 0.16, 0.12); },
    popup: () => tone(420, 880, 0.14, 'triangle', 0, 0.14),
    complete: () => notes([523, 659, 784, 1047, 1319], 0.11, 0.24, 0.16)
  };
  const play = (name) => { if (audio && audio.state === 'running') SOUNDS[name](); };

  let recording = null;
  const stopVoice = () => {
    if (recording) { recording.pause(); recording = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  };
  /** Say a word: the recorded file when there is one, otherwise the device's Hindi voice. */
  const say = (file, text, rate = 0.85) => {
    stopVoice();
    if (DATA.audioFolder) {
      recording = new Audio(`${DATA.audioFolder}/${file}.mp3`);
      recording.play().catch(() => {});
      return;
    }
    if (!('speechSynthesis' in window)) return;
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'hi-IN';
    speech.rate = rate;
    const voice = window.speechSynthesis.getVoices().find(({ lang }) => /^hi/i.test(lang));
    if (voice) speech.voice = voice;
    window.speechSynthesis.speak(speech);
  };

  /* ==========================================================================
     SHARED PARTS
     ========================================================================== */

  const announce = (text) => { $('#announcer').textContent = text; };
  // nothing takes the focus while the page is loading
  let loaded = false;
  const focus = (element) => { if (loaded && element) element.focus({ preventScroll: true }); };
  const replay = (element, name, ms) => {
    clearTimeout(element[name]);
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
    element[name] = setTimeout(() => element.classList.remove(name), ms);
  };
  const refuse = (element) => {
    play('wrong');
    replay(element, 'is-shaking', 500);
    announce('');
    announce(labels.wrong);
  };

  /** Set the step: it picks the i-text and the help. */
  const setStep = (step, text) => {
    state.step = step;
    stage.dataset.step = step;
    $('#itext').textContent = text.replace('{next}', nextBtn.textContent);
  };

  let shownAt = -Infinity;
  const showScreen = (name, next) => {
    visit += 1;
    shownAt = performance.now();
    stopVoice();
    unpick();
    $$('.screen').forEach((screen) => {
      screen.classList.toggle('is-active', screen.dataset.screen === name);
      screen.innerHTML = '';
    });
    nextBtn.textContent = next;
    showBtn.disabled = false;
    announce('');
    return $(`#screen-${name}`);
  };

  /* ==========================================================================
     DRAG, OR TAP AND TAP
     An item (data-drag) goes to a zone (data-zone); the zone's handler decides.
     ========================================================================== */

  let picked = null;                            // chosen by a tap or by the keyboard
  let drag = null;
  let skipClick = false;                        // the click that follows a finished drag

  function unpick() {
    if (picked) {
      picked.classList.remove('is-picked');
      picked.removeAttribute('aria-pressed');
    }
    picked = null;
  }
  const pick = (item) => {
    const same = picked === item;
    unpick();
    if (same) return;
    picked = item;
    item.classList.add('is-picked');
    item.setAttribute('aria-pressed', 'true');
  };
  const drop = (item, zone) => {
    const { screen } = zone.closest('.screen').dataset;
    if (screen === 'example') placeSound(item, zone);
    if (screen === 'definition') placeTile(item, zone);
    if (screen === 'split') placeHidden(item, zone);
  };
  const zoneAt = ({ clientX, clientY }) => {
    const element = document.elementFromPoint(clientX, clientY);
    return element && element.closest('[data-zone]');
  };
  const markTarget = (zone) => {
    $$('.is-target').forEach((element) => element.classList.toggle('is-target', element === zone));
    if (zone) zone.classList.add('is-target');
  };
  const endDrag = () => {
    if (!drag) return;
    if (drag.ghost) drag.ghost.remove();
    drag.item.style.opacity = '';
    markTarget(null);
    drag = null;
  };

  stage.addEventListener('pointerdown', (event) => {
    skipClick = false;
    const item = event.target.closest('[data-drag]');
    if (!item || item.disabled || event.button > 0 || drag) return;
    drag = { item, id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null };
  });
  document.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
      unpick();
      const ghost = drag.item.cloneNode(true);
      ghost.classList.add('ghost');
      ghost.removeAttribute('id');
      ghost.style.width = `${drag.item.offsetWidth}px`;
      stage.appendChild(ghost);
      drag.ghost = ghost;
      drag.item.style.opacity = '.35';
    }
    const { left, top } = stage.getBoundingClientRect();
    drag.ghost.style.left = `${(event.clientX - left) / scale}px`;
    drag.ghost.style.top = `${(event.clientY - top) / scale}px`;
    markTarget(zoneAt(event));
  });
  document.addEventListener('pointerup', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { item, ghost } = drag;
    endDrag();
    if (!ghost) return;
    skipClick = true;
    const zone = zoneAt(event);
    if (zone && item.isConnected) drop(item, zone);
  });
  document.addEventListener('pointercancel', endDrag);
  window.addEventListener('blur', endDrag);

  stage.addEventListener('click', (event) => {
    if (skipClick) { skipClick = false; return; }
    const item = event.target.closest('[data-drag]');
    if (item) { pick(item); return; }
    const zone = event.target.closest('[data-zone]');
    if (!zone || !picked) return;
    const chosen = picked;
    unpick();
    drop(chosen, zone);
  });

  /* ==========================================================================
     THE FOUR TEST TUBES
     ========================================================================== */

  const drawStand = () => {
    const stand = $('#stand');
    stand.innerHTML = examples.map(({ word }, i) => {
      const full = state.tubes.has(i);
      return `<div class="tube ${full ? 'is-full' : ''}" role="img" aria-label="${labels.tube} ${i + 1}${full ? `: ${word}` : ''}">
        <i></i><b>${full ? word : ''}</b></div>`;
    }).join('');
    stand.classList.toggle('is-complete', state.tubes.size === examples.length);
  };

  /** The new word flies from its card into its test tube, which then fills. */
  const fillTube = (index) => {
    if (state.tubes.has(index)) return;
    state.tubes.add(index);
    const from = $('.letters').getBoundingClientRect();
    const to = $$('.tube')[index].getBoundingClientRect();
    const land = () => {
      if (!state.tubes.has(index) || $$('.tube')[index].classList.contains('is-full')) return;
      const tube = $$('.tube')[index];
      $('b', tube).textContent = examples[index].word;
      tube.classList.add('is-full');
      tube.setAttribute('aria-label', `${labels.tube} ${index + 1}: ${examples[index].word}`);
      $('#stand').classList.toggle('is-complete', state.tubes.size === examples.length);
      play('tube');
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { land(); return; }
    const flyer = document.createElement('b');
    flyer.className = 'flyer';
    flyer.textContent = examples[index].word;
    stage.appendChild(flyer);
    const base = stage.getBoundingClientRect();
    const spot = (r, size) => ({
      left: `${(r.left + r.width / 2 - base.left) / scale}px`,
      top: `${(r.top + r.height / 2 - base.top) / scale}px`,
      fontSize: `${size}px`
    });
    const flight = flyer.animate([spot(from, 90), spot(to, 40)], { duration: 700, easing: 'ease-in-out', fill: 'forwards' });
    flight.onfinish = () => { flyer.remove(); land(); };
  };

  /* ==========================================================================
     AN EXAMPLE: two words walk, meet, and are broken into sounds
     ========================================================================== */

  const setQuestion = (text) => { $('#question').innerHTML = text ? `<p class="question">${text}</p>` : ''; };

  function openExample(index) {
    state.example = index;
    state.placed = [false, false];
    const { a, b } = example();
    const screen = showScreen('example', index < examples.length - 1 ? labels.nextExample : labels.makeDefinition);
    showBtn.disabled = true;
    drawStand();
    screen.innerHTML = `
      <div id="top">
        <div class="character character--a"><b>${a}</b></div>
        <span class="plus">+</span>
        <div class="character character--b"><b>${b}</b></div>
      </div>
      <div id="question"></div>
      <div id="work">
        <div class="meter" aria-hidden="true">
          <img src="assets/images/tortoise.svg" alt=""><i></i><i></i><img src="assets/images/rabbit.svg" alt="">
        </div>
        <button class="speak" id="speakBtn" type="button"><img src="assets/images/speaker-icon.svg" alt=""><b>${labels.slow}</b></button>
      </div>`;
    setStep('slow', itext.slow);
    $('#speakBtn').addEventListener('click', () => {
      play('click');
      if (state.step === 'slow') walkNear();
      else if (state.step === 'fast') collide();
    });
    focus($('#speakBtn'));
  }

  const walk = (place) => {
    const top = $('#top');
    top.className = `is-${place} is-walking`;
    play('walk');
    later(800, () => top.classList.remove('is-walking'));
  };

  function walkNear() {
    const { a, b, slow } = example();
    walk('near');
    $$('.meter i')[0].classList.add('is-on');
    say(slow, `${a}, ${b}`, 0.5);
    $('#speakBtn b').textContent = labels.fast;
    setStep('fast', itext.fast);
  }

  function collide() {
    const { word, fast } = example();
    $$('.meter i')[1].classList.add('is-on');
    $('#speakBtn').disabled = true;
    stopVoice();
    walk('meeting');
    later(650, () => {
      play('boom');
      $('#work').innerHTML = '';
      drawWord();
      $('#top').insertAdjacentHTML('beforeend', '<span class="spark" aria-hidden="true"></span>');
      announce(word);
      later(250, () => say(fast, word, 1));
      later(1000, askLetter);
    });
  }

  /** The card of the new word. Its letters can be tapped once the question is asked. */
  const drawWord = () => {
    const { letters, word, fast } = example();
    const top = $('#top');
    top.className = '';
    top.innerHTML = `
      <div class="new-word">
        <p class="letters">${letters.map((letter) => `<button type="button" disabled>${letter}</button>`).join('')}</p>
        <button class="replay" type="button" aria-label="${labels.replay}"><img src="assets/images/speaker-icon.svg" alt=""></button>
      </div>`;
    $('.replay').addEventListener('click', () => say(fast, word, 1));
  };

  function askLetter() {
    setStep('find', itext.find);
    setQuestion(questions.find);
    showBtn.disabled = false;
    $$('.letters button').forEach((button, i) => {
      button.disabled = false;
      button.addEventListener('click', () => {
        if (state.step !== 'find') return;
        if (i !== example().meetAt) { refuse(button); return; }
        play('correct');
        announce(labels.right);
        markLetter();
        askBreak();
      });
    });
    focus($('.letters button'));
  }

  const markLetter = () => $$('.letters button').forEach((button, i) => {
    button.disabled = true;
    button.classList.toggle('is-found', i === example().meetAt);
  });

  function askBreak() {
    setStep('bridge', itext.bridge);
    setQuestion(questions.bridge);
    $('#work').innerHTML = `<button class="break is-pulsing" id="breakBtn" type="button"><img src="assets/images/scissors-icon.svg" alt="">${labels.breakUp}</button>`;
    $('#breakBtn').addEventListener('click', () => {
      play('break');
      askSounds();
    });
    focus($('#breakBtn'));
  }

  function askSounds() {
    setStep('question', itext.question);
    setQuestion(questions.question);
    drawSounds(true);
    focus($('.sounds .chip'));
  }

  const drawSounds = (isNew) => {
    const { a, b, result } = example();
    const done = state.step === 'answer';
    const slot = (side) => {
      const full = state.placed[side];
      return `<button class="slot ${full ? 'is-full' : ''}" type="button" data-zone data-side="${side}" ${full ? 'disabled' : `aria-label="${labels.blank}"`}>${full ? sounds()[side][meetAt(side)] : ''}</button>`;
    };
    let count = 0;
    $('#work').innerHTML = `
      ${sounds().map((list, side) => `<div class="sounds sounds--${side ? 'b' : 'a'} ${isNew ? 'is-new' : ''}">
        <b>${side ? b : a} =</b>${list.map((sound, i) => {
    const used = state.placed[side] && i === meetAt(side);
    count += 1;
    return `<button class="chip ${isVowel(sound) ? 'is-vowel' : ''} ${used ? 'is-dim' : ''}" type="button" data-drag data-side="${side}" data-place="${i}"
            style="--i:${count}" ${done || used ? 'disabled' : ''}>${sound}</button>`;
  }).join('<span>+</span>')}
      </div>`).join('')}
      <div class="equation">${slot(0)} + ${slot(1)} → <span class="slot slot--result ${done ? 'is-fresh' : ''}">${done ? result : '?'}</span></div>`;
  };

  function placeSound(item, zone) {
    const side = Number(zone.dataset.side);
    if (Number(item.dataset.side) !== side || Number(item.dataset.place) !== meetAt(side)) { refuse(zone); return; }
    state.placed[side] = true;
    play('correct');
    announce(labels.right);
    if (state.placed.every(Boolean)) { showExampleAnswer(); return; }
    drawSounds(false);
    focus($('.sounds .chip:not(:disabled)'));
  }

  function showExampleAnswer() {
    visit += 1;
    const { a, b, word, letters, meetAt: place, letterSounds, fresh, kind } = example();
    if (!$('.new-word')) drawWord();
    markLetter();
    state.placed = [true, true];
    setStep('answer', itext.answer);
    showBtn.disabled = true;
    setQuestion(`
      <span>${a} + ${b} = <b>${word}</b></span>
      <span>${letters[place]} = ${letterSounds.split(' ').map((sound, i) => (fresh.includes(i) ? `<mark>${sound}</mark>` : sound)).join(' + ')}</span>
      <span class="kind">${labels.met} ${kind}</span>`);
    $('.question').classList.add('question--answer');
    drawSounds(false);
    announce(`${a} + ${b} = ${word}. ${labels.met} ${kind}`);
    fillTube(state.example);
    focus(nextBtn);
  }

  /* ==========================================================================
     COMPLETE A DEFINITION
     ========================================================================== */

  function openDefinition(name) {
    state.definition = name;
    state.blanks = [false, false, false];
    const { text, tiles } = DATA.definitions[name];
    const words = name === 'sandhi' ? examples : splits;
    const screen = showScreen('definition', labels.goOn);
    setStep(name, itext[name]);
    let blank = -1;
    screen.innerHTML = `
      <div class="minis">${words.map(({ word, a, b }) => `<p class="mini"><b>${word}</b>${a} + ${b}</p>`).join('')}</div>
      <p class="sentence">${text.replace(/___/g, () => {
    blank += 1;
    return `<button class="blank" type="button" data-zone data-blank="${blank}" aria-label="${labels.blank} ${blank + 1}"></button>`;
  })}</p>
      <div class="tiles">${tiles.map((tile) => `<button class="tile" type="button" data-drag>${tile}</button>`).join('')}</div>`;
    drawStand();
    focus($('.tile'));
  }

  const fillBlank = (index) => {
    const answer = DATA.definitions[state.definition].answers[index];
    const blank = $$('.blank')[index];
    state.blanks[index] = true;
    blank.textContent = answer;
    blank.classList.add('is-full');
    blank.disabled = true;
    blank.removeAttribute('aria-label');
    const tile = $$('.tile').find((element) => element.textContent === answer);
    tile.classList.add('is-used');
    tile.disabled = true;
  };
  const finishDefinition = () => {
    showBtn.disabled = true;
    play('complete');
    focus(nextBtn);
  };

  function placeTile(tile, zone) {
    const index = Number(zone.dataset.blank);
    if (tile.textContent !== DATA.definitions[state.definition].answers[index]) { refuse(zone); return; }
    fillBlank(index);
    announce(`${labels.right} ${tile.textContent}`);
    if (state.blanks.every(Boolean)) { finishDefinition(); return; }
    play('correct');
    focus($('.tile:not(:disabled)'));
  }
  const revealDefinition = () => {
    unpick();
    state.blanks.forEach((full, i) => { if (!full) fillBlank(i); });
    announce($('.sentence').textContent);
    finishDefinition();
  };

  /* ==========================================================================
     TAKE A WORD APART
     ========================================================================== */

  function openSplit(index) {
    state.split = index;
    const { word, audio: file } = splits[index];
    const screen = showScreen('split', index < splits.length - 1 ? labels.nextWord : labels.makeDefinition);
    setStep('pull', itext.pull);
    screen.innerHTML = `
      <div class="halves">
        <p class="half half--whole"><b>${word}</b></p>
        <button class="handle" id="handle" type="button" aria-label="${labels.pull}"><span>↔</span></button>
      </div>
      <div id="question"></div>
      <div id="work"></div>`;
    setQuestion(questions.pull);
    listenToHandle($('#handle'));
    say(file, word);
    focus($('#handle'));
  }

  const PULL = 130;                             // how far the handle must go
  const listenToHandle = (handle) => {
    let from = null;
    handle.addEventListener('pointerdown', (event) => {
      if (event.button > 0) return;
      from = event.clientX;
      handle.setPointerCapture(event.pointerId);
      handle.classList.add('is-held');
    });
    handle.addEventListener('pointermove', (event) => {
      if (from === null) return;
      const distance = Math.min(Math.max((event.clientX - from) / scale, 0), PULL);
      handle.style.transform = `translateX(${distance}px)`;
      if (distance < PULL) return;
      from = null;
      pullApart();
    });
    const release = () => {
      from = null;
      handle.style.transform = '';
      handle.classList.remove('is-held');
    };
    handle.addEventListener('pointerup', release);
    handle.addEventListener('pointercancel', release);
    handle.addEventListener('click', pullApart);
  };

  const drawHalves = (done) => {
    const { a, b, rest } = splits[state.split];
    $('.halves').innerHTML = `
      <p class="half ${done ? 'is-right' : ''}"><b>${a}</b></p>
      <span class="plus-small">+</span>
      <p class="half half--b ${done ? 'is-right' : ''}">${done ? `<b>${b}</b>`
    : `<button class="blank" type="button" data-zone aria-label="${labels.blank}"></button><b>${rest}</b>`}</p>`;
  };

  function pullApart() {
    if (state.step !== 'pull') return;
    play('break');
    setStep('hidden', itext.hidden);
    setQuestion(questions.hidden);
    drawHalves(false);
    $('#work').innerHTML = `<div class="tiles">${splits[state.split].tiles.map((tile) =>
      `<button class="tile" type="button" data-drag>${tile}</button>`).join('')}</div>`;
    focus($('.tile'));
  }

  function placeHidden(tile, zone) {
    if (tile.textContent !== splits[state.split].hidden) { refuse(zone); return; }
    showSplitAnswer();
  }
  function showSplitAnswer() {
    const { word, a, b, audio: file } = splits[state.split];
    unpick();
    setStep('split', itext.split);
    setQuestion('');
    $('#work').innerHTML = '';
    drawHalves(true);
    showBtn.disabled = true;
    play('correct');
    announce(`${word} = ${a} + ${b}`);
    later(350, () => say(`${file}_parts`, `${a}, ${b}`));
    focus(nextBtn);
  }

  /* ==========================================================================
     ज्ञानकोश
     ========================================================================== */

  const lockBook = (locked) => {
    bookBtn.disabled = locked;
    bookBtn.classList.toggle('is-pulsing', !locked);
    bookBtn.setAttribute('aria-label', locked ? labels.locked : labels.book);
  };

  const openBook = () => {
    play('popup');
    stopVoice();
    bookBtn.classList.remove('is-pulsing');
    book.innerHTML = `
      <div class="book-box" role="dialog" aria-modal="true" aria-labelledby="bookTitle">
        <h3 id="bookTitle"><img src="assets/images/book-icon.svg" alt=""> ${labels.book}</h3>
        <button class="close-btn" id="bookClose" type="button" aria-label="${labels.close}">&times;</button>
        <dl>${DATA.book.map(({ title, text }) => `<div><dt>${title}</dt><dd>${text}</dd></div>`).join('')}</dl>
      </div>`;
    book.hidden = false;
    $('#main').inert = true;
    document.body.classList.add('is-book-open');
    $('#bookClose').addEventListener('click', closeBook);
    focus($('#bookClose'));
  };
  function closeBook() {
    if (book.hidden) return;
    play('click');
    book.hidden = true;
    book.innerHTML = '';
    $('#main').inert = false;
    document.body.classList.remove('is-book-open');
    focus(bookBtn);
  }
  book.addEventListener('click', (event) => { if (event.target === book) closeBook(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeBook(); });

  /* ==========================================================================
     BOTTOM BAR
     ========================================================================== */

  const start = () => {
    state.tubes.clear();
    lockBook(true);
    openExample(0);
  };

  /** Everything is done: the completed definition stays and ज्ञानकोश opens. */
  const finish = () => {
    if (!state.blanks.every(Boolean)) revealDefinition();
    else play('complete');
    shownAt = performance.now();
    nextBtn.textContent = labels.restart;
    showBtn.disabled = true;
    setStep('end', itext.end);
    lockBook(false);
    focus(bookBtn);
  };

  const goNext = () => {
    const { step } = state;
    if (step === 'end') start();
    else if (step === 'vichchhed') finish();
    else if (step === 'sandhi') openSplit(0);
    else if (['pull', 'hidden', 'split'].includes(step)) {
      if (state.split < splits.length - 1) openSplit(state.split + 1);
      else openDefinition('vichchhed');
    } else if (state.example < examples.length - 1) openExample(state.example + 1);
    else openDefinition('sandhi');
  };

  const showAnswer = () => {
    shownAt = performance.now();
    unpick();
    if (['sandhi', 'vichchhed'].includes(state.step)) revealDefinition();
    else if (['pull', 'hidden'].includes(state.step)) showSplitAnswer();
    else showExampleAnswer();
  };

  $('b', bookBtn).textContent = labels.book;
  showBtn.textContent = labels.show;
  nextBtn.addEventListener('click', () => { play('click'); goNext(); });
  showBtn.addEventListener('click', () => { play('click'); showAnswer(); });
  bookBtn.addEventListener('click', openBook);

  /* A double tap must not reach the screen that has just appeared. Keyboard clicks have detail 0. */
  stage.addEventListener('click', (event) => {
    if (event.detail > 0 && performance.now() - shownAt < 500) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter') event.preventDefault();
  });
  document.addEventListener('pointerup', wakeAudio, { once: true });
  document.addEventListener('keydown', wakeAudio, { once: true });
  window.addEventListener('pagehide', stopVoice);

  start();
  loaded = true;
  shownAt = -Infinity;                          // the first tap after loading always counts
});
