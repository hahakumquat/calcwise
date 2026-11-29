import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

// Brannock-style rule of thumb: US men's size = 3 x foot length (in) - 22; women's = men's + 1.5.
// Brands differ, so this is a starting point, not a guarantee.
const MEN_SLOPE = 3;
const MEN_OFFSET = 22;
const WOMEN_GAP = 1.5;

const half = (s: number) => Math.round(s * 2) / 2;
const fmt = (x: number, d = 1) => Number(x.toFixed(d)).toLocaleString('en-US');

export default defineCalculator({
  slug: 'shoe-size-converter',
  title: 'Shoe Size from Foot Length (US)',
  category: 'conversion',
  description: 'Turn your foot length in inches or cm into a US men’s and women’s shoe size, with optional toe room. A starting point before you order.',
  keywords: ['shoe size calculator', 'foot length to shoe size', 'shoe size from cm', 'shoe size from inches', 'us shoe size converter', 'what size shoe am i'],
  updated: '2026-11-29',
  inputs: [
    { id: 'unit', label: 'Foot length unit', type: 'select', default: 'in', segmented: true, options: [{ value: 'in', label: 'Inches' }, { value: 'cm', label: 'Centimetres' }], info: 'The unit you measured in.' },
    { id: 'length', label: 'Foot length, heel to longest toe', type: 'number', default: 10.5, min: 0, step: 0.05, info: 'Stand on a sheet of paper against a wall, mark the tip of your longest toe and measure from the wall to the mark. Measure both feet and use the longer one.' },
    { id: 'extra', label: 'Extra room', type: 'number', suffix: 'mm', default: 0, min: 0, max: 30, step: 1, optional: true, info: 'Optional space to add in front of the toes, in millimetres. Many fitters suggest about 10 to 12 mm for walking shoes; leave at 0 for the plain conversion.' },
  ],
  outputs: [
    { id: 'men', label: 'US men’s size', format: 'number', precision: 1, primary: true, info: '3 x foot length in inches - 22. Round to the nearest half size when ordering.' },
    { id: 'women', label: 'US women’s size', format: 'number', precision: 1, info: 'Men’s size + 1.5.' },
    { id: 'nearest', label: 'Nearest half sizes', format: 'text', info: 'Men’s and women’s size rounded to the nearest 0.5.' },
    { id: 'inches', label: 'Length used (inches)', format: 'number', precision: 2, suffix: 'in', info: 'Your foot length plus any extra room, in inches.' },
    { id: 'cm', label: 'Length used (cm)', format: 'number', precision: 2, suffix: 'cm', info: 'Your foot length plus any extra room, in centimetres.' },
  ],
  compute: (v) => {
    const unit = String(v.unit ?? 'in');
    const raw = num(v.length);
    if (raw === null) return { men: null };
    const extra = num(v.extra) ?? 0;
    if (raw <= 0) return { men: null, error: 'Enter a foot length above 0.' };
    if (extra < 0) return { men: null, error: 'Extra room cannot be negative.' };
    const baseIn = unit === 'cm' ? raw / 2.54 : raw;
    const inches = baseIn + extra / 25.4;
    if (inches < 8 || inches > 14) return { men: null, error: 'This rule covers adult feet from about 8 to 14 in (20 to 36 cm). For children use a brand chart.' };
    const men = MEN_SLOPE * inches - MEN_OFFSET;
    const women = men + WOMEN_GAP;
    const base = half(men);
    const sizes = [base - 1, base - 0.5, base, base + 0.5, base + 1];
    return {
      men,
      women,
      nearest: `Men’s ${fmt(half(men))} / Women’s ${fmt(half(women))}`,
      inches,
      cm: inches * 2.54,
      tone: 'good',
      badge: `About men’s ${fmt(half(men))}`,
      chart: {
        type: 'bar',
        title: 'Foot length for nearby men’s sizes (in)',
        categories: sizes.map((s) => fmt(s)),
        series: [{ name: 'Foot length (in)', values: sizes.map((s) => (s + MEN_OFFSET) / MEN_SLOPE) }],
        format: { format: 'number' },
        highlight: 2,
      },
      steps: [
        `Length used: ${fmt(inches, 2)} in (${fmt(inches * 2.54, 2)} cm).`,
        `Men's size = 3 x ${fmt(inches, 2)} - 22 = ${fmt(men, 2)}.`,
        `Women's size = ${fmt(men, 2)} + 1.5 = ${fmt(women, 2)}.`,
      ],
      note: 'Brands, widths and styles differ by half a size or more. Use this as a starting point and check the maker’s own size chart and return policy.',
    };
  },
  content: {
    formula: [
      'US men’s size = 3 x foot length (in) - 22',
      'US women’s size = men’s size + 1.5',
      'Inches = cm / 2.54, and extra room in mm / 25.4 is added to the length',
    ],
    body: [
      'Enter the length of your foot and this calculator gives a US men’s and women’s size using a Brannock-style rule of thumb: each full size is one third of an inch, and women’s sizes run 1.5 higher than men’s for the same foot.',
      'It is a conversion, not a fitting. Shoe makers use their own lasts, so the same foot can be half a size different between brands. Width, socks and the time of day (feet swell later in the day) matter too.',
      'The rule is for adult feet. Children’s sizes follow a different scale, so use the brand chart for them.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A foot 10.5 in long (26.67 cm): men’s size = 3 x 10.5 - 22 = 9.5, and women’s size = 9.5 + 1.5 = 11.',
          'Adding 10 mm of toe room gives 10.5 + 10 / 25.4 = 10.89 in, so men’s 10.68, which rounds to 10.5.',
        ],
      },
      {
        heading: 'How to measure your foot',
        paragraphs: [
          'Stand on a sheet of paper with your heel against a wall, mark the tip of your longest toe, and measure from the wall to the mark. Do both feet, in the evening, and use the longer one.',
        ],
      },
    ],
    faq: [
      { q: 'What shoe size is a 10.5 inch foot?', a: 'A foot 10.5 in (26.67 cm) long comes out at US men’s 9.5 and women’s 11, from 3 x 10.5 - 22 = 9.5 and 9.5 + 1.5 = 11.' },
      { q: 'Does adding extra room change the size?', a: 'Yes. The extra millimetres are added to your foot length before converting, so 10 mm adds about 1.2 sizes (10 / 25.4 x 3).' },
      { q: 'Why does my size differ between brands?', a: 'Each brand builds shoes on its own shape, so the same foot can be a half size or more apart. Treat the result as a starting point and check the brand’s chart.' },
      { q: 'Does it cover UK or EU sizes?', a: 'No. It gives US men’s and women’s sizes only, for adult feet.' },
    ],
    sources: [
      { label: 'The 3 x length - 22 rule is a widely used Brannock-style rule of thumb. It was not checked against a published chart while building this page, so treat it as an approximation.' },
    ],
  },
  related: ['ring-size-converter', 'length-converter', 'paper-size-converter'],
  examples: [
    // 3 x 10.5 - 22 = 9.5; women = 11; 10.5 in = 26.67 cm.
    { values: { unit: 'in', length: 10.5, extra: 0 }, expect: { men: 9.5, women: 11, inches: 10.5, cm: 26.67 }, tolerance: 0.01 },
    // 27 cm = 10.62992 in; 3 x 10.62992 - 22 = 9.88976.
    { values: { unit: 'cm', length: 27, extra: 0 }, expect: { men: 9.88976, women: 11.38976 }, tolerance: 0.01 },
    // 10.5 + 10/25.4 = 10.89370 in; men = 10.6811.
    { values: { unit: 'in', length: 10.5, extra: 10 }, expect: { men: 10.6811 }, tolerance: 0.01 },
    { values: { unit: 'in', length: 5, extra: 0 }, expect: { error: 'This rule covers adult feet from about 8 to 14 in (20 to 36 cm). For children use a brand chart.' } },
  ],
});
