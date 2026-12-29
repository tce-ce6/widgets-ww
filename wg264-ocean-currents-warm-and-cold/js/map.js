/* The ocean map of wg264: draws the world, the currents and the bottles, and handles zoom and pan.
   All sizes below are stage pixels; positions on the map are units of MAP_DATA (980 x 500). */
'use strict';

window.createOceanMap = ({ box, base, live, onMove, onArrive }) => {
  const DATA = window.MAP_DATA;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const land = new Path2D(DATA.land);
  const sphere = new Path2D(DATA.sphere);
  const parallels = Object.values(DATA.parallels).map((path) => new Path2D(path));
  const basePen = base.getContext('2d');
  const livePen = live.getContext('2d');
  const HALO = 'rgba(8, 32, 50, .85)';
  const LAND_HALO = 'rgba(255, 236, 190, .95)';
  const MAX_ZOOM = 9;
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  /* ---------- currents: points at equal steps, so a place on a current is found at once ---------- */
  const currents = {};
  DATA.currents.forEach((current) => {
    const { points } = current;
    const sums = [0];
    for (let i = 1; i < points.length; i++) {
      sums.push(sums[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    }
    const length = sums[sums.length - 1];
    const count = Math.ceil(length);
    const table = [];
    for (let n = 0, i = 1; n <= count; n++) {
      const distance = length * n / count;
      while (i < sums.length - 1 && sums[i] < distance) i++;
      const part = (distance - sums[i - 1]) / (sums[i] - sums[i - 1] || 1);
      table.push(points[i - 1][0] + (points[i][0] - points[i - 1][0]) * part, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * part);
    }
    currents[current.id] = { ...current, length, count, table };
  });
  const placeOn = (current, part) => {
    const at = clamp(part, 0, 1) * current.count;
    const i = Math.min(Math.floor(at), current.count - 1);
    const rest = at - i;
    const t = current.table;
    return [t[i * 2] + (t[i * 2 + 2] - t[i * 2]) * rest, t[i * 2 + 1] + (t[i * 2 + 3] - t[i * 2 + 1]) * rest];
  };

  /* ---------- what is on the map (set by script.js) ---------- */
  let view = { show: [], names: false, seasonal: false, labels: true, scene: null, star: null, dot: null, avoid: [] };
  let bottles = [];
  let streaks = [];
  let dirty = true;

  /* ==========================================================================
     CAMERA
     ========================================================================== */

  let width = 0;
  let height = 0;
  let ratio = 1;            // canvas pixels for one stage pixel
  let fit = 1;              // stage pixels for one unit when the whole world is seen
  const cam = { x: 490, y: 250, s: 1 };
  const goal = { x: 490, y: 250, s: 1 };
  let homeView = null;      // null: whole world

  const limit = (camera) => {
    camera.s = clamp(camera.s, fit, fit * MAX_ZOOM);
    const halfX = width / 2 / camera.s;
    const halfY = height / 2 / camera.s;
    camera.x = halfX * 2 >= DATA.width ? DATA.width / 2 : clamp(camera.x, halfX, DATA.width - halfX);
    camera.y = halfY * 2 >= DATA.height ? DATA.height / 2 : clamp(camera.y, halfY, DATA.height - halfY);
  };
  const jump = () => { Object.assign(cam, goal); };
  const goHome = () => {
    if (homeView) {
      const [x, y, w, h] = homeView;
      Object.assign(goal, { x: x + w / 2, y: y + h / 2, s: Math.min(width / w, height / h) });
    } else {
      Object.assign(goal, { x: DATA.width / 2, y: DATA.height / 2, s: fit });
    }
    limit(goal);
  };
  const toScreen = ([x, y]) => [width / 2 + (x - cam.x) * cam.s, height / 2 + (y - cam.y) * cam.s];
  /** Zoom so that the point under the finger stays where it is. */
  const zoomAt = (camera, factor, px, py) => {
    const ux = camera.x + (px - width / 2) / camera.s;
    const uy = camera.y + (py - height / 2) / camera.s;
    camera.s = clamp(camera.s * factor, fit, fit * MAX_ZOOM);
    camera.x = ux - (px - width / 2) / camera.s;
    camera.y = uy - (py - height / 2) / camera.s;
    limit(camera);
  };

  const resize = () => {
    const atHome = !width || (Math.abs(goal.s / homeScale() - 1) < .01);
    width = box.clientWidth;
    height = box.clientHeight;
    if (!width) return;
    fit = Math.min(width / DATA.width, height / DATA.height);
    const shown = box.getBoundingClientRect().width / width;
    ratio = clamp(shown * (window.devicePixelRatio || 1), .5, 2600 / width);
    [base, live].forEach((canvas) => {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    });
    if (atHome) goHome(); else limit(goal);
    jump();
    crisp = false;
    dirty = true;
  };
  const homeScale = () => (homeView ? Math.max(fit, Math.min(width / homeView[2], height / homeView[3])) : fit);

  /* ==========================================================================
     WORLD: drawn once at a middle size for moving, and sharply when the map rests
     ========================================================================== */

  const drawWorld = (pen, line) => {
    const sea = pen.createLinearGradient(0, 0, 0, DATA.height);
    sea.addColorStop(0, '#143f61');
    sea.addColorStop(.5, '#2487aa');
    sea.addColorStop(1, '#143f61');
    pen.fillStyle = sea;
    pen.fill(sphere);
    pen.lineWidth = line;
    pen.setLineDash([line * 5, line * 4]);
    parallels.forEach((path, i) => {
      pen.strokeStyle = i ? 'rgba(255, 255, 255, .35)' : 'rgba(255, 255, 255, .7)';
      pen.stroke(path);
    });
    pen.setLineDash([]);
    pen.fillStyle = '#ffe3a3';
    pen.fill(land);
    pen.strokeStyle = '#c9a660';
    pen.lineWidth = line * .6;
    pen.stroke(land);
  };
  const world = document.createElement('canvas');
  world.width = DATA.width * 2;
  world.height = DATA.height * 2;
  world.getContext('2d').setTransform(2, 0, 0, 2, 0, 0);
  drawWorld(world.getContext('2d'), .8);

  let crisp = false;
  let restedAt = 0;
  const drawBase = (sharp) => {
    const k = cam.s * ratio;
    basePen.setTransform(1, 0, 0, 1, 0, 0);
    basePen.fillStyle = '#0d2636';
    basePen.fillRect(0, 0, base.width, base.height);
    basePen.setTransform(k, 0, 0, k, (width / 2 - cam.x * cam.s) * ratio, (height / 2 - cam.y * cam.s) * ratio);
    if (sharp) drawWorld(basePen, 1.3 / cam.s);
    else basePen.drawImage(world, 0, 0, DATA.width, DATA.height);
    crisp = sharp;
  };

  /* ==========================================================================
     WORDS AND SIGNS
     ========================================================================== */

  const write = (text, x, y, { size = 24, weight = 500, italic = false, align = 'center', color = '#fff', halo = HALO } = {}) => {
    livePen.font = `${italic ? 'italic ' : ''}${weight} ${size}px Roboto, Arial, sans-serif`;
    livePen.textAlign = align;
    livePen.textBaseline = 'middle';
    const lines = text.split('\n');
    lines.forEach((line, i) => {
      const lineY = y + (i - (lines.length - 1) / 2) * size;
      if (halo) {
        livePen.lineJoin = 'round';
        livePen.lineWidth = 6;
        livePen.strokeStyle = halo;
        livePen.strokeText(line, x, lineY);
      }
      livePen.fillStyle = color;
      livePen.fillText(line, x, lineY);
    });
  };
  const boxOf = (text, x, y, size, align) => {
    const lines = text.split('\n');
    const w = Math.max(...lines.map((line) => line.length)) * size * .5;
    const h = lines.length * size;
    const left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    return [left, y - h / 2, left + w, y + h / 2];
  };
  const meets = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

  /* Where the name of a current stands: part of the way, sideways and down in stage pixels, alignment. */
  const NAMES = {
    gs: [.55, -8, 12, 'right', 'Gulf Stream'],
    carib: [.75, 29, 34, 'right', 'Caribbean\nCurrent'],
    nad: [.45, -4, -23, 'center', 'North Atlantic\nDrift'],
    nor: [.6, 8, 25, 'left', 'Norwegian\nCurrent'],
    canary: [.6, -36, 20, 'right', 'Canary\nCurrent'],
    neca: [.4, -3, 22, 'center', 'North Equatorial\nCurrent'],
    lab: [.35, -6, 5, 'right', 'Labrador\nCurrent'],
    egc: [.35, -45, -17, 'center', 'East Greenland\nCurrent'],
    guinea: [.6, 12, -31, 'center', 'Guinea\nCurrent'],
    seca: [.4, -10, 39, 'center', 'South Equatorial\nCurrent'],
    brazil: [.6, -15, 3, 'right', 'Brazil\nCurrent'],
    sac: [.5, 1, -13, 'center', 'South Atlantic Current'],
    benguela: [.3, -13, -1, 'right', 'Benguela\nCurrent'],
    falk: [.5, 15, 1, 'left', 'Falkland\nCurrent'],
    acc2: [.45, 1, 22, 'center', 'West Wind Drift'],
    acc4: [.5, -4, 22, 'center', 'West Wind Drift'],
    humboldt: [.5, -37, 12, 'right', 'Humboldt (Peru)\nCurrent'],
    secpE: [.4, -4, 23, 'center', 'South Equatorial\nCurrent'],
    eac: [.55, 15, -13, 'left', 'East Australian\nCurrent'],
    kuro: [.45, 1, -3, 'right', 'Kuroshio\nCurrent'],
    npcA: [.6, -11, 54, 'center', 'North Pacific\nCurrent'],
    npcB: [.4, 2, 24, 'center', 'North Pacific\nCurrent'],
    alaska: [.55, -19, -3, 'center', 'Alaska Current'],
    cal: [.6, -21, 7, 'right', 'California\nCurrent'],
    necpE: [.6, 1, 22, 'center', 'North Equatorial\nCurrent'],
    necpW: [.35, -2, 22, 'center', 'North Equatorial\nCurrent'],
    oya: [.25, 13, -3, 'left', 'Oyashio\nCurrent'],
    seci: [.45, -5, -26, 'center', 'South Equatorial\nCurrent'],
    moz: [.6, 16, -12, 'right', 'Mozambique\nCurrent'],
    emad: [.5, 14, -3, 'left', 'East Madagascar\nCurrent'],
    agulhas: [.4, 24, -23, 'right', 'Agulhas\nCurrent'],
    sic: [.45, 0, -12, 'center', 'South Indian Current'],
    wa: [.15, 16, 44, 'center', 'West Australian\nCurrent'],
    monsoon: [.55, -1, 1, 'center', 'Monsoon Drift\n(seasonal)']
  };
  const drawNames = () => {
    /* The words of the map give way to zones, signs and names of currents. */
    const taken = view.avoid.map((at) => {
      const [x, y] = toScreen(DATA.places[at]);
      return [x - 48, y - 58, x + 48, y + 36];
    });
    [view.star, view.dot].filter(Boolean).forEach(({ at }) => {
      const [x, y] = toScreen(DATA.places[at]);
      taken.push([x - 40, y - 30, x + (view.star ? 250 : 40), y + 42]);
    });
    const small = clamp(15 + 3.6 * cam.s, 19, 24);     // names grow a little when the map is made larger
    if (view.names) {
      const list = view.seasonal ? [...view.show, 'monsoon'] : view.show;
      list.forEach((id) => {
        if (!NAMES[id]) return;
        const [part, dx, dy, align, text] = NAMES[id];
        const [x, y] = toScreen(placeOn(currents[id], part));
        taken.push(boxOf(text, x + dx, y + dy, small, align));
        write(text, x + dx, y + dy, { size: small, align });
      });
    }
    if (!view.labels) return;
    DATA.labels.forEach(({ text, at, kind }) => {
      const [x, y] = toScreen(at);
      const size = kind === 'line' ? 20 : 24;
      const area = boxOf(text, x, y, size, 'center');
      if (taken.some((other) => meets(area, other))) return;
      if (kind === 'land') write(text, x, y, { color: '#4a3300', halo: LAND_HALO });
      else write(text, x, y, { size, italic: kind === 'sea', weight: 400 });
    });
  };

  const path = (points) => {
    livePen.beginPath();
    let lift = true;
    points.forEach((point) => {
      if (!point) { lift = true; return; }
      const [x, y] = toScreen(point);
      if (lift) livePen.moveTo(x, y); else livePen.lineTo(x, y);
      lift = false;
    });
    livePen.stroke();
  };

  const drawBottle = (x, y, angle, ring) => {
    livePen.save();
    livePen.translate(x, y);
    livePen.scale(2.1, 2.1);
    if (ring) {
      livePen.strokeStyle = ring;
      livePen.lineWidth = 2;
      livePen.beginPath();
      livePen.arc(0, 0, 14, 0, Math.PI * 2);
      livePen.stroke();
    }
    livePen.rotate(angle);
    livePen.fillStyle = '#cdf0de';
    livePen.strokeStyle = '#12382c';
    livePen.lineWidth = 1.2;
    livePen.fillRect(-9, -5, 14, 10);
    livePen.strokeRect(-9, -5, 14, 10);
    livePen.fillRect(5, -2.5, 5, 5);
    livePen.strokeRect(5, -2.5, 5, 5);
    livePen.fillStyle = '#b0793f';
    livePen.fillRect(10, -2.5, 3, 5);
    livePen.fillStyle = '#f3dca0';
    livePen.fillRect(-6, -2.5, 8, 5);
    livePen.restore();
  };
  const drawCross = (x, y) => {
    [[HALO, 11], ['#fff', 5]].forEach(([color, line]) => {
      livePen.strokeStyle = color;
      livePen.lineWidth = line;
      livePen.beginPath();
      livePen.moveTo(x - 11, y - 11);
      livePen.lineTo(x + 11, y + 11);
      livePen.moveTo(x + 11, y - 11);
      livePen.lineTo(x - 11, y + 11);
      livePen.stroke();
    });
  };
  const drawDot = (x, y) => {
    livePen.fillStyle = '#0c2c40';
    livePen.strokeStyle = '#fff';
    livePen.lineWidth = 3;
    livePen.beginPath();
    livePen.arc(x, y, 8, 0, Math.PI * 2);
    livePen.fill();
    livePen.stroke();
  };
  const drawStar = (x, y, time) => {
    const size = 21 + (reduceMotion ? 0 : Math.sin(time / 260) * 3);
    livePen.fillStyle = '#ffd34d';
    livePen.strokeStyle = '#4b3700';
    livePen.lineWidth = 2;
    livePen.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? size * .45 : size;
      livePen.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
    }
    livePen.closePath();
    livePen.fill();
    livePen.stroke();
  };

  /** Hidden currents, places and bottles of a detective case. */
  const drawScene = ({ hidden, places, regions, bottles: marks }) => {
    hidden.forEach(({ ids, at = .5, tag, name }) => {
      if (!name) {
        livePen.setLineDash([12, 10]);
        livePen.lineWidth = 4;
        livePen.strokeStyle = 'rgba(255, 255, 255, .75)';
        ids.forEach((id) => path(DATA.currents.find((current) => current.id === id).points));
        livePen.setLineDash([]);
      }
      const [x, y] = toScreen(placeOn(currents[ids[0]], at));
      livePen.fillStyle = '#0c2c40';
      livePen.strokeStyle = '#fff';
      livePen.lineWidth = 3;
      livePen.beginPath();
      livePen.arc(x, y, 23, 0, Math.PI * 2);
      livePen.fill();
      livePen.stroke();
      write(tag, x, y + 1, { size: 28, weight: 700, halo: null });
      if (name) write(name[0], x + name[1], y + name[2], { weight: 700, align: name[3] });
    });
    regions.forEach(({ at, text, italic }) => {
      const [x, y] = toScreen(DATA.places[at]);
      write(text, x, y, { weight: 700, italic, color: '#4a3300', halo: LAND_HALO });
    });
    places.forEach(({ at, text, dx = 18, dy = 0, align = 'left' }) => {
      const [x, y] = toScreen(DATA.places[at]);
      drawDot(x, y);
      write(text, x + dx, y + dy, { align });
    });
    marks.forEach(({ from, to, dropped, found }) => {
      const a = toScreen(DATA.places[from]);
      const b = toScreen(DATA.places[to]);
      drawCross(...a);
      write(dropped[0], a[0] + dropped[1], a[1] + dropped[2], { align: dropped[3] });
      drawBottle(b[0], b[1], -.4);
      write(found[0], b[0] + found[1], b[1] + found[2], { align: found[3] });
    });
  };

  /* ==========================================================================
     CURRENTS: moving streaks, without arrow heads
     ========================================================================== */

  const COLORS = {
    warm: { track: 'rgba(255, 105, 70, .5)', streak: ['#ff4d2e', '#ff7a3f', '#ff9a50', '#ffb35c'] },
    cold: { track: 'rgba(140, 200, 255, .5)', streak: ['#e2f4ff', '#b8dcff', '#8ac4ff', '#6ab2ff'] }
  };
  const makeStreak = (current, part) => ({
    current,
    part,
    speed: .55 / 16.7 / current.length * (.8 + Math.random() * .4),
    dx: (Math.random() * 2 - 1) * 2.2,
    dy: (Math.random() * 2 - 1) * 2.2
  });
  const fillStreaks = () => {
    const kept = streaks.filter(({ current }) => view.show.includes(current.id));
    const old = new Set(kept.map(({ current }) => current.id));
    streaks = kept;
    view.show.filter((id) => !old.has(id)).forEach((id) => {
      const count = Math.round(6 + currents[id].length / 5);
      for (let i = 0; i < count; i++) streaks.push(makeStreak(currents[id], (i + Math.random()) / count));
    });
  };
  const moveStreaks = (passed) => {
    streaks.forEach((streak) => {
      streak.part += streak.speed * passed * (reduceMotion ? .3 : 1);
      if (streak.part >= 1) Object.assign(streak, makeStreak(streak.current, streak.part - 1));
    });
  };
  const drawCurrents = () => {
    livePen.lineCap = 'round';
    livePen.lineJoin = 'round';
    livePen.lineWidth = 4;
    view.show.forEach((id) => {
      livePen.strokeStyle = COLORS[currents[id].kind].track;
      path(currents[id].points);
    });
    if (view.seasonal) {
      const { points } = currents.monsoon;
      livePen.setLineDash([1, 9]);
      livePen.lineWidth = 5;
      livePen.strokeStyle = '#fff';
      path(points);
      livePen.setLineDash([]);
    }
    /* Streaks of one colour are drawn together. */
    const groups = new Map();
    streaks.forEach(({ current, part, dx, dy }) => {
      const edge = part < .06 || part > .94 ? '80' : '';
      const color = COLORS[current.kind].streak[Math.min(3, Math.floor(part * 4))] + edge;
      if (!groups.has(color)) groups.set(color, []);
      const tail = Math.min(.12, 9 / current.length);
      groups.get(color).push(placeOn(current, part - tail), placeOn(current, part), dx, dy);
    });
    livePen.lineWidth = 3;
    groups.forEach((list, color) => {
      livePen.strokeStyle = color;
      livePen.beginPath();
      for (let i = 0; i < list.length; i += 4) {
        const dx = list[i + 2] * cam.s;
        const dy = list[i + 3] * cam.s;
        const a = toScreen(list[i]);
        const b = toScreen(list[i + 1]);
        livePen.moveTo(a[0] + dx, a[1] + dy);
        livePen.lineTo(b[0] + dx, b[1] + dy);
      }
      livePen.stroke();
    });
  };

  /* ==========================================================================
     BOTTLES
     ========================================================================== */

  /** Put a bottle in the sea. route: ids of the currents one after the other; an empty route: calm water. */
  const drop = (zone, at, route) => {
    const bottle = { zone, at: DATA.places[at], route: [...route], current: null, part: 0, angle: -.3, age: 0, done: false };
    bottle.trail = [bottle.at];
    if (route.length) {
      bottle.current = currents[bottle.route.shift()];
      let nearest = Infinity;
      bottle.current.points.forEach(([x, y]) => { nearest = Math.min(nearest, Math.hypot(x - bottle.at[0], y - bottle.at[1])); });
      for (let n = 0; n <= bottle.current.count; n++) {
        const [x, y] = placeOn(bottle.current, n / bottle.current.count);
        if (Math.hypot(x - bottle.at[0], y - bottle.at[1]) <= nearest + .6) { bottle.part = n / bottle.current.count; break; }
      }
      bottle.at = placeOn(bottle.current, bottle.part);
      bottle.trail = [bottle.at];
    }
    bottles.push(bottle);
    dirty = true;
  };
  const moveBottles = (passed) => {
    bottles.forEach((bottle) => {
      if (bottle.done) return;
      bottle.age += passed;
      if (!bottle.current) {
        if (bottle.age > 1800) { bottle.done = true; onArrive(bottle.zone); }
        return;
      }
      bottle.part += .14 * passed / bottle.current.length;
      const ended = bottle.part >= 1;
      const next = placeOn(bottle.current, bottle.part);
      const step = Math.hypot(next[0] - bottle.at[0], next[1] - bottle.at[1]);
      if (step > .001) bottle.angle = Math.atan2(next[1] - bottle.at[1], next[0] - bottle.at[0]);
      if (step > 60) bottle.trail.push(null, next);           // over the edge of the map
      else {
        const last = bottle.trail[bottle.trail.length - 1];
        if (Math.hypot(next[0] - last[0], next[1] - last[1]) > 2.5) bottle.trail.push(next);
      }
      bottle.at = next;
      if (!ended) return;
      if (bottle.route.length) {
        bottle.current = currents[bottle.route.shift()];
        bottle.part = 0;
      } else {
        bottle.done = true;
        onArrive(bottle.zone);
      }
    });
  };
  const drawBottles = (time) => {
    livePen.setLineDash([5, 9]);
    livePen.lineWidth = 4;
    livePen.strokeStyle = '#fff';
    bottles.forEach(({ trail }) => path(trail));
    livePen.setLineDash([]);
    bottles.forEach(({ at, angle, current, done }) => {
      const [x, y] = toScreen(at);
      const bob = reduceMotion || (current && !done) ? 0 : Math.sin(time / 300) * 3;
      drawBottle(x, y + bob, angle, current && !done ? (current.kind === 'warm' ? '#ffa06a' : '#c4e8ff') : null);
    });
  };

  /* ==========================================================================
     FRAMES: nothing is drawn while nothing moves
     ========================================================================== */

  let last = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    const passed = Math.min(120, now - last);
    last = now;
    if (!width || !box.offsetParent) return;

    const ease = reduceMotion ? 1 : 1 - Math.exp(-passed / 150);
    let moving = false;
    ['x', 'y', 's'].forEach((key) => {
      const rest = goal[key] - cam[key];
      if (!rest) return;
      moving = true;
      cam[key] = Math.abs(rest) < (key === 's' ? goal.s * .0006 : .3 / goal.s) ? goal[key] : cam[key] + rest * ease;
    });
    if (moving || dirty) restedAt = now;
    if (moving || dirty) {
      drawBase(false);
      onMove(toScreen);
    } else if (!crisp && now - restedAt > 90) {
      drawBase(true);
    }
    if (!moving && !dirty && !streaks.length && !bottles.length && !view.star) return;
    dirty = false;

    moveStreaks(passed);
    moveBottles(passed);
    livePen.setTransform(1, 0, 0, 1, 0, 0);
    livePen.clearRect(0, 0, live.width, live.height);
    livePen.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawCurrents();
    drawNames();
    if (view.scene) drawScene(view.scene);
    if (view.dot) {
      const [x, y] = toScreen(DATA.places[view.dot.at]);
      drawDot(x, y);
      write(view.dot.text, x, y + 28);
    }
    if (view.star) {
      const [x, y] = toScreen(DATA.places[view.star.at]);
      drawStar(x, y, now);
      write(view.star.text, x + 60, y - 8, { align: 'left' });
    }
    drawBottles(now);
  };

  /* ==========================================================================
     FINGERS: one finger moves the map, two fingers zoom
     ========================================================================== */

  const fingers = new Map();
  let start = null;
  let dragged = false;
  const pointIn = (event) => {
    const area = box.getBoundingClientRect();
    return [(event.clientX - area.left) * width / area.width, (event.clientY - area.top) * height / area.height];
  };
  const middle = () => {
    const list = [...fingers.values()];
    const x = list.reduce((sum, point) => sum + point[0], 0) / list.length;
    const y = list.reduce((sum, point) => sum + point[1], 0) / list.length;
    return { x, y, gap: list.length > 1 ? Math.hypot(list[0][0] - list[1][0], list[0][1] - list[1][1]) : 0 };
  };
  box.addEventListener('pointerdown', (event) => {
    if (event.isPrimary) {
      fingers.clear();
      dragged = false;
    }
    if (event.button || fingers.size > 1 || event.target.closest('.map-tools')) return;
    fingers.set(event.pointerId, pointIn(event));
    start = middle();
  });
  window.addEventListener('pointermove', (event) => {
    if (!fingers.has(event.pointerId)) return;
    fingers.set(event.pointerId, pointIn(event));
    const now = middle();
    if (!dragged && fingers.size < 2 && Math.hypot(now.x - start.x, now.y - start.y) < 10) return;
    dragged = true;
    jump();
    if (fingers.size > 1 && start.gap > 20) zoomAt(goal, now.gap / start.gap, start.x, start.y);
    goal.x -= (now.x - start.x) / goal.s;
    goal.y -= (now.y - start.y) / goal.s;
    limit(goal);
    jump();
    start = now;
    dirty = true;
  });
  const lift = (event) => {
    if (!fingers.delete(event.pointerId) || !fingers.size) return;
    start = middle();
  };
  window.addEventListener('pointerup', lift);
  window.addEventListener('pointercancel', lift);
  /* The end of a drag is not a tap on a zone. */
  box.addEventListener('click', (event) => {
    if (!dragged || !event.detail) return;
    dragged = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  box.addEventListener('wheel', (event) => {
    event.preventDefault();
    const [x, y] = pointIn(event);
    zoomAt(goal, Math.exp(-clamp(event.deltaY, -200, 200) * .0022), x, y);
  }, { passive: false });
  box.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!step || event.target !== box) return;
    event.preventDefault();
    goal.x += step[0] * 120 / goal.s;
    goal.y += step[1] * 120 / goal.s;
    limit(goal);
  });

  document.fonts.ready.then(() => { dirty = true; });
  requestAnimationFrame(frame);

  return {
    /** Change what is on the map; only the given parts change. */
    show(change) {
      view = { ...view, ...change };
      fillStreaks();
      dirty = true;
    },
    /** name of a region in MAP_DATA.views, or null for the whole world */
    look(region, quick) {
      homeView = region ? DATA.views[region] : null;
      goHome();
      if (quick || !width) jump();
      dirty = true;
    },
    home: goHome,
    zoom(factor) { zoomAt(goal, factor, width / 2, height / 2); },
    zoomState: () => ({ closest: goal.s >= fit * MAX_ZOOM * .999, widest: goal.s <= fit * 1.001 }),
    drop,
    clearBottles() { bottles = []; dirty = true; },
    drifting: () => bottles.some(({ done }) => !done),
    resize,
    currents: Object.values(currents).map(({ id, kind }) => ({ id, kind }))
  };
};
