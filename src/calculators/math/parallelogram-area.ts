import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'parallelogram-area',
  title: 'Parallelogram Area Calculator',
  category: 'math',
  description: 'Find the area and perimeter of a parallelogram from its base, perpendicular height and slanted side, with the formula and steps shown.',
  keywords: ['parallelogram area calculator', 'area of a parallelogram', 'parallelogram perimeter', 'base times height', 'parallelogram formula'],
  updated: '2026-12-07',
  inputs: [
    { id: 'b', label: 'Base', type: 'number', default: 8, min: 0, step: 0.1, info: 'Length of one side, used as the base.' },
    { id: 'h', label: 'Height', type: 'number', default: 5, min: 0, step: 0.1, info: 'Perpendicular distance from the base to the opposite side.' },
    { id: 's', label: 'Slanted side', type: 'number', default: 6, min: 0, step: 0.1, info: 'The other side length. Only used for the perimeter.' },
  ],
  outputs: [
    { id: 'area', label: 'Area', format: 'number', precision: 4, primary: true, info: 'Base × height.' },
    { id: 'perimeter', label: 'Perimeter', format: 'number', precision: 4, info: '2 × (base + slanted side).' },
  ],
  compute: (v) => {
    const b = num(v.b), h = num(v.h), s = num(v.s);
    if (b === null || h === null || s === null) return { area: null };
    if (b <= 0 || h <= 0 || s <= 0) return { area: null, error: 'Base, height and slanted side must all be above 0.' };
    if (h > s) return { area: null, error: 'Height cannot be longer than the slanted side, since it is measured at a right angle.' };
    const area = b * h;
    const perimeter = 2 * (b + s);
    return {
      area,
      perimeter,
      tone: 'ok',
      badge: h === s ? 'Rectangle' : 'Parallelogram',
      note: `A parallelogram with base ${fmt(b)} and height ${fmt(h)} has an area of ${fmt(+area.toFixed(4))} square units.`,
      chart: {
        type: 'bar',
        title: 'Base, height and slanted side',
        categories: ['Base', 'Height', 'Slanted side'],
        series: [{ name: 'Length', values: [b, h, s] }],
        format: { format: 'number' },
      },
      steps: [
        `Area = ${fmt(b)} × ${fmt(h)} = ${fmt(+area.toFixed(6))}`,
        `Perimeter = 2 × (${fmt(b)} + ${fmt(s)}) = ${fmt(+perimeter.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Area = base × height', 'Perimeter = 2 × (base + slanted side)'],
    body: [
      'A parallelogram has two pairs of parallel sides. Its area is the base multiplied by the perpendicular height, not by the slanted side.',
      'Enter the base, the height measured at a right angle to it, and the slanted side. The slanted side only affects the perimeter. Use any one unit; the area comes out in that unit squared.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Base 8, height 5 and slanted side 6. Area = 8 × 5 = 40 and perimeter = 2 × (8 + 6) = 28. Base 10, height 3 and slanted side 4 give an area of 30 and a perimeter of 28.'],
      },
    ],
    faq: [
      { q: 'What is the area of a parallelogram with base 8 and height 5?', a: '40 square units, since 8 × 5 = 40.' },
      { q: 'Do I multiply by the slanted side?', a: 'No. Use the perpendicular height. Multiplying by the slanted side overstates the area unless the shape is a rectangle.' },
      { q: 'What is the perimeter for base 8 and side 6?', a: '28, from 2 × (8 + 6).' },
      { q: 'Can the height be longer than the slanted side?', a: 'No. The height is the shortest distance between the parallel sides, so it can at most equal the slanted side, which happens in a rectangle.' },
      { q: 'How is it different from a trapezoid?', a: 'A trapezoid has only one pair of parallel sides. A parallelogram has two, so its area is simply base × height.' },
    ],
    sources: [
      { label: 'Parallelogram (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Parallelogram' },
      { label: 'Weisstein, E. W. Parallelogram. MathWorld', url: 'https://mathworld.wolfram.com/Parallelogram.html' },
    ],
  },
  related: ['area', 'trapezoid-area', 'rhombus-calculator', 'triangle'],
  examples: [
    // 8*5 = 40; 2*(8+6) = 28
    { values: { b: 8, h: 5, s: 6 }, expect: { area: 40, perimeter: 28 }, tolerance: 1e-9 },
    // 10*3 = 30; 2*(10+4) = 28
    { values: { b: 10, h: 3, s: 4 }, expect: { area: 30, perimeter: 28 }, tolerance: 1e-9 },
  ],
});
