import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'regular-octahedron',
  title: 'Regular Octahedron Calculator',
  category: 'math',
  description: 'Find the volume and surface area of a regular octahedron from its edge length, with the formulas and steps shown.',
  keywords: ['octahedron volume calculator', 'volume of a octahedron', 'octahedron surface area', 'regular octahedron formula', 'octahedron edge length'],
  updated: '2026-12-07',
  inputs: [
    { id: 'a', label: 'Edge length', type: 'number', default: 6, min: 0, step: 0.1, info: 'Length of one edge. All edges of a regular octahedron are equal.' },
  ],
  outputs: [
    { id: 'volume', label: 'Volume', format: 'number', precision: 4, primary: true, info: 'Volume of the solid in cubic units.' },
    { id: 'surface', label: 'Surface area', format: 'number', precision: 4, info: 'Total area of all faces in square units.' },
  ],
  compute: (v) => {
    const a = num(v.a);
    if (a === null) return { volume: null };
    if (a <= 0) return { volume: null, error: 'Edge length must be above 0.' };
    const volume = (Math.SQRT2 / 3) * a ** 3;
    const surface = 2 * Math.sqrt(3) * a * a;
    return {
      volume,
      surface,
      tone: 'ok',
      badge: 'Regular octahedron',
      note: `A regular octahedron with edge ${fmt(a)} has a volume of ${fmt(+volume.toFixed(4))} cubic units and a surface area of ${fmt(+surface.toFixed(4))} square units.`,
      chart: {
        type: 'bar',
        title: 'Volume and surface area',
        categories: ['Volume', 'Surface area'],
        series: [{ name: 'Size', values: [+volume.toFixed(4), +surface.toFixed(4)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Volume: V = (√2 ÷ 3) × a³ = ${fmt(+volume.toFixed(6))}`,
        `Surface area: A = 2√3 × a² = ${fmt(+surface.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['V = (√2 ÷ 3) × a³', 'A = 2√3 × a²'],
    body: [
      'A regular octahedron is a solid with every face an identical regular polygon and every edge the same length. Both its volume and surface area depend only on the edge length.',
      'Enter the edge length in any one unit. The volume comes out in that unit cubed and the surface area in that unit squared. The result is rounded for display; the formulas use exact square roots.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Edge 6: volume ≈ 101.8234 and surface area ≈ 124.7077. Edge 2: volume ≈ 3.7712 and surface area ≈ 13.8564.'],
      },
    ],
    faq: [
      { q: 'What is the volume of a regular octahedron with edge 6?', a: 'About 101.8234 cubic units.' },
      { q: 'What is its surface area for edge 6?', a: 'About 124.7077 square units.' },
      { q: 'Do I need anything besides the edge?', a: 'No. A regular octahedron is fixed completely by its edge length.' },
      { q: 'What if my shape is not regular?', a: 'This calculator assumes every edge is equal. Irregular shapes need their own measurements.' },
      { q: 'What happens if I double the edge?', a: 'Surface area grows by a factor of 4 and volume by a factor of 8.' },
    ],
    sources: [
      { label: 'Octahedron (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Octahedron' },
      { label: 'Weisstein, E. W. Octahedron. MathWorld', url: 'https://mathworld.wolfram.com/Octahedron.html' },
    ],
  },
  related: ['volume', 'regular-tetrahedron', 'square-pyramid-volume', 'area', 'regular-hexagon'],
  examples: [
    { values: { a: 6 }, expect: { volume: 101.82337649086286, surface: 124.70765814495917 }, tolerance: 1e-9 },
    { values: { a: 2 }, expect: { volume: 3.771236166328254, surface: 13.856406460551018 }, tolerance: 1e-9 },
  ],
});
