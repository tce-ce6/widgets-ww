/* Linear Inequalities in real life (wg262): the three scenarios and all on-screen text.
   S holds the numbers of a scenario; S.n is the number of boxes, weeks or videos. */
(function () {
  'use strict';

  const X = '<i>x</i>';
  const rs = (v) => `₹${Number(v).toLocaleString('en-IN')}`;
  const neg = (v) => String(v).replace('-', '−');
  const rand = (a, b, st = 1) => a + st * Math.floor(Math.random() * ((b - a) / st + 1));
  const shuffle = (list) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  // A quotient as text: exact if it has at most 2 decimals, otherwise rounded.
  // A rounded value is never shown as a whole number (4.995 stays 4.995, not 5).
  function quotient(q) {
    for (let dp = 0; dp <= 2; dp++) {
      const v = Number(q.toFixed(dp));
      if (Math.abs(v - q) < 1e-9) return { s: String(v), exact: true, dp };
    }
    let dp = 2;
    while (Number.isInteger(Number(q.toFixed(dp))) && dp < 5) dp++;
    return { s: String(Number(q.toFixed(dp))), exact: false, dp };
  }
  const fmt = (v) => neg(quotient(v).s);
  const roundNote = (Q) => (Q.exact ? '' : ` Round to ${Q.dp} decimal places.`);
  const eqSign = (Q) => (Q.exact ? '=' : '≈');

  // question builders: the right answer plus up to three different wrong ones, shuffled
  function options(correct, wrong) {
    const c = String(correct);
    const others = [...new Set(wrong.map(String))].filter((w) => w !== c && !/NaN|Infinity/.test(w)).slice(0, 3);
    const opts = shuffle([c, ...others]);
    return { opts, ans: opts.indexOf(c) };
  }
  const mcq = (q, correct, wrong, hint, why) => ({ type: 'mcq', q, hint, why, ...options(correct, wrong) });
  const num = (correct, wrong, hint) => ({ label: 'Choose the number', hint, ...options(correct, wrong) });
  const SIGNS = ['≤', '≥', '<', '>'];
  const sign = (correct, hint) => ({ label: 'Choose the sign', hint, opts: SIGNS, ans: SIGNS.indexOf(correct) });

  // whole numbers from 0 to m, for a set
  const upTo = (m) => (m <= 4 ? Array.from({ length: m + 1 }, (_, i) => i).join(', ') : `0, 1, 2, …, ${m}`);
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  /* ---------- 1. lift: person + box × x ≤ capacity ---------- */
  const lift = {
    key: 'lift',
    tab: 'Lift and boxes',
    title: 'How many boxes can go up in the lift?',
    lede: 'A person wants to take some identical boxes up in a lift. The total weight must not be more than the lift’s capacity. Find the greatest number of boxes the lift can carry.',
    fields: [
      { k: 'C', label: 'Lift capacity', unit: 'kg', min: 100, max: 1500, step: 10 },
      { k: 'p', label: 'Weight of person', unit: 'kg', min: 20, max: 150, step: 1 },
      { k: 'b', label: 'Weight of each box', unit: 'kg', min: 1, max: 200, step: 1 },
    ],
    S: { C: 500, p: 60, b: 50, n: 1 },
    add: '+ Add box',
    rem: '− Remove box',
    count: 'Boxes',
    check: 'Check: is this the most boxes?',
    val: (S) => S.p + S.n * S.b,
    best: (S) => Math.floor((S.C - S.p) / S.b),
    bad: (S) => S.p + S.n * S.b > S.C,
    setup(S) {
      if (S.p > S.C) return 'The person alone is heavier than the lift capacity. Increase the capacity or reduce the person’s weight.';
      if (this.best(S) < 1) return 'Not even one box fits. Increase the capacity or use lighter boxes.';
      return '';
    },
    status(S, solved) {
      const L = this.val(S);
      const over = L > S.C;
      return {
        read: `Load ${L} / <small>${S.C} kg</small>`,
        lamp: solved ? ['▲ Going up', 'go'] : ['Overload', over ? 'on' : ''],
        sum: `Load = ${S.p} + ${S.n} × ${S.b} = ${L} kg `,
        note: over ? `(more than ${S.C} kg)` : `(within ${S.C} kg)`,
        ok: !over,
      };
    },
    judge(S) {
      const L = this.val(S);
      if (L > S.C) return { kind: 'bad', t: 'The lift is overloaded', d: `The load is ${L} kg, which is more than ${S.C} kg. Remove a box and check again.` };
      if (S.C - L >= S.b) return { kind: 'more', t: 'There’s room for more', d: `${S.C - L} kg of capacity is still unused, and one more box weighs only ${S.b} kg. Try adding a box.` };
      return { kind: 'good', t: `Correct! ${count(S.n, 'box is', 'boxes is')} the most.`, d: `One more box would make the load ${L + S.b} kg, which is more than ${S.C} kg.` };
    },
    quiz(S) {
      const { C, p, b } = S;
      const r = C - p;
      const Q = quotient(r / b);
      const m = this.best(S);
      return [
        mcq(`What does the variable ${X} stand for?`, 'The number of boxes',
          ['The weight of each box', 'The capacity of the lift', 'The total weight in the lift'],
          'Look at the question: what are we trying to find?',
          `We want to find how many boxes, so ${X} = number of boxes.`),
        mcq('What is the constraint (the condition that must always be true)?', 'Total weight must be at most the capacity',
          ['Total weight must be at least the capacity', 'Total weight must be equal to the capacity', 'The boxes must weigh less than the person'],
          'The lift is unsafe if the load goes over the capacity. Is a load exactly equal to the capacity safe?',
          '“Not more than” means “less than or equal to”, so the sign is ≤.'),
        mcq('Which inequality describes the situation?', `${p} + ${b}${X} ≤ ${C}`,
          [`${p}${X} + ${b} ≤ ${C}`, `${p} + ${b}${X} ≥ ${C}`, `${p} + ${X} ≤ ${C}`],
          'Total weight = weight of person + (weight of one box × number of boxes).',
          `Person (${p} kg) + ${X} boxes of ${b} kg each must be ≤ ${C} kg.`),
        { type: 'fill', q: `Subtract ${p} from both sides of ${p} + ${b}${X} ≤ ${C}.`, lhs: `${b}${X}`,
          parts: [sign('≤', 'Subtracting the same number from both sides keeps the sign the same.'),
            num(r, [C + p, C, C - b, r + 10], `Work out ${C} − ${p}.`)],
          why: `${C} − ${p} = ${r}, and the sign stays ≤.` },
        { type: 'fill', q: `Divide both sides of ${b}${X} ≤ ${r} by ${b}.${roundNote(Q)}`, lhs: X,
          parts: [sign('≤', `Dividing by a positive number (${b}) keeps the sign the same.`),
            num(Q.s, [fmt(C / b), fmt(b / r), fmt(r - b), fmt(r / b + 1)], `Work out ${r} ÷ ${b}.`)],
          why: `${r} ÷ ${b} ${eqSign(Q)} ${Q.s}. ${b} is positive, so the sign stays ≤.` },
        mcq(`${X} ≤ ${Q.s} and ${X} must be a whole number. What is the greatest number of boxes?`, m, [m + 1, m - 1, m + 2],
          `Pick the greatest whole number that is still ≤ ${Q.s}.`,
          `${p} + ${m} × ${b} = ${p + m * b} kg, which is within ${C} kg. But ${m + 1} boxes make ${p + (m + 1) * b} kg.`),
      ];
    },
    solution(S) {
      const { C, p, b } = S;
      const r = C - p;
      const q = r / b;
      const Q = quotient(q);
      const m = this.best(S);
      return {
        steps: [
          [`Let the number of boxes be ${X}. The total weight must not be more than the capacity.`, 'weight of person + weight of boxes ≤ capacity'],
          ['Write it as a linear inequality.', `${p} + ${b}${X} ≤ ${C}`],
          [`Subtract ${p} from both sides.`, `${b}${X} ≤ ${C} − ${p} &nbsp;⇒&nbsp; ${b}${X} ≤ ${r}`],
          [`Divide both sides by ${b} (a positive number, so the sign stays the same).`, `${X} ≤ ${r}/${b} ${eqSign(Q)} ${Q.s}`],
          ['The number of boxes must be a whole number.', `${X} ∈ { ${upTo(m)} }`],
        ],
        answer: `The greatest number of boxes the person can take is <b>${m}</b>.`
          + (Number.isInteger(q) ? '' : ` (${Q.s} is not a whole number, so take the greatest whole number less than it.)`),
        line: { q, m, label: Q.s, on: (i) => i <= m },
        cap: 'Filled dots are the numbers of boxes that are allowed.',
      };
    },
    random() {
      const b = rand(5, 80, 5);
      const p = rand(40, 90);
      const k = rand(2, 12);
      return { C: Math.ceil((p + b * k + Math.random() * (b - 1)) / 10) * 10, p, b };
    },
  };

  /* ---------- 2. savings: saved + weekly × x ≥ price ---------- */
  const savings = {
    key: 'savings',
    tab: 'Saving for a cycle',
    title: 'How many weeks until Riya can buy the cycle?',
    lede: 'Riya already has some money saved and adds the same amount every week. She needs at least the price of the cycle. Find the least number of weeks she must save.',
    fields: [
      { k: 'T', label: 'Price of the cycle', pre: '₹', min: 100, max: 5000, step: 10 },
      { k: 'a', label: 'Money already saved', pre: '₹', min: 0, max: 3000, step: 10 },
      { k: 's', label: 'Money saved each week', pre: '₹', min: 10, max: 1000, step: 10 },
    ],
    S: { T: 620, a: 200, s: 50, n: 1 },
    add: '+ Save one more week',
    rem: '− Remove a week',
    count: 'Weeks',
    check: 'Check: is this the fewest weeks?',
    val: (S) => S.a + S.n * S.s,
    best: (S) => Math.ceil((S.T - S.a) / S.s),
    bad: () => false,
    setup(S) {
      if (S.a >= S.T) return 'Riya already has enough money, so she doesn’t need to save at all. Increase the price or reduce the money already saved.';
      return '';
    },
    status(S, solved) {
      const V = this.val(S);
      const ok = V >= S.T;
      return {
        read: `Saved ${rs(V)} / <small>goal ${rs(S.T)}</small>`,
        lamp: solved ? ['Buy the cycle!', 'go'] : ['Goal reached', ok ? 'go' : ''],
        sum: `Saved = ${rs(S.a)} + ${S.n} × ${rs(S.s)} = ${rs(V)} `,
        note: ok ? `(at least ${rs(S.T)})` : `(short by ${rs(S.T - V)})`,
        ok,
      };
    },
    judge(S) {
      const V = this.val(S);
      const w = count(S.n - 1, 'week', 'weeks');
      if (V < S.T) return { kind: 'more', t: 'Not enough yet', d: `Riya has ${rs(V)}, which is ${rs(S.T - V)} less than the price. Save for another week.` };
      if (V - S.s >= S.T) return { kind: 'bad', t: 'She could buy it sooner', d: `After ${w} she would already have ${rs(V - S.s)}, which is enough. Remove a week and check again.` };
      return { kind: 'good', t: `Correct! ${count(S.n, 'week is', 'weeks is')} the least.`, d: `After ${w} she would have only ${rs(V - S.s)}, which is less than ${rs(S.T)}.` };
    },
    quiz(S) {
      const { T, a, s } = S;
      const r = T - a;
      const q = r / s;
      const Q = quotient(q);
      const m = this.best(S);
      return [
        mcq(`What does the variable ${X} stand for?`, 'The number of weeks',
          ['The money saved each week', 'The price of the cycle', 'The total money saved'],
          'Look at the question: what are we trying to find?',
          `We want to find how many weeks, so ${X} = number of weeks.`),
        mcq('What is the constraint (the condition that must be true for Riya to buy the cycle)?', 'Money saved must be at least the price',
          ['Money saved must be at most the price', 'Money saved must be equal to the price', 'Weekly savings must be more than the price'],
          'Riya can buy the cycle if she has the price or more. Can she buy it with exactly the price?',
          '“At least” means “greater than or equal to”, so the sign is ≥.'),
        mcq('Which inequality describes the situation?', `${a} + ${s}${X} ≥ ${T}`,
          [`${a}${X} + ${s} ≥ ${T}`, `${a} + ${s}${X} ≤ ${T}`, `${s} + ${a} ≥ ${T}${X}`],
          'Money saved = money already saved + (money saved each week × number of weeks).',
          `${rs(a)} + ${rs(s)} for each of ${X} weeks must be ≥ ${rs(T)}.`),
        { type: 'fill', q: `Subtract ${a} from both sides of ${a} + ${s}${X} ≥ ${T}.`, lhs: `${s}${X}`,
          parts: [sign('≥', 'Subtracting the same number from both sides keeps the sign the same.'),
            num(r, [T + a, T, T - s, r + 10, r + 100], `Work out ${T} − ${a}.`)],
          why: `${T} − ${a} = ${r}, and the sign stays ≥.` },
        { type: 'fill', q: `Divide both sides of ${s}${X} ≥ ${r} by ${s}.${roundNote(Q)}`, lhs: X,
          parts: [sign('≥', `Dividing by a positive number (${s}) keeps the sign the same.`),
            num(Q.s, [fmt(T / s), fmt(s / r), fmt(r - s), fmt(q + 1), fmt(q + 2)], `Work out ${r} ÷ ${s}.`)],
          why: `${r} ÷ ${s} ${eqSign(Q)} ${Q.s}. ${s} is positive, so the sign stays ≥.` },
        mcq(`${X} ≥ ${Q.s} and ${X} must be a whole number. What is the least number of weeks?`, m, [m - 1, m + 1, m + 2],
          `Pick the smallest whole number that is still ≥ ${Q.s}.`,
          `After ${count(m, 'week', 'weeks')}: ${rs(a + m * s)}, enough for ${rs(T)}. After ${count(m - 1, 'week', 'weeks')}: only ${rs(a + (m - 1) * s)}.`),
      ];
    },
    solution(S) {
      const { T, a, s } = S;
      const r = T - a;
      const q = r / s;
      const Q = quotient(q);
      const m = this.best(S);
      return {
        steps: [
          [`Let the number of weeks be ${X}. The money saved must be at least the price.`, `money already saved + money saved in ${X} weeks ≥ price`],
          ['Write it as a linear inequality.', `${a} + ${s}${X} ≥ ${T}`],
          [`Subtract ${a} from both sides.`, `${s}${X} ≥ ${T} − ${a} &nbsp;⇒&nbsp; ${s}${X} ≥ ${r}`],
          [`Divide both sides by ${s} (a positive number, so the sign stays the same).`, `${X} ≥ ${r}/${s} ${eqSign(Q)} ${Q.s}`],
          ['The number of weeks must be a whole number.', `${X} ∈ { ${m}, ${m + 1}, ${m + 2}, … }`],
        ],
        answer: `The least number of weeks Riya must save is <b>${m}</b>.`
          + (Number.isInteger(q) ? '' : ` (${Q.s} is not a whole number, so take the smallest whole number greater than it.)`),
        line: { q, m, label: Q.s, on: (i) => i >= m, more: true },
        cap: 'Filled dots are the numbers of weeks that work. The solution carries on to the right.',
      };
    },
    random() {
      const s = rand(20, 200, 10);
      const a = rand(0, 500, 10);
      const k = rand(2, 12);
      return { T: Math.ceil((a + s * (k - 1) + 1 + Math.random() * (s - 1)) / 10) * 10, a, s };
    },
  };

  /* ---------- 3. battery: start − use × x > safe level (the sign flips) ---------- */
  const battery = {
    key: 'battery',
    tab: 'Phone battery',
    title: 'How many videos can Arjun watch?',
    lede: 'Arjun’s phone is charged, and each short video uses the same amount of battery. He wants the battery to stay above a safe level. Find the greatest number of videos he can watch.',
    fields: [
      { k: 'B', label: 'Battery at the start', unit: '%', min: 30, max: 100, step: 1 },
      { k: 'u', label: 'Battery used by each video', unit: '%', min: 2, max: 25, step: 1 },
      { k: 'L', label: 'Battery must stay above', unit: '%', min: 5, max: 50, step: 1 },
    ],
    S: { B: 90, u: 8, L: 20, n: 1 },
    add: '+ Watch a video',
    rem: '− Remove a video',
    count: 'Videos',
    check: 'Check: is this the most videos?',
    val: (S) => S.B - S.n * S.u,
    best: (S) => Math.ceil((S.B - S.L) / S.u) - 1,
    bad: (S) => S.B - S.n * S.u <= S.L,
    setup(S) {
      if (S.B <= S.L) return 'The battery is not above the safe level even before any videos. Increase the starting battery or lower the safe level.';
      if (this.best(S) < 1) return 'Not even one video can be watched. Use less battery for each video or lower the safe level.';
      return '';
    },
    status(S, solved) {
      const V = this.val(S);
      const low = V <= S.L;
      return {
        read: `Battery ${Math.max(0, V)}% / <small class="sm">keep above ${S.L}%</small>`,
        lamp: solved ? ['Battery safe', 'go'] : ['Low battery', low ? 'on' : ''],
        sum: `Battery = ${S.B}% − ${S.n} × ${S.u}% = ${neg(V)}% `,
        note: low ? `(not above ${S.L}%)` : `(above ${S.L}%)`,
        ok: !low,
      };
    },
    judge(S) {
      const V = this.val(S);
      if (V === S.L) return { kind: 'bad', t: 'Exactly at the limit', d: `The battery would be exactly ${S.L}%, but it must stay above ${S.L}%. Remove a video and check again.` };
      if (V < 0) return { kind: 'bad', t: 'Battery too low', d: 'The battery would run out before the videos end. Remove a video and check again.' };
      if (V < S.L) return { kind: 'bad', t: 'Battery too low', d: `The battery would be ${V}%, which is below ${S.L}%. Remove a video and check again.` };
      if (V - S.u > S.L) return { kind: 'more', t: 'He can watch more', d: `One more video would leave ${V - S.u}%, which is still above ${S.L}%. Try adding a video.` };
      return {
        kind: 'good',
        t: `Correct! ${count(S.n, 'video is', 'videos is')} the most.`,
        d: V - S.u < 0 ? 'The battery would run out during one more video.' : `One more video would leave ${V - S.u}%, which is not above ${S.L}%.`,
      };
    },
    quiz(S) {
      const { B, u, L } = S;
      const r = B - L;
      const q = r / u;
      const Q = quotient(q);
      const m = this.best(S);
      const next = B - (m + 1) * u;
      return [
        mcq(`What does the variable ${X} stand for?`, 'The number of videos',
          ['The battery used by each video', 'The battery left', 'The safe battery level'],
          'Look at the question: what are we trying to find?',
          `We want to find how many videos, so ${X} = number of videos.`),
        mcq('What is the constraint (the condition that must always be true)?', 'Battery left must be more than the safe level',
          ['Battery left must be at least the safe level', 'Battery left must be less than the safe level', 'Battery left must be exactly the safe level'],
          'The battery must stay above the safe level. Is being exactly at the safe level allowed?',
          '“Above” means strictly greater than, so the sign is &gt;. Being exactly equal is not allowed.'),
        mcq('Which inequality describes the situation?', `${B} − ${u}${X} &gt; ${L}`,
          [`${B} + ${u}${X} &gt; ${L}`, `${B} − ${u}${X} ≥ ${L}`, `${u} − ${B}${X} &gt; ${L}`],
          'Each video uses battery, so the battery goes down: battery at start − (battery per video × number of videos).',
          `${B}% minus ${u}% for each of ${X} videos must stay &gt; ${L}%.`),
        { type: 'fill', q: `Subtract ${B} from both sides of ${B} − ${u}${X} &gt; ${L}.`, lhs: `−${u}${X}`,
          parts: [sign('>', 'Subtracting the same number from both sides keeps the sign the same.'),
            num(`−${r}`, [r, `−${L + B}`, L + B], `Work out ${L} − ${B}. Is the result positive or negative?`)],
          why: `${L} − ${B} = −${r}, and the sign stays &gt;.` },
        { type: 'fill', q: `Divide both sides of −${u}${X} &gt; −${r} by −${u}. Careful with the sign!${roundNote(Q)}`, lhs: X,
          parts: [sign('<', `You are dividing by a negative number (−${u}), so the sign must be reversed.`),
            num(Q.s, [`−${Q.s}`, fmt(u / r), fmt(r - u), fmt(q + 1)], `Work out −${r} ÷ −${u}. A negative divided by a negative is positive.`)],
          why: `Dividing by a negative number reverses the sign: &gt; becomes &lt;. And −${r} ÷ −${u} ${eqSign(Q)} ${Q.s}.` },
        mcq(`${X} &lt; ${Q.s} and ${X} must be a whole number. What is the greatest number of videos?`, m, [m + 1, m - 1, m + 2],
          Number.isInteger(q) ? `${X} must be less than ${q}, so ${q} itself is not allowed.` : `Pick the greatest whole number that is less than ${Q.s}.`,
          `After ${count(m, 'video', 'videos')}: ${B - m * u}%, above ${L}%. After ${m + 1} videos: ${next < 0 ? 'the battery would run out' : `${next}%, not above ${L}%`}.`),
      ];
    },
    solution(S) {
      const { B, u, L } = S;
      const r = B - L;
      const q = r / u;
      const Q = quotient(q);
      const m = this.best(S);
      const whole = Number.isInteger(q);
      return {
        steps: [
          [`Let the number of videos be ${X}. The battery left must be more than the safe level.`, 'battery at start − battery used &gt; safe level'],
          ['Write it as a linear inequality.', `${B} − ${u}${X} &gt; ${L}`],
          [`Subtract ${B} from both sides.`, `−${u}${X} &gt; ${L} − ${B} &nbsp;⇒&nbsp; −${u}${X} &gt; −${r}`],
          [`Divide both sides by −${u}. Dividing by a negative number reverses the sign: “&gt;” becomes “&lt;”.`, `${X} &lt; ${r}/${u} ${eqSign(Q)} ${Q.s}`, 'flip'],
          ['The number of videos must be a whole number.', `${X} ∈ { ${upTo(m)} }`],
        ],
        answer: `The greatest number of videos Arjun can watch is <b>${m}</b>.`
          + (whole ? ` (${X} must be less than ${q}, so ${q} itself is not allowed.)` : ` (${Q.s} is not a whole number, so take the greatest whole number less than it.)`),
        line: { q, m, label: Q.s, on: (i) => i <= m, ring: whole },
        cap: 'Filled dots are the numbers of videos that are allowed.',
      };
    },
    random() {
      const u = rand(4, 15);
      const L = rand(10, 30, 5);
      const k = rand(2, 12);
      return { B: Math.min(100, L + u * k + rand(1, u)), u, L };
    },
  };

  window.LINEQ_CONTENT = {
    scenarios: [lift, savings, battery],
    rs,
    text: {
      setNumbers: 'Set the numbers',
      newNumbers: 'Give me new numbers',
      tryIt: 'Try it out',
      adjust: 'Adjust the numbers',
      build: 'Build the inequality',
      quizTitle: 'Now build the inequality',
      solutionTitle: 'The linear inequality and its solution',
      progress: (i, n) => `Question ${i} of ${n}`,
      allDone: 'All questions done!',
      notQuite: 'Not quite.',
      fillAll: 'Choose a sign and a number first.',
      check: 'Check',
      next: 'Next Question',
      seeSolution: 'See the solution',
      notAllowed: 'not allowed',
    },
    // How to play: sel is what the spotlight boxes
    tour: {
      play: [
        { sel: '#tabs', text: 'Choose a situation: the lift, the cycle or the phone battery.' },
        { sel: '#fields', text: 'Drag the sliders or type in the yellow boxes to set the numbers.' },
        { sel: '#tryRow', text: 'Add or remove one at a time. Hold the button down to go faster.' },
        { sel: '#scene', text: 'Watch the picture change. The bar below it shows the working.' },
        { sel: '#checkBtn', text: 'Think you have found the answer? Press Check. When it is correct, you can build the inequality.' },
      ],
      mcq: [
        { sel: '#quizWork', text: 'Read the question and tap the answer you think is correct. If it is wrong, read the hint and try again.' },
        { sel: '#quizClose', text: 'Tap the cross to go back to the numbers. Your place in the questions is kept.' },
      ],
      fill: [
        { sel: '#quizWork', text: 'Tap a sign and a number to fill the two boxes. Then press Check.' },
        { sel: '#quizClose', text: 'Tap the cross to go back to the numbers. Your place in the questions is kept.' },
      ],
      solution: [
        { sel: '#quizCard', text: 'Here is the full solution, step by step, with the answer on a number line.' },
        { sel: '#quizClose', text: 'Tap the cross to go back to the numbers.' },
      ],
    },
  };
}());
