import { defineCalculator } from '../../lib/types';
import { num, gcd } from '../../lib/math';

const SIXTEENTHS = Array.from({ length: 16 }, (_, i) => {
  const g = gcd(i, 16) || 16;
  return { value: String(i), label: i === 0 ? '0' : `${i / g}/${16 / g}` };
});

function describe(s: number): string {
  const sign = s < 0 ? '−' : '';
  const a = Math.abs(s);
  const ft = Math.floor(a / 192);
  const inch = Math.floor((a % 192) / 16);
  const sx = a % 16;
  const g = sx ? gcd(sx, 16) : 1;
  const frac = sx ? ` ${sx / g}/${16 / g}` : '';
  return `${sign}${ft} ft ${inch}${frac} in`;
}

export default defineCalculator({
  slug: 'feet-inches-calculator',
  title: 'Feet and Inches Calculator',
  seoTitle: 'Feet and Inches Calculator: Add or Subtract',
  metaDescription: 'Add or subtract two measurements in feet, inches and sixteenths of an inch. See the answer as feet and inches, total inches, decimal feet and centimetres.',
  category: 'construction',
  description: 'Add or subtract two measurements given in feet, inches and sixteenths, and see the result as feet and inches, total inches, decimal feet and centimetres.',
  keywords: ['feet and inches calculator', 'add feet and inches', 'subtract feet and inches', 'tape measure calculator', 'inches fraction calculator', 'add inches and fractions'],
  updated: '2026-11-30',
  inputs: [
    { id: 'op', label: 'Operation', type: 'select', segmented: true, default: 'add', options: [{ value: 'add', label: 'Add' }, { value: 'sub', label: 'Subtract' }], info: 'Add the second measurement to the first, or subtract it from the first.' },
    { id: 'ft1', label: 'First: feet', type: 'number', suffix: 'ft', default: 5, min: 0, step: 1, info: 'Whole feet of the first measurement.' },
    { id: 'in1', label: 'First: inches', type: 'number', suffix: 'in', default: 7, min: 0, step: 1, info: 'Whole inches of the first measurement.' },
    { id: 'sx1', label: 'First: fraction', type: 'select', default: '6', options: SIXTEENTHS, info: 'The extra fraction of an inch on a tape measure, in sixteenths.' },
    { id: 'ft2', label: 'Second: feet', type: 'number', suffix: 'ft', default: 3, min: 0, step: 1, info: 'Whole feet of the second measurement.' },
    { id: 'in2', label: 'Second: inches', type: 'number', suffix: 'in', default: 9, min: 0, step: 1, info: 'Whole inches of the second measurement.' },
    { id: 'sx2', label: 'Second: fraction', type: 'select', default: '11', options: SIXTEENTHS, info: 'The extra fraction of an inch on the second measurement, in sixteenths.' },
  ],
  outputs: [
    { id: 'result', label: 'Result', format: 'text', primary: true, info: 'The answer in feet, whole inches and a fraction reduced to its simplest form. Shown with a minus sign if a subtraction goes below zero.' },
    { id: 'totalInches', label: 'Total inches', format: 'number', precision: 4, suffix: 'in', info: 'The whole result in inches, as a decimal.' },
    { id: 'decimalFeet', label: 'Decimal feet', format: 'number', precision: 4, suffix: 'ft', info: 'The whole result in feet, as a decimal.' },
    { id: 'cm', label: 'Centimetres', format: 'number', precision: 2, suffix: 'cm', info: 'Total inches × 2.54.' },
    { id: 'sixteenths', label: 'Total sixteenths', format: 'integer', info: 'The result counted in sixteenths of an inch: feet × 192 + inches × 16 + sixteenths.' },
  ],
  compute: (v) => {
    const f1 = num(v.ft1) ?? 0;
    const i1 = num(v.in1) ?? 0;
    const f2 = num(v.ft2) ?? 0;
    const i2 = num(v.in2) ?? 0;
    const s1 = Number(v.sx1) || 0;
    const s2 = Number(v.sx2) || 0;
    if (![f1, i1, f2, i2, s1, s2].every(Number.isInteger) || [f1, i1, f2, i2].some((x) => x < 0) || [s1, s2].some((x) => x < 0 || x > 15)) {
      return { result: null, error: 'Enter whole feet and whole inches of 0 or more, and pick the fraction from the list.' };
    }
    const a = f1 * 192 + i1 * 16 + s1;
    const b = f2 * 192 + i2 * 16 + s2;
    const sub = v.op === 'sub';
    const r = sub ? a - b : a + b;
    const inches = r / 16;
    return {
      result: describe(r),
      totalInches: inches,
      decimalFeet: inches / 12,
      cm: inches * 2.54,
      sixteenths: r,
      tone: r < 0 ? 'warn' : undefined,
      badge: describe(r),
      chart: {
        type: 'bar',
        title: 'Lengths in inches',
        categories: ['First', 'Second', 'Result'],
        series: [{ name: 'Inches', values: [a / 16, b / 16, Math.abs(inches)] }],
        format: { format: 'number', precision: 2 },
        highlight: 2,
      },
      steps: [
        `First = ${f1} × 192 + ${i1} × 16 + ${s1} = ${a} sixteenths (${describe(a)})`,
        `Second = ${f2} × 192 + ${i2} × 16 + ${s2} = ${b} sixteenths (${describe(b)})`,
        `${sub ? 'Difference' : 'Sum'} = ${a} ${sub ? '−' : '+'} ${b} = ${r} sixteenths = ${describe(r)}`,
      ],
      note: r < 0 ? 'The second measurement is longer than the first, so the result is negative. The numbers show its size with a minus sign.' : undefined,
    };
  },
  content: {
    formula: ['Sixteenths = feet × 192 + inches × 16 + fraction in sixteenths', 'Result = first ± second, in sixteenths', 'Feet = result ÷ 192, then inches and fraction from the remainder', 'Centimetres = inches × 2.54'],
    body: [
      'Adding feet and inches by hand means carrying twice: sixteenths into inches, then inches into feet. This calculator turns each measurement into a single count of sixteenths of an inch (the smallest mark on most tape measures), adds or subtracts, and converts back, so nothing is lost to rounding.',
      'The answer is shown as feet, whole inches and a fraction reduced to its simplest form, so 8/16 appears as 1/2. You also get the total in inches, decimal feet and centimetres, using 2.54 cm to the inch.',
      'If a subtraction goes below zero the result is shown with a minus sign, which tells you the second length is the longer one. The calculator does not round to a larger fraction because every value is already an exact sixteenth. For unit conversions use the length converter, and for trim runs see the molding calculator.',
    ],
    faq: [
      { q: 'How do I add 5 ft 7 6/16 in and 3 ft 9 11/16 in?', a: 'In sixteenths that is 1,078 + 731 = 1,809, which is 9 ft 5 1/16 in. That is 113.0625 in, 9.4219 ft or 287.18 cm.' },
      { q: 'How do I subtract 4 ft 11 13/16 in from 10 ft 2 4/16 in?', a: '1,956 − 957 = 999 sixteenths, which is 5 ft 2 7/16 in. That is 62.4375 in, 5.2031 ft or 158.59 cm.' },
      { q: 'How many sixteenths are in a foot?', a: '192, because a foot is 12 inches and an inch is 16 sixteenths.' },
      { q: 'What happens if the answer is negative?', a: 'It is shown with a minus sign, for example when you subtract a longer length from a shorter one.' },
      { q: 'Is 4/16 in shown as a quarter?', a: 'Yes. Fractions are reduced, so 4/16 appears as 1/4 and 8/16 as 1/2.' },
    ],
    sources: [],
  },
  related: ['length-converter', 'square-footage', 'trim-molding-length'],
  examples: [
    // 5 ft 7 6/16 = 960 + 112 + 6 = 1078; 3 ft 9 11/16 = 576 + 144 + 11 = 731; sum 1809 = 9 x 192 + 81 -> 9 ft, 5 in, 1/16; 1809 / 16 = 113.0625 in; / 12 = 9.421875 ft; x 2.54 = 287.1788 cm
    { values: { op: 'add', ft1: 5, in1: 7, sx1: '6', ft2: 3, in2: 9, sx2: '11' }, expect: { result: '9 ft 5 1/16 in', sixteenths: 1809, totalInches: 113.0625, decimalFeet: 9.421875, cm: 287.1788 }, tolerance: 0.005 },
    // 10 ft 2 4/16 = 1920 + 32 + 4 = 1956; 4 ft 11 13/16 = 768 + 176 + 13 = 957; diff 999 = 5 x 192 + 39 -> 5 ft, 2 in, 7/16; 62.4375 in; 5.203125 ft; 158.59125 cm
    { values: { op: 'sub', ft1: 10, in1: 2, sx1: '4', ft2: 4, in2: 11, sx2: '13' }, expect: { result: '5 ft 2 7/16 in', sixteenths: 999, totalInches: 62.4375, decimalFeet: 5.203125, cm: 158.59125 }, tolerance: 0.005 },
    // 1 ft 0 in + 0 ft 6 8/16 in = 192 + 104 = 296 = 1 ft 6 1/2 in
    { values: { op: 'add', ft1: 1, in1: 0, sx1: '0', ft2: 0, in2: 6, sx2: '8' }, expect: { result: '1 ft 6 1/2 in', sixteenths: 296 } },
  ],
});
