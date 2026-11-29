import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const MIN_IN = 18;
const MAX_IN = 26;
const EIGHTHS = ['', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'];

/** 7.125 -> "7 1/8". */
function frac(size: number): string {
  const e = Math.round(size * 8);
  const whole = Math.floor(e / 8);
  const f = EIGHTHS[e % 8];
  return f ? `${whole} ${f}` : String(whole);
}

export default defineCalculator({
  slug: 'hat-size-converter',
  title: 'Hat Size Converter (Head Circumference)',
  seoTitle: 'Hat Size Converter: Head Size to US Size',
  metaDescription: 'Turn your head circumference in inches or cm into a US hat size and EU size. Shows in-between sizes and when to size up. Free hat size calculator.',
  category: 'conversion',
  description: 'Convert head circumference in inches or centimetres to a US hat size, with the EU size and advice for in-between measurements.',
  keywords: ['hat size converter', 'hat size calculator', 'what is my hat size', 'head circumference to hat size', 'fitted cap size chart'],
  updated: '2026-11-29',
  inputs: [
    { id: 'unit', label: 'Measured in', type: 'select', default: 'in', segmented: true, options: [{ value: 'in', label: 'Inches' }, { value: 'cm', label: 'Centimetres' }], info: 'The unit on your tape measure.' },
    { id: 'circ', label: 'Head circumference', type: 'number', default: 22.5, min: 0, step: 0.1, info: 'Wrap a soft tape measure around your head about 1 cm (half an inch) above your eyebrows and ears, over the widest part at the back. Keep it level and snug.' },
  ],
  outputs: [
    { id: 'usSize', label: 'US hat size', format: 'text', primary: true, info: 'Circumference in inches divided by pi, rounded to the nearest 1/8.' },
    { id: 'decimal', label: 'Exact size', format: 'number', precision: 3, info: 'Circumference in inches divided by pi, before rounding.' },
    { id: 'inches', label: 'Circumference', format: 'number', precision: 2, suffix: 'in', info: 'Your measurement in inches.' },
    { id: 'eu', label: 'EU size', format: 'number', precision: 0, suffix: 'cm', info: 'Circumference in centimetres, rounded to the nearest whole cm.' },
  ],
  compute: (v) => {
    const c = num(v.circ);
    if (c === null) return { usSize: null };
    const inches = v.unit === 'cm' ? c / 2.54 : c;
    if (inches < MIN_IN || inches > MAX_IN) {
      return { usSize: null, error: `Enter a circumference between ${MIN_IN} and ${MAX_IN} inches (${Math.round(MIN_IN * 2.54 * 10) / 10} to ${Math.round(MAX_IN * 2.54 * 10) / 10} cm).` };
    }
    const exact = inches / Math.PI;
    const nearest = Math.round(exact * 8) / 8;
    const diff = exact - nearest;
    // More than a quarter of a size step (1/32) away from the nearest size counts as in between.
    const between = Math.abs(diff) > 1 / 32;
    const lo = between ? (diff > 0 ? nearest : nearest - 1 / 8) : nearest;
    const hi = between ? lo + 1 / 8 : nearest;
    const cm = inches * 2.54;
    const center = Math.round(nearest * 8);
    const sizes = [-2, -1, 0, 1, 2].map((k) => (center + k) / 8);
    return {
      usSize: frac(nearest),
      decimal: exact,
      inches,
      eu: Math.round(cm),
      tone: 'good',
      badge: between ? `Between ${frac(lo)} and ${frac(hi)}` : `US size ${frac(nearest)}`,
      chart: {
        type: 'bar' as const,
        title: 'Head circumference by US size (inches)',
        categories: sizes.map(frac),
        series: [{ name: 'Circumference (in)', values: sizes.map((s) => s * Math.PI) }],
        format: { format: 'number' as const, precision: 2 },
        highlight: 2,
      },
      steps: [
        ...(v.unit === 'cm' ? [`${c} cm ÷ 2.54 = ${inches.toFixed(2)} in`] : []),
        `US size = ${inches.toFixed(2)} ÷ π = ${exact.toFixed(3)}, rounded to the nearest 1/8 = ${frac(nearest)}`,
        `EU size = ${cm.toFixed(1)} cm, rounded to ${Math.round(cm)}`,
      ],
      note: between
        ? `Your measurement sits between ${frac(lo)} and ${frac(hi)}. If you are between sizes, size up to ${frac(hi)}: a hat that is a touch loose can be padded, a tight one gives headaches.`
        : 'Brands differ by up to a size, so check the maker\'s own chart. If you are between sizes, size up.',
    };
  },
  content: {
    formula: ['Circumference (in) = circumference (cm) ÷ 2.54', 'US hat size = circumference (in) ÷ π, rounded to the nearest 1/8', 'EU size = circumference (cm), rounded to the nearest cm'],
    body: [
      'A US hat size is the diameter of your head in inches, treating it as a circle: circumference divided by pi, in steps of 1/8. A size 7 is about 22 inches around, and each full size adds about 3.14 inches.',
      'To measure, run a soft tape around your head about a centimetre above your eyebrows and ears, across the widest part at the back. Keep it level and snug, and measure twice. The EU size is simply your circumference in centimetres.',
      'Brand charts differ and hat styles fit differently, so use the result as a starting point. This tool does not show a UK size, because UK charts disagree on the offset.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A 22.5 inch head gives 22.5 ÷ π = 7.162, which rounds to 7 1/8, and EU 57. A 57 cm head is 22.44 inches, 22.44 ÷ π = 7.143, also 7 1/8. As a check, size 7 is 7 × π = 21.99 inches, about 22.'],
      },
    ],
    faq: [
      { q: 'What hat size is a 22.5 inch head?', a: '22.5 ÷ π = 7.162, which rounds to US size 7 1/8. The EU size is 57.' },
      { q: 'What hat size is 57 cm?', a: '57 cm is 22.44 inches. 22.44 ÷ π = 7.143, so US size 7 1/8, and the EU size is 57.' },
      { q: 'What if I am between sizes?', a: 'Size up. The tool flags a measurement that falls between two 1/8 sizes and suggests the larger one.' },
      { q: 'Why is there no UK size?', a: 'UK charts differ on how they offset from US sizes, and the offset could not be verified, so it is left out.' },
    ],
    sources: [],
  },
  related: ['ring-size-converter', 'shoe-size-converter', 'length-converter'],
  examples: [
    // 22.5/pi = 7.16197; nearest 1/8 = 7.125 -> "7 1/8"; 22.5*2.54 = 57.15 -> 57
    { values: { unit: 'in', circ: 22.5 }, expect: { usSize: '7 1/8', eu: 57, decimal: 7.162 }, tolerance: 0.01 },
    // 57 cm = 22.4409 in; /pi = 7.1431 -> 7 1/8; EU 57
    { values: { unit: 'cm', circ: 57 }, expect: { usSize: '7 1/8', eu: 57, inches: 22.44 }, tolerance: 0.01 },
    // 22 in / pi = 7.0028 -> 7
    { values: { unit: 'in', circ: 22 }, expect: { usSize: '7', eu: 56 }, tolerance: 0.01 },
  ],
});
