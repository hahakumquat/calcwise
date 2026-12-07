import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'trapezoid-area',
  title: 'Trapezoid Area Calculator',
  category: 'math',
  description: 'Find the area and median of a trapezoid from its two parallel sides and its height, with the formula and steps shown.',
  keywords: ['trapezoid area calculator', 'area of a trapezoid', 'trapezium area formula', 'trapezoid median', 'trapezoid height'],
  updated: '2026-12-07',
  inputs: [
    { id: 'a', label: 'Parallel side a', type: 'number', default: 6, min: 0, step: 0.1, info: 'One of the two parallel sides (a base).' },
    { id: 'b', label: 'Parallel side b', type: 'number', default: 10, min: 0, step: 0.1, info: 'The other parallel side.' },
    { id: 'h', label: 'Height', type: 'number', default: 4, min: 0, step: 0.1, info: 'Perpendicular distance between the two parallel sides.' },
  ],
  outputs: [
    { id: 'area', label: 'Area', format: 'number', precision: 4, primary: true, info: '(a + b) ÷ 2 × h.' },
    { id: 'median', label: 'Median', format: 'number', precision: 4, info: 'The midsegment: the average of the two parallel sides.' },
  ],
  compute: (v) => {
    const a = num(v.a), b = num(v.b), h = num(v.h);
    if (a === null || b === null || h === null) return { area: null };
    if (a <= 0 || b <= 0) return { area: null, error: 'Both parallel sides must be above 0.' };
    if (h <= 0) return { area: null, error: 'Height must be above 0.' };
    const median = (a + b) / 2;
    const area = median * h;
    return {
      area,
      median,
      tone: 'ok',
      badge: a === b ? 'Same as a parallelogram' : 'Trapezoid',
      note: `A trapezoid with parallel sides ${fmt(a)} and ${fmt(b)} and height ${fmt(h)} has an area of ${fmt(+area.toFixed(4))} square units.`,
      chart: {
        type: 'bar',
        title: 'The two parallel sides and the median',
        categories: ['Side a', 'Side b', 'Median'],
        series: [{ name: 'Length', values: [a, b, median] }],
        format: { format: 'number' },
      },
      steps: [
        `Median = (${fmt(a)} + ${fmt(b)}) ÷ 2 = ${fmt(+median.toFixed(6))}`,
        `Area = ${fmt(+median.toFixed(6))} × ${fmt(h)} = ${fmt(+area.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Area = (a + b) ÷ 2 × h'],
    body: [
      'A trapezoid (called a trapezium in British English) is a four-sided shape with one pair of parallel sides. Its area is the average of the two parallel sides multiplied by the height between them.',
      'Enter the two parallel sides and the perpendicular height. The slanted legs are not needed for the area. Use any one unit; the area comes out in that unit squared.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Parallel sides 6 and 10 with height 4. Median = (6 + 10) ÷ 2 = 8, so area = 8 × 4 = 32. Sides 3 and 5 with height 2 give a median of 4 and an area of 8.'],
      },
    ],
    faq: [
      { q: 'What is the area of a trapezoid with sides 6 and 10 and height 4?', a: '32 square units: the median is 8 and 8 × 4 = 32.' },
      { q: 'Do I need the slanted sides?', a: 'No. Only the two parallel sides and the perpendicular height are needed.' },
      { q: 'What is the median of a trapezoid?', a: 'The segment joining the midpoints of the legs. Its length is the average of the parallel sides, 8 in the example.' },
      { q: 'Is height the same as the slanted side?', a: 'No. Height is measured at a right angle between the parallel sides, so it is shorter than a slanted leg.' },
      { q: 'What if both parallel sides are equal?', a: 'The shape is a parallelogram and the formula becomes base × height.' },
    ],
    sources: [
      { label: 'Trapezoid (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Trapezoid' },
      { label: 'Weisstein, E. W. Trapezoid. MathWorld', url: 'https://mathworld.wolfram.com/Trapezoid.html' },
    ],
  },
  related: ['area', 'triangle', 'polygon-calculator', 'trapezoidal-rule'],
  examples: [
    // (6+10)/2*4 = 32
    { values: { a: 6, b: 10, h: 4 }, expect: { area: 32, median: 8 }, tolerance: 1e-9 },
    // (3+5)/2*2 = 8
    { values: { a: 3, b: 5, h: 2 }, expect: { area: 8, median: 4 }, tolerance: 1e-9 },
  ],
});
