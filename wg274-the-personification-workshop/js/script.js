/* ==========================================================================
   wg274 — The Personification Workshop (Grade 9–10 English)
   Vanilla JS controller with animated SVG scenes (zero fetch calls).
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  if (!DATA) return;

  const $ = (id) => document.getElementById(id);

  /* Elements */
  const stageEl = $('stage');
  const screenHome = $('screen-home');
  const hubCards = $('hub-cards');
  const levelShell = $('level-shell');
  const lvRibbon = $('lv-ribbon');
  const lvRibbonBg = $('lv-ribbon-bg');
  const lvRibbonNum = $('lv-ribbon-num');
  const lvTag = $('lv-tag');
  const lvName = $('lv-name');
  const lvBloom = $('lv-bloom');
  const lvItemCount = $('lv-item-count');
  const lvDots = $('lv-dots');
  const lvScore = $('lv-score');
  const lvItext = $('lv-itext');
  const l1View = $('l1-view');
  const l1Line = $('l1-line');
  const l1InlineMsg = $('l1-inline-msg');
  const l1Btns = $('l1-btns');
  const l1CheckBtn = $('l1-check-btn');
  const l1NoneBtn = $('l1-none-btn');
  const l1WrongBox = $('l1-wrong-box');
  const l1NextWrap = $('l1-next-wrap');
  const l1NextBtn = $('l1-next-btn');
  const l1Placeholder = $('l1-placeholder');
  const l1ResultCard = $('l1-result-card');
  const l1Verdict = $('l1-verdict');
  const l1Why = $('l1-why');
  const l1MetaNote = $('l1-meta-note');
  const l1SceneHost = $('l1-scene-host');

  const l2View = $('l2-view');
  const l2Title = $('l2-title');
  const l2Goal = $('l2-goal');
  const l2Sentence = $('l2-sentence');
  const l2Tray = $('l2-tray');
  const l2NextWrap = $('l2-next-wrap');
  const l2NextBtn = $('l2-next-btn');
  const l2SceneCard = $('l2-scene-card');
  const l2SceneHost = $('l2-scene-host');
  const l2CorrectPanel = $('l2-correct-panel');
  const l2Verdict = $('l2-verdict');
  const l2Pee = $('l2-pee');
  const l2Alts = $('l2-alts');
  const l2WrongBox = $('l2-wrong-box');
  const l2WrongText = $('l2-wrong-text');
  const l2HintBtn = $('l2-hint-btn');
  const l2HintText = $('l2-hint-text');

  const homeBtn = $('home-btn');
  const helpBtn = $('help-btn');
  const notebookBtn = $('notebook-btn');
  const notebookCount = $('notebook-count');

  const modalStage = $('modal-stage');
  const completeModal = $('complete-modal');
  const completeBadge = $('complete-badge');
  const completePoints = $('complete-points');
  const completeSummary = $('complete-summary');
  const completeTakeaway = $('complete-takeaway');
  const completeReplayBtn = $('complete-replay-btn');
  const completeNextBtn = $('complete-next-btn');
  const completeNbBtn = $('complete-nb-btn');

  const notebookModal = $('notebook-modal');
  const nbList = $('nb-list');
  const nbClose = $('nb-close');
  const nbOk = $('nb-ok');

  const helpModal = $('help-modal');
  const helpSteps = $('help-steps');
  const helpClose = $('help-close');
  const helpOk = $('help-ok');

  const TICK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CROSS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>';

  /* Helpers */
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rgb = (c) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const shuffle = (arr) => {
    const b = arr.slice();
    for (let i = b.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function verbOf(sub, id) {
    return sub.verbs.find((v) => v.id === id) || sub.verbs[0];
  }

  function hitsTargets(v, targets) {
    return Object.keys(targets).every((k) => {
      const range = targets[k];
      const val = v.v[Number(k)];
      return val >= range[0] && val <= range[1];
    });
  }

  /* ---------- Stage Scaling & Modal Backdrop Sync ---------- */
  function scaleStage() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty('--s', String(s));
  }
  window.addEventListener('resize', scaleStage);
  scaleStage();

  function syncModalBackdrop() {
    const anyOpen = modalStage && Array.from(modalStage.querySelectorAll('.modal')).some((el) => !el.hidden);
    document.body.classList.toggle('has-modal', Boolean(anyOpen));
  }
  if (modalStage && 'MutationObserver' in window) {
    new MutationObserver(syncModalBackdrop).observe(modalStage, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ['hidden']
    });
  }

  /* ---------- Lightweight WebAudio Feedback ---------- */
  let audioCtx = null;
  function getCtx() {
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
    try {
      const c = getCtx();
      if (!c) return;
      freqs.forEach((f, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const t0 = c.currentTime + idx * dur * 0.78;
        osc.type = type || 'sine';
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain).connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + dur + 0.03);
      });
    } catch (e) { /* ignore */ }
  }
  const playChime = () => playTone([587, 784], 0.16, 'sine');
  const playBuzz = () => playTone([220, 175], 0.18, 'triangle');
  const playComplete = () => playTone([523, 659, 784, 1047], 0.2, 'sine');

  /* ==========================================================================
     Animated SVG Scenes (ported verbatim from en_el_9_wg274.html)
     ========================================================================== */
  const FACES = {
    none: '',
    hush: "<path d='M45 48 q5 4 10 0 M65 48 q5 4 10 0' fill='none' stroke='#2E3158' stroke-width='2.4' stroke-linecap='round'/><circle cx='60' cy='60' r='2.8' fill='#2E3158'/>",
    sneak: "<circle cx='51' cy='48' r='4' fill='#fff' stroke='#2E3158' stroke-width='1.6'/><circle cx='72' cy='48' r='4' fill='#fff' stroke='#2E3158' stroke-width='1.6'/><circle cx='53' cy='48' r='2' fill='#2E3158'/><circle cx='74' cy='48' r='2' fill='#2E3158'/><path d='M52 60 q9 4 17 -3' fill='none' stroke='#2E3158' stroke-width='2.2' stroke-linecap='round'/>",
    cry: "<circle cx='50' cy='50' r='2.6' fill='#2E3158'/><circle cx='70' cy='50' r='2.6' fill='#2E3158'/><path d='M43 45 L55 41 M65 41 L77 45' stroke='#2E3158' stroke-width='2.2' stroke-linecap='round'/><path d='M52 64 q8 -7 16 0' fill='none' stroke='#2E3158' stroke-width='2.2' stroke-linecap='round'/><path d='M49 55 q-3 6 0 8 q3 -2 0 -8z M71 55 q-3 6 0 8 q3 -2 0 -8z' fill='#6FB6F2'/>",
    warm: "<path d='M45 49 q5 5 10 0 M65 49 q5 5 10 0' fill='none' stroke='#2E3158' stroke-width='2.4' stroke-linecap='round'/><path d='M52 59 q8 7 16 0' fill='none' stroke='#2E3158' stroke-width='2.4' stroke-linecap='round'/><circle cx='43' cy='58' r='4' fill='#F2A9A0' opacity='.75'/><circle cx='77' cy='58' r='4' fill='#F2A9A0' opacity='.75'/>",
    stern: "<circle cx='50' cy='49' r='2.6' fill='#2E3158'/><circle cx='70' cy='49' r='2.6' fill='#2E3158'/><path d='M43 41 L55 45 M65 45 L77 41' stroke='#2E3158' stroke-width='2.4' stroke-linecap='round'/><path d='M52 62 h16' stroke='#2E3158' stroke-width='2.4' stroke-linecap='round'/>",
    roar: "<circle cx='50' cy='49' r='2.6' fill='#2E3158'/><circle cx='70' cy='49' r='2.6' fill='#2E3158'/><path d='M43 41 L55 45 M65 45 L77 41' stroke='#2E3158' stroke-width='2.4' stroke-linecap='round'/><ellipse cx='60' cy='62' rx='7' ry='8' fill='#2E3158'/>",
    angry: "<circle cx='50' cy='49' r='2.6' fill='#2E3158'/><circle cx='70' cy='49' r='2.6' fill='#2E3158'/><path d='M43 40 L55 46 M65 46 L77 40' stroke='#2E3158' stroke-width='2.6' stroke-linecap='round'/><path d='M49 60 l4 6 l4 -6 l4 6 l4 -6 l4 6 l3 -6' fill='none' stroke='#2E3158' stroke-width='2.2' stroke-linejoin='round' stroke-linecap='round'/>",
    sulk: "<path d='M44 49 h12 M64 49 h12' stroke='#2E3158' stroke-width='2.4' stroke-linecap='round'/><circle cx='51' cy='52' r='2' fill='#2E3158'/><circle cx='71' cy='52' r='2' fill='#2E3158'/><path d='M52 63 q8 -5 16 0' fill='none' stroke='#2E3158' stroke-width='2.2' stroke-linecap='round'/>",
    hiss: "<path d='M44 48 l11 3 M76 48 l-11 3' stroke='#2E3158' stroke-width='2.6' stroke-linecap='round'/><path d='M50 61 q10 4 20 0' fill='none' stroke='#2E3158' stroke-width='2.2' stroke-linecap='round'/><path d='M55 62 l2 5 l2 -4 M63 63 l2 4 l2 -5' fill='#fff' stroke='#2E3158' stroke-width='1.2' stroke-linejoin='round'/>",
    smirk: "<path d='M44 47 L55 50 M65 50 L76 47' stroke='#2E3158' stroke-width='2.4' stroke-linecap='round'/><circle cx='50' cy='52' r='2.4' fill='#2E3158'/><circle cx='70' cy='52' r='2.4' fill='#2E3158'/><path d='M50 61 q12 8 22 -5' fill='none' stroke='#2E3158' stroke-width='2.4' stroke-linecap='round'/>",
    mock: "<path d='M45 50 q5 -6 10 0 M65 50 q5 -6 10 0' fill='none' stroke='#2E3158' stroke-width='2.4' stroke-linecap='round'/><path d='M48 58 q12 9 24 0z' fill='#2E3158'/><ellipse cx='60' cy='65' rx='4' ry='3.5' fill='#F08A9B'/>",
    lazy: "<path d='M44 50 q6 3 12 0 M64 50 q6 3 12 0' fill='none' stroke='#2E3158' stroke-width='2.4' stroke-linecap='round'/><path d='M53 60 q7 4 14 0' fill='none' stroke='#2E3158' stroke-width='2.2' stroke-linecap='round'/>"
  };

  const BLOB_BODY = "<g fill='#F7FBFF' stroke='#fff' stroke-width='2'><circle cx='60' cy='52' r='27'/><circle cx='38' cy='58' r='16'/><circle cx='84' cy='58' r='17'/><circle cx='50' cy='38' r='15'/><circle cx='72' cy='38' r='14'/></g><circle cx='60' cy='52' r='24' fill='#F7FBFF'/>";

  function waveD(y, amp) {
    let d = `M-160 ${y} q20 ${(-amp).toFixed(1)} 40 0`;
    for (let i = 0; i < 24; i += 1) d += ' t40 0';
    return d + ' V215 H-160 Z';
  }

  const HOUSE_FACE = {
    beamed: { lid: 0, pupil: 0, glow: 1, red: 0, brow: -2, door: 1, tilt: 0, anim: '' },
    dozed: { lid: 0.7, pupil: 0, glow: 0.5, red: 0, brow: 0, door: 0, tilt: 0, anim: '' },
    watched: { lid: 0.3, pupil: 1, glow: 0.18, red: 0, brow: 3.5, door: 0, tilt: 0, anim: '' },
    brooded: { lid: 0.45, pupil: 0, glow: 0.22, red: 0, brow: -3, door: 0, tilt: 0, anim: '' },
    sagged: { lid: 0.4, pupil: 0, glow: 0.1, red: 0, brow: -6, door: 0, tilt: 3, anim: '' },
    slumped: { lid: 0.4, pupil: 0, glow: 0.1, red: 0, brow: -6, door: 0, tilt: 3, anim: '' },
    groaned: { lid: 0.3, pupil: 0, glow: 0.3, red: 0, brow: -4, door: 0, tilt: 0, anim: 'creak' },
    glared: { lid: 0.5, pupil: 1, glow: 1, red: 1, brow: 7, door: 0, tilt: 0, anim: '' }
  };

  function seaSVG() {
    return "<svg id='scene' viewBox='-110 0 540 210' preserveAspectRatio='xMidYMid slice' role='img' aria-label='Animated sea harbour scene'>" +
      "<rect id='bg' x='-160' width='640' height='215' style='fill:rgb(190,226,245)'/>" +
      "<g><path d='M232 176 Q258 138 300 176Z' fill='#6A6F85'/><path d='M254 142 L259 88 L273 88 L278 142Z' fill='#F2F2F5'/><rect x='256' y='104' width='20' height='9' fill='#D9534F'/><rect x='254.5' y='122' width='23' height='9' fill='#D9534F'/><rect x='258' y='80' width='14' height='8' fill='#FFD76A'/><path d='M256 80 L265 70 L274 80Z' fill='#555B6E'/></g>" +
      "<g class='wvi' style='--k:1.5'><path id='w1' d='" + waveD(124, 6) + "' style='fill:rgb(64,150,196)'/></g>" +
      "<g class='boat'><path d='M126 126 L174 126 L164 142 L136 142Z' fill='#8A5A3C'/><line x1='150' y1='126' x2='150' y2='94' stroke='#4A3626' stroke-width='2.4'/><path d='M152 96 L152 122 L174 122Z' fill='#F7F2E6'/><path d='M148 100 L148 122 L130 122Z' fill='#EFE6D2'/></g>" +
      "<g class='wvi' style='--k:1.15'><path id='w2' d='" + waveD(138, 8) + "' style='fill:rgb(46,128,178)'/></g>" +
      "<g class='wvi' style='--k:.85'><path id='w3' d='" + waveD(156, 10) + "' style='fill:rgb(30,104,160)'/></g>" +
      "<g transform='translate(-2 34)'>" + BLOB_BODY + "<g id='face'></g></g>" +
      '</svg>';
  }

  function timeSVG() {
    let ticks = '';
    for (let i = 0; i < 12; i += 1) {
      ticks += `<line x1='130' y1='40' x2='130' y2='46' stroke='#2E3158' stroke-width='2.2' stroke-linecap='round' transform='rotate(${i * 30} 130 84)'/>`;
    }
    return "<svg id='scene' viewBox='-110 0 540 210' preserveAspectRatio='xMidYMid slice' role='img' aria-label='Animated wall clock scene'>" +
      "<rect id='bg' x='-160' width='640' height='215' style='fill:rgb(244,228,198)'/>" +
      "<rect id='shade' x='-160' width='640' height='215' fill='#0A0C24' opacity='0' style='transition:opacity .6s'/>" +
      "<rect id='floor' x='-160' y='170' width='640' height='45' style='fill:rgb(180,150,120)'/>" +
      "<rect x='-160' y='166' width='640' height='5' fill='rgba(0,0,0,.18)'/>" +
      "<rect id='winsky' x='234' y='38' width='60' height='80' rx='3' style='fill:rgb(255,228,150)'/><path d='M264 38 V118 M234 78 H294' stroke='#fff' stroke-width='3'/><rect x='231' y='35' width='66' height='86' rx='5' fill='none' stroke='#6B4F3A' stroke-width='5'/>" +
      "<g class='pend'><line x1='130' y1='140' x2='130' y2='172' stroke='#6B4F3A' stroke-width='2.4'/><circle cx='130' cy='176' r='8' fill='#C99B3C' stroke='#6B4F3A' stroke-width='2'/></g>" +
      "<circle cx='130' cy='84' r='56' fill='#6B4F3A'/><circle cx='130' cy='84' r='50' fill='#FBF7EA'/>" + ticks +
      "<g transform='translate(64 22.8) scale(1.1)'><g id='face'></g></g>" +
      "<line class='hand hh' x1='130' y1='84' x2='130' y2='58' stroke='#2E3158' stroke-width='4.5' stroke-linecap='round'/>" +
      "<line class='hand' x1='130' y1='84' x2='130' y2='44' stroke='#2E3158' stroke-width='3' stroke-linecap='round'/>" +
      "<circle cx='130' cy='84' r='4.5' fill='#2E3158'/>" +
      '</svg>';
  }

  function houseSVG() {
    return "<svg id='scene' viewBox='-110 0 540 210' preserveAspectRatio='xMidYMid slice' role='img' aria-label='Animated old house scene'>" +
      "<rect id='bg' x='-160' width='640' height='215' style='fill:rgb(250,224,190)'/>" +
      "<circle id='moon' class='fade' cx='286' cy='44' r='16' fill='#F4EBC0' style='opacity:0'/>" +
      "<path id='ground' d='M-160 170 Q0 160 160 169 T480 166 L480 215 L-160 215Z' style='fill:rgb(124,176,110)'/>" +
      "<g id='trees' stroke-linecap='round' fill='none' stroke-width='4' style='stroke:rgb(90,70,60)'><path d='M36 176 V120 M36 140 L18 120 M36 130 L54 112'/><path d='M288 176 V126 M288 146 L304 128 M288 138 L272 122'/></g>" +
      "<g id='house' class='house'>" +
      "<rect id='wall' x='96' y='80' width='128' height='94' style='fill:rgb(231,208,170)'/>" +
      "<rect id='chim' x='196' y='40' width='16' height='34' style='fill:rgb(140,90,80)'/>" +
      "<path id='roof' d='M84 84 L160 30 L236 84Z' style='fill:rgb(168,84,70)'/>" +
      "<rect id='wl' class='fade' x='111' y='95' width='34' height='34' rx='4' style='fill:rgb(255,214,120)'/>" +
      "<rect id='wr' class='fade' x='175' y='95' width='34' height='34' rx='4' style='fill:rgb(255,214,120)'/>" +
      "<circle id='pl' class='pup' cx='128' cy='113' r='6' fill='#1B1530' style='opacity:0'/><circle id='pr' class='pup' cx='192' cy='113' r='6' fill='#1B1530' style='opacity:0'/>" +
      "<rect id='ll' class='lid fade' x='111' y='95' width='34' height='34' rx='4' style='fill:rgb(231,208,170);transform:scaleY(0)'/><rect id='lr' class='lid fade' x='175' y='95' width='34' height='34' rx='4' style='fill:rgb(231,208,170);transform:scaleY(0)'/>" +
      "<path d='M128 95 V129 M111 112 H145 M192 95 V129 M175 112 H209' stroke='rgba(60,40,30,.55)' stroke-width='2'/>" +
      "<line id='bl' class='brow' x1='108' y1='88' x2='148' y2='88' stroke='#2A1B1B' stroke-width='4' stroke-linecap='round' style='opacity:0'/><line id='br' class='brow' x1='172' y1='88' x2='212' y2='88' stroke='#2A1B1B' stroke-width='4' stroke-linecap='round' style='opacity:0'/>" +
      "<path id='door' class='fade' d='M148 174 V152 a12 12 0 0 1 24 0 V174Z' style='fill:rgb(88,60,46)'/><circle cx='167' cy='163' r='1.9' fill='#C99B3C'/>" +
      '</g></svg>';
  }

  function renderScene(host, subId, verb) {
    if (!host) return;
    const svg = subId === 'sea' ? seaSVG() : subId === 'time' ? timeSVG() : houseSVG();
    host.innerHTML = svg;
    const sc = host.querySelector('#scene');
    if (!sc) return;

    const p = (sel, col) => {
      const el = host.querySelector(sel);
      if (el) el.style.fill = rgb(col);
    };

    if (subId === 'sea') {
      const m = verb.v[0] / 100;
      const sy = verb.v[3] / 100;
      const e = verb.v[2];
      let sky = mix([190, 226, 245], [45, 47, 90], m);
      sky = mix(sky, [150, 163, 190], sy * 0.6 * (1 - m * 0.5));
      p('#bg', sky);
      p('#w1', mix([64, 150, 196], [24, 48, 92], m));
      p('#w2', mix([46, 128, 178], [18, 38, 78], m));
      p('#w3', mix([30, 104, 160], [12, 28, 62], m));
      host.querySelector('#w1').setAttribute('d', waveD(124, 4 + e * 0.22));
      host.querySelector('#w2').setAttribute('d', waveD(138, 5 + e * 0.26));
      host.querySelector('#w3').setAttribute('d', waveD(156, 6 + e * 0.3));
      sc.style.setProperty('--wd', Math.max(1.6, 8 - e * 0.07).toFixed(2) + 's');
      sc.style.setProperty('--ba', (1.5 + e * 0.12).toFixed(1));
      sc.style.setProperty('--bd', Math.max(1.3, 3.4 - e * 0.022).toFixed(2) + 's');
      const face = host.querySelector('#face');
      if (face) face.innerHTML = FACES[verb.face] || '';
    } else if (subId === 'time') {
      const m = verb.v[0] / 100;
      const pace = verb.v[2];
      const h = verb.v[3] / 100;
      const wall = mix([244, 228, 198], [52, 58, 92], m);
      p('#bg', wall);
      p('#floor', mix(wall, [40, 30, 30], 0.35));
      p('#winsky', mix([255, 228, 150], [24, 28, 64], m));
      host.querySelector('#shade').setAttribute('opacity', (h * 0.34).toFixed(2));
      sc.style.setProperty('--md', clamp(26 - pace * 0.245, 1.4, 26).toFixed(2) + 's');
      sc.style.setProperty('--pd', clamp(3.4 - pace * 0.024, 0.9, 3.4).toFixed(2) + 's');
      sc.style.setProperty('--pa', (5 + pace * 0.07).toFixed(1));
      const face = host.querySelector('#face');
      if (face) face.innerHTML = FACES[verb.face] || '';
    } else if (subId === 'house') {
      const m = verb.v[0] / 100;
      const sy = verb.v[3] / 100;
      let sky = mix([250, 224, 190], [38, 34, 72], m);
      sky = mix(sky, [140, 150, 175], sy * 0.5 * (1 - m * 0.5));
      p('#bg', sky);
      p('#ground', mix([124, 176, 110], [30, 48, 40], m));
      const wall = mix([231, 208, 170], [104, 98, 120], m);
      p('#wall', wall);
      p('#roof', mix([168, 84, 70], [58, 46, 68], m));
      p('#chim', mix([140, 90, 80], [50, 42, 60], m));
      host.querySelector('#trees').style.stroke = rgb(mix([90, 70, 60], [30, 24, 34], m));
      host.querySelector('#moon').style.opacity = clamp((m * 100 - 50) / 50, 0, 1);
      const hp = HOUSE_FACE[verb.id];
      if (hp) {
        const dark = [58, 52, 86];
        const warm = [255, 214, 120];
        const red = [232, 80, 70];
        const glow = mix(dark, hp.red ? red : warm, hp.glow);
        p('#wl', glow);
        p('#wr', glow);
        host.querySelector('#pl').style.opacity = hp.pupil;
        host.querySelector('#pr').style.opacity = hp.pupil;
        p('#ll', wall);
        p('#lr', wall);
        host.querySelector('#ll').style.transform = `scaleY(${hp.lid})`;
        host.querySelector('#lr').style.transform = `scaleY(${hp.lid})`;
        const bl = host.querySelector('#bl');
        const br = host.querySelector('#br');
        if (hp.brow === null) {
          bl.style.opacity = 0;
          br.style.opacity = 0;
        } else {
          bl.style.opacity = 0.85;
          br.style.opacity = 0.85;
          bl.setAttribute('y1', 88 - hp.brow);
          bl.setAttribute('y2', 88 + hp.brow);
          br.setAttribute('y1', 88 + hp.brow);
          br.setAttribute('y2', 88 - hp.brow);
        }
        p('#door', hp.door ? warm : [88, 60, 46]);
        const hEl = host.querySelector('#house');
        hEl.classList.remove('creak', 'shake');
        if (hp.anim) hEl.classList.add(hp.anim);
        hEl.style.setProperty('--tilt', hp.tilt);
      }
    }
  }

  /* ---------- State ---------- */
  const state = {
    screen: 'home',
    lv: 1,
    idx: 0,
    order: [],
    score: { 1: 0, 2: 0 },
    done: { 1: 0, 2: 0 },
    first1: 0,
    notebook: [],
    itemState: null
  };

  let lastFocus = null;

  function updateNotebookBtn() {
    const n = state.notebook.length;
    notebookBtn.hidden = n === 0;
    notebookCount.textContent = String(n);
  }

  function updateLevelChrome() {
    const L = DATA.levels[state.lv - 1];
    lvRibbon.dataset.lv = String(L.id);
    if (lvRibbonBg) lvRibbonBg.src = `assets/svg/ribbon-${L.id}.svg`;
    if (lvRibbonNum) lvRibbonNum.textContent = String(L.id);
    lvTag.textContent = L.tag;
    lvName.textContent = L.name;
    lvBloom.textContent = L.bloom;
    lvItext.innerHTML = L.iTextHtml;
    lvItemCount.textContent = `Item ${Math.min(state.idx + 1, L.n)} of ${L.n}`;
    lvScore.textContent = `Score ${state.score[L.id]}`;

    lvDots.setAttribute('aria-valuemin', '0');
    lvDots.setAttribute('aria-valuemax', String(L.n));
    lvDots.setAttribute('aria-valuenow', String(state.done[L.id]));
    lvDots.innerHTML = '';
    for (let i = 0; i < L.n; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'lv-dot' + (i < state.done[L.id] ? ' is-done' : i === state.idx ? ' is-cur' : '');
      lvDots.appendChild(dot);
    }
  }

  /* ---------- Hub ---------- */
  function renderHub() {
    state.screen = 'home';
    stageEl.classList.remove('in-level');
    screenHome.hidden = false;
    levelShell.hidden = true;
    homeBtn.hidden = true;
    closeAllModals();

    hubCards.innerHTML = '';
    DATA.levels.forEach((L) => {
      const d = state.done[L.id];
      const status = d === 0 ? '' : (d >= L.n ? `Complete ✓ · ${state.score[L.id]} pts` : `${d} of ${L.n} done`);
      const icon = L.id === 1 ? 'assets/svg/icon-identify.svg' : 'assets/svg/icon-swap.svg';
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'hub-card';
      card.dataset.lv = String(L.id);
      card.innerHTML =
        `<span class="card-ribbon" aria-hidden="true"><img class="ribbon-bg" src="assets/svg/ribbon-${L.id}.svg" alt="" draggable="false"><span class="ribbon-num">${L.id}</span></span>` +
        `<span class="hub-badge">${L.tag}</span>` +
        `<div class="hub-title-row"><h2 class="hub-title">${L.name}</h2><img class="hub-icon" src="${icon}" alt="" aria-hidden="true"></div>` +
        `<p class="hub-blurb">${L.bloom}.<br>${L.shortBlurb}</p>` +
        `<span class="hub-status">${status}</span>` +
        `<span class="hub-start-pill">${d >= L.n ? 'Replay' : 'Start'}</span>`;
      card.addEventListener('click', () => startLevel(L.id));
      hubCards.appendChild(card);
    });

    updateNotebookBtn();
  }

  function startLevel(lv) {
    closeAllModals();
    state.screen = 'level';
    state.lv = lv;
    state.idx = 0;
    state.score[lv] = 0;
    state.done[lv] = 0;
    if (lv === 1) {
      state.first1 = 0;
      state.order = shuffle(DATA.l1.map((_, i) => i));
    } else {
      state.notebook = [];
      state.order = DATA.l2.map((_, i) => i);
    }
    stageEl.classList.add('in-level');
    screenHome.hidden = true;
    levelShell.hidden = false;
    homeBtn.hidden = false;
    l1View.hidden = lv !== 1;
    l2View.hidden = lv !== 2;
    updateNotebookBtn();
    renderItem();
  }

  function renderItem() {
    updateLevelChrome();
    if (state.lv === 1) renderL1Item();
    else renderL2Item();
  }

  /* ==========================================================================
     LEVEL 1 — Identify
     ========================================================================== */
  function parseTokens(text) {
    const parts = text.split(/(\[\[.*?\]\]|\{\{.*?\}\})/);
    const toks = [];
    parts.forEach((p) => {
      if (!p) return;
      let kind = 0;
      let inner = p;
      if (p.startsWith('[[')) { kind = 1; inner = p.slice(2, -2); }
      else if (p.startsWith('{{')) { kind = 2; inner = p.slice(2, -2); }
      inner.split(/\s+/).forEach((w) => { if (w) toks.push({ t: w, k: kind }); });
    });
    return toks;
  }

  function renderL1Item() {
    const item = DATA.l1[state.order[state.idx]];
    state.itemState = { item, tokens: parseTokens(item.text), sel: {}, attempts: 0, answered: false };

    l1InlineMsg.hidden = true;
    l1InlineMsg.textContent = '';
    l1WrongBox.hidden = true;
    l1Btns.hidden = false;
    l1NextWrap.hidden = true;
    l1Placeholder.hidden = false;
    l1ResultCard.hidden = true;
    l1SceneHost.hidden = true;
    l1SceneHost.innerHTML = '';

    drawL1Tokens();
  }

  function drawL1Tokens() {
    const it = state.itemState;
    l1Line.innerHTML = '';
    it.tokens.forEach((tok, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tok';
      btn.textContent = tok.t;
      btn.disabled = it.answered;
      btn.setAttribute('aria-pressed', String(Boolean(it.sel[i])));
      if (it.answered) {
        if (it.item.type === 'pers' && tok.k > 0) btn.classList.add('is-key');
        else if (it.sel[i]) btn.classList.add('is-wrong');
      }
      btn.addEventListener('click', () => {
        if (it.answered) return;
        if (it.sel[i]) delete it.sel[i];
        else it.sel[i] = true;
        l1InlineMsg.hidden = true;
        drawL1Tokens();
      });
      l1Line.appendChild(btn);
    });
  }

  function checkL1(choice) {
    const it = state.itemState;
    if (!it || it.answered) return;
    const item = it.item;
    const selectedIdx = Object.keys(it.sel).map(Number);

    if (choice === 'check' && selectedIdx.length === 0) {
      l1InlineMsg.textContent = 'Tap the phrase first, or choose “No personification here”.';
      l1InlineMsg.hidden = false;
      return;
    }

    let ok = false;
    let hint = '';
    if (item.type === 'none') {
      ok = choice === 'none';
      if (!ok) hint = 'Look at who is acting. If it’s a person, it isn’t personification.';
    } else if (choice === 'none') {
      hint = 'Look again: is something non-human doing something a person does?';
    } else {
      const missing = it.tokens.some((t, i) => t.k === 1 && !it.sel[i]);
      const extra = selectedIdx.some((i) => it.tokens[i].k === 0);
      ok = !missing && !extra;
      if (extra) hint = 'That includes words outside the personified phrase. Choose just the human action: the verb and what goes with it.';
      else if (missing) hint = 'Which verb is a human action being done by something that isn’t human?';
    }

    it.attempts += 1;
    if (ok) {
      if (it.attempts === 1) state.first1 += 1;
      finishL1(true, it.attempts === 1 ? 10 : 5);
    } else if (it.attempts >= 2) {
      finishL1(false, 0);
    } else {
      playBuzz();
      it.sel = {};
      drawL1Tokens();
      l1WrongBox.innerHTML = `<strong>Not quite.</strong> ${esc(hint)} <strong>Try once more.</strong>`;
      l1WrongBox.hidden = false;
    }
  }

  function finishL1(ok, pts) {
    const it = state.itemState;
    const item = it.item;
    it.answered = true;
    state.score[1] += pts;
    state.done[1] += 1;
    if (ok) playChime();
    else playBuzz();

    l1Btns.hidden = true;
    l1WrongBox.hidden = true;
    l1InlineMsg.hidden = true;
    drawL1Tokens();

    l1Placeholder.hidden = true;
    l1ResultCard.hidden = false;
    l1Verdict.className = 'verdict-row ' + (ok ? 'is-good' : 'is-bad');
    l1Verdict.innerHTML = `<span class="verdict-icon">${ok ? TICK_SVG : CROSS_SVG}</span><span>${ok ? `Correct. +${pts} points` : 'Not this time. Here is the answer.'}</span>`;
    l1Why.textContent = item.why;

    if (item.sub) {
      const sub = DATA.subjects[item.sub];
      const verb = verbOf(sub, item.verb);
      l1MetaNote.innerHTML = `Human action: <strong>“${esc(verb.w)}”</strong>. Tone: <strong>${esc(verb.tone)}</strong>. Here is what that verb does to the scene:`;
      l1MetaNote.hidden = false;
      l1SceneHost.hidden = false;
      renderScene(l1SceneHost, item.sub, verb);
    } else {
      l1MetaNote.hidden = true;
      l1SceneHost.hidden = true;
      l1SceneHost.innerHTML = '';
    }

    l1NextBtn.textContent = state.idx === DATA.l1.length - 1 ? 'See my results' : 'Next line';
    l1NextWrap.hidden = false;
    updateLevelChrome();
  }

  /* ==========================================================================
     LEVEL 2 — Swap to fit
     ========================================================================== */
  function peeHtml(sub, verb, purpose, frame) {
    return (
      `<p><strong>Point.</strong> The writer personifies ${esc(sub.thing)} to ${esc(purpose)}.</p>` +
      `<p><strong>Evidence.</strong> “${esc(sub.lead)} ${esc(verb.w)}${esc(frame)}”</p>` +
      `<p><strong>Effect.</strong> The verb “${esc(verb.w)}” is a human action: ${esc(verb.act)}, so ${esc(verb.effect)}. The tone is ${esc(verb.tone)}, and the verb has a ${esc(verb.con)} connotation.</p>`
    );
  }

  function renderL2Item() {
    const item = DATA.l2[state.order[state.idx]];
    const sub = DATA.subjects[item.sub];
    state.itemState = {
      item,
      sub,
      tray: shuffle(item.tray),
      slot: item.draft,
      attempts: 0,
      hintShown: false,
      solved: false,
      pts: 0
    };

    l2Title.textContent = item.title;
    l2Goal.textContent = item.goal;
    l2CorrectPanel.hidden = true;
    l2WrongBox.hidden = true;
    l2HintText.hidden = true;
    l2HintBtn.hidden = false;
    l2NextWrap.hidden = true;
    l2SceneCard.classList.remove('has-result');

    updateL2Board(false);
  }

  function updateL2Board(popSlot) {
    const it = state.itemState;
    const verb = verbOf(it.sub, it.slot);
    l2Sentence.innerHTML = `${esc(it.sub.lead)} <span class="verb-slot${popSlot ? ' is-pop' : ''}">${esc(verb.w)}</span>${esc(it.item.frame)}`;

    l2Tray.innerHTML = '';
    it.tray.forEach((vid, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'verb-card';
      btn.textContent = verbOf(it.sub, vid).w;
      btn.disabled = it.solved;
      btn.addEventListener('click', () => swapVerb(i));
      l2Tray.appendChild(btn);
    });

    renderScene(l2SceneHost, it.item.sub, verb);
  }

  function swapVerb(trayIdx) {
    const it = state.itemState;
    if (!it || it.solved) return;

    const tmp = it.tray[trayIdx];
    it.tray[trayIdx] = it.slot;
    it.slot = tmp;
    it.attempts += 1;

    const verb = verbOf(it.sub, it.slot);
    const ok = hitsTargets(verb, it.item.targets);
    updateL2Board(true);

    if (ok) {
      const base = it.attempts === 1 ? 10 : (it.attempts === 2 ? 6 : 3);
      const pts = Math.max(1, base - (it.hintShown ? 2 : 0));
      it.solved = true;
      it.pts = pts;
      state.score[2] += pts;
      state.done[2] += 1;
      state.notebook.push({
        sub: it.item.sub,
        verb: verb.id,
        title: it.item.title,
        purpose: it.item.purpose,
        frame: it.item.frame
      });
      playChime();
      updateNotebookBtn();

      l2WrongBox.hidden = true;
      l2SceneCard.classList.add('has-result');
      l2CorrectPanel.hidden = false;
      l2Verdict.className = 'verdict-row verdict-compact is-good';
      l2Verdict.innerHTML = `<span class="verdict-icon">${TICK_SVG}</span><span>Correct. +${pts} ${pts === 1 ? 'point' : 'points'}</span>`;
      l2Pee.innerHTML = peeHtml(it.sub, verb, it.item.purpose, it.item.frame);

      const pool = [it.slot].concat(it.tray);
      const alts = pool
        .filter((id) => id !== it.slot && hitsTargets(verbOf(it.sub, id), it.item.targets))
        .map((id) => `“${verbOf(it.sub, id).w}”`);
      l2Alts.textContent = alts.length
        ? `Other verbs that would also work: ${alts.join(', ')}.`
        : `Only “${verb.w}” fits every requirement, so the exact action really matters.`;

      l2NextBtn.textContent = state.idx === DATA.l2.length - 1 ? 'See my results' : 'Next';
      l2NextWrap.hidden = false;
      updateL2Board(false);
      updateLevelChrome();
    } else {
      playBuzz();
      l2CorrectPanel.hidden = true;
      l2SceneCard.classList.remove('has-result');
      l2WrongText.innerHTML = `<strong>Not quite.</strong> “${esc(verb.w)}” is a human action: ${esc(verb.act)}, so ${esc(verb.effect)}. That isn’t what this brief asks for. Swap in another verb.`;
      l2WrongBox.hidden = false;
      if (it.hintShown) {
        l2HintBtn.hidden = true;
        l2HintText.hidden = false;
      } else {
        l2HintBtn.hidden = false;
        l2HintText.hidden = true;
      }
    }
  }

  function showHint() {
    const it = state.itemState;
    if (!it || it.solved) return;
    it.hintShown = true;
    l2HintBtn.hidden = true;
    l2HintText.innerHTML = `<strong>Hint.</strong> ${esc(it.item.hint)}`;
    l2HintText.hidden = false;
  }

  function nextItem() {
    const L = DATA.levels[state.lv - 1];
    if (state.idx < L.n - 1) {
      state.idx += 1;
      renderItem();
    } else {
      openCompleteModal();
    }
  }

  /* ==========================================================================
     Modals (Level Complete, Analysis Notebook, Help)
     ========================================================================== */
  function closeAllModals() {
    completeModal.hidden = true;
    notebookModal.hidden = true;
    helpModal.hidden = true;
    syncModalBackdrop();
  }

  function openCompleteModal() {
    const L = DATA.levels[state.lv - 1];
    const nextL = DATA.levels[state.lv];
    playComplete();

    completeBadge.textContent = `Level ${L.id} · ${L.tag} — ${L.name} complete`;
    completePoints.textContent = String(state.score[L.id]);
    completeSummary.textContent = L.id === 1
      ? `You found the personified phrase on your first try in ${state.first1} of ${L.n} lines.`
      : `You matched all ${L.n} briefs by swapping in the right verb, and each one wrote a paragraph in your notebook.`;
    completeTakeaway.textContent = L.takeaway;

    completeReplayBtn.onclick = () => startLevel(L.id);
    if (nextL) {
      completeNextBtn.textContent = `Go to Level ${nextL.id}: ${nextL.name}`;
      completeNextBtn.onclick = () => startLevel(nextL.id);
    } else {
      completeNextBtn.textContent = 'Back to all levels';
      completeNextBtn.onclick = renderHub;
    }

    completeNbBtn.hidden = state.notebook.length === 0;
    completeNbBtn.onclick = openNotebook;

    closeAllModals();
    completeModal.hidden = false;
    syncModalBackdrop();
    completeNextBtn.focus();
  }

  function openNotebook() {
    lastFocus = document.activeElement;
    nbList.innerHTML = '';
    if (!state.notebook.length) {
      nbList.innerHTML = '<p style="font-size:22px;color:#556368;">No paragraphs yet. Lock in verbs in Level 2 to populate your notebook.</p>';
    } else {
      state.notebook.forEach((entry) => {
        const sub = DATA.subjects[entry.sub];
        const verb = verbOf(sub, entry.verb);
        const div = document.createElement('div');
        div.className = 'nb-entry';
        div.innerHTML = `<h4>Level 2 · ${esc(sub.name)}: ${esc(entry.title)}</h4>` + peeHtml(sub, verb, entry.purpose, entry.frame);
        nbList.appendChild(div);
      });
    }
    closeAllModals();
    notebookModal.hidden = false;
    syncModalBackdrop();
    nbOk.focus();
  }

  function openHelp() {
    lastFocus = document.activeElement;
    helpSteps.innerHTML = DATA.helpSteps.map((s) => `<li>${esc(s)}</li>`).join('');
    closeAllModals();
    helpModal.hidden = false;
    syncModalBackdrop();
    helpOk.focus();
  }

  function closeModalWithFocus(modalEl) {
    modalEl.hidden = true;
    syncModalBackdrop();
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  /* ---------- Event Wiring ---------- */
  homeBtn.addEventListener('click', renderHub);
  helpBtn.addEventListener('click', openHelp);
  notebookBtn.addEventListener('click', openNotebook);
  l1CheckBtn.addEventListener('click', () => checkL1('check'));
  l1NoneBtn.addEventListener('click', () => checkL1('none'));
  l1NextBtn.addEventListener('click', nextItem);
  l2NextBtn.addEventListener('click', nextItem);
  l2HintBtn.addEventListener('click', showHint);

  nbClose.addEventListener('click', () => closeModalWithFocus(notebookModal));
  nbOk.addEventListener('click', () => closeModalWithFocus(notebookModal));
  helpClose.addEventListener('click', () => closeModalWithFocus(helpModal));
  helpOk.addEventListener('click', () => closeModalWithFocus(helpModal));

  modalStage.addEventListener('click', (e) => {
    if (e.target === modalStage) {
      if (!helpModal.hidden) closeModalWithFocus(helpModal);
      else if (!notebookModal.hidden) closeModalWithFocus(notebookModal);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!helpModal.hidden) closeModalWithFocus(helpModal);
      else if (!notebookModal.hidden) closeModalWithFocus(notebookModal);
    }
  });

  /* ---------- Lightweight QA Hook ---------- */
  window.wg274Debug = {
    home: renderHub,
    startL1: (itemIdx = 0) => {
      startLevel(1);
      state.order = DATA.l1.map((_, i) => i);
      state.idx = itemIdx;
      renderItem();
    },
    l1Wrong: () => {
      window.wg274Debug.startL1(0);
      state.itemState.sel = { 0: true };
      checkL1('check');
    },
    l1CorrectPers: () => {
      window.wg274Debug.startL1(0);
      state.itemState.sel = { 2: true };
      checkL1('check');
    },
    l1CorrectNone: () => {
      window.wg274Debug.startL1(3);
      checkL1('none');
    },
    l1Complete: () => {
      state.lv = 1;
      state.first1 = 7;
      state.score[1] = 80;
      state.done[1] = 9;
      openCompleteModal();
    },
    startL2: (itemIdx = 2) => {
      startLevel(2);
      state.idx = itemIdx;
      renderItem();
    },
    l2WrongHint: () => {
      window.wg274Debug.startL2(2);
      const creptIdx = state.itemState.tray.indexOf('crept');
      if (creptIdx >= 0) swapVerb(creptIdx);
      showHint();
    },
    l2CorrectSea: () => {
      window.wg274Debug.startL2(0);
      const mIdx = state.itemState.tray.indexOf('murmured');
      if (mIdx >= 0) swapVerb(mIdx);
    },
    l2HouseGlared: () => {
      window.wg274Debug.startL2(5);
    },
    l2Complete: () => {
      state.lv = 2;
      state.score[2] = 54;
      state.done[2] = 6;
      state.notebook = [
        { sub: 'sea', verb: 'murmured', title: 'A bedtime poem', purpose: 'make the sea feel soothing and safe', frame: ' at the shore.' },
        { sub: 'time', verb: 'dawdled', title: 'A memoir of a happy childhood', purpose: 'make time feel kind and unhurried', frame: ' through the long afternoon.' },
        { sub: 'house', verb: 'sagged', title: 'A poem about an abandoned home', purpose: 'make us feel sorry for the abandoned house', frame: ' on the hill.' }
      ];
      updateNotebookBtn();
      openCompleteModal();
    },
    openNotebook: () => {
      state.notebook = [
        { sub: 'sea', verb: 'murmured', title: 'A bedtime poem', purpose: 'make the sea feel soothing and safe', frame: ' at the shore.' },
        { sub: 'time', verb: 'dawdled', title: 'A memoir of a happy childhood', purpose: 'make time feel kind and unhurried', frame: ' through the long afternoon.' },
        { sub: 'house', verb: 'sagged', title: 'A poem about an abandoned home', purpose: 'make us feel sorry for the abandoned house', frame: ' on the hill.' }
      ];
      updateNotebookBtn();
      openNotebook();
    },
    openHelp
  };

  /* Initialize */
  renderHub();
}());
