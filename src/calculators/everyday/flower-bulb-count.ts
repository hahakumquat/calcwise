import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'flower-bulb-count',
  title: 'Flower Bulb Count Calculator',
  category: 'everyday',
  description: 'How many tulip, daffodil or other flower bulbs fit your bed? Enter the bed size and spacing to get the grid of bulbs and the total cost.',
  keywords: ['how many tulip bulbs per square foot', 'flower bulb calculator', 'bulb spacing calculator', 'how many bulbs for a flower bed', 'tulip bulb count'],
  updated: '2026-12-11',
  inputs: [
    { id: 'length', label: 'Bed length', type: 'number', suffix: 'ft', default: 6, min: 0, step: 0.5, info: 'Length of the planting area in feet.' },
    { id: 'width', label: 'Bed width', type: 'number', suffix: 'ft', default: 3, min: 0, step: 0.5, info: 'Width of the planting area in feet.' },
    { id: 'spacing', label: 'Spacing, centre to centre', type: 'number', suffix: 'in', default: 4, min: 1, step: 0.5, info: 'From the bulb pack. Tulips and daffodils are often planted 4 to 6 inches apart.' },
    { id: 'price', label: 'Price per bulb', type: 'number', prefix: '$', default: 0.6, min: 0, step: 0.05, info: 'What one bulb costs.' },
  ],
  outputs: [
    { id: 'bulbs', label: 'Bulbs to buy', format: 'integer', primary: true, info: 'Columns × rows on a square grid.' },
    { id: 'columns', label: 'Bulbs along the length', format: 'integer', info: 'Bed length in inches ÷ spacing, rounded down.' },
    { id: 'rows', label: 'Bulbs across the width', format: 'integer', info: 'Bed width in inches ÷ spacing, rounded down.' },
    { id: 'cost', label: 'Total cost', format: 'currency', info: 'Bulbs × price per bulb.' },
  ],
  compute: (v) => {
    const l = num(v.length), w = num(v.width), s = num(v.spacing), p = num(v.price);
    if ([l, w, s, p].some((q) => q === null)) return { bulbs: null };
    if (l! <= 0 || w! <= 0 || s! <= 0 || p! < 0) return { bulbs: null, error: 'Enter a length, width and spacing above 0, and a price of 0 or more.' };
    const fl = (x: number) => Math.floor(Math.round(x * 1e9) / 1e9);
    const columns = fl((l! * 12) / s!);
    const rows = fl((w! * 12) / s!);
    const bulbs = columns * rows;
    const cost = bulbs * p!;
    return {
      bulbs, columns, rows, cost,
      tone: 'good',
      badge: `${fmt(columns)} × ${fmt(rows)} = ${fmt(bulbs)} bulbs`,
      note: 'A square grid is the simplest layout. Staggered rows fit a few more. Check the planting depth and spacing on your bulb pack.',
      chart: {
        type: 'bar',
        title: 'Bulbs in the grid',
        categories: ['Along length', 'Across width', 'Total bulbs'],
        series: [{ name: 'Bulbs', values: [columns, rows, bulbs] }],
        format: { format: 'integer' },
      },
      steps: [
        `Columns = ${fmt(l!)} ft × 12 ÷ ${fmt(s!)} in = ${fmt(columns)} (rounded down)`,
        `Rows = ${fmt(w!)} ft × 12 ÷ ${fmt(s!)} in = ${fmt(rows)} (rounded down)`,
        `Bulbs = ${fmt(columns)} × ${fmt(rows)} = ${fmt(bulbs)}`,
        `Cost = ${fmt(bulbs)} × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
      ],
    };
  },
  content: {
    formula: ['Columns = floor(length × 12 ÷ spacing)', 'Rows = floor(width × 12 ÷ spacing)', 'Bulbs = columns × rows', 'Cost = bulbs × price'],
    body: [
      'Bulbs are planted on a grid, one every spacing inches. A 6 ft by 3 ft bed is 72 by 36 inches. At 4 inch spacing that is 18 bulbs along the length and 9 across, so 162 bulbs.',
      'At 60 cents each that comes to $97.20. Use the spacing on the bulb pack, measured from the centre of one bulb to the next, and round up your order if you want a spare.',
      'Everything runs in your browser and nothing is stored. For other plants see the plants needed for a garden bed calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many bulbs for a 6 ft by 3 ft bed at 4 inch spacing?', a: '18 along the length times 9 across the width is 162 bulbs.' },
      { q: 'How much do 162 bulbs cost at $0.60?', a: '162 × $0.60 = $97.20.' },
      { q: 'How many tulip bulbs per square foot?', a: 'At 4 inch spacing, 3 × 3 = 9 per square foot. At 6 inch spacing, 2 × 2 = 4 per square foot.' },
      { q: 'Why are the counts rounded down?', a: 'Only whole bulbs fit, so a partial space at the edge is not counted.' },
    ],
    sources: [{ label: 'Royal Horticultural Society: Bulbs', url: 'https://www.rhs.org.uk/plants/types/bulbs' }],
  },
  related: ['plants-needed-for-bed', 'raised-bed-soil', 'mulch'],
  examples: [
    // 6*12/4 = 18; 3*12/4 = 9; 18*9 = 162; 162*0.6 = 97.2
    { values: { length: 6, width: 3, spacing: 4, price: 0.6 }, expect: { bulbs: 162, columns: 18, rows: 9, cost: 97.2 }, tolerance: 1e-9 },
    // 5*12/6 = 10; 2*12/6 = 4; 40 bulbs; 40*0.5 = 20
    { values: { length: 5, width: 2, spacing: 6, price: 0.5 }, expect: { bulbs: 40, columns: 10, rows: 4, cost: 20 }, tolerance: 1e-9 },
  ],
});
