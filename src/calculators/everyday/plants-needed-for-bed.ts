import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'plants-needed-for-bed',
  title: 'Plants or Bulbs Needed for a Garden Bed',
  category: 'everyday',
  description: 'How many plants or bulbs fit a garden bed? Enter bed length, width and spacing to get the count to buy, with a spare allowance, and the total cost.',
  keywords: ['how many plants per square foot', 'plant spacing calculator', 'how many bulbs do i need', 'garden bed plant calculator', 'plants needed for flower bed'],
  updated: '2026-12-01',
  inputs: [
    { id: 'length', label: 'Bed length', type: 'number', suffix: 'ft', default: 10, min: 0, step: 0.5, info: 'Length of the planting area in feet.' },
    { id: 'width', label: 'Bed width', type: 'number', suffix: 'ft', default: 4, min: 0, step: 0.5, info: 'Width of the planting area in feet.' },
    { id: 'spacing', label: 'Spacing between plants', type: 'number', suffix: 'in', default: 12, min: 1, step: 1, info: 'Centre to centre, from the plant tag or bulb pack. Plants sit on a square grid.' },
    { id: 'spare', label: 'Spare plants', type: 'number', suffix: '%', default: 10, min: 0, step: 5, info: 'A cushion for losses and gaps.' },
    { id: 'price', label: 'Price per plant or bulb', type: 'number', prefix: '$', default: 3, min: 0, step: 0.25, info: 'What one plant or bulb costs.' },
  ],
  outputs: [
    { id: 'plants', label: 'Plants to buy', format: 'integer', primary: true, info: 'Bed area ÷ spacing squared, plus spare, rounded up.' },
    { id: 'base', label: 'Plants to fill the bed', format: 'integer', info: 'Bed area in square inches ÷ spacing squared, rounded up.' },
    { id: 'perSqFt', label: 'Plants per square foot', format: 'number', precision: 2, info: '144 ÷ spacing squared.' },
    { id: 'cost', label: 'Plant cost', format: 'currency', info: 'Plants to buy × price.' },
  ],
  compute: (v) => {
    const l = num(v.length), w = num(v.width), s = num(v.spacing), x = num(v.spare), p = num(v.price);
    if ([l, w, s, x, p].some((q) => q === null)) return { plants: null };
    if (l! <= 0 || w! <= 0 || s! <= 0 || x! < 0 || p! < 0) return { plants: null, error: 'Enter a length, width and spacing above 0, and spare and price of 0 or more.' };
    const sqIn = l! * w! * 144;
    const exact = Math.round((sqIn / (s! * s!)) * 1e9) / 1e9;
    const base = Math.ceil(exact);
    const plants = Math.ceil(Math.round(exact * (1 + x! / 100) * 1e9) / 1e9);
    const perSqFt = 144 / (s! * s!);
    const cost = plants * p!;
    return {
      plants, base, perSqFt, cost,
      tone: 'good',
      badge: `${fmt(plants)} plants, about $${fmt(+cost.toFixed(2))}`,
      note: 'A square grid is the simplest layout. Staggering plants in rows fits about 15% more in the same bed. Edges and paths make the real count a little different.',
      chart: {
        type: 'bar',
        title: 'Plants',
        categories: ['Fill the bed', 'To buy'],
        series: [{ name: 'Plants', values: [base, plants] }],
        format: { format: 'integer' },
      },
      steps: [
        `Bed = ${fmt(l!)} × ${fmt(w!)} ft = ${fmt(+(l! * w!).toFixed(2))} sq ft = ${fmt(+sqIn.toFixed(0))} sq in`,
        `Plants = ${fmt(+sqIn.toFixed(0))} ÷ (${fmt(s!)} × ${fmt(s!)}) = ${fmt(+exact.toFixed(2))}, rounded up = ${fmt(base)}`,
        `With ${fmt(x!)}% spare = ${fmt(plants)} plants`,
        `Cost = ${fmt(plants)} × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
      ],
    };
  },
  content: {
    formula: ['Plants = bed area (sq in) ÷ spacing², rounded up', 'Plants per sq ft = 144 ÷ spacing²', 'Plants to buy = plants × (1 + spare ÷ 100), rounded up', 'Cost = plants to buy × price'],
    body: [
      'Each plant needs a square of ground equal to its spacing times itself. A 10 ft by 4 ft bed is 40 square feet, or 5,760 square inches. At 12 inch spacing each plant takes 144 square inches, so the bed holds 40 plants. With 10% spare you buy 44.',
      'Use the spacing on the plant tag or bulb pack, measured from the centre of one plant to the next. Tight spacing gives a fuller look and costs more. Wide spacing is cheaper but leaves gaps while plants grow.',
      'This uses a square grid. Everything runs in your browser and nothing is stored. See also the raised bed soil, mulch and compost pile calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many plants for a 10 ft by 4 ft bed at 12 inch spacing?', a: 'The bed is 5,760 sq in and each plant takes 144 sq in, so 40 plants. With 10% spare, 44 plants.' },
      { q: 'How much will that cost at $3 each?', a: '44 × $3 = $132.' },
      { q: 'How many plants per square foot at 6 inch spacing?', a: '144 ÷ 36 = 4 plants per square foot.' },
      { q: 'Can I plant closer with a staggered layout?', a: 'Yes, a staggered layout fits more plants in the same space than a square grid. This calculator uses the square grid, so it errs on the safe side.' },
    ],
    sources: [],
  },
  related: ['raised-bed-soil', 'mulch', 'compost-pile-volume'],
  examples: [
    // 10*4*144 = 5760; /144 = 40; *1.1 = 44; 44*3 = 132; 144/144 = 1 per sq ft
    { values: { length: 10, width: 4, spacing: 12, spare: 10, price: 3 }, expect: { plants: 44, base: 40, perSqFt: 1, cost: 132 }, tolerance: 1e-9 },
    // 8*3*144 = 3456; /36 = 96; spare 0; 96*0.5 = 48; 144/36 = 4
    { values: { length: 8, width: 3, spacing: 6, spare: 0, price: 0.5 }, expect: { plants: 96, base: 96, perSqFt: 4, cost: 48 }, tolerance: 1e-9 },
  ],
});
