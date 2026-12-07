import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'annulus-area',
  title: 'Annulus Area Calculator',
  category: 'math',
  description: 'Find the area of a ring-shaped annulus from its outer and inner radius, plus its width and the circumference of both edges.',
  keywords: ['annulus area calculator', 'area of a ring', 'washer area', 'area between two circles', 'circular ring area formula'],
  updated: '2026-12-07',
  inputs: [
    { id: 'R', label: 'Outer radius', type: 'number', default: 10, min: 0, step: 0.1, info: 'Radius of the outer circle.' },
    { id: 'r', label: 'Inner radius', type: 'number', default: 6, min: 0, step: 0.1, info: 'Radius of the hole. Zero gives a full disc.' },
  ],
  outputs: [
    { id: 'area', label: 'Ring area', format: 'number', precision: 4, primary: true, info: 'π (R² − r²).' },
    { id: 'width', label: 'Ring width', format: 'number', precision: 4, info: 'Outer radius minus inner radius, the distance across the ring.' },
    { id: 'edges', label: 'Both edges combined', format: 'number', precision: 4, info: '2π (R + r): outer plus inner circumference.' },
  ],
  compute: (v) => {
    const R = num(v.R), r = num(v.r);
    if (R === null || r === null) return { area: null };
    if (R <= 0) return { area: null, error: 'Outer radius must be above 0.' };
    if (r < 0) return { area: null, error: 'Inner radius cannot be negative.' };
    if (r >= R) return { area: null, error: 'Inner radius must be smaller than the outer radius.' };
    const outer = Math.PI * R * R;
    const hole = Math.PI * r * r;
    const area = outer - hole;
    const slices = [{ label: 'Ring', value: area }, { label: 'Hole', value: hole }].filter((s) => s.value > 0);
    return {
      area,
      width: R - r,
      edges: 2 * Math.PI * (R + r),
      tone: 'ok',
      badge: `${fmt(+((area / outer) * 100).toFixed(1))}% of the full disc`,
      note: `A ring with outer radius ${fmt(R)} and inner radius ${fmt(r)} has an area of ${fmt(+area.toFixed(4))} square units.`,
      chart: {
        type: 'donut',
        title: 'Ring versus hole',
        slices,
        format: { format: 'number' },
        centerLabel: 'Ring area',
        centerValue: fmt(+area.toFixed(2)),
      },
      steps: [
        `Outer circle = π × ${fmt(R)}² = ${fmt(+outer.toFixed(6))}`,
        `Inner circle = π × ${fmt(r)}² = ${fmt(+hole.toFixed(6))}`,
        `Ring area = ${fmt(+outer.toFixed(6))} − ${fmt(+hole.toFixed(6))} = ${fmt(+area.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Area = π (R² − r²)'],
    body: [
      'An annulus is the flat ring between two circles that share a centre, like a washer, a flat pipe end or a running track seen from above. Its area is the big circle minus the hole.',
      'Enter the outer and inner radius in the same unit. If you have diameters, halve them first. The result is in that unit squared.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Outer radius 10 and inner radius 6. Area = π × (100 − 36) = 64π = 201.06. The width is 4. For outer 6 and inner 3, area = π × (36 − 9) = 27π = 84.82.'],
      },
    ],
    faq: [
      { q: 'What is the area of a ring with outer radius 10 and inner radius 6?', a: 'About 201.06 square units, which is 64π.' },
      { q: 'Can I use diameters?', a: 'Halve each diameter to get a radius first. A 20 cm outer and 12 cm inner diameter is the same ring as the example.' },
      { q: 'What does the width mean?', a: 'The distance across the ring, outer radius minus inner radius: 4 in the example.' },
      { q: 'What if the inner radius is 0?', a: 'The shape is a full disc and the area is π R².' },
      { q: 'Why not subtract the radii first?', a: 'Area depends on the squares. (10 − 6)² × π would be 50.27, which is wrong; the correct value is π (10² − 6²).' },
    ],
    sources: [
      { label: 'Annulus (mathematics) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Annulus_(mathematics)' },
      { label: 'Weisstein, E. W. Annulus. MathWorld', url: 'https://mathworld.wolfram.com/Annulus.html' },
    ],
  },
  related: ['circle', 'area', 'torus-calculator', 'ellipse-calculator', 'kite-area'],
  examples: [
    // pi*(100-36) = 64pi = 201.0619298; width 4; edges 2pi*16 = 100.5309649
    { values: { R: 10, r: 6 }, expect: { area: 201.06192982974676, width: 4, edges: 100.53096491487338 }, tolerance: 1e-9 },
    // pi*(36-9) = 27pi = 84.8230016; width 3; edges 2pi*9 = 56.5486678
    { values: { R: 6, r: 3 }, expect: { area: 84.82300164692441, width: 3, edges: 56.548667764616276 }, tolerance: 1e-9 },
  ],
});
