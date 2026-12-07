import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'triangular-prism-volume',
  title: 'Triangular Prism Volume Calculator',
  category: 'math',
  description: 'Find the volume of a triangular prism from the triangle base, triangle height and prism length, with the cross-section area and steps shown.',
  keywords: ['triangular prism volume calculator', 'volume of a triangular prism', 'triangular prism formula', 'cross section area times length', 'prism volume'],
  updated: '2026-12-07',
  inputs: [
    { id: 'b', label: 'Triangle base', type: 'number', default: 6, min: 0, step: 0.1, info: 'Base of the triangular end face.' },
    { id: 'h', label: 'Triangle height', type: 'number', default: 4, min: 0, step: 0.1, info: 'Perpendicular height of the triangular end face.' },
    { id: 'l', label: 'Prism length', type: 'number', default: 10, min: 0, step: 0.1, info: 'Distance between the two triangular ends.' },
  ],
  outputs: [
    { id: 'volume', label: 'Volume', format: 'number', precision: 4, primary: true, info: '½ × base × height × length.' },
    { id: 'area', label: 'Triangle area', format: 'number', precision: 4, info: '½ × base × height of the end face.' },
  ],
  compute: (v) => {
    const b = num(v.b), h = num(v.h), l = num(v.l);
    if (b === null || h === null || l === null) return { volume: null };
    if (b <= 0 || h <= 0 || l <= 0) return { volume: null, error: 'Triangle base, triangle height and length must all be above 0.' };
    const area = (b * h) / 2;
    const volume = area * l;
    return {
      volume,
      area,
      tone: 'ok',
      badge: 'Triangular prism',
      note: `A triangular prism with an end face of ${fmt(+area.toFixed(4))} square units and length ${fmt(l)} has a volume of ${fmt(+volume.toFixed(4))} cubic units.`,
      chart: {
        type: 'bar',
        title: 'Dimensions',
        categories: ['Triangle base', 'Triangle height', 'Length'],
        series: [{ name: 'Size', values: [b, h, l] }],
        format: { format: 'number' },
      },
      steps: [
        `Triangle area = ${fmt(b)} × ${fmt(h)} ÷ 2 = ${fmt(+area.toFixed(6))}`,
        `Volume = ${fmt(+area.toFixed(6))} × ${fmt(l)} = ${fmt(+volume.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['V = ½ × base × height × length'],
    body: [
      'A triangular prism is a triangle stretched along a straight line, like a tent or a wedge of cheese. Its volume is the area of the triangular end multiplied by the length.',
      'Enter the base and perpendicular height of the triangle, then the length of the prism. All three must use the same unit; the volume comes out in that unit cubed.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Triangle base 6, height 4 and length 10. The triangle area is 6 × 4 ÷ 2 = 12, so the volume is 12 × 10 = 120. Base 5, height 3 and length 8 give a triangle area of 7.5 and a volume of 60.'],
      },
    ],
    faq: [
      { q: 'What is the volume of a triangular prism with base 6, height 4 and length 10?', a: '120 cubic units: the triangle area is 12 and 12 × 10 = 120.' },
      { q: 'Which height do I use?', a: 'The height of the triangle, measured at a right angle to its base, not the slanted side and not the prism length.' },
      { q: 'Does it work for any triangle?', a: 'Yes, any triangle, as long as you use its base and the perpendicular height to that base.' },
      { q: 'How do I get the volume in litres?', a: 'Measure everything in decimetres, or convert: 1 cubic metre is 1,000 litres and 1,000 cubic centimetres is 1 litre.' },
      { q: 'Is this the same as any prism?', a: 'The idea is the same: cross-section area times length. Only the cross-section area formula changes with the shape.' },
    ],
    sources: [
      { label: 'Prism (geometry) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Prism_(geometry)' },
      { label: 'Weisstein, E. W. Prism. MathWorld', url: 'https://mathworld.wolfram.com/Prism.html' },
    ],
  },
  related: ['volume', 'triangle', 'square-pyramid-volume', 'area'],
  examples: [
    // 6*4/2 = 12; 12*10 = 120
    { values: { b: 6, h: 4, l: 10 }, expect: { volume: 120, area: 12 }, tolerance: 1e-9 },
    // 5*3/2 = 7.5; 7.5*8 = 60
    { values: { b: 5, h: 3, l: 8 }, expect: { volume: 60, area: 7.5 }, tolerance: 1e-9 },
  ],
});
