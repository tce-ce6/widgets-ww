/* ==========================================================================
   wg240 Imagery Sense-Sorter: content library (storyboard, 4 sets x 7 quotes).

   Each quote: text (lines split by \n), source, sense (visual / auditory /
   tactile), cue (the key words highlighted in the quote; must appear exactly
   in the text) and why (the explanation shown on a correct answer).
   Quotes are shown in a shuffled order within each set. Set 4 is the hardest.
   To edit content, change this file only.
   ========================================================================== */
window.SENSE_SORTER_CONTENT = (function () {
  const Q = (text, source, sense, cue, why) => ({ text, source, sense, cue, why });

  const SENSES = {
    visual: { label: 'Visual', sense: 'Sight' },
    auditory: { label: 'Auditory', sense: 'Sound' },
    tactile: { label: 'Tactile', sense: 'Touch' }
  };

  const SETS = [
    [ // Set 1
      Q('Two roads diverged in a yellow wood,\nAnd sorry I could not travel both\nAnd be one traveler, long I stood', 'The Road Not Taken', 'visual', 'yellow wood',
        'The whole picture is colour and shape — a yellow wood, two roads parting. Nothing in these lines is heard or felt.'),
      Q('Belinda lived in a little white house,\nWith a little black kitten and a little gray mouse,\nAnd a little yellow dog and a little red wagon', 'The Tale of Custard the Dragon', 'visual', 'little yellow dog and a little red wagon',
        'Every item is named by its colour — white, black, gray, yellow, red. This is a painted scene for the eyes.'),
      Q('I remember, I remember\nThe roses, red and white,\nThe violets, and the lily-cups —', 'I Remember, I Remember', 'visual', 'roses, red and white',
        'The memory is built entirely out of flowers and their colours — what the child saw, not what he heard.'),
      Q('And a thousand recollections\nWeave their air-threads into woof,\nAs I listen to the patter\nOf the rain upon the roof.', 'Rain on the Roof', 'auditory', 'listen to the patter',
        'The poet names the sense himself — he listens. Patter is the light, quick sound of raindrops.'),
      Q('Suddenly, suddenly they heard a nasty sound,\nAnd Mustard growled, and they all looked around.', 'The Tale of Custard the Dragon', 'auditory', 'heard a nasty sound',
        'Heard and growled are both sound words. The looking happens only after the sound warns them.'),
      Q('If when you’re walking round your yard\nYou meet a creature there,\nWho hugs you very, very hard,\nBe sure it is a Bear.', 'How to Tell Wild Animals', 'tactile', 'hugs you very, very hard',
        'You identify this animal by the crushing pressure of its hug — something felt by the body, not seen or heard.'),
      Q('What a bliss to press the pillow\nOf a cottage-chamber bed', 'Rain on the Roof', 'tactile', 'press the pillow',
        'Pressing into a pillow is about softness and weight — the pleasure here is felt through touch.')
    ],
    [ // Set 2
      Q('There midnight’s all a glimmer, and noon a purple glow,\nAnd evening full of the linnet’s wings.', 'The Lake Isle of Innisfree', 'visual', 'purple glow',
        'Glimmer, purple glow and the flash of wings are all effects of light and colour — the island is being pictured, not heard.'),
      Q('He stalks in his vivid stripes\nThe few steps of his cage,', 'A Tiger in the Zoo', 'visual', 'vivid stripes',
        'Vivid stripes is pattern and colour, and stalks lets you watch him pacing — a picture of the caged tiger.'),
      Q('When great trees fall,\nrocks on distant hills shudder,\nlions hunker down\nin tall grasses', 'When Great Trees Fall', 'visual', 'lions hunker down',
        'Each image is something you would watch happening — hills shuddering, lions crouching low in the grass.'),
      Q('I hear lake water lapping with low sounds by the shore;\nWhile I stand on the roadway, or on the pavements grey', 'The Lake Isle of Innisfree', 'auditory', 'lapping with low sounds',
        'The poet says he hears it. Even standing on a grey city road, it is the sound of the water that reaches him.'),
      Q('Ramped and roared the lions, with horrid laughing jaws;\nThey bit, they glared, gave blows like beams', 'The Glove and the Lions', 'auditory', 'Ramped and roared',
        'Roared and laughing jaws fill the arena with noise. The glaring and biting follow, but the line opens with sound.'),
      Q('But best of all was the warm thick slobber\nOf frogspawn that grew like clotted water\nIn the shade of the banks.', 'Death of a Naturalist', 'tactile', 'warm thick slobber',
        'Warm, thick and clotted all describe how the frogspawn would feel in the hand — texture and temperature.'),
      Q('On pads of velvet quiet,\nIn his quiet rage.', 'A Tiger in the Zoo', 'tactile', 'velvet',
        'Velvet is a texture — the poet is describing how soft the tiger’s pads are, which is why his steps make no noise.')
    ],
    [ // Set 3
      Q('It sits looking\nover harbor and city\non silent haunches\nand then moves on.', 'Fog', 'visual', 'sits looking',
        'The fog is pictured as a cat sitting and watching over the city. Silent tells you there is no sound to hear.'),
      Q('Thrown into despair\nBy those great honey-coloured\nRamparts at your ear', 'For Anne Gregory', 'visual', 'honey-coloured',
        'Honey-coloured ramparts is a metaphor for her hair — a wall of colour seen beside her ear.'),
      Q('the bonsai tree\nin the attractive pot\ncould have grown eighty feet tall\non the side of a mountain', 'A Work of Artifice', 'visual', 'bonsai tree',
        'The poem opens by making you see two sizes at once — a small potted tree, and the tall mountain tree it could have been.'),
      Q('The slap and plop were obscene threats. Some sat\nPoised like mud grenades', 'Death of a Naturalist', 'auditory', 'slap and plop',
        'Slap and plop imitate the noises the frogs make. The words sound like the thing they describe.'),
      Q('He should be snarling around houses\nAt the jungle’s edge,\nBaring his white fangs, his claws,', 'A Tiger in the Zoo', 'auditory', 'snarling',
        'Snarling is the growl the free tiger would make. The fangs are seen, but the threat in this line begins as a sound.'),
      Q('My spirit flew in feathers then,\nThat is so heavy now,\nAnd summer pools could hardly cool\nThe fever on my brow!', 'I Remember, I Remember', 'tactile', 'The fever on my brow',
        'Cool water and a hot forehead are both temperatures — felt on the skin, not seen or heard.'),
      Q('It is to be roped, tied,\nand pulled out — snapped out\nor pulled out entirely', 'On Killing a Tree', 'tactile', 'roped, tied',
        'Roped, tied, snapped and pulled are all about force and grip — what the hands and body do to the root.')
    ],
    [ // Set 4: challenge
      Q('A speck that would have been beneath my sight\nOn any but a paper sheet so white\nSet off across the fluff of the pen-stroke', 'A Considerable Speck', 'visual', 'paper sheet so white',
        'Sight is named outright, and the whole effect depends on a dark speck against white paper — pure contrast for the eyes.'),
      Q('The woods decay, the woods decay and fall,\nThe vapours weep their burthen to the ground,\nAnd after many a summer dies the swan.', 'Tithonus', 'visual', 'dies the swan',
        'Weep sounds like crying, but here the vapours simply fall as mist. What you are shown is decay you can watch — falling woods, a dying swan.'),
      Q('The harmless phantoms on their errands glide,\nWith feet that make no sound upon the floors.', 'Haunted Houses', 'visual', 'glide',
        'A trap: the line mentions sound only to deny it. The ghosts are seen gliding — there is nothing at all to hear.'),
      Q('Bubbles gargled delicately, bluebottles\nWove a strong gauze of sound around the smell.', 'Death of a Naturalist', 'auditory', 'gauze of sound',
        'Gargled and gauze of sound name the noise directly — the buzzing is so thick the poet gives it a texture.'),
      Q('There’s a whisper down the line at 11.39\nWhen the Night Mail’s ready to depart', 'Skimbleshanks: The Railway Cat', 'auditory', 'whisper down the line',
        'A whisper passing along the platform is a sound — the news travels by ear, not by sight.'),
      Q('If he roars at you as you’re dyin’,\nYou’ll know it is the Asian Lion...', 'How to Tell Wild Animals', 'auditory', 'roars',
        'However the other beasts are identified, this one is known by its roar — the clue reaches you through your ears.'),
      Q('Me only cruel immortality\nConsumes: I wither slowly in thine arms', 'Tithonus', 'tactile', 'in thine arms',
        'Withering while held in someone’s arms is a bodily feeling — the contrast of his ageing body against her touch.')
    ]
  ];

  // Cheer words: first-try answers use the streak (1..7+); later answers use RECOVER.
  const CHEERS = { 1: ['Nice!', 'Got it!', 'Spot on!'], 2: ['Two in a row!'], 3: ['Hat-trick!'], 4: ['Fantastic!'], 5: ['On fire!'], 6: ['Unstoppable!'], 7: ['Sense master!'] };
  const RECOVER = ['You got there!', 'Well done!', 'Good thinking!'];

  return { SENSES, SETS, CHEERS, RECOVER };
}());
