import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const ball = (d: number) => (Math.PI * d * d * d) / 6; // cubic inches

export default defineCalculator({
  slug: 'snowman-snow-volume',
  title: 'Snowman Snow Volume and Weight Calculator',
  category: 'everyday',
  description: 'Find how much snow a three-ball snowman needs and what it weighs, from the diameters of the base, middle and head and the density of your snow.',
  keywords: ['how much snow to build a snowman', 'snowman volume', 'how much does a snowman weigh', 'snowman weight', 'snowman calculator', 'snow density'],
  updated: '2026-12-02',
  inputs: [
    { id: 'base', label: 'Base diameter', type: 'number', default: 24, min: 1, max: 120, step: 1, suffix: 'in', info: 'Width of the bottom ball in inches.' },
    { id: 'middle', label: 'Middle diameter', type: 'number', default: 18, min: 1, max: 120, step: 1, suffix: 'in', info: 'Width of the middle ball in inches.' },
    { id: 'head', label: 'Head diameter', type: 'number', default: 12, min: 1, max: 120, step: 1, suffix: 'in', info: 'Width of the head in inches.' },
    { id: 'density', label: 'Snow density (editable)', type: 'number', default: 12, min: 1, max: 60, step: 1, suffix: 'lb/ft³', info: 'Weight of one cubic foot of packed snow. Dry powder is lighter, wet packing snow is heavier. Packed snow is often 10 to 25 lb/ft³.' },
  ],
  outputs: [
    { id: 'ft3', label: 'Snow needed', format: 'number', precision: 3, suffix: 'ft³', primary: true, info: 'Sum of the three sphere volumes, converted from cubic inches (1 ft³ = 1,728 in³).' },
    { id: 'lb', label: 'Snowman weight', format: 'number', precision: 1, suffix: 'lb', info: 'Cubic feet of snow times the density you entered.' },
    { id: 'in3', label: 'Volume', format: 'number', precision: 0, suffix: 'in³', info: 'Total volume in cubic inches.' },
  ],
  compute: (v) => {
    const b = num(v.base), m = num(v.middle), h = num(v.head), d = num(v.density);
    if (b === null || m === null || h === null || d === null) return { ft3: null };
    if (b <= 0 || m <= 0 || h <= 0 || d <= 0) return { ft3: null, error: 'Enter sizes and density above zero.' };
    if (b > 120 || m > 120 || h > 120 || d > 60) return { ft3: null, error: 'Keep each diameter at 120 inches or less and the density at 60 lb/ft³ or less.' };
    const vb = ball(b), vm = ball(m), vh = ball(h);
    const in3 = vb + vm + vh;
    const ft3 = in3 / 1728;
    const lb = ft3 * d;
    return {
      ft3, lb, in3,
      tone: 'good',
      badge: `About ${fmt(lb, 0)} lb of snow`,
      note: 'Assumes three perfect spheres. Real snowballs are a little squashed and packed snow varies, so treat the weight as a good estimate.',
      chart: {
        type: 'bar',
        title: 'Snow by ball (cubic feet)',
        categories: ['Base', 'Middle', 'Head'],
        series: [{ name: 'Cubic feet', values: [+(vb / 1728).toFixed(3), +(vm / 1728).toFixed(3), +(vh / 1728).toFixed(3)] }],
        format: { format: 'number', suffix: 'ft³' },
      },
      steps: [
        `Each ball = π × d³ ÷ 6: base ${fmt(vb, 1)} in³, middle ${fmt(vm, 1)} in³, head ${fmt(vh, 1)} in³`,
        `Total = ${fmt(in3, 1)} in³ ÷ 1,728 = ${fmt(ft3, 3)} ft³`,
        `Weight = ${fmt(ft3, 3)} ft³ × ${fmt(d)} lb/ft³ = ${fmt(lb, 1)} lb`,
      ],
    };
  },
  content: {
    formula: ['Ball volume = π × diameter³ ÷ 6', 'Cubic feet = total cubic inches ÷ 1,728', 'Weight = cubic feet × snow density'],
    body: [
      'A snowman is three spheres stacked up, so the snow you need is the sum of three sphere volumes. Enter the diameter of each ball and the density of your snow to see the volume and the weight.',
      'Volume grows with the cube of the width. A 24 inch base holds about 4.2 cubic feet of snow, while a 12 inch head holds only 0.52, so the bottom ball is most of the work.',
      'Density depends on the snow. Light, dry snow can be well under 10 pounds per cubic foot, while wet, packed snow is much heavier. The default of 12 lb/ft³ is an editable placeholder, so change it if you know better.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Balls of 24, 18 and 12 inches hold 7,238.2 + 3,053.6 + 904.8 = 11,196.6 cubic inches, which is 6.480 cubic feet. At 12 lb/ft³ the snowman weighs about 77.8 pounds.'],
      },
    ],
    faq: [
      { q: 'How much snow do I need for a snowman?', a: 'A snowman with 24, 18 and 12 inch balls needs about 6.48 cubic feet of snow.' },
      { q: 'How much does a snowman weigh?', a: 'At 12 lb/ft³, that same snowman weighs about 77.8 pounds. Wet snow at a higher density weighs more.' },
      { q: 'Why is the base so heavy?', a: 'Volume scales with the cube of the diameter, so doubling the width makes a ball eight times bigger.' },
      { q: 'Does it include the hat and nose?', a: 'No. Only the three snow balls are counted.' },
    ],
  },
  related: ['snow-water-equivalent', 'snow-day-makeup', 'backyard-ice-rink-water'],
  examples: [
    // pi/6 x (13824 + 5832 + 1728) = 11196.64 in3; /1728 = 6.47963 ft3; x12 = 77.7556 lb
    { values: { base: 24, middle: 18, head: 12, density: 12 }, expect: { ft3: 6.4796, lb: 77.7556, in3: 11196.64 }, tolerance: 1e-4 },
  ],
});
