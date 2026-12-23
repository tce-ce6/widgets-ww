/* All the text of Spin-a-Simile (wg304). Change it here, not in script.js.
   Text in {…} is filled in by the widget. */
window.WIDGET_DATA = {
  homeButton: 'Home',

  home: {
    about: 'A <b>simile</b> compares two things with <b>“as … as”</b>. An <b>animal simile</b> compares a person to an animal — because that animal is famous for something!',
    examples: [
      { animal: 'bee', simile: 'as busy as a <b>bee</b>', why: 'a bee is always buzzing and working' },
      { animal: 'lion', simile: 'as brave as a <b>lion</b>', why: 'a lion is bold and not afraid' },
      { animal: 'tortoise', simile: 'as slow as a <b>tortoise</b>', why: 'a tortoise moves very, very slowly' }
    ],
    chooser: 'How many spins in your set?', size: '{n} spins', sizes: [5, 6], chosen: 6,
    start: 'Start spinning!',
    tip: '<b>The trick:</b> think about what the animal is famous for — that tells you which animal completes the simile!'
  },

  game: {
    progress: 'Spin {n} of {all}', newSet: 'New set', score: '{n} of {all} stars',
    spin: 'Spin', spinName: 'Spin the wheel',
    first: 'Spin the wheel, then finish the simile. Tap the animal that completes it.',
    ready: 'Spin the wheel to get your simile!',
    landed: 'The wheel landed on <b>{quality}</b>! <br>Finish the simile:',
    listen: 'Read aloud', blank: 'blank',
    right: 'Correct.', wrong: 'Not this one.',   // only read out by a screen reader
    again: 'Spin again', last: 'See your stars'
  },

  result: {
    earned: 'You earned <b>{n} of {all}</b>',
    newSet: 'New set', change: 'Change number of spins',
    // from: the smallest part of the set that must be right. stars: how many stars are in the picture.
    levels: [
      { from: 1, stars: 3, title: 'Perfect set!', text: 'You finished every simile — amazing!' },
      { from: 0.75, stars: 3, title: 'Great spinning!', text: 'So close to perfect — spin a new set to catch the rest!' },
      { from: 0.5, stars: 2, title: 'Nice work!', text: 'You’re getting the hang of similes. Try a fresh set!' },
      { from: 0, stars: 1, title: 'Good start!', text: 'Similes take practice — spin a new set and watch your stars grow!' }
    ]
  },

  // ___ is the blank. The first animal is the answer. Each animal is an animation in lottie-data.js.
  bank: [
    { quality: 'busy', sentence: ['Tom worked hard all day without stopping.', 'He was as busy as a ___.'], animals: ['bee', 'snail', 'owl'], note: 'Bees buzz about working all day — <b>as busy as a bee</b>.' },
    { quality: 'quiet', sentence: ['We tiptoed past the sleeping baby.', 'We were as quiet as a ___.'], animals: ['mouse', 'lion', 'parrot'], note: 'A little mouse barely makes a sound — <b>as quiet as a mouse</b>.' },
    { quality: 'brave', sentence: ['She rushed in to help, with no fear at all.', 'She was as brave as a ___.'], animals: ['lion', 'lamb', 'mouse'], note: 'Lions are bold and fearless — <b>as brave as a lion</b>.' },
    { quality: 'slow', sentence: ['The old tortoise crept down the path.', 'It was as slow as a ___.'], animals: ['snail', 'cheetah', 'rabbit'], note: 'Snails creep along very slowly — <b>as slow as a snail</b>.' },
    { quality: 'fast', sentence: ['He zoomed past everyone in the race.', 'He was as fast as a ___.'], animals: ['cheetah', 'tortoise', 'snail'], note: 'Cheetahs are the fastest of all — <b>as fast as a cheetah</b>.' },
    { quality: 'wise', sentence: ['Grandpa always gives clever advice.', 'He is as wise as an ___.'], animals: ['owl', 'ox', 'pig'], note: 'Owls seem thoughtful and clever — <b>as wise as an owl</b>.' },
    { quality: 'gentle', sentence: ['The nurse spoke softly and was never rough.', 'She was as gentle as a ___.'], animals: ['lamb', 'tiger', 'bull'], note: 'Lambs are soft and calm — <b>as gentle as a lamb</b>.' },
    { quality: 'proud', sentence: ['He showed off his shiny new medal to everyone.', 'He was as proud as a ___.'], animals: ['peacock', 'mouse', 'snail'], note: 'A peacock fans its feathers to show off — <b>as proud as a peacock</b>.' },
    { quality: 'strong', sentence: ['She lifted the heavy box with ease.', 'She was as strong as an ___.'], animals: ['ox', 'butterfly', 'kitten'], note: 'An ox can pull heavy loads — <b>as strong as an ox</b>.' },
    { quality: 'graceful', sentence: ['The dancer glided smoothly across the floor.', 'She was as graceful as a ___.'], animals: ['swan', 'pig', 'ox'], note: 'A swan glides so smoothly — <b>as graceful as a swan</b>.' },
    { quality: 'sly', sentence: ['He had a clever, sneaky little plan.', 'He was as sly as a ___.'], animals: ['fox', 'cow', 'sheep'], note: 'Foxes are clever and tricky — <b>as sly as a fox</b>.' },
    { quality: 'playful', sentence: ['The puppy loved to jump and chase all day.', 'It was as playful as a ___.'], animals: ['kitten', 'tortoise', 'snail'], note: 'Kittens love to play and pounce — <b>as playful as a kitten</b>.' }
  ]
};
