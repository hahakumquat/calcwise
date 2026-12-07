import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'square-pyramid-volume',
  title: 'Square Pyramid Volume Calculator',
  category: 'math',
  description: 'Find the volume, slant height and surface area of a square pyramid from its base edge and height, with the formulas and steps shown.',
  keywords: ['square pyramid volume calculator', 'volume of a square pyramid', 'pyramid surface area', 'pyramid slant height', 'pyramid formula'],
  updated: '2026-12-07',
  inputs: [
    { id: 'a', label: 'Base edge', type: 'number', default: 6, min: 0, step: 0.1, info: 'Length of one side of the square base.' },
    { id: 'h', label: 'Height', type: 'number', default: 4, min: 0, step: 0.1, info: 'Vertical distance from the base to the apex.' },
  ],
  outputs: [
    { id: 'volume', label: 'Volume', format: 'number', precision: 4, primary: true, info: 'Base edge² × height ÷ 3.' },
    { id: 'slant', label: 'Slant height', format: 'number', precision: 4, info: 'Height of a triangular face: √(h² + (a/2)²).' },
    { id: 'surface', label: 'Total surface area', format: 'number', precision: 4, info: 'Base plus four triangular faces.' },
  ],
  compute: (v) => {
    const a = num(v.a), h = num(v.h);
    if (a === null || h === null) return { volume: null };
    if (a <= 0 || h <= 0) return { volume: null, error: 'Base edge and height must both be above 0.' };
    const base = a * a;
    const volume = (base * h) / 3;
    const slant = Math.sqrt(h * h + (a / 2) * (a / 2));
    const lateral = 2 * a * slant;
    const surface = base + lateral;
    return {
      volume,
      slant,
      surface,
      tone: 'ok',
      badge: 'Square pyramid',
      note: `A square pyramid with base edge ${fmt(a)} and height ${fmt(h)} has a volume of ${fmt(+volume.toFixed(4))} cubic units.`,
      chart: {
        type: 'bar',
        title: 'Base area and lateral area',
        categories: ['Base area', 'Four faces', 'Total'],
        series: [{ name: 'Area', values: [+base.toFixed(4), +lateral.toFixed(4), +surface.toFixed(4)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Volume = ${fmt(a)}² × ${fmt(h)} ÷ 3 = ${fmt(+volume.toFixed(6))}`,
        `Slant height = √(${fmt(h)}² + (${fmt(a)} ÷ 2)²) = ${fmt(+slant.toFixed(6))}`,
        `Surface area = ${fmt(a)}² + 2 × ${fmt(a)} × ${fmt(+slant.toFixed(6))} = ${fmt(+surface.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['V = a² × h ÷ 3', 'Slant height = √(h² + (a ÷ 2)²)', 'Surface area = a² + 2 × a × slant height'],
    body: [
      'A square pyramid has a square base and four triangular faces that meet at the apex. Its volume is one third of the base area times the height, the same one-third rule as for a cone.',
      'Enter the base edge and the vertical height. The slant height is the height of each triangular face and is used for the surface area. This assumes a right pyramid, with the apex directly above the centre of the base.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Base edge 6 and height 4: volume = 36 × 4 ÷ 3 = 48. Slant height = √(16 + 9) = 5, so the four faces total 2 × 6 × 5 = 60 and the surface area is 36 + 60 = 96. Base edge 10 and height 12 give a volume of 400, a slant height of 13 and a surface area of 360.'],
      },
    ],
    faq: [
      { q: 'What is the volume of a square pyramid with base 6 and height 4?', a: '48 cubic units: 6² × 4 ÷ 3 = 48.' },
      { q: 'Why divide by 3?', a: 'A pyramid fills one third of the prism with the same base and height.' },
      { q: 'What is slant height?', a: 'The height of one triangular face, measured from the middle of a base edge up to the apex. It is 5 in the example.' },
      { q: 'Is the height the same as the slant height?', a: 'No. Height is vertical to the base. Slant height runs along a face and is always longer.' },
      { q: 'Does this work for a pyramid with the apex off-centre?', a: 'The volume does, since it only needs base area and vertical height. The slant height and surface area assume a right pyramid.' },
    ],
    sources: [
      { label: 'Pyramid (geometry) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Pyramid_(geometry)' },
      { label: 'Weisstein, E. W. Pyramid. MathWorld', url: 'https://mathworld.wolfram.com/Pyramid.html' },
    ],
  },
  related: ['volume', 'cone-frustum', 'triangular-prism-volume', 'area'],
  examples: [
    // 36*4/3 = 48; slant 5; surface 36+60 = 96
    { values: { a: 6, h: 4 }, expect: { volume: 48, slant: 5, surface: 96 }, tolerance: 1e-9 },
    // 100*12/3 = 400; slant 13; surface 100+260 = 360
    { values: { a: 10, h: 12 }, expect: { volume: 400, slant: 13, surface: 360 }, tolerance: 1e-9 },
  ],
});
