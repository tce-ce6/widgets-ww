'use strict';

/* All copy and numbers for wg281. Source: reference/en_eco_9_wg281.docx.
   Task 1 follows the XD: ten cards, so its sample answer is the XD one. */
(function () {
  // A spend with a consequence is a need; one without is a want.
  const rent = { id: 'rent', name: 'Rent', amount: 10000, icon: 'rent', consequence: 'The landlord can ask the family to leave if rent is unpaid.' };
  const groceries = { id: 'groceries', name: 'Groceries', amount: 9000, icon: 'groceries', consequence: 'Less food at home affects everyone’s health.' };
  const fees = { id: 'fees', name: 'School fees', amount: 4000, icon: 'school-fees', consequence: 'A late fee is added, and exam entry can be held back.' };
  const power = { id: 'power', name: 'Electricity and water', amount: 2500, icon: 'electricity-water', consequence: 'The connection can be cut, and the reconnection fee costs more than the bill.' };
  const medicine = { id: 'medicine', name: 'Dadi’s medicines', amount: 1200, icon: 'medicine', consequence: 'Skipping them risks another health scare and a bigger bill.' };
  const cloth = { id: 'cloth', name: 'Mummy’s cloth and thread', amount: 2000, icon: 'cloth-thread', consequence: 'Mummy gets fewer sewing orders, so the family’s income falls next month.' };

  window.WIDGET_CONTENT = {
    intro: {
      income: 'Income: ₹40,000 a month',
      blocks: [
        { title: 'Who', text: 'Ria’s family earns ₹40,000 a month.<br>Papa works at a press, and Mummy sews clothes at home to earn.' },
        { title: 'Your job', text: 'Help the family decide what matters most.' },
        { title: 'You will learn to', text: 'Choose what to cut or postpone when money is short.' }
      ]
    },

    example: {
      title: 'A worked example: finding money without cutting a need',
      situation: [
        'A family must find <b>₹3,000</b> for a sudden bill.',
        '<b>Needs</b>: rent ₹10,000 and groceries ₹9,000.',
        '<b>Wants</b>: sweets ₹1,000, a toy ₹1,500 and a film outing ₹900.'
      ],
      steps: [
        'Sort every spend into needs and wants first. Rent and groceries are needs. The sweets, toy and film outing are wants.',
        'Leave the needs alone. Cutting rent risks the home, and cutting groceries risks health.',
        'Cut wants, starting with the largest. The toy frees ₹1,500, so ₹1,500 is still to find.',
        'Add another want. The film outing brings the total to ₹2,400, which is still ₹600 short.',
        'Add the sweets. The total reaches ₹3,400, which covers the ₹3,000.',
        'Check twice: the freed total must be at least the amount needed, and no need was cut.',
        'Watch for small spends that help the family earn, such as thread for sewing orders. They look like extras, but they are needs.'
      ]
    },

    tasks: [
      {
        question: 'Dadi needs an eye operation. The family must find ₹6,000 this month.',
        target: 6000,
        items: [
          rent,
          { ...groceries, consequence: 'Less food at home affects everyone’s health, Dadi’s most of all.' },
          { ...fees, consequence: 'A late fee is added, and exam entry for Ria and Roy can be held back.' },
          power,
          medicine,
          cloth,
          { id: 'clothes', name: 'Festival clothes', amount: 3000, icon: 'festival-clothes' },
          { id: 'phone', name: 'Papa’s phone upgrade', amount: 3500, icon: 'phone-upgrade' },
          { id: 'cinema', name: 'Cinema outings', amount: 1500, icon: 'cinema-ticket' },
          { id: 'streaming', name: 'Streaming subscriptions', amount: 800, icon: 'streaming' }
        ],
        sample: ['clothes', 'phone'],
        sampleText: 'Festival clothes and Papa’s phone upgrade free ₹6,500.',
        solvedText: 'The bill is covered and no need was touched. Needs keep the family housed, fed, educated and earning, so they come first.'
      },
      {
        question: 'The scooter breaks down. Papa needs it for work, and the repair costs ₹4,500.',
        target: 4500,
        items: [
          rent,
          groceries,
          fees,
          power,
          { id: 'gifts', name: 'Festival gifts for relatives', amount: 3000, icon: 'festival-gift' },
          { id: 'curtains', name: 'New curtains', amount: 2000, icon: 'new-curtains' },
          { id: 'salon', name: 'Salon and spa visits', amount: 1000, icon: 'salon' },
          { id: 'credits', name: 'Game credits', amount: 600, icon: 'game-credits' }
        ],
        sample: ['gifts', 'salon', 'credits'],
        sampleText: 'Festival gifts, salon visits and game credits free ₹4,600. Festival gifts with the new curtains would also work.',
        solvedText: 'The repair is covered and no need was touched. With fewer wants to choose from, each cut matters more.'
      },
      {
        question: 'Roy’s exam fee of ₹3,000 must be paid this week.',
        target: 3000,
        items: [
          groceries,
          medicine,
          cloth,
          { id: 'trip', name: 'Weekend trip', amount: 2000, icon: 'weekend-trip' },
          { id: 'game', name: 'New video game', amount: 1800, icon: 'video-game' },
          { id: 'street', name: 'Street food treats', amount: 700, icon: 'street-food' },
          { id: 'online', name: 'Online shopping sale items', amount: 900, icon: 'online-shopping' }
        ],
        sample: ['game', 'street', 'online'],
        sampleText: 'The video game, the street food treats and the sale items free ₹3,400. The weekend trip with the video game would also work.',
        solvedText: 'The fee is covered and no need was touched. Only seven spends were left, and the wants still did the job.'
      },
      {
        question: 'A water pipe in the house bursts. The repair costs ₹5,000.',
        target: 5000,
        items: [
          groceries,
          power,
          medicine,
          { id: 'speaker', name: 'Home theatre speaker', amount: 3200, icon: 'home-theatre' },
          { id: 'tracker', name: 'Fitness tracker watch', amount: 2400, icon: 'fitness-tracker' },
          { id: 'perfume', name: 'Perfume and accessories', amount: 1900, icon: 'perfume' }
        ],
        sample: ['speaker', 'tracker'],
        sampleText: 'The speaker and the fitness watch free ₹5,600. The speaker with the perfume and accessories would also work.',
        solvedText: 'The repair is covered. With only six spends left, at least two wants had to go, and every need was protected.'
      }
    ],

    closing: {
      title: 'Priorities decide what gets paid first',
      points: [
        'A family’s income is limited. When a sudden cost arrives, the money has to come from other spends in the budget.',
        'Priority means what you pay for first. Needs come before wants.',
        'Find the money by cutting or postponing wants first. A want can wait without harm.',
        'Cutting a need has a consequence. Unpaid rent can cost a family its home, less food harms health, unpaid school fees bring late fees and can hold back exams, an unpaid electricity bill can lead to a cut connection that costs more to restore, and skipped medicines risk a bigger bill later.',
        'Spending that helps the family earn is a need. Cutting it saves money now but lowers income later.',
        'Cuts can be combined. If one want is too small, add another until the total reaches the amount needed.',
        'Add up the amounts to check. The wants you cut must total at least the amount needed.'
      ],
      reflect: 'Think of something at home that is a need for one person but a want for another. What makes the difference?'
    },

    insights: [
      ['Need', 'Something a person cannot do without for health, safety, education or earning.'],
      ['Want', 'Something that is nice to have but can be done without.'],
      ['Income', 'Money a family receives for work done or services given.'],
      ['Priority', 'What you decide to pay for first when money is limited.'],
      ['Postpone', 'To put off a purchase until later.']
    ]
  };
}());
