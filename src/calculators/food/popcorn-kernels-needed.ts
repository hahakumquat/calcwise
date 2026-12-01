import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'popcorn-kernels-needed',
  title: 'Popcorn Kernels Needed Calculator',
  category: 'food',
  description: 'Find how many cups and tablespoons of popcorn kernels to pop for movie night or a holiday garland, from guests and popped cups per person.',
  keywords: ['how much popcorn kernels per person', 'popcorn kernels needed', 'popcorn calculator', 'how many kernels for a movie night', 'popped popcorn yield', 'popcorn for garland'],
  updated: '2026-12-01',
  inputs: [
    { id: 'people', label: 'People', type: 'number', default: 6, min: 1, step: 1, info: 'How many people will be eating popcorn.' },
    { id: 'cupsEach', label: 'Popped cups per person', type: 'number', default: 6, min: 0, step: 0.5, suffix: 'cups', info: 'A movie-night serving is about 4 to 8 popped cups per person.' },
    { id: 'yield', label: 'Popped cups per 1/4 cup kernels (editable)', type: 'number', default: 8, min: 0.5, step: 0.5, suffix: 'cups', info: 'About 8 popped cups come from 1/4 cup of kernels, but yield varies by brand and pot.' },
  ],
  outputs: [
    { id: 'kernelCups', label: 'Kernels needed', format: 'number', precision: 3, suffix: 'cups', primary: true, info: 'Popped cups ÷ yield × 1/4 cup of kernels.' },
    { id: 'tbsp', label: 'Kernels in tablespoons', format: 'number', precision: 1, suffix: 'tbsp', info: 'Cups of kernels × 16 tablespoons per cup.' },
    { id: 'popped', label: 'Total popped popcorn', format: 'number', precision: 1, suffix: 'cups', info: 'People × popped cups per person.' },
  ],
  compute: (v) => {
    const people = num(v.people), each = num(v.cupsEach), y = num(v.yield);
    if (people === null || each === null || y === null || people <= 0 || each < 0 || y <= 0) return { kernelCups: null };
    const popped = people * each;
    const kernelCups = (popped / y) * 0.25;
    const tbsp = kernelCups * 16;
    const per = [2, 4, 6, 8].map((c) => +(((people * c) / y) * 0.25).toFixed(3));
    return {
      kernelCups, tbsp, popped,
      tone: 'good',
      badge: `${fmt(tbsp, 1)} tbsp`,
      note: 'Yield varies by kernel brand, popping method and pot size, so adjust the yield if your batches come out different.',
      chart: {
        type: 'bar',
        title: 'Cups of kernels by popped cups per person',
        categories: ['2 cups', '4 cups', '6 cups', '8 cups'],
        series: [{ name: 'Kernels (cups)', values: per }],
        format: { format: 'number', suffix: 'cups' },
        highlight: [2, 4, 6, 8].indexOf(each),
      },
      steps: [
        `Popped = ${fmt(people, 1)} × ${fmt(each, 1)} = ${fmt(popped, 1)} cups`,
        `Kernels = ${fmt(popped, 1)} ÷ ${fmt(y, 1)} × 0.25 = ${fmt(kernelCups, 3)} cups`,
        `Tablespoons = ${fmt(kernelCups, 3)} × 16 = ${fmt(tbsp, 1)} tbsp`,
      ],
    };
  },
  content: {
    formula: ['Popped cups = people × popped cups per person', 'Kernel cups = popped cups ÷ yield × 0.25', 'Tablespoons = kernel cups × 16'],
    body: [
      'Popcorn grows a lot in the pot. A common rule is that 1/4 cup of kernels makes about 8 cups of popped corn. This calculator multiplies guests by servings, divides by that yield and gives you kernels in cups and tablespoons.',
      'Example: 6 people at 6 popped cups each is 36 cups. 36 ÷ 8 × 0.25 = 1.125 cups of kernels, which is 18 tablespoons. For 10 people at 4 cups each, that is 40 popped cups, 1.25 cups of kernels or 20 tablespoons.',
      'Yield varies by brand, kernel type and pot, so change the yield box if you know your own number. Pop in batches that fit your pot rather than all at once.',
    ],
    faq: [
      { q: 'How many kernels for 6 people?', a: 'At 6 popped cups each and 8 popped cups per 1/4 cup of kernels, 6 people need 1.125 cups of kernels, which is 18 tablespoons.' },
      { q: 'How much popcorn does 1/4 cup of kernels make?', a: 'About 8 cups popped by default here. Real yield varies by brand and pot, and you can edit it.' },
      { q: 'How much for 10 people at 4 cups each?', a: '40 popped cups needs 1.25 cups of kernels, or 20 tablespoons.' },
    ],
  },
  related: ['party-food-quantity', 'game-day-dip-amount', 'hot-chocolate-batch'],
  examples: [
    // 6 x 6 = 36; 36 / 8 x 0.25 = 1.125 cups; x 16 = 18 tbsp
    { values: { people: 6, cupsEach: 6, yield: 8 }, expect: { popped: 36, kernelCups: 1.125, tbsp: 18 }, tolerance: 1e-9 },
    // 10 x 4 = 40; 40 / 8 x 0.25 = 1.25; x 16 = 20
    { values: { people: 10, cupsEach: 4, yield: 8 }, expect: { popped: 40, kernelCups: 1.25, tbsp: 20 }, tolerance: 1e-9 },
  ],
});
