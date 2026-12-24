/* ==========================================================================
   wg334 — कहानी में रंग भरो (अनेकार्थी शब्द)
   Vanilla JS interactive engine (zero fetch(), offline file:// compatible).
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  if (!DATA) return;

  const $ = (id) => document.getElementById(id);

  const stage = $('stage');
  const modalStage = $('modal-stage');
  const itextEl = $('itext');
  const bookArea = $('book-area');
  const storyEl = $('story-area');
  const tray = $('pen-tray-area');
  const sparkLayer = $('sparkle-layer');
  const confettiLayer = $('confetti-layer');
  const btnAnswer = $('btn-answer');
  const btnNext = $('btn-next');
  const versionId = $('versionId');

  const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Stage Scaling ---------- */
  function fitStage() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const s = Math.min(vw / 1920, vh / 1080);
    const tx = (vw - 1920 * s) / 2;
    const ty = (vh - 1080 * s) / 2;
    const transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    document.documentElement.style.setProperty('--s', String(s));
    stage.style.transform = transform;
    if (modalStage) modalStage.style.transform = transform;
  }
  fitStage();
  window.addEventListener('resize', fitStage);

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

  /* ---------- State ---------- */
  let order = [];
  let idx = 0;
  let cur = null;
  let pens = [];
  let sel = null;
  let targetWords = [];
  let showing = false;
  let solved = false;
  let finishTimer = null;

  /* ---------- Audio (Web Audio SFX + MP3/TTS Voice) ---------- */
  let actx = null;
  let curAudio = null;
  let activeUtterance = null;
  let speakingBtn = null;

  function initAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && !actx) actx = new AC();
      if (actx && actx.state === 'suspended') actx.resume();
    } catch (e) { /* ignore */ }
  }

  function tone(f1, f2, dur, type = 'sine', when = 0, gainVal = 0.18) {
    if (!actx) return;
    try {
      const t = actx.currentTime + when;
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, t);
      osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
      gain.gain.setValueAtTime(gainVal, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain).connect(actx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    } catch (e) { /* ignore */ }
  }

  function noise(dur, when = 0, gainVal = 0.14, freq = 1000) {
    if (!actx) return;
    try {
      const t = actx.currentTime + when;
      const len = Math.floor(actx.sampleRate * dur);
      const buf = actx.createBuffer(1, len, actx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = actx.createBufferSource();
      const bp = actx.createBiquadFilter();
      const gain = actx.createGain();
      src.buffer = buf;
      bp.type = 'bandpass';
      bp.frequency.value = freq;
      gain.gain.value = gainVal;
      src.connect(bp).connect(gain).connect(actx.destination);
      src.start(t);
    } catch (e) { /* ignore */ }
  }

  const SFX = {
    pick: () => {
      tone(520, 920, 0.08, 'triangle', 0, 0.12);
      noise(0.04, 0.02, 0.14, 3000);
    },
    mark: () => {
      noise(0.28, 0, 0.18, 2600);
      tone(700, 1100, 0.24, 'sine', 0.04, 0.07);
      tone(880, 1320, 0.12, 'triangle', 0.28, 0.12);
    },
    wrong: () => {
      tone(220, 150, 0.22, 'sawtooth', 0, 0.09);
      tone(180, 120, 0.24, 'square', 0.12, 0.05);
    },
    nopen: () => {
      [0, 0.12].forEach((w) => tone(600, 500, 0.06, 'triangle', w, 0.1));
    },
    page: () => {
      noise(0.32, 0, 0.22, 1500);
      noise(0.18, 0.18, 0.1, 3200);
    },
    done: () => {
      [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.18, 'triangle', i * 0.09, 0.15));
    },
    answer: () => {
      [523, 659, 784].forEach((f, i) => tone(f, f, 0.18, 'sine', i * 0.1, 0.14));
    }
  };

  function playSfx(name) {
    initAudio();
    if (SFX[name]) SFX[name]();
  }

  function clearSpeakingBtn() {
    if (speakingBtn) {
      speakingBtn.classList.remove('is-speaking');
      speakingBtn = null;
    }
  }

  function stopVoice() {
    clearSpeakingBtn();
    if (curAudio) {
      try {
        curAudio.pause();
        curAudio.currentTime = 0;
      } catch (e) { /* ignore */ }
      curAudio = null;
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

  function speakHindi(text, btnEl) {
    if (!text || !('speechSynthesis' in window)) return;
    try {
      stopVoice();
      const voices = window.speechSynthesis.getVoices();
      const hiVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('hi'));
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = 'hi-IN';
      utt.rate = 0.88;
      if (hiVoice) utt.voice = hiVoice;
      activeUtterance = utt;
      if (btnEl) {
        speakingBtn = btnEl;
        btnEl.classList.add('is-speaking');
      }
      const done = () => {
        if (activeUtterance === utt) {
          utt.onend = null;
          utt.onerror = null;
          activeUtterance = null;
        }
        if (btnEl && speakingBtn === btnEl) clearSpeakingBtn();
      };
      utt.onend = done;
      utt.onerror = done;
      window.speechSynthesis.speak(utt);
    } catch (e) {
      clearSpeakingBtn();
    }
  }

  function playWordAudio(word) {
    const src = DATA.wordAudio && DATA.wordAudio[word];
    if (!src) {
      speakHindi(word);
      return;
    }
    try {
      stopVoice();
      const audio = new Audio(src);
      curAudio = audio;
      const fallback = () => {
        if (curAudio === audio) curAudio = null;
        speakHindi(word);
      };
      audio.onended = () => {
        if (curAudio === audio) curAudio = null;
      };
      audio.onerror = fallback;
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(fallback);
    } catch (e) {
      speakHindi(word);
    }
  }

  try {
    if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
  } catch (e) { /* ignore */ }

  /* ---------- Helpers ---------- */
  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function restartAnim(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
  }

  function stageCenterOf(el) {
    const sR = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const s = sR.width / 1920 || 1;
    return {
      x: (r.left + r.width / 2 - sR.left) / s,
      y: (r.top + r.height / 2 - sR.top) / s
    };
  }

  function burst(x, y, count = 10, spread = 70) {
    if (calm && calm.matches) return;
    for (let i = 0; i < count; i += 1) {
      const sp = document.createElement('span');
      sp.className = 'sparkle';
      sp.textContent = Math.random() < 0.5 ? '✦' : '★';
      const angle = Math.random() * Math.PI * 2;
      const dist = spread * (0.5 + Math.random() * 0.65);
      sp.style.left = `${x}px`;
      sp.style.top = `${y}px`;
      sp.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      sp.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      sparkLayer.appendChild(sp);
      setTimeout(() => sp.remove(), 900);
    }
  }

  function launchConfetti() {
    if (calm && calm.matches) return;
    const colors = DATA.penColors.map((c) => c.main);
    for (let i = 0; i < 72; i += 1) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDuration = `${2.4 + Math.random() * 1.8}s`;
      piece.style.animationDelay = `${Math.random() * 0.7}s`;
      confettiLayer.appendChild(piece);
      setTimeout(() => piece.remove(), 5200);
    }
  }

  function clearCelebrations() {
    if (finishTimer !== null) {
      clearTimeout(finishTimer);
      finishTimer = null;
    }
    sparkLayer.innerHTML = '';
    confettiLayer.innerHTML = '';
    bookArea.classList.remove('is-solved');
  }

  /* ---------- Marker SVG matching hi_hl_06_wg334_Layout.svg ---------- */
  function markerSvg(pal) {
    return (
      `<svg class="pen-svg" viewBox="0 0 356 74" width="356" height="74" aria-hidden="true">` +
      `<path d="M 28 30 L 28 44 C 28 45.2 27 46 25.8 46 L 6.5 46 C 5.5 46 4.7 45.5 4.3 44.6 L 0 30.8 C -0.3 29.7 0.7 28.6 2.1 28.6 L 25.8 28.6 C 27 28.5 27.9 29.2 28 30 Z" fill="${pal.main}"/>` +
      `<rect x="18" y="25" width="16" height="24" fill="#424242"/>` +
      `<polygon points="99,1.5 99,72.5 25.5,51.1 25.5,23.8" fill="#666666"/>` +
      `<rect x="83" y="1.5" width="38" height="71" fill="#424242"/>` +
      `<path d="M 99 1.5 L 331 1.5 C 344.8 1.5 356 12.7 356 26.5 L 356 47.5 C 356 61.3 344.8 72.5 331 72.5 L 99 72.5 Z" fill="${pal.main}"/>` +
      `<path d="M 99 58.9 L 353.3 58.9 C 349.5 66.9 340.9 72.5 331 72.5 L 99 72.5 Z" fill="${pal.dark}"/>` +
      `<path d="M 99 1.5 L 331 1.5 C 341.1 1.5 349.8 7.1 353.6 14.9 L 99 14.9 Z" fill="${pal.light}"/>` +
      `</svg>`
    );
  }

  /* ---------- Story Queue: Level 1 → 2 → 3 (shuffled within each level) ---------- */
  function makeOrder() {
    return [1, 2, 3].flatMap((lv) => shuffle(DATA.stories.filter((s) => s.lv === lv)));
  }

  /* ---------- Build Story & Pens ---------- */
  function buildStory() {
    storyEl.innerHTML = '';
    targetWords = [];
    cur.t.split(' ').forEach((chunk, i) => {
      if (i > 0) storyEl.appendChild(document.createTextNode(' '));
      const match = chunk.match(/^(.*?)\[(.+?):(\d+)\](.*)$/);
      if (match) {
        if (match[1]) storyEl.appendChild(document.createTextNode(match[1]));
        const span = document.createElement('span');
        span.className = 'w';
        span.textContent = match[2];
        span.dataset.k = match[3];
        span.setAttribute('role', 'button');
        span.tabIndex = 0;
        bindWord(span);
        storyEl.appendChild(span);
        targetWords.push(span);
        if (match[4]) storyEl.appendChild(document.createTextNode(match[4]));
      } else {
        const span = document.createElement('span');
        span.className = 'w';
        span.textContent = chunk;
        span.setAttribute('role', 'button');
        span.tabIndex = 0;
        bindWord(span);
        storyEl.appendChild(span);
      }
    });
  }

  function bindWord(span) {
    span.addEventListener('click', () => tapWord(span));
    span.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        tapWord(span);
      }
    });
  }

  function buildPens() {
    tray.innerHTML = '';
    sel = null;
    storyEl.classList.remove('is-armed');
    const shuffledPalettes = shuffle(DATA.penColors);
    pens = shuffle(cur.m.map((mm, k) => ({ k, mm, pal: shuffledPalettes[k % shuffledPalettes.length] })));

    pens.forEach((p) => {
      const el = document.createElement('div');
      el.className = 'pen';
      el.id = `pen-${p.k}`;
      el.dataset.k = String(p.k);
      el.dataset.color = p.pal.id;
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      el.setAttribute('aria-pressed', 'false');
      el.setAttribute('aria-label', p.mm.l);
      el.innerHTML =
        markerSvg(p.pal) +
        `<span class="pen-label"></span>` +
        `<button class="say-btn" type="button" aria-label="${DATA.ui.listenLabel}: ${p.mm.l}">` +
        `<img src="assets/svg/speaker.svg" alt="" aria-hidden="true" draggable="false">` +
        `</button>`;
      el.querySelector('.pen-label').textContent = p.mm.l;
      const sayBtn = el.querySelector('.say-btn');
      sayBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        initAudio();
        speakHindi(p.mm.l, sayBtn);
      });
      el.addEventListener('click', () => pickPen(p, el));
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          pickPen(p, el);
        }
      });
      p.el = el;
      tray.appendChild(el);
    });
  }

  function paletteOf(k) {
    const found = pens.find((p) => p.k === Number(k));
    return found ? found.pal : DATA.penColors[0];
  }

  /* ---------- Gameplay ---------- */
  function pickPen(p, el) {
    if (showing || solved) return;
    if (sel === p) return;
    if (sel) {
      sel.el.classList.remove('is-sel');
      sel.el.setAttribute('aria-pressed', 'false');
    }
    sel = p;
    el.classList.add('is-sel');
    el.setAttribute('aria-pressed', 'true');
    storyEl.classList.add('is-armed');
    storyEl.style.setProperty('--pen-color', p.pal.main);
    playSfx('pick');
  }

  function tapWord(span) {
    if (showing || solved || span.classList.contains('is-done')) return;
    if (!sel) {
      playSfx('nopen');
      pens.forEach((p) => restartAnim(p.el, 'is-wiggle'));
      return;
    }

    const pt = stageCenterOf(span);
    if (span.dataset.k !== undefined && Number(span.dataset.k) === sel.k) {
      span.style.setProperty('--hl-color', sel.pal.highlight);
      span.classList.add('is-done');
      restartAnim(span, 'is-swipe');
      playSfx('mark');
      burst(pt.x, pt.y, 10, 62);
      playWordAudio(sel.mm.w);

      if (targetWords.every((w) => w.classList.contains('is-done'))) {
        finishTimer = setTimeout(() => {
          finishTimer = null;
          finishStory();
        }, 550);
      }
    } else {
      span.style.setProperty('--sm-color', sel.pal.highlight);
      restartAnim(span, 'is-smudge');
      restartAnim(sel.el, 'is-shake');
      playSfx('wrong');
    }
  }

  function finishStory() {
    solved = true;
    if (sel) {
      sel.el.classList.remove('is-sel');
      sel.el.setAttribute('aria-pressed', 'false');
    }
    storyEl.classList.remove('is-armed');
    bookArea.classList.add('is-solved');
    playSfx('done');
    launchConfetti();
    const center = stageCenterOf(storyEl);
    burst(center.x, center.y, 20, 210);
  }

  /* ---------- Answer Toggle ---------- */
  function showAnswer() {
    if (finishTimer !== null) {
      clearTimeout(finishTimer);
      finishTimer = null;
    }
    showing = true;
    btnAnswer.textContent = DATA.ui.hideAnswer;
    btnAnswer.setAttribute('aria-pressed', 'true');
    if (sel) {
      sel.el.classList.remove('is-sel');
      sel.el.setAttribute('aria-pressed', 'false');
    }
    storyEl.classList.remove('is-armed');
    targetWords.forEach((w) => {
      if (!w.classList.contains('is-done')) {
        w.style.setProperty('--hl-color', paletteOf(w.dataset.k).highlight);
        w.classList.add('is-ans');
      }
    });
    playSfx('answer');
  }

  btnAnswer.addEventListener('click', () => {
    initAudio();
    stopVoice();
    if (showing) {
      startStory(false);
    } else {
      showAnswer();
    }
  });

  /* ---------- Story Flow ---------- */
  function startStory(flip) {
    clearCelebrations();
    showing = false;
    solved = false;
    btnAnswer.textContent = DATA.ui.showAnswer;
    btnAnswer.setAttribute('aria-pressed', 'false');
    cur = order[idx];
    buildStory();
    buildPens();
    if (flip) {
      restartAnim(bookArea, 'is-flip');
      playSfx('page');
    }
  }

  btnNext.addEventListener('click', () => {
    initAudio();
    stopVoice();
    idx += 1;
    if (idx >= order.length) {
      order = makeOrder();
      idx = 0;
    }
    startStory(true);
  });

  /* ---------- Initialize UI Text ---------- */
  if (versionId && DATA.version) versionId.textContent = DATA.version;
  itextEl.textContent = DATA.ui.itext;
  btnAnswer.textContent = DATA.ui.showAnswer;
  btnNext.textContent = DATA.ui.next;

  /* ---------- Debug/QA helper ---------- */
  window.wg334Debug = {
    getState: () => ({
      id: cur ? cur.id : null,
      lv: cur ? cur.lv : null,
      idx,
      total: order.length,
      showing,
      solved,
      selectedK: sel ? sel.k : null,
      doneCount: targetWords.filter((w) => w.classList.contains('is-done')).length,
      targetCount: targetWords.length,
      penOrder: pens.map((p) => ({ k: p.k, l: p.mm.l, color: p.pal.id }))
    }),
    loadStory: (id) => {
      const found = DATA.stories.find((s) => s.id === id);
      if (!found) return false;
      order[idx] = found;
      cur = found;
      clearCelebrations();
      showing = false;
      solved = false;
      btnAnswer.textContent = DATA.ui.showAnswer;
      btnAnswer.setAttribute('aria-pressed', 'false');
      buildStory();
      buildPens();
      return true;
    },
    selectPen: (k) => {
      const p = pens.find((x) => x.k === Number(k));
      if (p) pickPen(p, p.el);
    },
    solveAll: () => {
      targetWords.forEach((w) => {
        const p = pens.find((x) => x.k === Number(w.dataset.k));
        if (p) {
          pickPen(p, p.el);
          w.style.setProperty('--hl-color', p.pal.highlight);
          w.classList.add('is-done');
        }
      });
      finishStory();
    },
    showAnswer
  };

  /* Start immediately on Level 1 (no Play button) */
  order = makeOrder();
  startStory(false);
}());
