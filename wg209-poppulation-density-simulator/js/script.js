'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WG209_DATA;
  const SPECIES = DATA.species;
  const CTRLS = ['I', 'B', 'D', 'E'];
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const $ = (id) => document.getElementById(id);

  /* ========================================================================
     RESPONSIVE 1920x1080 STAGE SCALING (--s)
     ======================================================================== */
  const fitStage = () => {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty('--s', String(s));
    const outer = $('outer');
    outer.style.width = Math.round(1920 * s) + 'px';
    outer.style.height = Math.round(1080 * s) + 'px';
  };
  fitStage();
  window.addEventListener('resize', fitStage);

  /* ========================================================================
     SPINNER BUTTON SVG SPRITE BUILDER (XD Group 84 & Group 85)
     ======================================================================== */
  const makeSpinnerBtn = (ctrl, dir) => {
    const isUp = dir === 'up';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `spinner-btn spinner-btn--${dir}`;
    btn.setAttribute('data-ctrl', ctrl);
    btn.setAttribute('data-dir', dir);
    btn.setAttribute('aria-label', `${isUp ? 'Increase' : 'Decrease'} ${ctrl}`);

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 31 31');
    svg.setAttribute('aria-hidden', 'true');

    const outerBg = document.createElementNS(SVG_NS, 'rect');
    outerBg.setAttribute('x', '0');
    outerBg.setAttribute('y', '0');
    outerBg.setAttribute('width', '31');
    outerBg.setAttribute('height', '31');
    outerBg.setAttribute('rx', '2');
    outerBg.setAttribute('fill', '#676767');

    const lightBevel = document.createElementNS(SVG_NS, 'rect');
    lightBevel.setAttribute('x', '1');
    lightBevel.setAttribute('y', '1');
    lightBevel.setAttribute('width', '29');
    lightBevel.setAttribute('height', '29');
    lightBevel.setAttribute('rx', '1.5');
    lightBevel.setAttribute('fill', '#e8ede4');

    const darkTri = document.createElementNS(SVG_NS, 'path');
    darkTri.setAttribute('d', 'M 29.5 1.5 L 29.5 29.5 L 1.5 29.5 Z');
    darkTri.setAttribute('fill', '#abacac');

    const face = document.createElementNS(SVG_NS, 'rect');
    face.setAttribute('x', '3.5');
    face.setAttribute('y', '3.5');
    face.setAttribute('width', '24');
    face.setAttribute('height', '24');
    face.setAttribute('rx', '1');
    face.setAttribute('fill', '#d3d5d5');

    const chevron = document.createElementNS(SVG_NS, 'polygon');
    chevron.setAttribute('fill', '#a5a5a5');
    chevron.setAttribute('points', isUp ? '6,19 15.5,9.5 25,19' : '6,12 25,12 15.5,21.5');

    svg.append(outerBg, lightBevel, darkTri, face, chevron);
    btn.appendChild(svg);
    return btn;
  };

  document.querySelectorAll('.numbox').forEach((wrap) => {
    const ctrl = wrap.getAttribute('data-ctrl');
    wrap.append(makeSpinnerBtn(ctrl, 'up'), makeSpinnerBtn(ctrl, 'down'));
  });

  /* ========================================================================
     STATE
     ======================================================================== */
  const initIdx = Math.max(
    0,
    SPECIES.findIndex((s) => s.name.toLowerCase() === DATA.initialSpeciesName.toLowerCase())
  );
  let speciesIndex = initIdx;

  const createInitialState = (sp) => ({
    species: sp,
    N: sp.N,
    B: 0,
    I: 0,
    D: 0,
    E: 0,
    round: 0,
    step: 1,
    history: [{ round: 0, N: sp.N }]
  });

  let state = createInitialState(SPECIES[speciesIndex]);
  const filled = { B: false, I: false, D: false, E: false };
  let calculating = false;

  const els = {
    speciesPill: $('speciesPill'),
    equationRow: $('equationRow'),
    nLabelSpecies: $('nLabelSpecies'),
    nValue: $('nValue'),
    calcFeedback: $('calcFeedback'),
    calcBtn: $('calcBtn'),
    calcBtnYear: $('calcBtnYear'),
    resetBtn: $('resetBtn'),
    coachText: $('coachText'),
    popChart: $('popChart'),
    historyList: $('historyList'),
    insightsBtn: $('insightsBtn'),
    insightsOverlay: $('insightsOverlay'),
    insightsPanel: $('insightsPanel'),
    insightsClose: $('insightsClose'),
    insightList: $('insightList'),
    inputs: {
      B: $('valB'),
      I: $('valI'),
      D: $('valD'),
      E: $('valE')
    }
  };

  /* ========================================================================
     RENDERING
     ======================================================================== */
  const formatSpeciesBadge = (name) => name.charAt(0).toUpperCase() + name.slice(1);

  const renderSpeciesUI = (sp) => {
    els.speciesPill.textContent = formatSpeciesBadge(sp.name);
    els.nLabelSpecies.textContent = sp.name;
    // Slightly reduce label/value font sizes for very long names or large numbers
    const nLabelEl = $('nLabel');
    nLabelEl.style.fontSize = sp.name.length > 20 ? '22px' : '26px';
  };

  const renderNValue = (val) => {
    els.nValue.textContent = String(val);
    const digits = String(val).length;
    els.nValue.style.fontSize = digits > 5 ? '40px' : '50px';
  };

  const renderEquation = (resultStr) => {
    const curY = state.round;
    const nextY = state.round + 1;
    els.equationRow.innerHTML =
      `N<sub>Y${nextY}</sub> = ${state.N} (N<sub>Y${curY}</sub>) + ` +
      `( ${state.B} (B) + ${state.I} (I) ) \u2212 ( ${state.D} (D) + ${state.E} (E) ) = ${resultStr}`;
  };

  const renderCoach = (step) => {
    state.step = step;
    if (step === 1) {
      els.coachText.innerHTML =
        `Calculate new <strong>population density</strong> of <strong>${state.species.name}</strong> by typing a number in each of the four boxes: how many are born, arrive, die, or leave this year.`;
    } else if (step === 2) {
      const nextY = state.round + 1;
      els.coachText.innerHTML =
        `Tap \u201c<strong>Calculate N<sub>Y${nextY}</sub></strong>\u201d to see the new population density, and watch the arrows show where each number goes.`;
    } else {
      els.coachText.textContent =
        'Change the numbers and repeat, for as many years as you like \u2014 watch the graph to see whether the population is growing, shrinking, or staying stable.';
    }
  };

  const renderHistory = () => {
    els.historyList.innerHTML = '';
    state.history.forEach((h) => {
      const row = document.createElement('div');
      if (h.round === 0) {
        row.textContent = `Year 0 \u00b7 N = ${h.N}`;
      } else {
        row.textContent = `Year ${h.round} \u00b7 N = ${h.N}  (B=${h.B}, I=${h.I}, D=${h.D}, E=${h.E})`;
      }
      els.historyList.appendChild(row);
    });
    els.historyList.scrollTop = els.historyList.scrollHeight;
  };

  const renderChart = () => {
    const svg = els.popChart;
    svg.innerHTML = '';

    const w = 610;
    const h = 345;
    const padL = 72;
    const padR = 44;
    const padT = 28;
    const padB = 68;

    const data = state.history;
    const nVals = data.map((d) => d.N);
    const minN = 0;
    let maxN = Math.max.apply(null, nVals);
    if (maxN <= 0) maxN = 1;
    maxN = maxN * 1.15;

    const xAt = (i) => {
      if (data.length === 1) return padL;
      return padL + (i * (w - padL - padR)) / (data.length - 1);
    };

    const yAt = (n) => padT + (h - padT - padB) * (1 - (n - minN) / (maxN - minN));

    const addSvg = (tag, attrs, text) => {
      const el = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      if (text !== undefined) el.textContent = text;
      svg.appendChild(el);
      return el;
    };

    // Axes (Y then X)
    addSvg('line', { class: 'chart-axis', x1: padL, x2: padL, y1: padT, y2: h - padB });
    addSvg('line', { class: 'chart-axis', x1: padL, x2: w - padR, y1: h - padB, y2: h - padB });

    // Connecting polyline when >1 point
    if (data.length > 1) {
      const pts = data.map((d, i) => `${xAt(i)},${yAt(d.N)}`).join(' ');
      addSvg('polyline', { class: 'chart-line', points: pts });
    }

    // Data point circles & X-axis year labels
    data.forEach((d, i) => {
      const cx = xAt(i);
      const cy = yAt(d.N);
      const circle = addSvg('circle', { class: 'chart-dot', cx, cy, r: 10.5 });
      const tip = document.createElementNS(SVG_NS, 'title');
      tip.textContent = `Year ${d.round}: N = ${d.N}`;
      circle.appendChild(tip);

      // Show clean sparse tick labels when many years exist
      const maxLabels = 7;
      const stride = data.length <= maxLabels ? 1 : Math.ceil((data.length - 1) / (maxLabels - 1));
      if (i === 0 || i === data.length - 1 || (i % stride === 0 && (data.length - 1 - i) >= stride / 2)) {
        addSvg(
          'text',
          {
            class: 'chart-label',
            x: cx,
            y: h - padB + 32,
            'text-anchor': 'middle'
          },
          `Y${d.round}`
        );
      }
    });

    // Y-axis top and 0 labels
    addSvg(
      'text',
      { class: 'chart-label', x: padL - 12, y: padT + 8, 'text-anchor': 'end' },
      String(Math.round(maxN))
    );
    addSvg(
      'text',
      { class: 'chart-label', x: padL - 12, y: h - padB + 8, 'text-anchor': 'end' },
      '0'
    );

    // Axis titles
    addSvg(
      'text',
      {
        class: 'chart-axis-title',
        x: padL + (w - padL - padR) / 2,
        y: h - 10,
        'text-anchor': 'middle'
      },
      'Year'
    );
    addSvg(
      'text',
      {
        class: 'chart-axis-title',
        x: 0,
        y: 0,
        'text-anchor': 'middle',
        transform: `translate(22,${padT + (h - padT - padB) / 2}) rotate(-90)`
      },
      'Population Density (N)'
    );
  };

  const updateCalcBtnState = () => {
    const allFilled = CTRLS.every((c) => filled[c]);
    els.calcBtn.disabled = calculating || !allFilled;
  };

  const updateCalcBtnYear = () => {
    els.calcBtnYear.textContent = 'Y' + (state.round + 1);
  };

  const hideFeedback = () => {
    els.calcFeedback.classList.remove('show');
    els.calcFeedback.textContent = '';
  };

  const showFeedback = (msg) => {
    els.calcFeedback.textContent = msg;
    els.calcFeedback.classList.add('show');
  };

  const clearInputs = () => {
    CTRLS.forEach((c) => {
      state[c] = 0;
      filled[c] = false;
      els.inputs[c].value = '';
    });
  };

  /* ========================================================================
     INPUT & SPINNER HANDLING
     ======================================================================== */
  const syncControlInput = (ctrl, rawValue) => {
    const inp = els.inputs[ctrl];
    if (rawValue === '' || rawValue === null) {
      filled[ctrl] = false;
      state[ctrl] = 0;
      inp.value = '';
    } else {
      let v = parseInt(rawValue, 10);
      if (isNaN(v) || v < 0) v = 0;
      filled[ctrl] = true;
      state[ctrl] = v;
      inp.value = String(v);
    }

    renderEquation('?');
    hideFeedback();
    updateCalcBtnState();

    const allFilled = CTRLS.every((c) => filled[c]);
    if (allFilled) {
      renderCoach(2);
    } else if (state.round === 0) {
      renderCoach(1);
    } else {
      renderCoach(3);
    }
  };

  CTRLS.forEach((ctrl) => {
    const inp = els.inputs[ctrl];
    inp.addEventListener('keydown', (e) => {
      if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault();
    });
    inp.addEventListener('input', () => {
      const cleaned = inp.value.replace(/[^\d]/g, '');
      if (cleaned !== inp.value) inp.value = cleaned;
      syncControlInput(ctrl, inp.value);
    });
  });

  document.querySelectorAll('.spinner-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (calculating) return;
      const ctrl = btn.getAttribute('data-ctrl');
      const dir = btn.getAttribute('data-dir');
      const inp = els.inputs[ctrl];
      const current = inp.value === '' ? 0 : Math.max(0, parseInt(inp.value, 10) || 0);
      const next = dir === 'up' ? current + 1 : Math.max(0, current - 1);
      syncControlInput(ctrl, String(next));
      inp.focus();
    });
  });

  /* ========================================================================
     CALCULATE & PULSE ANIMATION
     ======================================================================== */
  const triggerDotPulse = (ctrl) => {
    const dot = $('pulse' + ctrl);
    if (!dot) return;
    const cls = `go-${ctrl}`;
    dot.classList.remove(cls);
    void dot.getBoundingClientRect();
    dot.classList.add(cls);
  };

  els.calcBtn.addEventListener('click', () => {
    if (calculating || els.calcBtn.disabled) return;

    const plusTotal = state.B + state.I;
    const minusTotal = state.D + state.E;

    if (minusTotal > state.N) {
      showFeedback(DATA.errorTooManyRemoved);
      return;
    }

    hideFeedback();
    calculating = true;
    updateCalcBtnState();

    const snapB = state.B;
    const snapI = state.I;
    const snapD = state.D;
    const snapE = state.E;
    const newN = Math.max(0, state.N + (plusTotal - minusTotal));

    if (snapB > 0) triggerDotPulse('B');
    if (snapI > 0) triggerDotPulse('I');
    if (snapD > 0) triggerDotPulse('D');
    if (snapE > 0) triggerDotPulse('E');

    renderEquation(String(newN));

    setTimeout(() => {
      state.round += 1;
      state.N = newN;
      renderNValue(state.N);
      els.nValue.classList.remove('bump');
      void els.nValue.offsetWidth;
      els.nValue.classList.add('bump');

      state.history.push({ round: state.round, N: state.N, B: snapB, I: snapI, D: snapD, E: snapE });
      renderHistory();
      renderChart();

      clearInputs();
      calculating = false;
      renderEquation('?');
      updateCalcBtnState();
      updateCalcBtnYear();
      renderCoach(3);
    }, 600);
  });

  /* ========================================================================
     RESET FOR A DIFFERENT SPECIES
     ======================================================================== */
  const pickNextSpecies = () => {
    if (SPECIES.length <= 1) return SPECIES[speciesIndex];
    let next;
    do {
      next = Math.floor(Math.random() * SPECIES.length);
    } while (next === speciesIndex);
    speciesIndex = next;
    return SPECIES[speciesIndex];
  };

  els.resetBtn.addEventListener('click', () => {
    const sp = pickNextSpecies();
    state = createInitialState(sp);
    calculating = false;
    clearInputs();
    hideFeedback();
    renderSpeciesUI(sp);
    renderNValue(state.N);
    renderEquation('?');
    updateCalcBtnState();
    updateCalcBtnYear();
    renderCoach(1);
    renderHistory();
    renderChart();
  });

  /* ========================================================================
     INSIGHTS MODAL
     ======================================================================== */
  DATA.insights.forEach((html) => {
    const p = document.createElement('p');
    p.className = 'insight-item';
    p.innerHTML = html;
    els.insightList.appendChild(p);
  });

  const openInsights = () => {
    els.insightsOverlay.hidden = false;
    els.insightsBtn.setAttribute('aria-expanded', 'true');
    els.insightsClose.focus();
  };

  const closeInsights = () => {
    els.insightsOverlay.hidden = true;
    els.insightsBtn.setAttribute('aria-expanded', 'false');
    els.insightsBtn.focus();
  };

  els.insightsBtn.addEventListener('click', () => {
    if (els.insightsOverlay.hidden) openInsights();
    else closeInsights();
  });
  els.insightsClose.addEventListener('click', closeInsights);
  els.insightsOverlay.addEventListener('click', (e) => {
    if (e.target === els.insightsOverlay || e.target === $('modalStageWrap')) closeInsights();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !els.insightsOverlay.hidden) closeInsights();
  });

  /* ========================================================================
     INITIAL RENDER
     ======================================================================== */
  renderSpeciesUI(state.species);
  renderNValue(state.N);
  renderEquation('?');
  updateCalcBtnState();
  updateCalcBtnYear();
  renderCoach(1);
  renderHistory();
  renderChart();
});
