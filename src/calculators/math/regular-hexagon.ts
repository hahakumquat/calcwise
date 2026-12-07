import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'regular-hexagon',
  title: 'Regular Hexagon Calculator',
  category: 'math',
  description: 'Find the area, perimeter, apothem and long diagonal of a regular hexagon from its side length, with the formulas and steps shown.',
  keywords: ['regular hexagon calculator','area of a hexagon','hexagon perimeter','hexagon apothem','hexagon side length formula'],
  updated: '2026-12-07',
  inputs: [
    { id: 'a', label: 'Side length', type: 'number', default: 4, min: 0, step: 0.1, info: 'Length of one side. All sides of a regular hexagon are equal.' },
  ],
  outputs: [
    { id: 'area', label: 'Area', format: 'number', precision: 4, primary: true, info: '(3√3 ÷ 2) × a², in square units.' },
    { id: 'perimeter', label: 'Perimeter', format: 'number', precision: 4, info: 'Distance around the hexagon: six times the side length.' },
    { id: 'apothem', label: 'Apothem', format: 'number', precision: 4, info: '(√3 ÷ 2) × a, centre to the middle of a side.' },
    { id: 'diag', label: 'Long diagonal', format: 'number', precision: 4, info: '2a, corner to opposite corner.' },
  ],
  compute: (v) => {
    const a = num(v.a);
    if (a === null) return { area: null };
    if (a <= 0) return { area: null, error: 'Side length must be above 0.' };
    const area = (3 * Math.sqrt(3) / 2) * a * a;
    const perimeter = 6 * a;
    const apothem = (Math.sqrt(3) / 2) * a;
    const diag = 2 * a;
    return {
      area,
      perimeter,
      apothem,
      diag,
      tone: 'ok',
      badge: 'Regular hexagon',
      note: `A regular hexagon with side ${fmt(a)} has an area of ${fmt(+area.toFixed(4))}, a perimeter of ${fmt(+perimeter.toFixed(4))}, an apothem of ${fmt(+apothem.toFixed(4))} and a long diagonal of ${fmt(+diag.toFixed(4))}.`,
      chart: {
        type: 'bar',
        title: 'Hexagon measurements',
        categories: ['Area', 'Perimeter', 'Apothem', 'Long diagonal'],
        series: [{ name: 'Size', values: [+area.toFixed(4), +perimeter.toFixed(4), +apothem.toFixed(4), +diag.toFixed(4)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Area = (3√3 ÷ 2) × a² = ${fmt(+area.toFixed(6))}`,
        `Perimeter = 6a = ${fmt(+perimeter.toFixed(6))}`,
        `Apothem = (√3 ÷ 2) × a = ${fmt(+apothem.toFixed(6))}`,
        `Long diagonal = 2a = ${fmt(+diag.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Area = (3√3 ÷ 2) × a²', 'Perimeter = 6a', 'Apothem = (√3 ÷ 2) × a', 'Long diagonal = 2a'],
    body: [
      'A regular hexagon has six equal sides and six equal angles of 120°. It splits into six equilateral triangles, which is why its long diagonal is exactly twice the side.',
      'Enter the side length in any one unit. Area is in that unit squared; the other results are in the unit itself. Results are rounded for display.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Side 4: area ≈ 41.5692, perimeter 24, apothem ≈ 3.4641 and long diagonal 8. Side 1: area ≈ 2.5981, perimeter 6.'],
      },
    ],
    faq: [
      { q: 'What is the area of a regular hexagon with side 4?', a: 'About 41.5692 square units: (3√3 ÷ 2) × 16.' },
      { q: 'What is the perimeter for side 4?', a: '24: six sides of length 4.' },
      { q: 'What is the apothem?', a: 'The distance from the centre to the middle of a side, (√3 ÷ 2) × a. For side 4 that is about 3.4641.' },
      { q: 'Why is the long diagonal 2a?', a: 'The hexagon is six equilateral triangles meeting at the centre, so the centre-to-corner distance equals the side, and the long diagonal is two of them.' },
      { q: 'Does this work for an irregular hexagon?', a: 'No. It assumes all sides and angles are equal.' },
    ],
    sources: [
      { label: 'Hexagon (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Hexagon' },
      { label: 'Weisstein, E. W. Hexagon. MathWorld', url: 'https://mathworld.wolfram.com/Hexagon.html' },
    ],
  },
  related: ['polygon-calculator', 'area', 'regular-octahedron', 'triangle'],
  examples: [
    { values: { a: 4 }, expect: { area: 41.569219381653056, perimeter: 24, apothem: 3.4641016151377544, diag: 8 }, tolerance: 1e-9 },
    { values: { a: 1 }, expect: { area: 2.598076211353316, perimeter: 6, apothem: 0.8660254037844386, diag: 2 }, tolerance: 1e-9 },
  ],
});
