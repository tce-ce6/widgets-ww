/* All text for the widget. No logic here. */
window.WIDGET_DATA = {
  home: {
    kicker: 'Bring your case to the king’s stele. Will it be just?',
    intro: 'On a stone pillar nearly eight feet tall, King Hammurabi carved 282 laws to settle Babylon’s quarrels over family, trade and crime. It is one of the earliest sets of laws ever found, and one of the best-preserved documents of ancient Mesopotamia.',
    question: 'He promised to protect the weak, the poor and the needy,<br>but did his laws protect everyone?',
    start: 'Open the gate',
    again: 'Hear the cases again',
    final: 'See the final word'
  },

  opening: {
    title: 'In Babylon, quarrels could touch homes, fields, trade and lives.',
    sub: 'But what happened when people came to the gate demanding justice?'
  },

  itext: {
    openFirst: 'Tap <b>‘Open the gate’</b> to let the first petitioner in.',
    openNext: 'Tap <b>‘Open the gate’</b> to let the next petitioner in.',
    enter: 'A petitioner is coming through the city gate. Watch!',
    rule: 'Read the problem. Then tap how you would rule.',
    stele: 'Now tap the stele to reveal Hammurabi’s law.',
    compare: 'Compare the two rulings. Then tap ‘Travel to today’.',
    ancient: 'Read the law from the stele, then tap ‘Close’.',
    travel: 'Tap ‘Travel to today’ to see how the law works now.',
    today: 'See how today’s law handles it. Then tap ‘Close the case’.',
    closed: 'Case closed! Its seal goes into Babylon’s rulebook below.'
  },

  ui: {
    openGate: 'Open the gate',
    petitioner: (n) => `Petitioner ${n}`,
    call: (n) => `Petitioner ${n}, step forward!`,
    counter: (n, total) => `Petitioner ${n} of ${total}`,
    solved: (n, total) => `Cases solved: ${n} of ${total}`,
    rulebook: 'Babylon’s rulebook',
    ruleHeading: 'How would you rule?',
    after: 'Now hear Hammurabi’s answer…',
    steleTap: 'Tap the stele to reveal',
    steleBusy: 'Revealing…',
    spoken: 'The Code<br>has spoken.',
    answerHeading: 'Hammurabi’s answer',
    yourRuling: 'Your ruling:',
    codeRuling: 'Hammurabi:',
    askSame: 'You ruled as Hammurabi did. Would you still?',
    askDiffer: 'Would you have ruled the same way?',
    askUnfair: 'Was this fair to everyone?',
    ancientBtn: 'See the ancient rule',
    ancientHeading: 'The ancient rule',
    close: 'Close',
    travel: 'Travel to today',
    today: 'Today',
    todaySub: 'How does the law handle this now?',
    tag: 'A different idea of fairness',
    then: 'Then:',
    now: 'Now:',
    closeCase: 'Close the case',
    caseClosed: 'Case closed',
    courtClosed: 'The court is closed. All five cases are heard.'
  },

  /* x / todayX: left edge of each figure on the 1920px stage.
     answer: index of the option that matches the Code. tiers: only for the two unequal rulings. */
  cases: [
    {
      seal: 'Safety', x: 235, todayX: 256,
      petition: '“The builder made our house badly. It collapsed and killed my father!”',
      options: ['Fine him', 'Make him rebuild the house', 'Punish him severely'], answer: 2,
      question: 'A badly built house collapses?',
      ruling: 'If it killed the owner, the builder was put to death. If it only ruined goods, he paid for them and rebuilt the house at his own cost.',
      ancient: 'If a builder builds a house for a man and does not make it firm, and the house collapses and kills its owner, the builder shall be put to death. If it destroys property, he shall replace all that was destroyed and rebuild the house at his own expense.',
      today: 'Today, buildings must meet safety rules, and builders can be held responsible for unsafe construction.',
      then: 'Builders answered for weak houses',
      now: 'Builders answer for unsafe buildings'
    },
    {
      seal: 'Relief', x: 77, todayX: 138,
      petition: '“The flood destroyed my crop. How can I repay my loan?”',
      options: ['Repay in full', 'Repay later, with interest', 'No repayment that year'], answer: 2,
      question: 'Flood destroys the crop?',
      ruling: 'For that year, he did not have to repay the grain or pay any interest. The debt itself remained.',
      ancient: 'If a man owes a debt and a storm floods his field, or the grain does not grow for lack of water, in that year he need not give his creditor any grain. He washes his debt-tablet in water and pays no interest for that year.',
      today: 'Today, crop insurance and loan relief can help farmers recover after floods and droughts.',
      then: 'Relief after crop failure',
      now: 'Financial protection after farm losses'
    },
    {
      seal: 'Human dignity', x: 96, todayX: 278,
      petition: '“The surgeon’s knife killed my brother, a slave. What must the surgeon do?”',
      options: ['Lose his hand, as for a free man', 'Pay our family for the death', 'Give the owner a new slave'], answer: 2,
      ruling: 'The surgeon gave the slave’s owner another slave of equal value. The family got nothing. Had a free man died, the surgeon would have lost his hand.',
      tiers: [
        ['Patient was a free man', 'Surgeon’s hand cut off'],
        ['Patient was a slave', 'Owner given a slave of equal value']
      ],
      ancient: 'If a physician performs a major operation on a free man with a bronze lancet and causes his death, they shall cut off his hand. If he performs a major operation on a commoner’s slave and causes his death, he shall replace the slave with a slave of equal value.',
      today: 'Slavery has been abolished. A doctor who causes harm through negligence can be held responsible, whoever the patient is.',
      then: 'An enslaved life counted as property',
      now: 'Every life protected equally'
    },
    {
      seal: 'Accountability', x: 203, todayX: 176,
      petition: '“The judge gave his verdict. Then he changed it! Who judges the judge?”',
      options: ['Nothing. He is the judge', 'Give him a warning', 'Fine him and remove him'], answer: 2,
      question: 'A judge changes his own verdict?',
      ruling: 'He paid twelve times the penalty and was removed from the judge’s seat forever.',
      ancient: 'If a judge tries a case, reaches a decision and issues it on a sealed tablet, and afterwards alters his judgment, he shall pay twelve times the fine set in that case, and be publicly removed from the judge’s bench, never to sit there again.',
      today: 'A verdict can be challenged in a higher court, and judges can be removed for proved misbehaviour.',
      then: 'Judges were held to account',
      now: 'No one is above the law'
    },
    {
      seal: 'Equality', x: 270, todayX: 230,
      petition: '“A nobleman struck out my eye. I am only a commoner!”',
      options: ['Strike out the nobleman’s eye', 'Make him pay silver', 'Let him go. He is a noble'], answer: 1,
      ruling: 'The nobleman paid one mina of silver and kept both his eyes.',
      tiers: [
        ['Victim was a noble', 'His own eye struck out'],
        ['Victim was a commoner', 'One mina of silver'],
        ['Victim was a slave', 'Half the slave’s price, to the owner']
      ],
      ancient: 'If a man puts out the eye of another man of his rank, they shall put out his eye. If he puts out the eye of a commoner, he shall pay one mina of silver. If he puts out the eye of a man’s slave, he shall pay half the slave’s value.',
      today: 'Today, everyone is equal before the law. The punishment for an attack does not depend on the rank of the attacker or the victim.',
      then: 'Justice depended on rank',
      now: 'Equality before the law'
    }
  ],

  final: {
    many: 'Many problems',
    one: 'One stele',
    chain: ['Rules were written.', 'Responsibilities were defined.', 'Consequences were established.'],
    unfairHeading: 'But the Code was not fair to everyone',
    unfair: [
      ['Different punishments:', 'Punishments for similar offences could vary according to a person’s social status.'],
      ['Unequal protection:', 'Free and wealthy people often received greater legal protection than enslaved people.']
    ],
    line: 'The problems have changed. The need for fair rules has not.',
    again: 'Hear the cases again',
    home: 'Home'
  },

  /* Help steps, by the moment the learner is at. */
  tour: {
    gate: [
      { target: '#gateBtn', text: 'Tap ‘Open the gate’ to let a petitioner in.' },
      { target: '#slots', text: 'The seals you earn are kept in Babylon’s rulebook.' },
      { target: '#homeBtn', text: 'Tap here to go back to the home screen. The cases will start again from Petitioner 1.' }
    ],
    watch: [
      { target: '#instruction', text: 'Watch the scene. The instruction here tells you what is happening and what to do next.' }
    ],
    rule: [
      { target: '#bubble', text: 'Read the petitioner’s problem.' },
      { target: '#choices', text: 'Tap how you would rule. There is no right or wrong, but you cannot change your choice.' }
    ],
    stele: [
      { target: '#stele', text: 'Tap the stele once to reveal Hammurabi’s law.' }
    ],
    answer: [
      { target: '#answerPanel', text: 'Compare your ruling with Hammurabi’s.' },
      { target: '#ruleBtn', text: 'Tap here to read the law as it was written in the Code.' },
      { target: '#travelBtn', text: 'Tap here to see how the law handles this problem now.' }
    ],
    popup: [
      { target: '#popupText', text: 'This is the law as it was written in the Code.' },
      { target: '#popupClose', text: 'Tap here to go back to the two rulings.' }
    ],
    today: [
      { target: '#bridge', text: 'Compare how the problem was handled then and now.' },
      { target: '#closeCaseBtn', text: 'Tap here to close the case and earn its seal.' }
    ]
  }
};
