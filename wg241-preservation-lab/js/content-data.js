/* ==========================================================================
   wg241 Preservation Lab: all on-screen copy and data (no logic).
   Source: reference/en_evs_05_wg241.docx (storyboard), en_evs_05_wg241.html
   (working reference) and en_evs_05_wg241.xlsx (Insights text).
   Food ids match the art in assets/svg (food-<id>.svg, card-<id>.svg);
   method ids match opt-<id>.svg and scene-<id>.svg.
   ========================================================================== */
window.PRESERVATION_CONTENT = {
  title: 'Preservation Lab',

  home: {
    lines: ['Food goes bad when tiny germs grow on it.', 'Different methods of preservation help to', 'preserve different food items.'],
    goal: 'Your goal is to choose the correct way for preserving each of the given food items!',
    step1: 'Pick a food',
    step2: 'Pick a way to preserve it',
    start: 'Start the lab'
  },

  lab: {
    step1: 'Pick a food',
    step2: 'Pick a way to preserve it',
    pickFirst: 'Pick a food first.',
    pickWay: 'Pick a way to preserve it.',
    resultHead: 'What happens to the food',
    stillGood: 'Still good',
    spoiled: 'Spoiled',
    wrong: 'That is Incorrect! Try again!',
    correct: 'Correct!',
    preservedThisWay: (food) => `${food} preserved this way`,
    saved: (n, total) => `Foods saved: ${n} of ${total}`,
    savedNote: (n, total) => `${n} of ${total} foods saved. Pick another food.`,
    allSaved: (total) => `You saved all ${total} foods!`,
    badgeBtn: 'See your Food Saver badge',
    restart: 'Restart'
  },

  done: {
    title: 'You are a Food Saver!',
    line: 'You found the right way to keep every food good for as long as it was needed.',
    again: 'Play again'
  },

  /* The eight ways. ribbon = label band colour on the option tile (XD). */
  methods: {
    pickle: { name: 'Pickling', how: 'Pickling puts food in salt, oil and spices. Germs cannot grow in it.' },
    sweet: { name: 'Sweetening', how: 'Lots of sugar pulls water out of food. Germs need water to grow.' },
    fridge: { name: 'Refrigeration', how: 'A refrigerator makes food cool, so germs grow very slowly. Food stays unspoiled for a few days.' },
    freeze: { name: 'Freezing', how: 'Freezing makes food so cold that germs almost stop growing.' },
    dry: { name: 'Drying', how: 'Drying takes the water out of food. Without water, germs cannot grow.' },
    can: { name: 'Canning', how: 'Canning heats food to kill germs, then seals it in a tin so no new germs can get in.' },
    boil: { name: 'Boiling', how: 'Boiling kills the germs in food. Food stays unspoiled only for a short time, because new germs get in once it cools.' },
    salt: { name: 'Salting', how: 'Salt pulls water out of food. Germs need water to grow.' }
  },

  /* 17 foods in the XD grid order (8 per row). opts = the 3 ways, in order;
     ok = the right one. name = button label, short = end-screen list name. */
  foods: [
    { id: 'milk', name: 'Milk', short: 'Milk', when: 'After 1 day', opts: ['sweet', 'boil', 'salt'], ok: 'boil',
      q: 'How can you keep milk from turning sour until tomorrow?',
      yes: 'Boiled milk, kept covered, stays good until the next day.' },
    { id: 'rawmango', name: 'Raw mangoes', short: 'Raw mango', when: 'After 1 year', opts: ['fridge', 'pickle', 'boil'], ok: 'pickle',
      q: 'How can raw mangoes be kept to eat with meals all year?',
      yes: 'Mango pickle (aam ka achaar) stays unspoiled for a year.' },
    { id: 'apple', name: 'Apples', short: 'Apples', when: 'After 6 months', opts: ['sweet', 'salt', 'boil'], ok: 'sweet',
      q: 'Apples are plenty in winter. How can you keep them to eat for many months?',
      yes: 'Apple jam stays unspoiled for many months.' },
    { id: 'rice', name: 'Cooked rice', short: 'Cooked rice', when: 'After 1 day', opts: ['salt', 'fridge', 'sweet'], ok: 'fridge',
      q: 'Some rice is left over after lunch. How can you keep it good to eat tomorrow?',
      yes: 'Cooked rice kept in a refrigerator stays good until the next day.' },
    { id: 'peas', name: 'Green peas', short: 'Green peas', when: 'After 6 months', opts: ['freeze', 'sweet', 'fridge'], ok: 'freeze',
      q: 'Green peas grow in winter. How can you keep them to eat in summer too?',
      yes: 'Frozen peas stay unspoiled for many months.' },
    { id: 'grapes', name: 'Grapes', short: 'Grapes', when: 'After 1 year', opts: ['fridge', 'dry', 'salt'], ok: 'dry',
      q: 'How can grapes be kept to eat all year round?',
      yes: 'Dried grapes become raisins (kishmish), which stay unspoiled for about a year.' },
    { id: 'pineapple', name: 'Pineapple', short: 'Pineapple', when: 'After 1 year', opts: ['salt', 'can', 'boil'], ok: 'can',
      q: 'How can pineapple slices be kept good for a whole year?',
      yes: 'Pineapple slices sealed in tins stay unspoiled for a year or more.' },
    { id: 'fish', name: 'Fish', short: 'Fish', when: 'After 6 months', opts: ['boil', 'sweet', 'salt'], ok: 'salt',
      q: 'How can fishermen keep their extra fish good for many months?',
      yes: 'Salted fish stays unspoiled for many months.' },
    { id: 'lemon', name: 'Lemons', short: 'Lemons', when: 'After 1 year', opts: ['boil', 'fridge', 'pickle'], ok: 'pickle',
      q: 'How can lemons be kept to eat with meals for a whole year?',
      yes: 'Lemon pickle stays unspoiled for a year, even longer.' },
    { id: 'strawberry', name: 'Strawberries', short: 'Strawberries', when: 'After 6 months', opts: ['fridge', 'sweet', 'salt'], ok: 'sweet',
      q: 'Strawberries spoil in two or three days. How can you enjoy them for many months?',
      yes: 'Strawberry jam stays unspoiled for many months.' },
    { id: 'carrot', name: 'Fresh carrots', short: 'Fresh carrots', when: 'After 2 weeks', opts: ['boil', 'sweet', 'fridge'], ok: 'fridge',
      q: 'How can fresh carrots be kept crisp and good for two weeks?',
      yes: 'Fresh carrots kept in a refrigerator stay crisp for about two weeks.' },
    { id: 'meat', name: 'Meat', short: 'Meat', when: 'After 3 months', opts: ['fridge', 'freeze', 'sweet'], ok: 'freeze',
      q: 'How can meat be kept good for a few months?',
      yes: 'Frozen meat stays unspoiled for a few months.' },
    { id: 'chilli', name: 'Chillies', short: 'Chillies', when: 'After 1 year', opts: ['sweet', 'boil', 'dry'], ok: 'dry',
      q: 'How can chillies be kept to use in cooking for a whole year?',
      yes: 'Sun-dried red chillies stay unspoiled for a year.' },
    { id: 'tomato', name: 'Tomatoes', short: 'Tomatoes', when: 'After 6 months', opts: ['boil', 'can', 'fridge'], ok: 'can',
      q: 'Tomatoes are cheap in winter. How can you keep tomato puree for many months?',
      yes: 'Tomato puree sealed in tins stays unspoiled for many months.' },
    { id: 'prawns', name: 'Prawns', short: 'Prawns', when: 'After 6 months', opts: ['sweet', 'salt', 'boil'], ok: 'salt',
      q: 'Lots of prawns are caught in one day. How can they be kept to eat for many months?',
      yes: 'Salted prawns stay unspoiled for many months.' },
    { id: 'corn', name: 'Sweet corn', short: 'Sweet corn', when: 'After 3 months', opts: ['salt', 'freeze', 'sweet'], ok: 'freeze',
      q: 'How can sweet corn be kept good for a few months?',
      yes: 'Frozen corn stays unspoiled for months.' },
    { id: 'methi', name: 'Methi leaves', short: 'Methi leaves', when: 'After 3 months', opts: ['salt', 'sweet', 'dry'], ok: 'dry',
      q: 'Fresh methi (fenugreek) leaves wilt in a day or two. How can you keep them to cook with for months?',
      yes: 'Dried methi leaves become kasuri methi, which stays unspoiled for months.' }
  ],

  /* Insights (content review sheet, en_evs_05_wg241.xlsx) */
  insights: {
    title: 'Insights',
    paras: [
      'Food goes bad when tiny germs grow on it. Germs need water and warmth to grow. Preservation methods kill germs or slow down their growth, so food stays unspoiled for longer.',
      'Boiling and refrigeration preserve food for a short time (a day or a few days). Pickling, sweetening, freezing, drying, canning and salting preserve food for a long time (months or a year).'
    ],
    listTitle: 'The eight methods',
    list: [
      ['Pickling', 'Germs cannot grow in salt, oil and spices. Pickling covers food with them and prevents the growth of germs.'],
      ['Sweetening', 'Germs need water to grow. Lots of sugar pulls water out of food and prevents the growth of germs.'],
      ['Refrigeration', 'Germs grow fast when food is warm. A refrigerator cools food and slows down the growth of germs for a few days.'],
      ['Freezing', 'Germs grow fast when food is warm. Freezing makes food very cold and almost stops the growth of germs.'],
      ['Drying', 'Germs need water to grow. Drying removes water from food and prevents the growth of germs.'],
      ['Canning', 'Heat kills germs. Canning heats food to kill germs, then seals it in a tin so that new germs cannot get in.'],
      ['Boiling', 'Heat kills germs. Boiling kills the germs in food, but new germs get in once it cools, so it works only for a short time.'],
      ['Salting', 'Germs need water to grow. Salt pulls water out of food and prevents the growth of germs.']
    ]
  }
};
