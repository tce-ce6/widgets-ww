/* ==========================================================================
   wg295 — The Architect's Challenge: Maratha Forts
   Domain content, XD layout coordinates, and fort logic data.
   ========================================================================== */
(function () {
  "use strict";

  window.WG295_DATA = {
    VERSION: "b4_wg295_261223_01",

    DAYS: [2, 6, 15, 30, 60, 120, 240, "365+"],

    HOME: {
      title: "The Architect’s Challenge: Maratha Forts",
      intro:
        "You are a military architect advising a ruler. Plan two forts, one on a hilltop and one on a rocky island by the sea. Then face a siege and see how long each fort holds out.",
      notePending: "Complete both forts to compare them.",
      noteReady: "Both forts are complete."
    },

    PARTS: [
      { key: "walls", label: "Defensive walls", sym: "ico-walls" },
      { key: "tower", label: "Watchtower", sym: "ico-tower" },
      { key: "water", label: "Water source", sym: "ico-water" },
      { key: "food", label: "Food storage", sym: "ico-food" },
      { key: "homes", label: "Residential complex", sym: "ico-homes" },
      { key: "admin", label: "Administrative area", sym: "ico-admin" },
      { key: "escape", label: "Escape route", sym: "ico-escape" }
    ],

    SITES: {
      hill: {
        id: "hill",
        title: "Hill fort",
        subtitle: "The enemy marches up from the plains.",
        homeImg: "./assets/images/hill-fort.png",
        mapImg: "./assets/images/hill-fort-act.png",
        buildBtn: "Build on the hilltop",
        editBtn: "Improve this fort",
        instruction:
          "Plan a fort on this hilltop. Choose the best place for each of the seven parts, then face the siege.",
        readySub: "All seven parts have been placed on this hill fort.",
        reportLead: "Scouts report:",
        reportBody: "Enemies march up from the plains along the main approach road.",
        terrains: [
          { text: "Steep cliffs", cx: 636, y: 232, w: 156 },
          { text: "Forest", cx: 153, y: 470, w: 128 },
          { text: "Gentle slope", cx: 426, y: 792, w: 175 },
          { text: "Road from the plains", cx: 933, y: 978, w: 270 }
        ],
        wallPath:
          "M495.6,290l149.33-19.07,106.67,19.07,60.8,10.8,70.4,50.13,25.6,27.74,22.4,61.86,19.2,51.2v46.94l-19.2,71.46-39.47,57.6-36.26,32-64,28.8-48,17.07-69.34,10.67-98.13-10.67-96-25.6-46.93-37.33-40.54-55.47-27.73-71.47-9.6-52.26,9.6-62.94,17.07-43.73,18.13-36.27,33.07-38.4L495.6,290Z",
        roadWallLine: { x1: 612.5, y1: 893.5, x2: 785.5, y2: 893.5 },
        baseWallBox: { x: 488, y: 823, w: 595, h: 193 },
        gatePos: { x: 685.5, y: 742 },
        escapePath:
          "M 294.3 482 L 269.8 482 L 239.9 482 L 202.6 505.3 L 153.5 524.5 L 115.1 524.5",
        flagPos: { x: 753, y: 278 },
        siegeTargets: {
          soldiers: [
            { x: 490, y: 840 },
            { x: 659, y: 898 },
            { x: 686, y: 888 },
            { x: 663, y: 855 },
            { x: 483, y: 852 },
            { x: 750, y: 927 },
            { x: 632, y: 853 },
            { x: 659, y: 981 },
            { x: 401, y: 829 }
          ],
          breachLine: { x1: 930, y1: 960, x2: 700, y2: 740 },
          ambushLine: { x1: 1120, y1: 580, x2: 820, y2: 500 }
        },
        steps: [
          {
            key: "walls",
            title: "Defensive walls",
            q: "Where will you build the defensive walls?",
            hint: "Let steep rock do half the work. Wall the edge around the top.",
            best: "B",
            zones: {
              A: { cx: 1067, cy: 823, pill: "", pillY: 0, iconX: 1027, iconY: 783, failPos: [920, 825] },
              B: { cx: 403, cy: 343, pill: "", pillY: 0, iconX: 459, iconY: 238, failPos: [499, 278] },
              C: { cx: 824, cy: 894, pill: "", pillY: 0, iconX: 784, iconY: 854, failPos: [710, 885] }
            },
            opts: {
              A: "At the base of the hill",
              B: "Along the cliff edges",
              C: "Across the main road only"
            },
            fb: "Good choice! The cliffs protect the sides, and the walls block the only way up.",
            fail: "Wall breached"
          },
          {
            key: "tower",
            title: "Watchtower",
            q: "Where should the tallest watchtower stand?",
            hint: "Think like a sentry — where can you see the furthest?",
            best: "C",
            zones: {
              A: { cx: 566.5, cy: 615.5, pill: "Lower terrace", pillW: 194, iconX: 526, iconY: 575, failPos: [566, 615] },
              B: { cx: 262.5, cy: 906.5, pill: "Stream below", pillW: 194, iconX: 222, iconY: 866, failPos: [262, 906] },
              C: { cx: 792.5, cy: 404.5, pill: "Highest peak", pillW: 205, iconX: 753, iconY: 360, failPos: [792, 404] }
            },
            opts: {
              A: "Lower terrace",
              B: "Stream below",
              C: "Highest peak"
            },
            fb: "Good spot! From the peak, sentries watch every road and slope for miles.",
            fail: "Ambush!"
          },
          {
            key: "water",
            title: "Water source",
            q: "Where will you store the fort’s fresh water?",
            hint: "When a siege begins, enemies cut off anything outside the walls.",
            best: "A",
            zones: {
              A: { cx: 536.5, cy: 416.5, pill: "Rock spring", pillW: 174, iconX: 499, iconY: 374, failPos: [536, 416] },
              B: { cx: 262.5, cy: 906.5, pill: "Stream below", pillW: 194, iconX: 222, iconY: 866, failPos: [262, 906] },
              C: { cx: 685.5, cy: 718.5, pill: "Main gate", pillW: 155, iconX: 645, iconY: 678, failPos: [685, 718] }
            },
            opts: {
              A: "Rock spring",
              B: "Stream below",
              C: "Main gate"
            },
            fb: "Smart! The rock-cut spring stays filled with rain inside the walls.",
            fail: "Water cut off"
          },
          {
            key: "food",
            title: "Food storage",
            q: "Where should you build the grain stores?",
            hint: "If an enemy breaks the outer gate or shoots fire arrows over the wall, what gets hit first?",
            best: "B",
            zones: {
              A: { cx: 685.5, cy: 718.5, pill: "Main gate", pillW: 155, iconX: 645, iconY: 678, failPos: [685, 718] },
              B: { cx: 867.32, cy: 550.41, pill: "Inner corner", pillW: 174, iconX: 820, iconY: 517, failPos: [860, 557] },
              C: { cx: 978.5, cy: 913.17, pill: "Open plain", pillW: 165, iconX: 938, iconY: 873, failPos: [978, 913] }
            },
            opts: {
              A: "Main gate",
              B: "Inner corner",
              C: "Open plain"
            },
            fb: "Safe! Away from the gate and hidden from enemy fire.",
            fail: "Food lost"
          },
          {
            key: "homes",
            title: "Residential complex",
            q: "Where will the soldiers and workers live?",
            hint: "A whole community needs level ground to live and move around inside the fort.",
            best: "A",
            zones: {
              A: { cx: 578.17, cy: 648.5, pill: "Lower terrace", pillW: 205, iconX: 540, iconY: 609, failPos: [580, 649] },
              B: { cx: 360.65, cy: 490.07, pill: "Cliff path", pillW: 174, iconX: 320, iconY: 450, failPos: [360, 490] },
              C: { cx: 978.5, cy: 913.17, pill: "Open plain", pillW: 165, iconX: 938, iconY: 873, failPos: [978, 913] }
            },
            opts: {
              A: "Lower terrace",
              B: "Cliff path",
              C: "Open plain"
            },
            fb: "Well planned! Wide flat ground inside the walls keeps everyone safe.",
            fail: "Nowhere to shelter"
          },
          {
            key: "admin",
            title: "Administrative area",
            q: "Where should the ruler’s court sit?",
            hint: "From where can the ruler reach every wall quickly during an attack?",
            best: "A",
            zones: {
              A: { cx: 645.72, cy: 502.72, pill: "Central ground", pillW: 205, iconX: 628, iconY: 482, failPos: [668, 522] },
              B: { cx: 685.54, cy: 725.19, pill: "Main gate", pillW: 174, iconX: 645, iconY: 685, failPos: [685, 725] },
              C: { cx: 978.5, cy: 913.17, pill: "Open plain", pillW: 165, iconX: 938, iconY: 873, failPos: [978, 913] }
            },
            opts: {
              A: "Central ground",
              B: "Main gate",
              C: "Open plain"
            },
            fb: "Right at the heart! Runners can reach every wall from here.",
            fail: "Command cut off"
          },
          {
            key: "escape",
            title: "Escape route",
            q: "Where should the secret escape route go?",
            hint: "If the enemy surrounds the main gate, which way stays hidden?",
            best: "B",
            zones: {
              A: { cx: 685.54, cy: 725.19, pill: "Main gate", pillW: 174, iconX: 645, iconY: 685, failPos: [685, 725] },
              B: { cx: 360.65, cy: 490.07, pill: "Cliff path", pillW: 174, iconX: 299, iconY: 446, failPos: [339, 486] },
              C: { cx: 978.5, cy: 913.17, pill: "Open plain", pillW: 165, iconX: 938, iconY: 873, failPos: [978, 913] }
            },
            opts: {
              A: "Main gate",
              B: "Cliff path",
              C: "Open plain"
            },
            fb: "Clever! Steep cliffs and trees hide the escape path to safety.",
            fail: "Escape blocked"
          }
        ]
      },

      coast: {
        id: "coast",
        title: "Coastal fort",
        subtitle: "The enemy sails in from the open sea.",
        homeImg: "./assets/images/coastal-fort.png",
        mapImg: "./assets/images/coastal-fort-act.png",
        buildBtn: "Build by the sea",
        editBtn: "Improve this fort",
        instruction:
          "Plan a fort on this rocky island. Choose the best place for each of the seven parts, then face an attack from the sea.",
        readySub: "All seven parts have been placed on this coastal fort.",
        reportLead: "Lookouts report:",
        reportBody: "Warships approach from the open sea with long-range cannons.",
        terrains: [
          { text: "Rocks", cx: 184, y: 276, w: 105 },
          { text: "Open sea", cx: 152, y: 584, w: 132 },
          { text: "Mainland", cx: 1126, y: 649, w: 152 },
          { text: "Sandy beach", cx: 542, y: 918, siegeY: 992, w: 172, hideOnSteps: [3, 4, 5, 6] }
        ],
        wallPath:
          "M355.87,414.93l48-30.93s44.8-38.4,50.13-40.53,92.8-18.14,92.8-18.14l53.33-16,98.14,16h51.2l108.8,58.67,29.86,16,29.87,52.27,28.8,49.06,5.33,62.94-5.33,64-21.33,34.13-21.34,51.2-16,27.73-55.46,40.54-33.07,22.4-77.87,18.13-46.93,8.53h-136.53s-19.2-11.73-26.67-8.53-107.73-46.93-107.73-46.93l-33.07-34.14-37.33-62.93-7.47-94.93-12.8-49.07,30.93-96L355.87,414.93Z",
        seaWallPath:
          "M556.4,289.07l-73.6,21.33-59.73,8.53-42.67,33.07-48,32-21.33,58.67-24.54,73.6,8.54,50.13v106.67l37.33,64,26.67,40.53,71.46,43.73,52.27,24.54,38.4,6.4h26.67",
        landWallPath:
          "M451.47,892.13l21.89,15.46,36.06,13.73,60.95,6.01h37.78l59.24-6.01,34.34-9.44,33.48-19.75",
        gatePos: { x: 594.5, y: 822 },
        escapePath:
          "M 939 718.7 L 963.5 718.7 L 993.4 718.7 L 1030.7 742.1 L 1079.8 761.3 L 1118.2 761.3",
        flagPos: { x: 341, y: 508 },
        siegeTargets: {
          ships: [
            { x: 106, y: 499 },
            { x: 237, y: 695 },
            { x: 291, y: 747 },
            { x: 327, y: 850 },
            { x: 449, y: 901 },
            { x: 539, y: 914 },
            { x: 629, y: 914 },
            { x: 710, y: 896 }
          ],
          cannonOrigin: { x: 265, y: 695 }
        },
        steps: [
          {
            key: "walls",
            title: "Defensive walls",
            q: "Where will you build the defensive walls?",
            hint: "Wrap the whole rocky island, right at the edge where the sea meets rock.",
            best: "A",
            zones: {
              A: { cx: 882.74, cy: 390.34, pill: "", pillY: 0, iconX: 842.11, iconY: 344.67, failPos: [882, 390] },
              B: { cx: 760.11, cy: 892.51, pill: "", pillY: 0, iconX: 720, iconY: 852, failPos: [760, 892] },
              C: { cx: 279.7, cy: 599.66, pill: "", pillY: 0, iconX: 240, iconY: 560, failPos: [280, 600] }
            },
            opts: {
              A: "Along the rocky shore",
              B: "Only facing the Sandy beach",
              C: "Only facing the open sea"
            },
            fb: "Smart! Strong stone walls rise straight out of the sea, with no beach to land on.",
            fail: "Landing wall breached"
          },
          {
            key: "tower",
            title: "Watchtower",
            q: "Where should the tallest watchtower stand?",
            hint: "Where can lookouts spot enemy ships long before they reach the island?",
            best: "B",
            zones: {
              A: { cx: 636.5, cy: 575.5, pill: "Central ground", pillW: 214, iconX: 596, iconY: 535, failPos: [636, 575] },
              B: { cx: 354.2, cy: 536.39, pill: "Seaward point", pillW: 194, iconX: 340.56, iconY: 589.33, failPos: [380, 629] },
              C: { cx: 842.5, cy: 524.5, pill: "Landward side", pillW: 205, iconX: 802, iconY: 484, failPos: [842, 524] }
            },
            opts: {
              A: "Central ground",
              B: "Seaward point",
              C: "Landward side"
            },
            fb: "Sharp eyes! Lookouts spot incoming warships miles across the sea.",
            fail: "Fleet arrived unseen"
          },
          {
            key: "water",
            title: "Water source",
            q: "Where will you store the fort’s fresh water?",
            hint: "The sea around you is salty. Where can sweet rainwater collect inside the fort?",
            best: "C",
            zones: {
              A: { cx: 1132.17, cy: 846.61, pill: "Mainland shore", pillW: 214, iconX: 1092, iconY: 806, failPos: [1110, 846] },
              B: { cx: 394.2, cy: 676.84, pill: "Sea-facing wall", pillW: 214, iconX: 354, iconY: 637, failPos: [394, 677] },
              C: { cx: 541.17, cy: 424.94, pill: "Rocky hollow", pillW: 185, iconX: 500.78, iconY: 390.89, failPos: [541, 431] }
            },
            opts: {
              A: "Mainland shore",
              B: "Sea-facing wall",
              C: "Rocky hollow"
            },
            fb: "Clever! Deep stone tanks hold fresh rainwater surrounded by salt water.",
            fail: "No fresh water"
          },
          {
            key: "food",
            title: "Food storage",
            q: "Where should you build the grain stores?",
            hint: "Cannonballs hit the sea-facing walls first. Sea spray ruins damp grain.",
            best: "A",
            zones: {
              A: { cx: 742.33, cy: 681.4, pill: "Inner courtyard", pillW: 214, iconX: 718.67, iconY: 649.35, failPos: [758, 689] },
              B: { cx: 394.2, cy: 676.84, pill: "Sea-facing wall", pillW: 214, iconX: 354, iconY: 637, failPos: [394, 677] },
              C: { cx: 594.5, cy: 901.94, pill: "Sandy beach", pillW: 185, iconX: 554, iconY: 862, failPos: [594, 902] }
            },
            opts: {
              A: "Inner courtyard",
              B: "Sea-facing wall",
              C: "Sandy beach"
            },
            fb: "Well protected! High and dry inside, safely out of cannon range.",
            fail: "Granary hit"
          },
          {
            key: "homes",
            title: "Residential complex",
            q: "Where will the soldiers and workers live?",
            hint: "Keep families away from the side where warships fire their cannons.",
            best: "C",
            zones: {
              A: { cx: 354.2, cy: 536.39, pill: "Seaward point", pillW: 194, iconX: 314, iconY: 496, failPos: [354, 536] },
              B: { cx: 594.5, cy: 901.94, pill: "Sandy beach", pillW: 185, iconX: 554, iconY: 862, failPos: [594, 902] },
              C: { cx: 842.5, cy: 524.5, pill: "Landward side", pillW: 205, iconX: 801.16, iconY: 446.67, failPos: [841, 487] }
            },
            opts: {
              A: "Seaward point",
              B: "Sandy beach",
              C: "Landward side"
            },
            fb: "Wise! Sheltered from storms and out of reach of sea cannons.",
            fail: "Quarters shelled"
          },
          {
            key: "admin",
            title: "Administrative area",
            q: "Where should the ruler’s court sit?",
            hint: "Where can the ruler’s orders reach both the sea walls and the land gate?",
            best: "B",
            zones: {
              A: { cx: 594.5, cy: 821.94, pill: "Main gate", pillW: 165, iconX: 554, iconY: 782, failPos: [594, 822] },
              B: { cx: 636.5, cy: 575.5, pill: "Central ground", pillW: 214, iconX: 607.56, iconY: 506, failPos: [647, 546] },
              C: { cx: 354.2, cy: 536.39, pill: "Seaward point", pillW: 194, iconX: 314, iconY: 496, failPos: [354, 536] }
            },
            opts: {
              A: "Main gate",
              B: "Central ground",
              C: "Seaward point"
            },
            fb: "Right at the heart! Runners reach the sea walls and the main gate fast.",
            fail: "Command isolated"
          },
          {
            key: "escape",
            title: "Escape route",
            q: "Where should the secret escape route go?",
            hint: "If warships surround the sea side, where can a small boat slip across to safety?",
            best: "A",
            zones: {
              A: { cx: 948.5, cy: 697.5, pill: "Small inlet", pillW: 174, iconX: 890.11, iconY: 686, failPos: [930, 726] },
              B: { cx: 594.5, cy: 821.94, pill: "Main gate", pillW: 165, iconX: 554, iconY: 782, failPos: [594, 822] },
              C: { cx: 450.2, cy: 901.73, pill: "Sandy beach", pillW: 194, iconX: 410, iconY: 862, failPos: [450, 902] }
            },
            opts: {
              A: "Small inlet",
              B: "Main gate",
              C: "Sandy beach"
            },
            fb: "Clever! Shallow rocks hide a small boat crossing to the friendly mainland.",
            fail: "Escape spotted"
          }
        ]
      }
    },

    VERDICTS: [
      { max: 2, text: "The fort fell quickly. Too many critical parts were exposed." },
      { max: 4, text: "The garrison fought hard, but weak spots gave the enemy a way in." },
      { max: 6, text: "Your fort held out for months before finally running out of options." },
      { max: 7, text: "The enemy gave up and went away. Your fort never fell!" }
    ],

    COMPARE: {
      subtitle: "Compare the best place for each part in the two forts.",
      subtitleTail: "shows where your choice matched it.",
      rows: [
        {
          key: "walls",
          hill: "Along the cliff edges",
          coast: "Along the rocky shore",
          same: true,
          note: "Both let nature help: the cliffs on a hill, the sea around an island."
        },
        {
          key: "tower",
          hill: "Highest peak",
          coast: "Seaward point",
          same: false,
          note: "Face the direction the enemy comes from: up the road, or across the sea."
        },
        {
          key: "water",
          hill: "Rock spring",
          coast: "Rocky hollow",
          same: true,
          note: "Fresh water must always be inside the walls."
        },
        {
          key: "food",
          hill: "Inner corner",
          coast: "Inner courtyard",
          same: true,
          note: "Keep grain deep inside, far from where attacks land."
        },
        {
          key: "homes",
          hill: "Lower terrace",
          coast: "Landward side",
          same: false,
          note: "On a hill, wide protected ground. By the sea, the side away from enemy cannons."
        },
        {
          key: "admin",
          hill: "Central ground",
          coast: "Central ground",
          same: true,
          note: "The ruler’s court belongs at the centre in both forts."
        },
        {
          key: "escape",
          hill: "Cliff path",
          coast: "Small inlet",
          same: false,
          note: "A hidden cliff path, or a hidden boat to the mainland. Always away from the enemy."
        }
      ],
      bigIdea:
        "A strong fort is not a copy of one fixed plan. Maratha builders read the land first — the cliffs, the slopes, the water, and where an enemy could come from — and designed each fort to match its site.",
      thinkAboutIt:
        "Shivaji Maharaj built or repaired over three hundred hill and coastal forts across Maharashtra. Why do you think builders used the same rule for water and food on both sites, but changed where they put the walls, homes, and escape route?"
    }
  };
})();
