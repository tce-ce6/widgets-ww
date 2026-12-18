/* All text and data for Shad Rasa: The Six Tastes (wg254).
   Wording is approved in reference/en_evs_04_wg254.docx. */
window.TASTE_CONTENT = {
  // id is also the colour name in css/style.css
  tastes: [
    { id: 'sweet', name: 'Sweet', local: 'meetha', feel: 'A pleasant taste.' },
    { id: 'sour', name: 'Sour', local: 'khatta', feel: 'It makes your mouth water.' },
    { id: 'salty', name: 'Salty', local: 'namkeen', feel: 'The taste of salt.' },
    { id: 'pungent', name: 'Pungent', local: 'teekha', feel: 'A hot, burning feeling in the mouth.' },
    { id: 'bitter', name: 'Bitter', local: 'karva', feel: 'A strong, sharp taste.' },
    { id: 'astringent', name: 'Astringent', local: 'kasaila', feel: 'It makes your mouth feel dry and tight.' }
  ],

  // picture: assets/images/foods/<id>.png.
  foods: {
    lemon: { name: 'Lemon', taste: 'sour' },
    imli: { name: 'Tamarind (imli)', taste: 'sour' },
    amchur: { name: 'Amchur', taste: 'sour' },
    curd: { name: 'Curd', taste: 'sour' },
    sugar: { name: 'Sugar', taste: 'sweet' },
    jaggery: { name: 'Jaggery (gud)', taste: 'sweet' },
    honey: { name: 'Honey', taste: 'sweet' },
    salt: { name: 'Salt', taste: 'salty' },
    blacksalt: { name: 'Black salt', taste: 'salty' },
    chilli: { name: 'Green chilli', taste: 'pungent' },
    ginger: { name: 'Ginger', taste: 'pungent' },
    pepper: { name: 'Black pepper', taste: 'pungent' },
    karela: { name: 'Karela', taste: 'bitter' },
    methi: { name: 'Methi seeds', taste: 'bitter' },
    neem: { name: 'Neem leaves', taste: 'bitter' },
    rawbanana: { name: 'Raw banana', taste: 'astringent' },
    guava: { name: 'Unripe guava', taste: 'astringent' },
    ripemango: { name: 'Ripe mango', taste: 'sweet' },
    chillipowder: { name: 'Red chilli powder', taste: 'pungent' },
    neemflowers: { name: 'Neem flowers', taste: 'bitter' },
    tomato: { name: 'Tomato', taste: 'sour' },
    pomegranate: { name: 'Pomegranate (anar)', taste: 'astringent' },
    curryleaves: { name: 'Curry leaves', taste: 'bitter' },
    mustard: { name: 'Mustard seeds', taste: 'pungent' },
    rawmango: { name: 'Raw mango', taste: 'astringent' },
    tea: { name: 'Tea leaves', taste: 'astringent' }
  },

  // things already in the vessel that have no taste tag
  bases: {
    poha: 'Poha (flattened rice)',
    murmura: 'Murmura (puffed rice)',
    fruits: 'Apple and papaya pieces',
    dalveg: 'Toor dal and vegetables',
    coconutveg: 'Coconut, carrots and beans',
    chickpeas: 'Boiled chickpeas (chana)',
    dhokla: 'Steamed dhokla',
    fish: 'Fish pieces'
  },

  where: { glass: 'in the glass', bowl: 'in the bowl', kadhai: 'in the kadhai', plate: 'on the plate' },

  // boxes: the three tastes Grandma needs; answer: the right foods in the same order; others: the three other cards
  // pictures: assets/images/dishes/<01 to 12>-start.png and -made.png
  dishes: [
    {
      name: 'Lemonade',
      alt: ['Shikanji', 'Limbu sarbat', 'Nimbu pani'],
      vessel: 'glass',
      added: ['lemon'],
      boxes: ['sweet', 'salty', 'pungent'],
      answer: ['sugar', 'blacksalt', 'pepper'],
      others: ['imli', 'neem', 'guava'],
      say: 'It is so hot today! I have squeezed the lemon into the glass. Now I need something sweet, something salty and something pungent.',
      done: 'Ahh, cool and tangy. Well done!'
    },
    {
      name: 'Poha',
      alt: ['Pohe', 'Avalakki', 'Aval upma', 'Atukula upma', 'Chirer polao'],
      vessel: 'plate',
      added: ['poha'],
      boxes: ['sour', 'sweet', 'pungent'],
      answer: ['lemon', 'sugar', 'chilli'],
      others: ['salt', 'methi', 'rawbanana'],
      say: 'The poha is washed and ready on the plate. Now I need something sour, something sweet and something pungent.',
      done: 'Soft, tangy and a little hot. A perfect breakfast!'
    },
    {
      name: 'Bhel puri',
      alt: ['Bhel', 'Jhalmuri', 'Churmuri'],
      vessel: 'bowl',
      added: ['murmura'],
      boxes: ['sour', 'sweet', 'pungent'],
      answer: ['imli', 'jaggery', 'chilli'],
      others: ['salt', 'karela', 'tea'],
      say: 'The murmura is ready in the bowl. Let’s make bhel puri! Now I need something sour, something sweet and something pungent.',
      done: 'Crunchy and chatpata. Just right!'
    },
    {
      name: 'Fruit chaat',
      alt: ['Phal chaat'],
      vessel: 'bowl',
      added: ['fruits'],
      boxes: ['astringent', 'salty', 'pungent'],
      answer: ['pomegranate', 'blacksalt', 'chillipowder'],
      others: ['ripemango', 'lemon', 'karela'],
      say: 'I have cut apple and papaya into the bowl for fruit chaat. Now I need something astringent, something salty and something pungent.',
      done: 'Pomegranate makes the mouth feel a little dry and tight. That is kasaila!'
    },
    {
      name: 'Chole',
      alt: ['Chhole', 'Chana masala', 'Pindi chole'],
      vessel: 'kadhai',
      added: ['chickpeas'],
      boxes: ['sour', 'pungent', 'salty'],
      answer: ['tomato', 'ginger', 'salt'],
      others: ['jaggery', 'methi', 'tea'],
      say: 'The chickpeas are boiled and in the kadhai for chole. Now I need something sour, something pungent and something salty.',
      done: 'Tangy and spicy chole. Bring the bhature!'
    },
    {
      name: 'Sambar',
      alt: ['Sambhar', 'Huli'],
      vessel: 'bowl',
      added: ['dalveg'],
      boxes: ['sour', 'pungent', 'bitter'],
      answer: ['imli', 'chillipowder', 'curryleaves'],
      others: ['jaggery', 'salt', 'guava'],
      say: 'The toor dal and vegetables for sambar are cooked. Now I need something sour, something pungent and something bitter.',
      done: 'Curry leaves give sambar a little bitter taste. Well done!'
    },
    {
      name: 'Kadhi',
      alt: ['Kadi', 'Majjige huli', 'Mor kuzhambu', 'Majjiga pulusu', 'Pulissery'],
      vessel: 'kadhai',
      added: ['curd'],
      boxes: ['bitter', 'pungent', 'salty'],
      answer: ['methi', 'chilli', 'salt'],
      others: ['jaggery', 'lemon', 'rawbanana'],
      say: 'I have put the curd in the kadhai. Now I need something bitter, something pungent and something salty.',
      done: 'Smooth and tangy kadhi. Just right!'
    },
    {
      name: 'Dhokla',
      alt: ['Khaman', 'Khaman dhokla'],
      vessel: 'plate',
      added: ['dhokla'],
      boxes: ['sour', 'pungent', 'bitter'],
      answer: ['lemon', 'mustard', 'curryleaves'],
      others: ['sugar', 'salt', 'pomegranate'],
      say: 'The dhokla is steamed and ready on the plate. For the tadka, I need something sour, something pungent and something bitter.',
      done: 'Soft and spongy dhokla. Just right!'
    },
    {
      name: 'Masor tenga',
      alt: ['Maasor tenga', 'Assamese fish curry'],
      vessel: 'kadhai',
      added: ['fish'],
      boxes: ['sour', 'bitter', 'pungent'],
      answer: ['tomato', 'methi', 'chilli'],
      others: ['jaggery', 'salt', 'rawbanana'],
      say: 'Let’s cook masor tenga from Assam. The fish pieces are in the kadhai. Now I need something sour, something bitter and something pungent.',
      done: 'A light, tangy curry from Assam. Delicious!'
    },
    {
      name: 'Raw banana sabzi',
      alt: ['Kachche kele ki sabzi', 'Vazhakkai poriyal', 'Aratikaya vepudu', 'Kacha kolar torkari'],
      vessel: 'kadhai',
      added: ['rawbanana'],
      boxes: ['salty', 'pungent', 'sour'],
      answer: ['salt', 'pepper', 'lemon'],
      others: ['honey', 'neem', 'tea'],
      say: 'The raw banana is already in the kadhai. Now I need something salty, something pungent and something sour.',
      done: 'Raw banana feels kasaila in the mouth. What a tasty sabzi!'
    },
    {
      name: 'Avial',
      alt: ['Aviyal'],
      vessel: 'kadhai',
      added: ['coconutveg'],
      boxes: ['astringent', 'sour', 'pungent'],
      answer: ['rawbanana', 'curd', 'chilli'],
      others: ['jaggery', 'salt', 'karela'],
      say: 'The coconut, carrots and beans for avial are in the kadhai. Now I need something astringent, something sour and something pungent.',
      done: 'Creamy, tangy and a little hot. Wonderful avial!'
    },
    {
      name: 'Ugadi pachadi',
      alt: ['Yugadi pachadi', 'Maanga pachadi'],
      vessel: 'bowl',
      added: ['rawmango', 'pepper', 'salt'],
      boxes: ['bitter', 'sweet', 'sour'],
      answer: ['neemflowers', 'jaggery', 'imli'],
      others: ['blacksalt', 'chilli', 'guava'],
      say: 'At Ugadi, we eat a pachadi with all six tastes, for the happy days and the hard days of the year. Raw mango, black pepper and salt are already in the bowl. Now I need something bitter, something sweet and something sour.',
      done: 'All six tastes in one bowl. That is shad rasa!'
    }
  ],

  reply: {
    open: 'Pick the food items from this list.',
    pickFirst: 'First pick a food item, then tap this box.',
    locked: 'That box is already right. Try another box.',
    notFull: 'Fill all three boxes first.'
  },

  // Help guide. target: the part of the screen each step points to
  tour: {
    start: [
      { target: '.chart', text: 'These are the six tastes, with their local names.' },
      { target: '#startBtn', text: 'Tap Start cooking to help Grandma with the first dish.' }
    ],
    dish: [
      { target: '.order', text: 'Read what Grandma needs.' },
      { target: '#foods', text: 'Tap a food item to pick it, or drag it to a box.' },
      { target: '#slots .slot', text: 'Put it in the box with the right taste. Tap a filled box to send the food back.' },
      { target: '#insightBtn', text: 'Tap Insight to see the six tastes with example foods.' },
      { target: '#serveBtn', text: 'Fill all three boxes, then tap Serve to Grandma.' },
      { target: '#dots', text: 'Tap a number to open any dish.' }
    ]
  }
};
