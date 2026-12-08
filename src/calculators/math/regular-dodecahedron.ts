import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'regular-dodecahedron',
  title: 'Regular Dodecahedron Calculator',
  category: 'math',
  description: 'Find the volume and surface area of a regular dodecahedron from its edge length, with the formulas and steps shown.',
  keywords: ['dodecahedron volume calculator', 'volume of a dodecahedron', 'dodecahedron surface area', 'regular dodecahedron formula', 'dodecahedron edge length'],
  updated: '2026-12-08',
  inputs: [
    { id: 'a', label: 'Edge length', type: 'number', default: 6, min: 0, step: 0.1, info: 'Length of one edge. All edges of a regular dodecahedron are equal.' },
  ],
  outputs: [
    { id: 'volume', label: 'Volume', format: 'number', precision: 4, primary: true, info: 'Volume of the solid in cubic units.' },
    { id: 'surface', label: 'Surface area', format: 'number', precision: 4, info: 'Total area of all faces in square units.' },
  ],
  compute: (v) => {
    const a = num(v.a);
    if (a === null) return { volume: null };
    if (a <= 0) return { volume: null, error: 'Edge length must be above 0.' };
    const volume = ((15 + 7 * Math.sqrt(5)) / 4) * a ** 3;
    const surface = 3 * Math.sqrt(25 + 10 * Math.sqrt(5)) * a * a;
    return {
      volume,
      surface,
      tone: 'ok',
      badge: 'Regular dodecahedron',
      note: `A regular dodecahedron with edge ${fmt(a)} has a volume of ${fmt(+volume.toFixed(4))} cubic units and a surface area of ${fmt(+surface.toFixed(4))} square units.`,
      chart: {
        type: 'bar',
        title: 'Volume and surface area',
        categories: ['Volume', 'Surface area'],
        series: [{ name: 'Size', values: [+volume.toFixed(4), +surface.toFixed(4)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Volume: V = (15 + 7√5) ÷ 4 × a³ = ${fmt(+volume.toFixed(6))}`,
        `Surface area: A = 3√(25 + 10√5) × a² = ${fmt(+surface.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['V = (15 + 7√5) ÷ 4 × a³', 'A = 3√(25 + 10√5) × a²'],
    body: [
      'A regular dodecahedron is a solid with 12 identical regular faces and every edge the same length. Both its volume and surface area depend only on the edge length.',
      'Enter the edge length in any one unit. The volume comes out in that unit cubed and the surface area in that unit squared. The result is rounded for display; the formulas use exact square roots.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Edge 6: volume ≈ 1655.2337 and surface area ≈ 743.2462. Edge 2: volume ≈ 61.3050 and surface area ≈ 82.5829.'],
      },
    ],
    faq: [
      { q: 'What is the volume of a regular dodecahedron with edge 6?', a: 'About 1655.2337 cubic units.' },
      { q: 'What is its surface area for edge 6?', a: 'About 743.2462 square units.' },
      { q: 'How many faces, vertices and edges does it have?', a: 'It has 12 pentagonal faces, 20 vertices and 30 edges.' },
      { q: 'What if my shape is not regular?', a: 'This calculator assumes every edge is equal. Irregular shapes need their own measurements.' },
      { q: 'What happens if I double the edge?', a: 'Surface area grows by a factor of 4 and volume by a factor of 8.' },
    ],
    sources: [
      { label: 'Dodecahedron (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Dodecahedron' },
      { label: 'Weisstein, E. W. Dodecahedron. MathWorld', url: 'https://mathworld.wolfram.com/Dodecahedron.html' },
    ],
  },
  related: ['volume', 'regular-tetrahedron', 'regular-octahedron', 'cube-calculator', 'area'],
  examples: [
    { values: { a: 6 }, expect: { volume: 1655.2336954949205, surface: 743.2462370544338 }, tolerance: 1e-9 },
    { values: { a: 2 }, expect: { volume: 61.30495168499706, surface: 82.58291522827041 }, tolerance: 1e-9 },
  ],
});
