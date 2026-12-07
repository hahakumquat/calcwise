import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'sandwich-bread-loaves',
  title: 'Sandwich Bread Loaves Calculator',
  category: 'food',
  description: 'How many loaves for a sandwich party? Enter guests, sandwiches each and slices per loaf to get slices needed, loaves to buy and the cost per loaf.',
  keywords: ['how many loaves of bread for sandwiches', 'sandwich bread calculator', 'bread slices per loaf', 'sandwich party bread', 'loaves for a crowd'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 30, min: 1, step: 1, info: 'How many people will eat sandwiches.' },
    { id: 'each', label: 'Sandwiches per guest', type: 'number', default: 1.5, min: 0, step: 0.5, info: 'Average sandwiches each guest eats.' },
    { id: 'slices', label: 'Slices per sandwich', type: 'number', default: 2, min: 1, step: 1, info: 'Two for a regular sandwich, three for a club.' },
    { id: 'loaf', label: 'Usable slices per loaf', type: 'number', default: 20, min: 1, step: 1, info: 'Most loaves have 18 to 24 slices. End crusts are often not used, so count only the ones you will use.' },
    { id: 'price', label: 'Price per loaf', type: 'number', prefix: '$', default: 3.5, min: 0, step: 0.25, info: 'What one loaf costs at your shop.' },
  ],
  outputs: [
    { id: 'loaves', label: 'Loaves to buy', format: 'integer', primary: true, info: 'Slices needed ÷ slices per loaf, rounded up.' },
    { id: 'slicesNeeded', label: 'Slices needed', format: 'number', precision: 1, info: 'Guests × sandwiches × slices per sandwich.' },
    { id: 'cost', label: 'Cost', format: 'currency', info: 'Loaves × price per loaf.' },
  ],
  compute: (v) => {
    const g = num(v.guests), e = num(v.each), s = num(v.slices), l = num(v.loaf), p = num(v.price);
    if ([g, e, s, l, p].some((q) => q === null)) return { loaves: null };
    if (g! < 1 || e! < 0 || s! < 1 || l! < 1 || p! < 0) return { loaves: null, error: 'Enter at least 1 guest, 1 slice per sandwich and 1 slice per loaf, and sandwiches and price of 0 or more.' };
    const need = g! * e! * s!;
    const loaves = Math.ceil(need / l! - 1e-9);
    const cost = loaves * p!;
    return {
      loaves,
      slicesNeeded: need,
      cost,
      chart: {
        type: 'bar',
        title: 'Slices: needed vs bought',
        categories: ['Needed', 'Bought'],
        series: [{ name: 'Slices', values: [+need.toFixed(2), loaves * l!] }],
        format: { format: 'number' },
      },
      tone: 'good',
      badge: `${loaves} loaves, about $${fmt(+cost.toFixed(2))}`,
      steps: [
        `Slices = ${fmt(g!)} × ${fmt(e!)} × ${fmt(s!)} = ${fmt(+need.toFixed(2))}`,
        `Loaves = ${fmt(+need.toFixed(2))} ÷ ${fmt(l!)}, rounded up = ${loaves}`,
        `Cost = ${loaves} × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
      ],
      note: 'Sliced loaves vary in size, so use the slice count on your own bag. Add a spare loaf if you want a safety margin.',
    };
  },
  content: {
    formula: [
      'Slices = guests × sandwiches per guest × slices per sandwich',
      'Loaves = slices ÷ usable slices per loaf, rounded up',
      'Cost = loaves × price per loaf',
    ],
    body: [
      'Work in slices. Multiply guests by sandwiches each and by slices per sandwich, then divide by the slices you will actually use from one loaf.',
      'Always round up to a whole loaf. If end crusts will not be used, enter a lower slice count per loaf.',
      'Everything runs in your browser and nothing is stored. See also the party food quantity calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many loaves for 30 guests at 1.5 sandwiches each?', a: '30 × 1.5 × 2 = 90 slices. At 20 slices a loaf that is 4.5, so buy 5 loaves.' },
      { q: 'How much does that cost at $3.50 a loaf?', a: '5 × $3.50 = $17.50.' },
      { q: 'What if I make club sandwiches?', a: 'Set slices per sandwich to 3. The same guests then need 135 slices, or 7 loaves.' },
      { q: 'Do I count the end crusts?', a: 'Only if you will use them. Otherwise enter fewer usable slices per loaf.' },
    ],
    sources: [],
  },
  related: ['party-food-quantity', 'taco-bar-quantity', 'smoothie-vs-cafe-savings'],
  examples: [
    // 30*1.5*2 = 90; /20 = 4.5 -> 5; 5*3.5 = 17.5
    { values: { guests: 30, each: 1.5, slices: 2, loaf: 20, price: 3.5 }, expect: { loaves: 5, slicesNeeded: 90, cost: 17.5 }, tolerance: 1e-6 },
    // 12*2*2 = 48; /22 = 2.18 -> 3; 3*4 = 12
    { values: { guests: 12, each: 2, slices: 2, loaf: 22, price: 4 }, expect: { loaves: 3, slicesNeeded: 48, cost: 12 }, tolerance: 1e-6 },
  ],
});
