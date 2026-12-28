/* All the text and colours of Colour Wheel (wg311). Change them here, not in script.js. */
window.WIDGET_DATA = {
  paints: [
    { name: 'Violet', colour: '#8068EE' },
    { name: 'Indigo', colour: '#5C70EA' },
    { name: 'Blue', colour: '#4FC6FA' },
    { name: 'Green', colour: '#44E492' },
    { name: 'Yellow', colour: '#F7EE3C' },
    { name: 'Orange', colour: '#FFA21F' },
    { name: 'Red', colour: '#E2403A' },
    { name: 'White', colour: '#FFFFFF' },
    { name: 'Black', colour: '#212121' }
  ],
  firstPaint: 'Red',
  rainbow: ['Violet', 'Indigo', 'Blue', 'Green', 'Yellow', 'Orange', 'Red'],
  tries: [
    { name: 'Seven rainbow colours', paints: ['Violet', 'Indigo', 'Blue', 'Green', 'Yellow', 'Orange', 'Red'] },
    { name: 'Red and yellow', paints: ['Red', 'Yellow'] },
    { name: 'Red and blue', paints: ['Red', 'Blue'] },
    { name: 'Blue and yellow', paints: ['Blue', 'Yellow'] },
    { name: 'Black and white', paints: ['Black', 'White'] }
  ],

  /* looks: the names of the mixed colour that solve the challenge. banned: paints that cannot be used. */
  challenges: [
    {
      goal: 'Make the wheel look orange by mixing 2 different colours.', colour: '#F0A93A', looks: ['orange'],
      rule: 'You cannot use Orange paint.', banned: ['Orange'],
      hint: 'In the rainbow, orange sits between red and yellow.'
    },
    {
      goal: 'Make the wheel look purple by mixing 2 different colours.', colour: '#B07CC6', looks: ['purple', 'dull purple'],
      rule: 'You cannot use Violet paint.', banned: ['Violet'],
      hint: 'Try red with blue or indigo.'
    },
    {
      goal: 'Make the wheel look pink by mixing 2 different colours.', colour: '#F2B8B6', looks: ['pink'],
      hint: 'Pink is a light red. Which paint can make red lighter?'
    },
    {
      goal: 'Make the wheel look grey by mixing 2 different colours.', colour: '#9A9A9A', looks: ['light grey', 'grey', 'dark grey'],
      hint: 'Mix the darkest paint with the lightest paint.'
    },
    {
      goal: 'Make the wheel look yellow-green by mixing 2 different colours.', colour: '#BAE971', looks: ['yellow-green'],
      hint: 'Mix the colour of a lemon with the colour of a leaf.'
    },
    {
      goal: 'Make the wheel look sea green by mixing 2 different colours.', colour: '#4AD6CF', looks: ['sea green'],
      hint: 'Mix the colour of grass with the colour of the sky.'
    },
    {
      goal: 'Make the wheel look pale blue by mixing 2 different colours.', colour: '#C2E5FD', looks: ['pale blue'],
      hint: 'Pale blue is a light blue. Which paint can make blue lighter?'
    },
    {
      goal: 'Make the wheel look pale yellow by mixing 2 different colours.', colour: '#FBF7BF', looks: ['pale yellow'],
      hint: 'Mix yellow with the lightest paint.'
    },
    {
      goal: 'Make the wheel look pale purple by mixing 2 different colours.', colour: '#CDC7F7', looks: ['pale purple'],
      hint: 'Pale purple is a light violet. Which paint can make violet lighter?'
    },
    {
      goal: 'Make the wheel look grey or almost white by mixing 2 different colours.', colour: '#C9C9C9', looks: ['white', 'light grey', 'grey'],
      rule: 'You cannot use White or Black paint.', banned: ['White', 'Black'],
      hint: 'Try two colours that look very different from each other, like yellow and violet.'
    }
  ],

  home: {
    title: 'Colour Wheel',
    lines: 'Paint the parts of a wheel. Spin it fast and watch the colours mix.<br>What colour will your eyes see?'
  },
  labels: {
    free: 'Free play', challenge: 'Challenges', challengeName: 'Challenge', home: 'Home',
    spin: 'Spin the wheel', stop: 'Stop the wheel', clear: 'Clear',
    paints: 'Paints', paintsHelp: 'Pick a paint, then tap a part of the wheel to colour it.',
    parts: 'Parts on the wheel', rainbow: 'Rainbow colours', tries: 'Try these',
    result: 'What your eyes see', waiting: 'Spin the wheel to find out.', why: 'Why does this happen?',
    showHint: 'Show a hint', hideHint: 'Hide the hint', next: 'Next challenge', finish: 'Finish',
    finished: 'You finished all the challenges!', finishedSub: 'You mixed all 10 target colours!', again: 'Play again', insights: 'Insights', close: 'Close'
  },
  /* {…} is filled in by the widget */
  text: {
    count: 'Challenge {n} of {all}',
    rule: 'Limitation: {rule}',
    mix: 'The colours mix into {colour}.',
    oneColour: 'There is only one colour on the wheel, so there is nothing to mix.',
    sunlight: 'These are the seven colours of sunlight. Spun together, they mix into an almost white colour. Paints are not as bright as sunlight, so the wheel looks light grey.',
    why: 'Each colour stays in your eyes for a split second after it passes. When the wheel spins fast, the next colour comes before the last one fades. So your eyes mix all the colours into one.',
    right: 'Correct! Your wheel looks {colour}.',
    wrong: 'Not quite. {reason} Stop the wheel and try again!',
    sameColour: 'Use 2 different colours.',
    looks: 'Your wheel looks {colour}.'
  },
  say: {
    paint: '{paint} paint picked.', part: 'Part {n} painted {paint}.', parts: 'The wheel now has {n} parts.',
    preset: 'Wheel painted: {name}. Tap Spin the wheel.', rainbow: 'Wheel painted with the seven rainbow colours. Tap Spin the wheel.',
    clear: 'Wheel cleared.', spin: 'Spinning…', stop: 'Slowing down.', eyes: 'Your eyes see {colour}.',
    challenge: 'Challenge {n}. {goal} {rule}', wheel: 'Colour wheel',
    partLabel: 'Part {n} of {all}, {paint}. Paint it {brush}.', partCount: '{n} parts', rainbowLabel: 'Rainbow colours, 7 parts'
  },
  insights: [
    'The colours mix in your eyes, not on the wheel. Stop the wheel and each part still has its own colour.',
    "Sunlight has seven colours: VIBGYOR. Spin all seven together and they mix into a light grey, close to white. Paints are not as bright as sunlight, so the wheel cannot look pure white. This wheel is called Newton's colour disc.",
    'White makes a colour lighter. Red and white make pink. Blue and white make pale blue.',
    'Black and white together look grey.',
    'You can see this in real life too. The blades of a fast ceiling fan blur into one round shape.'
  ]
};
