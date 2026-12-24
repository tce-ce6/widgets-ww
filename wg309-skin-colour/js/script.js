'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { shades, build, cross } = DATA;
  const GENES = ['A', 'B', 'C'];
  const MOST_CROSSES = 50;                       // rows kept in the list
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const fill = (sentence, values) => sentence.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const focus = (element) => element?.focus({ preventScroll: true });
  const isCapital = (allele) => allele === allele.toUpperCase();

  let scale = 1;
  const fitStage = () => {
    scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const x = (window.innerWidth - 1920 * scale) / 2;
    const y = (window.innerHeight - 1080 * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);
  /* A long press must not open the browser menu. The right mouse button still works. */
  document.addEventListener('contextmenu', (event) => { if (event.pointerType !== 'mouse') event.preventDefault(); });
  /* Older Android browsers (before Chrome 102) do not know "inert": nothing behind an open window may react. */
  if (!('inert' in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, 'inert', {
      get() { return this.hasAttribute('inert'); },
      set(on) { this.toggleAttribute('inert', Boolean(on)); }
    });
    document.addEventListener('focusin', ({ target }) => { if (target.closest('[inert]')) target.blur(); });
  }

  const handIn = (colour) => `<svg class="hand" viewBox="-6 0 186 332" aria-hidden="true" focusable="false" style="fill: ${colour}"><use href="#hand-shape"/><use href="#hand-detail"/></svg>`;
  /** 'AaBbCc' has three capital letters: shade 3. */
  const shadeOf = (genotype) => [...genotype].filter(isCapital).length;
  /** Play a short CSS animation again. */
  const replay = (element, name) => {
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
  };

  let screen = 'build';
  let shownAt = -Infinity;

  const say = (step) => {
    const html = `${step} ${DATA.anyTime}`;
    if ($('#itext').innerHTML !== html) $('#itext').innerHTML = html;
  };

  /* ==========================================================================
     SCREEN 1: BUILD A GENOTYPE
     ========================================================================== */

  let places = {};                               // allele in each place: 'A1', 'A2', 'B1' …
  let picked = null;                             // the allele chosen by a tap
  let seen = null;                               // the genotype whose shade is on the hand
  let found = new Set();                         // genotypes made with "See shade"
  let begun = false;
  let showAll = false;

  const message = (text) => { $('#message').textContent = text; };
  const pairOf = (gene) => [places[`${gene}1`], places[`${gene}2`]].map((allele) => allele || '_')
    .sort((a, b) => '_'.includes(a) - '_'.includes(b) || isCapital(b) - isCapital(a)).join('');
  /** The whole genotype, or null when a place is empty. */
  const genotypeNow = () => {
    const genotype = GENES.map(pairOf).join('');
    return genotype.includes('_') ? null : genotype;
  };

  const drawBuild = () => {
    const genotype = genotypeNow();
    if (seen !== genotype) seen = null;
    const shade = seen ? shades[shadeOf(seen)] : null;

    $$('.token').forEach((token) => token.setAttribute('aria-pressed', String(token.dataset.allele === picked)));
    $$('.place').forEach((place) => {
      const allele = places[place.dataset.place] || '';
      const gene = place.dataset.place[0];
      place.textContent = allele;
      place.classList.toggle('is-full', !!allele);
      place.classList.toggle('is-capital', !!allele && isCapital(allele));
      place.classList.toggle('is-open', !allele && !!picked && picked.toUpperCase() === gene);
      place.setAttribute('aria-label', fill(build.place, { gene, n: place.dataset.place[1], allele: allele || build.empty }));
    });
    $('#seeBtn').disabled = !genotype || !!seen;
    $('#genotype').textContent = genotype || GENES.map(pairOf).join(' ');
    $('#bigHand .hand').style.fill = shade ? shade.colour : DATA.noShade;
    $('#bigHand').setAttribute('aria-label', shade ? fill(build.hand, { shade: shade.name }) : build.greyHand);

    $$('.shade').forEach((column, i) => column.classList.toggle('is-current', shades[i] === shade));
    $$('.chip').forEach((chip) => {
      const open = showAll || found.has(chip.dataset.genotype);
      chip.disabled = !open;
      chip.textContent = open ? chip.dataset.genotype : '';
      if (open) chip.removeAttribute('aria-label');
      else chip.setAttribute('aria-label', build.notFound);
      chip.classList.toggle('is-current', open && chip.dataset.genotype === seen);
    });
    $('#showBtn').textContent = showAll ? build.showMine : build.showAll;

    const all = found.size === 27;
    $('#wellDone').hidden = !all;
    $('#shadesHead').hidden = all;
    // for the help tour
    const left = shades.map(({ genotypes }) => genotypes.filter((item) => !found.has(item)).length);
    const most = Math.max(...left);
    Object.assign(stage.dataset, { found: found.size, most: shades[left.indexOf(most)].name, left: most });

    let step = 'more';
    if (!begun) step = 'start';
    else if (!found.size) step = genotype ? 'see' : 'fill';
    else if (all) step = 'all';
    if (screen === 'build') say(build.steps[step]);
  };

  /** Put an allele in a place. False when it is the wrong gene. */
  const put = (allele, name) => {
    const gene = allele.toUpperCase();
    if (name[0] !== gene) {
      message(fill(build.wrongGene, { allele, gene }));
      replay($(`[data-place="${name}"]`), 'is-wrong');
      return false;
    }
    places[name] = allele;
    begun = true;
    picked = null;
    message('');
    return true;
  };
  const empty = (name) => {
    delete places[name];
    message('');
  };

  const restartBuild = () => {
    places = {};
    picked = null;
    seen = null;
    found = new Set();
    begun = false;
    showAll = false;
    message('');
    drawBuild();
  };

  /* ---------- dragging ---------- */

  let drag = null;
  let dragged = false;                           // the click after a drag does not count

  const placeUnder = ({ clientX, clientY }) => document.elementFromPoint(clientX, clientY)?.closest('.place') || null;
  const endDrag = () => {
    drag?.ghost?.remove();
    $$('.is-over').forEach((place) => place.classList.remove('is-over'));
    drag = null;
  };

  $('#lab').addEventListener('pointerdown', (event) => {
    if (event.isPrimary) endDrag();               // the panel lost the last finger
    if (drag) return;
    dragged = false;
    const button = event.target.closest('.token, .place.is-full');
    if (!button || event.button || drag) return;
    drag = { id: event.pointerId, button, from: button.dataset.place, allele: button.textContent, x: event.clientX, y: event.clientY, ghost: null };
  });
  window.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
      drag.ghost = document.createElement('div');
      drag.ghost.className = `ghost allele ${isCapital(drag.allele) ? 'is-capital' : ''}`;
      drag.ghost.textContent = drag.allele;
      stage.append(drag.ghost);
      dragged = true;
      picked = null;
      message('');
      drawBuild();
    }
    const box = stage.getBoundingClientRect();
    drag.ghost.style.left = `${(event.clientX - box.left) / scale}px`;
    drag.ghost.style.top = `${(event.clientY - box.top) / scale}px`;
    const under = placeUnder(event);
    $$('.place').forEach((place) => place.classList.toggle('is-over', place === under));
  });
  window.addEventListener('pointerup', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { ghost, from, allele } = drag;
    const under = placeUnder(event);
    endDrag();
    if (!ghost) return;
    if (under) {
      if (under.dataset.place !== from && put(allele, under.dataset.place) && from) delete places[from];
    } else if (from) empty(from);
    drawBuild();
  });
  window.addEventListener('pointercancel', (event) => { if (event.pointerId === drag?.id) endDrag(); });

  /* ---------- tapping ---------- */

  $('#lab').addEventListener('click', ({ target, detail }) => {
    if (dragged && detail) return;
    const token = target.closest('.token');
    const place = target.closest('.place');
    if (token) {
      const { allele } = token.dataset;
      picked = picked === allele ? null : allele;
      message(picked ? fill(build.picked, { gene: allele.toUpperCase() }) : '');
    } else if (place) {
      if (picked) put(picked, place.dataset.place);
      else if (!places[place.dataset.place]) message(build.pickFirst);
    }
    drawBuild();
  });
  $('#lab').addEventListener('keydown', ({ key, target }) => {
    if (!['Delete', 'Backspace'].includes(key) || !places[target.dataset.place]) return;
    empty(target.dataset.place);
    drawBuild();
  });

  $('#seeBtn').addEventListener('click', () => {
    seen = genotypeNow();
    found.add(seen);
    message('');
    drawBuild();
    focus(found.size === 27 ? $('#goBtn') : $('.token'));
  });
  $('#shades').addEventListener('click', ({ target }) => {
    const { genotype } = target.dataset;
    if (!genotype) return;
    GENES.forEach((gene, i) => {
      places[`${gene}1`] = genotype[i * 2];
      places[`${gene}2`] = genotype[i * 2 + 1];
    });
    begun = true;
    picked = null;
    seen = genotype;
    message('');
    drawBuild();
  });
  $('#showBtn').addEventListener('click', () => {
    showAll = !showAll;
    drawBuild();
  });

  /* ==========================================================================
     SCREEN 2: THE POLYGENIC CROSS
     ========================================================================== */

  let parents = [[null, null, null], [null, null, null]];   // a pair for each gene, such as 'Aa'
  let shown = null;                              // key of the cross on the board
  let crosses = [];                              // { key, parents, ratio }, the newest first
  let again = false;                             // the cross on the board was already in the list
  let highlight = null;                          // shade chosen in the graph
  let done = new Set();                          // for the help tour: 'box', 'bar', 'row'

  const isSet = (parent) => parent.every(Boolean);
  /** One allele of each gene. AaBbCc gives ABC, ABc, AbC, Abc, aBC, aBc, abC, abc. */
  const gametesOf = (parent) => parent.reduce((list, pair) => list.flatMap((start) => [...new Set(pair)].map((allele) => start + allele)), ['']);
  const childOf = (one, two) => [0, 1, 2].map((i) => [one[i], two[i]].sort().join('')).join('');   // capitals sort first
  const keyOf = ([one, two]) => [one.join(''), two.join('')].sort().join('×');
  const countsOf = ([one, two]) => {
    const counts = shades.map(() => 0);
    gametesOf(one).forEach((a) => gametesOf(two).forEach((b) => { counts[shadeOf(childOf(a, b))] += 1; }));
    return counts;
  };

  const drawBoard = () => {
    const [rows, columns] = parents.map(gametesOf);
    const board = $('#board');
    board.style.setProperty('--w', `${Math.min(120, Math.floor(864 / (columns.length + 1)) - 2)}px`);
    board.style.setProperty('--h', `${Math.min(56, Math.floor(318 / (rows.length + 1)) - 2)}px`);
    board.style.gridTemplateColumns = `repeat(${columns.length + 1}, var(--w))`;
    board.innerHTML = `<span class="top-label">${fill(cross.gametesOf, { n: 2 })}</span><span class="left-label">${fill(cross.gametesOf, { n: 1 })}</span><i></i>${
      columns.map((gamete) => `<b>${gamete}</b>`).join('')}${
      rows.map((one) => `<b>${one}</b>${columns.map((two) => {
        const genotype = childOf(one, two);
        const shade = shadeOf(genotype);
        return `<button type="button" class="${shade > 2 ? 'is-dark' : ''}" style="background: ${shades[shade].colour}" data-shade="${shade}" data-one="${one}" data-two="${two}" tabindex="-1">${genotype}</button>`;
      }).join('')}`).join('')}`;
    $('#board button').tabIndex = 0;
  };
  const drawBars = () => {
    const counts = countsOf(parents);
    const most = Math.max(...counts);
    $('#bars').innerHTML = counts.map((n, i) => `<button type="button" data-shade="${i}" aria-pressed="false" aria-label="${fill(cross.bar, { shade: shades[i].name, n })}" ${n ? '' : 'disabled'}>${n || ''}<i style="height: ${n ? Math.max(8, Math.round(n / most * 240)) : 0}px; background: ${shades[i].colour}"></i></button>`).join('');
  };
  const drawHighlight = () => {
    $$('#bars button').forEach((bar) => bar.setAttribute('aria-pressed', String(Number(bar.dataset.shade) === highlight)));
    $$('#board button').forEach((box) => box.classList.toggle('is-faded', highlight !== null && Number(box.dataset.shade) !== highlight));
  };
  const drawList = () => {
    $('#list').innerHTML = crosses.map(({ key, parents: [one, two], ratio }) => {
      const now = key === shown;
      return `<li><button type="button" data-key="${key}" class="${now && again ? 'is-again' : ''}" ${now ? 'aria-current="true"' : ''}><span>${one.join('')} × ${two.join('')}</span><span>${ratio}</span>${now && again ? `<em>${cross.again}</em>` : ''}</button></li>`;
    }).join('');
  };

  const drawCross = () => {
    parents.forEach((parent, p) => {
      const card = $(`#parent${p + 1}`);
      const ready = isSet(parent);
      const genotype = parent.map((pair) => pair || '__').join(ready ? '' : ' ');
      $('.hand', card).style.fill = ready ? shades[shadeOf(genotype)].colour : DATA.noShade;
      $('.genotype', card).textContent = genotype;
      $$('.option', card).forEach((option) => option.setAttribute('aria-pressed', String(parent[option.dataset.gene] === option.textContent)));
    });
    const ready = parents.every(isSet);
    $('#crossBtn').disabled = !ready || !!shown;
    $('#children').hidden = !shown;
    $('#ratio').hidden = !shown;
    $('#crosses').hidden = !crosses.length;
    closeChild();
    stage.dataset.done = [...done].join(' ');
    let step = 'made';
    if (!isSet(parents[0])) step = 'parent1';
    else if (!isSet(parents[1])) step = 'parent2';
    else if (!shown) step = 'make';
    if (screen === 'cross') say(cross.steps[step]);
  };
  /** Put the cross of these parents on the board, the graph and the list. */
  const showCross = () => {
    shown = keyOf(parents);
    highlight = null;
    drawBoard();
    drawBars();
    drawList();
    drawCross();
  };

  $$('.parent').forEach((card, p) => card.addEventListener('click', ({ target }) => {
    const { gene } = target.dataset;
    if (!gene || parents[p][gene] === target.textContent) return;
    parents[p][gene] = target.textContent;
    shown = null;
    again = false;
    drawList();
    drawCross();
  }));

  $('#crossBtn').addEventListener('click', () => {
    const key = keyOf(parents);
    again = crosses.some((item) => item.key === key);
    if (!again) {
      const ratio = countsOf(parents).filter(Boolean).join(' : ');
      crosses = [{ key, parents: parents.map((parent) => [...parent]), ratio }, ...crosses].slice(0, MOST_CROSSES);
    }
    showCross();
    // Only the list may scroll, never the page.
    const list = $('#list');
    const row = $('[aria-current]', list).parentNode;
    list.scrollTop = again ? row.offsetTop - list.clientHeight / 2 : 0;
    focus($('#childrenTitle'));
    stage.dispatchEvent(new CustomEvent('wg309:cross'));
  });

  $('#list').addEventListener('click', ({ target }) => {
    const row = target.closest('[data-key]');
    if (!row) return;
    const { key } = row.dataset;
    parents = crosses.find((item) => item.key === key).parents.map((parent) => [...parent]);
    again = false;
    done.add('row');
    const { scrollTop } = $('#list');
    showCross();
    $('#list').scrollTop = scrollTop;
    focus($(`[data-key="${key}"]`));
  });

  $('#bars').addEventListener('click', ({ target }) => {
    const bar = target.closest('button');
    if (!bar) return;
    const shade = Number(bar.dataset.shade);
    highlight = highlight === shade ? null : shade;
    done.add('bar');
    stage.dataset.done = [...done].join(' ');
    drawHighlight();
  });

  /* ---------- one child ---------- */

  const closeChild = () => {
    $('#child').hidden = true;
    $('.is-open-box')?.classList.remove('is-open-box');
  };
  $('#board').addEventListener('click', (event) => {
    const box = event.target.closest('button');
    if (!box) return;
    event.stopPropagation();
    const same = box.classList.contains('is-open-box');
    closeChild();
    if (same) return;
    const { shade, one, two } = box.dataset;
    const child = $('#child');
    child.innerHTML = `${handIn(shades[shade].colour)}<p>${fill(cross.child, { genotype: box.textContent, one, two })}</p>`;
    child.hidden = false;
    box.classList.add('is-open-box');
    const outer = stage.getBoundingClientRect();
    const inner = box.getBoundingClientRect();
    const middle = (inner.left + inner.width / 2 - outer.left) / scale;
    const top = (inner.top - outer.top) / scale - child.offsetHeight - 10;
    child.style.left = `${Math.max(100, Math.min(1015 - child.offsetWidth, middle - child.offsetWidth / 2))}px`;
    child.style.top = `${top}px`;
    done.add('box');
    stage.dataset.done = [...done].join(' ');
  });
  document.addEventListener('click', closeChild);
  // One Tab stop for the board, arrow keys inside it.
  $('#board').addEventListener('keydown', (event) => {
    const boxes = $$('#board button');
    const wide = gametesOf(parents[1]).length;
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -wide, ArrowDown: wide }[event.key];
    const next = boxes[boxes.indexOf(event.target) + move];
    if (!move) return;
    event.preventDefault();
    if (!next) return;
    event.target.tabIndex = -1;
    next.tabIndex = 0;
    focus(next);
  });

  const restartCross = () => {
    parents = [[null, null, null], [null, null, null]];
    shown = null;
    crosses = [];
    again = false;
    done = new Set();
    drawList();
    drawCross();
  };

  /* ==========================================================================
     TABS, RESTART AND INSIGHT
     ========================================================================== */

  const show = (name) => {
    screen = name;
    shownAt = performance.now();
    $('#build').hidden = name !== 'build';
    $('#cross').hidden = name !== 'cross';
    $$('#tabs button').forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.tab === name)));
    stage.dataset.step = name;
    closeChild();
    if (name === 'build') drawBuild();
    else drawCross();
    stage.dispatchEvent(new CustomEvent('wg309:screen', { detail: { screen: name } }));
  };
  $('#restartBtn').addEventListener('click', () => (screen === 'build' ? restartBuild() : restartCross()));
  $('#goBtn').addEventListener('click', () => {
    show('cross');
    focus($('#tabs [data-tab="cross"]'));
  });

  const closeInsight = () => {
    if ($('#insight').hidden) return;
    $('#insight').hidden = true;
    $('#main').inert = false;
    document.body.classList.remove('has-modal');
    focus($('#insightBtn'));
  };
  $('#insightBtn').addEventListener('click', () => {
    $('#insight').hidden = false;
    $('#main').inert = true;
    document.body.classList.add('has-modal');
    focus($('#closeBtn'));
  });
  $('#closeBtn').addEventListener('click', closeInsight);
  $('#insight').addEventListener('click', ({ target }) => { if (target.id === 'insight') closeInsight(); });
  document.addEventListener('keydown', ({ key }) => {
    if (key !== 'Escape') return;
    closeInsight();
    closeChild();
  });

  /* A double tap must not reach the screen that has just appeared. Keyboard clicks have detail 0. */
  document.addEventListener('click', (event) => {
    if (event.target.closest('#tour')) return;
    if (event.detail > 0 && performance.now() - shownAt < 500) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter') event.preventDefault();
  });

  /* ==========================================================================
     TEXT AND START
     ========================================================================== */

  const alleles = GENES.flatMap((gene) => [gene, gene.toLowerCase()]);
  const geneName = (gene) => fill(build.gene, { gene });
  const parentCard = (n) => `<h3>${fill(cross.parent, { n })}</h3><div class="hand-box">${handIn(DATA.noShade)}</div><p class="genotype"></p>${
    GENES.map((gene, i) => `<div class="options" role="group" aria-label="${geneName(gene)}"><b>${geneName(gene)}</b>${
      [gene + gene, gene + gene.toLowerCase(), gene.toLowerCase().repeat(2)].map((pair) => `<button class="option" type="button" data-gene="${i}">${pair}</button>`).join('')}</div>`).join('')}`;
  const html = {
    '#tabs': Object.entries(DATA.tabs).map(([name, label]) => `<button type="button" data-tab="${name}">${label}</button>`).join(''),
    '#tray': alleles.map((allele) => `<button class="allele token ${isCapital(allele) ? 'is-capital' : ''}" type="button" data-allele="${allele}" aria-label="${fill(build.allele, { allele })}">${allele}</button>`).join(''),
    '#genes': GENES.map((gene) => `<div class="gene" data-gene="${gene}"><button class="allele place" type="button" data-place="${gene}1"></button><button class="allele place" type="button" data-place="${gene}2"></button><b>${geneName(gene)}</b></div>`).join(''),
    '#shades': shades.map(({ colour, genotypes }) => `<li class="shade"><div class="hand-box">${handIn(colour)}</div>${genotypes.map((genotype) => `<button class="chip" type="button" data-genotype="${genotype}"></button>`).join('')}</li>`).join(''),
    '#bigHand': handIn(DATA.noShade),
    '#parent1': parentCard(1), '#parent2': parentCard(2),
    '#seeBtn': build.see, '#shadesTitle': build.title, '#shadesHint': build.hint, '#lightest': build.lightest, '#darkest': build.darkest,
    '#wellDone p': build.wellDone, '#goBtn': build.go,
    '#crossBtn': cross.make, '#columns': cross.columns.map((name) => `<span>${name}</span>`).join(''),
    '#restartBtn': DATA.restart, '#insightBtn span': DATA.insight.title, '#insightTitle': DATA.insight.title,
    '#facts': DATA.insight.facts.map((fact) => `<li>${fact}</li>`).join('')
  };
  ['children', 'ratio', 'crosses'].forEach((id) => [html[`#${id} header h3`], html[`#${id} header p`]] = cross[id]);
  Object.keys(html).forEach((selector) => { $(selector).innerHTML = html[selector]; });
  $('#closeBtn').setAttribute('aria-label', DATA.insight.close);
  $('#tabs').addEventListener('click', ({ target }) => {
    if (target.dataset.tab && target.dataset.tab !== screen) show(target.dataset.tab);
  });
  drawCross();
  show('build');
  shownAt = -Infinity;                           // the first tap after loading always counts
});
