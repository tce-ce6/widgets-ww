/* All text and values for the widget (from the content sheet). */
window.STUDIO_DATA = {
  chips: ['buzz', 'crackle', 'splash', 'hiss', 'growl'],

  teach: {
    title: 'What is onomatopoeia?',
    text: 'A word that imitates the sound it names — <b>like buzz, crash</b> or <b>murmur</b>. Writers use it to let us hear a scene, not just picture it.',
    examples: [
      'The rusty hinge gave a long, slow <mark>creak</mark>.',
      'Waves <mark>crashed</mark> and foamed against the rocks.'
    ]
  },

  itext: {
    spot: 'Tap the correct sound word.',
    poem: 'Complete the poem by filling the blank with the correct sound word.'
  },

  gates: [
    ['Five lines. In each, tap the one word that imitates a sound — and hear it play.',
      'Session one — the recording booth. Pick out the sound hiding in each line, and hear it play.'],
    ['Five poems, five genres, rising difficulty. Drop the right onomatopoeia into each blank before the clock runs out.',
      'Session two — the writers’ room. Complete five poems by dropping the right sound-word into each blank, before the clock runs out.']
  ],

  badges: ['Junior Foley', 'Studio Writer'],
  sessions: ['Spot it', 'Complete the poem'],

  clocks: [
    { id: 'relaxed', name: 'Relaxed', note: 'No Clock', ms: 0 },
    { id: 'standard', name: 'Standard', note: '1 minute a round', ms: 60000 },
    { id: 'fast', name: 'Fast', note: '40 sec a round', ms: 40000 }
  ],

  ranks: [[0.85, 'Golden Ear'], [0.6, 'Sound Designer'], [0, 'Studio Regular']],

  feedback: {
    spotWrong: 'Not that one — it doesn’t copy a sound. Listen again and try another word.',
    poemWrong: 'That word doesn’t fit this line — read it again and try another.',
    pickFirst: 'Pick a word first, then tap the blank.',
    poemRight: 'Poem complete.',
    timeUp: 'Time’s up — the filled-in words are the answers.'
  },

  spot: [
    { line: 'The old gate gave a long, rusty creak.', answer: 'creak', sound: 'creak', note: '“Creak” copies the drawn-out sound of stiff, unused hinges.' },
    { line: 'The fire began to crackle in the grate.', answer: 'crackle', sound: 'crackle', note: '“Crackle” mimics the sharp little snaps of burning wood.' },
    { line: 'Bees buzzed lazily over the warm clover.', answer: 'buzzed', sound: 'buzz', note: '“Buzzed” imitates the low, steady hum of the bees’ wings.' },
    { line: 'The plate slipped and fell with a crash.', answer: 'crash', sound: 'crash', note: '“Crash” captures the sudden, loud smash of breaking china.' },
    { line: 'Dry leaves rustled along the empty path.', answer: 'rustled', sound: 'rustled', note: '“Rustled” echoes the soft, dry whisper of leaves brushing together.' }
  ],

  /* {} marks a blank; answers are in the order of the blanks */
  poems: [
    { genre: 'Limerick',
      lines: ['A bee that was fond of a flower', 'kept {} around for an hour.', 'A frog gave a {},', 'a child gave a {},', 'and the bee flew away to the bower.'],
      answers: ['buzzing', 'croak', 'squeal'],
      distractors: ['barking', 'splash'] },
    { genre: 'Nursery rhyme',
      lines: ['In Grandma’s kitchen, early and late,', 'the leaky tap went {} on a plate,', 'fat little sausages {} in the pan,', 'and the kettle began to {} and sang!'],
      answers: ['drip', 'sizzled', 'whistle'],
      distractors: ['splashed', 'buzzed', 'creaked', 'hissed'] },
    { genre: 'Ballad',
      lines: ['The rider spurred through wind and rain,', 'his horse’s hooves {} on stone;', 'above his head the thunder {},', 'an owl {} as he rode alone.'],
      answers: ['clattered', 'rumbling', 'hooted'],
      distractors: ['rustled', 'chirped', 'splashed', 'jingled'] },
    { genre: 'Lyric',
      lines: ['Beside the brook where willows lean,', 'the water {} over mossy stone;', 'a blackbird {} on a slender bough,', 'and the reeds {} as the breeze is blown.'],
      answers: ['gurgles', 'warbles', 'whisper'],
      distractors: ['rumbles', 'clatters', 'splashes', 'hisses', 'chimes'] },
    { genre: 'Elegy',
      lines: ['We laid him where the north wind {},', 'where bare, bent branches {} and swayed;', 'a mourning dove {} once in the gloom —', 'the last soft sound the evening made.'],
      answers: ['sighed', 'creaked', 'cooed'],
      distractors: ['whispered', 'rustled', 'groaned', 'howled', 'moaned', 'hooted'] }
  ],

  /* answer word -> file in assets/audio */
  sounds: {
    buzzing: 'buzz', croak: 'croak', squeal: 'squeal',
    drip: 'drip', sizzled: 'sizzled', whistle: 'kettle',
    clattered: 'clattered', rumbling: 'rumbling', hooted: 'hooted',
    gurgles: 'gurgle', warbles: 'warble', whisper: 'whisper-wind',
    sighed: 'sighed-wind', creaked: 'creak', cooed: 'cooed'
  }
};
