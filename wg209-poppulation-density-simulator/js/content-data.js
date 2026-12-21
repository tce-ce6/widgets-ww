window.WG209_DATA = {
  initialSpeciesName: 'house sparrows',
  species: [
    { name: 'humans', place: 'a small town', N: 1000 },
    { name: 'Bengal tigers', place: 'a reserve', N: 40 },
    { name: 'Asian elephants', place: 'a sanctuary', N: 25 },
    { name: 'spotted deer (chital)', place: 'a forest range', N: 150 },
    { name: 'Indian gaur', place: 'a forest range', N: 60 },
    { name: 'blackbuck', place: 'a grassland', N: 200 },
    { name: 'nilgai', place: 'a grassland', N: 120 },
    { name: 'house sparrows', place: 'a neighbourhood', N: 300 },
    { name: 'Indian peafowl', place: 'a district', N: 90 },
    { name: 'sarus cranes', place: 'a wetland', N: 35 },
    { name: 'greater flamingos', place: 'a wetland', N: 500 },
    { name: 'rohu fish', place: 'a pond', N: 200 },
    { name: 'catla fish', place: 'a lake', N: 250 },
    { name: 'olive ridley turtles', place: 'a nesting beach', prep: 'on', N: 70 },
    { name: 'gharials', place: 'a river stretch', N: 45 },
    { name: 'Indian rock pythons', place: 'a forest range', N: 30 },
    { name: 'monarch butterflies', place: 'a meadow', N: 400 },
    { name: 'honeybee colonies', place: 'an apiary', N: 80 },
    { name: 'fruit flies (Drosophila)', place: 'a lab culture', N: 500 },
    { name: 'Indian bullfrogs', place: 'a pond', N: 150 },
    { name: 'rhesus macaques', place: 'a forest patch', N: 100 },
    { name: 'Indian flying foxes', place: 'a roost', N: 350 }
  ],
  insights: [
    '<strong>Population density (N)</strong> is the size of a population — the number of individuals of a species living in a given area at a given time.',
    '<strong>Natality (B)</strong> is the number of births added to the population during a given period.',
    '<strong>Immigration (I)</strong> is the number of individuals of the same species that enter the habitat from elsewhere during that period.',
    '<strong>Mortality (D)</strong> is the number of deaths in the population during that period.',
    '<strong>Emigration (E)</strong> is the number of individuals that leave the habitat for elsewhere during that period.',
    'The population balance equation: <strong>N<sub>(t+1)</sub> = N<sub>(t)</sub> + [(B + I) − (D + E)]</strong>.',
    '<strong>Growth</strong>: if (B + I) is greater than (D + E), the population grows.',
    '<strong>Shrinkage or stability</strong>: if (B + I) is less than (D + E), the population shrinks; if they are equal, it stays stable.'
  ],
  errorTooManyRemoved:
    'Mortality and Emigration can\u2019t remove more animals than the population has. Lower D and/or E.'
};
