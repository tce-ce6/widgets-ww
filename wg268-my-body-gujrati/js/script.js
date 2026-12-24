/* ==========================================================================
   wg268 — મારું શરીર, મારી ઇન્દ્રિયો (My Body, My Senses)
   Vanilla JS gameplay engine (zero fetch calls, file:// compatible).
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  if (!DATA) return;

  const HEX_PATH = 'M 181.23 0 L 70.83 0 C 65.25 0 60.09 2.98 57.29 7.82 L 2.09 103.42 C -0.7 108.26 -0.7 114.22 2.09 119.06 L 57.29 214.67 C 60.09 219.5 65.25 222.48 70.83 222.48 L 181.23 222.48 C 186.82 222.48 191.98 219.5 194.77 214.67 L 249.97 119.06 C 252.76 114.22 252.76 108.26 249.97 103.42 L 194.77 7.82 C 191.98 2.98 186.82 0 181.23 0 Z';
  const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];

  const $ = (id) => document.getElementById(id);

  /* Elements */
  const stageEl = $('stage');
  const playArea = $('play-area');
  const questionPill = $('question-pill');
  const objCard = $('obj-card');
  const objImg = $('obj-img');
  const objName = $('obj-name');
  const feedbackPill = $('feedback-pill');
  const senseRow = $('sense-row');
  const counterText = $('counter-text');
  const progressFill = $('progress-fill');
  const endOverlay = $('end-overlay');
  const endTitle = $('end-title');
  const endScore = $('end-score');
  const confettiLayer = $('confetti-layer');
  const prevBtn = $('prev-btn');
  const nextBtn = $('next-btn');
  const answerBtn = $('answer-btn');
  const answerBtnLabel = $('answer-btn-label');
  const resetBtn = $('reset-btn');
  const soundBtn = $('sound-btn');
  const soundIconOn = $('sound-icon-on');
  const soundIconOff = $('sound-icon-off');
  const modalStage = $('modal-stage');

  /* State */
  let soundOn = true;
  let queue = [];
  let qi = 0;
  let results = [];
  let tried = false;
  let locked = false;
  let revealed = false;
  let selected = false;
  let blinkDone = false;
  let advanceTimer = null;
  let advanceToken = 0;
  let activeUtterance = null;
  let speechFallbackTimer = null;
  let radioTimer = null;
  let ended = false;
  let audioCtx = null;

  /* ---------- Stage Scaling ---------- */
  function scaleStage() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty('--s', String(s));
  }
  window.addEventListener('resize', scaleStage);
  scaleStage();

  /* Keep body.has-modal synced with any visible modal inside #modal-stage */
  function syncModalClass() {
    const hasOpen = modalStage && Array.from(modalStage.querySelectorAll('.modal')).some((el) => !el.hidden);
    document.body.classList.toggle('has-modal', Boolean(hasOpen));
  }
  if (modalStage && 'MutationObserver' in window) {
    new MutationObserver(syncModalClass).observe(modalStage, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ['hidden']
    });
  }

  /* ---------- Helpers ---------- */
  function toGuNum(val) {
    return String(val).replace(/\d/g, (d) => GU_DIGITS[Number(d)]);
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function stopFeedbackAudio() {
    if (radioTimer !== null) {
      clearTimeout(radioTimer);
      radioTimer = null;
    }
    if (speechFallbackTimer !== null) {
      clearTimeout(speechFallbackTimer);
      speechFallbackTimer = null;
    }
    if (activeUtterance) {
      activeUtterance.onend = null;
      activeUtterance.onerror = null;
      activeUtterance = null;
    }
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch (e) { /* ignore */ }
  }

  function clearAdvanceTimer() {
    advanceToken += 1;
    if (advanceTimer !== null) {
      clearTimeout(advanceTimer);
      advanceTimer = null;
    }
    stopFeedbackAudio();
  }

  function stopBlink() {
    if (!blinkDone) {
      blinkDone = true;
      objCard.classList.remove('is-blink');
    }
  }

  /* ---------- Audio & Gujarati Speech ---------- */
  function getAudioCtx() {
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
    if (!soundOn) return;
    try {
      const c = getAudioCtx();
      if (!c) return;
      freqs.forEach((f, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const start = c.currentTime + idx * dur * 0.8;
        osc.type = type || 'sine';
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.24, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain).connect(c.destination);
        osc.start(start);
        osc.stop(start + dur + 0.03);
      });
    } catch (e) { /* ignore audio errors */ }
  }

  const chime = () => playTone([660, 880, 1320], 0.18, 'sine');
  const buzz = () => playTone([220, 180], 0.2, 'triangle');

  function bellSound() {
    const c = getAudioCtx();
    if (!c) return;
    const t0 = c.currentTime;
    [[1, 0.3], [2.76, 0.12], [5.4, 0.06], [2, 0.1]].forEach(([mult, vol]) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.frequency.value = 740 * mult;
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.8);
      osc.connect(gain).connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 1.9);
    });
  }

  function pluck(freq, t0, vol) {
    const c = getAudioCtx();
    if (!c) return;
    const sr = c.sampleRate;
    const len = Math.floor(sr * 1.5);
    const buf = c.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    const period = Math.max(1, Math.round(sr / freq));
    for (let i = 0; i < period; i += 1) data[i] = Math.random() * 2 - 1;
    for (let i = period; i < len; i += 1) {
      data[i] = 0.497 * (data[i - period] + data[Math.min(len - 1, i - period + 1)]);
    }
    const src = c.createBufferSource();
    const gain = c.createGain();
    gain.gain.value = vol;
    src.buffer = buf;
    src.connect(gain).connect(c.destination);
    src.start(t0);
  }

  function guitarSound() {
    const c = getAudioCtx();
    if (!c) return;
    const t0 = c.currentTime;
    [196, 247, 294, 392, 494].forEach((f, idx) => pluck(f, t0 + idx * 0.045, 0.32));
  }

  function tuneSound() {
    const c = getAudioCtx();
    if (!c) return;
    const t0 = c.currentTime;
    [523, 659, 784, 659, 880, 784].forEach((f, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const s = t0 + idx * 0.17;
      osc.type = 'triangle';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, s);
      gain.gain.exponentialRampToValueAtTime(0.22, s + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, s + 0.16);
      osc.connect(gain).connect(c.destination);
      osc.start(s);
      osc.stop(s + 0.18);
    });
  }

  function radioSound() {
    const c = getAudioCtx();
    if (!c) return;
    const t0 = c.currentTime;
    const len = Math.floor(c.sampleRate * 0.35);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    const gain = c.createGain();
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800;
    gain.gain.value = 0.24;
    src.buffer = buf;
    src.connect(bp).connect(gain).connect(c.destination);
    src.start(t0);
    radioTimer = setTimeout(() => {
      radioTimer = null;
      if (soundOn) tuneSound();
    }, 350);
  }

  const SOUND_MAP = {
    bell: { fn: bellSound, dur: 1950 },
    guitar: { fn: guitarSound, dur: 1750 },
    tune: { fn: tuneSound, dur: 1100 },
    radio: { fn: radioSound, dur: 1450 }
  };

  function playObjectSound(key) {
    if (!soundOn) return 0;
    const entry = SOUND_MAP[key];
    if (!entry) {
      chime();
      return 550;
    }
    try { entry.fn(); } catch (e) { /* ignore */ }
    return entry.dur;
  }

  function speakGujarati(text, onDone) {
    if (!soundOn || !('speechSynthesis' in window)) return false;
    try {
      const voices = window.speechSynthesis.getVoices();
      const guVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('gu'));
      if (!guVoice) return false;
      stopFeedbackAudio();
      const utt = new SpeechSynthesisUtterance(text);
      utt.voice = guVoice;
      utt.lang = guVoice.lang;
      utt.rate = 0.9;
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        if (speechFallbackTimer !== null) {
          clearTimeout(speechFallbackTimer);
          speechFallbackTimer = null;
        }
        if (activeUtterance === utt) {
          utt.onend = null;
          utt.onerror = null;
          activeUtterance = null;
        }
        if (typeof onDone === 'function') onDone();
      };
      activeUtterance = utt;
      utt.onend = done;
      utt.onerror = done;
      if (typeof onDone === 'function') {
        speechFallbackTimer = setTimeout(done, Math.max(5000, text.length * 160));
      }
      window.speechSynthesis.speak(utt);
      return true;
    } catch (e) {
      return false;
    }
  }
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
  } catch (e) { /* ignore */ }

  /* ---------- UI Helpers ---------- */
  function setBoyHalo(senseId) {
    document.querySelectorAll('.boy-halo').forEach((g) => {
      g.classList.toggle('is-on', g.dataset.sense === senseId);
    });
  }

  function setFeedback(text, kind) {
    if (!text) {
      feedbackPill.hidden = true;
      feedbackPill.textContent = '';
      feedbackPill.className = 'feedback-pill';
      return;
    }
    feedbackPill.hidden = false;
    feedbackPill.textContent = text;
    feedbackPill.className = 'feedback-pill' + (kind ? ' ' + kind : '');
  }

  function clearSenseMarks() {
    senseRow.querySelectorAll('.sense-btn').forEach((btn) => {
      btn.classList.remove('is-correct', 'is-wrong', 'is-over');
    });
    setBoyHalo(null);
  }

  function renderSenseTargets() {
    senseRow.innerHTML = '';
    DATA.senseOrder.forEach((senseId) => {
      const s = DATA.senses[senseId];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sense-btn';
      btn.dataset.sense = senseId;
      btn.setAttribute('aria-label', s.label);
      btn.innerHTML =
        `<svg class="sense-hex" viewBox="0 0 252.1 222.5" aria-hidden="true">` +
        `<path class="sense-hex-path" d="${HEX_PATH}"/>` +
        `</svg>` +
        `<img class="sense-img" src="${s.img}" alt="" draggable="false">` +
        `<span class="sense-label">${s.label}</span>`;
      btn.addEventListener('click', () => checkAnswer(senseId, btn));
      senseRow.appendChild(btn);
    });
  }

  function updateBar() {
    answerBtn.hidden = ended;
    nextBtn.hidden = ended;
    prevBtn.hidden = false;
    prevBtn.disabled = !ended && qi === 0;
    answerBtn.disabled = locked;
    answerBtn.setAttribute('aria-pressed', String(revealed));
    answerBtnLabel.textContent = revealed ? DATA.ui.hideAnswer : DATA.ui.showAnswer;
    answerBtn.setAttribute('aria-label', answerBtnLabel.textContent);
  }

  function updateProgress(displayIndex, total) {
    counterText.textContent = `${toGuNum(displayIndex)} / ${toGuNum(total)}`;
    const pct = total > 0 ? Math.min(100, (displayIndex / total) * 100) : 0;
    progressFill.style.width = `${Math.max(8, pct)}%`;
  }

  function buildQueue() {
    const picked = [];
    DATA.senseOrder.forEach((senseId) => {
      const pool = shuffle(DATA.objects.filter((o) => o.sense === senseId));
      picked.push(...pool.slice(0, DATA.roundPerSense));
    });
    return shuffle(picked);
  }

  /* ---------- Confetti Burst (End Screen) ---------- */
  function spawnConfetti() {
    confettiLayer.innerHTML = '';
    const colors = ['#15dcf2', '#ffd54f', '#ff6ec7', '#73e08c', '#c78cff', '#ff9800', '#ffffff'];
    for (let i = 0; i < 64; i += 1) {
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      const left = Math.random() * 100;
      const delay = Math.random() * 1.4;
      const dur = 2.6 + Math.random() * 2.2;
      const size = 10 + Math.random() * 12;
      p.style.left = `${left}%`;
      p.style.width = `${size}px`;
      p.style.height = `${size * 1.4}px`;
      p.style.backgroundColor = colors[i % colors.length];
      p.style.animationDelay = `${delay}s`;
      p.style.animationDuration = `${dur}s`;
      confettiLayer.appendChild(p);
    }
  }

  /* ---------- Game Flow ---------- */
  function renderItem() {
    clearAdvanceTimer();
    clearSenseMarks();
    ended = false;
    endOverlay.hidden = true;
    playArea.classList.remove('is-ended');
    confettiLayer.innerHTML = '';

    const item = queue[qi];
    if (!item) return;

    tried = false;
    locked = false;
    revealed = false;
    selected = false;

    objCard.classList.remove('is-gone', 'is-lift', 'is-locked', 'is-revealed', 'is-selected');
    objCard.classList.toggle('is-blink', !blinkDone);

    questionPill.textContent = item.question;
    objImg.src = item.img;
    objImg.alt = item.name;
    objName.textContent = item.name;
    objCard.setAttribute('aria-label', `${item.name} — ${item.question}`);

    setFeedback('');
    updateProgress(qi + 1, queue.length);
    updateBar();
  }

  function startGame() {
    clearAdvanceTimer();
    queue = buildQueue();
    qi = 0;
    results = [];
    blinkDone = false;
    ended = false;
    renderSenseTargets();
    renderItem();
  }

  function showEndScreen() {
    clearAdvanceTimer();
    ended = true;
    setBoyHalo(null);
    const score = results.filter(Boolean).length;
    endTitle.textContent = DATA.ui.endTitle;
    endScore.textContent = `${DATA.ui.endScorePrefix}${toGuNum(score)}/${toGuNum(queue.length)}`;
    updateProgress(queue.length, queue.length);
    playArea.classList.add('is-ended');
    endOverlay.hidden = false;
    spawnConfetti();
    chime();
    updateBar();
  }

  function prevItem() {
    clearAdvanceTimer();
    stopBlink();
    if (ended) {
      qi = queue.length - 1;
      renderItem();
      return;
    }
    if (qi > 0) {
      qi -= 1;
      renderItem();
    }
  }

  function nextItem() {
    clearAdvanceTimer();
    stopBlink();
    if (ended) return;
    if (qi < queue.length - 1) {
      qi += 1;
      renderItem();
    } else {
      showEndScreen();
    }
  }

  function checkAnswer(senseId, btnEl) {
    if (ended || locked || revealed) return;
    stopBlink();
    selected = false;
    objCard.classList.remove('is-selected');

    const item = queue[qi];
    const btn = btnEl || senseRow.querySelector(`[data-sense="${senseId}"]`);
    if (!item || !btn) return;

    if (item.sense === senseId) {
      locked = true;
      if (results[qi] === undefined) results[qi] = !tried;
      senseRow.querySelectorAll('.sense-btn').forEach((b) => b.classList.remove('is-wrong'));
      btn.classList.add('is-correct');
      objCard.classList.add('is-gone', 'is-locked');
      setBoyHalo(senseId);
      setFeedback(`✔ ${item.okFeedback}`, 'is-ok');

      advanceToken += 1;
      const tok = advanceToken;
      const startedAt = Date.now();
      const advanceAfter = (minElapsedMs) => {
        if (tok !== advanceToken) return;
        const waitMs = Math.max(350, minElapsedMs - (Date.now() - startedAt));
        advanceTimer = setTimeout(() => {
          if (tok === advanceToken) nextItem();
        }, waitMs);
      };

      updateBar();

      if (!soundOn) {
        advanceTimer = setTimeout(() => {
          if (tok === advanceToken) nextItem();
        }, 1800);
      } else if (item.snd) {
        const sndDur = playObjectSound(item.snd);
        advanceTimer = setTimeout(() => {
          if (tok === advanceToken) nextItem();
        }, Math.max(2000, sndDur + 400));
      } else {
        chime();
        const spoke = speakGujarati(item.okFeedback, () => advanceAfter(1500));
        if (!spoke) {
          advanceTimer = setTimeout(() => {
            if (tok === advanceToken) nextItem();
          }, 2200);
        }
      }
    } else {
      tried = true;
      buzz();
      btn.classList.remove('is-wrong');
      void btn.offsetWidth;
      btn.classList.add('is-wrong');
      const line = DATA.senses[senseId].wrongFeedback;
      setFeedback(line, 'is-bad');
      speakGujarati(line.replace(/^✘\s*/, ''));
    }
  }

  function toggleAnswer() {
    if (ended || locked || !queue.length) return;
    stopBlink();
    const item = queue[qi];
    if (!revealed) {
      revealed = true;
      tried = true;
      selected = false;
      if (results[qi] === undefined) results[qi] = false;
      objCard.classList.remove('is-selected');
      objCard.classList.add('is-revealed');
      clearSenseMarks();
      const rightBtn = senseRow.querySelector(`[data-sense="${item.sense}"]`);
      if (rightBtn) rightBtn.classList.add('is-correct');
      setBoyHalo(item.sense);
      const fact = item.okFeedback.replace(/^સાચું!\s*/, '');
      setFeedback(`${DATA.ui.answerPrefix}: ${DATA.senses[item.sense].label} – ${fact}`, 'is-ans');
      if (item.snd) playObjectSound(item.snd);
    } else {
      revealed = false;
      objCard.classList.remove('is-revealed');
      clearSenseMarks();
      setFeedback('');
    }
    updateBar();
  }

  function toggleSound() {
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    const label = soundOn ? DATA.ui.soundOn : DATA.ui.soundOff;
    soundBtn.setAttribute('aria-label', label);
    soundIconOn.hidden = !soundOn;
    soundIconOff.hidden = soundOn;
    if (!soundOn) {
      stopFeedbackAudio();
      if (locked && !ended && advanceTimer === null) {
        const tok = advanceToken;
        advanceTimer = setTimeout(() => {
          if (tok === advanceToken) nextItem();
        }, 400);
      }
    } else {
      chime();
    }
  }

  /* ---------- Drag & Drop + Keyboard ---------- */
  (function setupDrag() {
    let ghost = null;
    let startX = 0;
    let startY = 0;
    let dragging = false;
    let activePointerId = null;
    let hoveredBtn = null;

    function senseAt(x, y) {
      const node = document.elementFromPoint(x, y);
      return node && node.closest ? node.closest('.sense-btn') : null;
    }

    function cleanup() {
      if (ghost) {
        ghost.remove();
        ghost = null;
      }
      objCard.classList.remove('is-lift');
      if (hoveredBtn) {
        hoveredBtn.classList.remove('is-over');
        hoveredBtn = null;
      }
      dragging = false;
      activePointerId = null;
    }

    objCard.addEventListener('dragstart', (e) => e.preventDefault());

    objCard.addEventListener('pointerdown', (e) => {
      if (ended || locked || revealed) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      stopBlink();
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dragging = false;
      try { objCard.setPointerCapture(activePointerId); } catch (err) { /* ignore */ }
    });

    objCard.addEventListener('pointermove', (e) => {
      if (activePointerId !== e.pointerId) return;
      if (!dragging && Math.hypot(e.clientX - startX, e.clientY - startY) > 8) {
        dragging = true;
        ghost = objCard.cloneNode(true);
        ghost.removeAttribute('id');
        ghost.classList.remove('is-blink', 'is-selected', 'is-lift');
        ghost.classList.add('drag-ghost');
        ghost.setAttribute('aria-hidden', 'true');
        document.body.appendChild(ghost);
        objCard.classList.add('is-lift');
      }
      if (dragging && ghost) {
        ghost.style.left = `${e.clientX}px`;
        ghost.style.top = `${e.clientY}px`;
        const target = senseAt(e.clientX, e.clientY);
        if (target !== hoveredBtn) {
          if (hoveredBtn) hoveredBtn.classList.remove('is-over');
          hoveredBtn = target;
          if (hoveredBtn) hoveredBtn.classList.add('is-over');
        }
      }
    });

    function onEnd(e) {
      if (activePointerId !== e.pointerId) return;
      const wasDragging = dragging;
      const target = wasDragging ? senseAt(e.clientX, e.clientY) : null;
      cleanup();
      if (wasDragging && target && target.dataset.sense) {
        checkAnswer(target.dataset.sense, target);
      }
    }

    objCard.addEventListener('pointerup', onEnd);
    objCard.addEventListener('pointercancel', cleanup);

    objCard.addEventListener('keydown', (e) => {
      if (ended || locked || revealed) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        stopBlink();
        selected = !selected;
        objCard.classList.toggle('is-selected', selected);
      }
    });
  }());

  /* ---------- Event Wiring ---------- */
  prevBtn.addEventListener('click', prevItem);
  nextBtn.addEventListener('click', nextItem);
  answerBtn.addEventListener('click', toggleAnswer);
  resetBtn.addEventListener('click', startGame);
  soundBtn.addEventListener('click', toggleSound);

  document.addEventListener('keydown', (e) => {
    const tourOpen = !$('tour').hidden;
    if (tourOpen) return;
    if (e.key === 'ArrowLeft') prevItem();
    else if (e.key === 'ArrowRight') nextItem();
  });

  /* Stop opening blink on first interaction anywhere in document */
  document.addEventListener('pointerdown', stopBlink, { passive: true });

  /* Lightweight debug/QA helper for visual verification */
  window.wg268Debug = {
    getCurrent: () => queue[qi],
    getState: () => ({ qi, total: queue.length, ended, locked, revealed, score: results.filter(Boolean).length }),
    showWrong: () => {
      const item = queue[qi];
      const wrongId = DATA.senseOrder.find((id) => id !== item.sense);
      checkAnswer(wrongId);
    },
    showCorrect: () => {
      const item = queue[qi];
      checkAnswer(item.sense);
      clearAdvanceTimer();
    },
    showAnswer: () => {
      if (!revealed) toggleAnswer();
    },
    showEnd: () => {
      results = queue.map((_, i) => i < 12);
      showEndScreen();
    },
    setObject: (id) => {
      const idx = DATA.objects.findIndex((o) => o.id === id);
      if (idx >= 0) {
        queue[qi] = DATA.objects[idx];
        stopBlink();
        renderItem();
      }
    },
    haloSense: (senseId) => setBoyHalo(senseId),
    reset: () => startGame()
  };

  /* Initialize */
  startGame();
}());
