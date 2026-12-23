'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { itext, labels, rules } = DATA;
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

  // part: 'intro' or a rule number (0 to 11). step: what the learner has to do now.
  const state = {
    part: 'intro', example: 0, step: 'home', poured: [false, false], revealed: false,
    blanks: [], opened: new Set(), word: 0, placed: []
  };
  // grows with every screen, so that an older timer does nothing
  let visit = 0;
  const later = (ms, action) => {
    const now = visit;
    setTimeout(() => { if (now === visit) action(); }, ms);
  };

  const inIntro = () => state.part === 'intro';
  const examples = () => (inIntro() ? DATA.intro : rules[state.part].examples);
  const example = () => examples()[state.example];
  /** The two words of an example as lists of sounds, and the place of the sounds that meet. */
  const soundsOf = ({ aSounds, bSounds, meets }) => {
    const lists = [aSounds.split(' '), bSounds.split(' ')];
    return { lists, meets: meets || [lists[0].length - 1, 0] };
  };
  const meeting = () => {
    const { lists, meets } = soundsOf(example());
    return lists.map((list, side) => list[meets[side]]);
  };

  /* Class name (colour) of a sound, by its first letter. */
  const GROUPS = { k: 'कखगघङ', c: 'चछजझञ', tt: 'टठडढण', t: 'तथदधन', p: 'पफबभम', y: 'यरलव', s: 'शषसह', n: 'ं' };
  const groupOf = (sound) => {
    const letter = sound.replace('◌', '')[0];
    return Object.keys(GROUPS).find((name) => GROUPS[name].includes(letter)) || 'v';
  };
  const chip = (sound) => `<span class="chip ${groupOf(sound)}">${sound}</span>`;
  const TUBE_COLOURS = ['k', 'p', 't', 'c', 'y', 'tt', 's', 'n', 'p', 'k', 'tt', 'c'];
  const ruleName = (number) => `${labels.rule} ${number + 1}`;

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
    break: () => [0, 0.08, 0.16, 0.24].forEach((t, i) => tone(900 + i * 160, 500, 0.06, 'square', t, 0.05)),
    pour: () => [0, 0.09, 0.18, 0.27].forEach((t, i) => tone(300 + i * 70, 420 + i * 80, 0.1, 'sine', t, 0.18)),
    mix: () => [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84].forEach((t, i) => tone(260 + (i % 3) * 120, 560 + (i % 3) * 120, 0.1, 'sine', t, 0.14)),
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
  const say = (file, text) => {
    stopVoice();
    if (DATA.audioFolder) {
      recording = new Audio(`${DATA.audioFolder}/${file}.mp3`);
      recording.play().catch(() => {});
      return;
    }
    if (!('speechSynthesis' in window)) return;
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'hi-IN';
    speech.rate = 0.85;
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

  /** Set the step: it picks the i-text, the button colour and the help. */
  const setStep = (step, text) => {
    state.step = step;
    stage.dataset.step = step;
    $('#itext').textContent = text;
  };

  /** mode: 'show', 'hide', 'off' (already solved) or 'none'. */
  const setShowButton = (mode) => {
    state.revealed = mode === 'hide';
    showBtn.hidden = mode === 'none';
    showBtn.disabled = mode === 'off';
    showBtn.textContent = mode === 'hide' ? labels.hide : labels.show;
  };

  let shownAt = -Infinity;
  const showScreen = (name, { back = false, next = '', show = 'none' } = {}) => {
    visit += 1;
    shownAt = performance.now();
    stopVoice();
    unpick();
    $$('.screen').forEach((screen) => {
      const on = screen.dataset.screen === name;
      screen.classList.toggle('is-active', on);
      screen.innerHTML = '';
    });
    $('#bar').hidden = name === 'home';
    $('#backBtn').hidden = !back;
    nextBtn.textContent = next;
    setShowButton(show);
    bookBtn.classList.remove('is-pulsing');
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
    if (screen === 'lab') pour(item);
    if (screen === 'define') fillBlank(item, zone);
    if (screen === 'practice') placeWord(zone);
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
     HOME
     ========================================================================== */

  const flaskSvg = (colour) => `
    <svg viewBox="0 0 264 366" aria-hidden="true">
      <path d="M94 12h76v88c0 10 4 15 14 19a130 130 0 1 1-104 0c10-4 14-9 14-19z" fill="#fff" stroke="#333" stroke-width="1.5"/>
      <path d="M2 236h260a130 130 0 0 1-260 0z" fill="${colour}" stroke="#333" stroke-width="1.5"/>
      <rect x="86" y="2" width="92" height="12" rx="4" fill="#e3e3e3" stroke="#555"/>
    </svg>`;

  const openHome = () => {
    const screen = showScreen('home');
    setStep('home', itext.home);
    screen.innerHTML = `<div class="cards">${DATA.cards.map((title, i) =>
      `<button class="card" type="button">${flaskSvg(['#3b7de0', '#17a398', '#f3b607'][i])}<b>${title}</b></button>`).join('')}</div>`;
    const actions = [() => openExample('intro', 0), openList, startPractice];
    $$('.card', screen).forEach((card, i) => card.addEventListener('click', () => {
      play('click');
      actions[i]();
    }));
    focus($('.card', screen));
  };

  /* ==========================================================================
     LAB: one example (split, pour, mix)
     ========================================================================== */

  const subRules = () => [...new Set(examples().map(({ sub }) => sub))];
  const subButtons = (current) => subRules().map((sub) =>
    `<button type="button" data-sub="${sub}" ${sub === current ? 'aria-current="true"' : ''}>${sub}</button>`).join('');
  const listenToSubs = (root) => $$('[data-sub]', root).forEach((button) => button.addEventListener('click', () => {
    play('click');
    openExample(state.part, examples().findIndex(({ sub }) => sub === button.dataset.sub));
  }));

  const labNext = () => {
    if (state.example < examples().length - 1) return labels.nextExample;
    if (inIntro()) return labels.makeDefinition;
    return state.part < rules.length - 1 ? labels.nextRule : labels.backToRules;
  };

  function openExample(part, index) {
    state.part = part;
    state.example = index;
    state.step = 'split';
    state.poured = [false, false];
    const { a, b, sub } = example();
    const screen = showScreen('lab', { back: !inIntro(), next: labNext(), show: 'show' });
    screen.innerHTML = `
      <p class="beaker beaker--a ${a.length > 5 ? 'is-long' : ''}">${a}</p>
      <p class="beaker beaker--b ${b.length > 5 ? 'is-long' : ''}">${b}</p>
      <div class="sounds sounds--a"></div>
      <div class="sounds sounds--b"></div>
      <p class="flask-name" aria-hidden="true">${labels.flask}</p>
      <button class="flask" id="flask" type="button" data-zone aria-label="${labels.flask}">
        <span class="flask-in"><span class="liquid" id="liquid"></span></span>
        <span class="slots" id="slots"></span>
      </button>
      <div class="action" id="action"></div>
      <div id="resultBox"></div>
      ${inIntro() ? '' : `<div class="subs">${subButtons(sub)}</div>`}`;
    listenToSubs(screen);
    drawSlots();
    setAction(labels.split, split);
    setStep('split', itext.split);
    focus($('#actionBtn'));
  }

  const setAction = (text, action) => {
    $('#action').innerHTML = text ? `<button id="actionBtn" type="button">${text}</button>` : '';
    if (text) $('#actionBtn').addEventListener('click', action);
  };

  const drawSlots = (fresh = -1) => {
    const { result } = example();
    const boxes = [...meeting().map((sound, i) => (state.poured[i] ? sound : '')), state.step === 'done' ? result : '?'];
    const slot = (content, i) => {
      const full = content && content !== '?';
      return `<span class="slot ${full ? 'is-full' : ''} ${i === fresh ? 'is-new' : ''}">${full ? chip(content) : content}</span>`;
    };
    $('#slots').innerHTML = `${slot(boxes[0], 0)}+${slot(boxes[1], 1)}→${slot(boxes[2], 2)}`;
  };

  const drawSounds = () => {
    const { lists, meets } = soundsOf(example());
    ['a', 'b'].forEach((name, side) => {
      const row = $(`.sounds--${name}`);
      row.classList.remove('is-new');
      row.innerHTML = lists[side].map((sound, i) =>
        `<button class="chip ${groupOf(sound)}" type="button" data-drag data-side="${side}" data-place="${i}" style="--i:${i + side * 3}"
          ${state.step === 'done' || (state.poured[side] && i === meets[side]) ? 'disabled' : ''}>${sound}</button>`).join('+');
    });
  };

  const setLiquid = (name) => {
    const liquid = $('#liquid');
    const colour = (sound) => {
      const sample = document.createElement('i');
      sample.className = groupOf(sound);
      stage.appendChild(sample);
      const value = getComputedStyle(sample).getPropertyValue('--c');
      sample.remove();
      return value;
    };
    const [one, two] = meeting();
    const colours = {
      'is-one': [state.poured[0] ? one : two, state.poured[0] ? one : two],
      'is-two': [one, two],
      'is-mixed': [example().result, example().result]
    }[name];
    liquid.className = `liquid ${name}`;
    liquid.style.setProperty('--one', colour(colours[0]));
    liquid.style.setProperty('--two', colour(colours[1]));
  };

  function split() {
    if (state.step !== 'split') return;
    play('break');
    setAction('');
    setStep('pour', example().meets ? itext.pourChange : itext.pour);
    drawSounds();
    $$('.sounds').forEach((row) => row.classList.add('is-new'));
    focus($('.sounds--a .chip'));
  }

  function pour(item) {
    if (state.step !== 'pour') return;
    const side = Number(item.dataset.side);
    if (Number(item.dataset.place) !== soundsOf(example()).meets[side]) { refuse($('#flask')); return; }
    state.poured[side] = true;
    item.disabled = true;
    play('pour');
    announce(labels.right);
    drawSlots(side);
    if (!state.poured.every(Boolean)) {
      setLiquid('is-one');
      focus($(`.sounds--${side ? 'a' : 'b'} .chip`));
      return;
    }
    setLiquid('is-two');
    $$('.sounds .chip').forEach((element) => { element.disabled = true; });
    setAction(labels.mix, mix);
    setStep('mix', itext.mix);
    focus($('#actionBtn'));
  }

  function mix() {
    if (state.step !== 'mix' || $('.bubble')) return;
    play('mix');
    setAction('');
    $('#liquid').innerHTML = Array.from({ length: 10 }, (_, i) =>
      `<span class="bubble" style="left:${16 + i * 7}%;animation-delay:${(i % 4) * 0.2}s"></span>`).join('');
    focus(nextBtn);
    later(1000, () => finishExample(false));
  }

  const finishExample = (revealed) => {
    const { a, b, word, result, tag, audio: file } = example();
    const [one, two] = meeting();
    state.poured = [true, true];
    state.step = 'done';
    $('#liquid').innerHTML = '';
    setLiquid('is-mixed');
    setAction('');
    drawSounds();
    drawSlots(2);
    $('#resultBox').innerHTML = `
      <div class="result" id="result">
        <div class="equation">${chip(one)}+${chip(two)}→${chip(result)}</div>
        ${a} + ${b} = <b>${word}</b>
        ${tag ? `<p class="met">${labels.met} ${tag}</p>` : ''}
      </div>`;
    setStep('done', inIntro() ? itext.introDone : itext.ruleDone);
    setShowButton(revealed ? 'hide' : 'off');
    if (!inIntro() && !revealed) play('correct');
    announce(`${a} + ${b} = ${word}`);
    say(file, word);
  };

  /* ==========================================================================
     THE DEFINITION
     ========================================================================== */

  function openDefinition() {
    const { parts, tiles, answers } = DATA.definition;
    const screen = showScreen('define', { next: labels.seeRules, show: 'show' });
    setStep('define', itext.define);
    state.blanks = answers.map(() => null);
    screen.innerHTML = `
      <div class="minis">${DATA.intro.map(({ word, a, b }) => `<p class="mini"><b>${word}</b>${a} + ${b}</p>`).join('')}</div>
      <p class="sentence">${parts.map((part, i) => `${part} ${i < answers.length
        ? `<button class="blank" type="button" data-zone data-blank="${i}" aria-label="${labels.blank} ${i + 1}"></button>` : ''}`).join(' ')}</p>
      <div class="tiles">${tiles.map((tile) => `<button class="tile" type="button" data-drag>${tile}</button>`).join('')}</div>`;
    focus($('.tile', screen));
  }

  const setBlank = (index, tile) => {
    const blank = $(`[data-blank="${index}"]`);
    state.blanks[index] = tile.textContent;
    blank.textContent = tile.textContent;
    blank.classList.add('is-full');
    blank.removeAttribute('aria-label');
    blank.removeAttribute('data-zone');
    tile.classList.add('is-used');
  };

  function fillBlank(tile, blank) {
    const index = Number(blank.dataset.blank);
    if (tile.textContent !== DATA.definition.answers[index]) { refuse(blank); return; }
    setBlank(index, tile);
    announce(labels.right);
    if (state.blanks.every(Boolean)) {
      play('complete');
      setShowButton('off');
      focus(nextBtn);
    } else {
      play('correct');
      focus($('.tile:not(.is-used)'));
    }
  }

  const revealDefinition = () => {
    DATA.definition.answers.forEach((answer, i) => {
      if (!state.blanks[i]) setBlank(i, $$('.tile:not(.is-used)').find((tile) => tile.textContent === answer));
    });
    setShowButton('hide');
    play('complete');
  };

  /* ==========================================================================
     RULES
     ========================================================================== */

  const firstUnopened = () => rules.findIndex((_, i) => !state.opened.has(i));

  function openList() {
    const next = firstUnopened();
    const screen = showScreen('list', { next: next < 0 ? labels.practice : labels.openRule.replace('{n}', next + 1) });
    setStep('list', itext.list);
    screen.innerHTML = `<div class="rule-list">${rules.map(({ short }, i) => `
      <button class="rule-card ${TUBE_COLOURS[i]}" type="button">
        <span class="mini-tube" aria-hidden="true"><span class="rim"></span><span class="glass"><i></i></span></span>
        <b>${ruleName(i)}</b><span>${short}</span>
      </button>`).join('')}</div>`;
    $$('.rule-card', screen).forEach((card, i) => card.addEventListener('click', () => {
      play('click');
      openRule(i);
    }));
    focus($$('.rule-card', screen)[Math.max(next, 0)]);
  }

  function openRule(index) {
    state.part = index;
    state.opened.add(index);
    const { full, short } = rules[index];
    const screen = showScreen('rule', { back: true, next: labels.solve });
    setStep('rule', itext.rule);
    screen.innerHTML = `
      <div class="rule">
        <h3>${ruleName(index)}</h3>
        <p class="rule-full">${full}</p>
        <p class="rule-short">${short}</p>
        <div class="sub-list">${subButtons()}</div>
      </div>`;
    listenToSubs(screen);
    focus($('[data-sub]', screen));
  }

  /* ==========================================================================
     PRACTICE
     ========================================================================== */

  function startPractice() {
    state.word = 0;
    state.placed = [];
    openWord();
  }

  function openWord() {
    const { word, pair, audio: file } = DATA.practice[state.word];
    const last = state.word === DATA.practice.length - 1;
    const screen = showScreen('practice', { next: last ? labels.finish : labels.nextWord, show: 'show' });
    setStep('practice', itext.practice);
    screen.innerHTML = `
      <div id="hint"></div>
      <button class="word" id="word" type="button" data-drag><b>${word}</b>${pair}</button>
      <div class="rack">${rules.map(({ tube }, i) => `
        <button class="tube ${TUBE_COLOURS[i]}" type="button" data-zone data-rule="${i}">
          <span class="rim"></span><span class="glass"><i></i><span></span></span>
          <span class="tube-label"><b>${ruleName(i)}</b>${tube}</span>
        </button>`).join('')}</div>`;
    rules.forEach((_, i) => drawTube(i));
    say(file, word);
    focus($('#word'));
  }

  const drawTube = (index) => {
    const tube = $(`.tube[data-rule="${index}"]`);
    const words = state.placed.filter(({ rule }) => rule === index + 1);
    $('i', tube).style.setProperty('--h', `${22 + words.length * 34}%`);
    $('.glass span', tube).innerHTML = words.map(({ word }) => `<em>${word}</em>`).join('');
  };

  const putWord = (revealed) => {
    const item = DATA.practice[state.word];
    state.placed.push(item);
    $('#word').classList.add('is-used');
    $('#hint').innerHTML = '';
    drawTube(item.rule - 1);
    play('tube');
    announce(`${labels.right} ${item.word}: ${ruleName(item.rule - 1)}`);
    setShowButton(revealed ? 'hide' : 'off');
  };

  function placeWord(tube) {
    const index = Number(tube.dataset.rule);
    if (DATA.practice[state.word].rule === index + 1) {
      putWord(false);
      focus(nextBtn);
      return;
    }
    refuse(tube);
    const { full, example: sample } = rules[index];
    $('#hint').innerHTML = `<div class="hint" role="status"><b>${ruleName(index)}:</b> ${full}<br><i>${labels.like} ${sample}</i></div>`;
  }

  const finishPractice = () => {
    visit += 1;
    shownAt = performance.now();
    stopVoice();
    unpick();
    $('#hint').innerHTML = '';
    $('#word').classList.add('is-used');
    $$('.tube').forEach((tube) => tube.removeAttribute('data-zone'));
    setStep('end', itext.end);
    setShowButton('none');
    nextBtn.textContent = labels.restart;
    bookBtn.classList.add('is-pulsing');
    play('complete');
  };

  /* ==========================================================================
     ज्ञानकोश
     ========================================================================== */

  const openBook = () => {
    play('popup');
    stopVoice();
    unpick();
    bookBtn.classList.remove('is-pulsing');
    book.innerHTML = `
      <div class="book-box" role="dialog" aria-modal="true" aria-labelledby="bookTitle">
        <h3 id="bookTitle"><span aria-hidden="true">📖</span> ${labels.bookTitle}</h3>
        <button class="close-btn" id="bookClose" type="button" aria-label="${labels.close}">&times;</button>
        <p class="book-about">${DATA.about}</p>
        <ol>${rules.map(({ full, example: sample }, i) =>
          `<li><b>${ruleName(i)}</b><i>${labels.like} ${sample}</i><br>${full}</li>`).join('')}</ol>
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

  const goNext = () => {
    if (state.step === 'define') { openList(); return; }
    if (state.step === 'list') {
      const next = firstUnopened();
      if (next < 0) startPractice();
      else openRule(next);
      return;
    }
    if (state.step === 'rule') { openExample(state.part, 0); return; }
    if (state.step === 'end') { openHome(); return; }
    if (state.step === 'practice') {
      if (state.word === DATA.practice.length - 1) { finishPractice(); return; }
      state.word += 1;
      openWord();
      return;
    }
    if (state.example < examples().length - 1) openExample(state.part, state.example + 1);
    else if (inIntro()) openDefinition();
    else if (state.part < rules.length - 1) openRule(state.part + 1);
    else openList();
  };

  const toggleAnswer = () => {
    shownAt = performance.now();
    const { revealed, step } = state;
    if (step === 'define') {
      if (revealed) openDefinition();
      else revealDefinition();
    } else if (step === 'practice') {
      if (!revealed) { putWord(true); return; }
      state.placed.pop();
      openWord();
    } else if (revealed) {
      openExample(state.part, state.example);
    } else {
      visit += 1;                               // stop a mixing that is still running
      finishExample(true);
    }
  };

  $('#homeBtn').setAttribute('aria-label', labels.home);
  $('#backBtn').setAttribute('aria-label', labels.back);
  $('b', bookBtn).textContent = labels.book;

  nextBtn.addEventListener('click', () => { play('click'); goNext(); });
  showBtn.addEventListener('click', () => { play('click'); toggleAnswer(); });
  $('#homeBtn').addEventListener('click', () => { play('click'); openHome(); });
  $('#backBtn').addEventListener('click', () => {
    play('click');
    if (state.step === 'rule') openList();
    else openRule(state.part);
  });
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

  openHome();
  loaded = true;
  shownAt = -Infinity;                          // the first tap after loading always counts
});
