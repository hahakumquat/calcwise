import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'cuboid-diagonal',
  title: 'Cuboid Diagonal Calculator',
  category: 'math',
  description: 'Find the space diagonal of a rectangular box from its length, width and height, plus its volume and surface area, with steps shown.',
  keywords: ['cuboid diagonal calculator','space diagonal of a rectangular prism','box diagonal calculator','diagonal of a rectangular box','3d pythagorean theorem'],
  updated: '2026-12-07',
  inputs: [
    { id: 'l', label: 'Length', type: 'number', default: 3, min: 0, step: 0.1, info: 'Length of the box.' },
    { id: 'w', label: 'Width', type: 'number', default: 4, min: 0, step: 0.1, info: 'Width of the box, in the same unit.' },
    { id: 'h', label: 'Height', type: 'number', default: 12, min: 0, step: 0.1, info: 'Height of the box, in the same unit.' },
  ],
  outputs: [
    { id: 'diag', label: 'Space diagonal', format: 'number', precision: 4, primary: true, info: '√(l² + w² + h²), corner to opposite corner.' },
    { id: 'volume', label: 'Volume', format: 'number', precision: 4, info: 'Space inside the box: length times width times height.' },
    { id: 'surface', label: 'Surface area', format: 'number', precision: 4, info: '2(lw + lh + wh).' },
  ],
  compute: (v) => {
    const l = num(v.l), w = num(v.w), h = num(v.h);
    if (l === null || w === null || h === null) return { diag: null };
    if (l <= 0 || w <= 0 || h <= 0) return { diag: null, error: 'Length, width and height must all be above 0.' };
    const diag = Math.sqrt(l * l + w * w + h * h);
    const volume = l * w * h;
    const surface = 2 * (l * w + l * h + w * h);
    return {
      diag,
      volume,
      surface,
      tone: 'ok',
      badge: 'Rectangular box',
      note: `A box ${fmt(l)} × ${fmt(w)} × ${fmt(h)} has a space diagonal of ${fmt(+diag.toFixed(4))}, a volume of ${fmt(+volume.toFixed(4))} and a surface area of ${fmt(+surface.toFixed(4))}.`,
      chart: {
        type: 'bar',
        title: 'Box dimensions and diagonal',
        categories: ['Length', 'Width', 'Height', 'Space diagonal'],
        series: [{ name: 'Length units', values: [l, w, h, +diag.toFixed(4)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Space diagonal = √(${fmt(l)}² + ${fmt(w)}² + ${fmt(h)}²) = ${fmt(+diag.toFixed(6))}`,
        `Volume = ${fmt(l)} × ${fmt(w)} × ${fmt(h)} = ${fmt(+volume.toFixed(6))}`,
        `Surface area = 2(lw + lh + wh) = ${fmt(+surface.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Space diagonal = √(l² + w² + h²)', 'V = l × w × h', 'A = 2(lw + lh + wh)'],
    body: [
      'The space diagonal of a rectangular box runs from one corner through the inside to the opposite corner. It is the three-dimensional version of the Pythagorean theorem.',
      'It tells you the longest straight item that fits inside a box, for example a rod in a crate. Enter all three sides in the same unit. Results are rounded for display.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A 3 × 4 × 12 box: diagonal √(9 + 16 + 144) = √169 = 13, volume 144 and surface area 192. A 2 × 3 × 6 box: diagonal √49 = 7, volume 36 and surface area 72.'],
      },
    ],
    faq: [
      { q: 'What is the diagonal of a 3 × 4 × 12 box?', a: '13: √(9 + 16 + 144) = √169 = 13.' },
      { q: 'What is the longest rod that fits in a box?', a: 'The space diagonal. A rod longer than it cannot fit, whatever the angle.' },
      { q: 'How is it different from a face diagonal?', a: 'A face diagonal crosses one flat side, √(l² + w²) for the base. The space diagonal passes through the inside of the box.' },
      { q: 'Does the unit matter?', a: 'Only that all three sides share one unit. The diagonal comes out in that unit, volume cubed and surface area squared.' },
      { q: 'What about a cube?', a: 'For a cube of edge a the space diagonal is a√3. The cube calculator covers that case.' },
    ],
    sources: [
      { label: 'Cuboid (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cuboid' },
      { label: 'Weisstein, E. W. Cuboid. MathWorld', url: 'https://mathworld.wolfram.com/Cuboid.html' },
    ],
  },
  related: ['volume', 'cube-calculator', 'pythagorean-theorem', 'area'],
  examples: [
    { values: { l: 3, w: 4, h: 12 }, expect: { diag: 13, volume: 144, surface: 192 }, tolerance: 1e-9 },
    { values: { l: 2, w: 3, h: 6 }, expect: { diag: 7, volume: 36, surface: 72 }, tolerance: 1e-9 },
  ],
});
