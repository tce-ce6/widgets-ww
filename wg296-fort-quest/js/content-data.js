/* All words of the widget (from the Word file en_his_8_wg296).
   Places on the map ("at") are pixels of the full view (1920 x 1080). */
window.WIDGET_DATA = {
  home: {
    label: 'STRONGHOLDS OF THE MARATHAS',
    title: 'Fort Quest',
    text: 'In a land of steep hills and deep valleys, forts were the backbone of Maratha power. Visit eight forts and discover what kind of fort each one is.',
    panels: [
      { title: 'Bases for war:', text: 'Swift guerrilla attacks and safe retreats' },
      { title: 'Centres of rule:', text: 'Administration and justice' },
      { title: 'Built to last:', text: 'Water, food and armouries for long sieges' }
    ],
    begin: 'Begin the Quest'
  },

  disclaimer: 'Disclaimer: Images used are for visual representation and are not real historical structures.',

  map: {
    hint: 'Tap a number on the map to visit a fort. Read the clue and identify whether it is a hill fort, coastal fort or land fort.',
    progress: '<b>{n}</b> of 8 forts explored',
    whole: 'Whole map',
    home: 'Home',
    help: 'Help'
  },

  types: { hill: 'Hill fort', coastal: 'Coastal fort', land: 'Land fort' },

  card: {
    question: 'What kind of fort is this?',
    wrong: 'Not quite.',
    back: 'Back to map',
    next: 'Next fort',
    full: 'See full map',
    finish: 'Finish',
    close: 'Close'
  },

  summary: {
    title: 'All eight forts explored!',
    text: 'Raigad, Pratapgad, Vijaydurg, Sindhudurg and Gingee are part of the UNESCO World Heritage Site “Maratha Military Landscapes of India”.',
    tiles: { hill: ['5', 'hill forts'], coastal: ['2', 'coastal forts'], land: ['1', 'land fort'] },
    question: 'Most of these forts sit on hills.<br>Why would the Marathas prefer hilltops?',
    stay: 'Stay on the map',
    restart: 'Restart',
    home: 'Back to home'
  },

  areas: {
    sahyadri: { name: 'Sahyadri hills', at: [613, 333] },
    konkan: { name: 'Konkan coast', at: [620, 516] },
    koppal: { name: 'Koppal', at: [826, 639] },
    tamilNadu: { name: 'Tamil Nadu forts', at: [1059, 820] }
  },

  /* "at" follows the latitude and longitude of Data Table 3. */
  forts: [
    {
      name: 'Raigad', place: 'Raigad district, Maharashtra', area: 'sahyadri', type: 'hill', at: [625, 357], image: 'raigad.png',
      clue: 'Shivaji Maharaj chose this fort as the capital of his kingdom.',
      hint: 'Look at where it is on the map. Which range of mountains runs through this area?',
      facts: ['Steep cliffs on most sides did the work of walls.', 'Shivaji Maharaj was crowned here and ruled his kingdom from it.']
    },
    {
      name: 'Sinhagad', place: 'Pune district, Maharashtra', area: 'sahyadri', type: 'hill', at: [650, 345], image: 'sinhagad.png',
      clue: 'Its old name was Kondhana. It is famous for a daring night attack.',
      hint: 'Look at the picture: what do the walls stand on?',
      facts: ['Tanaji Malusare’s soldiers climbed its steep cliffs at night to win it back.', 'From high above Pune, defenders could see armies coming from far away.']
    },
    {
      name: 'Pratapgad', place: 'Satara district, Maharashtra', area: 'sahyadri', type: 'hill', at: [633, 381], image: 'pratapgad.png',
      clue: 'A powerful Bijapur general marched here with a large army. He never returned.',
      hint: 'Look at the picture: where have the walls been built?',
      facts: ['Shivaji Maharaj defeated the general, Afzal Khan, at the foot of this fort.', 'Thick forests and narrow passes made big armies easy to ambush.']
    },
    {
      name: 'Vijaydurg', place: 'Sindhudurg district, Maharashtra', area: 'konkan', type: 'coastal', at: [612, 496], image: 'vijaydurg.png',
      clue: 'Its name means “fort of victory”. Attackers faced three rows of walls.',
      hint: 'Look at the picture: what surrounds it on three sides?',
      facts: ['The sea surrounds it on three sides.', 'A base of the Maratha navy, with ships sheltering in the creek beside it.']
    },
    {
      name: 'Sindhudurg', place: 'Sindhudurg district, Maharashtra', area: 'konkan', type: 'coastal', at: [618, 540], image: 'sindhudurg.png',
      clue: 'Shivaji Maharaj had it built with walls about 9 metres high.',
      hint: 'Look at the picture: how would you reach this fort?',
      facts: ['It stands on a rocky island; wells inside give fresh water despite the salty sea.', 'It guarded the Konkan coast against rival navies.']
    },
    {
      name: 'Koppal', place: 'Koppal district, Karnataka', area: 'koppal', type: 'hill', at: [811, 596], image: 'koppal.png',
      clue: 'This fort lies far from the Maratha homeland, in present-day Karnataka.',
      hint: 'Look at the picture: what do the walls sit on?',
      facts: ['Its walls wrap around a hill of giant granite boulders.', 'An advanced outpost guarding the routes between the Deccan and the south.']
    },
    {
      name: 'Vellore', place: 'Vellore district, Tamil Nadu', area: 'tamilNadu', type: 'land', at: [1019, 798], image: 'vellore.png',
      clue: 'Built under the Vijayanagara rulers, it was later captured by the Marathas after a long siege.',
      hint: 'Look at the picture: is there a hill or a sea nearby? What protects the walls?',
      facts: ['It stands on flat ground, ringed by a wide moat filled with water.', 'With no hill or sea to protect it, it relied on thick walls and strong bastions.']
    },
    {
      name: 'Gingee (Senji)', place: 'Villupuram district, Tamil Nadu', area: 'tamilNadu', type: 'hill', at: [1036, 854], image: 'gingee.png',
      clue: 'One gateway is said to be designed so that a few soldiers could hold off an army of ten thousand.',
      hint: 'Look at the picture: what lies below the buildings?',
      facts: ['It is spread across three rocky hills linked by long walls.', 'A fallback capital: Chhatrapati Rajaram ruled from here and held out against a long Mughal siege.']
    }
  ],

  /* Names on the map. show: "full" (whole map), "near" (zoomed in) or "" (always); area: only when
     this area is open; turn: degrees;
     off: pixels above (-) the place; arrow: side of the arrow to the hills. */
  labels: [
    { text: 'Maharashtra', at: [816, 212], kind: 'state', show: 'full' },
    { text: 'Maharashtra', at: [740, 335], kind: 'state', show: 'near', area: 'sahyadri' },
    { text: 'Maharashtra', at: [728, 455], kind: 'state', show: 'near', area: 'konkan' },
    { text: 'Goa', at: [655, 602], kind: 'state', show: 'near' },
    { text: 'Telangana', at: [1013, 470], kind: 'state' },
    { text: 'Andhra Pradesh', at: [935, 578], kind: 'state', show: 'full' },
    { text: 'Andhra Pradesh', at: [1038, 742], kind: 'state', show: 'near' },
    { text: 'Karnataka', at: [842, 755], kind: 'state', show: 'full' },
    { text: 'Karnataka', at: [775, 560], kind: 'state', show: 'near' },
    { text: 'Keralam', at: [864, 1008], kind: 'state' },
    { text: 'Tamil Nadu', at: [950, 975], kind: 'state', show: 'full' },
    { text: 'Tamil Nadu', at: [985, 890], kind: 'state', show: 'near' },
    { text: 'Odisha', at: [1404, 215], kind: 'state' },
    { text: 'Chhattisgarh', at: [1217, 177], kind: 'state' },
    { text: 'Arabian Sea', at: [250, 532], kind: 'sea', show: 'full' },
    { text: 'Arabian Sea', at: [560, 345], kind: 'sea', show: 'near' },
    { text: 'Arabian Sea', at: [560, 520], kind: 'sea', show: 'near' },
    { text: 'Bay of Bengal', at: [1330, 622], kind: 'sea', show: 'full' },
    { text: 'Bay of Bengal', at: [1124, 838], kind: 'sea', show: 'near' },
    { text: 'R. Godavari', at: [798, 263], kind: 'river', turn: 18 },
    { text: 'R. Krishna', at: [794, 495], kind: 'river', turn: 21, show: 'full' },
    { text: 'R. Krishna', at: [683, 462], kind: 'river', turn: 52, off: -38, show: 'near' },
    { text: 'R. Tungabhadra', at: [822, 566], kind: 'river', turn: -35, show: 'full' },
    { text: 'R. Tungabhadra', at: [786, 604], kind: 'river', turn: -14, show: 'near' },
    { text: 'R. Kaveri', at: [985, 926], kind: 'river', turn: 24 },
    { text: 'R. Bhima', at: [794, 404], kind: 'river', turn: 35, show: 'full' },
    { text: 'R. Bhima', at: [684, 330], kind: 'river', turn: 12, off: -38, show: 'near' },
    { text: 'Western Ghats', at: [474, 435], kind: 'hills', arrow: 'right', show: 'full' },
    { text: 'Eastern Ghats', at: [1440, 440], kind: 'hills', arrow: 'left', show: 'full' },
    { text: 'Sahyadri (Western Ghats)', at: [620, 318], kind: 'range', show: 'near' },
    { text: 'Sahyadri (Western Ghats)', at: [661, 512], kind: 'range', show: 'near' },
    { text: 'Coromandel coast', at: [1212, 714], kind: 'coast', show: 'full' },
    { text: 'Malabar coast', at: [690, 938], kind: 'coast', show: 'full' }
  ],

  /* side: where the name stands; sea: the name is over the sea. */
  cities: [
    { text: 'Mumbai', at: [588, 286], side: 'left', sea: true },
    { text: 'Hyderabad', at: [1000, 425], side: 'right' },
    { text: 'Chennai', at: [1106, 784], side: 'right', sea: true },
    { text: 'Pune', at: [658, 333], side: 'right', show: 'near' },
    { text: 'Satara', at: [663, 402], side: 'right', show: 'near' },
    { text: 'Puducherry', at: [1065, 880], side: 'left', show: 'near' },
    { text: 'Thanjavur', at: [1005, 976], side: 'right', show: 'near' }
  ]
};
