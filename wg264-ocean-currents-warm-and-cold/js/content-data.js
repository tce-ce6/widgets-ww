/* All words of the widget (from the Word file en_geo_08_wg264). "answer" is the number of the right option, counted from 0. */
window.WIDGET_DATA = {
  intro: {
    definition: 'An ocean current is a large, steady flow of seawater moving in a set direction, like a river flowing through the ocean.',
    hint: 'Tap Enter to explore the ocean currents.'
  },

  labels: {
    enter: 'Enter', tabsHint: 'Tap any tab to explore', home: 'Home', insights: 'Insights', close: 'Close',
    explore: 'Warm & Cold Currents', drift: 'Drift bottle challenge', detective: 'Ocean detective', world: 'World current map',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', centre: 'Show the whole view', full: 'Large map', small: 'Small map', map: 'World map of ocean currents',
    showAnswer: 'Show Answer', checkAnswer: 'Check Answer', nextQuestion: 'Next question', nextCase: 'Next case', continue: 'Continue',
    tryAgain: 'Try Again', playAgain: 'Play again', finish: 'Finish', toDetective: 'Next: Ocean detective', toWorld: 'Next: World current map', startAgain: 'Start again',
    showNames: 'Show current names', hideNames: 'Hide current names', chose: 'You chose:', answer: 'Answer', warm: 'Warm', cold: 'Cold', clues: 'Clues:', viewClues: 'View Clues'
  },

  notes: {
    explore: 'Representational map, not to scale.',
    drift: 'Representational map, not to scale.',
    detective: 'X marks where a bottle was dropped. The bottle icon marks where it was found. Representational map, not to scale.',
    world: 'The major surface currents of the world. Representational map, not to scale.'
  },

  legend: ['Warm currents', 'Cold currents', 'Seasonal current'],

  explore: {
    title: 'Explore ocean currents',
    hint: 'Tap warm currents, cold currents, names of the currents tabs to see them in the map.',
    controls: { warm: 'Warm currents', cold: 'Cold currents', names: 'Current names' },
    namesFirst: 'Turn on warm or cold currents to see their names.'
  },

  drift: {
    title: 'Drift bottle challenge',
    hint: 'Read the question, predict where the bottle will go by tapping the correct option. Now tap the current to drop the bottle and see where it goes.',
    count: 'Question {n} of {all}',
    steps: {
      predict: '<b>Step 1:</b> choose your prediction.',
      drop: '<b>Step 2:</b> Now drop the bottle in {zones}.',
      dropMore: '<b>Step 2:</b> Now drop a bottle in {zones}.',
      watch: 'Watch where the bottle goes.',
      test: 'Drop bottles in any zones to test. Then choose.',
      done: 'Go on when you are ready.'
    },
    toasts: { predict: 'Choose your prediction first.', busy: 'A bottle is already drifting from {zones}.' },
    right: 'Your prediction was right!',
    wrong: 'Not quite',
    questions: [
      {
        text: 'A bottle is dropped in Zone A, off the coast of Peru. Follow the currents. Which way will the bottle travel?',
        options: ['Drift west across the Pacific Ocean.', 'Drift south in Pacific Ocean along the Chile coast.', 'Drift north-east into the Gulf of Mexico.'],
        answer: 0,
        zones: [{ name: 'A', at: 'zPeru', route: ['humboldt', 'secpE', 'secpW'] }],
        why: 'The cold Humboldt (Peru) Current carries the bottle north along the coast of South America, towards the equator. There it joins the South Equatorial Current, which flows west across the Pacific towards Australia.'
      },
      {
        text: 'Bottles are dropped in Zone A, off Japan, and Zone B, off California. Which bottle will be carried towards the equator, and what does that tell you about its current?',
        options: ['Bottle A, because its current is cold.', 'Bottle B, because its current is cold.', 'Bottle B, because its current is warm.'],
        answer: 1,
        zones: [{ name: 'A', at: 'zJapan', route: ['kuro'] }, { name: 'B', at: 'zCal', route: ['cal'] }],
        why: 'Bottle A rides the warm Kuroshio Current north-east, away from the equator. Bottle B rides the California Current south, towards the equator. A current that carries water from cooler regions towards the equator is a cold current.'
      },
      {
        text: 'A bottle is dropped in Zone A, in the open sea between Hawaii and North America, away from the currents. What will happen to it?',
        options: ['It will drift towards the Equator.', 'It will drift towards the Arctic Ocean.', 'It will remain where it is dropped.'],
        answer: 2,
        zones: [{ name: 'A', at: 'zGyre', route: [] }],
        dot: { at: 'hawaii', text: 'Hawaii' },
        why: 'The bottle barely moves. The water in the centre of a giant loop of currents is calm, so floating objects, including plastic waste, collect there. This part of the North Pacific is known as the Great Pacific Garbage Patch.'
      },
      {
        text: 'A bottle has washed up on the coast of northern Norway (★). Which zone was it most likely dropped in?',
        options: ['Zone A, off the Gulf of Mexico.', 'Zone B, off the coast of Peru.', 'Zone C, off Western Australia coast.'],
        answer: 0,
        test: true,               // the zones can be tried before an option is chosen
        zones: [
          { name: 'A', at: 'zGulf', route: ['carib', 'gs', 'nad', 'nor'] },
          { name: 'B', at: 'zPeru', route: ['humboldt', 'secpE', 'secpW'] },
          { name: 'C', at: 'zWA', route: ['wa', 'seci', 'moz', 'agulhas'] }
        ],
        star: { at: 'norway', text: 'Bottle found here' },
        why: 'Only the bottle from Zone A reaches Norway. It rides the Caribbean Current, the Gulf Stream, the North Atlantic Drift and the Norwegian Current. Bottles from Zones B and C are carried in completely different directions.'
      },
      {
        text: 'A bottle is dropped in Zone A, South of Africa. Will it ever come back to where it started?',
        options: [
          'Yes, because the current flows all the way round Antarctica with no land in the way.',
          'No, because it will wash up on the coast of South America as they are cold currents.',
          'No, because it will be carried north to the equator as they are warm currents.'
        ],
        answer: 0,
        zones: [{ name: 'A', at: 'zSafr', route: ['acc4', 'acc1', 'acc2', 'acc3'] }],
        why: 'Yes. The West Wind Drift flows from west to east all the way round Antarctica, with no continent in its way, so the bottle eventually returns. In the Northern Hemisphere, continents block the way at every latitude, so no current can circle the Earth there.'
      }
    ]
  },

  detective: {
    title: 'Ocean detective',
    hint: 'Use the clues to decide whether each hidden current is warm or cold. Now tap warm or cold toggle button against each current based on your decision.',
    followHint: 'Now answer the follow up question by tapping the correct option.',
    hidden: 'Currents X and Y are hidden on the map.',
    current: 'Current {tag}:',
    question: 'Question {n}',
    solved: 'Case solved!',
    solvedLine: 'Current {tag} is the <b>{name}</b> ({kind}).',
    solvedNext: 'Now answer the follow up question by tapping the correct option.',
    notYet: 'Not yet',
    notYetLine: 'Current {tag} does not match {clues}.',
    notYetNext: 'Read the clues again and try again.',
    right: 'That’s correct!',
    wrong: 'Not quite!',
    end: 'You worked out real ocean currents from evidence: which way the water moved, and what the water was like.',
    /* Words on the map: [text, sideways, down (in pixels), alignment]. */
    cases: [
      {
        name: 'Case 1 (Easy): North Atlantic',
        view: 'natl',
        X: { ids: ['gs', 'nad'], kind: 'warm', name: 'Gulf Stream and North Atlantic Drift', clues: 'Clues 1 and 3', sign: ['Gulf Stream and\nNorth Atlantic Drift', 36, 34, 'left'] },
        Y: { ids: ['lab'], kind: 'cold', name: 'Labrador Current', clues: 'Clues 2, 3 and 4', sign: ['Labrador\nCurrent', -34, 0, 'right'] },
        places: [{ at: 'london', text: 'London' }, { at: 'stjohns', text: 'St John’s', dx: -18, align: 'right', dy: 14 }],
        regions: [{ at: 'florida', text: 'Florida' }, { at: 'ireland', text: 'Ireland' }, { at: 'baffin', text: 'Baffin Island' }, { at: 'newfoundland', text: 'Newfoundland' }],
        bottles: [
          { from: 'c1drop', to: 'c1found', dropped: ['Bottle 1 dropped', 24, 0, 'left'], found: ['Bottle 1 found', -30, 6, 'right'] },
          { from: 'c2drop', to: 'c2found', dropped: ['Bottle 2 dropped', 24, 0, 'left'], found: ['Bottle 2 found', 30, 8, 'left'] }
        ],
        clues: [
          'Bottle 1 was dropped off Florida. Months later, it washed up in Ireland.',
          'Bottle 2 was dropped near Baffin Island, far to the north. Months later, it was found off Newfoundland.',
          'St John’s, in Newfoundland, is a little closer to the equator than London. Yet St John’s has much colder winters.',
          'In spring, icebergs from the Arctic are often seen floating past Newfoundland.'
        ],
        why: 'Current X is warm: Clue 1 shows a bottle carried away from the equator, from Florida to Ireland. Current Y is cold: Clue 2 shows a bottle carried towards the equator, and Clue 4 shows Arctic ice drifting south with it. Clue 3 supports both: London is further from the equator, yet milder.',
        questions: [
          {
            text: 'Arjun says, “London has milder winters because it is closer to the equator than St John’s.” Do you agree?',
            options: [
              'Yes. London is closer to the equator, so it gets more heat from the Sun.',
              'No. St John’s is closer to the equator, so the currents help explain the difference.',
              'No. London is milder because a cold current flows along the coast of Britain.',
              'No. Both places have the same winters, because they are equally far from the equator.'
            ],
            answer: 1,
            why: 'Clue 3 shows that St John’s is closer to the equator, yet colder. The currents are an important part of the explanation. Winds play a part too.'
          }
        ]
      },
      {
        name: 'Case 2 (Moderate): North Pacific',
        view: 'npac',
        X: { ids: ['kuro'], at: .8, kind: 'warm', name: 'Kuroshio Current', clues: 'Clues 1 and 2', sign: ['Kuroshio Current', 34, 22, 'left'] },
        Y: { ids: ['oya'], kind: 'cold', name: 'Oyashio Current', clues: 'Clues 3 and 4', sign: ['Oyashio Current', 34, 0, 'left'] },
        places: [],
        regions: [{ at: 'japan', text: 'Japan' }, { at: 'kamchatka', text: 'Kamchatka\nPeninsula' }, { at: 'coral', text: 'Coral reefs', italic: true }],
        bottles: [{ from: 'c5drop', to: 'c5found', dropped: ['Bottle 1 dropped', 26, 0, 'left'], found: ['Bottle 1 found', 32, 0, 'left'] }],
        clues: [
          'Coral reefs grow off the coast of southern Japan. They are among the most northern coral reefs in the world.',
          'Coral reefs usually grow only in warm tropical waters.',
          'Bottle 1 was dropped off the Kamchatka Peninsula, far to the north. Months later, it was found off the coast of northern Japan.',
          'Ships measuring the sea surface find that the water off north-east Japan is much colder than the open ocean further east, at the same latitude.'
        ],
        why: 'Current X is warm: coral reefs need warm water (Clue 2), yet they grow off southern Japan, outside the tropics (Clue 1), so warm water must flow there from near the equator. Current Y is cold: Clue 3 shows a bottle carried from the far north towards the equator, and Clue 4 shows the water there is colder than the open ocean at the same latitude.',
        questions: [
          {
            text: 'Which clues are needed to show that Current X is warm?',
            options: ['Clue 1 on its own', 'Clues 1 and 4', 'Clues 1 and 2', 'Clues 2 and 3'],
            answer: 2,
            why: 'Coral reefs usually need warm tropical water (Clue 2), yet they grow off southern Japan, outside the tropics (Clue 1). Warm water must be flowing there from near the equator.'
          }
        ]
      },
      {
        name: 'Case 3 (Hard): Around Australia',
        view: 'aus',
        X: { ids: ['eac'], at: .72, kind: 'warm', name: 'East Australian Current', clues: 'Clues 1, 2 and 4', sign: ['East Australian\nCurrent', 34, 0, 'left'] },
        Y: { ids: ['wa'], kind: 'cold', name: 'West Australian Current', clues: 'Clues 3 and 4', sign: ['West Australian\nCurrent', -34, 0, 'right'] },
        places: [
          { at: 'sydney', text: 'Sydney', dx: -18, align: 'right' },
          { at: 'brisbane', text: 'Brisbane', dx: -18, align: 'right' },
          { at: 'geraldton', text: 'Geraldton' }
        ],
        regions: [{ at: 'australia', text: 'Australia' }, { at: 'gbr', text: 'Great\nBarrier Reef', italic: true }],
        bottles: [{ from: 'c6drop', to: 'c6found', dropped: ['Bottle 1 dropped', -24, 0, 'right'], found: ['Bottle 1 found', -32, 0, 'right'] }],
        clues: [
          'Young tropical fish, which normally live in warm waters near the equator, are often found along the coast near Sydney.',
          'Sydney is much further from the equator than the Great Barrier Reef, where many of these fish live.',
          'Bottle 1 was dropped far off the west coast of Australia. Months later, it was found much further north.',
          'Geraldton, on the west coast, and Brisbane, on the east coast, are about the same distance from the equator. The sea at Geraldton is cooler.',
          'The Sydney Opera House is one of the most famous buildings in the world.'
        ],
        why: 'Current X is warm: tropical fish from near the equator (Clue 1) turn up near Sydney, far to the south (Clue 2), so warm water must carry them south. Current Y is cold: Clue 3 shows a bottle carried north, towards the equator. Clue 4 supports both: at the same distance from the equator, the sea on the west coast is cooler.',
        questions: [
          {
            text: 'Which clue did not help you work out the currents?',
            options: ['Clue 2', 'Clue 3', 'Clue 4', 'Clue 5'],
            answer: 3,
            why: 'Clue 5 is about a famous building. It tells us nothing about the sea.'
          },
          {
            text: 'Clue 4 says the sea at Geraldton is cooler than at Brisbane. Why is this clue not enough on its own?',
            options: [
              'Geraldton is much further from the equator, so its sea would be cooler anyway.',
              'It describes only one town, so there is nothing to compare it with.',
              'It shows a difference, but either a cold or a warm current could cause it.',
              'It is about the air, and currents change only the temperature of the sea.'
            ],
            answer: 2,
            why: 'A difference between two places can be explained in more than one way. You need the other clues, the fish and the bottle, to decide which current is warm and which is cold.'
          }
        ]
      }
    ]
  },

  insights: [
    { title: 'Warm and cold currents', text: ['Warm currents carry warm water from near the equator towards the poles. The Gulf Stream is an example.', 'Cold currents carry cold water from near the poles towards the equator. The Labrador Current is an example.', 'On this map, warm currents are red and cold currents are blue.'] },
    { title: 'Warm on one side, cold on the other', text: ['Along the east coasts of continents, warm currents usually flow away from the equator: the Gulf Stream, Kuroshio, Brazil, Agulhas and East Australian currents.', 'Along the west coasts, cold currents usually flow towards the equator: the California, Canary, Humboldt, Benguela and West Australian currents.'] },
    { title: 'The current that circles the Earth', text: ['The West Wind Drift, or Antarctic Circumpolar Current, flows from west to east all the way round Antarctica, with no continent to block it.', 'It carries more water than any other ocean current, and it links the Pacific, Atlantic and Indian oceans.'] },
    { title: 'India’s seasonal currents', text: ['In the northern Indian Ocean, currents change direction with the monsoon winds.', 'In summer, they flow clockwise: north along the coast of Somalia, then east past India and Sri Lanka into the Bay of Bengal. In winter, they reverse and flow westward.'] },
    { title: 'True drift stories', text: ['In 1992, a ship lost a container of about 29,000 plastic bath toys in the North Pacific. Over the following years, the toys washed up in places as far apart as Alaska and Hawaii.', 'In 2012, a large dock torn from a Japanese port by the 2011 tsunami washed up on the coast of Oregon, USA, after drifting across the Pacific.'] }
  ]
};
