'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { labels, text, challenges, rainbow } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const spinBtn = $('#spinBtn');
  const nextBtn = $('#nextBtn');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colourOf = (paint) => DATA.paints.find(({ name }) => name === paint).colour;
  const fill = (sentence, values) => sentence.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const say = (sentence, values = {}) => { $('#announcer').textContent = fill(sentence, values).trim(); };
  const focus = (element) => element.focus({ preventScroll: true });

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

  const WHITE = 'White';
  // mode: free or challenge. speed: degrees a second. seen: the result of this spin is on the screen.
  const state = { mode: 'free', challenge: 0, parts: [WHITE, WHITE], paint: DATA.firstPaint, spinning: false, speed: 0, angle: 0, seen: false };
  let shownAt = -Infinity;

  /* ==========================================================================
     MIXING: a fast wheel shows the average of the light of its parts
     ========================================================================== */

  const toLight = (value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const toValue = (light) => Math.round(255 * (light <= 0.0031308 ? light * 12.92 : 1.055 * light ** (1 / 2.4) - 0.055));
  const mix = (parts) => [1, 3, 5].map((at) => {
    const light = parts.reduce((sum, paint) => sum + toLight(parseInt(colourOf(paint).slice(at, at + 2), 16)), 0);
    return toValue(light / parts.length);
  });

  /** The name of a mixed colour, from its hue, its lightness and how much colour it has. */
  const nameOf = (rgb) => {
    const [r, g, b] = rgb.map((value) => value / 255);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    const light = (max + min) / 2;
    if (chroma < 0.09) {
      return [[0.9, 'white'], [0.62, 'light grey'], [0.4, 'grey'], [0.18, 'dark grey'], [-1, 'black']].find(([limit]) => light > limit)[1];
    }
    let hue = (r - g) / chroma + 4;
    if (max === r) hue = ((g - b) / chroma) % 6;
    else if (max === g) hue = (b - r) / chroma + 2;
    hue = (hue * 60 + 360) % 360;
    let name = [
      [15, light > 0.7 ? 'pink' : 'red'], [42, light < 0.42 ? 'brown' : 'orange'], [66, light < 0.38 ? 'olive' : 'yellow'],
      [95, 'yellow-green'], [165, 'green'], [195, 'sea green'], [225, 'blue'], [245, light > 0.75 ? 'blue' : 'indigo'],
      [305, 'purple'], [340, 'pink'], [361, light > 0.7 ? 'pink' : 'red']
    ].find(([limit]) => hue < limit)[1];
    if (['brown', 'olive', 'pink'].includes(name)) return name;
    if (chroma < 0.14) name = `greyish ${name}`;
    else if (light > 0.75) name = `pale ${name}`;
    else if (chroma < 0.22) name = `dull ${name}`;
    else if (light < 0.3) name = `dark ${name}`;
    return name;
  };

  /* ==========================================================================
     THE WHEEL
     ========================================================================== */

  const point = (turn) => {
    const angle = (turn - 0.25) * 2 * Math.PI;
    return `${(260 + 249 * Math.cos(angle)).toFixed(2)} ${(260 + 249 * Math.sin(angle)).toFixed(2)}`;
  };
  const drawWheel = () => {
    const { parts, spinning, paint: brush } = state;
    const all = parts.length;
    $('#rotor').innerHTML = parts.map((paint, i) => `
      <path class="part" d="M260 260L${point(i / all)}A249 249 0 0 1 ${point((i + 1) / all)}Z" fill="${colourOf(paint)}"
        data-part="${i}" role="button" tabindex="${spinning ? -1 : 0}" aria-label="${fill(DATA.say.partLabel, { n: i + 1, all, paint, brush })}"/>`).join('');
    $$('#partChips button').forEach((chip) => chip.setAttribute('aria-pressed', String(Number(chip.dataset.count) === all)));
    turnWheel();
  };
  const turnWheel = () => $('#rotor').setAttribute('transform', `rotate(${state.angle.toFixed(1)} 260 260)`);

  const paintPart = (index, keepFocus = false) => {
    if (state.spinning) return;
    state.parts[index] = state.paint;
    drawWheel();
    clearResult();
    if (keepFocus) focus($(`[data-part="${index}"]`));
    say(DATA.say.part, { n: index + 1, paint: state.paint });
  };
  $('#rotor').addEventListener('click', ({ target }) => { if (target.dataset.part) paintPart(Number(target.dataset.part), false); });
  $('#rotor').addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat && event.target.dataset.part) paintPart(Number(event.target.dataset.part), true);
  });

  const setParts = (parts) => {
    state.parts = parts;
    drawWheel();
    clearResult();
  };

  /* ==========================================================================
     SPINNING
     ========================================================================== */

  const TOP_SPEED = 1800;
  let frame = 0;
  let last = 0;
  const smooth = (value) => {
    const t = Math.min(Math.max(value, 0), 1);
    return t * t * (3 - 2 * t);
  };

  const tick = (now) => {
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    let pace = state.spinning ? 1.5 : 1.1;
    if (calm.matches) pace = 4;
    state.speed += ((state.spinning ? TOP_SPEED : 0) - state.speed) * (1 - Math.exp(-pace * seconds));
    if (!state.spinning && state.speed < 6) state.speed = 0;
    if (!calm.matches) {
      state.angle = (state.angle + state.speed * seconds) % 360;
      turnWheel();
    }
    const blended = smooth((state.speed - 220) / (TOP_SPEED * 0.78 - 220));
    $('#blend').setAttribute('opacity', blended.toFixed(3));
    if (state.spinning && !state.seen && blended > 0.92) showResult();
    frame = state.speed || state.spinning ? requestAnimationFrame(tick) : 0;
  };

  const lock = () => {
    const { spinning } = state;
    spinBtn.textContent = spinning ? labels.stop : labels.spin;
    spinBtn.classList.toggle('is-stop', spinning);
    $('#wheel').classList.toggle('is-spinning', spinning);
    $('#clearBtn').disabled = spinning;
    $$('#pots button, .chips button').forEach((button) => { button.disabled = spinning; });
    $$('.part').forEach((part) => part.setAttribute('tabindex', spinning ? '-1' : '0'));
  };
  spinBtn.addEventListener('click', () => {
    state.spinning = !state.spinning;
    lock();
    if (state.spinning) {
      $('#blend').setAttribute('fill', `rgb(${mix(state.parts)})`);
      clearResult();
      say(DATA.say.spin);
    } else {
      say(DATA.say.stop);
    }
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  });
  const stopNow = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    Object.assign(state, { spinning: false, speed: 0, angle: 0 });
    $('#blend').setAttribute('opacity', '0');
    lock();
  };

  /* ==========================================================================
     WHAT YOUR EYES SEE
     ========================================================================== */

  const openWhy = (open) => {
    $('#whyBtn').setAttribute('aria-expanded', String(open));
    $('#whyText').hidden = !open;
    $('#note').hidden = open;
  };
  $('#whyBtn').addEventListener('click', () => openWhy($('#whyText').hidden));

  const clearResult = () => {
    state.seen = false;
    $('#mixed').hidden = true;
    $('#waiting').hidden = false;
    $('#result').classList.remove('is-open');
    openWhy(false);
    $('#feedback').hidden = true;
    nextBtn.hidden = true;
  };

  const showResult = () => {
    state.seen = true;
    const { parts } = state;
    const used = [...new Set(parts)];
    const colour = mix(parts);
    const name = used.length > 1 ? nameOf(colour) : used[0];
    let note = '';
    if (used.length === 1) note = text.oneColour;
    else if (parts.length === rainbow.length && rainbow.every((paint) => used.includes(paint))) note = text.sunlight;
    $('#swatch').style.background = `rgb(${colour})`;
    $('#mixText').textContent = used.length > 1 ? fill(text.mix, { colour: name }) : name;
    $('#note').textContent = note;
    $('#waiting').hidden = true;
    $('#mixed').hidden = false;
    $('#result').classList.add('is-open');
    const verdict = state.mode === 'challenge' ? judge(used, name) : '';
    say(`${fill(DATA.say.eyes, { colour: name })} ${note} ${verdict}`);
  };

  /** Check the challenge, show the feedback and return its words. */
  const judge = (used, name) => {
    const { looks, rule, banned = [] } = challenges[state.challenge];
    let reason = '';
    if (used.length < 2) reason = text.sameColour;
    else if (banned.some((paint) => used.includes(paint))) reason = rule;
    else if (!looks.includes(name)) reason = fill(text.looks, { colour: name });
    const verdict = reason ? fill(text.wrong, { reason }) : fill(text.right, { colour: name });
    const feedback = $('#feedback');
    feedback.textContent = verdict;
    feedback.classList.toggle('is-wrong', Boolean(reason));
    feedback.hidden = false;
    if (!reason) {
      nextBtn.textContent = state.challenge < challenges.length - 1 ? labels.next : labels.finish;
      nextBtn.hidden = false;
    }
    return verdict;
  };

  /* ==========================================================================
     PAINTS, PARTS AND PRESETS
     ========================================================================== */

  const pickPaint = (paint) => {
    state.paint = paint;
    $$('#pots button').forEach((pot) => pot.setAttribute('aria-pressed', String(pot.dataset.paint === paint)));
    drawWheel();
  };
  const disc = (paints) => {
    const slice = 360 / paints.length;
    return `<i style="background: conic-gradient(${paints.map((paint, i) => `${colourOf(paint)} ${i * slice}deg ${(i + 1) * slice}deg`).join(', ')})"></i>`;
  };

  $('#pots').innerHTML = DATA.paints.map(({ name, colour }) =>
    `<button type="button" data-paint="${name}"><i style="background: ${colour}"></i>${name}</button>`).join('');
  $('#pots').addEventListener('click', ({ target }) => {
    const pot = target.closest('button');
    if (!pot) return;
    pickPaint(pot.dataset.paint);
    say(DATA.say.paint, { paint: state.paint });
  });

  $('#partChips').innerHTML = `${[2, 3].map((n) => `<button class="count" type="button" data-count="${n}" aria-label="${fill(DATA.say.partCount, { n })}">${n}</button>`).join('')}
    <button type="button" data-count="7" aria-label="${DATA.say.rainbowLabel}">${disc(rainbow)}${labels.rainbow}</button>`;
  $('#partChips').addEventListener('click', ({ target }) => {
    const chip = target.closest('button');
    if (!chip) return;
    const count = Number(chip.dataset.count);
    if (count === rainbow.length) {
      setParts([...rainbow]);
      say(DATA.say.rainbow);
    } else if (count !== state.parts.length) {
      setParts(Array.from({ length: count }, (_, i) => state.parts[i] || WHITE));
      say(DATA.say.parts, { n: count });
    }
  });

  $('#tryChips').innerHTML = DATA.tries.map(({ name, paints }, i) => `<button type="button" data-try="${i}">${disc(paints)}${name}</button>`).join('');
  $('#tryChips').addEventListener('click', ({ target }) => {
    const chip = target.closest('button');
    if (!chip) return;
    const { name, paints } = DATA.tries[Number(chip.dataset.try)];
    setParts([...paints]);
    say(DATA.say.preset, { name });
  });

  $('#clearBtn').addEventListener('click', () => {
    setParts(state.parts.map(() => WHITE));
    say(DATA.say.clear);
  });

  /* ==========================================================================
     CHALLENGES
     ========================================================================== */

  const openHint = (open) => {
    $('#hint').hidden = !open;
    $('#hintBtn').textContent = open ? labels.hideHint : labels.showHint;
    $('#hintBtn').setAttribute('aria-expanded', String(open));
  };
  $('#hintBtn').addEventListener('click', () => openHint($('#hint').hidden));

  const loadChallenge = (index) => {
    state.challenge = index;
    const { goal, colour, rule = '', hint } = challenges[index];
    const limit = rule && fill(text.rule, { rule });
    stopNow();
    setParts([WHITE, WHITE]);
    $('#taskCount').textContent = fill(text.count, { n: index + 1, all: challenges.length });
    $('#taskGoal span').textContent = goal;
    $('#taskSwatch').style.background = colour;
    $('#taskRule').textContent = limit;
    $('#hint').textContent = hint;
    openHint(false);
    say(DATA.say.challenge, { n: index + 1, goal, rule: limit });
  };
  nextBtn.addEventListener('click', () => {
    shownAt = performance.now();
    if (state.challenge < challenges.length - 1) {
      loadChallenge(state.challenge + 1);
      focus($('#taskGoal'));
      return;
    }
    stopNow();
    $('#play').hidden = true;
    $('#finish').hidden = false;
    stage.dataset.step = 'finish';
    say(labels.finished);
    focus($('#againBtn'));
  });

  /* ==========================================================================
     SCREENS
     ========================================================================== */

  const openMode = (mode) => {
    shownAt = performance.now();
    state.mode = mode;
    stage.dataset.step = mode;
    stopNow();
    $('#home').hidden = true;
    $('#lab').hidden = false;
    $('#play').hidden = false;
    $('#finish').hidden = true;
    const free = mode === 'free';
    $('#modeName').textContent = free ? labels.free : labels.challengeName;
    ['#parts', '#tries', '#toChallenge'].forEach((name) => { $(name).hidden = !free; });
    ['#task', '#toFree'].forEach((name) => { $(name).hidden = free; });
    pickPaint(DATA.firstPaint);
    if (free) {
      setParts([WHITE, WHITE]);
      focus($('#partChips [aria-pressed="true"]'));
    } else {
      loadChallenge(0);
      focus($('#taskGoal'));
    }
  };
  $$('[data-mode]').forEach((button) => {
    button.textContent = labels[button.dataset.mode];
    button.addEventListener('click', () => openMode(button.dataset.mode));
  });
  $('#againBtn').addEventListener('click', () => openMode('challenge'));

  const openHome = () => {
    shownAt = performance.now();
    stopNow();
    stage.dataset.step = 'home';
    $('#home').hidden = false;
    $('#lab').hidden = true;
  };
  $('#homeBtn').addEventListener('click', () => {
    openHome();
    focus($('#home [data-mode]'));
  });
  $('#finishHomeBtn').addEventListener('click', () => {
    openHome();
    focus($('#home [data-mode]'));
  });

  /* ==========================================================================
     INSIGHTS
     ========================================================================== */

  const insights = $('#insights');
  const closeInsights = () => {
    if (insights.hidden) return;
    insights.hidden = true;
    $('#main').inert = false;
    document.body.classList.remove('has-modal');
    focus($('#insightsBtn'));
  };
  $('#insightsBtn').addEventListener('click', () => {
    insights.hidden = false;
    $('#main').inert = true;
    document.body.classList.add('has-modal');
    focus($('#closeBtn'));
  });
  $('#closeBtn').addEventListener('click', closeInsights);
  insights.addEventListener('click', (event) => { if (event.target === insights) closeInsights(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeInsights(); });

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
     START
     ========================================================================== */

  const words = {
    '#homeTitle': DATA.home.title, '#clearBtn': labels.clear, '#resultTitle': labels.result, '#waiting': labels.waiting,
    '#whyBtn': labels.why, '#whyText': text.why, '#paints h3': labels.paints, '#paints p': labels.paintsHelp,
    '#parts h3': labels.parts, '#tries h3': labels.tries, '#finishText': labels.finished, '#finishSub': labels.finishedSub,
    '#againBtn': labels.again, '#finishHomeBtn': labels.home, '#insightsBtn span': labels.insights, '#insightsTitle': labels.insights
  };
  Object.keys(words).forEach((selector) => { $(selector).textContent = words[selector]; });
  $('#homeLines').innerHTML = DATA.home.lines;
  $('#insightsList').innerHTML = DATA.insights.map((point) => `<li>${point}</li>`).join('');
  $('#wheel').setAttribute('aria-label', DATA.say.wheel);
  $('#homeBtn').setAttribute('aria-label', labels.home);
  $('#closeBtn').setAttribute('aria-label', labels.close);
  openHome();
  shownAt = -Infinity;                          // the first tap after loading always counts
});
