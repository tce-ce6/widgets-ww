/* All text and values for the widget (from the content sheet, tables A to D). */
window.OCEAN_DATA = {
  itext: {
    start: 'Drag the diver up and down to explore the ocean at different depth.',
    dive: 'Keep going down. Watch the readings and tap any living thing.',
    floor: 'You have reached the trench floor.',
    tap: 'Tap on the life forms to know about them.',
    card: 'Read the card, then close it to keep exploring.'
  },

  toast: {
    sub: 'Too deep for a diver! Below about 300 m, the water presses too hard on the human body. You have boarded a submersible.',
    diver: 'Back in diving gear. Divers can explore only the top 300 m or so.'
  },

  zones: [
    { id: 'sunlight', name: 'Sunlight zone', sci: '(Epipelagic zone)', max: 200 },
    { id: 'twilight', name: 'Twilight zone', sci: '(Mesopelagic zone)', max: 1000 },
    { id: 'midnight', name: 'Midnight zone', sci: '(Bathypelagic zone)', max: 4000 },
    { id: 'abyssal', name: 'Abyssal zone', sci: '(Abyssopelagic zone)', max: 6000 },
    { id: 'hadal', name: 'Hadal zone', sci: '(Hadopelagic zone)', max: Infinity }
  ],

  /* depth in m -> y in the 1920x1080 design (the marks of the scale) */
  scale: [[0, 194.5], [200, 276], [1000, 398.5], [4000, 630.5], [6000, 719.5], [11000, 953.5]],

  /* seafloor features: each runs up to this x in the design */
  features: [['shelf', 330], ['slope', 525], ['plain', 835], ['seamount', 1045], ['plain', 1140], ['trench', 1920]],

  temperature: [[0, 28], [100, 27], [200, 22], [300, 15], [500, 9], [1000, 5], [2000, 3], [4000, 2], [6000, 1.6], [11000, 2.4]],

  compare: [
    [1.5, 'a 1-litre water bottle'], [8, 'a 5 kg bag of atta'], [30, 'a 25 kg sack of rice'],
    [75, 'an adult person'], [160, 'a motorbike'], [400, 'a cow'], [700, 'a buffalo'], [Infinity, 'a small car']
  ],

  /* move: [dx, dy] shifts the artwork so that it sits at its depth on the scale.
     depth: given for creatures below 800 m, which stay dim until the vessel is near. */
  life: [
    { id: 'phyto', name: 'Phytoplankton', kind: 'Flora', zone: 'sunlight', where: 'about 28 m', move: [0, 3],
      text: ['Tiny floating plankton that use sunlight to make food.', 'They make almost half the oxygen we breathe.', 'Tiny bodies, often with spines or oil droplets, help them sink slowly, so they stay in the sunlit layer where they can make food.'] },
    { id: 'seagrass', name: 'Seagrass', kind: 'Flora', zone: 'sunlight', where: 'about 29 m (on seabed)',
      text: ['A flowering plant that grows in shallow, sunlit water near the coast.', 'Roots and creeping underground stems anchor it in the sandy seabed against waves and currents.'] },
    { id: 'turtle', name: 'Sea turtle', kind: 'Fauna', zone: 'sunlight', where: 'about 45 m', move: [0, -8],
      text: ['Sea turtles swim in sunlit water and come up to the surface to breathe air.', 'Paddle-like flippers and a smooth, streamlined shell help the animal to glide long distances through open water with little effort.'] },
    { id: 'coral', name: 'Coral', kind: 'Fauna', zone: 'sunlight', where: 'about 59 m (on seabed)',
      text: ['Tiny animals that build reefs in warm, shallow, sunlit water.', 'Reefs shelter about a quarter of all ocean species.', 'Tiny algae live inside coral’s body. The algae make food from sunlight and share it, which is why corals need shallow, sunlit water.'] },
    { id: 'seaweed', name: 'Seaweed', kind: 'Flora', zone: 'sunlight', where: 'about 83 m (on seabed)',
      text: ['Large algae fixed to the seabed.', 'Seaweeds have a root-like holdfast with air-filled floats. The holdfast grips rocks, and the floats lift the leaves up towards the light.', 'They grow only where sunlight reaches the bottom.'] },
    { id: 'tuna', name: 'Tuna', kind: 'Fauna', zone: 'sunlight', where: 'about 95 m', move: [0, -45],
      text: ['Fast swimmers that hunt smaller fish in the warm upper ocean.', 'Torpedo-shaped body with a crescent-shaped tail. This makes it one of the fastest fish, able to chase down prey.'] },
    { id: 'bluewhale', name: 'Blue whale', kind: 'Fauna', zone: 'sunlight', where: 'about 100 m', move: [130, -46],
      text: ['The largest animal on Earth, over 30 m long. It feeds on tiny shrimp-like krill.', 'Baleen plates instead of teeth filter huge mouthfuls of seawater to trap tonnes of krill each day.'] },
    { id: 'jelly', name: 'Jellyfish', kind: 'Fauna', zone: 'sunlight', where: 'about 150 m', move: [110, -53],
      text: ['Jellyfish drift with the currents, trailing stinging tentacles to catch food.', 'The body of a jellyfish is about 95% water, with no bones, which helps it float easily, using very little energy as it drifts.'] },
    { id: 'hatchet', name: 'Hatchetfish', kind: 'Fauna', zone: 'twilight', where: 'about 400 m', move: [0, -70],
      text: ['Its silvery, mirror-like body helps it hide in the dim light.', 'Glow organs along its belly match the faint light from above, hiding its outline from predators below.'] },
    { id: 'lantern', name: 'Lanternfish', kind: 'Fauna', zone: 'twilight', where: 'about 550 m', move: [0, -75],
      text: ['Glowing spots light up its body.', 'It swims up to feed at night.', 'Each kind has its own pattern of glowing spots, which helps it to recognise its own kind in the dark.'] },
    { id: 'squid', name: 'Giant squid', kind: 'Fauna', zone: 'twilight', where: 'about 800 m', move: [0, -47],
      text: ['Giant squid have eyes as big as dinner plates to see in the dim water.', 'Suckers lined with toothed rings on very long tentacles grip slippery prey firmly in the dim water.'] },
    { id: 'sperm', name: 'Sperm whale', kind: 'Fauna', zone: 'midnight', where: 'about 1,600 m', depth: 1600, move: [20, -50],
      text: ['It dives into total darkness to hunt squid, holding its breath for about an hour.', 'It makes clicking sounds and listens for the echoes, which help it find squid in total darkness by sound instead of sight.'] },
    { id: 'angler', name: 'Anglerfish', kind: 'Fauna', zone: 'midnight', where: 'about 2,300 m', depth: 2300, move: [0, -32], glow: true,
      text: ['A glowing lure on its head draws prey close in the dark.', 'It has a huge mouth and a stomach that stretches, with which it can swallow prey up to twice its size. This matters where meals are rare.'] },
    { id: 'tubeworm', name: 'Giant tube worms', kind: 'Fauna', zone: 'midnight', where: 'about 2,700 m (on seabed)', depth: 2700, move: [-14, 26],
      text: ['They live at hot springs on the seafloor.', 'They don’t have a mouth or gut. Instead they have a bright red plume that takes in chemicals from the water.', 'Bacteria inside them make food from these chemicals, not from sunlight.'] },
    { id: 'gulper', name: 'Gulper eel', kind: 'Fauna', zone: 'midnight', where: 'about 2,950 m', depth: 2950, move: [0, -27], glow: true,
      text: ['Its huge, stretchy mouth lets it gulp down whatever food it finds.', 'Scientists think that a glowing tip on its tail may attract prey towards its mouth.'] },
    { id: 'dumbo', name: 'Dumbo octopus', kind: 'Fauna', zone: 'abyssal', where: 'about 4,300 m', depth: 4300,
      text: ['It flaps ear-like fins to glide just above the deep seafloor.', 'It swallows its prey whole.', 'It feeds on the few worms and small animals it finds near the seafloor.'] },
    { id: 'tripod', name: 'Tripod fish', kind: 'Fauna', zone: 'abyssal', where: 'about 4,550 m (on seabed)', depth: 4550,
      text: ['It stands on three long fins on the mud, waiting for food to drift past.', 'Front fins are held forward like feelers. It uses them to feel for passing food in the dark, since it can barely see.'] },
    { id: 'seacuc', name: 'Sea cucumber', kind: 'Fauna', zone: 'abyssal', where: 'about 4,750 m (on seabed)', depth: 4750,
      text: ['It crawls over the abyssal plain, eating bits of food that drift down from above.', 'It has tentacles around its mouth that scoop up mud and filter the food from it.'] },
    { id: 'snailfish', name: 'Snailfish', kind: 'Fauna', zone: 'hadal', where: 'about 7,900 m', depth: 7900, move: [0, -25],
      text: ['One of the deepest-living fish ever filmed, seen at about 8,000 m.', 'It has a soft, jelly-like body without scales, and bendable bones. These let it withstand crushing pressure that would harm a stiff body.'] },
    { id: 'amphipod', name: 'Amphipods', kind: 'Fauna', zone: 'hadal', where: 'about 10,700 m', depth: 10700,
      text: ['Small shrimp-like scavengers that live even at the bottom of the deepest trench.', 'They have a strong sense of smell, so they can swarm quickly to any dead animal that sinks to the trench floor.'] },
    { id: 'snail', name: 'Trench snail', kind: 'Fauna', zone: 'hadal', where: 'about 10,950 m (on seabed)', depth: 10950,
      text: ['Trench snails feed on bacteria that make food from chemicals.', 'Bacteria living in the snail’s body make food from chemicals. This way, it gets food without any sunlight, deep on the seabed.'] }
  ]
};
