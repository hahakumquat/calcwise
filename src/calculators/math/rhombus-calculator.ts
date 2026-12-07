import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'rhombus-calculator',
  title: 'Rhombus Calculator',
  category: 'math',
  description: 'Find the area, side length and perimeter of a rhombus from its two diagonals, with the formulas and steps shown.',
  keywords: ['rhombus calculator', 'area of a rhombus', 'rhombus side from diagonals', 'rhombus perimeter', 'rhombus diagonals formula'],
  updated: '2026-12-07',
  inputs: [
    { id: 'p', label: 'Diagonal p', type: 'number', default: 10, min: 0, step: 0.1, info: 'One diagonal of the rhombus.' },
    { id: 'q', label: 'Diagonal q', type: 'number', default: 24, min: 0, step: 0.1, info: 'The other diagonal. The diagonals cross at a right angle.' },
  ],
  outputs: [
    { id: 'area', label: 'Area', format: 'number', precision: 4, primary: true, info: 'Half the product of the two diagonals.' },
    { id: 'side', label: 'Side length', format: 'number', precision: 4, info: '√((p/2)² + (q/2)²).' },
    { id: 'perimeter', label: 'Perimeter', format: 'number', precision: 4, info: 'Four times the side length, since all sides are equal.' },
  ],
  compute: (v) => {
    const p = num(v.p), q = num(v.q);
    if (p === null || q === null) return { area: null };
    if (p <= 0 || q <= 0) return { area: null, error: 'Both diagonals must be above 0.' };
    const area = (p * q) / 2;
    const side = Math.sqrt((p / 2) ** 2 + (q / 2) ** 2);
    const perimeter = 4 * side;
    return {
      area,
      side,
      perimeter,
      tone: 'ok',
      badge: p === q ? 'A square' : 'Rhombus',
      note: `A rhombus with diagonals ${fmt(p)} and ${fmt(q)} has an area of ${fmt(+area.toFixed(4))}, a side of ${fmt(+side.toFixed(4))} and a perimeter of ${fmt(+perimeter.toFixed(4))}.`,
      chart: {
        type: 'bar',
        title: 'Diagonals and side',
        categories: ['Diagonal p', 'Diagonal q', 'Side'],
        series: [{ name: 'Length', values: [p, q, side] }],
        format: { format: 'number' },
      },
      steps: [
        `Area = ${fmt(p)} × ${fmt(q)} ÷ 2 = ${fmt(+area.toFixed(6))}`,
        `Side = √((${fmt(p)}/2)² + (${fmt(q)}/2)²) = ${fmt(+side.toFixed(6))}`,
        `Perimeter = 4 × ${fmt(+side.toFixed(6))} = ${fmt(+perimeter.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Area = p × q ÷ 2', 'Side = √((p/2)² + (q/2)²)', 'Perimeter = 4 × side'],
    body: [
      'A rhombus has four equal sides. Its two diagonals cross at right angles and cut each other in half, which splits the shape into four identical right triangles.',
      'Each of those triangles has legs of half a diagonal, so the side is the hypotenuse. The area is half the product of the diagonals. Use any one unit for both diagonals.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Diagonals 10 and 24. Area = 10 × 24 ÷ 2 = 120. Half-diagonals are 5 and 12, so side = √(25 + 144) = 13 and perimeter = 52. Diagonals 6 and 8 give side 5, perimeter 20 and area 24.'],
      },
    ],
    faq: [
      { q: 'What is the area of a rhombus with diagonals 10 and 24?', a: '120 square units, from 10 × 24 ÷ 2.' },
      { q: 'How do I find the side from the diagonals?', a: 'Use the Pythagorean theorem on the half-diagonals. For 10 and 24, √(5² + 12²) = 13.' },
      { q: 'What is the perimeter for diagonals 10 and 24?', a: '52, because all four sides are 13.' },
      { q: 'Do the diagonals of a rhombus meet at 90 degrees?', a: 'Yes. They are perpendicular bisectors of each other.' },
      { q: 'When is a rhombus a square?', a: 'When the two diagonals are equal. The calculator then shows a square badge.' },
    ],
    sources: [
      { label: 'Rhombus (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Rhombus' },
      { label: 'Weisstein, E. W. Rhombus. MathWorld', url: 'https://mathworld.wolfram.com/Rhombus.html' },
    ],
  },
  related: ['area', 'trapezoid-area', 'pythagorean-theorem', 'polygon-calculator'],
  examples: [
    // 10*24/2 = 120; side sqrt(25+144) = 13; perimeter 52
    { values: { p: 10, q: 24 }, expect: { area: 120, side: 13, perimeter: 52 }, tolerance: 1e-9 },
    // 6*8/2 = 24; side 5; perimeter 20
    { values: { p: 6, q: 8 }, expect: { area: 24, side: 5, perimeter: 20 }, tolerance: 1e-9 },
  ],
});
