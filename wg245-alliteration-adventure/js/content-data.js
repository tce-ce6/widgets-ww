/* ==========================================================================
   wg245 Alliteration Adventure: content library (storyboard docx).
   To edit content, change this file only.

   LEARN lines
     cat  : tw (tongue twister) | lit (literary line) | ad (advertising slogan)
     t    : the line. Words are separated by spaces.
              *word  = pattern word (part of the correct answer)
              !word  = spelling trap (same first letter, different sound)
              " / "  = line break inside a poem
     src  : source line shown under the words
     s    : the repeated sound (shown as /s/)
     traps: explanation for each trap word, keyed by the word without
            punctuation (exactly as it is spelt in the line)
     fb   : the effect of the repeated sound (shown on every answer)

   CHALLENGE word bank
     a = describing words, n = naming words. Every word belongs to the sound
     it really begins with. LOOK lists look-alike decoys dropped in when that
     sound is the learner's sound. NOTES explain sneaky spellings.
   ========================================================================== */
window.AA_CONTENT = (function () {
  const ITEXT = {
    learn: 'Read each line aloud. Tap every word that begins with the repeated sound, then press Check.',
    challenge: 'Make as many word pairs as you can before the time runs out.'
  };

  const LINES = [
    /* ---------- Tongue twisters (10) ---------- */
    { cat: 'tw', t: '*Peter *Piper *picked a *peck of *pickled *peppers.', src: 'Traditional tongue twister', s: 'p',
      fb: 'The popping /p/ sound makes this famous line fun to say slowly and very hard to say fast.' },
    { cat: 'tw', t: '*Betty *Botter *bought some *butter.', src: 'Traditional tongue twister', s: 'b',
      fb: 'The bouncy /b/ sound keeps your lips popping open and shut, which is what makes the line a twister.' },
    { cat: 'tw', t: 'A *big *black *bug *bit a *big *black *bear.', src: 'Traditional tongue twister', s: 'b',
      fb: 'Eight /b/ sounds in a row make the line bumpy and comic, like the bug’s surprise attack.' },
    { cat: 'tw', t: '*Six *slippery *snails *slid *slowly towards the !shiny *sea.', src: 'Tongue twister', s: 's',
      traps: { shiny: '“Shiny” starts with s, but s and h together make the “sh” sound, not /s/.' },
      fb: 'The soft, hissing /s/ sound slides along like the slow, slippery snails.' },
    { cat: 'tw', t: '*Purple *parrots *pose for !photos and *peck at *pink *peppers.', src: 'Tongue twister', s: 'p',
      traps: { photos: '“Photos” starts with p, but p and h together make an /f/ sound, as in “phone”.' },
      fb: 'The popping /p/ sound copies the quick pecking of the parrots’ beaks.' },
    { cat: 'tw', t: '*Hungry *hippos *hurried *home and *hid for an !hour.', src: 'Tongue twister', s: 'h',
      traps: { hour: 'The h in “hour” is silent, so the word begins with a vowel sound, just like “our”.' },
      fb: 'The breathy /h/ sound sounds like puffing and panting as the hippos hurry home.' },
    { cat: 'tw', t: '*Wild *winds *whistle through the *woods and !wreck the *wet *washing.', src: 'Tongue twister', s: 'w',
      traps: { wreck: 'The w in “wreck” is silent, so the word begins with an /r/ sound, as in “red”.' },
      fb: 'The repeated /w/ sound whooshes like the wind blowing through the trees.' },
    { cat: 'tw', t: '*Tiny *turtles *took *tea with *Tommy on !Thursday.', src: 'Tongue twister', s: 't',
      traps: { Thursday: '“Thursday” starts with t, but t and h together make the “th” sound, which is different from /t/.' },
      fb: 'The short, light /t/ sounds tap along like tiny turtle steps.' },
    { cat: 'tw', t: '*Grandma’s *green *garden *grows !giant *grapes and *gourds.', src: 'Tongue twister', s: 'g',
      traps: { giant: '“Giant” starts with g, but this is a soft g that sounds like the j in “jam”, not the hard g in “go”.' },
      fb: 'The strong /g/ sound makes the garden sound full, rich and growing.' },
    { cat: 'tw', t: '*Sunita *sold *six *silver *spoons and *some !sugar on *Sunday.', src: 'Tongue twister', s: 's',
      traps: { sugar: '“Sugar” starts with s, but it is pronounced with a “sh” sound, as in “shoe”.' },
      fb: 'The repeated /s/ sound makes the line smooth, catchy and easy to remember.' },

    /* ---------- Literary lines (10) ---------- */
    { cat: 'lit', t: 'Five *miles *meandering with a *mazy *motion', src: 'Samuel Taylor Coleridge, “Kubla Khan” (1816)', s: 'm',
      fb: 'The humming /m/ sound slows the line down, so it winds lazily like the river it describes.' },
    { cat: 'lit', t: '*Faster than *fairies, *faster than witches,', src: 'Robert Louis Stevenson, “From a Railway Carriage” (1885)', s: 'f',
      fb: 'The rushing /f/ sound helps the line race along like the speeding train.' },
    { cat: 'lit', t: 'While I *nodded, *nearly *napping, suddenly there came a tapping,', src: 'Edgar Allan Poe, “The Raven” (1845)', s: 'n',
      fb: 'The soft /n/ sound feels drowsy and heavy, like someone about to fall asleep.' },
    { cat: 'lit', t: '*Doubting, *dreaming *dreams no mortal ever *dared to *dream before;', src: 'Edgar Allan Poe, “The Raven” (1845)', s: 'd',
      fb: 'The deep /d/ sound makes the line feel dark, slow and mysterious.' },
    { cat: 'lit', t: 'When to the *sessions of *sweet *silent thought', src: 'William Shakespeare, Sonnet 30 (1609)', s: 's',
      fb: 'The soft, hushed /s/ sound creates a quiet, thoughtful mood.' },
    { cat: 'lit', t: 'I *bubble into eddying *bays, / I *babble on the pebbles.', src: 'Alfred, Lord Tennyson, “The Brook” (1855)', s: 'b',
      fb: 'The bouncy /b/ sound copies the bubbling, babbling sound of the brook.' },
    { cat: 'lit', t: '*Ten !thousand saw I at a glance, / *Tossing !their heads in sprightly dance.', src: 'William Wordsworth, “I Wandered Lonely as a Cloud” (1807)', s: 't',
      traps: {
        thousand: '“Thousand” starts with t, but t and h together make the “th” sound, not /t/.',
        their: '“Their” also begins with the “th” sound, so it is not part of the /t/ pattern.'
      },
      fb: 'The tapping /t/ in “Ten” and “Tossing” gives the line a lively, dancing beat, like the daffodils bobbing in the wind.' },
    { cat: 'lit', t: '*From *forth the *fatal loins of these two *foes', src: 'William Shakespeare, “Romeo and Juliet” (c. 1597)', s: 'f',
      fb: 'The heavy /f/ sound stresses “fatal” and “foes”, warning us of danger ahead.' },
    { cat: 'lit', t: '*Fair is *foul, and *foul is *fair:', src: 'William Shakespeare, “Macbeth” (c. 1606)', s: 'f',
      fb: 'The repeated /f/ sound makes the witches’ words sound like a spell or chant.' },
    { cat: 'lit', t: '*Slowly, *silently, now the moon', src: 'Walter de la Mare, “Silver” (1913)', s: 's',
      fb: 'The soft, whispering /s/ sound hushes the line, matching the quiet moonlit night.' },

    /* ---------- Advertising slogans (10, fictional brands) ---------- */
    { cat: 'ad', t: '*Crunchy, *crispy *cornflakes for the busy !city *kid!', src: 'Advertising slogan (breakfast cereal)', s: 'k',
      traps: { city: '“City” starts with c, but a c followed by i makes an /s/ sound, not /k/.' },
      fb: 'The crisp, crackly /k/ sound makes you almost hear the cornflakes crunch. Notice that “kid” fits too: c and k can make the same sound.' },
    { cat: 'ad', t: '*Fresh, *fruity and *full of *flavour!', src: 'Advertising slogan (fruit juice)', s: 'f',
      fb: 'The light, breezy /f/ sound makes the juice sound fresh and refreshing, and the slogan easy to remember.' },
    { cat: 'ad', t: '*Bright smiles *begin with *Blinko toothpaste.', src: 'Advertising slogan (toothpaste)', s: 'b',
      fb: 'The bold /b/ sound links “bright” to the brand name “Blinko”, so buyers connect the product with a bright smile.' },
    { cat: 'ad', t: '*Super *soft *socks for *sleepy *students.', src: 'Advertising slogan (socks)', s: 's',
      fb: 'The soft /s/ sound feels gentle and cosy, just like the socks being sold.' },
    { cat: 'ad', t: '*Munch *more *mangoes with *Mango *Magic!', src: 'Advertising slogan (mango drink)', s: 'm',
      fb: 'The humming /m/ sound is like a happy “mmm”, making the drink sound delicious.' },
    { cat: 'ad', t: '*Perfect *pictures with *Pixo, the !phone that *pops!', src: 'Advertising slogan (mobile phone)', s: 'p',
      traps: { phone: '“Phone” starts with p, but p and h together make an /f/ sound.' },
      fb: 'The popping /p/ sound is lively and punchy, making the camera sound fun and exciting.' },
    { cat: 'ad', t: '*Tasty, *tangy *tomato ketchup, !thick and rich!', src: 'Advertising slogan (ketchup)', s: 't',
      traps: { thick: '“Thick” starts with t, but t and h together make the “th” sound, which is different from /t/.' },
      fb: 'The quick, tapping /t/ sound makes the ketchup sound zingy and full of taste.' },
    { cat: 'ad', t: '*Dazzling *deals every *day at *Dhan *Dhan Mart!', src: 'Advertising slogan (supermarket)', s: 'd',
      fb: 'The strong, drum-like /d/ sound makes the offer sound exciting and helps shoppers remember the shop’s name.' },
    { cat: 'ad', t: '*Sparkling, *sudsy, *spotless: !Shine *soap makes !sure!', src: 'Advertising slogan (soap)', s: 's',
      traps: {
        Shine: '“Shine” starts with s, but s and h together make the “sh” sound, not /s/.',
        sure: '“Sure” is spelt with an s, but it is pronounced with a “sh” sound.'
      },
      fb: 'The fizzy, hissing /s/ sound is like soap bubbles, so the slogan makes the soap sound clean and fresh.' },
    { cat: 'ad', t: '*Great *grip, *great *grades: *Gripzo !gel pens!', src: 'Advertising slogan (gel pens)', s: 'g',
      traps: { gel: '“Gel” starts with g, but this is a soft g that sounds like the j in “jam”.' },
      fb: 'The firm /g/ sound makes the pen sound strong and reliable, and repeats the brand name “Gripzo” in your head.' }
  ];

  const LEARN = {
    perRound: 10,
    cats: ['tw', 'lit', 'ad'],          // each round: 4 of the lead type, 3 of the others (lead rotates)
    cheers: ['Brilliant!', 'Spot on!', 'You nailed it!', 'Super sound-spotting!', 'Fantastic!', 'Wonderful work!', 'Superstar!', 'Perfect!'],
    emoji: ['🎉', '⭐', '🎊', '🌟', '🎈', '🏆', '✨', '🥳'],
    // [minimum correct, headline]
    headlines: [[9, 'Alliteration ace!'], [7, 'Super sound-spotter!'], [5, 'Great going!'], [0, 'Good effort!']]
  };

  const CHALLENGE = {
    round: 60,            // seconds at the start
    bonus: 2,             // seconds added for each phrase
    penalty: 2,           // seconds taken for a word that doesn't match
    low: 8,               // timer bar turns red in the last 8 seconds
    fallSeconds: 15,      // time for a word to drift from top to bottom
    maxWords: 4,          // most words on screen at once
    spawnGap: 2000,       // ms between new words
    lanes: 4,
    cheers: ['Brilliant!', 'Super!', 'Fantastic!', 'Spot on!', 'Wow!', 'Awesome!', 'Ace!'],
    emoji: ['🎉', '⭐', '🌟', '✨', '🥳', '🎈'],
    headlines: [[6, 'Alliteration legend!'], [4, 'Phrase superstar!'], [2, 'Great going!'], [1, 'Good start!'], [0, 'Have another go!']],
    // Sounds that are only offered as surprises, not as the two "active" sounds.
    digraphs: ['sh', 'ch', 'th'],
     BANK : {
  b: {
    label: '/b/',
    a: ['big', 'brave', 'bright', 'bouncy', 'busy', 'blue', 'bold', 'bumpy', 'brown', 'bubbly', 'bossy', 'beautiful', 'bashful', 'brilliant'],
    n: ['bear', 'ball', 'bee', 'boat', 'bird', 'banana', 'bus', 'book', 'bat', 'bell', 'bottle', 'butterfly', 'balloon', 'basket', 'bunny'],
    d: []
  },
  s: {
    label: '/s/',
    a: ['silly', 'sunny', 'soft', 'small', 'sleepy', 'smart', 'sweet', 'salty', 'sandy', 'speedy', 'spotty', 'sticky', 'silver', 'sad'],
    n: ['snake', 'sun', 'sock', 'star', 'seal', 'sandwich', 'spoon', 'sofa', 'salad', 'spider', 'scooter', 'sailor', 'city', 'circle', 'cereal'],
    d: ['shiny', 'shoe', 'sugar', 'shell', 'sheep', 'shirt']
  },
  m: {
    label: '/m/',
    a: ['magic', 'messy', 'mighty', 'merry', 'muddy', 'mini', 'moody', 'massive', 'musical', 'marvellous', 'misty', 'mean'],
    n: ['monkey', 'mango', 'moon', 'mouse', 'map', 'muffin', 'mermaid', 'milk', 'mask', 'melon', 'magnet', 'mitten'],
    d: []
  },
  p: {
    label: '/p/',
    a: ['purple', 'pink', 'polite', 'plump', 'proud', 'prickly', 'playful', 'pretty', 'perfect', 'puffy', 'peaceful', 'patient'],
    n: ['parrot', 'panda', 'pizza', 'pencil', 'puppy', 'potato', 'penguin', 'pirate', 'pillow', 'pumpkin', 'peacock', 'pear'],
    d: ['phone', 'photo']
  },
  f: {
    label: '/f/',
    a: ['funny', 'fluffy', 'fast', 'fierce', 'friendly', 'fresh', 'fancy', 'foggy', 'fizzy', 'freezing', 'famous', 'fearless'],
    n: ['frog', 'fish', 'fox', 'flower', 'fan', 'feather', 'football', 'flag', 'fork', 'farmer', 'phone', 'photo'],
    d: []
  },
  t: {
    label: '/t/',
    a: ['tiny', 'tall', 'tasty', 'tired', 'tough', 'tidy', 'tricky', 'toasty', 'twinkly', 'trusty', 'terrible', 'tame'],
    n: ['tiger', 'turtle', 'toy', 'tomato', 'train', 'teacher', 'tent', 'table', 'tortoise', 'trumpet', 'tractor', 'teapot'],
    d: ['thin', 'thumb', 'thorn', 'thief', 'thread']
  },
  d: {
    label: '/d/',
    a: ['dancing', 'daring', 'dizzy', 'dusty', 'dark', 'dreamy', 'delicious', 'dotty', 'dirty', 'delightful', 'deep', 'dull'],
    n: ['dog', 'duck', 'drum', 'donkey', 'dragon', 'door', 'dinosaur', 'doll', 'daisy', 'diamond', 'desk', 'dolphin'],
    d: []
  },
  l: {
    label: '/l/',
    a: ['lazy', 'little', 'lucky', 'loud', 'lovely', 'lonely', 'lively', 'light', 'long', 'lumpy', 'lemony', 'lost'],
    n: ['lion', 'lemon', 'lamp', 'lizard', 'leaf', 'lamb', 'ladder', 'lollipop', 'llama', 'ladybird', 'lake', 'lunchbox'],
    d: []
  },
  k: {
    label: '/k/',
    a: ['cool', 'crazy', 'cute', 'cosy', 'clever', 'crunchy', 'curly', 'kind', 'calm', 'cuddly', 'colourful', 'careful'],
    n: ['cat', 'cake', 'car', 'kite', 'camel', 'cookie', 'kangaroo', 'king', 'carrot', 'castle', 'koala', 'kitten', 'chorus'],
    d: ['city', 'circle', 'cereal', 'knife', 'knot', 'knight', 'cheese', 'chick', 'chef']
  },
  n: {
    label: '/n/',
    a: ['noisy', 'naughty', 'neat', 'nice', 'nervous', 'nutty', 'new', 'nimble', 'nosy', 'narrow', 'knobbly'],
    n: ['nest', 'nose', 'nut', 'needle', 'nurse', 'net', 'noodles', 'necklace', 'knife', 'knot', 'knight', 'knee'],
    d: []
  },
  sh: {
    label: '“sh”',
    a: ['shiny', 'shy', 'sharp', 'shaky', 'shaggy', 'shallow', 'short', 'shimmering'],
    n: ['shoe', 'shell', 'ship', 'shark', 'sheep', 'shirt', 'shadow', 'shop', 'shovel', 'shampoo', 'sugar', 'chef'],
    d: []
  },
  ch: {
    label: '“ch”',
    a: ['cheeky', 'cheerful', 'chilly', 'chubby', 'chatty', 'chunky', 'chewy', 'chirpy'],
    n: ['chick', 'chair', 'cheese', 'cherry', 'chicken', 'chimp', 'chocolate', 'chain', 'cheetah', 'chips'],
    d: []
  },
  th: {
    label: '“th”',
    a: ['thin', 'thick', 'thirsty', 'thrilled', 'thoughtful', 'thorny'],
    n: ['thumb', 'thorn', 'thunder', 'thief', 'throne', 'thread', 'thistle'],
    d: []
  }
},
    LOOK: {
      k: ['city', 'circle', 'knife', 'knot', 'cheese', 'chick'],
      s: ['shiny', 'shoe', 'sugar', 'shell'],
      p: ['phone', 'photo'],
      t: ['thin', 'thumb', 'thorn']
    },
    NOTES: {
      city: 'the c says /s/', circle: 'the c says /s/',
      phone: 'ph says /f/', photo: 'ph says /f/',
      knife: 'the k is silent', knot: 'the k is silent',
      sugar: 'the s says “sh”',
      cheese: 'ch is not /k/', chick: 'ch is not /k/', cheeky: 'ch is not /k/', chair: 'ch is not /k/',
      cherry: 'ch is not /k/', cheerful: 'ch is not /k/', chilly: 'ch is not /k/', chubby: 'ch is not /k/',
      shiny: 'sh is not /s/', shy: 'sh is not /s/', shoe: 'sh is not /s/', shell: 'sh is not /s/',
      ship: 'sh is not /s/', shark: 'sh is not /s/', sharp: 'sh is not /s/', shaky: 'sh is not /s/',
      thin: 'th is not /t/', thick: 'th is not /t/', thirsty: 'th is not /t/',
      thumb: 'th is not /t/', thorn: 'th is not /t/', thunder: 'th is not /t/'
    }
  };

  return { ITEXT, LINES, LEARN, CHALLENGE };
}());
