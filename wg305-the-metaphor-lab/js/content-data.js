/* All the text of Metaphor Lab (wg305). Change it here, not in script.js.
   <s> is the subject, <b> the hinge (is, was, were), <i> the image: the widget gives each its own colour.
   Text in {…} is filled in by the widget. */
window.WIDGET_DATA = {
  splash: {
    subject: 'The storm', hinge: 'is', images: ['a lion', 'a drum', 'a wolf', 'a furnace'],
    title: 'Metaphor <span>Lab</span>', enter: 'Enter the Metaphor Lab', skip: 'Skip intro'
  },

  modes: {
    learn: { tab: 'Learn', iText: 'Tap through the lines and watch each metaphor split into its subject and image.' },
    spot: {
      tab: 'Spot', iText: 'Tap the part of the line that is the metaphor.',
      title: 'Spot the metaphor', text: 'Every line here holds a metaphor. Tap the part that <strong>is</strong> the metaphor.',
      next: 'Next line', onward: 'See why it works', onwardTo: 'dissect'
    },
    dissect: {
      tab: 'Dissect', iText: 'Tap the subject, then tap the image the metaphor calls it.',
      title: 'Dissect the metaphor', text: 'A metaphor holds two things together. Tap the <s>subject</s> — the thing being described.',
      next: 'Next metaphor', onward: 'Build your own', onwardTo: 'forge'
    },
    forge: {
      tab: 'Forge', iText: 'Roll a subject and an image, then choose the quality the metaphor carries across.',
      title: 'Roll a metaphor', text: 'Roll a <s>subject</s> and an <i>image</i> — two unlike things — then choose the quality the metaphor carries across.',
      next: 'Roll a new metaphor', last: 'Your turn'
    }
  },

  learn: {
    title: 'A metaphor calls one thing another.',
    text: 'Not <em>like</em> it, not <em>as</em> something — it says one thing <b>is</b> another, and dares you to believe it.',
    diagram: { subject: 'the sea', hinge: 'is', image: 'a mirror', shared: 'still' },
    note: 'Two unlike things, welded by one word — <b>is</b>.',
    kinds: [
      { look: 'metaphor', mark: '✓', title: 'Metaphor', example: 'he <b>is</b> <i>a fox</i>', verdict: 'Yes — one thing is called another outright.' },
      { look: 'simile', mark: '≈', title: 'Simile — its cousin', example: 'as sly <b>as</b> <i>a fox</i>', verdict: 'Related device — uses like / as, so not a metaphor.' },
      { look: 'literal', mark: '✗', title: 'Not a metaphor', example: 'a fox <b>is</b> a mammal', verdict: 'A literal “is” — a plain fact, not a figure of speech.' }
    ],
    start: 'Start spotting',
    tryTitle: 'Try a metaphor',
    tryText: 'Tap through real metaphors — watch the two parts light up, then name the quality they share.',
    another: 'Try another line',
    subject: 'subject', image: 'image',
    lines: [
      { subject: 'the mind', hinge: 'is', image: 'a garden', line: '<s>The mind</s> <b>is</b> <i>a garden</i>.',
        ground: 'A garden grows what you tend, and the mind is the same: it flourishes with care and runs wild when it is neglected.' },
      { subject: 'hope', hinge: 'is', image: 'the thing with feathers', line: '<s>Hope</s> <b>is</b> <i>the thing with feathers</i>.',
        ground: 'Dickinson turns hope into a small bird that perches in the soul and keeps singing, whatever the weather.' },
      { subject: 'the old house', hinge: 'was', image: 'a museum', line: '<s>The old house</s> <b>was</b> <i>a museum</i>.',
        ground: 'Here, the comparison refers to the memories that the old house holds.' },
      { subject: 'anger', hinge: 'is', image: 'a fire', line: '<s>Anger</s> <b>is</b> <i>a fire</i>.',
        ground: 'A fire consumes whatever it touches and leaps from one thing to the next, and anger behaves in exactly the same way.' },
      { subject: 'the highway', hinge: 'was', image: 'a river of light', line: '<s>The highway</s> <b>was</b> <i>a river of light</i>.',
        ground: 'At night the headlights flow like a current, so the highway becomes a glowing river of light.' }
    ]
  },

  /* parts: what can be tapped. answer: the part that is the metaphor (0 = the first). */
  spot: [
    { parts: ['All the world’s a stage,', 'and all the men and women', 'merely players.'], answer: 0,
      note: 'Shakespeare calls the world a stage outright, with no like or as, so every person becomes a player upon it.' },
    { parts: ['The classroom', 'was a zoo', 'by the last period.'], answer: 1,
      note: 'The classroom is named a zoo directly, which hands the room all the noise and wild disorder of caged animals.' },
    { parts: ['The city', 'is a jungle', 'of steel and glass.'], answer: 1,
      note: 'Saying the city is a jungle makes it wild, crowded and lawless, without using any word of comparison.' },
    { parts: ['Time', 'is a thief', 'no one can catch.'], answer: 1,
      note: 'Time is called a thief outright, because it steals the hours from us and can never be caught.' },
    { parts: ['Fear', 'is a prison', 'with invisible bars.'], answer: 1,
      note: 'Fear is named a prison, so it traps and holds the person exactly as a locked cell would.' },
    { parts: ['The old man’s face', 'was a map', 'of all his years.'], answer: 1,
      note: 'His face is called a map, so every line upon it reads as a route through the years he has lived.' },
    { parts: ['The moon', 'was a lantern', 'hung in the dark.'], answer: 1,
      note: 'The moon is named a lantern, which gives it the warm, steady glow of a light hung up in the darkness.' },
    { parts: ['The news', 'was wildfire', 'by morning.'], answer: 1,
      note: 'Calling the news wildfire shows how fast and uncontrollably it spread, consuming the whole town overnight.' },
    { parts: ['The deadline', 'was a shadow', 'over the whole week.'], answer: 1,
      note: 'The deadline is named a shadow, so it looms over everything and follows the person wherever they go.' },
    { parts: ['Laughter', 'rippled through the hall.'], answer: 1,
      note: 'This one is quieter: laughter is treated as water that ripples, so the metaphor hides inside the verb rather than in an “is.”' }
  ],

  dissect: [
    { subject: 'Her words', hinge: 'were', image: 'daggers' },
    { subject: 'The exam', hinge: 'was', image: 'a mountain' },
    { subject: 'My heart', hinge: 'is', image: 'a stone' },
    { subject: 'Life', hinge: 'is', image: 'a journey' },
    { subject: 'His temper', hinge: 'is', image: 'a volcano' },
    { subject: 'The crowd', hinge: 'was', image: 'a tide' },
    { subject: 'The desert', hinge: 'is', image: 'an oven' },
    { subject: 'The teacher', hinge: 'is', image: 'a lighthouse' }
  ],
  legend: ['subject', 'is / was / were', 'image'],

  forge: [
    { subject: 'Her silence', image: 'a fortress', quality: 'guarded', others: ['ancient', 'grey'] },
    { subject: 'The winter', image: 'a cage', quality: 'confining', others: ['metal', 'small'] },
    { subject: 'The engine', image: 'a hammer', quality: 'pounding', others: ['heavy', 'rusty'] },
    { subject: 'The forest', image: 'a sponge', quality: 'absorbing', others: ['soft', 'damp'] },
    { subject: 'The wind', image: 'a clock', quality: 'relentless', others: ['round', 'loud'] },
    { subject: 'The harbour', image: 'a maze', quality: 'bewildering', others: ['winding', 'vast'] }
  ],
  forgeHinge: 'is',
  roll: 'Roll the dice',
  question: 'Which quality does calling <s>{subject}</s> <i>{image}</i> carry across?',

  feedback: {
    combo: '{n} in a row!',
    spot: {
      first: 'Found it.', later: 'There it is.',
      wrong: '<strong>Not that part.</strong> A metaphor calls one thing another outright — no <b>like</b> or <b>as</b>. Find where the line does that.'
    },
    dissect: {
      first: 'Both found.', later: 'There they are.', note: 'The metaphor calls <s>{subject}</s> <i>{image}</i>.',
      image: 'Now tap the <i>image</i> — the thing it is called.',
      wrongSubject: 'Not the subject — the <s>subject</s> is the thing the metaphor describes. Try again.',
      wrongImage: 'Not the image — look just after <b>{hinge}</b> for what the subject is called.'
    },
    forge: {
      first: 'Carried across!', later: 'There it is.',
      note: '“{subject} is {image}.” The metaphor hands it the <strong>{quality}</strong> that {image} is known for.',
      wrong: '<strong>Not that one.</strong> “{option}” is not what stands out. Picture <i>{image}</i> — what quality is it famous for?'
    }
  },

  yourTurn: {
    title: 'Your turn', text: 'No marking here — just make it vivid. Finish the line with any image you like, then compare with a few writers’ versions.',
    stem: '<s>The old library</s> <b>was</b> …', label: 'Finish the metaphor', placeholder: '…a tomb of sleeping voices',
    show: 'See example answers', samplesTitle: 'A few ways writers might finish it:',
    samples: ['…a tomb of sleeping voices.', '…a cathedral of dust and paper.', '…a forest you could lose yourself in.', '…the quiet keeper of a thousand lives.'],
    report: 'See my result'
  },

  report: {
    score: 'Score {n} of {all}', title: '{n} out of {all}',
    perfect: 'Clean sweep — every line read correctly.', good: 'Nicely done. Replay for the ones that slipped, or move on.', again: 'Replay this',
    final: 'Your run so far — rank <span>{rank}</span>', notPlayed: 'not played', copy: 'Copy result', copied: 'Copied!', restart: 'Start over',
    copyText: 'Metaphor Lab — {n}/{all} overall, rank: {rank}',
    /* from: the lowest per cent for the rank */
    ranks: [
      { from: 90, name: 'Master of Metaphor' }, { from: 70, name: 'Metaphor Maker' },
      { from: 40, name: 'Metaphor Apprentice' }, { from: 0, name: 'Just getting started' }
    ]
  }
};
