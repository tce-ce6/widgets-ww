/* All the text of Need or Want? It Depends (wg258). Change it here, not in script.js.
   Text in {…} is filled in by the widget. */
window.WIDGET_DATA = {
  intro: {
    income: 'Income: ₹40,000 a month',
    about: [
      { title: 'Who', text: 'Ria’s family earns ₹40,000 a month. Papa works at a press, and Mummy sews clothes at home to earn.' },
      { title: 'Your job', text: 'Help the family decide what matters most.' },
      { title: 'You will learn to', text: 'Tell needs from wants in the family’s spending.' }
    ],
    start: 'Start'
  },

  example: {
    title: 'A worked example: the same item in two situations',
    situationTitle: 'The situation',
    situation: [
      'Roy’s school is 4 km from home, and there is no bus on his route.',
      '<b>Situation A:</b> Roy has no way to get to school. A bicycle for ₹3,500 would solve it.',
      '<b>Situation B:</b> Roy already has a working bicycle and asks for a new racing bicycle for ₹9,000.'
    ],
    methodTitle: 'How to work it out',
    method: [
      'Read the situation first, not just the name of the item. Here the item is a bicycle in both cases.',
      'Ask one question: is it essential for health, safety, education or earning?',
      'In Situation A, Roy cannot reach school without it. It is essential for education, so it is a need.',
      'In Situation B, a working bicycle already does the job. Nothing essential is missing, so the racing bicycle is a want.',
      'Look for the same pattern on every card: a broken thing the family depends on is a need to fix, while something that already works and is only being replaced or upgraded is a want.',
      'Ask who earns with it. A tool the family uses to earn money can be a need.'
    ],
    start: 'Start the tasks'
  },

  task: {
    question: 'Is each situation a need or a want?',
    doThis: [
      'Read each situation. Every item appears twice, in two different situations.',
      'Tap Need or Want on every card.',
      'Press “Check my answer”.'
    ],
    reveal: 'Reveal answer', check: 'Check my answer', skip: 'Skip', finish: 'Finish',
    answers: { need: 'Need', want: 'Want' },
    itIs: { need: 'This is a need.', want: 'This is a want.' },
    feedback: {
      start: 'Tap an answer on every card, then check.',
      missing: 'Tag every card first. {n} to go.',
      wrongOne: '1 tag does not fit. The reason is on the card. Change and check again.',
      wrong: '{n} tags do not fit. The reason is on the card. Change and check again.',
      right: 'All ten are right. The same item can be a need in one situation and a want in another. Ask: is it essential for health, safety, education or earning?',
      shown: 'Answers shown. The reason for each card is on the card.'
    }
  },

  /* why: shown when the answers are revealed. hint: shown after a wrong tag. */
  cards: [
    { item: 'Mobile data pack', price: '₹300', picture: 'mobile-data', answer: 'need', text: 'Ria joins online science classes with it.',
      why: 'It is essential for her education.', hint: 'Her classes depend on it, so it is essential for education.' },
    { item: 'New shoes', price: '₹1,200', picture: 'shoes', answer: 'want', text: 'A fourth pair of sports shoes, bought for the look.',
      why: 'Three pairs already do the job.', hint: 'Three pairs already do the job, so this is a choice.' },
    { item: 'Sewing machine repair', price: '₹1,500', picture: 'sewing-machine', answer: 'need', text: 'It broke, and Mummy cannot sew clothes to earn.',
      why: 'It restores the income the family earns from it.', hint: 'Without it Mummy cannot earn, so it is essential for earning.' },
    { item: 'Scooter fuel', price: '₹1,000', picture: 'scooter', answer: 'want', text: 'A long weekend ride for fun.',
      why: 'A ride for fun is not essential for any need.', hint: 'A ride for fun can be skipped. It is not essential.' },
    { item: 'School bag', price: '₹900', picture: 'school-bag', answer: 'need', text: 'Ria’s bag has torn and her books keep falling out.',
      why: 'She needs a bag to carry books safely to school.', hint: 'She cannot carry her books safely without it.' },
    { item: 'Mobile data pack', price: '₹300', picture: 'mobile-data', answer: 'want', text: 'Roy streams cartoons all day with it.',
      why: 'It is entertainment, and he can do without it.', hint: 'Streaming cartoons is entertainment, not education.' },
    { item: 'Scooter fuel', price: '₹1,000', picture: 'scooter', answer: 'need', text: 'Papa rides to the press to reach his job.',
      why: 'It gets Papa to the work that earns the family’s income.', hint: 'Without it Papa cannot reach his job, so it is essential for earning.' },
    { item: 'School bag', price: '₹900', picture: 'school-bag', answer: 'want', text: 'A trendy bag, though the old one is fine.',
      why: 'The old bag still does the job.', hint: 'The old bag still works, so this is a choice.' },
    { item: 'New shoes', price: '₹1,200', picture: 'shoes', answer: 'need', text: 'Ria’s school shoes have split open.',
      why: 'She needs them to attend school safely.', hint: 'She cannot attend school safely without them.' },
    { item: 'Sewing machine repair', price: '₹1,500', picture: 'sewing-machine', answer: 'want', text: 'Swapping a working machine for a fancier one.',
      why: 'The old machine still does the job.', hint: 'The old machine still works, so this is a choice.' }
  ],

  end: {
    title: 'Priorities decide what gets paid first',
    pointsTitle: 'Points to remember',
    points: [
      'A need is something a person cannot do without for health, safety, education or earning.',
      'A want is nice to have, but the person can do without it.',
      'Ask one question about every item: is it essential for health, safety, education or earning? If yes, it is a need. If no, it is a want.',
      'The same item can be a need in one situation and a want in another. Look at what it is used for in that situation.',
      'If something already does the job, replacing or upgrading it is a want. If it is broken and the person depends on it, fixing it is a need.',
      'Spending that helps a person earn money, such as a tool used for work, can be a need.'
    ],
    think: 'Think of something at home that is a need for one person but a want for another. What makes the difference?',
    solved: 'Solved on your own: 1 of 1.',
    shown: 'Solved on your own: 0 of 1. Answers revealed: 1.',
    skipped: 'Solved on your own: 0 of 1.',
    again: 'Start again'
  },

  insights: {
    title: 'Insights', close: 'Close',
    terms: [
      ['Need', 'Something a person cannot do without for health, safety, education or earning.'],
      ['Want', 'Something that is nice to have but can be done without.'],
      ['Income', 'Money a family receives for work done or services given.'],
      ['Priority', 'What you decide to pay for first when money is limited.'],
      ['Postpone', 'To put off a purchase until later.']
    ]
  }
};
