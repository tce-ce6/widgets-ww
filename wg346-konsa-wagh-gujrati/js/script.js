'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const ITEMS = DATA.items;
  const BY_ID = Object.fromEntries(ITEMS.map((item) => [item.id, item]));
  const ROUNDS = DATA.rounds;
  const N = ROUNDS.length;
  const MAX_INS_MS = 4500;
  const CONFETTI_COLORS = ['#7ccfc6', '#f5a7b0', '#ff2c68', '#f8d800', '#4caf50', '#ac89ff'];

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const ear = $('ear');
  const listenBtn = $('listenBtn');
  const board = $('board');
  const zInst = $('zInst');
  const zWord = $('zWord');
  const picsEl = $('pics');
  const optsEl = $('opts');
  const ansBtn = $('ansBtn');
  const nextBtn = $('nextBtn');
  const progressBar = $('progressBar');
  const birdBox = $('birdBox');
  const liveRegion = $('liveRegion');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let scale = 1;
  const fitStage = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    scale = Math.min(vw / 1920, vh / 1080);
    const tx = (vw - 1920 * scale) / 2;
    const ty = (vh - 1080 * scale) / 2;
    stage.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    $('rotate').hidden = !(vh > vw && vw < 700);
  };
  fitStage();
  window.addEventListener('resize', fitStage);

  const toLocal = (cx, cy) => {
    const r = stage.getBoundingClientRect();
    return { x: (cx - r.left) / scale, y: (cy - r.top) / scale };
  };
  const centerOf = (el) => {
    const r = el.getBoundingClientRect();
    return toLocal(r.left + r.width / 2, r.top + r.height / 2);
  };
  const sizeOf = (el) => {
    const r = el.getBoundingClientRect();
    return { w: r.width / scale, h: r.height / scale };
  };

  /* ---------- Copy ---------- */
  $('itext').textContent = DATA.ui.itext;
  $('vageText').textContent = DATA.ui.vage;
  ansBtn.textContent = DATA.ui.showAnswer;
  nextBtn.textContent = DATA.ui.next;
  $('rotateText').textContent = DATA.ui.rotate;
  listenBtn.setAttribute('aria-label', DATA.ui.listenAria);

  /* ---------- Lottie animations ---------- */
  let birdAnim = null;
  let boardConfettiAnim = null;
  let finaleConfettiAnim = null;
  if (window.lottie && window.WG346_ANIMS) {
    if (window.WG346_ANIMS.bird) {
      birdAnim = window.lottie.loadAnimation({
        container: birdBox,
        renderer: 'svg',
        loop: true,
        autoplay: false,
        animationData: window.WG346_ANIMS.bird
      });
    }
    if (window.WG346_ANIMS.confetti) {
      boardConfettiAnim = window.lottie.loadAnimation({
        container: $('boardConfetti'),
        renderer: 'svg',
        loop: false,
        autoplay: false,
        animationData: window.WG346_ANIMS.confetti
      });
      finaleConfettiAnim = window.lottie.loadAnimation({
        container: $('finaleConfetti'),
        renderer: 'svg',
        loop: false,
        autoplay: false,
        animationData: window.WG346_ANIMS.confetti
      });
    }
  }

  /* ---------- Web Audio SFX ---------- */
  let audioCtx = null;
  let masterGain = null;
  const getCtx = () => {
    if (!audioCtx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      audioCtx = new Ctor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.6;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  };
  const playTone = (freq, type, dur, vol, endFreq) => {
    try {
      const c = getCtx();
      if (!c) return;
      const t = c.currentTime + 0.01;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(masterGain);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    } catch (_) {}
  };
  const SFX = {
    sprout: () => playTone(320, 'sine', 0.16, 0.14, 720),
    whoosh: () => playTone(260, 'triangle', 0.22, 0.12, 920),
    pop: () => {
      playTone(500, 'sine', 0.14, 0.26, 1280);
      setTimeout(() => playTone(1500, 'triangle', 0.09, 0.08), 50);
    },
    boing: () => playTone(340, 'sawtooth', 0.3, 0.14, 110),
    sparkle: () => [1568, 2093, 2637, 3136].forEach((f, i) => setTimeout(() => playTone(f, 'sine', 0.24, 0.1), i * 65)),
    hop: () => playTone(440, 'triangle', 0.12, 0.1, 880),
    finale: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 'triangle', 0.45, 0.2), i * 130))
  };

  /* ---------- Real MP3 Audio Playback ---------- */
  let currentAudio = null;
  let audioTimer = null;
  let runId = 0;
  let timers = [];

  const later = (fn, ms, id) => {
    timers.push(setTimeout(() => {
      if (id === runId) fn();
    }, ms));
  };

  const stopMedia = () => {
    if (audioTimer) {
      clearTimeout(audioTimer);
      audioTimer = null;
    }
    if (currentAudio) {
      currentAudio.onended = null;
      currentAudio.onerror = null;
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (_) {}
      currentAudio = null;
    }
    ear.classList.remove('is-playing');
    if (birdAnim) birdAnim.pause();
  };

  const stopAll = () => {
    runId += 1;
    timers.forEach(clearTimeout);
    timers = [];
    stopMedia();
  };

  const playClip = (src, id, { maxMs = 0, onStart, onDone } = {}) => {
    stopMedia();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (audioTimer) {
        clearTimeout(audioTimer);
        audioTimer = null;
      }
      if (currentAudio) {
        currentAudio.onended = null;
        currentAudio.onerror = null;
        try {
          currentAudio.pause();
          currentAudio.currentTime = 0;
        } catch (_) {}
        currentAudio = null;
      }
      ear.classList.remove('is-playing');
      if (birdAnim) birdAnim.pause();
      if (id === runId && onDone) onDone();
    };

    try {
      const a = new Audio(src);
      currentAudio = a;
      a.onended = finish;
      a.onerror = finish;
      if (maxMs > 0) audioTimer = setTimeout(finish, maxMs);
      const p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (id === runId && onStart) onStart();
        }).catch(() => {
          ear.classList.add('is-waiting');
          finish();
        });
      } else if (onStart) {
        onStart();
      }
    } catch (_) {
      finish();
    }
  };

  /* ---------- Visual helpers ---------- */
  const restartAnim = (el, cls) => {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  };

  const setBird = (mode) => {
    birdBox.className = 'bird-box';
    void birdBox.offsetWidth;
    if (mode) birdBox.classList.add(`is-${mode}`);
    if (birdAnim) {
      if (mode === 'dance' || mode === 'happy') birdAnim.play();
      else birdAnim.pause();
    }
  };

  const burstBits = (el, count = 16) => {
    if (reduceMotion || !el) return;
    const p = centerOf(el);
    for (let i = 0; i < count; i += 1) {
      const bit = document.createElement('div');
      bit.className = 'bit';
      const angle = Math.random() * Math.PI * 2;
      const dist = 70 + Math.random() * 140;
      bit.style.cssText = `left:${p.x}px;top:${p.y}px;background:${CONFETTI_COLORS[i % CONFETTI_COLORS.length]};--dx:${Math.cos(angle) * dist}px;--dy:${Math.sin(angle) * dist + 45}px;--r:${Math.random() * 540}deg;`;
      stage.appendChild(bit);
      setTimeout(() => bit.remove(), 980);
    }
  };

  const playBoardConfetti = () => {
    if (reduceMotion) return;
    if (boardConfettiAnim) boardConfettiAnim.goToAndPlay(0, true);
    else burstBits(board, 26);
  };

  const playFinaleConfetti = () => {
    if (reduceMotion) return;
    if (finaleConfettiAnim) finaleConfettiAnim.goToAndPlay(0, true);
    else burstBits(board, 48);
  };

  const shuffle = (arr) => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  /* ---------- Game State ---------- */
  const state = {
    index: 0,
    ansId: '',
    pics: [],
    words: [],
    instDone: false,
    wordDone: false,
    mistakes: 0,
    busy: false,
    shown: false,
    solved: false,
    free: false,
    started: false,
    trail: Array(N).fill('')
  };

  const renderTrail = (popIdx = -1) => {
    progressBar.innerHTML = Array.from({ length: N }, (_, i) => {
      const st = state.trail[i];
      const cls = ['note-badge', st ? `is-${st}` : '', i === popIdx ? 'is-pop' : ''].filter(Boolean).join(' ');
      return `<span class="${cls}" id="n${i}">♫</span>`;
    }).join('');
  };

  const updateCue = () => {
    picsEl.classList.remove('is-cue');
    optsEl.classList.remove('is-cue');
    zInst.classList.remove('is-active');
    zWord.classList.remove('is-active');
    if (state.solved || state.shown) return;
    if (!state.instDone) {
      picsEl.classList.add('is-cue');
      zInst.classList.add('is-active');
    } else if (!state.wordDone) {
      optsEl.classList.add('is-cue');
      zWord.classList.add('is-active');
    }
  };

  const playInstrumentCue = (id) => {
    const item = BY_ID[state.ansId];
    if (!item) return;
    ear.classList.remove('is-waiting');
    ear.classList.add('is-playing');
    restartAnim(listenBtn, 'is-hit');
    if (birdAnim && !reduceMotion) birdAnim.play();
    playClip(item.insAudio, id, {
      maxMs: MAX_INS_MS,
      onStart: () => {
        ear.classList.remove('is-waiting');
        ear.classList.add('is-playing');
      },
      onDone: () => {
        if (state.free) setBird('');
      }
    });
  };

  const buildRound = (keepOrder) => {
    stopAll();
    const ids = ROUNDS[state.index];
    state.ansId = ids[0];
    state.instDone = false;
    state.wordDone = false;
    state.mistakes = 0;
    state.busy = false;
    state.shown = false;
    state.solved = false;
    state.free = false;

    if (!keepOrder) {
      state.pics = shuffle(ids);
      state.words = shuffle(ids);
    }

    zInst.className = 'zone zone-inst';
    zInst.textContent = '';
    zWord.className = 'zone zone-word';
    zWord.textContent = '';
    zWord.style.removeProperty('--filled-bg');
    board.classList.remove('is-glow', 'is-free');
    ansBtn.textContent = DATA.ui.showAnswer;
    ansBtn.disabled = false;

    picsEl.innerHTML = state.pics.map((id, i) => {
      const it = BY_ID[id];
      const delay = keepOrder ? 0 : i * 0.12;
      const sprout = keepOrder || reduceMotion ? '' : ' is-sprout';
      return `<button class="pic-card${sprout}" style="animation-delay:${delay}s" data-id="${it.id}" type="button" aria-label="${it.name}">
        <span class="pic-art"><img src="${it.svg}" alt=""></span>
        <span class="pic-label">${it.name}</span>
      </button>`;
    }).join('');

    optsEl.innerHTML = state.words.map((id, i) => {
      const it = BY_ID[id];
      const delay = keepOrder ? 0 : 0.36 + i * 0.12;
      const sprout = keepOrder || reduceMotion ? '' : ' is-sprout';
      return `<button class="word-chip${sprout}" style="animation-delay:${delay}s" data-id="${it.id}" data-tone="${i}" type="button">${it.snd}</button>`;
    }).join('');

    [...picsEl.children].forEach((el) => {
      el.addEventListener('animationend', () => el.classList.remove('is-sprout'), { once: true });
      attachDrag(el, 'inst', el.dataset.id);
    });
    [...optsEl.children].forEach((el) => {
      el.addEventListener('animationend', () => el.classList.remove('is-sprout'), { once: true });
      attachDrag(el, 'word', el.dataset.id);
    });

    renderTrail();
    setBird('');
    updateCue();

    const id = runId;
    if (!keepOrder && !reduceMotion) {
      for (let i = 0; i < 6; i += 1) later(SFX.sprout, i * 110 + (i > 2 ? 40 : 0), id);
    }
    if (state.started) {
      later(() => playInstrumentCue(id), keepOrder ? 150 : 900, id);
    } else {
      ear.classList.add('is-waiting');
    }
  };

  /* ---------- Drag & Drop + Tap Fallback ---------- */
  const zoneFor = { inst: zInst, word: zWord };

  const zoneAt = (cx, cy) => {
    for (const [kind, el] of Object.entries(zoneFor)) {
      const r = el.getBoundingClientRect();
      const pad = 28 * scale;
      if (cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad) {
        return kind;
      }
    }
    return null;
  };

  const attachDrag = (el, kind, itemId) => {
    el.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      if (state.free) {
        handleTap(kind, itemId, el);
        return;
      }
      if (state.busy || state.shown || state.solved) return;
      if (el.classList.contains('is-out') || el.classList.contains('is-used')) return;
      if (kind === 'inst' ? state.instDone : state.wordDone) return;

      const startX = e.clientX;
      const startY = e.clientY;
      let ghost = null;
      let overKind = null;
      try { el.setPointerCapture(e.pointerId); } catch (_) {}

      const onMove = (ev) => {
        if (!ghost && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 8) {
          ghost = document.createElement('div');
          ghost.className = 'ghost';
          if (kind === 'inst') {
            ghost.innerHTML = `<div class="ghost-art"><img src="${BY_ID[itemId].svg}" alt=""></div>`;
          } else {
            ghost.textContent = BY_ID[itemId].snd;
            ghost.style.background = getComputedStyle(el).backgroundColor;
            ghost.style.width = '240px';
            ghost.style.height = '100px';
          }
          stage.appendChild(ghost);
          el.style.opacity = '0.35';
        }
        if (ghost) {
          const p = toLocal(ev.clientX, ev.clientY);
          ghost.style.left = `${p.x}px`;
          ghost.style.top = `${p.y}px`;
          const hit = zoneAt(ev.clientX, ev.clientY);
          if (hit !== overKind) {
            if (overKind) zoneFor[overKind].classList.remove('is-over');
            overKind = hit;
            if (hit && !zoneFor[hit].classList.contains('is-filled')) {
              zoneFor[hit].classList.add('is-over');
            }
          }
        }
      };

      const onUp = (ev) => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        if (overKind) zoneFor[overKind].classList.remove('is-over');
        el.style.opacity = '';
        if (!ghost) {
          if (ev.type === 'pointerup') handleTap(kind, itemId, el);
          return;
        }
        ghost.remove();
        const hit = zoneAt(ev.clientX, ev.clientY);
        if (!hit) return;
        if (hit !== kind) {
          SFX.boing();
          restartAnim(zoneFor[hit], 'is-shake');
          restartAnim(el, 'is-shake');
          return;
        }
        choose(kind, itemId, el, true);
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleTap(kind, itemId, el);
      }
    });
  };

  const handleTap = (kind, itemId, el) => {
    if (state.free) {
      if (kind === 'inst' && itemId === state.ansId) {
        stopMedia();
        const id = runId;
        restartAnim(el, 'is-beat');
        restartAnim(zWord, 'is-beat');
        setBird('happy');
        playClip(BY_ID[state.ansId].insAudio, id, { maxMs: 1400, onDone: () => setBird('') });
      }
      return;
    }
    choose(kind, itemId, el, false);
  };

  const flyToSlot = (fromEl, text, bg, target, cb) => {
    const id = runId;
    SFX.whoosh();
    if (reduceMotion) {
      cb();
      return;
    }
    const a = centerOf(fromEl);
    const b = centerOf(target);
    const sz = sizeOf(target);
    const fly = document.createElement('div');
    fly.className = 'fly-card';
    fly.textContent = text;
    Object.assign(fly.style, {
      left: `${a.x}px`,
      top: `${a.y}px`,
      width: `${sz.w}px`,
      height: `${sz.h}px`,
      background: bg
    });
    stage.appendChild(fly);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fly.style.transform = `translate(calc(-50% + ${b.x - a.x}px), calc(-50% + ${b.y - a.y}px))`;
    }));
    setTimeout(() => {
      fly.remove();
      if (id === runId) cb();
    }, 540);
  };

  const fillSlot = (kind, el, cb, dropped) => {
    const item = BY_ID[state.ansId];
    const zone = zoneFor[kind];
    const bg = kind === 'inst' ? '#f8d800' : getComputedStyle(el).backgroundColor;
    if (kind === 'inst') {
      state.instDone = true;
      el.classList.add('is-right');
      [...picsEl.children].forEach((p) => {
        if (p !== el) p.classList.add('is-faded');
      });
    } else {
      state.wordDone = true;
      el.classList.add('is-used');
      zWord.style.setProperty('--filled-bg', bg);
    }
    picsEl.classList.remove('is-cue');
    optsEl.classList.remove('is-cue');
    zone.classList.remove('is-active');

    const text = kind === 'inst' ? item.name : item.snd;
    const done = () => {
      zone.textContent = text;
      zone.classList.add('is-filled');
      SFX.pop();
      burstBits(zone, 14);
      if (cb) cb();
    };
    if (dropped) done();
    else flyToSlot(el, text, bg, zone, done);
  };

  const choose = (kind, itemId, el, dropped) => {
    if (state.busy || state.shown || state.solved) return;
    if (kind === 'inst' ? state.instDone : state.wordDone) return;
    if (el.classList.contains('is-out')) return;

    getCtx();
    state.started = true;
    stopAll();
    const id = runId;

    if (itemId !== state.ansId) {
      state.mistakes += 1;
      SFX.boing();
      el.classList.add('is-out');
      el.disabled = true;
      restartAnim(el, 'is-shake');
      setBird('sad');
      liveRegion.textContent = DATA.ui.wrongAnnouncement;
      later(() => playInstrumentCue(id), 900, id);
      return;
    }

    state.busy = true;
    fillSlot(kind, el, () => {
      state.busy = false;
      if (state.instDone && state.wordDone) {
        completeRound(false);
        return;
      }
      setBird('happy');
      updateCue();
    }, dropped);
  };

  const completeRound = (viaAnswer) => {
    stopAll();
    const id = runId;
    const item = BY_ID[state.ansId];
    state.busy = true;
    state.solved = true;
    updateCue();
    if (!viaAnswer) ansBtn.disabled = true;

    state.trail[state.index] = viaAnswer ? 'done' : (state.mistakes ? 'done' : 'gold');
    [...picsEl.children].forEach((p) => {
      p.classList.remove('is-answer');
      if (p.dataset.id !== state.ansId) p.classList.add('is-faded');
    });
    [...optsEl.children].forEach((c) => {
      c.classList.remove('is-answer');
      if (c.dataset.id !== state.ansId) c.classList.add('is-faded');
    });

    const rightPic = picsEl.querySelector(`.pic-card[data-id="${state.ansId}"]`);
    if (rightPic) rightPic.classList.add('is-right');

    SFX.sparkle();
    SFX.hop();
    playBoardConfetti();
    setBird('happy');
    board.classList.add('is-glow');
    liveRegion.textContent = DATA.ui.correctAnnouncement;
    renderTrail(state.index);

    later(() => {
      playClip(item.voAudio, id, {
        onDone: () => {
          later(() => {
            setBird('dance');
            playClip(item.insAudio, id, {
              maxMs: MAX_INS_MS,
              onDone: () => {
                setBird('');
                state.busy = false;
                state.free = true;
                if (rightPic) rightPic.classList.add('is-playme');
                board.classList.add('is-free');
                if (state.index === N - 1) {
                  SFX.finale();
                  playFinaleConfetti();
                  setBird('dance');
                  later(() => setBird('happy'), 3200, id);
                }
              }
            });
          }, 180, id);
        }
      });
    }, 350, id);
  };

  /* ---------- Controls ---------- */
  listenBtn.addEventListener('click', () => {
    getCtx();
    state.started = true;
    if (state.busy) return;
    stopAll();
    playInstrumentCue(runId);
  });

  stage.addEventListener('pointerdown', (e) => {
    if (state.started) return;
    getCtx();
    state.started = true;
    if (e.target.closest('#listenBtn, #ansBtn, #nextBtn, #helpBtn')) return;
    stopAll();
    const id = runId;
    later(() => playInstrumentCue(id), 150, id);
  }, true);

  board.addEventListener('click', () => {
    if (!state.free) return;
    stopAll();
    const id = runId;
    const item = BY_ID[state.ansId];
    playClip(item.voAudio, id, {
      onDone: () => later(() => {
        setBird('dance');
        playClip(item.insAudio, id, { maxMs: MAX_INS_MS, onDone: () => setBird('') });
      }, 150, id)
    });
  });

  ansBtn.addEventListener('click', () => {
    getCtx();
    state.started = true;
    if (state.shown) {
      state.trail[state.index] = '';
      buildRound(true);
      return;
    }
    if (state.solved) return;
    stopAll();
    const id = runId;
    state.shown = true;
    state.busy = true;
    ansBtn.textContent = DATA.ui.hideAnswer;
    updateCue();

    const rightPic = picsEl.querySelector(`.pic-card[data-id="${state.ansId}"]`);
    const rightChip = optsEl.querySelector(`.word-chip[data-id="${state.ansId}"]`);
    if (rightPic) rightPic.classList.add('is-answer');
    if (rightChip) rightChip.classList.add('is-answer');

    const doWord = () => {
      if (state.wordDone) {
        completeRound(true);
        return;
      }
      later(() => fillSlot('word', rightChip, () => completeRound(true), false), 420, id);
    };
    if (!state.instDone) later(() => fillSlot('inst', rightPic, doWord, false), 420, id);
    else doWord();
  });

  nextBtn.addEventListener('click', () => {
    getCtx();
    state.started = true;
    state.index = (state.index + 1) % N;
    if (state.index === 0) state.trail = Array(N).fill('');
    buildRound(false);
  });

  buildRound(false);
});
