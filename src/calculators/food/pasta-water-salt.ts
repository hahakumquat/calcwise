import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const QT_PER_L = 1.05669;
const G_PER_TSP = 6; // fine table salt

export default defineCalculator({
  slug: 'pasta-water-salt',
  title: 'Pasta Water and Salt Calculator',
  category: 'food',
  description: 'Find how much water and salt to use for your dry pasta, in litres, quarts, grams and teaspoons, plus the smallest pot that will not boil over.',
  keywords: ['how much water for pasta', 'how much salt for pasta water', 'pasta water calculator', 'salt per litre pasta', 'pasta pot size', 'salting pasta water'],
  updated: '2026-12-11',
  inputs: [
    { id: 'pasta', label: 'Dry pasta', type: 'number', default: 500, min: 1, step: 50, suffix: 'g', info: 'Dry weight in grams, measured before cooking. A 1 lb box is 454 g.' },
    { id: 'lPer100', label: 'Water per 100 g of pasta', type: 'number', default: 1, min: 0.5, max: 2, step: 0.1, suffix: 'L', help: '1 L per 100 g is the usual rule. Less works if you stir.', info: 'Litres of water for each 100 g of dry pasta. Range 0.5 to 2.' },
    { id: 'gPerL', label: 'Salt per litre of water', type: 'number', default: 10, min: 0, max: 20, step: 1, suffix: 'g', help: '10 g per litre is a common starting point. Lower it to taste.', info: 'Grams of salt per litre of water. Range 0 to 20. 10 g per litre is about 1% salt.' },
  ],
  outputs: [
    { id: 'water', label: 'Water', format: 'number', precision: 2, suffix: 'L', primary: true, info: 'Dry pasta ÷ 100 × litres per 100 g.' },
    { id: 'quarts', label: 'Water (US quarts)', format: 'number', precision: 2, suffix: 'qt', info: 'Litres × 1.05669.' },
    { id: 'salt', label: 'Salt', format: 'number', precision: 1, suffix: 'g', info: 'Water in litres × grams of salt per litre. Weigh it, because flakes and grains differ in volume.' },
    { id: 'tsp', label: 'Salt (teaspoons of table salt)', format: 'number', precision: 2, suffix: 'tsp', help: 'Fine table salt only. Kosher flakes weigh less per teaspoon.', info: 'Salt grams ÷ 6, which fits fine table salt at about 6 g per level teaspoon. Coarse or flaky salt is lighter by volume, so use the grams figure.' },
    { id: 'pot', label: 'Minimum pot size', format: 'number', precision: 2, suffix: 'L', info: 'Water × 1.5, leaving a third of the pot empty so the water does not boil over.' },
  ],
  compute: (v) => {
    const pasta = num(v.pasta), l = num(v.lPer100), s = num(v.gPerL);
    if (pasta === null || l === null || s === null || pasta <= 0 || l < 0.5 || l > 2 || s < 0 || s > 20) return { water: null };
    const water = (pasta / 100) * l;
    const salt = water * s;
    const pot = water * 1.5;
    return {
      water,
      quarts: water * QT_PER_L,
      salt,
      tsp: salt / G_PER_TSP,
      pot,
      tone: 'good',
      badge: `${pot.toFixed(1).replace(/\.0$/, '')} L pot or bigger`,
      note: 'Teaspoon figure is for fine table salt. If you use kosher flakes, weigh the grams instead.',
      chart: {
        type: 'bar',
        title: 'Litres: water vs minimum pot',
        categories: ['Water', 'Min. pot'],
        series: [{ name: 'Litres', values: [water, pot] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Water = ${pasta} ÷ 100 × ${l} = ${water.toFixed(2)} L`,
        `Salt = ${water.toFixed(2)} × ${s} = ${salt.toFixed(1)} g, which is ${(salt / G_PER_TSP).toFixed(2)} tsp of table salt`,
        `Pot = ${water.toFixed(2)} × 1.5 = ${pot.toFixed(2)} L`,
      ],
    };
  },
  content: {
    formula: ['Water (L) = dry pasta (g) ÷ 100 × litres per 100 g', 'Salt (g) = water (L) × grams per litre', 'Salt (tsp) = salt (g) ÷ 6', 'Pot (L) = water × 1.5'],
    body: [
      'A common rule is 1 litre of water per 100 g of dry pasta and 10 g of salt per litre. For a 500 g box that is 5 litres of water (5.28 US quarts) and 50 g of salt, which is about 8.3 teaspoons of fine table salt.',
      'The pot needs room above the water. This calculator asks for a pot 1.5 times the water volume, so 5 litres of water wants a pot of at least 7.5 litres.',
      'Use grams where you can. A teaspoon of fine table salt weighs about 6 g, but coarse or flaky kosher salt weighs noticeably less, so the teaspoon figure only fits table salt. This tool does not estimate sodium in the finished pasta.',
      'For how much pasta to cook per person, use the dry pasta portion calculator.',
    ],
    faq: [
      { q: 'Does salted water boil sooner?', a: 'No. The amount of salt used for cooking has a negligible effect on boiling time. Salt is there for flavour.' },
      { q: 'Do I need 1 litre of water per 100 g?', a: 'It is a common rule and the default here. Less water works if you stir often, and you can set 0.5 to 2 litres per 100 g.' },
      { q: 'Is 10 g of salt per litre too salty?', a: 'It is about 1% salt and a common starting point, but taste decides. Lower it if you find it too salty.' },
      { q: 'Does oil in the water help?', a: 'No. It does not stop pasta sticking; stirring in the first minutes does.' },
      { q: 'How much salt for 500 g of pasta?', a: 'With 1 litre per 100 g and 10 g per litre, 5 litres of water and 50 g of salt, about 8.3 teaspoons of table salt.' },
    ],
  },
  related: ['dry-pasta-portions', 'stock-pot-servings', 'boiling-point-altitude', 'brine-calculator'],
  examples: [
    // water 500/100 x 1 = 5; quarts 5 x 1.05669 = 5.28345; salt 50; tsp 50/6 = 8.3333; pot 7.5
    { values: { pasta: 500, lPer100: 1, gPerL: 10 }, expect: { water: 5, quarts: 5.28345, salt: 50, tsp: 8.333333, pot: 7.5 }, tolerance: 1e-5 },
    // water 2.5; salt 25; tsp 4.1667; pot 3.75
    { values: { pasta: 250, lPer100: 1, gPerL: 10 }, expect: { water: 2.5, salt: 25, tsp: 4.166667, pot: 3.75 }, tolerance: 1e-5 },
    // water 10; salt 100; tsp 16.6667; pot 15
    { values: { pasta: 1000, lPer100: 1, gPerL: 10 }, expect: { water: 10, salt: 100, tsp: 16.666667, pot: 15 }, tolerance: 1e-5 },
  ],
});
