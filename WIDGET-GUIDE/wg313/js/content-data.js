/* All the text of Float and Sink Lab (wg313). Change words here, not in script.js. */
window.WIDGET_DATA = {
  /* size: width and height on the stage. under: how much of a floating piece is below the water. */
  pieces: [
    {
      name: 'Foil',
      icon: 'foil-icon',
      shapes: [
        { name: 'Flat sheet', art: 'foil-sheet', size: [206, 60], floats: true, under: 0.5, why: 'Spread out flat, it pushes aside enough water to stay on top.' },
        { name: 'Boat', art: 'foil-boat', size: [198, 84], floats: true, under: 0.3, why: 'Its hollow boat shape pushes aside lots of water, so it stays up.' },
        { name: 'Loose ball', art: 'foil-loose', size: [134, 130], floats: true, under: 0.55, why: 'Air trapped in its folds makes it light for its size, so it stays up.' },
        { name: 'Tight ball', art: 'foil-tight', size: [80, 82], floats: false, why: 'Squeezed tight with no air inside, it pushes aside too little water.' }
      ]
    },
    {
      name: 'Clay',
      icon: 'clay-icon',
      shapes: [
        { name: 'Ball', art: 'clay-ball', size: [120, 95], floats: false, why: 'Solid and packed tight, it pushes aside too little water to stay up.' },
        { name: 'Roll', art: 'clay-roll', size: [172, 63], floats: false, why: 'It is still solid, so it pushes aside too little water to stay up.' },
        { name: 'Flat sheet', art: 'clay-sheet', size: [180, 47], floats: false, why: 'With no raised sides to keep water out, it pushes aside too little water.' },
        { name: 'Boat', art: 'clay-boat', size: [204, 64], floats: true, under: 0.62, why: 'Its hollow shape with raised sides pushes aside lots of water, so it stays up.' }
      ]
    }
  ],
  guesses: ['Float', 'Sink'],
  results: { true: 'Floats', false: 'Sinks' },
  feedback: {
    floats: { right: 'Correct! It floats!', wrong: 'Incorrect! It does not sink!' },
    sinks: { right: 'Correct! It sinks!', wrong: 'Incorrect! It does not float!' }
  },
  home: {
    lead: 'Same piece. New shape. Will it float or sink?',
    line: 'Reshape a piece of foil or clay. Drop it in water. Watch what happens.',
    start: 'Start the lab'
  },
  itext: 'Pick a piece and a shape. <b>Predict</b> and then <b>test</b> it by dropping it in the water tank!',
  steps: ['Pick a piece', 'Shape it', 'Predict: Will it float or sink?', 'Drop it in the water and check'],
  same: 'Same material, same weight.<br>Only the shape changes.',
  labels: {
    home: 'Home', drop: 'Drop it in', hint: 'Pick Float or Sink first.', takeOut: 'Take it out', close: 'Close',
    log: 'Observation log', clear: 'Clear log', empty: 'No tests yet. Your results will appear here.',
    columns: ['Test', 'Piece', 'Shape', 'You said', 'Result'],
    right: 'correct', wrong: 'not correct', newer: 'Newer tests', older: 'Older tests', insights: 'Insights'
  },
  insights: {
    lead: 'Floating or sinking of an object cannot be decided based just on whether it is heavy or light. It also depends on other factors like the material it is made of, its shape, whether it is hollow or solid, and the liquid it is placed in:',
    points: [
      'Material: A big wooden log floats, but a small iron nail sinks.',
      'Shape: A ball of aluminium foil sinks, but the same foil shaped like a boat floats.',
      'Hollow or solid: An empty plastic bottle floats, but a bottle filled with sand sinks.',
      'Liquid: An egg sinks in plain water but floats in very salty water.'
    ]
  }
};
