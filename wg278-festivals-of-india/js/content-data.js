/* All the text of Festivals of India (wg278). Change it here, not in script.js.
   picture is a file name in assets/images (without .png). Text in {…} is filled in by the widget.
   firstPart: the parts of the picture that may open with clue 1 (0 top left, 1 top right, 2 bottom left,
   3 bottom right). earlyParts: parts that open on clues 1 and 2. lastPart: the part kept hidden until
   the festival is solved (after clue 3). Without these any part may open first. */
window.WIDGET_DATA = {
  home: {
    text: ['Pick a door: National, Religious, or Harvest festivals.', 'Read the clues and name the festival. Each clue reveals more of the picture related to the festival.'],
    status: '{n} festivals to find', done: '✓ Done'
  },

  game: {
    options: 4,                                  // answers shown for each festival (fewer if the door has fewer festivals)
    place: 'Festival {n} of {total}', home: 'Home', insights: 'Insights',
    hidden: 'Clue {n} is still hidden.', more: 'Show another clue', noMore: 'No more clues',
    caption: 'A new part of the picture opens with each clue.', fullCaption: 'Here is the full picture.',
    question: 'Which festival is it?', clue: 'Clue {n}: {text}',
    wrong: 'Not this one. Here is another clue.', wrongLast: 'Not this one. Read the clues again and try once more.',
    right: 'Well done! It’s {name}.', replay: 'Replay', next: 'Next festival', last: 'Finish this door'
  },

  complete: { allDoors: 'You opened all three doors!', text: 'You found all {n} festivals.', again: 'Play this door again', gotIt: 'Got it' },

  doors: {
    national: {
      name: 'National', title: 'National festivals', finished: 'You finished the national festivals.',
      note: 'Days when the whole country celebrates India.',
      insight: {
        title: 'What are national festivals?',
        text: 'National festivals celebrate important days in India’s history. They belong to everyone in the country, whatever their religion or region. On these days, the national flag is hoisted in schools and offices.'
      },
      festivals: [
        {
          name: 'Independence Day', picture: 'independence-day',
          clues: [
            'Flags are hoisted proudly across the country.',
            'The Prime Minister hoists the national flag at the Red Fort.',
            'It is celebrated on 15th August to mark India’s freedom from British rule.'
          ]
        },
        {
          name: 'Republic Day', picture: 'republic-day',
          clues: [
            'It is a day to celebrate the Constitution of India.',
            'A grand parade is held at Kartavya Path in New Delhi.',
            'It is celebrated on 26th January every year.'
          ]
        },
        {
          name: 'Gandhi Jayanti', picture: 'gandhi-jayanti',
          clues: [
            'People remember a great leader of India’s freedom struggle, who believed in peace.',
            'He taught people to follow truth and non-violence.',
            'It is celebrated on 2nd October.'
          ]
        }
      ]
    },
    religious: {
      name: 'Religious', title: 'Religious festivals', finished: 'You finished the religious festivals.',
      note: 'Festivals of different faiths, celebrated by people all over India.',
      insight: {
        title: 'What are religious festivals?',
        text: 'Religious festivals are linked to a faith, such as Hinduism, Islam, Christianity, Sikhism, Buddhism, Jainism or Zoroastrianism (the Parsi faith). They remember a god, a holy person or an important event. People of different faiths often join in each other’s celebrations.'
      },
      festivals: [
        {
          name: 'Diwali', picture: 'diwali',
          clues: [
            'This festival brings light and joy in homes.',
            'People make rangolis, light diyas and also burst crackers.',
            'It celebrates the return of Lord Rama to Ayodhya after 14 years of exile.'
          ]
        },
        {
          name: 'Holi', picture: 'holi',
          clues: [
            'This festival is celebrated with great excitement in spring.',
            'A bonfire called Holika Dahan is lit on the night before.',
            'People celebrate by applying coloured powder and splashing coloured water on each other.'
          ]
        },
        {
          name: 'Dussehra', picture: 'dussehra', earlyParts: [2, 3], lastPart: 1,
          clues: [
            'This festival celebrates the victory of good over evil.',
            'People watch plays that show stories from the Ramayana.',
            'Huge figures of Ravana are burnt to celebrate Lord Rama’s victory.'
          ]
        },
        {
          name: 'Eid-ul-Fitr', picture: 'eid-ul-fitr',
          clues: [
            'Families and friends come together to celebrate after a month of fasting.',
            'People offer special morning and evening prayers and share sweet dishes such as sewaiyan.',
            'It marks the end of the holy month of Ramadan.'
          ]
        },
        {
          name: 'Christmas', picture: 'christmas', lastPart: 0,
          clues: [
            'This festival celebrates a special birth in the winter season.',
            'People decorate fir trees and sing carols.',
            'It is celebrated on 25th December as the birthday of Jesus Christ.'
          ]
        },
        {
          name: 'Guru Nanak Jayanti', picture: 'guru-nanak-jayanti', lastPart: 0,
          clues: [
            'People visit gurdwaras and take part in prayers and celebrations.',
            'Gurdwaras organise a free community meal called langar to celebrate the birth of the first Sikh Guru.',
            'It celebrates the birth of Guru Nanak Dev Ji.'
          ]
        },
        {
          name: 'Ganesh Chaturthi', picture: 'ganesh-chaturthi', firstPart: [2, 3],
          clues: [
            'This festival welcomes a much-loved elephant-headed deity.',
            'People bring home idols for worship and offer sweets called modaks.',
            'It celebrates the birth of Lord Ganesha.'
          ]
        },
        {
          name: 'Janmashtami', picture: 'janmashtami',
          clues: [
            'People celebrate the birth of a beloved Hindu deity, the eighth avatar of Lord Vishnu.',
            'In some places, people form human pyramids to break a hanging pot of curd.',
            'It celebrates the birth of Lord Krishna, who was born at midnight.'
          ]
        },
        {
          name: 'Buddha Purnima', picture: 'buddha-purnima', firstPart: [1, 2, 3],
          clues: [
            'People remember a great spiritual teacher who taught peace and compassion.',
            'People visit monasteries and offer prayers, flowers and lamps.',
            'It marks the birth of Gautama Buddha.'
          ]
        },
        {
          name: 'Mahavir Jayanti', picture: 'mahavir-jayanti', firstPart: [0, 1],
          clues: [
            'This festival reminds people to follow non-violence and kindness towards all living beings.',
            'People visit Jain temples and take part in prayers and processions.',
            'It celebrates the birth of Lord Mahavira, the 24th Jain Tirthankara.'
          ]
        },
        {
          name: 'Durga Puja', picture: 'durga-puja', firstPart: [2, 3],
          clues: [
            'This festival is celebrated with great joy in West Bengal and other parts of eastern India.',
            'People visit beautifully decorated pandals and enjoy music, dance and food.',
            'Goddess Durga is worshipped for five days, and then her idols are immersed in water.'
          ]
        },
        {
          name: 'Maha Shivratri', picture: 'maha-shivratri',
          clues: [
            'This festival is celebrated at night, usually in February or March.',
            'People fast, stay awake through the night and offer milk, water and bael leaves at temples.',
            'It is a night dedicated to Lord Shiva.'
          ]
        },
        {
          name: 'Navroz', picture: 'navroz',
          clues: [
            'This festival celebrates a new beginning with prayers and family get-togethers.',
            'People visit the fire temple, make rangoli at the door and enjoy sweet dishes like ravo and falooda.',
            'It is the Parsi New Year. Its name means ‘new day’.'
          ]
        }
      ]
    },
    harvest: {
      name: 'Harvest', title: 'Harvest festivals', finished: 'You finished the harvest festivals.',
      note: 'Festivals that thank nature for a good crop. Many are also religious festivals.',
      insight: {
        title: 'What are harvest festivals?',
        text: 'Harvest festivals are celebrated when crops like rice, wheat or sugarcane are ready to be cut. Farmers thank nature, the Sun and the land for a good crop. Many harvest festivals are also religious festivals.'
      },
      festivals: [
        {
          name: 'Makar Sankranti', picture: 'makar-sankranti', earlyParts: [2, 3], lastPart: 1,
          clues: [
            'This festival is celebrated in January to mark the arrival of longer days.',
            'People prepare sweets using sesame seeds and jaggery.',
            'Colourful kites fill the sky during this festival.'
          ]
        },
        {
          name: 'Pongal', picture: 'pongal', earlyParts: [2, 3], lastPart: 0,
          clues: [
            'This harvest festival is celebrated with joy in Tamil Nadu.',
            'Cows and bulls are decorated and honoured.',
            'A special dish of rice, milk and jaggery is cooked until it boils over.'
          ]
        },
        {
          name: 'Lohri', picture: 'lohri',
          clues: [
            'This winter harvest festival is celebrated mainly in Punjab and nearby regions.',
            'Families gather around a bonfire, singing and dancing.',
            'People offer popcorn, peanuts and rewri to the bonfire.'
          ]
        },
        {
          name: 'Baisakhi', picture: 'baisakhi',
          clues: [
            'Farmers celebrate this festival when the wheat crop is ready for harvesting.',
            'It is celebrated with great enthusiasm in Punjab.',
            'People perform lively folk dances such as Bhangra and Giddha.'
          ]
        },
        {
          name: 'Onam', picture: 'onam',
          clues: [
            'This harvest festival is celebrated in Kerala.',
            'People enjoy grand feasts and watch exciting snake boat races.',
            'Beautiful flower carpets called pookalam are made outside homes.'
          ]
        },
        {
          name: 'Bihu (Magh Bihu)', picture: 'bihu',
          clues: [
            'This harvest festival is celebrated in Assam in the month of January.',
            'People enjoy traditional rice cakes called pitha.',
            'A bonfire called Meji is lit as part of the celebrations.'
          ]
        },
        {
          name: 'Nuakhai', picture: 'nuakhai',
          clues: [
            'This harvest festival is celebrated mainly in western Odisha.',
            'Families come together to welcome the new harvest.',
            'People first offer and then eat rice from the newly harvested crop.'
          ]
        }
      ]
    }
  }
};
