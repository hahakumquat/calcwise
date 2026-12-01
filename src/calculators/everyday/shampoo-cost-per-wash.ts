import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'shampoo-cost-per-wash',
  title: 'Shampoo Cost Per Wash Calculator',
  category: 'everyday',
  description: 'Work out shampoo cost per wash, how many days a bottle lasts and what a year of hair washing costs. Works for conditioner and body wash too.',
  keywords: ['shampoo cost per wash', 'how long should a bottle of shampoo last', 'shampoo cost per year', 'conditioner cost per use', 'body wash cost per wash'],
  updated: '2026-12-01',
  inputs: [
    { id: 'price', label: 'Bottle price', type: 'number', prefix: '$', default: 12, min: 0, step: 0.5, info: 'What the bottle costs.' },
    { id: 'size', label: 'Bottle size', type: 'number', suffix: 'ml', default: 400, min: 1, step: 10, info: 'The volume printed on the bottle, in millilitres.' },
    { id: 'perWash', label: 'Amount used per wash', type: 'number', suffix: 'ml', default: 10, min: 0.5, step: 0.5, info: 'Your own estimate. A coin-sized dollop is often around 5 to 10 ml.' },
    { id: 'perWeek', label: 'Washes a week', type: 'number', default: 3, min: 0.5, step: 0.5, info: 'How often you use the product each week.' },
  ],
  outputs: [
    { id: 'perCost', label: 'Cost per wash', format: 'currency', primary: true, precision: 2, info: 'Bottle price ÷ washes per bottle.' },
    { id: 'washes', label: 'Washes per bottle', format: 'number', precision: 1, info: 'Bottle size ÷ amount used per wash.' },
    { id: 'days', label: 'A bottle lasts', format: 'number', precision: 1, suffix: 'days', info: 'Washes per bottle ÷ washes a week × 7.' },
    { id: 'bottles', label: 'Bottles a year', format: 'number', precision: 1, info: 'Washes a week × 52 ÷ washes per bottle.' },
    { id: 'yearCost', label: 'Cost a year', format: 'currency', info: 'Bottles a year × bottle price.' },
  ],
  compute: (v) => {
    const p = num(v.price), s = num(v.size), w = num(v.perWash), k = num(v.perWeek);
    if ([p, s, w, k].some((x) => x === null)) return { perCost: null };
    if (p! < 0 || s! <= 0 || w! <= 0 || k! <= 0) {
      return { perCost: null, error: 'Enter a bottle size, amount per wash and washes a week above 0, and a price of 0 or more.' };
    }
    const washes = s! / w!;
    const perCost = p! / washes;
    const days = (washes / k!) * 7;
    const bottles = (k! * 52) / washes;
    const yearCost = bottles * p!;
    return {
      perCost,
      washes,
      days,
      bottles,
      yearCost,
      tone: 'ok',
      badge: `Lasts about ${fmt(Math.round(days))} days`,
      chart: {
        type: 'bar',
        title: 'Cost over time',
        categories: ['One wash', 'One bottle', 'One year'],
        series: [{ name: 'Dollars', values: [+perCost.toFixed(2), +p!.toFixed(2), +yearCost.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Washes per bottle = ${fmt(s!)} ml ÷ ${fmt(w!)} ml = ${fmt(+washes.toFixed(1))}`,
        `Cost per wash = $${fmt(p!)} ÷ ${fmt(+washes.toFixed(1))} = $${fmt(+perCost.toFixed(2))}`,
        `Days a bottle lasts = ${fmt(+washes.toFixed(1))} ÷ ${fmt(k!)} × 7 = ${fmt(+days.toFixed(1))}`,
        `Bottles a year = ${fmt(k!)} × 52 ÷ ${fmt(+washes.toFixed(1))} = ${fmt(+bottles.toFixed(1))}`,
        `Cost a year = ${fmt(+bottles.toFixed(1))} × $${fmt(p!)} = $${fmt(+yearCost.toFixed(2))}`,
      ],
      note: 'The amount per wash is your own estimate. Measure it once for a week or two to get a real number. The same sums work for conditioner, body wash or hand soap.',
    };
  },
  content: {
    formula: [
      'Washes per bottle = bottle size ÷ ml used per wash',
      'Cost per wash = bottle price ÷ washes per bottle',
      'Days a bottle lasts = washes per bottle ÷ washes a week × 7',
      'Bottles a year = washes a week × 52 ÷ washes per bottle',
      'Cost a year = bottles a year × bottle price',
    ],
    body: [
      'A bottle is only cheap or dear in relation to how long it lasts. This calculator turns the price and size into a cost per wash, then into days and a yearly cost.',
      'The unknown is how much you really use. Most people pour more than they think, so measure a few washes with a spoon or a marked cup before trusting the default.',
      'It works for any liquid you use in a steady amount, such as conditioner or body wash. Everything runs in your browser and nothing is stored. To compare bottle sizes by price, see the unit price calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many washes are in a 400 ml bottle?', a: '400 ml ÷ 10 ml is 40 washes.' },
      { q: 'What does one wash cost?', a: '$12 ÷ 40 washes is $0.30 a wash.' },
      { q: 'How long does the bottle last?', a: '40 washes ÷ 3 a week × 7 is about 93.3 days.' },
      { q: 'How many bottles do I use in a year?', a: '3 × 52 = 156 washes, divided by 40 is 3.9 bottles.' },
      { q: 'What does a year of washing cost?', a: '3.9 bottles × $12 is $46.80 a year.' },
    ],
    sources: [],
  },
  related: ['unit-price', 'cost-per-use', 'razor-cost-per-shave'],
  examples: [
    // 400/10=40; 12/40=.3; 40/3*7=93.33; 156/40=3.9; 3.9*12=46.8
    { values: { price: 12, size: 400, perWash: 10, perWeek: 3 }, expect: { washes: 40, perCost: 0.3, days: 93.33333333333333, bottles: 3.9, yearCost: 46.8 }, tolerance: 1e-6 },
    // 300/12=25; 9/25=.36; 25/4*7=43.75; 208/25=8.32; 8.32*9=74.88
    { values: { price: 9, size: 300, perWash: 12, perWeek: 4 }, expect: { washes: 25, perCost: 0.36, days: 43.75, bottles: 8.32, yearCost: 74.88 }, tolerance: 1e-6 },
  ],
});
