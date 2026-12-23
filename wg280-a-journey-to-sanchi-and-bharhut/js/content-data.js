/* All the text of Stories in Stone (wg280). Change it here, not in script.js.
   Text in {…} is filled in by the widget. */
window.WIDGET_DATA = {
  back: 'Back', next: 'Next stop',
  ticket: { title: 'Sanchi Monuments', text: 'Entry ticket · 1 young explorer', punched: 'Ticket punched: {name}' },

  // The seven tabs. site: the green label before the i-text.
  stops: {
    welcome: { name: 'Welcome', site: '', text: 'Welcome, travellers! Tap <b>‘Begin at Sanchi’</b> to start the trip.' },
    arrival: { name: 'Arrival', site: 'Stop 1 · Sanchi', text: 'A great stupa stands on the hill. Choose the option that explains why it was built.' },
    parts: { name: 'Parts', site: 'Stop 2 · Sanchi', text: 'Read each clue and drag the matching name onto that part of the stupa to illuminate it.' },
    guidebook: { name: 'Guidebook', site: 'Stop 3 · Sanchi', text: 'The guidebook contains five errors. Tap each incorrect word and select the correct replacement.' },
    workshop: { name: 'Workshop', site: 'Stop 4 · Sanchi', text: 'You are an apprentice carver at Sanchi. Read each work order and select the carving that fits it.' },
    railing: { name: 'Railing', site: 'Stop 5 · Bharhut', text: 'Decide whether each claim stands or crumbles. Each correct answer restores a part of the railing.' },
    souvenir: { name: 'Souvenir', site: 'Last stop', text: 'Tap each postcard to turn it over and read about the two stupas.' }
  },

  welcome: {
    title: 'Your route', note: 'Your entry ticket will be punched at every stop.', begin: 'Begin at Sanchi',
    disclaimer: 'Disclaimer: Images used are for visual representation and are not real historical structures.'
  },

  arrival: {
    question: 'People travelled far to reach this stupa. What was it built for?',
    options: [
      { text: 'A palace where a king lived', feedback: 'Nobody lived here. Think sacred.' },
      { text: 'A store for the town’s grain', feedback: 'No grain was kept here. Think sacred.' },
      { text: 'A home for sacred remains', correct: true, feedback: 'Stupas held relics of the Buddha or of revered monks.' },
      { text: 'A fort to guard the hills', feedback: 'It wasn’t built for battle. Think sacred.' }
    ],
    reveal: 'Reveal the answer'
  },

  parts: {
    count: 'Clue {n} of 5', allDone: 'All five parts named',
    names: { torana: 'toraṇa', upper: 'upper pradakṣhiṇa', anda: 'aṇḍa', lower: 'lower pradakṣhiṇa', vedika: 'vedikā' },
    // For keyboard and screen-reader users: where each part is, without its name.
    places: { torana: 'The tall gates', upper: 'The raised band around the middle', anda: 'The big round part', lower: 'The flat ground around the stupa', vedika: 'The stone fence' },
    clues: [
      { part: 'anda', text: 'I am the great dome at the heart of the stupa. Relics were kept within me.' },
      { part: 'vedika', text: 'I am a stone railing. I fence in the sacred space where worshippers walk.' },
      { part: 'torana', text: 'I am an ornamental gateway, carved with scenes of town and village life.' },
      { part: 'lower', text: 'I am the path at ground level, inside the railing, for going around the stupa.' },
      { part: 'upper', text: 'I am a raised walkway around the dome, reached by a flight of stairs.' }
    ],
    wrongName: 'The {name} doesn’t match this clue. Read it again.',
    wrongPart: 'Right name! Now drop it on the part the clue describes.',
    right: 'Yes! That is the {name}.',
    end: 'The whole stupa is lit! A worshipper entered through a toraṇa and walked around the aṇḍa, inside the vedikā.'
  },

  guidebook: {
    title: 'Sanchi', subtitle: 'A visitor’s guide',
    // [word] is a tappable word: its key in words below.
    page: 'The main stupa stands in [Rajasthan]. It was commissioned or patronised by [Akbar]. It marks the [earliest] phase of monumental religious [wooden] architecture in India. The dome houses [relics]. Visitors enter through a [vedikā] and walk [anticlockwise] around the stupa, inside the [railing].',
    // Words with no entry here are already correct.
    words: {
      'Rajasthan': { options: ['Madhya Pradesh', 'Tamil Nadu', 'Punjab'], answer: 'Madhya Pradesh' },
      'Akbar': { options: ['Shah Jahan', 'Aśhoka', 'Rājarāja Chola'], answer: 'Aśhoka' },
      'wooden': { options: ['mud', 'glass', 'stone'], answer: 'stone' },
      'vedikā': { options: ['toraṇa', 'aṇḍa'], answer: 'toraṇa' },
      'anticlockwise': { options: ['clockwise', 'straight to the centre'], answer: 'clockwise' }
    },
    count: 'Errors fixed: {n} of 5', start: 'Tap a word in the guide that looks wrong.', replace: 'Replace “{word}” with:',
    alreadyRight: 'That part is correct!', wrong: 'Not this one. Try another option.', good: 'Good catch! Find the next mistake.',
    end: 'Guidebook corrected! You are now an expert guide to Sanchi.'
  },

  workshop: {
    count: 'Work order {n} of 4',
    // The carvings are pictures in assets/images: carving-….png
    carvings: {
      figure: 'A human figure', crown: 'A crown', footprints: 'Footprints', swords: 'Swords', huts: 'Huts and trees',
      buildings: 'Tall buildings', devotees: 'Devotees and a stupa', wheel: 'A wheel'
    },
    orders: [
      { text: 'The Buddha must appear in this scene. Remember, this is the early period!', tiles: ['figure', 'crown', 'footprints', 'swords'], answer: 'footprints', feedback: 'Footprints stood for the Buddha.' },
      { text: 'Show the life of the villagers nearby.', tiles: ['huts', 'swords', 'crown', 'buildings'], answer: 'huts', feedback: 'Gateways showed scenes of village life.' },
      { text: 'Now carve the busy life of a town.', tiles: ['devotees', 'wheel', 'buildings', 'huts'], answer: 'buildings', feedback: 'And scenes of town life too.' },
      { text: 'Show devotees honouring the stupa, as at Bharhut.', tiles: ['swords', 'figure', 'buildings', 'devotees'], answer: 'devotees', feedback: 'Just like the Bharhut panel showing worship of the stupa.' }
    ],
    figureWrong: 'In this early period, the Buddha wasn’t shown in human form.',
    wrong: 'That doesn’t match the work order. Read it again.',
    endTitle: 'Your gateway beam is finished!',
    end: 'It tells stories through stone carvings, much like Sanchi’s toraṇas. The Buddha is represented only through symbols.'
  },

  railing: {
    count: 'Claim {n} of 8', stands: 'It stands', crumbles: 'It crumbles', wrong: 'Not quite. Think again.',
    claims: [
      { text: 'Stupas began to be built from the 4th or 3rd century BCE.', stands: true, reason: 'They emerged then, with the rise of Buddhism.' },
      { text: 'Every stupa was built only from stone.', stands: false, reason: 'Stupas were built with bricks or stone.' },
      { text: 'A panel at Bharhut shows people worshipping the stupa.', stands: true, reason: 'The worship of stupas is clearly shown at Bharhut.' },
      { text: 'Stupas first appeared in south India.', stands: false, reason: 'They emerged in north India and slowly spread to other regions.' },
      { text: 'Larger stupas became ritual centres with railings and gateways.', stands: true, reason: 'They had railings, gateways and carved panels.' },
      { text: 'Only Buddhists built stupas.', stands: false, reason: 'Stupas are common in Jainism too.' },
      { text: 'Bharhut, like Sanchi, is in Madhya Pradesh.', stands: true, reason: 'Both sites are in Madhya Pradesh.' },
      { text: 'The stupa form never spread beyond India.', stands: false, reason: 'It spread across India and beyond, as far as Borobudur.' }
    ],
    endTitle: 'The railing stands again.', endText: 'Words have appeared on the top stone!', read: 'Read the stone',
    question: 'Who carved these words, and why carve them here?', reveal: 'Reveal', close: 'Close',
    answer: ['They record the names of donors: people who gave towards building the stupa.', 'Where do you see donors’ names written today?'],
    end: 'Many hands built the stupa, and some of them signed it.'
  },

  souvenir: {
    turn: 'Tap to turn over', count: 'Ticket: {n} of 5 stops visited', again: 'Start a new tour', to: 'To: My class', from: 'From: A young explorer',
    cards: [
      {
        picture: 'sanchi', front: 'Greetings from SANCHI', back: 'Greetings from Sanchi!', postmark: 'SANCHI<br>M.P.',
        facts: [
          'Located in Madhya Pradesh.',
          'The main stupa was commissioned or patronised by Aśhoka.',
          'Among the earliest monumental religious buildings in stone in India.',
          'Its parts: aṇḍa, vedikā, toraṇas and two pradakṣhiṇa paths.',
          'Its toraṇas show town and village life, and the Buddha as symbols.',
          'Worshippers walked around it clockwise, inside the vedikā.'
        ]
      },
      {
        picture: 'bharhut', front: 'Greetings from BHARHUT', back: 'Greetings from Bharhut!', postmark: 'BHARHUT<br>M.P.',
        facts: [
          'Located in Madhya Pradesh.',
          'Its stupa was enclosed by richly carved stone railings.',
          'A panel here clearly shows people worshipping the stupa.',
          'Inscriptions on the railing record the names of donors.'
        ]
      }
    ]
  }
};
