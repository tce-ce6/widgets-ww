'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { parts, plan, report, compare, sites } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fill = (sentence, values) => sentence.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const focus = (element) => element.focus({ preventScroll: true });
  const LETTERS = ['A', 'B', 'C'];
  const SEVEN = Object.keys(parts).length;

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
     THE TWO PLANS: POSITIONS (in stage pixels)
     ========================================================================== */

  const RIM = 'M495.6,290l149.33-19.07,106.67,19.07,60.8,10.8,70.4,50.13,25.6,27.74,22.4,61.86,19.2,51.2v46.94l-19.2,71.46-39.47,57.6-36.26,32-64,28.8-48,17.07-69.34,10.67-98.13-10.67-96-25.6-46.93-37.33-40.54-55.47-27.73-71.47-9.6-52.26,9.6-62.94,17.07-43.73,18.13-36.27,33.07-38.4Z';
  const SHORE = 'M609 309L774 334 888 393 949 498V636L894 743 796 804 676 831 518 826 393 764 331 664 318 531 351 418 451 339Z';
  const PLACES = {
    hill: {
      spots: {
        'highest-peak': [792, 404], 'rock-spring': [536, 416], 'central-ground': [646, 502], 'lower-terrace': [579, 634],
        'inner-corner': [867, 550], 'main-gate': [686, 718], 'cliff-path': [361, 490], 'stream-below': [263, 906], 'open-plain': [979, 913]
      },
      // line: where the wall runs, letter: its A, B or C, tile: its icon when it is built
      walls: {
        'square-on-the-plain': { line: 'M488 823H1083V1016H488Z', letter: [1067, 823], tile: [548, 960] },
        'along-the-cliff-edges': { line: RIM, letter: [403, 343], tile: [499, 286], gate: [688, 752] },
        'across-the-road': { line: 'M613 894H786', letter: [824, 894], tile: [600, 960] }
      },
      names: [[636, 232], [153, 470], [427, 792], [933, 978]],
      escape: { place: 'cliff-path', line: 'M361 490C320 470 290 540 236 520S160 500 122 545' },
      flag: [792, 404],
      up: ['cliff-path', 'lower-terrace', 'stream-below', 'open-plain']   // siege labels above the icon, not below it
    },
    coast: {
      spots: {
        'seaward-point': [354, 536], 'rocky-hollow': [541, 424], 'central-ground': [636, 575], 'landward-side': [842, 524],
        'inner-courtyard': [742, 681], 'main-gate': [594, 821], 'small-inlet': [932, 697], 'sea-facing-wall': [386, 676],
        'sandy-beach': [594, 901], 'mainland-shore': [1132, 846]
      },
      walls: {
        'along-the-rocky-shore': { line: SHORE, letter: [883, 390], tile: [866, 375], gate: [594, 821] },
        'on-the-sandy-beach': { line: 'M452 900Q594 956 735 897', letter: [760, 893], tile: [802, 905] },
        'facing-the-open-sea-only': { line: 'M556.4 289.07l-73.6 21.33-59.73 8.53-42.67 33.07-48 32-21.33 58.67-24.54 73.6 8.54 50.13v106.67l37.33 64 26.67 40.53 71.46 43.73 52.27 24.54 38.4 6.4h26.67', letter: [280, 600], tile: [215, 390] }
      },
      names: [[183, 276], [168, 643], [1126, 649]],
      escape: { place: 'small-inlet', line: 'M932 697C985 690 1010 742 1070 734' },
      flag: [354, 536],
      up: ['seaward-point', 'central-ground', 'main-gate', 'mainland-shore', 'on-the-sandy-beach', 'facing-the-open-sea-only']
    }
  };
  /* When the main gate is one of the answers, its name stands above it and the beach moves aside. */
  const SHIFTED = { escape: { 'sandy-beach': [450, 901] } };

  /* ==========================================================================
     STATE AND SCREENS
     ========================================================================== */

  // choice: the place of each part. step: the open question. result: the latest siege, { score, choice }.
  const fresh = () => ({ choice: {}, step: 0, result: null });
  const forts = { hill: fresh(), coast: fresh() };
  let key = 'hill';                              // the fort on screen
  let timer = 0;                                 // the pause before the next question
  let siegeFrame = 0;
  let shownAt = -Infinity;

  const site = () => sites[key];
  const fort = () => forts[key];
  const optionOf = (siteKey, part, place) => sites[siteKey].steps.find((step) => step.part === part).options.find((option) => option.place === place);
  const isBest = (part) => Boolean(optionOf(key, part, fort().choice[part])?.best);
  const say = (text) => { $('#say').textContent = text; };
  const pause = () => {
    clearTimeout(timer);
    cancelAnimationFrame(siegeFrame);
  };

  /** Show one screen: home, site or compare. The steps of a site are plan, ready, siege and report. */
  const show = (screen, step, target) => {
    shownAt = performance.now();
    stage.dataset.step = step;
    ['home', 'site', 'compare'].forEach((id) => { $(`#${id}`).hidden = id !== screen; });
    if (screen === 'site') {
      ['question', 'ready', 'siege', 'report'].forEach((id) => { $(`#${id}`).hidden = id !== (step === 'plan' ? 'question' : step); });
      $('#tabs').hidden = step === 'report';
    }
    if (target) focus($(target));
  };

  /* ==========================================================================
     THE PLAN: WALLS, TILES AND PLACES TO TAP
     ========================================================================== */

  const icon = (part) => `<img src="assets/images/part-${part}.svg" alt="">`;
  const at = ([x, y]) => `left: ${x - 26}px; top: ${y - 156}px`;
  const spotOf = (part, place) => SHIFTED[part]?.[place] || PLACES[key].spots[place];

  /** Parts that share a spot stand side by side. Returns { part: { x, y, middle, size, up } }. */
  const tilePositions = () => {
    const groups = {};
    Object.entries(fort().choice).forEach(([part, place]) => {
      const spot = part === 'walls' ? PLACES[key].walls[place].tile : spotOf(part, place);
      (groups[spot] ||= { spot, list: [], up: PLACES[key].up.includes(place) || Boolean(SHIFTED[part]?.[place]) }).list.push(part);
    });
    const positions = {};
    Object.values(groups).forEach(({ spot: [x, y], list, up }) => {
      const size = list.length > 2 ? 66 : 80;
      list.forEach((part, i) => {
        positions[part] = { x: x + (i - (list.length - 1) / 2) * (size + 6), y, middle: x, size, up };
      });
    });
    return positions;
  };

  const drawTiles = (failed = [], newest = '') => {
    const positions = tilePositions();
    $('#tiles').innerHTML = Object.entries(positions).map(([part, { x, y, size }]) => `
      <span class="tile ${failed.includes(part) ? 'is-failed' : ''}" data-tile="${part}" style="${at([x, y])}; --size: ${size}px">${icon(part)}</span>`).join('')
      + failed.map((part) => {
        const { middle, y, size, up } = positions[part];
        const others = failed.filter((other) => positions[other].middle === middle && positions[other].y === y);
        const line = others.indexOf(part);
        const top = up ? y - size / 2 - 40 * (others.length - line) : y + size / 2 + 4 + 40 * line;
        return `<span class="siege-label ${part === newest ? 'is-new' : ''}" style="${at([middle, top])}">${optionOf(key, part, fort().choice[part]).siege}</span>`;
      }).join('');
    $$('.siege-label').forEach(keepInside);
  };

  /** Move a label that would leave the plan. */
  const keepInside = (label) => {
    const half = label.offsetWidth / 2;
    const x = Math.min(Math.max(label.offsetLeft, half + 10), 1190 - half);
    label.style.left = `${x}px`;
  };

  const wallArt = (line, gate) => `
    <path class="wall-edge" d="${line}"/><path class="wall-stone" d="${line}"/><path class="wall-top" d="${line}"/>
    ${gate ? `<g transform="translate(${gate[0]} ${gate[1]})"><path d="M-36-30h72v58h-72z" fill="#3a3734"/><path d="M-31-25h62v53h-62z" fill="#8f877c"/><path d="M-14 28V4a14 14 0 0 1 28 0v24z" fill="#1d1a18"/></g>` : ''}`;

  const drawLines = () => {
    const { walls, escape } = PLACES[key];
    const { choice } = fort();
    const wall = walls[choice.walls];
    let art = '';
    if (key === 'coast') {
      // The picture shows the finished shore wall: rock covers it until the learner builds it.
      if (choice.walls !== 'along-the-rocky-shore') art += `<path class="rock" d="${SHORE}"/><path class="rock-edge" d="${SHORE}"/><path d="M554 790h80v66h-80z" fill="#6f5230"/>`;
      art += '<ellipse cx="944" cy="697" rx="26" ry="30" fill="#10364a"/>';
    }
    if (wall && !(key === 'coast' && wall.gate)) art += wallArt(wall.line, wall.gate);
    if (choice.escape === escape.place) art += `<path class="escape-path" d="${escape.line}"/>`;
    if (stage.dataset.step === 'plan' && site().steps[fort().step].part === 'walls') {
      art += Object.values(walls).map(({ line }) => `<path class="option-line" d="${line}"/>`).join('');
    }
    $('#lines').innerHTML = art;
  };

  const drawZones = () => {
    const { part, options } = site().steps[fort().step];
    const { choice } = fort();
    const taken = Object.keys(choice).map((other) => (other === 'walls' ? '' : String(spotOf(other, choice[other]))));
    $('#names').innerHTML = part === 'walls' ? PLACES[key].names.map((spot, i) => `<span class="name" style="${at(spot)}">${site().names[i]}</span>`).join('') : '';
    $('#zones').innerHTML = options.map(({ place, name }, i) => {
      if (part === 'walls') {
        const { line, letter } = PLACES[key].walls[place];
        return `<svg class="tap-line" viewBox="26 156 1200 900"><path d="${line}" data-place="${place}"/></svg>
          <button class="letter" type="button" tabindex="-1" data-place="${place}" style="${at(letter)}">${LETTERS[i]}</button>`;
      }
      const spot = spotOf(part, place);
      const above = place === 'main-gate' && options.some((option) => option.place === 'sandy-beach');
      return `<button class="zone ${taken.includes(String(spot)) ? 'has-tile' : ''}" type="button" tabindex="-1" data-place="${place}" style="${at(spot)}"><b>${LETTERS[i]}</b></button>
        <span class="name" style="${at([spot[0], spot[1] + (above ? -142 : 86)])}">${name}</span>`;
    }).join('');
    $$('#zones .name').forEach(keepInside);
  };

  const clearPlan = () => { ['#names', '#zones', '#enemy'].forEach((name) => { $(name).innerHTML = ''; }); };

  /* ==========================================================================
     PLACING THE SEVEN PARTS
     ========================================================================== */

  const drawTabs = () => {
    const { step } = stage.dataset;
    $('#tabs').innerHTML = site().steps.map(({ part }, i) => `
      <button type="button" data-tab="${i}" aria-label="${parts[part]}" ${step === 'plan' && i === fort().step ? 'aria-current="step"' : ''}
        class="${fort().choice[part] ? 'is-done' : ''}" ${step === 'siege' ? 'disabled' : ''}>${icon(part)}</button>`).join('');
    $('#count').innerHTML = fill(plan.count, { n: Object.keys(fort().choice).length });
  };

  const openStep = (index) => {
    pause();
    fort().step = index;
    const { part, question, hint, options } = site().steps[index];
    show('site', 'plan');
    clearPlan();
    drawTabs();
    drawLines();
    drawTiles();
    drawZones();
    $('#partName').textContent = parts[part];
    $('#ask').textContent = question;
    $('#hint').innerHTML = `<b>${plan.hint}</b> ${hint}`;
    $('#options').innerHTML = options.map(({ place, name }, i) => `
      <button type="button" data-place="${place}" aria-pressed="${fort().choice[part] === place}"><b>${LETTERS[i]}</b>${name}</button>`).join('');
    focus($('#partName'));
  };

  const openReady = () => {
    pause();
    show('site', 'ready');
    clearPlan();
    drawTabs();
    drawLines();
    drawTiles();
    $('#chosen').innerHTML = site().steps.map(({ part }) => `<li>${icon(part)}<span class="sr-only">${parts[part]}: </span>${optionOf(key, part, fort().choice[part]).name}</li>`).join('');
    $('#alarm').innerHTML = site().alarm;
    focus($('#readyTitle'));
  };

  /** The first question without an answer, after the open one if there is one there. */
  const nextStep = () => {
    const { step, choice } = fort();
    const free = site().steps.map((_, i) => (step + 1 + i) % SEVEN).filter((i) => !choice[site().steps[i].part]);
    return free.length ? free[0] : -1;
  };

  const goOn = () => {
    const next = nextStep();
    if (next < 0) openReady();
    else openStep(next);
  };

  const place = (name) => {
    const { part } = site().steps[fort().step];
    fort().choice[part] = name;
    say(fill(plan.placed, { part: parts[part], place: optionOf(key, part, name).name }));
    drawTabs();
    drawLines();
    drawTiles();
    drawZones();
    $(`[data-tile="${part}"]`).classList.add('is-new');
    $$('#options button').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.place === name)));
    clearTimeout(timer);
    timer = setTimeout(goOn, 900);
  };

  ['#options', '#zones'].forEach((name) => {
    $(name).addEventListener('click', ({ target }) => {
      const option = target.closest('[data-place]');
      if (option) place(option.dataset.place);
    });
  });
  $('#tabs').addEventListener('click', ({ target }) => {
    const tab = target.closest('[data-tab]');
    if (tab) openStep(Number(tab.dataset.tab));
  });

  const openSite = (name) => {
    key = name;
    $('#siteName').textContent = site().name;
    $('#siteText').textContent = site().text;
    $('#plan').dataset.site = name;
    const { choice, step } = fort();
    const filled = Object.keys(choice).length;
    if (filled === SEVEN) openReady();
    else openStep(choice[site().steps[step].part] ? nextStep() : step);
  };

  /* ==========================================================================
     THE SIEGE
     ========================================================================== */

  const SIEGE_TIME = 4600;
  const ROAD = 'M824 1060C812 975 704 990 698 908 698 850 776 850 736 792L690 742';
  const TENTS = [[900, 985], [965, 1010], [1030, 985], [1095, 1010], [1160, 985], [130, 960], [185, 1000], [235, 1035]];
  const SHIPS = [[-60, 330, 120, 360], [-110, 430, 215, 455], [-60, 560, 130, 590], [-140, 700, 230, 760], [-80, 850, 130, 880]];
  const BOATS = [[60, 960, 470, 935], [0, 1010, 540, 965], [110, 1040, 620, 970], [30, 1040, 700, 950]];

  /** Put the enemy on the plan. Returns a function that moves it: time runs from 0 to 1. */
  const callEnemy = (won) => {
    const layer = $('#enemy');
    if (key === 'hill') {
      const road = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      road.setAttribute('d', won ? ROAD : `${ROAD}L668 640 640 560`);
      const length = road.getTotalLength();
      layer.innerHTML = TENTS.map((spot) => `<img class="tent" src="assets/images/tent.svg" alt="" style="${at(spot)}">`).join('')
        + Array.from({ length: 14 }, () => '<img class="soldier" src="assets/images/soldier.svg" alt="">').join('');
      const soldiers = $$('.soldier', layer);
      return (time) => soldiers.forEach((soldier, i) => {
        const along = time * 1.55 - i * 0.045;
        const point = road.getPointAtLength(length * Math.min(Math.max(along, 0), 1 - i * 0.06));
        soldier.style.transform = `translate(${point.x - 26 + (i % 2 ? 16 : -16)}px, ${point.y - 156}px)`;
        soldier.style.opacity = along > 0 ? 1 : 0;
      });
    }
    layer.innerHTML = SHIPS.map(() => '<img class="ship" src="assets/images/ship.svg" alt="">').join('')
      + BOATS.map(() => '<img class="boat" src="assets/images/landing-boat.svg" alt="">').join('')
      + [[330, 440], [318, 560], [352, 690], [410, 770]].map((spot, i) => `<i class="flash" style="${at(spot)}; animation-delay: ${1.2 + i * 0.35}s"></i>`).join('');
    const fleet = [...SHIPS, ...BOATS];
    const sails = $$('.ship, .boat', layer);
    return (time) => sails.forEach((sail, i) => {
      const [x1, y1, x2, y2] = fleet[i];
      const along = Math.min(1, time * (i < SHIPS.length ? 2 : 1.3));
      const reach = won && i >= SHIPS.length ? 0.35 : 1;
      sail.style.transform = `translate(${x1 + (x2 - x1) * along * reach - 26}px, ${y1 + (y2 - y1) * along * reach - 156}px)`;
    });
  };

  const openReport = () => {
    pause();
    const { choice } = fort();
    const failed = Object.keys(parts).filter((part) => !isBest(part));
    const score = SEVEN - failed.length;
    fort().result = { score, choice: { ...choice } };
    show('site', 'report');
    ['#names', '#zones'].forEach((name) => { $(name).innerHTML = ''; });
    drawTiles(failed);
    $('#enemy').classList.toggle('is-leaving', !failed.length);
    if (!failed.length) $('#tiles').insertAdjacentHTML('beforeend', `<img class="flag" src="assets/images/flag.svg" alt="" style="${at(PLACES[key].flag)}">`);
    $('#held').innerHTML = `<strong>${report.days[score]}</strong><p>${report.held}</p><p>${fill(report.score, { n: score })}</p>`;
    $('#verdict').textContent = report.verdicts[score];
    $('#results').innerHTML = site().steps.map(({ part }) => `
      <button type="button" data-result="${part}"><img class="badge" src="assets/images/${isBest(part) ? 'right' : 'wrong'}-badge.svg" alt="">${icon(part)}<span class="sr-only">${fill(isBest(part) ? report.good : report.weak, { part: parts[part] })}. </span>${optionOf(key, part, choice[part]).name}</button>`).join('');
    openDetail(failed[0] || 'walls');
    const other = key === 'hill' ? 'coast' : 'hill';
    $('#fixBtn').textContent = failed.length ? report.fix : report.over;
    $('#onwardBtn').textContent = forts[other].result ? report.compare : sites[other].buildNext;
    focus($('#verdict'));
  };

  const openDetail = (part) => {
    const { hint } = site().steps.find((step) => step.part === part);
    const best = isBest(part);
    $$('#results button').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.result === part)));
    $('#detail').innerHTML = `<h5>${fill(best ? report.good : report.weak, { part: parts[part] })}</h5><p>${optionOf(key, part, fort().choice[part]).feedback}</p>${best ? '' : `<p class="hint">${fill(report.hint, { hint })}</p>`}`;
  };

  $('#siegeBtn').addEventListener('click', () => {
    show('site', 'siege', '#siegeTitle');
    drawTabs();
    const failed = Object.keys(parts).filter((part) => !isBest(part));
    const days = report.days[SEVEN - failed.length];
    $('#enemy').className = 'layer';
    const move = callEnemy(!failed.length);
    if (calm.matches) {
      $('#day').textContent = days;
      move(1);
      drawTiles(failed);
      timer = setTimeout(openReport, 1500);
      return;
    }
    const start = performance.now();
    let fallen = 0;
    const tick = (now) => {
      const time = Math.min(1, Math.max(0, now - start) / SIEGE_TIME);
      move(time);
      $('#day').textContent = time === 1 ? days : Math.round(time * parseInt(days, 10));
      const due = failed.filter((_, i) => time >= 0.25 + ((i + 1) / failed.length) * 0.65).length;
      if (due > fallen) {
        fallen = due;
        drawTiles(failed.slice(0, due), failed[due - 1]);
      }
      if (time < 1) siegeFrame = requestAnimationFrame(tick);
      else timer = setTimeout(openReport, 700);
    };
    siegeFrame = requestAnimationFrame(tick);
  });

  $('#results').addEventListener('click', ({ target }) => {
    const button = target.closest('[data-result]');
    if (button) openDetail(button.dataset.result);
  });

  $('#fixBtn').addEventListener('click', () => {
    const weak = Object.keys(parts).filter((part) => !isBest(part));
    if (weak.length) weak.forEach((part) => { delete fort().choice[part]; });
    else fort().choice = {};
    openStep(weak.length ? site().steps.findIndex(({ part }) => part === weak[0]) : 0);
  });

  $('#onwardBtn').addEventListener('click', () => {
    const other = key === 'hill' ? 'coast' : 'hill';
    if (forts[other].result) openCompare();
    else openSite(other);
  });

  /* ==========================================================================
     HOME
     ========================================================================== */

  const drawHome = () => {
    Object.keys(sites).forEach((name) => {
      const { result } = forts[name];
      const card = $(`[data-card="${name}"]`);
      $('.stamp', card).hidden = !result;
      if (result) $('.stamp', card).textContent = fill(DATA.home.stamp, { n: report.days[result.score] });
      $('button', card).textContent = result ? DATA.home.improve : sites[name].build;
    });
    const both = forts.hill.result && forts.coast.result;
    $('#compareNote').textContent = both ? DATA.home.bothDone : DATA.home.note;
    $('#compareBtn').disabled = !both;
  };

  const openHome = (target) => {
    pause();
    drawHome();
    show('home', 'home', target);
  };

  $('#homeBtn').addEventListener('click', () => openHome(`[data-build="${key}"]`));
  $('#cards').addEventListener('click', ({ target }) => {
    const button = target.closest('[data-build]');
    if (button) openSite(button.dataset.build);
  });

  /* ==========================================================================
     COMPARISON
     ========================================================================== */

  const openCompare = () => {
    const cell = (name, part) => {
      const best = sites[name].steps.find((step) => step.part === part).options.find((option) => option.best);
      const matched = forts[name].result.choice[part] === best.place;
      return `<td><img class="badge" src="assets/images/${matched ? 'right' : 'wrong'}-badge.svg" alt="${matched ? compare.matched : compare.missed}">${best.name}</td>`;
    };
    $('#scores').innerHTML = Object.keys(sites).map((name) => {
      const { score } = forts[name].result;
      return `<div><h4>${sites[name].name}</h4><strong>${report.days[score]}</strong><p>${report.held}<br>${fill(report.score, { n: score })}</p></div>`;
    }).join('');
    $('#tableBody').innerHTML = Object.entries(parts).map(([part, name]) => {
      const { same, text } = compare.notes[part];
      return `<tr><th scope="row">${icon(part)}${name}</th>${cell('hill', part)}${cell('coast', part)}
        <td><b class="${same ? 'is-same' : ''}">${same ? compare.same : compare.changes}</b><span>${text}</span></td></tr>`;
    }).join('');
    show('compare', 'compare', '#compareText');
  };

  $('#compareBtn').addEventListener('click', openCompare);
  $('#startBtn').addEventListener('click', () => {
    forts.hill = fresh();
    forts.coast = fresh();
    openHome('[data-build="hill"]');
  });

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
     TEXT
     ========================================================================== */

  const words = {
    '#homeText': DATA.home.text, '#compareBtn': DATA.home.compare, '#disclaimer': DATA.home.disclaimer,
    '#partList': Object.entries(parts).map(([part, name]) => `<li>${icon(part)}${name}</li>`).join(''),
    '#cards': Object.entries(sites).map(([name, { name: title, picture, enemy, build }]) => `
      <article class="card" data-card="${name}">
        <img src="assets/images/${picture}.png" alt="">
        <p class="stamp" hidden></p>
        <h3>${title}</h3>
        <p>${enemy}</p>
        <button class="pill" type="button" data-build="${name}">${build}</button>
      </article>`).join(''),
    '#readyTitle': plan.readyTitle, '#readyText': plan.readyText, '#siegeBtn': plan.face, '#siegeTitle': plan.siegeTitle, '#siegeText': plan.siegeText,
    '#compareText': compare.text, '#startBtn': compare.over,
    '#tableHead': `<tr>${compare.head.map((name) => `<th scope="col">${name}</th>`).join('')}</tr>`,
    '#ideas': compare.ideas.map(([title, text]) => `<div><h4>${title}</h4><p>${text}</p></div>`).join('')
  };
  Object.keys(words).forEach((selector) => { $(selector).innerHTML = words[selector]; });
  $('#homeBtn').setAttribute('aria-label', plan.home);
  openHome();
  shownAt = -Infinity;                          // the first tap after loading always counts
});
