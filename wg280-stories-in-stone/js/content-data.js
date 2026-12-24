/* All content and factual data from the supplied WG280 requirements. */
const STOPS = [
  { h: 'Arrival', post: 'The great stupa held relics of the Buddha or of revered monks.' },
  { h: 'Parts', post: 'I named its parts: aṇḍa, vedikā, toraṇa and two pradakṣhiṇa paths.' },
  { h: 'Guidebook', post: 'Aśhoka patronised it, and worshippers walked around it clockwise.' },
  { h: 'Workshop', post: 'I carved a gateway panel, with the Buddha shown only as symbols.' },
  { h: 'Railing', post: 'At Bharhut, donors’ names are carved on the railing.' },
];
const SECTIONS = [
  {
    name: 'Welcome',
    sign: ['Welcome', 'Welcome, travellers', 'Tap ‘Begin at Sanchi’ to start the trip.'],
  },
  {
    name: 'Arrival',
    sign: [
      'Stop 1 · Sanchi',
      'Arrival',
      'A great stupa stands on the hill. Choose the option that explains why it was built.',
    ],
  },
  {
    name: 'Parts',
    sign: [
      'Stop 2 · Sanchi',
      'Name the parts',
      'Read each clue and drag the matching name onto that part of the stupa to illuminate it.',
    ],
  },
  {
    name: 'Guidebook',
    sign: [
      'Stop 3 · Sanchi',
      'The guidebook',
      'The guidebook contains five errors. Tap each incorrect word and select the correct replacement.',
    ],
  },
  {
    name: 'Workshop',
    sign: [
      'Stop 4 · Sanchi',
      'The carver’s workshop',
      'You are an apprentice carver at Sanchi. Read each work order and select the carving that fits it.',
    ],
  },
  {
    name: 'Railing',
    sign: [
      'Stop 5 · Bharhut',
      'The Bharhut railing',
      'Decide whether each claim stands or crumbles. Each correct answer restores a part of the railing.',
    ],
  },
  {
    name: 'Souvenir',
    sign: [
      'Last stop',
      'Your souvenirs',
      'Tap each postcard to turn it over and read about the two stupas.',
    ],
  },
];
const PARTS = ['anda', 'vedika', 'torana', 'lower', 'upper'];
const PLABEL = {
  anda: ['aṇḍa', 600, 150, 'start', 598, 156, 555, 205],
  upper: ['upper pradakṣhiṇa', 190, 225, 'end', 194, 230, 236, 286],
  lower: ['lower pradakṣhiṇa', 560, 452, 'start', 556, 446, 520, 406],
  vedika: ['vedikā', 150, 452, 'middle', 150, 432, 182, 366],
  torana: ['toraṇa', 720, 212, 'middle', 724, 218, 736, 238],
};
const ZONES = {
  anda: [[195, 40, 605, 300]],
  upper: [[115, 255, 615, 350]],
  lower: [[15, 372, 785, 440]],
  vedika: [[75, 312, 725, 398]],
  torana: [
    [5, 185, 128, 398],
    [315, 190, 485, 398],
    [672, 185, 795, 398],
  ],
};
const NAMES = {
  anda: 'aṇḍa',
  vedika: 'vedikā',
  torana: 'toraṇa',
  lower: 'lower pradakṣhiṇa',
  upper: 'upper pradakṣhiṇa',
};
const CLUES = [
  { p: 'anda', c: 'I am the great dome at the heart of the stupa. Relics were kept within me.' },
  { p: 'vedika', c: 'I am a stone railing. I fence in the sacred space where worshippers walk.' },
  { p: 'torana', c: 'I am an ornamental gateway, carved with scenes of town and village life.' },
  {
    p: 'lower',
    c: 'I am the path at ground level, inside the railing, for going around the stupa.',
  },
  { p: 'upper', c: 'I am a raised walkway around the dome, reached by a flight of stairs.' },
];
const GUIDE = [
  'The main stupa stands in ',
  { w: 'Rajasthan', fix: 'Madhya Pradesh', opts: ['Madhya Pradesh', 'Tamil Nadu', 'Punjab'] },
  '. It was commissioned or patronised by ',
  { w: 'Akbar', fix: 'Aśhoka', opts: ['Shah Jahan', 'Aśhoka', 'Rājarāja Chola'] },
  '. It marks the ',
  { w: 'earliest' },
  ' phase of monumental religious ',
  { w: 'wooden', fix: 'stone', opts: ['mud', 'glass', 'stone'] },
  ' architecture in India. The dome houses ',
  { w: 'relics' },
  '. Visitors enter through a ',
  { w: 'vedikā', fix: 'toraṇa', opts: ['toraṇa', 'aṇḍa'] },
  ' and walk ',
  { w: 'anticlockwise', fix: 'clockwise', opts: ['clockwise', 'straight to the centre'] },
  ' around the stupa, inside the ',
  { w: 'railing' },
  '.',
];
const ICON_NAME = {
  feet: 'Footprints',
  wheel: 'A wheel',
  stupa: 'A stupa',
  person: 'A human figure',
  crown: 'A crown',
  village: 'Huts and trees',
  town: 'Tall buildings',
  worship: 'Devotees and a stupa',
  swords: 'Swords',
};
const ORDERS = [
  {
    req: 'The Buddha must appear in this scene. Remember, this is the early period!',
    opts: ['person', 'crown', 'feet', 'swords'],
    a: 'feet',
    ok: 'Footprints stood for the Buddha.',
  },
  {
    req: 'Show the life of the villagers nearby.',
    opts: ['village', 'swords', 'crown', 'town'],
    a: 'village',
    ok: 'Gateways showed scenes of village life.',
  },
  {
    req: 'Now carve the busy life of a town.',
    opts: ['worship', 'wheel', 'town', 'village'],
    a: 'town',
    ok: 'And scenes of town life too.',
  },
  {
    req: 'Show devotees honouring the stupa, as at Bharhut.',
    opts: ['swords', 'person', 'town', 'worship'],
    a: 'worship',
    ok: 'Just like the Bharhut panel showing worship of the stupa.',
  },
];
const CLAIMS = [
  {
    c: 'Stupas began to be built from the 4th or 3rd century BCE.',
    t: true,
    why: 'They emerged then, with the rise of Buddhism.',
  },
  {
    c: 'Every stupa was built only from stone.',
    t: false,
    why: 'Stupas were built with bricks or stone.',
  },
  {
    c: 'A panel at Bharhut shows people worshipping the stupa.',
    t: true,
    why: 'The worship of stupas is clearly shown at Bharhut.',
  },
  {
    c: 'Stupas first appeared in south India.',
    t: false,
    why: 'They emerged in north India and slowly spread to other regions.',
  },
  {
    c: 'Larger stupas became ritual centres with railings and gateways.',
    t: true,
    why: 'They had railings, gateways and carved panels.',
  },
  { c: 'Only Buddhists built stupas.', t: false, why: 'Stupas are common in Jainism too.' },
  {
    c: 'Bharhut, like Sanchi, is in Madhya Pradesh.',
    t: true,
    why: 'Both sites are in Madhya Pradesh.',
  },
  {
    c: 'The stupa form never spread beyond India.',
    t: false,
    why: 'It spread across India and beyond, as far as Borobudur.',
  },
];
const POST = {
  Sanchi: [
    'Located in Madhya Pradesh',
    'The main stupa was commissioned or patronised by Aśhoka.',
    'Among the earliest monumental religious buildings in stone in India.',
    'Its parts: aṇḍa, vedikā, toraṇas and two pradakṣhiṇa paths.',
    'Its toraṇas show town and village life, and the Buddha as symbols.',
    'Worshippers walked around it clockwise, inside the vedikā.',
  ],
  Bharhut: [
    'Located in Madhya Pradesh.',
    'Its stupa was enclosed by richly carved stone railings.',
    'A panel here clearly shows people worshipping the stupa.',
    'Inscriptions on the railing record the names of donors.',
  ],
};
window.WIDGET_DATA = {
  title: 'A Journey to Sanchi and Bharhut',
  version: 'b4_wg280_261224_01',
  ui: {
    begin: 'Begin at Sanchi',
    back: 'Back',
    next: 'Next stop',
    help: 'Help',
    home: 'Home',
    theme: 'Switch display mode',
    route: 'Your route',
    ticketTitle: 'Sanchi and Bharhut Trip',
    ticketSubtitle: 'Tickets confirmation:',
    ticketNote: 'Your entry ticket will be punched at every stop.',
    reveal: 'Reveal the answer',
    restart: 'Start a new tour',
    flip: 'Tap to turn over',
    to: 'To: My class',
    from: 'From: A young explorer',
    disclaimer:
      'Disclaimer: Images used are for visual representation and are not real historical structures.',
    ticketPunched: 'Ticket punched: {stop}',
    count: 'Ticket: {n} of 5 stops visited',
    close: 'Close',
    cancel: 'Keep exploring',
    resetTitle: 'Start a new tour?',
    resetText: 'Your ticket and all activity progress will be cleared.',
    keyboard:
      'Keyboard: select a name with Enter or Space, then focus a stupa part and press Enter.',
    selected: 'Selected: {part}. Choose its location on the stupa.',
    tourClose: 'Close how to play',
    tourBack: 'Back',
    tourNext: 'Next',
    tourDone: 'Start playing',
    tourStep: 'Step {n} of {total}',
  },
  arrival: {
    question: 'People travelled far to reach this stupa. What was it built for?',
    options: [
      'A palace where a king lived',
      'A store for the town’s grain',
      'A home for sacred remains',
      'A fort to guard the hills',
    ],
    answer: 2,
    wrong: [
      'Nobody lived here. Think sacred.',
      'No grain was kept here. Think sacred.',
      '',
      'It wasn’t built for battle. Think sacred.',
    ],
    success: 'Stupas held relics of the Buddha or of revered monks.',
  },
  parts: {
    counter: 'Clue {n} of 5',
    wrong: 'The {part} doesn’t match this clue. Read it again.',
    location: 'Right name! Now drop it on the part the clue describes.',
    right: 'Yes! That is the {part}.',
    done: 'The whole stupa is lit! A worshipper entered through a toraṇa and walked around the aṇḍa, inside the vedikā.',
    doneCounter: 'All five parts named',
  },
  guide: {
    heading: 'Sanchi',
    subtitle: 'A visitor’s guide · page 12',
    counter: 'Errors fixed: {n} of 5',
    prompt: 'Tap a word in the guide that looks wrong.',
    correct: 'That part is correct!',
    replace: 'Replace “{word}” with:',
    wrong: 'That replacement is not correct. Try another option.',
    next: 'Good catch! Find the next mistake.',
    done: 'Guidebook corrected! You are now an expert guide to Sanchi.',
  },
  workshop: {
    counter: 'Work order {n} of 4',
    wrongHuman: 'In this early period, the Buddha wasn’t shown in human form.',
    wrong: 'That doesn’t match the work order. Read it again.',
    doneTitle: 'Your gateway beam is finished!',
    done: 'It tells stories through stone carvings, much like Sanchi’s toranas. The Buddha is represented only through symbols.',
  },
  railing: {
    counter: 'Claim {n} of 8',
    stands: 'It stands',
    crumbles: 'It crumbles',
    wrong: 'Not quite. Think again.',
    done: 'The railing stands again.',
    read: 'Read the stone',
    question: 'Who carved these words, and why carve them here?',
    reveal: 'Reveal',
    answer: 'They record the names of donors: people who contributed towards building the stupa.',
    reflection: 'Where do you see donors’ names written today?',
    final: 'Many hands built the stupa, and some of them signed it.',
  },
  assets: {
    feet: 'carving-footprints.png',
    person: 'carving-person.png',
    crown: 'carving-crown.png',
    swords: 'carving-swords.png',
    village: 'carving-village.png',
    town: 'carving-town.png',
    wheel: 'carving-wheel.png',
    worship: 'carving-worship.png',
  },
  alt: {
    intro: 'A traveller with a map of Sanchi and Bharhut approaches the Sanchi stupa.',
    arrival: 'Illustration of the Great Stupa at Sanchi.',
    stupa: 'Stupa with five parts to be named.',
    gateway: 'A gateway beam with four carving slots.',
    railing: 'A stone railing being rebuilt, with eight posts and a coping stone.',
    postcard: 'Greetings from {place}!',
  },
  tour: {
    intro: [
      ['Begin your trip', 'Tap Begin at Sanchi to visit the first stop.', '#begin'],
      ['Choose a stop', 'Use the route bar at the top to jump directly to any stop once you are ready.', '.trail'],
      [
        'Collect ticket punches',
        'Complete each of the five activities to punch your entry ticket.',
        '.ticket',
      ],
    ],
    arrival: [
      [
        'Choose an answer',
        'Read the question and tap an option. Wrong answers can be tried again.',
        '.opts',
      ],
      [
        'Teacher reveal',
        'Reveal the answer completes this stop and explains the purpose of a stupa.',
        '#reveal-answer',
      ],
      [
        'Follow your trip',
        'Each completed activity punches your ticket. Next stop remains available throughout.',
        '.ticket',
      ],
    ],
    parts: [
      ['Read the clue', 'Each clue describes one part of the stupa. Name all five parts.', '.clue'],
      [
        'Place a name',
        'Drag a name onto the matching part. You can also select a name, then tap a part.',
        '.chips',
      ],
      [
        'Use the keyboard',
        'Press Enter on a name, Tab to a stupa part, then press Enter to place it. Wrong placements can be tried again.',
        '.stupa-targets',
      ],
    ],
    guidebook: [
      [
        'Find the errors',
        'Tap an underlined word in the guidebook. Five words need correcting.',
        '.guide .body',
      ],
      [
        'Choose a replacement',
        'Select the correct replacement in the right panel. A correct word turns green.',
        '#fixbox',
      ],
      [
        'Track your corrections',
        'Find all five mistakes to punch the Guidebook hole in your ticket.',
        '#guide-counter',
      ],
    ],
    workshop: [
      [
        'Read the work order',
        'Each order tells you which scene to carve into the gateway.',
        '.order',
      ],
      [
        'Choose a carving',
        'Tap one picture tile. Correct choices are carved into the next slot.',
        '.picopts',
      ],
      ['Finish the beam', 'Complete four work orders to punch the Workshop hole.', '.gateway'],
    ],
    railing: [
      ['Judge each claim', 'Read the claim, then decide whether it stands or crumbles.', '.claim'],
      [
        'Rebuild the railing',
        'Tap It stands for a true claim, or It crumbles for a false one. Correct answers restore posts.',
        '.verdicts',
      ],
      [
        'Complete the railing',
        'Judge all eight claims correctly to rebuild the Bharhut railing and punch your ticket.',
        '#railing-art',
      ],
    ],
    souvenir: [
      [
        'Turn a postcard',
        'Tap either postcard to turn it over and read the facts. Press Enter or Space when using a keyboard.',
        '.pcard',
      ],
      [
        'Check your ticket',
        'The count shows how many of the five activities you completed.',
        '#ticket-count',
      ],
      [
        'Take another trip',
        'Start a new tour clears the ticket and activities and returns to Welcome.',
        '#restart-tour',
      ],
    ],
  },
};
Object.assign(window.WIDGET_DATA, {
  STOPS,
  SECTIONS,
  PARTS,
  PLABEL,
  ZONES,
  NAMES,
  CLUES,
  GUIDE,
  ICON_NAME,
  ORDERS,
  CLAIMS,
  POST,
});
