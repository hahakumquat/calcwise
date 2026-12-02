import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'stockpile-days-of-supply',
  title: 'Storm Prep Days of Supply Calculator',
  category: 'everyday',
  description: 'Find how many days your water, food and fuel will last for your household, and which item runs out first, using your own daily usage rates.',
  keywords: ['days of supply calculator', 'how many days will my supplies last', 'storm prep calculator', 'power outage supplies', 'emergency supply days'],
  updated: '2026-12-02',
  inputs: [
    { id: 'people', label: 'People', type: 'number', default: 4, min: 1, max: 100, step: 1, info: 'Number of people in the household.' },
    { id: 'waterHave', label: 'Water on hand', type: 'number', suffix: 'gal', default: 24, min: 0, max: 100000, step: 1, info: 'Total drinking water stored.' },
    { id: 'waterRate', label: 'Water per person per day', type: 'number', suffix: 'gal', default: 1, min: 0.01, max: 100, step: 0.25, info: 'Your own daily rate per person.' },
    { id: 'foodHave', label: 'Food on hand', type: 'number', suffix: 'kcal', default: 60000, min: 0, max: 100000000, step: 1000, info: 'Total calories in the food you have stored.' },
    { id: 'foodRate', label: 'Food per person per day', type: 'number', suffix: 'kcal', default: 2000, min: 1, max: 20000, step: 100, info: 'Your own daily calories per person.' },
    { id: 'fuelHave', label: 'Fuel canisters on hand', type: 'number', default: 3, min: 0, max: 10000, step: 1, info: 'Cooking fuel canisters for the household.' },
    { id: 'fuelRate', label: 'Canisters used per day', type: 'number', default: 0.25, min: 0.01, max: 100, step: 0.05, info: 'Canisters the household uses per day in total.' },
  ],
  outputs: [
    { id: 'lasts', label: 'Supplies last', format: 'number', precision: 1, suffix: 'days', primary: true, info: 'The smallest of the water, food and fuel days.' },
    { id: 'limiting', label: 'Runs out first', format: 'text', info: 'The item with the fewest days of supply.' },
    { id: 'water', label: 'Water lasts', format: 'number', precision: 1, suffix: 'days', info: 'Water on hand ÷ (people × rate).' },
    { id: 'food', label: 'Food lasts', format: 'number', precision: 1, suffix: 'days', info: 'Food on hand ÷ (people × rate).' },
    { id: 'fuel', label: 'Fuel lasts', format: 'number', precision: 1, suffix: 'days', info: 'Canisters on hand ÷ canisters per day.' },
  ],
  compute: (v) => {
    const n = num(v.people), w = num(v.waterHave), wr = num(v.waterRate), f = num(v.foodHave), fr = num(v.foodRate), u = num(v.fuelHave), ur = num(v.fuelRate);
    if ([n, w, wr, f, fr, u, ur].some((x) => x === null)) return { lasts: null };
    if (n! < 1 || w! < 0 || f! < 0 || u! < 0 || wr! <= 0 || fr! <= 0 || ur! <= 0) return { lasts: null, error: 'Enter at least 1 person, daily rates above 0, and amounts on hand of 0 or more.' };
    const water = w! / (n! * wr!);
    const food = f! / (n! * fr!);
    const fuel = u! / ur!;
    const items = [{ name: 'Water', d: water }, { name: 'Food', d: food }, { name: 'Fuel', d: fuel }];
    const min = items.reduce((a, b) => (b.d < a.d ? b : a));
    const lasts = min.d;
    return {
      lasts, limiting: min.name, water, food, fuel,
      tone: lasts >= 7 ? 'good' : lasts >= 3 ? 'ok' : 'warn',
      badge: `${min.name} runs out first`,
      note: `Your supplies last ${fmt(+lasts.toFixed(1))} days, limited by ${min.name.toLowerCase()}. Rates are your own estimates, not safety guidance.`,
      chart: {
        type: 'bar',
        title: 'Days of supply by item',
        categories: ['Water', 'Food', 'Fuel'],
        series: [{ name: 'Days', values: [+water.toFixed(1), +food.toFixed(1), +fuel.toFixed(1)] }],
        format: { format: 'number', suffix: 'days' },
        highlight: items.indexOf(min),
      },
      steps: [
        `Water = ${fmt(w!)} ÷ (${fmt(n!)} × ${fmt(wr!)}) = ${fmt(+water.toFixed(1))} days`,
        `Food = ${fmt(f!)} ÷ (${fmt(n!)} × ${fmt(fr!)}) = ${fmt(+food.toFixed(1))} days`,
        `Fuel = ${fmt(u!)} ÷ ${fmt(ur!)} = ${fmt(+fuel.toFixed(1))} days`,
        `Lasts = the smallest = ${fmt(+lasts.toFixed(1))} days (${min.name.toLowerCase()})`,
      ],
    };
  },
  content: {
    formula: ['Days for water or food = amount on hand ÷ (people × daily rate)', 'Days of fuel = canisters on hand ÷ canisters per day', 'Supplies last = the smallest of the three'],
    body: [
      'Before a winter storm or a long power outage, it helps to know which supply will run out first. Enter what you have and how much each person uses per day, and the calculator gives days of water, food and fuel.',
      'The whole stockpile only lasts as long as its weakest item, so the result is the minimum and the limiting item is named. Top up that one first.',
      'All daily rates are your own inputs and this is a planning aid, not health or safety advice. Everything runs in your browser. See also the freezer power outage food and generator size calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How long does 24 gallons of water last for 4 people?', a: 'At 1 gallon per person per day, 24 ÷ (4 × 1) = 6.0 days.' },
      { q: 'How long does 60,000 kcal of food last?', a: 'At 2,000 kcal per person per day for 4 people, 60,000 ÷ 8,000 = 7.5 days.' },
      { q: 'How long do 3 fuel canisters last?', a: 'At 0.25 canisters per day for the household, 3 ÷ 0.25 = 12.0 days.' },
      { q: 'So how long do the supplies last?', a: 'The smallest of the three is 6.0 days, so water is the limiting item in this example.' },
    ],
    sources: [],
  },
  related: ['freezer-power-outage-food', 'generator-size', 'water-intake'],
  examples: [
    // water 24/(4*1) = 6; food 60000/(4*2000) = 7.5; fuel 3/.25 = 12; min 6 water
    { values: { people: 4, waterHave: 24, waterRate: 1, foodHave: 60000, foodRate: 2000, fuelHave: 3, fuelRate: 0.25 }, expect: { lasts: 6, limiting: 'Water', water: 6, food: 7.5, fuel: 12 }, tolerance: 1e-6 },
    // water 20/(2*.5) = 20; food 20000/(2*2000) = 5; fuel 4/.5 = 8; min 5 food
    { values: { people: 2, waterHave: 20, waterRate: 0.5, foodHave: 20000, foodRate: 2000, fuelHave: 4, fuelRate: 0.5 }, expect: { lasts: 5, limiting: 'Food', water: 20, food: 5, fuel: 8 }, tolerance: 1e-6 },
  ],
});
