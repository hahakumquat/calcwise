import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'hollow-cylinder-volume',
  title: 'Hollow Cylinder (Tube) Volume Calculator',
  category: 'math',
  description: 'Find the material volume of a hollow cylinder or pipe from its outer radius, inner radius and length, with the wall thickness and steps shown.',
  keywords: ['hollow cylinder volume calculator', 'tube volume calculator', 'pipe material volume', 'volume of a hollow cylinder', 'cylindrical shell volume'],
  updated: '2026-12-07',
  inputs: [
    { id: 'R', label: 'Outer radius', type: 'number', default: 5, min: 0, step: 0.1, info: 'Radius of the outside of the tube.' },
    { id: 'r', label: 'Inner radius', type: 'number', default: 3, min: 0, step: 0.1, info: 'Radius of the hollow inside. Must be smaller than the outer radius.' },
    { id: 'h', label: 'Length', type: 'number', default: 10, min: 0, step: 0.1, info: 'Length of the tube.' },
  ],
  outputs: [
    { id: 'volume', label: 'Material volume', format: 'number', precision: 4, primary: true, info: 'π × length × (outer² − inner²).' },
    { id: 'bore', label: 'Hollow volume', format: 'number', precision: 4, info: 'The empty space inside: π × inner² × length.' },
    { id: 'wall', label: 'Wall thickness', format: 'number', precision: 4, info: 'Outer radius minus inner radius.' },
  ],
  compute: (v) => {
    const R = num(v.R), r = num(v.r), h = num(v.h);
    if (R === null || r === null || h === null) return { volume: null };
    if (R <= 0 || h <= 0) return { volume: null, error: 'Outer radius and length must be above 0.' };
    if (r < 0) return { volume: null, error: 'Inner radius cannot be negative.' };
    if (r >= R) return { volume: null, error: 'Inner radius must be smaller than the outer radius.' };
    const volume = Math.PI * h * (R * R - r * r);
    const bore = Math.PI * h * r * r;
    const wall = R - r;
    return {
      volume,
      bore,
      wall,
      tone: 'ok',
      badge: 'Hollow cylinder',
      note: `A tube with outer radius ${fmt(R)}, inner radius ${fmt(r)} and length ${fmt(h)} holds ${fmt(+volume.toFixed(4))} cubic units of material around ${fmt(+bore.toFixed(4))} cubic units of empty space.`,
      chart: {
        type: 'bar',
        title: 'Material vs hollow volume',
        categories: ['Material', 'Hollow'],
        series: [{ name: 'Volume', values: [+volume.toFixed(4), +bore.toFixed(4)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Volume = π × ${fmt(h)} × (${fmt(R)}² − ${fmt(r)}²) = ${fmt(+volume.toFixed(6))}`,
        `Wall thickness = ${fmt(R)} − ${fmt(r)} = ${fmt(+wall.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['V = π × h × (R² − r²)'],
    body: [
      'A hollow cylinder, such as a pipe or tube, is a big cylinder with a smaller one removed from the middle. Its material volume is the difference of the two circle areas times the length.',
      'Enter the outer radius, the inner radius and the length in one unit. If you know diameters, halve them first. Multiply the volume by a material density to estimate weight.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Outer radius 5, inner radius 3 and length 10: V = π × 10 × (25 − 9) = 160π ≈ 502.6548. The hollow part is π × 9 × 10 ≈ 282.7433. Outer radius 6, inner radius 4 and length 4 give 80π ≈ 251.3274.'],
      },
    ],
    faq: [
      { q: 'What is the volume of a tube with outer radius 5, inner radius 3 and length 10?', a: 'About 502.6548 cubic units, which is 160π.' },
      { q: 'Do I use diameters or radii?', a: 'Radii. Halve a diameter to get a radius.' },
      { q: 'How do I find the weight?', a: 'Multiply the material volume by the density, keeping the units consistent.' },
      { q: 'What is the hollow volume?', a: 'The empty space inside, π × inner radius² × length. It is about 282.7433 in the example.' },
      { q: 'Does it include the end caps?', a: 'No. It is an open tube, so the volume is just the wall material.' },
    ],
    sources: [
      { label: 'Cylinder (geometry) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cylinder' },
      { label: 'Weisstein, E. W. Cylindrical Shell. MathWorld', url: 'https://mathworld.wolfram.com/CylindricalShell.html' },
    ],
  },
  related: ['volume', 'annulus-area', 'capsule-volume', 'cone-frustum'],
  examples: [
    // pi*10*(25-9) = 160 pi; bore 90 pi; wall 2
    { values: { R: 5, r: 3, h: 10 }, expect: { volume: 160 * Math.PI, bore: 90 * Math.PI, wall: 2 }, tolerance: 1e-9 },
    // pi*4*(36-16) = 80 pi; bore 64 pi; wall 2
    { values: { R: 6, r: 4, h: 4 }, expect: { volume: 80 * Math.PI, bore: 64 * Math.PI, wall: 2 }, tolerance: 1e-9 },
  ],
});
