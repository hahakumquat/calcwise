import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'regular-icosahedron',
  title: 'Regular Icosahedron Calculator',
  category: 'math',
  description: 'Find the volume and surface area of a regular icosahedron from its edge length, with the formulas and steps shown.',
  keywords: ['icosahedron volume calculator', 'volume of an icosahedron', 'icosahedron surface area', 'regular icosahedron formula', 'icosahedron edge length'],
  updated: '2026-12-08',
  inputs: [
    { id: 'a', label: 'Edge length', type: 'number', default: 6, min: 0, step: 0.1, info: 'Length of one edge. All edges of a regular icosahedron are equal.' },
  ],
  outputs: [
    { id: 'volume', label: 'Volume', format: 'number', precision: 4, primary: true, info: 'Volume of the solid in cubic units.' },
    { id: 'surface', label: 'Surface area', format: 'number', precision: 4, info: 'Total area of all faces in square units.' },
  ],
  compute: (v) => {
    const a = num(v.a);
    if (a === null) return { volume: null };
    if (a <= 0) return { volume: null, error: 'Edge length must be above 0.' };
    const volume = ((5 * (3 + Math.sqrt(5))) / 12) * a ** 3;
    const surface = 5 * Math.sqrt(3) * a * a;
    return {
      volume,
      surface,
      tone: 'ok',
      badge: 'Regular icosahedron',
      note: `A regular icosahedron with edge ${fmt(a)} has a volume of ${fmt(+volume.toFixed(4))} cubic units and a surface area of ${fmt(+surface.toFixed(4))} square units.`,
      chart: {
        type: 'bar',
        title: 'Volume and surface area',
        categories: ['Volume', 'Surface area'],
        series: [{ name: 'Size', values: [+volume.toFixed(4), +surface.toFixed(4)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Volume: V = 5(3 + √5) ÷ 12 × a³ = ${fmt(+volume.toFixed(6))}`,
        `Surface area: A = 5√3 × a² = ${fmt(+surface.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['V = 5(3 + √5) ÷ 12 × a³', 'A = 5√3 × a²'],
    body: [
      'A regular icosahedron is a solid with 20 identical regular faces and every edge the same length. Both its volume and surface area depend only on the edge length.',
      'Enter the edge length in any one unit. The volume comes out in that unit cubed and the surface area in that unit squared. The result is rounded for display; the formulas use exact square roots.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Edge 6: volume ≈ 471.2461 and surface area ≈ 311.7691. Edge 2: volume ≈ 17.4536 and surface area ≈ 34.6410.'],
      },
    ],
    faq: [
      { q: 'What is the volume of a regular icosahedron with edge 6?', a: 'About 471.2461 cubic units.' },
      { q: 'What is its surface area for edge 6?', a: 'About 311.7691 square units.' },
      { q: 'How many faces, vertices and edges does it have?', a: 'It has 20 triangular faces, 12 vertices and 30 edges.' },
      { q: 'What if my shape is not regular?', a: 'This calculator assumes every edge is equal. Irregular shapes need their own measurements.' },
      { q: 'What happens if I double the edge?', a: 'Surface area grows by a factor of 4 and volume by a factor of 8.' },
    ],
    sources: [
      { label: 'Icosahedron (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Icosahedron' },
      { label: 'Weisstein, E. W. Icosahedron. MathWorld', url: 'https://mathworld.wolfram.com/Icosahedron.html' },
    ],
  },
  related: ['volume', 'regular-tetrahedron', 'regular-octahedron', 'cube-calculator', 'area'],
  examples: [
    { values: { a: 6 }, expect: { volume: 471.24611797498113, surface: 311.76914536239786 }, tolerance: 1e-9 },
    { values: { a: 2 }, expect: { volume: 17.4535599249993, surface: 34.64101615137754 }, tolerance: 1e-9 },
  ],
});
