import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'regular-tetrahedron',
  title: 'Regular Tetrahedron Calculator',
  category: 'math',
  description: 'Find the volume and surface area of a regular tetrahedron from its edge length, with the formulas and steps shown.',
  keywords: ['tetrahedron volume calculator', 'volume of a tetrahedron', 'tetrahedron surface area', 'regular tetrahedron formula', 'tetrahedron edge length'],
  updated: '2026-12-07',
  inputs: [
    { id: 'a', label: 'Edge length', type: 'number', default: 6, min: 0, step: 0.1, info: 'Length of one edge. All edges of a regular tetrahedron are equal.' },
  ],
  outputs: [
    { id: 'volume', label: 'Volume', format: 'number', precision: 4, primary: true, info: 'Volume of the solid in cubic units.' },
    { id: 'surface', label: 'Surface area', format: 'number', precision: 4, info: 'Total area of all faces in square units.' },
  ],
  compute: (v) => {
    const a = num(v.a);
    if (a === null) return { volume: null };
    if (a <= 0) return { volume: null, error: 'Edge length must be above 0.' };
    const volume = (a ** 3) / (6 * Math.SQRT2);
    const surface = Math.sqrt(3) * a * a;
    return {
      volume,
      surface,
      tone: 'ok',
      badge: 'Regular tetrahedron',
      note: `A regular tetrahedron with edge ${fmt(a)} has a volume of ${fmt(+volume.toFixed(4))} cubic units and a surface area of ${fmt(+surface.toFixed(4))} square units.`,
      chart: {
        type: 'bar',
        title: 'Volume and surface area',
        categories: ['Volume', 'Surface area'],
        series: [{ name: 'Size', values: [+volume.toFixed(4), +surface.toFixed(4)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Volume: V = a³ ÷ (6√2) = ${fmt(+volume.toFixed(6))}`,
        `Surface area: A = √3 × a² = ${fmt(+surface.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['V = a³ ÷ (6√2)', 'A = √3 × a²'],
    body: [
      'A regular tetrahedron is a solid with every face an identical regular polygon and every edge the same length. Both its volume and surface area depend only on the edge length.',
      'Enter the edge length in any one unit. The volume comes out in that unit cubed and the surface area in that unit squared. The result is rounded for display; the formulas use exact square roots.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Edge 6: volume ≈ 25.4558 and surface area ≈ 62.3538. Edge 3: volume ≈ 3.1820 and surface area ≈ 15.5885.'],
      },
    ],
    faq: [
      { q: 'What is the volume of a regular tetrahedron with edge 6?', a: 'About 25.4558 cubic units.' },
      { q: 'What is its surface area for edge 6?', a: 'About 62.3538 square units.' },
      { q: 'Do I need anything besides the edge?', a: 'No. A regular tetrahedron is fixed completely by its edge length.' },
      { q: 'What if my shape is not regular?', a: 'This calculator assumes every edge is equal. Irregular shapes need their own measurements.' },
      { q: 'What happens if I double the edge?', a: 'Surface area grows by a factor of 4 and volume by a factor of 8.' },
    ],
    sources: [
      { label: 'Tetrahedron (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Tetrahedron' },
      { label: 'Weisstein, E. W. Tetrahedron. MathWorld', url: 'https://mathworld.wolfram.com/Tetrahedron.html' },
    ],
  },
  related: ['volume', 'square-pyramid-volume', 'cone-frustum', 'area'],
  examples: [
    { values: { a: 6 }, expect: { volume: 25.455844122715707, surface: 62.353829072479584 }, tolerance: 1e-9 },
    { values: { a: 3 }, expect: { volume: 3.1819805153394634, surface: 15.588457268119896 }, tolerance: 1e-9 },
  ],
});
