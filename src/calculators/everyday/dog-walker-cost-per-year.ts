import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'dog-walker-cost-per-year',
  title: 'Dog Walker Cost Per Year Calculator',
  category: 'everyday',
  description: 'Work out what a dog walker costs per year and per month with tip included, and what each hour of your time it frees up costs you.',
  keywords: ['dog walker cost per year', 'how much does a dog walker cost', 'is a dog walker worth it', 'dog walking cost per month'],
  updated: '2026-12-04',
  inputs: [
    { id: 'price', label: 'Price per walk', type: 'number', prefix: '$', default: 25, min: 0, step: 1, info: 'The quoted price for one walk, before any tip.' },
    { id: 'tip', label: 'Tip', type: 'number', default: 15, min: 0, step: 1, suffix: '%', info: 'Tip as a percent of the price.' },
    { id: 'walks', label: 'Walks per week', type: 'number', default: 5, min: 0, step: 1, info: 'How many walks you book each week.' },
    { id: 'weeks', label: 'Weeks per year', type: 'number', default: 50, min: 1, max: 52, step: 1, info: 'Subtract weeks you are home or away and skip it.' },
    { id: 'minutes', label: 'Minutes of your time saved per walk', type: 'number', default: 30, min: 1, step: 5, info: 'Time you would spend walking the dog yourself.' },
  ],
  outputs: [
    { id: 'perYear', label: 'Cost per year', format: 'currency', primary: true, info: 'Walks per year × cost per walk.' },
    { id: 'perMonth', label: 'Cost per month', format: 'currency', info: 'Cost per year ÷ 12.' },
    { id: 'perWalk', label: 'Cost per walk with tip', format: 'currency', info: 'Price × (1 + tip).' },
    { id: 'hours', label: 'Hours freed per year', format: 'number', precision: 1, suffix: 'hours', info: 'Walks × minutes ÷ 60.' },
    { id: 'perHour', label: 'Cost per hour freed', format: 'currency', info: 'Cost per year ÷ hours freed.' },
  ],
  compute: (v) => {
    const p = num(v.price), t = num(v.tip), w = num(v.walks), k = num(v.weeks), m = num(v.minutes);
    if ([p, t, w, k, m].some((x) => x === null)) return { perYear: null };
    const P = p as number, T = t as number, W = w as number, K = k as number, M = m as number;
    if (P < 0 || T < 0 || W < 0 || K < 0 || M <= 0) return { perYear: null, error: 'Minutes saved must be above zero and other values cannot be negative.' };
    const perWalk = P * (1 + T / 100);
    const count = W * K;
    const perYear = count * perWalk;
    const hours = (count * M) / 60;
    if (hours === 0) return { perYear: null, error: 'Enter at least one walk per week.' };
    const perHour = perYear / hours;
    return {
      perYear, perMonth: perYear / 12, perWalk, hours, perHour,
      tone: 'good',
      chart: { type: 'bar' as const, title: 'Cost per year by walks per week', categories: ['3', '5', '7'], series: [{ name: 'Per year', values: [3, 5, 7].map((x) => x * K * perWalk) }], format: { format: 'currency' as const } },
      badge: `$${fmt(perHour)} for each hour freed`,
      note: 'Compare this with what an hour of your time is worth to you. It is a yardstick, not a verdict.',
      steps: [
        `Per walk = $${fmt(P)} × (1 + ${fmt(T, 0)}%) = $${fmt(perWalk)}`,
        `Walks per year = ${fmt(W, 0)} × ${fmt(K, 0)} = ${fmt(count, 0)}`,
        `Per year = ${fmt(count, 0)} × $${fmt(perWalk)} = $${fmt(perYear)}`,
        `Per hour = $${fmt(perYear)} ÷ ${fmt(hours, 1)} hours = $${fmt(perHour)}`,
      ],
    };
  },
  content: {
    formula: ['Cost per walk = price × (1 + tip %)', 'Cost per year = walks per week × weeks × cost per walk', 'Cost per hour freed = cost per year ÷ (walks × minutes ÷ 60)'],
    body: [
      'A dog walker feels cheap one walk at a time and large once it is a yearly total. This calculator shows both, plus the price of each hour it gives back to you.',
      'Whether it is worth it depends on how you value your time and your dog\'s routine. The number is a yardstick, not a verdict.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a dog walker cost per year?', a: 'With the defaults, $25 plus a 15% tip is $28.75 a walk, and 250 walks cost $7,187.50 a year.' },
      { q: 'How much is that per month?', a: '$7,187.50 ÷ 12 = $598.96 a month.' },
      { q: 'What is the cost per hour of my time?', a: '250 walks × 30 minutes = 125 hours, so $7,187.50 ÷ 125 = $57.50 per hour freed.' },
      { q: 'Can I change the prices?', a: 'Yes. Every price, tip and count is an input, so use your own quote.' },
    ],
  },
  related: ['pet-lifetime-cost', 'pet-boarding-vs-sitter', 'diy-vs-hire', 'real-hourly-wage'],
  examples: [
    // walk 25*1.15=28.75; walks 250; year 7187.5; month 598.9583; hours 125; per hour 57.5
    { values: { price: 25, tip: 15, walks: 5, weeks: 50, minutes: 30 }, expect: { perWalk: 28.75, perYear: 7187.5, perMonth: 598.9583, hours: 125, perHour: 57.5 }, tolerance: 1e-3 },
  ],
});
