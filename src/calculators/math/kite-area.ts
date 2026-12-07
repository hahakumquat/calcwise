import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'kite-area',
  title: 'Kite Area Calculator',
  category: 'math',
  description: 'Find the area and perimeter of a kite from its two diagonals and its two side lengths, with the formula and steps shown.',
  keywords: ['kite area calculator', 'area of a kite', 'kite perimeter', 'kite diagonals formula', 'kite shape area'],
  updated: '2026-12-07',
  inputs: [
    { id: 'p', label: 'Diagonal p', type: 'number', default: 10, min: 0, step: 0.1, info: 'One diagonal of the kite.' },
    { id: 'q', label: 'Diagonal q', type: 'number', default: 8, min: 0, step: 0.1, info: 'The other diagonal. The two diagonals cross at a right angle.' },
    { id: 'a', label: 'Short side a', type: 'number', default: 6, min: 0, step: 0.1, info: 'Length of each of the two equal sides on one end. Only used for the perimeter.' },
    { id: 'b', label: 'Long side b', type: 'number', default: 9, min: 0, step: 0.1, info: 'Length of each of the two equal sides on the other end. Only used for the perimeter.' },
  ],
  outputs: [
    { id: 'area', label: 'Area', format: 'number', precision: 4, primary: true, info: 'Diagonal p × diagonal q ÷ 2.' },
    { id: 'perimeter', label: 'Perimeter', format: 'number', precision: 4, info: '2 × (a + b).' },
  ],
  compute: (v) => {
    const p = num(v.p), q = num(v.q), a = num(v.a), b = num(v.b);
    if (p === null || q === null || a === null || b === null) return { area: null };
    if (p <= 0 || q <= 0 || a <= 0 || b <= 0) return { area: null, error: 'Both diagonals and both sides must be above 0.' };
    const area = (p * q) / 2;
    const perimeter = 2 * (a + b);
    return {
      area,
      perimeter,
      tone: 'ok',
      badge: a === b ? 'Same as a rhombus' : 'Kite',
      note: `A kite with diagonals ${fmt(p)} and ${fmt(q)} has an area of ${fmt(+area.toFixed(4))} square units.`,
      chart: {
        type: 'bar',
        title: 'Diagonals and sides',
        categories: ['Diagonal p', 'Diagonal q', 'Side a', 'Side b'],
        series: [{ name: 'Length', values: [p, q, a, b] }],
        format: { format: 'number' },
      },
      steps: [
        `Area = ${fmt(p)} × ${fmt(q)} ÷ 2 = ${fmt(+area.toFixed(6))}`,
        `Perimeter = 2 × (${fmt(a)} + ${fmt(b)}) = ${fmt(+perimeter.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Area = (p × q) ÷ 2', 'Perimeter = 2 × (a + b)'],
    body: [
      'A kite is a four-sided shape with two pairs of equal sides that sit next to each other. Its diagonals cross at a right angle, so the area is half the product of the diagonals.',
      'Enter both diagonals for the area. Add the two different side lengths if you also want the perimeter. Use any one unit; the area comes out in that unit squared.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Diagonals 10 and 8 give an area of 10 × 8 ÷ 2 = 40. With sides 6 and 9 the perimeter is 2 × (6 + 9) = 30. Diagonals 12 and 5 with sides 4 and 7 give an area of 30 and a perimeter of 22.'],
      },
    ],
    faq: [
      { q: 'What is the area of a kite with diagonals 10 and 8?', a: '40 square units: 10 × 8 ÷ 2 = 40.' },
      { q: 'Why is the area half the product of the diagonals?', a: 'The diagonals meet at a right angle, so the kite splits into two triangles whose combined area is half the rectangle formed by the diagonals.' },
      { q: 'Do I need the sides for the area?', a: 'No. Only the diagonals are needed. The sides are used for the perimeter.' },
      { q: 'What is the perimeter for sides 6 and 9?', a: '30, from 2 × (6 + 9).' },
      { q: 'How is a kite different from a rhombus?', a: 'A rhombus has four equal sides. A kite has two pairs of equal sides, and becomes a rhombus when the two pairs match.' },
    ],
    sources: [
      { label: 'Kite (geometry) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Kite_(geometry)' },
      { label: 'Weisstein, E. W. Kite. MathWorld', url: 'https://mathworld.wolfram.com/Kite.html' },
    ],
  },
  related: ['area', 'rhombus-calculator', 'trapezoid-area', 'polygon-calculator'],
  examples: [
    // 10*8/2 = 40; 2*(6+9) = 30
    { values: { p: 10, q: 8, a: 6, b: 9 }, expect: { area: 40, perimeter: 30 }, tolerance: 1e-9 },
    // 12*5/2 = 30; 2*(4+7) = 22
    { values: { p: 12, q: 5, a: 4, b: 7 }, expect: { area: 30, perimeter: 22 }, tolerance: 1e-9 },
  ],
});
