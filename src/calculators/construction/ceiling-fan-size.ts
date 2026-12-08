import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (x: number, d = 1) => Number(x.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

// ENERGY STAR "Ceiling fan basics" table (American Lighting Association): room area -> blade span in inches.
const BANDS: { max: number; lo: number; hi: number; label: string }[] = [
  { max: 75, lo: 29, hi: 36, label: 'Up to 75' },
  { max: 144, lo: 36, hi: 42, label: '76 to 144' },
  { max: 225, lo: 44, hi: 44, label: '145 to 225' },
  { max: 400, lo: 50, hi: 54, label: '226 to 400' },
];

export default defineCalculator({
  slug: 'ceiling-fan-size',
  title: 'Ceiling Fan Size Calculator by Room',
  category: 'construction',
  description: 'Find the right ceiling fan blade span for your room from its length and width, using the ENERGY STAR sizing table, plus the rule for where to hang it.',
  keywords: ['ceiling fan size calculator', 'what size ceiling fan for my room', 'ceiling fan size chart', 'ceiling fan blade span by room size', 'ceiling fan sizing'],
  updated: '2026-12-08',
  inputs: [
    { id: 'length', label: 'Room length', type: 'number', suffix: 'ft', default: 14, min: 1, step: 0.5, info: 'The longest side of the room, in feet.' },
    { id: 'width', label: 'Room width', type: 'number', suffix: 'ft', default: 12, min: 1, step: 0.5, info: 'The shorter side of the room, in feet.' },
  ],
  outputs: [
    { id: 'area', label: 'Room area', format: 'number', precision: 1, suffix: 'sq ft', info: 'Length times width.' },
    { id: 'minSpan', label: 'Smallest blade span', format: 'number', precision: 0, suffix: 'in', primary: true, info: 'The low end of the suggested blade span for this room area.' },
    { id: 'maxSpan', label: 'Largest blade span', format: 'number', precision: 0, suffix: 'in', info: 'The high end of the suggested blade span for this room area.' },
  ],
  compute: (v) => {
    const L = num(v.length), W = num(v.width);
    if (L === null || W === null) return { area: null };
    if (L <= 0 || W <= 0) return { area: null, error: 'Length and width must be above 0.' };
    const area = L * W;
    const idx = BANDS.findIndex((b) => area <= b.max);
    if (idx < 0) return { area, error: `At ${fmt(area)} sq ft the room is over the 400 sq ft the sizing table covers. Use two or more fans, or a large-room fan, and check the maker's coverage rating.` };
    const b = BANDS[idx];
    return {
      area,
      minSpan: b.lo,
      maxSpan: b.hi,
      tone: 'ok',
      badge: b.lo === b.hi ? `${b.lo} in fan` : `${b.lo} to ${b.hi} in fan`,
      chart: {
        type: 'bar' as const,
        title: 'Largest suggested blade span by room area (inches)',
        categories: BANDS.map((x) => `${x.label} sq ft`),
        series: [{ name: 'Largest span', values: BANDS.map((x) => x.hi) }],
        format: { suffix: 'in' },
        highlight: idx,
      },
      steps: [
        `Area = ${fmt(L)} x ${fmt(W)} = ${fmt(area)} sq ft.`,
        `${fmt(area)} sq ft falls in the ${b.label} sq ft band, which suggests a ${b.lo === b.hi ? `${b.lo} in` : `${b.lo} to ${b.hi} in`} blade span.`,
      ],
      note: 'This is a rule of thumb. Ceiling height, room shape and how you use the room can change the best choice. Mount the fan at least 7 ft above the floor and 18 in from walls, and follow the maker\'s instructions.',
    };
  },
  content: {
    formula: [
      'Room area = length x width',
      'Up to 75 sq ft: 29 to 36 in; 76 to 144 sq ft: 36 to 42 in',
      '145 to 225 sq ft: 44 in; 226 to 400 sq ft: 50 to 54 in',
    ],
    body: [
      'Ceiling fans are sized by blade span, the diameter of the circle the blades sweep. A fan that is too small barely moves the air, and one that is too big can feel like a gale in a small room.',
      'Enter the length and width of the room. The calculator multiplies them to get the floor area and looks up the blade span ENERGY STAR suggests for that area. The table it uses comes from the American Lighting Association.',
      'For the fan itself, ENERGY STAR advises hanging it near the middle of the room, at least 7 feet above the floor and 18 inches from the walls. With a high ceiling, 8 to 9 feet above the floor moves air best.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 14 ft by 12 ft bedroom is 14 x 12 = 168 sq ft. That is in the 145 to 225 sq ft band, so the suggested blade span is 44 in.',
          'A 20 ft by 15 ft living room is 300 sq ft, in the 226 to 400 sq ft band, so look at 50 to 54 in fans.',
        ],
      },
    ],
    faq: [
      { q: 'What size ceiling fan do I need for a 12 by 12 room?', a: '12 x 12 = 144 sq ft, which is the top of the 76 to 144 sq ft band, so a 36 to 42 in blade span.' },
      { q: 'What size fan for a 14 by 12 bedroom?', a: 'The area is 168 sq ft, so the suggested blade span is 44 in.' },
      { q: 'What if my room is over 400 sq ft?', a: 'The table stops at 400 sq ft. For bigger rooms use more than one fan or a large-room model, and check the coverage the maker states.' },
      { q: 'Does ceiling height change the size?', a: 'The table uses floor area only. Ceiling height affects how far the fan hangs on a downrod, not the blade span you pick.' },
    ],
    sources: [
      { label: 'ENERGY STAR: Ceiling fan basics (sizing table from the American Lighting Association)', url: 'https://www.energystar.gov/products/ceiling_fans/ceiling_fan_basics' },
    ],
  },
  related: ['ceiling-fan-cost', 'square-footage', 'room-lumens-needed', 'paint'],
  examples: [
    // 14 x 12 = 168 -> 145-225 band: 44.
    { values: { length: 14, width: 12 }, expect: { area: 168, minSpan: 44, maxSpan: 44 } },
    // 12 x 12 = 144 -> 76-144 band: 36 to 42.
    { values: { length: 12, width: 12 }, expect: { area: 144, minSpan: 36, maxSpan: 42 } },
    // 10 x 7.5 = 75 -> up to 75: 29 to 36.
    { values: { length: 10, width: 7.5 }, expect: { area: 75, minSpan: 29, maxSpan: 36 } },
    // 20 x 15 = 300 -> 226-400: 50 to 54.
    { values: { length: 20, width: 15 }, expect: { area: 300, minSpan: 50, maxSpan: 54 } },
    { values: { length: 0, width: 12 }, expect: { error: 'Length and width must be above 0.' } },
  ],
});
