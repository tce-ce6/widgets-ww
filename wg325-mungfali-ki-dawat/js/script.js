'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { words, labels } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const wordBox = $('#word');
  const seats = $('#seats');
  const board = $('#board');
  const mother = $('#mother');
  const effects = $('#effects');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     STAGE
     ========================================================================== */

  const fitStage = () => {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const x = (window.innerWidth - 1920 * scale) / 2;
    const y = (window.innerHeight - 1080 * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);

  /* Where the babies sit (feet on the branch), in stage pixels. plank: left edge
     of the name plank, measured from the baby. */
  const SEATS = {
    left: { x: 580, y: 531, plank: -57 },
    right: { x: 1385, y: 667, plank: -246 },
    low: { x: 372, y: 744, plank: -31 }
  };
  const HOLLOW = { x: 959, y: 484 };
  const TRUNK_X = 961;
  const HOME = { x: 961, y: 1056 };
  const FEED_GAP = 112;                         // mother stops this far from the baby
  const SCARVES = ['#2f8fd8', '#f2b200', '#e8559a'];

  /* ==========================================================================
     HELPERS
     ========================================================================== */

  const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
  const announce = (text) => { $('#announcer').textContent = text; };
  const shuffle = (list) => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  /** Play a one-time CSS animation class from its start. */
  const replay = (element, name, ms) => {
    clearTimeout(element[name]);
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
    element[name] = setTimeout(() => element.classList.remove(name), ms);
  };

  /* ==========================================================================
     SOUND EFFECTS (made in the browser, so no files are needed)
     ========================================================================== */

  let audio = null;
  const wakeAudio = () => {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio = audio || new Context();
    audio.resume();
  };
  const tone = (from, to, length, type = 'sine', when = 0, volume = 0.2) => {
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
  const noise = (length, when = 0, volume = 0.15, frequency = 800) => {
    const size = Math.floor(audio.sampleRate * length);
    const buffer = audio.createBuffer(1, size, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < size; i += 1) samples[i] = (Math.random() * 2 - 1) * (1 - i / size);
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    source.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start(audio.currentTime + when);
  };
  const squeak = (when, volume = 0.12) => {
    tone(1800, 2600, 0.06, 'sine', when, volume);
    tone(2000, 2800, 0.06, 'sine', when + 0.09, volume);
  };
  const notes = (list, gap, length, type, volume, start = 0) =>
    list.forEach((f, i) => tone(f, f, length, type, start + i * gap, volume));
  const SOUNDS = {
    sign: () => tone(200, 90, 0.15, 'sine', 0, 0.25),
    babies: () => { squeak(0, 0.1); squeak(0.25, 0.1); },
    third: () => { noise(0.2, 0, 0.15, 900); notes([659, 784, 988, 1319], 0.09, 0.13, 'square', 0.07, 0.25); },
    rumble: () => { tone(90, 70, 0.35, 'sawtooth', 0, 0.06); tone(80, 60, 0.3, 'sawtooth', 0.35, 0.05); },
    pick: () => { noise(0.08, 0, 0.25, 2200); tone(500, 800, 0.08, 'triangle', 0.05, 0.1); },
    scurry: () => [0, 0.07, 0.14, 0.21, 0.28].forEach((t) => noise(0.035, t, 0.18, 3000)),
    climb: () => [0, 0.09, 0.18, 0.27, 0.36].forEach((t) => noise(0.04, t, 0.22, 1600)),
    give: () => { tone(700, 1000, 0.1, 'triangle', 0, 0.14); squeak(0.1); },
    munch: () => [0, 0.13, 0.26, 0.39, 0.52, 0.65].forEach((t) => noise(0.05, t, 0.28, 2600)),
    full: () => { notes([784, 988, 1175, 1568], 0.08, 0.13, 'triangle', 0.16); squeak(0.4, 0.14); },
    refuse: () => { tone(1400, 700, 0.35, 'sine', 0, 0.12); tone(260, 200, 0.15, 'square', 0.05, 0.05); },
    sad: () => { tone(620, 380, 0.45, 'sine', 0.25, 0.12); tone(520, 330, 0.5, 'sine', 0.75, 0.1); },
    cheer: () => [0, 0.12, 0.24, 0.36, 0.48, 0.6].forEach((t) => squeak(t, 0.09)),
    retry: () => tone(900, 400, 0.25, 'triangle', 0, 0.14),
    night: () => notes([523, 440, 392, 330], 0.45, 0.5, 'sine', 0.1),
    finale: () => notes([523, 659, 784, 1047, 784, 1047], 0.13, 0.22, 'triangle', 0.18)
  };
  const play = (name) => { if (audio && audio.state === 'running') SOUNDS[name](); };

  /* ==========================================================================
     VOICE (recorded files when there are any, otherwise the device's Hindi voice)
     ========================================================================== */

  const canSpeak = Boolean(DATA.audioFolder) || 'speechSynthesis' in window;
  let recording = null;
  let wordIsWaiting = false;                    // browsers block sound before the first tap

  const stopVoice = () => {
    wordIsWaiting = false;
    if (recording) { recording.pause(); recording = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  };
  const say = (file, text, onBlocked = () => {}) => {
    stopVoice();
    if (DATA.audioFolder) {
      recording = new Audio(`${DATA.audioFolder}/${words[game.index].id}_${file}.mp3`);
      recording.play().catch((error) => { if (error.name === 'NotAllowedError') onBlocked(); });
      return;
    }
    if (!canSpeak) return;
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'hi-IN';
    speech.rate = 0.85;
    const voice = window.speechSynthesis.getVoices().find(({ lang }) => /^hi/i.test(lang));
    if (voice) speech.voice = voice;
    speech.onerror = ({ error }) => { if (error === 'not-allowed') onBlocked(); };
    window.speechSynthesis.speak(speech);
  };
  const sayWord = () => say('word', words[game.index].word, () => { wordIsWaiting = true; });

  /* ==========================================================================
     MOTHER (the designer's animation, played in parts)
     ========================================================================== */

  const PARTS = {
    pick: [32, 62], holding: [62, 119], runHolding: [81, 96],
    give: [120, 142], waiting: [142, 208], run: [217, 232]
  };
  const rig = window.lottie.loadAnimation({
    container: $('#motherBody'), renderer: 'svg', loop: true, autoplay: false, animationData: window.LOTTIE_DATA.mother
  });
  /* Frame numbers count from the last played part, so forget that part first. */
  const still = (frame) => {
    rig.resetSegments(true);
    rig.goToAndStop(frame, true);
  };
  const pose = (name, once = false) => {
    rig.loop = !once;
    if (reduceMotion) still(PARTS[name][once ? 1 : 0]);
    else rig.playSegments(PARTS[name], true);
  };
  const sleepPose = () => still(204);           // eyes closed

  const spot = { ...HOME };
  const place = ({ x, y }, ms = 0) => {
    Object.assign(spot, { x, y });
    mother.style.transition = ms && !reduceMotion ? `transform ${ms}ms linear` : 'none';
    mother.style.transform = `translate(${x}px, ${y}px)`;
  };

  /* ==========================================================================
     GAME
     ========================================================================== */

  // round: grows with every new start, so that an older, still running scene stops itself
  const game = { index: 0, round: 0, ready: false, babies: [], queue: [], given: 0 };
  const stale = (round) => round !== game.round;

  /** Move in a straight line; false when the scene was restarted meanwhile. */
  const moveTo = async (target, sound, round, holding) => {
    const distance = Math.hypot(target.x - spot.x, target.y - spot.y);
    if (distance < 1) return !stale(round);
    const ms = sound === 'climb' ? 620 : Math.max(250, Math.min(700, distance));
    if (Math.abs(target.x - spot.x) > 1) mother.classList.toggle('is-right', target.x > spot.x);
    mother.classList.add('is-running');
    pose(holding ? 'runHolding' : 'run');
    play(sound);
    place(target, ms);
    await wait(ms + 40);
    if (stale(round)) return false;
    mother.classList.remove('is-running');
    return true;
  };
  const goUp = async (baby, round) => {
    const side = baby.seat.x < TRUNK_X ? 1 : -1;
    return await moveTo({ x: TRUNK_X, y: baby.seat.y }, 'climb', round, true)
      && await moveTo({ x: baby.seat.x + side * FEED_GAP, y: baby.seat.y }, 'scurry', round, true);
  };
  const goHome = async (round) => {
    if (!await moveTo({ x: TRUNK_X, y: spot.y }, 'scurry', round)) return false;
    if (!await moveTo(HOME, 'climb', round)) return false;
    mother.classList.remove('is-right');        // under the tree she always looks the same way
    pose('waiting');
    return true;
  };

  const showNextPeanut = async (round) => {
    const { text } = game.queue[game.given];
    pose('pick', true);
    play('pick');
    replay($('#pile'), 'is-picked', 400);
    await wait(reduceMotion ? 100 : 700);
    if (stale(round)) return;
    $('#boardText').textContent = text;
    board.classList.remove('is-away');
    replay(board, 'is-new', 400);
    announce(`${labels.board}: ${text}`);
    game.ready = true;
    await wait(300);
    if (!stale(round) && game.ready) pose('holding');
  };

  const addEffect = (className, x, y, ms) => {
    const element = document.createElement('div');
    element.className = className;
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
    effects.appendChild(element);
    if (ms) setTimeout(() => element.remove(), ms);
    return element;
  };
  const burst = (className, x, y, count, spread) => {
    if (reduceMotion) return;
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const distance = spread * (0.5 + Math.random() * 0.6);
      const element = addEffect(className, x, y, 800);
      element.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
      element.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
    }
  };
  let running = [];
  const playLottie = (name, element) => {
    const animation = window.lottie.loadAnimation({
      container: element, renderer: 'svg', loop: false, autoplay: true, animationData: window.LOTTIE_DATA[name]
    });
    running.push(animation);
    animation.addEventListener('complete', () => element.remove());
  };
  const hearts = ({ x, y }) => { if (!reduceMotion) playLottie('hearts', addEffect('hearts', x, y - 60)); };

  /* ---------- building a word ---------- */

  const buildBabies = (order, isNew) => {
    const { meanings } = words[game.index];
    const names = order.length === 3 ? ['left', 'right', 'low'] : ['left', 'right'];
    seats.innerHTML = '';
    game.babies = order.map((meaning, i) => {
      const seat = SEATS[names[i]];
      const { text } = meanings[meaning];
      const fromHollow = isNew && i === 2;
      const element = document.createElement('div');
      element.className = `seat seat--${names[i]}`;
      element.style.cssText = `left:${seat.x}px;top:${seat.y}px;--plank:${seat.plank}px;--scarf:${SCARVES[i]};`
        + `--hollow-x:${HOLLOW.x - seat.x - seat.plank}px;--hollow-y:${seat.y - HOLLOW.y + 116}px`;
      element.innerHTML = `
        <button class="baby is-hungry" type="button" aria-label="${labels.baby} ${i + 1}: ${text}">
          <span class="plank"><b>${text}</b></span>
          <span class="baby-body"><span class="baby-art">${window.BABY_SVG}</span><img class="nibble" src="assets/images/peanut.svg" alt=""><span class="tear"></span></span>
        </button>
        ${canSpeak ? `<button class="say" type="button" aria-label="${labels.hearMeaning}: ${text}"><img src="assets/images/audio-icon.svg" alt=""></button>` : ''}`;
      seats.appendChild(element);
      const button = $('.baby', element);
      const baby = { meaning, seat, button, fed: 0, need: 0 };
      button.addEventListener('click', () => choose(baby));
      if (canSpeak) $('.say', element).addEventListener('click', () => say(`m${meaning + 1}`, text));
      if (!fromHollow) {
        replay(button, 'is-popping', 500);
      } else if (!reduceMotion) {
        const { round } = game;
        button.classList.add('in-hollow');
        setTimeout(() => {
          if (stale(round)) return;
          button.classList.remove('in-hollow');
          play('third');
        }, 700);
      }
      return baby;
    });
  };

  const start = (isNew) => {
    const { word, meanings } = words[game.index];
    game.round += 1;
    const { round } = game;
    game.ready = false;
    game.given = 0;
    stopVoice();
    running.forEach((animation) => animation.destroy());
    running = [];
    effects.innerHTML = '';
    stage.classList.remove('is-night');
    mother.classList.remove('is-running', 'is-right', 'is-refusing', 'is-cheering');
    board.classList.add('is-away');
    place(HOME);
    announce('');

    // one or two peanuts for every meaning, in a new order each time
    const picks = meanings.map(({ phrases }, meaning) =>
      shuffle(phrases.map((text, i) => ({ text, meaning, number: i + 1 }))).slice(0, Math.random() < 0.5 ? 1 : 2));
    game.queue = shuffle(picks.flat());
    buildBabies(shuffle(meanings.map((_, i) => i)), isNew);
    game.babies.forEach((baby) => { baby.need = picks[baby.meaning].length; });

    $('#wordText').textContent = word;
    wordBox.classList.remove('is-glowing');
    play('babies');
    if (isNew) {
      replay(wordBox, 'is-new', 600);
      const later = (ms, action) => setTimeout(() => { if (!stale(round)) action(); }, ms);
      later(300, () => play('sign'));
      later(meanings.length === 3 ? 1700 : 900, () => play('rumble'));
      later(700, sayWord);
    }
    showNextPeanut(round);
  };

  /* ---------- feeding ---------- */

  async function choose(baby) {
    if (!game.ready) return;
    const { round } = game;
    const { button, seat } = baby;
    if (baby.fed === baby.need) {               // tummy already full
      replay(button, 'is-shaking', 550);
      play('refuse');
      announce(labels.full);
      return;
    }
    if (game.queue[game.given].meaning !== baby.meaning) {
      replay(button, 'is-crying', 1600);
      replay(mother, 'is-refusing', 550);
      replay(board, 'is-refusing', 500);
      play('refuse');
      play('sad');
      announce(labels.wrong);
      return;
    }

    game.ready = false;
    stopVoice();
    button.classList.remove('is-crying');
    board.classList.add('is-away');
    if (!await goUp(baby, round)) return;
    pose('give', true);
    play('give');
    await wait(450);
    if (stale(round)) return;
    replay(button, 'is-munching', 960);
    play('munch');
    burst('crumb', seat.x, seat.y - 45, 9, 60);
    await wait(900);
    if (stale(round)) return;
    baby.fed += 1;
    game.given += 1;
    button.classList.remove('is-hungry');
    announce(labels.right);
    hearts(seat);
    if (baby.fed === baby.need) {
      button.classList.add('is-full');
      replay(button, 'is-jumping', 1000);
      play('full');
      burst('spark', seat.x, seat.y - 80, 9, 100);
    }
    pose('waiting');
    await wait(500);
    if (stale(round) || !await goHome(round)) return;
    if (game.given < game.queue.length) showNextPeanut(round);
    else celebrate(round);
  }

  async function celebrate(round) {
    play('cheer');
    replay(mother, 'is-cheering', 1000);
    replay(wordBox, 'is-glowing', 1600);
    game.babies.forEach(({ button, seat }) => {
      replay(button, 'is-jumping', 1000);
      burst('spark', seat.x, seat.y - 90, 8, 120);
    });
    announce(labels.done);
    if (game.index < words.length - 1) return;

    /* the last word: night falls and everyone goes to sleep */
    await wait(1200);
    if (stale(round)) return;
    stage.classList.add('is-night');
    play('night');
    if (!await moveTo({ x: TRUNK_X, y: SEATS.left.y }, 'climb', round)) return;
    mother.classList.remove('is-right');
    sleepPose();
    game.babies.forEach(({ button }) => button.classList.add('is-asleep'));
    [{ x: TRUNK_X, y: spot.y - 90 }, ...game.babies.map(({ seat }) => ({ x: seat.x, y: seat.y - 60 }))].forEach(({ x, y }) => {
      for (let i = 0; i < 3; i += 1) {
        const z = addEffect('zzz', x + 40 + i * 14, y - 60 - i * 16);
        z.textContent = 'z';
        z.style.animationDelay = `${i * 0.6}s`;
      }
    });
    await wait(700);
    if (stale(round)) return;
    play('finale');
    if (!reduceMotion) playLottie('confetti', addEffect('confetti', 0, 0));
  }

  /* ==========================================================================
     EVENTS
     ========================================================================== */

  let startedAt = -Infinity;
  const startFresh = (isNew) => {
    startedAt = performance.now();
    start(isNew);
  };

  $('#itext').textContent = DATA.itext;
  $('#retryBtn').textContent = DATA.retry;
  $('#nextBtn').textContent = DATA.next;
  $('#wordSay').setAttribute('aria-label', labels.hearWord);
  $('#boardSay').setAttribute('aria-label', labels.hearPhrase);
  $$('#wordSay, #boardSay').forEach((button) => { button.hidden = !canSpeak; });

  $('#wordSay').addEventListener('click', sayWord);
  $('#boardSay').addEventListener('click', () => {
    const { text, meaning, number } = game.queue[game.given];
    say(`p${meaning + 1}_${number}`, text);
  });
  $('#retryBtn').addEventListener('click', () => {
    startFresh(false);
    play('retry');
  });
  $('#nextBtn').addEventListener('click', () => {
    game.index = (game.index + 1) % words.length;
    startFresh(true);
  });

  /* A double tap on "next" must not skip a word. Keyboard clicks have detail 0. */
  stage.addEventListener('click', (event) => {
    if (event.detail > 0 && performance.now() - startedAt < 500) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter') event.preventDefault();
  });

  /* The first tap switches sound on; the word is then said if the browser had blocked it. */
  const firstTouch = (event) => {
    wakeAudio();
    if (wordIsWaiting && !event.target.closest('.say, .nav-btn')) sayWord();
  };
  document.addEventListener('pointerup', firstTouch, { once: true });
  document.addEventListener('keydown', firstTouch, { once: true });
  window.addEventListener('pagehide', stopVoice);

  start(true);
});
