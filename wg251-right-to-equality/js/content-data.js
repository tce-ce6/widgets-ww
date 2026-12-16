/* Right to Equality (wg251): all text and data.
   Copy follows PART 2 (data table) of the storyboard; the summary screen follows the XD. */
window.EQUALITY_CONTENT = {
  intro: {
    instruction: 'Read the situation. Choose who you think should have got the job.',
    people: [
      { id: 'riya', name: 'Riya', score: 85 },
      { id: 'arjun', name: 'Arjun', score: 72 }
    ],
    statement: ['Riya scored 85. Arjun scored 72.', 'Arjun got the job.'],
    question: 'Who do you think should have got it?',
    transition: [
      "Riya and Arjun's story is just one example.",
      'Inequality shows up in many forms.',
      'Let us explore the fundamental right that protects against it.'
    ],
    next: 'Continue'
  },

  wheel: {
    instruction: 'Tap the glowing tile to begin.',
    centre: 'RIGHT TO EQUALITY',
    next: 'Start sorting'
  },

  scenario: {
    instruction: 'Read the situation and decide.',
    back: 'Back to wheel'
  },

  // In unlock order, clockwise from the top of the wheel. `label` is split where the line should break.
  concepts: [
    {
      id: 'law',
      label: ['Equality', 'before the law'],
      image: 'act-01.png',
      alt: 'An officer at a desk holds a warning letter for one woman and a suspension letter for another.',
      situation: [
        'Meera and Sunita both took office stationery home.',
        'Meera, a senior officer with 20 years of service, gets a warning.',
        'Sunita, a junior clerk who joined six months ago, is suspended.'
      ],
      question: 'Is this fair?',
      answers: [
        {
          text: 'YES — experience and seniority should matter',
          reveal: ['When the law is applied, seniority cannot be a factor.', 'Same act. Same consequence. For everyone.']
        },
        {
          text: 'NO — same act should mean same consequence',
          reveal: ['The law must treat everyone equally, regardless of position or seniority.', 'Same act. Same consequence. For everyone.']
        }
      ],
      takeaway: 'The government must treat everyone equally. Seniority and status cannot change how the law applies.'
    },
    {
      id: 'discrimination',
      label: ['No', 'discrimination'],
      image: 'act-02.png',
      alt: 'A worried student holds his mark sheet in a government college admission office. A poster says 30 seats only for women.',
      situation: [
        'A government college has reserved 30 seats for women.',
        'A male student who scored higher than many admitted women was not given a seat. He says his right to equal treatment was violated.'
      ],
      question: 'Is the male student right?',
      answers: [
        {
          text: 'YES — merit should decide, not gender',
          reveal: ['The Constitution allows the government to make special provisions for women.', 'Reserving seats is one such provision.']
        },
        {
          text: 'NO — the college can reserve seats for women',
          reveal: ['The Constitution bans discrimination and also allows special provisions for women.', 'These are not contradictions.']
        }
      ],
      takeaway: 'The government cannot discriminate by religion, caste, gender, or place of birth. It can make special provisions for women and children.'
    },
    {
      id: 'opportunity',
      label: ['Equal', 'opportunity'],
      image: 'act-03.png',
      alt: 'Women look at a shortlist in a government recruitment office. All the selected names are men.',
      situation: [
        'A government department is hiring and the final shortlist has no women.',
        'The department says the job involves night shifts and field travel, so women were not considered.'
      ],
      question: 'Has any rule been broken?',
      answers: [
        {
          text: 'YES — women were denied equal opportunity',
          reveal: ['Every citizen has equal opportunity in government jobs. Not being considered at all is itself a denial of that right.']
        },
        {
          text: 'NO — no woman was formally rejected so no rule was broken',
          reveal: ['Not being considered at all is itself a denial of equal opportunity.']
        }
      ],
      takeaway: 'Every citizen has equal right to apply for government jobs. No one can be excluded on grounds of gender, caste, religion, or place of birth.'
    },
    {
      id: 'untouchability',
      label: ['Untouchability', 'abolished'],
      image: 'act-04.png',
      alt: 'Two neighbours whisper over a paper that shows a family’s caste while the family stands apart from a welcome gathering.',
      situation: [
        'A family moves into a new neighbourhood.',
        'Neighbours find out their caste.',
        'The group chat goes quiet. No invitations. No explanation.'
      ],
      question: 'Does the Constitution protect this family?',
      answers: [
        {
          text: 'YES — this is untouchability and it is illegal',
          reveal: ['The Constitution abolishes untouchability and makes it a criminal offence.', 'The family is protected even when nothing is said directly.']
        },
        {
          text: 'NO — nothing was said directly so nothing can be done',
          reveal: ['What this family experienced is untouchability. The Constitution abolishes it and makes it a criminal offence. Silence does not change that.']
        }
      ],
      takeaway: 'Untouchability is illegal. The Constitution protects people even when discrimination is silent.'
    },
    {
      id: 'titles',
      label: ['No', 'special titles'],
      image: 'act-05.png',
      alt: 'A speaker announces two new national honours, Rashtra Gaurav and Raj Pratinidhi.',
      situation: [
        'The government proposes two new honours.',
        'Rashtra Gaurav — for citizens who have served the nation with distinction.',
        'Raj Pratinidhi — for senior officials as a mark of their rank and status.',
        'A constitutional expert says one of these violates the Constitution.'
      ],
      question: 'Which honour violates the Constitution?',
      answers: [
        {
          text: 'RAJ PRATINIDHI',
          reveal: ['Raj Pratinidhi marks rank and status. The Constitution abolished all such titles.', 'Rashtra Gaurav is permitted.']
        },
        {
          text: 'RASHTRA GAURAV',
          reveal: ['Rashtra Gaurav is permitted.', 'Raj Pratinidhi marks rank and status, which the Constitution abolished.']
        }
      ],
      takeaway: 'The government cannot give out special titles. Military and academic honours that recognise merit are permitted.'
    }
  ],

  sort: {
    instruction: 'Drag each situation to the correct box.',
    next: 'See Summary',
    // `width` is the width in pixels of the small card that stays in the box
    cards: [
      {
        text: 'A government office denies a woman officer a promotion because of her gender.',
        answer: 'opportunity',
        width: 148,
        right: 'Denying a promotion on grounds of gender violates equal opportunity in government jobs.',
        wrong: 'A government job opportunity was denied based on gender. Think about what was taken away from her.'
      },
      {
        text: 'The state refuses to issue a marriage certificate to a couple from different religions.',
        answer: 'discrimination',
        width: 200,
        right: 'The state cannot refuse a service to citizens on grounds of religion.',
        wrong: 'The state is treating this couple differently because of their religion. Think about what that is called.'
      },
      {
        text: 'A wealthy accused is found not guilty in three months. The other accused from a poor family has waited two years for a hearing.',
        answer: 'law',
        width: 230,
        right: 'Two people charged in the same case cannot receive different timelines. Wealth and status cannot change how the law applies.',
        wrong: 'Two people are in the same case but receiving very different treatment. Think about what the law owes both of them.'
      },
      {
        text: 'A village panchayat office refuses to serve tea to a family from a particular community in the common waiting area.',
        answer: 'untouchability',
        width: 230,
        right: 'Denying access to a common public space on grounds of community is untouchability. It is a punishable offence.',
        wrong: 'A public office is excluding a family based on their community. Think about what that practice is called.'
      },
      {
        text: 'A municipality says only men can apply for the post of sanitation supervisor.',
        answer: 'opportunity',
        width: 148,
        right: 'Every citizen has an equal right to apply for government jobs.',
        wrong: 'A group of citizens is being stopped from applying. Think about what they are being denied.'
      },
      {
        text: 'The government announces a new award called Bharat Shri — a title for outstanding citizens.',
        answer: 'titles',
        width: 200,
        right: 'The government cannot give out titles.',
        wrong: 'The government is giving out a title to citizens. Think about what that makes them.'
      },
      {
        text: 'A state government reserves 30% of seats in government medical colleges for women from rural areas.',
        answer: 'discrimination',
        width: 200,
        right: 'The Constitution allows special provisions for women. Giving more to those who need it is equity, not discrimination.',
        wrong: 'The government is treating one group differently. Is this a violation, or is the government allowed to do this? Think carefully before placing.'
      },
      {
        text: 'A government scheme provides free coaching only to students from families below the poverty line preparing for civil service exams.',
        answer: 'opportunity',
        width: 220,
        right: 'Targeted support for those with fewer resources makes equal opportunity real.',
        wrong: 'This scheme gives something only to one group. Is that unfair, or is it giving them a fair chance? Think about which drop zone fits.'
      },
      {
        text: 'A government officer is dismissed from service because of his caste. His work record was clean.',
        answer: 'opportunity',
        width: 160,
        right: 'No citizen can be dismissed from a government job on grounds of caste.',
        wrong: 'A government job was taken away. The reason given is caste. Think about what was taken from him.'
      },
      {
        text: 'A government hospital turns away patients from another state, saying its services are only for local residents.',
        answer: 'discrimination',
        width: 200,
        right: 'The state cannot deny access to a government service on grounds of place of birth.',
        wrong: 'The hospital is treating people differently based on where they are from. Think about whether the state can do that.'
      }
    ]
  },

  summary: {
    instruction: 'You have explored the Right to Equality. Tap each card to recap.',
    closing: [
      'Equality does not mean treating everyone the same.',
      'It means making sure no one is left without a fair chance.'
    ]
  },

  // Help guide. A step is skipped when its target is not on the screen.
  tour: {
    wheel: [
      { target: '#wheelTiles .tile.is-next', text: 'Tap the glowing tile to open its situation.' },
      { target: '#wheelTiles .tile.is-done', text: 'A tick shows a tile you have finished. Tap it to read it again.' },
      { target: '#sortBtn', text: 'All five tiles are done. Tap here to sort ten new situations.' },
      { target: '#homeBtn', text: 'Tap Home to go back to the first screen. Your progress is kept.' }
    ],
    scenario: [
      { target: '#situation', text: 'Read the situation and the question.' },
      { target: '#answers', text: 'Tap the answer you agree with. You can tap the other one too and compare.' },
      { target: '#reveal', text: 'Read what the Constitution says here.' },
      { target: '#backBtn', text: 'Tap here to return to the wheel.' },
      { target: '#homeBtn', text: 'Tap Home to go back to the first screen. Your progress is kept.' }
    ],
    sort: [
      { target: '#cards', text: 'Read a card and drag it to a box on the left. You can also tap the card and then tap the box.' },
      { target: '#rows', text: 'Drop the card in the box that fits. A box can hold more than one card.' },
      { target: '#cards', text: 'A green card explains why you are right. A red card gives a hint, then you can try again.' },
      { target: '#summaryBtn', text: 'All ten cards are sorted. Tap here to see the summary.' },
      { target: '#homeBtn', text: 'Tap Home to go back to the first screen. Your progress is kept.' }
    ],
    summary: [
      { target: '#recapTiles .tile:not(.is-open)', text: 'Tap a card to see the main idea.' },
      { target: '#closing', text: 'This is the big idea of the Right to Equality.' },
      { target: '#homeBtn', text: 'Tap Home to start again from the beginning.' }
    ]
  }
};
