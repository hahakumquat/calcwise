import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'coffee-cost-per-cup',
  title: 'Coffee Cost Per Cup at Home Calculator',
  category: 'food',
  description: 'What does a cup of coffee at home really cost? Enter bag price, grams per cup and extras to see cost per cup and your yearly saving against the cafe.',
  keywords: ['cost per cup of coffee at home', 'home coffee vs cafe savings', 'coffee bag price per cup', 'how much does homemade coffee cost', 'coffee cost calculator'],
  updated: '2026-11-30',
  inputs: [
    { id: 'bagPrice', label: 'Bag price', type: 'number', prefix: '$', default: 14, min: 0, step: 0.5, info: 'Price of one bag of beans or grounds.' },
    { id: 'bagGrams', label: 'Bag size', type: 'number', suffix: 'g', default: 340, min: 1, step: 10, info: 'A 12 oz bag is about 340 g.' },
    { id: 'gramsCup', label: 'Coffee per cup', type: 'number', suffix: 'g', default: 18, min: 1, step: 0.5, info: 'Grams of coffee you use per cup. Weigh a typical dose.' },
    { id: 'extras', label: 'Extras per cup', type: 'number', prefix: '$', default: 0.25, min: 0, step: 0.05, info: 'Milk, sugar, syrup and filters per cup.' },
    { id: 'cafe', label: 'Cafe price per cup', type: 'number', prefix: '$', default: 4.75, min: 0, step: 0.25, info: 'What the equivalent drink costs at a cafe.' },
    { id: 'cups', label: 'Cups per week', type: 'number', default: 7, min: 0, step: 1, info: 'How many cups you would otherwise buy.' },
  ],
  outputs: [
    { id: 'cupCost', label: 'Home cost per cup', format: 'currency', primary: true, info: 'Bag price ÷ bag grams × grams per cup + extras.' },
    { id: 'saveCup', label: 'Saving per cup', format: 'currency', info: 'Cafe price − home cost per cup.' },
    { id: 'saveWeek', label: 'Saving per week', format: 'currency', info: 'Saving per cup × cups per week.' },
    { id: 'saveYear', label: 'Saving per year', format: 'currency', info: 'Saving per week × 52.' },
  ],
  compute: (v) => {
    const bp = num(v.bagPrice), bg = num(v.bagGrams), gc = num(v.gramsCup), ex = num(v.extras), cafe = num(v.cafe), cups = num(v.cups);
    if ([bp, bg, gc, ex, cafe, cups].some((x) => x === null)) return { cupCost: null };
    if (bp! < 0 || bg! <= 0 || gc! <= 0 || ex! < 0 || cafe! < 0 || cups! < 0) return { cupCost: null, error: 'Enter a bag size and dose above 0, and prices of 0 or more.' };
    const cupCost = (bp! / bg!) * gc! + ex!;
    const saveCup = cafe! - cupCost;
    const saveWeek = saveCup * cups!;
    const saveYear = saveWeek * 52;
    const cafeYear = cafe! * cups! * 52;
    const homeYear = cupCost * cups! * 52;
    return {
      cupCost,
      saveCup,
      saveWeek,
      saveYear,
      tone: saveCup >= 0 ? 'good' : 'warn',
      badge: saveCup >= 0 ? `Saves $${fmt(+saveYear.toFixed(2))} a year` : `Costs $${fmt(+(-saveYear).toFixed(2))} more a year`,
      chart: {
        type: 'bar',
        title: 'Coffee cost per year',
        categories: ['Cafe', 'Home'],
        series: [{ name: 'Dollars', values: [+cafeYear.toFixed(2), +homeYear.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Beans per cup = $${fmt(bp!)} ÷ ${fmt(bg!)} g × ${fmt(gc!)} g = $${fmt(+((bp! / bg!) * gc!).toFixed(4))}`,
        `Home cost per cup = $${fmt(+((bp! / bg!) * gc!).toFixed(4))} + $${fmt(ex!)} extras = $${fmt(+cupCost.toFixed(4))}`,
        `Saving per cup = $${fmt(cafe!)} − $${fmt(+cupCost.toFixed(4))} = $${fmt(+saveCup.toFixed(4))}`,
        `Saving per week = $${fmt(+saveCup.toFixed(4))} × ${fmt(cups!)} = $${fmt(+saveWeek.toFixed(2))}`,
        `Saving per year = $${fmt(+saveWeek.toFixed(2))} × 52 = $${fmt(+saveYear.toFixed(2))}`,
      ],
      note: 'This leaves out the cost of the machine, grinder and your time. Spread over a few years they usually add only a few cents per cup.',
    };
  },
  content: {
    formula: [
      'Home cost per cup = bag price ÷ bag grams × grams per cup + extras',
      'Saving per cup = cafe price − home cost per cup',
      'Saving per week = saving per cup × cups per week',
      'Saving per year = saving per week × 52',
    ],
    body: [
      'Home coffee is cheap per cup because the beans are a small part of the price at a cafe. Divide the bag price by the grams in the bag, multiply by your dose, then add milk and sugar.',
      'Compare that with what the same drink costs at a cafe and multiply by how many cups you have each week. The result is the yearly gap, which is the number behind most latte factor arguments.',
      'Everything runs in your browser and nothing is stored. For the cafe habit itself see the latte factor calculator, and for brewing see the coffee ratio calculator.',
    ],
    sections: [],
    faq: [
      { q: 'What does a cup of home coffee cost with a $14 bag?', a: 'A 340 g bag at $14 costs about $0.041 a gram. At 18 g a cup that is $0.74, and with $0.25 of extras it is $0.99 a cup.' },
      { q: 'How much do I save against a $4.75 cafe cup?', a: 'You save about $3.76 a cup. At 7 cups a week that is $26.31 a week.' },
      { q: 'How much is that over a year?', a: 'About $1,368.21 a year. The cafe costs $1,729.00 and home coffee costs $360.79.' },
      { q: 'Does this include the coffee machine?', a: 'No. It counts beans and extras only. A grinder or machine adds a small cost per cup once spread over years of use.' },
    ],
    sources: [],
  },
  related: ['latte-factor', 'coffee-ratio', 'recipe-cost', 'coffee-pod-vs-beans', 'tea-cost-per-cup'],
  examples: [
    // 14/340*18 = 0.741176; +0.25 = 0.991176; 4.75-0.991176 = 3.758824; *7 = 26.311765; *52 = 1368.211765
    { values: { bagPrice: 14, bagGrams: 340, gramsCup: 18, extras: 0.25, cafe: 4.75, cups: 7 }, expect: { cupCost: 0.991176, saveCup: 3.758824, saveWeek: 26.311765, saveYear: 1368.211765 }, tolerance: 1e-4 },
    // 20/500*20 = 0.8; +0 = 0.8; 4-0.8 = 3.2; *5 = 16; *52 = 832
    { values: { bagPrice: 20, bagGrams: 500, gramsCup: 20, extras: 0, cafe: 4, cups: 5 }, expect: { cupCost: 0.8, saveCup: 3.2, saveWeek: 16, saveYear: 832 }, tolerance: 1e-6 },
  ],
});
