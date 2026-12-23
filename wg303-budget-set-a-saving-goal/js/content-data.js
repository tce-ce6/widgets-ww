/* All the text, goals and amounts of Set a Savings Goal (wg303). Change them here, not in script.js.
   Text in {…} is filled in by the widget. */
window.WIDGET_DATA = {
  intro: {
    saving: { title: 'What is saving?', text: 'Keeping part of your free money<br>aside to use later.', sum: ['Income', 'Expenses', 'Free money'] },
    title: 'Plan a goal in <i>3</i> questions',
    questions: [
      { title: 'What for?', text: 'The goal', icon: 'target' },
      { title: 'How much?', text: 'The amount', icon: 'coin' },
      { title: 'By when?', text: 'The months', icon: 'calendar' }
    ],
    formula: 'Amount &nbsp;÷&nbsp; Months &nbsp;= <b>Monthly saving</b>',
    example: '<b>Shoes:</b> ₹2,400 in 6 months<br><b>₹2,400 ÷ 6 = ₹400 a month</b>',
    fits: 'Fits in free money'
  },

  labels: {
    step: 'Step 2 of budgeting', task: 'Task {n} of 4', start: 'Start', goalsTitle: 'Is each goal clear?', goal: 'Goal {n}',
    reveal: 'Reveal answer', check: 'Check my answer', skip: 'Skip', next: 'Next', finish: 'Finish', newSet: 'Try another set', again: 'Play again',
    freeMoney: 'Free money each month (income minus expenses)', line: 'Free money<br>{money}',
    needed: '{money}, needed within {n} months', nice: 'nice to have', inPlan: 'In plan', leftOut: 'Left out',
    starts: 'Starts in', month: 'Month {n}', saves: 'Saves each month',
    ready: 'Ready in month {n}', onTime: 'On time', late: 'Too late', notInPlan: 'Not in plan',
    chartNote: 'Months. A dot under a month shows when that goal is needed.',
    earlier: 'Start one month earlier', later: 'Start one month later', less: 'Save less each month', more: 'Save more each month',
    insights: 'Insights', close: 'Close', doThis: 'Do this', term: 'Term', definition: 'Definition'
  },

  /* ---------- Task 1: six goal cards, made from these parts ---------- */
  answers: { clear: 'Clear goal', what: 'Missing: what for', much: 'Missing: how much', when: 'Missing: by when' },
  purposes: [
    { name: 'a laptop', icon: 'laptop', price: 24000 },
    { name: 'a mobile phone', icon: 'mobile-phone', price: 12000 },
    { name: 'a school trip', icon: 'school-bus', price: 4500 },
    { name: 'sports shoes', icon: 'shoe', price: 2400 },
    { name: 'a television', icon: 'television', price: 15000 },
    { name: 'a water purifier', icon: 'water-drop', price: 9000 },
    { name: 'a family trip', icon: 'ticket', price: 20000 },
    { name: 'a gaming console', icon: 'game-controller', price: 18000 },
    { name: 'a sewing machine', icon: 'sewing-machine', price: 10000 },
    { name: 'a gift for Dadi', icon: 'gift', price: 3000 },
    { name: 'an emergency fund', icon: 'safe', price: 6000 },
    { name: 'exam guides and notebooks', icon: 'book', price: 1800 }
  ],
  unknownPurposeIcon: 'piggy-bank',
  verbs: ['Save', 'Put aside', 'Collect'],
  times: ['in 5 months', 'in 6 months', 'in 8 months', 'in 10 months', 'by March', 'by December', 'by Diwali'],
  vague: {
    what: ['something nice', 'something special', 'a few things'],
    much: ['some money', 'enough money', 'a good amount'],
    when: ['soon', 'someday', 'when I can']
  },
  /* why: shown when the part is left out. vague: shown when the part is a vague phrase. */
  reasons: {
    clear: { why: 'It says what the money is for, how much is needed and by when.' },
    what: { why: 'It does not say what the money is for.', vague: '“{phrase}” does not say what the money is for.' },
    much: { why: 'It does not say how much is needed.', vague: '“{phrase}” is not an amount.' },
    when: { why: 'It does not say by when.', vague: '“{phrase}” is not a date or a number of months.' }
  },
  goalsFeedback: {
    start: 'Tap an answer on every card, then check.',
    empty: 'Tap an answer on every card first.',
    wrong: '{n} of 6 are right. Read the red cards again.',
    right: 'All six are right. Read why each goal is clear or not.',
    shown: 'Answers shown. Read why each goal is clear or not.'
  },

  /* ---------- Tasks 2 to 4: one scenario from each level. The first play uses the first of each level. ----------
     plan: the starting plan and answer: a working plan, as [start month, amount each month]. null = left out. */
  levels: [
    [
      {
        text: 'Nandini wants a laptop for Class 10. The family has ₹4,000 of free money each month.', free: 4000,
        goals: [{ name: 'Nandini’s laptop', icon: 'laptop', price: 24000, within: 8, plan: [1, 2000], answer: [1, 3000] }]
      },
      {
        text: 'Rohan’s class tour and Mummy’s sewing machine both need saving. The family has ₹4,000 of free money each month.', free: 4000,
        goals: [
          { name: 'Rohan’s class tour', icon: 'school-bus', price: 6000, within: 4, plan: [1, 1000], answer: [1, 1500] },
          { name: 'Mummy’s sewing machine', icon: 'sewing-machine', price: 10000, within: 5, plan: [1, 1000], answer: [1, 2000] }
        ]
      },
      {
        text: 'Dadi’s birthday gift and Nandini’s sports shoes both need saving. The family has ₹2,000 of free money each month.', free: 2000,
        goals: [
          { name: 'Dadi’s birthday gift', icon: 'gift', price: 3000, within: 3, plan: [1, 2000], answer: [1, 1000] },
          { name: 'Nandini’s sports shoes', icon: 'shoe', price: 2400, within: 6, plan: [1, 2000], answer: [1, 500] }
        ]
      }
    ],
    [
      {
        text: 'Nandini’s laptop and Dadi’s trip are both needed. The family has ₹5,000 of free money each month. <em>Can both be done?</em>', free: 5000,
        goals: [
          { name: 'Nandini’s laptop', icon: 'laptop', price: 24000, within: 8, plan: [1, 2000], answer: [4, 5000] },
          { name: 'Dadi’s trip', icon: 'ticket', price: 15000, within: 6, plan: [1, 2000], answer: [1, 5000] }
        ]
      },
      {
        text: 'Mummy needs a sewing machine soon, and Rohan wants a gaming console later. The family has ₹4,000 of free money each month.', free: 4000,
        goals: [
          { name: 'Mummy’s sewing machine', icon: 'sewing-machine', price: 12000, within: 4, plan: [1, 2000], answer: [1, 3000] },
          { name: 'Rohan’s gaming console', icon: 'game-controller', price: 18000, within: 9, plan: [1, 2000], answer: [5, 4000] }
        ]
      },
      {
        text: 'Three goals compete for ₹6,000 of free money each month: Rohan’s science camp, Nandini’s laptop and Papa’s television.', free: 6000,
        goals: [
          { name: 'Rohan’s science camp', icon: 'ticket', price: 12000, within: 4, plan: [1, 2000], answer: [1, 6000] },
          { name: 'Nandini’s laptop', icon: 'laptop', price: 24000, within: 8, plan: [1, 2000], answer: [3, 6000] },
          { name: 'Papa’s television', icon: 'television', price: 30000, within: 15, plan: [1, 2000], answer: [7, 6000] }
        ]
      }
    ],
    [
      {
        text: 'Class 10 coaching must be paid within 4 months. Rohan would also like a phone. The family has ₹3,000 of free money each month. Decide what comes first.', free: 3000,
        goals: [
          { name: 'Class 10 coaching', icon: 'book', price: 12000, within: 4, plan: [1, 1000], answer: [1, 3000] },
          { name: 'Rohan’s phone', icon: 'mobile-phone', price: 9000, within: 6, nice: true, plan: [1, 1000], answer: null }
        ],
        note: 'Coaching comes first. Rohan’s phone has to wait, because the free money cannot cover both.'
      },
      {
        text: 'Mummy’s emergency fund must be ready within 4 months. Rohan’s headphones would be nice to have. The family has ₹2,500 of free money each month.', free: 2500,
        goals: [
          { name: 'Mummy’s emergency fund', icon: 'safe', price: 6000, within: 4, plan: [1, 1000], answer: [1, 1500] },
          { name: 'Rohan’s headphones', icon: 'headphones', price: 5000, within: 5, nice: true, plan: [1, 1000], answer: [1, 1000] }
        ],
        note: 'Rohan’s headphones can fit as well. Try adding them.'
      },
      {
        text: 'Nandini’s exam guides must be bought within 3 months. Rohan’s gaming console is only nice to have. The family has ₹2,000 of free money each month.', free: 2000,
        goals: [
          { name: 'Nandini’s exam guides', icon: 'book', price: 6000, within: 3, plan: [1, 1000], answer: [1, 2000] },
          { name: 'Rohan’s gaming console', icon: 'game-controller', price: 8000, within: 6, nice: true, plan: [1, 1000], answer: null }
        ],
        note: 'The exam guides come first. Rohan’s console has to wait, because the free money cannot cover both.'
      }
    ]
  ],
  amountStep: 500,
  planFeedback: {
    start: 'Set the plan. Watch the chart and the Ready labels.',
    works: 'Your plan works.', shown: 'One working plan is shown.', notYet: 'Not yet.',
    ready: '{goal} is ready in month {n}.',
    must: '{goal} must be in the plan.',
    late: '{goal} is ready in month {n}, but it is needed within {within} months.',
    over: 'In month {n} the plan saves {total}, but only {free} is free.',
    hintOver: 'Try starting one goal later, or saving less each month.',
    hintLate: 'Start earlier or save more each month.',
    hintBoth: 'Try finishing one goal before the next one starts, or leave out a goal that is only nice to have.'
  },

  /* ---------- Insights pop-up and the last screen ---------- */
  doThis: {
    goals: [
      'Each card is a goal someone wrote down.',
      'A clear goal says what the money is for, how much is needed and by when.',
      'Tap the answer that fits each card, then press Check my answer.'
    ],
    plan: [
      'For each goal, tap + and - to choose the month it starts and the amount saved each month.',
      'Every goal must be ready within its time, and a month’s total saving cannot go above the free money.',
      'Press Check my answer.'
    ]
  },
  terms: [
    ['Saving', 'Keeping part of your money aside instead of spending all of it.'],
    ['Savings goal', 'Something you save for, with an amount and a time by which you need it.'],
    ['Free money', 'The money left from your income after your expenses. Only this can be saved.'],
    ['Monthly saving', 'The amount put aside each month. For one goal it is the amount divided by the number of months.'],
    ['Needed within', 'The number of months by which a goal must be ready.'],
    ['Ready in month', 'The month in which the money saved reaches the price of the goal.'],
    ['Must have', 'A goal that has to be ready on time.'],
    ['Nice to have', 'A goal that can wait, or be left out, when free money is short.'],
    ['In plan, Left out', 'Whether a goal is part of the plan you are setting.']
  ],
  points: {
    title: 'Points to remember',
    list: [
      'Saving means keeping part of your money aside instead of spending all of it.',
      'A clear savings goal says what the money is for, how much is needed and by when.',
      'Monthly saving = amount ÷ number of months.',
      'The savings for all your goals together must fit within your free money each month.',
      'When free money is short, finish one goal before starting another, or leave out a goal that is only nice to have.'
    ]
  }
};
