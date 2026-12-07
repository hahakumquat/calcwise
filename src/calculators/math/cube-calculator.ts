import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'cube-calculator',
  title: 'Cube Calculator',
  category: 'math',
  description: 'Find the volume, surface area, face diagonal and space diagonal of a cube from its edge length, with the formulas and steps shown.',
  keywords: ['cube calculator','volume of a cube','cube surface area','cube diagonal','space diagonal of a cube'],
  updated: '2026-12-07',
  inputs: [
    { id: 'a', label: 'Edge length', type: 'number', default: 5, min: 0, step: 0.1, info: 'Length of one edge. All edges of a cube are equal.' },
  ],
  outputs: [
    { id: 'volume', label: 'Volume', format: 'number', precision: 4, primary: true, info: 'a³, in cubic units.' },
    { id: 'surface', label: 'Surface area', format: 'number', precision: 4, info: '6a², in square units.' },
    { id: 'face', label: 'Face diagonal', format: 'number', precision: 4, info: 'a√2, the diagonal across one face.' },
    { id: 'space', label: 'Space diagonal', format: 'number', precision: 4, info: 'a√3, corner to opposite corner through the inside.' },
  ],
  compute: (v) => {
    const a = num(v.a);
    if (a === null) return { volume: null };
    if (a <= 0) return { volume: null, error: 'Edge length must be above 0.' };
    const volume = a ** 3;
    const surface = 6 * a * a;
    const face = a * Math.SQRT2;
    const space = a * Math.sqrt(3);
    return {
      volume,
      surface,
      face,
      space,
      tone: 'ok',
      badge: 'Cube',
      note: `A cube with edge ${fmt(a)} has a volume of ${fmt(+volume.toFixed(4))}, a surface area of ${fmt(+surface.toFixed(4))}, a face diagonal of ${fmt(+face.toFixed(4))} and a space diagonal of ${fmt(+space.toFixed(4))}.`,
      chart: {
        type: 'bar',
        title: 'Cube measurements',
        categories: ['Volume', 'Surface area', 'Face diagonal', 'Space diagonal'],
        series: [{ name: 'Size', values: [+volume.toFixed(4), +surface.toFixed(4), +face.toFixed(4), +space.toFixed(4)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Volume: V = a³ = ${fmt(+volume.toFixed(6))}`,
        `Surface area: A = 6a² = ${fmt(+surface.toFixed(6))}`,
        `Face diagonal: a√2 = ${fmt(+face.toFixed(6))}`,
        `Space diagonal: a√3 = ${fmt(+space.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['V = a³', 'A = 6a²', 'Face diagonal = a√2', 'Space diagonal = a√3'],
    body: [
      'A cube has six identical square faces and twelve equal edges, so every measurement follows from the edge length alone.',
      'Enter the edge in any one unit. Volume comes out in that unit cubed and surface area in that unit squared; the diagonals are in the unit itself. Values are rounded for display only.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Edge 5: volume 125, surface area 150, face diagonal ≈ 7.0711 and space diagonal ≈ 8.6603. Edge 2: volume 8, surface area 24.'],
      },
    ],
    faq: [
      { q: 'What is the volume of a cube with edge 5?', a: '125 cubic units: 5 × 5 × 5 = 125.' },
      { q: 'What is the surface area of a cube with edge 5?', a: '150 square units: 6 × 25 = 150.' },
      { q: 'What is the space diagonal of a cube?', a: 'The edge times √3, about 1.7321 × a. For edge 5 that is about 8.6603.' },
      { q: 'What happens if I double the edge?', a: 'Surface area grows by a factor of 4 and volume by a factor of 8.' },
      { q: 'How do I find the edge from the volume?', a: 'Take the cube root of the volume. A volume of 125 gives an edge of 5.' },
    ],
    sources: [
      { label: 'Cube (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cube' },
      { label: 'Weisstein, E. W. Cube. MathWorld', url: 'https://mathworld.wolfram.com/Cube.html' },
    ],
  },
  related: ['volume', 'cuboid-diagonal', 'regular-octahedron', 'area'],
  examples: [
    { values: { a: 5 }, expect: { volume: 125, surface: 150, face: 7.0710678118654755, space: 8.660254037844386 }, tolerance: 1e-9 },
    { values: { a: 2 }, expect: { volume: 8, surface: 24, face: 2.8284271247461903, space: 3.4641016151377544 }, tolerance: 1e-9 },
  ],
});
