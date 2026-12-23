/* All the text of The Architect’s Challenge: Maratha Forts (wg295). Change it here, not in script.js.
   place is the key of a spot on the plan; its position is in PLACES in script.js.
   best: true marks the best place; siege is the label shown on the plan when that part fails.
   Text in {…} is filled in by the widget. */
window.WIDGET_DATA = {
  parts: {
    walls: 'Defensive walls', tower: 'Watchtower', water: 'Water source', food: 'Food storage',
    homes: 'Residential complex', admin: 'Administrative area', escape: 'Escape route'
  },

  home: {
    text: 'You are a military architect advising a ruler. Plan two forts, one on a hilltop and one on a rocky island by the sea. Then face a siege and see how long each fort holds out.',
    stamp: '✓ Held {n} days', improve: 'Improve this fort',
    note: 'Complete both forts to compare them.', bothDone: 'Both forts are complete.', compare: 'Compare your forts',
    disclaimer: 'Disclaimer: Images used are for visual representation and are not real historical structures.'
  },

  plan: {
    count: '<b>{n}</b> of 7 parts placed', hint: 'Hint:', placed: '{part}: {place}',
    readyTitle: 'Your fort is ready', readyText: 'Every part is in place. Check your plan, or tap an icon above to change a part.',
    face: 'Face the siege', siegeTitle: 'The siege', siegeText: 'days under siege', home: 'Home'
  },

  report: {
    held: 'days held', score: '<b>{n} of 7</b> parts in the best place',
    good: '{part}: great choice', weak: '{part}: weak spot', hint: 'Hint: {hint}',
    fix: 'Fix weak spots', over: 'Start over', compare: 'Compare your forts',
    // By the number of parts in the best place, from 0 to 7.
    days: ['2', '6', '15', '30', '60', '120', '240', '365+'],
    verdicts: [
      'Your fort fell in just 2 days.',
      'Your fort fell in just 6 days.',
      'Your fort fell in just 15 days.',
      'Your fort held for 30 days before it fell.',
      'Your fort held for 60 days before it fell.',
      'Your fort held for 120 days. Strong, but a weakness let the enemy in.',
      'Your fort held for 240 days. Strong, but a weakness let the enemy in.',
      'The enemy gave up and went away. Your fort never fell!'
    ]
  },

  sites: {
    hill: {
      name: 'Hill fort', picture: 'hill-fort', enemy: 'The enemy marches up from the plains.', build: 'Build on the hilltop', buildNext: 'Build the hill fort',
      text: 'Plan a fort on this hilltop. Choose the best place for each of the seven parts, then face the siege.',
      alarm: '<b>Scouts report:</b> an enemy army is marching up from the plains!',
      names: ['Steep cliffs', 'Forest', 'Gentle slope', 'Road from the plains'],
      steps: [
        {
          part: 'walls', question: 'Where will the walls go?', hint: 'Walls are expensive. Can the land itself help you?',
          options: [
            { place: 'square-on-the-plain', name: 'Square, on the plain', siege: 'Walls surrounded!',
              feedback: 'The square wall on the plain can be attacked from every side, and it leaves the hilltop open to the enemy.' },
            { place: 'along-the-cliff-edges', name: 'Along the cliff edges', best: true,
              feedback: 'Your walls follow the cliff edge, so the rock does half the work. Maratha hill forts like Raigad used cliffs as natural walls.' },
            { place: 'across-the-road', name: 'Across the road', siege: 'Enemy went around the wall',
              feedback: 'The enemy simply walked around your single wall.' }
          ]
        },
        {
          part: 'tower', question: 'Where will the watchtower stand?', hint: 'Who needs to see what, and from how far?',
          options: [
            { place: 'lower-terrace', name: 'Lower terrace', siege: 'Enemy not seen in time',
              feedback: 'Higher ground blocked the view. The enemy reached the gate before anyone saw them.' },
            { place: 'stream-below', name: 'Stream below', siege: 'Tower captured',
              feedback: 'A tower outside the walls was captured on the very first day.' },
            { place: 'highest-peak', name: 'Highest peak', best: true,
              feedback: 'Your guards spotted the enemy days before they arrived from the highest point.' }
          ]
        },
        {
          part: 'water', question: 'Where will water come from?', hint: 'A siege can last for months. What must never run out?',
          options: [
            { place: 'rock-spring', name: 'Rock spring', best: true,
              feedback: 'Water inside the walls kept everyone going through the siege. Sindhudurg even has freshwater wells in the middle of the sea!' },
            { place: 'stream-below', name: 'Stream below', siege: 'Water cut off!',
              feedback: 'The enemy camped by the stream and cut off your water.' },
            { place: 'main-gate', name: 'Main gate', siege: 'Well seized',
              feedback: 'The well by the gate was the first thing the enemy seized.' }
          ]
        },
        {
          part: 'food', question: 'Where will the grain be stored?', hint: 'Think about which place the enemy reaches first.',
          options: [
            { place: 'main-gate', name: 'Main gate', siege: 'Granary burnt',
              feedback: 'The granary by the gate was burnt in the first attack.' },
            { place: 'inner-corner', name: 'Inner corner', best: true,
              feedback: 'Grain kept deep inside the fort stayed safe and fed the defenders for months.' },
            { place: 'open-plain', name: 'Open plain', siege: 'Enemy took the grain',
              feedback: 'Grain left outside the walls fed the enemy army instead!' }
          ]
        },
        {
          part: 'homes', question: 'Where will people live?', hint: 'Families need space, shelter and safety.',
          options: [
            { place: 'open-plain', name: 'Open plain', siege: 'Homes overrun',
              feedback: 'People outside the walls had nowhere to shelter when the army arrived.' },
            { place: 'cliff-path', name: 'Cliff path', siege: 'Homes unsafe',
              feedback: 'Homes squeezed onto the cliff edge were cold, windy and dangerous.' },
            { place: 'lower-terrace', name: 'Lower terrace', best: true,
              feedback: 'Families lived on wide, flat, protected ground inside the walls.' }
          ]
        },
        {
          part: 'admin', question: 'Where will the ruler hold court?', hint: 'It should be easy for your people to reach, and hard for the enemy.',
          options: [
            { place: 'central-ground', name: 'Central ground', best: true,
              feedback: 'From the centre, the ruler could run the kingdom and give justice even during the siege. Forts were centres of administration.' },
            { place: 'main-gate', name: 'Main gate', siege: 'Records lost',
              feedback: 'Records and treasure kept at the gate were lost in the first attack.' },
            { place: 'open-plain', name: 'Open plain', siege: 'Court captured',
              feedback: 'The court outside the walls was captured, and the ruler with it.' }
          ]
        },
        {
          part: 'escape', question: 'Where will the secret way out be?', hint: 'If the fort falls, the ruler must get away unseen.',
          options: [
            { place: 'main-gate', name: 'Main gate', siege: 'Escape blocked',
              feedback: 'An escape route through the main gate leads straight into the enemy.' },
            { place: 'cliff-path', name: 'Cliff path', best: true,
              feedback: 'A hidden path down the cliff let messengers, and even the ruler, slip away. Rajaram escaped from Gingee before it fell to the Mughals.' },
            { place: 'open-plain', name: 'Open plain', siege: 'Escape route spotted',
              feedback: 'Your secret way out opened onto the plain where the enemy was camped.' }
          ]
        }
      ]
    },
    coast: {
      name: 'Coastal fort', picture: 'coastal-fort', enemy: 'The enemy sails in from the open sea.', build: 'Build by the sea', buildNext: 'Build the coastal fort',
      text: 'Plan a fort on this rocky island. Choose the best place for each of the seven parts, then face an attack from the sea.',
      alarm: '<b>Lookouts report:</b> enemy ships have been sighted out at sea!',
      names: ['Rocks', 'Open sea', 'Mainland'],
      steps: [
        {
          part: 'walls', question: 'Where will the walls go?', hint: 'The sea never stops moving. What will your walls stand on?',
          options: [
            { place: 'along-the-rocky-shore', name: 'Along the rocky shore', best: true,
              feedback: 'Walls set on solid rock can’t be washed away, and the sea itself becomes your moat. Sindhudurg was built on a rocky island for this reason.' },
            { place: 'on-the-sandy-beach', name: 'On the sandy beach', siege: 'Walls washed away',
              feedback: 'Waves washed the sand from under your walls, and they cracked and fell.' },
            { place: 'facing-the-open-sea-only', name: 'Facing the open sea only', siege: 'Enemy landed behind',
              feedback: 'Enemy boats landed on the unguarded side, and their soldiers walked straight in.' }
          ]
        },
        {
          part: 'tower', question: 'Where will the watchtower stand?', hint: 'This time, where will the enemy come from?',
          options: [
            { place: 'central-ground', name: 'Central ground', siege: 'Fleet not seen',
              feedback: 'Buildings and walls blocked the view of the sea. The enemy fleet arrived unseen.' },
            { place: 'seaward-point', name: 'Seaward point', best: true,
              feedback: 'From the seaward point, your lookouts spotted enemy sails far out at sea.' },
            { place: 'landward-side', name: 'Landward side', siege: 'Watching the wrong way',
              feedback: 'Your lookouts watched the mainland while enemy ships sailed in from the sea.' }
          ]
        },
        {
          part: 'water', question: 'Where will water come from?', hint: 'Sea water is salty. How will the fort get fresh water during a long siege?',
          options: [
            { place: 'mainland-shore', name: 'Mainland shore', siege: 'Water boats blocked',
              feedback: 'Enemy ships blocked the boats bringing water from the mainland.' },
            { place: 'sea-facing-wall', name: 'Sea-facing wall', siege: 'Tank smashed',
              feedback: 'The water tank on the sea-facing wall was smashed by cannon fire.' },
            { place: 'rocky-hollow', name: 'Rocky hollow', best: true,
              feedback: 'Wells dug into the rock inside the walls gave fresh water, even with salty sea all around. Sindhudurg still has such wells.' }
          ]
        },
        {
          part: 'food', question: 'Where will the grain be stored?', hint: 'Think about cannon fire from ships, and about sea spray and monsoon rain.',
          options: [
            { place: 'inner-courtyard', name: 'Inner courtyard', best: true,
              feedback: 'Grain kept deep inside, away from the sea-facing walls, stayed safe and dry.' },
            { place: 'sea-facing-wall', name: 'Sea-facing wall', siege: 'Grain ruined',
              feedback: 'Cannon fire and sea spray ruined the grain stored beside the sea-facing wall.' },
            { place: 'sandy-beach', name: 'Sandy beach', siege: 'Grain seized',
              feedback: 'Enemy soldiers landing on the beach seized the grain.' }
          ]
        },
        {
          part: 'homes', question: 'Where will people live?', hint: 'Families need shelter from cannon fire and storms.',
          options: [
            { place: 'seaward-point', name: 'Seaward point', siege: 'Homes shelled',
              feedback: 'Homes on the seaward point took the full force of cannon fire and storms.' },
            { place: 'sandy-beach', name: 'Sandy beach', siege: 'Homes overrun',
              feedback: 'Homes outside the walls were overrun when the enemy landed.' },
            { place: 'landward-side', name: 'Landward side', best: true,
              feedback: 'Families lived on the sheltered side facing the mainland, out of reach of cannons fired from the sea.' }
          ]
        },
        {
          part: 'admin', question: 'Where will the ruler hold court?', hint: 'It should be easy for your people to reach, and hard for the enemy.',
          options: [
            { place: 'main-gate', name: 'Main gate', siege: 'Records lost',
              feedback: 'Records kept at the main gate were lost when the enemy stormed it.' },
            { place: 'central-ground', name: 'Central ground', best: true,
              feedback: 'From the centre, the ruler could run the kingdom and give justice even during the siege.' },
            { place: 'seaward-point', name: 'Seaward point', siege: 'Court hit',
              feedback: 'The court on the seaward point was the first place hit by cannon fire.' }
          ]
        },
        {
          part: 'escape', question: 'Where will the secret way out be?', hint: 'If the fort falls, the ruler must reach the mainland unseen.',
          options: [
            { place: 'small-inlet', name: 'Small inlet', best: true,
              feedback: 'A boat hidden in a small inlet on the landward side could slip away to the mainland unseen.' },
            { place: 'main-gate', name: 'Main gate', siege: 'Escape blocked',
              feedback: 'Your escape route through the main gate led straight to where the enemy had landed.' },
            { place: 'sandy-beach', name: 'Sandy beach', siege: 'Escape spotted',
              feedback: 'The enemy was camped on the beach, so your escape boat was spotted at once.' }
          ]
        }
      ]
    }
  },

  compare: {
    text: 'Compare the best place for each part in the two forts. A ✓ shows where your choice matched it.',
    head: ['Part of the fort', 'Best place on the hill', 'Best place on the coast', 'Same idea or different?'],
    same: 'Same idea', changes: 'Changes with the site', matched: 'You chose this place', missed: 'You chose another place',
    notes: {
      walls: { same: true, text: 'Both let nature help: the cliffs on a hill, the sea around an island.' },
      tower: { same: false, text: 'Face the direction the enemy comes from: up the road, or across the sea.' },
      water: { same: true, text: 'Fresh water must always be inside the walls.' },
      food: { same: true, text: 'Keep grain deep inside, far from where attacks land.' },
      homes: { same: false, text: 'On a hill, wide protected ground. By the sea, the side away from enemy cannons.' },
      admin: { same: true, text: 'The ruler’s court belongs at the centre in both forts.' },
      escape: { same: false, text: 'A hidden cliff path, or a hidden boat to the mainland. Always away from the enemy.' }
    },
    ideas: [
      ['Big idea', 'Some rules never change: keep water and food safe inside, and the ruler’s court at the centre. Other choices depend on the land and on where the enemy comes from.'],
      ['Think about it', 'Now imagine a land fort on a flat plain, with no hill or sea to help. What would you build to protect it?']
    ],
    over: 'Start over'
  }
};
