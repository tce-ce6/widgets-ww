// Content for "Simile Forge" (from en_el_09_wg292.docx, .html and the XD artboards).
// All copy and answers live here; logic lives in script.js.
// Colour spans used in copy: s = object / subject (red), b = like / as (amber), i = image (blue).
window.WIDGET_DATA = {
  itext: {
    learn: 'See how a simile joins two unlike things.',
    spot: 'Tap the part of the line that is the simile.',
    dissect: 'Tap the object, then the image it is compared to.',
    forge: 'Roll an object and an image, then choose the quality that links them.'
  },

  learn: {
    headline: 'A simile joins two unlike things.',
    refTitle: 'What a simile is',
    refCaption: 'A simile links two <b>unlike</b> things with <br><em>like</em> or <em>as</em> — tap to see another.',
    examples: [
      { subject: 'the dancer', bridge: 'like', image: 'a feather',
        line: '<span class="s">The dancer</span> moved <span class="b">like</span> <span class="i">a feather</span> in the wind.',
        ground: 'The image of a <b>feather</b> lends the dancer its <b>lightness and grace</b> — that shared quality is the point of the comparison.' },
      { subject: 'I', bridge: 'as', image: 'a cloud',
        line: '<span class="s">I</span> wandered lonely <span class="b">as</span> <span class="i">a cloud</span>.',
        ground: 'Wordsworth compares his <b>solitude</b> to a drifting <b>cloud</b> — aimless, alone, high above everything.' },
      { subject: 'my Luve', bridge: 'like', image: 'a red rose',
        line: 'O <span class="s">my Luve</span> is <span class="b">like</span> <span class="i">a red, red rose</span>.',
        ground: 'Burns ties his <b>love</b> to a <b>rose</b> — fresh, beautiful, newly in bloom.' },
      { subject: 'the old bridge', bridge: 'like', image: 'a tired man',
        line: '<span class="s">The old bridge</span> groaned <span class="b">like</span> <span class="i">a tired old man</span>.',
        ground: 'The <b>bridge</b> borrows the <b>weariness</b> of an old man — we almost hear its age.' },
      { subject: 'her voice', bridge: 'as', image: 'honey',
        line: '<span class="s">Her voice</span> was <span class="b">as</span> sweet <span class="b">as</span> <span class="i">honey</span>.',
        ground: '<b>Honey</b> gives her voice its <b>sweetness and warmth</b> — the quality both things share.' }
    ],
    notes: '<p><b>Skill, not chapter.</b> Works with any text — lines here are original or public-domain, so pair it with whichever poem you’re teaching.</p>'
      + '<ul><li><b>The move that earns marks:</b> don’t stop at “it’s a simile” — name the shared quality (the ground).</li>'
      + '<li><b>Watch the two traps:</b> <em>like</em> meaning “want” (“I’d like tea”) and <em>as</em> meaning “when” (“as the bell rang”).</li>'
      + '<li><b>Simile vs metaphor:</b> if it says one thing is another with no like/as, it’s a metaphor.</li>'
      + '<li><b>Run it as:</b> Learn on the board → Spot as a quick class vote → Dissect in pairs → Forge, then share the open lines aloud.</li></ul>'
  },

  // chunks: tappable parts of the line; simile: index of the correct chunk
  spot: [
    { chunks: ['I wandered', 'lonely as a cloud'], simile: 1,
      why: 'The simile is <span class="i">lonely as a cloud</span> — <span class="b">as</span> likens the speaker’s solitude to a drifting cloud.' },
    { chunks: ['O my Luve is', 'like a red, red rose'], simile: 1,
      why: '<span class="b">Like</span> opens the comparison: <span class="s">love</span> set beside <span class="i">a red, red rose</span>, fresh and in bloom.' },
    { chunks: ['As bright as a new coin,', 'the harvest moon rose', 'over the still fields'], simile: 0,
      why: 'The simile leads the line — <span class="b">as</span> bright <span class="b">as</span> <span class="i">a new coin</span> hands the <span class="s">moon</span> its clean, round shine.' },
    { chunks: ['The old oak groaned', 'like a ship in a storm', 'all through the night'], simile: 1,
      why: '<span class="b">Like</span> <span class="i">a ship in a storm</span> gives the <span class="s">oak</span> its creaking strain under the wind.' },
    { chunks: ['The frightened child', 'clung like ivy', 'to her mother’s coat'], simile: 1,
      why: '<span class="b">Like</span> <span class="i">ivy</span> shows how tightly the <span class="s">child</span> held on — clinging, hard to prise away.' },
    { chunks: ['The exam hall', 'fell as silent as a tomb'], simile: 1,
      why: '<span class="b">As</span> silent <span class="b">as</span> <span class="i">a tomb</span> loads the <span class="s">hall</span>’s quiet with dread.' },
    { chunks: ['The river wound', 'through the valley', 'like a silver ribbon'], simile: 2,
      why: 'The simile closes the line — <span class="b">like</span> <span class="i">a silver ribbon</span> makes the <span class="s">river</span> thin, bright and winding.' },
    { chunks: ['His words', 'cut as sharp as knives'], simile: 1,
      why: '<span class="b">As</span> sharp <span class="b">as</span> <span class="i">knives</span> gives his <span class="s">words</span> their power to wound.' },
    { chunks: ['Steady as a heartbeat,', 'the old clock ticked on', 'in the dark'], simile: 0,
      why: 'The simile opens the line — <span class="b">as</span> steady <span class="b">as</span> <span class="i">a heartbeat</span> makes the <span class="s">clock</span> feel alive and constant.' },
    { chunks: ['Snow settled on the hills', 'like a soft white blanket'], simile: 1,
      why: '<span class="b">Like</span> <span class="i">a soft white blanket</span> makes the <span class="s">snow</span> gentle and covering.' }
  ],

  // subject / bridge / image are word indexes
  dissect: [
    { line: 'The sprinter shot off the blocks like a bullet.', subject: 1, bridge: [6], image: 8,
      note: 'The simile compares <span class="s">the sprinter</span> to <span class="i">a bullet</span>.' },
    { line: 'The news spread like wildfire through the town.', subject: 1, bridge: [3], image: 4,
      note: 'The simile compares <span class="s">the news</span> to <span class="i">wildfire</span>.' },
    { line: 'He fought like a lion for his team.', subject: 0, bridge: [2], image: 4,
      note: 'The simile compares <span class="s">him</span> to <span class="i">a lion</span>.' },
    { line: 'Her grip was as strong as iron.', subject: 1, bridge: [3, 5], image: 6,
      note: 'The simile compares <span class="s">her grip</span> to <span class="i">iron</span>.' },
    { line: 'Her voice was as soft as velvet.', subject: 1, bridge: [3, 5], image: 6,
      note: 'The simile compares <span class="s">her voice</span> to <span class="i">velvet</span>.' },
    { line: 'The kitten’s fur was like silk.', subject: 2, bridge: [4], image: 5,
      note: 'The simile compares <span class="s">the fur</span> to <span class="i">silk</span>.' },
    { line: 'Her eyes shone like stars.', subject: 1, bridge: [3], image: 4,
      note: 'The simile compares <span class="s">her eyes</span> to <span class="i">stars</span>.' },
    { line: 'The medal gleamed like the sun.', subject: 1, bridge: [3], image: 5,
      note: 'The simile compares <span class="s">the medal</span> to <span class="i">the sun</span>.' }
  ],

  forge: {
    rounds: 5,
    objects: ['The wind', 'The old clock', 'Her temper', 'The city', 'The sea', 'The crowd'],
    images: [
      { image: 'a wolf', quality: 'fierce', others: ['swift', 'restless'] },
      { image: 'a feather', quality: 'light', others: ['graceful', 'delicate'] },
      { image: 'the moon', quality: 'pale', others: ['distant', 'cold'] },
      { image: 'a flame', quality: 'hot', others: ['bright', 'wild'] },
      { image: 'a stone', quality: 'hard', others: ['rough', 'grey'] },
      { image: 'a mouse', quality: 'quiet', others: ['tiny', 'grey'] }
    ],
    open: {
      prompt: 'No marking here — just make it vivid. Finish the line with any image you like, <br>then compare with a few writers’ versions.',
      stem: '<span class="s">The old library</span> was <span class="b">as</span> quiet <span class="b">as</span> …',
      placeholder: '… a held breath',
      samples: ['as a held breath.', 'as a tomb at midnight.', 'as snowfall on an empty street.', 'as the moment before a storm.']
    }
  },

  // first rank whose minimum share of the marks is met
  ranks: [
    { min: 0.9, name: 'Master of Comparison' },
    { min: 0.7, name: 'Simile Smith' },
    { min: 0.4, name: 'Simile Apprentice' },
    { min: 0, name: 'Just getting started' }
  ]
};
