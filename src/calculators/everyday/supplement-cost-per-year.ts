import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'supplement-cost-per-year',
  title: 'Vitamin and Supplement Cost Per Year',
  category: 'everyday',
  description: 'Work out what your daily vitamins and supplements really cost per day, month and year, and how many days one bottle lasts.',
  keywords: ['vitamin cost per year', 'supplement cost per day', 'how much do my supplements cost', 'how long does a bottle of vitamins last', 'daily vitamin cost'],
  updated: '2026-12-04',
  inputs: [
    { id: 'price', label: 'Price per bottle', type: 'number', prefix: '$', default: 18, min: 0, step: 1, info: 'What you pay for one bottle, after any discount.' },
    { id: 'count', label: 'Pills in a bottle', type: 'number', default: 120, min: 1, step: 1, info: 'Capsules, tablets or gummies per bottle.' },
    { id: 'perDay', label: 'Pills you take a day', type: 'number', default: 2, min: 0, step: 1, info: 'Per product, per day.' },
    { id: 'products', label: 'Products like this', type: 'number', default: 3, min: 1, step: 1, info: 'How many supplements cost about the same and are taken the same way.' },
  ],
  outputs: [
    { id: 'year', label: 'Cost per year', format: 'currency', primary: true, info: 'Cost per day × 365.' },
    { id: 'day', label: 'Cost per day', format: 'currency', info: 'Price ÷ pills in bottle × pills a day × products.' },
    { id: 'month', label: 'Cost per month', format: 'currency', info: 'Cost per year ÷ 12.' },
    { id: 'perPill', label: 'Cost per pill', format: 'currency', info: 'Price ÷ pills in bottle.' },
    { id: 'lasts', label: 'Days one bottle lasts', format: 'number', info: 'Pills in bottle ÷ pills a day. Blank if you take none.' },
  ],
  compute: (v) => {
    const p = num(v.price), c = num(v.count), d = num(v.perDay), n = num(v.products);
    if ([p, c, d, n].some((x) => x === null)) return { year: null };
    const P = p as number, C = c as number, D = d as number, N = n as number;
    if (P < 0 || D < 0) return { year: null, error: 'Enter a price and pills a day of zero or more.' };
    if (C <= 0 || N <= 0) return { year: null, error: 'Pills in a bottle and number of products must be more than 0.' };
    const perPill = P / C;
    const day = perPill * D * N;
    const year = day * 365;
    const lasts = D > 0 ? C / D : null;
    return {
      year, day, month: year / 12, perPill, lasts,
      badge: `$${fmt(year)} a year`,
      chart: { type: 'bar' as const, title: 'What the habit costs', categories: ['Per day', 'Per month'], series: [{ name: 'Cost', values: [+day.toFixed(2), +(year / 12).toFixed(2)] }], format: { format: 'currency' as const } },
      note: 'This is cost only, not advice on whether you need a supplement. Ask a doctor or pharmacist about that.',
      steps: [
        `Per pill = $${fmt(P)} ÷ ${fmt(C, 0)} = $${fmt(perPill, 3)}`,
        `Per day = $${fmt(perPill, 3)} × ${fmt(D, 1)} pills × ${fmt(N, 0)} products = $${fmt(day)}`,
        `Per year = $${fmt(day)} × 365 = $${fmt(year)}`,
        lasts === null ? 'You take none a day, so a bottle never runs out' : `One bottle lasts ${fmt(C, 0)} ÷ ${fmt(D, 1)} = ${fmt(lasts, 1)} days`,
      ],
    };
  },
  content: {
    formula: [
      'Cost per pill = bottle price ÷ pills in the bottle',
      'Cost per day = cost per pill × pills a day × number of products',
      'Cost per year = cost per day × 365',
      'Days a bottle lasts = pills in the bottle ÷ pills a day',
    ],
    body: [
      'Supplements feel cheap one bottle at a time, but they renew on repeat. This calculator turns a shelf price into a daily and yearly cost so you can see the habit as a whole.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much do vitamins cost per year?', a: 'With the defaults, an $18 bottle of 120 pills at 2 a day for 3 similar products costs $0.15 per pill, $0.90 a day and $328.50 a year.' },
      { q: 'How long does a bottle of vitamins last?', a: 'Pills in the bottle ÷ pills a day. With the defaults, 120 ÷ 2 = 60 days.' },
      { q: 'Is a bigger bottle cheaper?', a: 'Often, but compare cost per pill, not bottle price. Run both bottles through this calculator and check that you will finish a bigger one before it expires.' },
    ],
  },
  related: ['protein-cost', 'cost-per-wear', 'pillow-cost-per-night', 'snack-habit-cost-per-year'],
  examples: [
    // perPill 0.15; day 0.9; year 328.5; month 27.375; lasts 60
    { values: { price: 18, count: 120, perDay: 2, products: 3 }, expect: { perPill: 0.15, day: 0.9, year: 328.5, month: 27.375, lasts: 60 }, tolerance: 1e-6 },
    // perPill 1/3; day 1/3; year 121.6667; lasts 90
    { values: { price: 30, count: 90, perDay: 1, products: 1 }, expect: { perPill: 30 / 90, day: 30 / 90, year: (30 / 90) * 365, lasts: 90 }, tolerance: 1e-6 },
  ],
});
