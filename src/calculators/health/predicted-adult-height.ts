import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const SHIFT = 0.13; // 13 cm in metres (Tanner mid-parental correction)
const RANGE = 0.085; // 8.5 cm in metres (commonly quoted target range)

export default defineCalculator({
  slug: 'predicted-adult-height',
  title: 'Child Height Predictor (Mid-Parental Height)',
  category: 'health',
  description: 'Estimate how tall a child may be as an adult from the parents\' heights, using the mid-parental height method, with the usual target range.',
  keywords: ['child height predictor', 'mid parental height', 'how tall will my child be', 'predicted adult height', 'height predictor from parents', 'target height calculator'],
  updated: '2026-12-10',
  inputs: [
    { id: 'sex', label: 'Child is a', type: 'select', options: [{ value: 'boy', label: 'Boy' }, { value: 'girl', label: 'Girl' }], default: 'boy', segmented: true, info: 'The method adds 13 cm (5 in) for a boy and subtracts it for a girl.' },
    { id: 'father', label: "Father's height", type: 'number', unit: 'length', units: ['cm', 'in', 'ft'], defaultUnit: 'cm', default: 180, info: "The biological father's adult height." },
    { id: 'mother', label: "Mother's height", type: 'number', unit: 'length', units: ['cm', 'in', 'ft'], defaultUnit: 'cm', default: 165, info: "The biological mother's adult height." },
  ],
  outputs: [
    { id: 'height', label: 'Predicted adult height', primary: true, unit: 'length', units: ['cm', 'in', 'ft'], defaultUnit: 'cm', precision: 1, info: 'Half of the parents\' heights added together, plus 13 cm for a boy or minus 13 cm for a girl.' },
    { id: 'low', label: 'Typical range from', unit: 'length', units: ['cm', 'in', 'ft'], defaultUnit: 'cm', precision: 1, info: 'The predicted height minus 8.5 cm (3.3 in).' },
    { id: 'high', label: 'Typical range to', unit: 'length', units: ['cm', 'in', 'ft'], defaultUnit: 'cm', precision: 1, info: 'The predicted height plus 8.5 cm (3.3 in).' },
  ],
  compute: (v) => {
    const f = num(v.father);
    const m = num(v.mother);
    if (f === null || m === null) return { height: null };
    if (f < 1.2 || f > 2.5 || m < 1.2 || m > 2.5) return { height: null, error: 'Enter adult heights between about 4 ft and 8 ft.' };
    const boy = v.sex !== 'girl';
    const height = (f + m + (boy ? SHIFT : -SHIFT)) / 2;
    const low = height - RANGE;
    const high = height + RANGE;
    const cm = (x: number) => (x * 100).toFixed(1);
    return {
      height,
      low,
      high,
      chart: {
        type: 'bar' as const,
        title: 'Parents and predicted height (cm)',
        categories: ['Father', 'Mother', boy ? 'Son (predicted)' : 'Daughter (predicted)'],
        series: [{ name: 'Height', values: [f * 100, m * 100, height * 100] }],
        format: { format: 'number' as const, precision: 1 },
        highlight: 2,
      },
      tone: 'ok',
      badge: `Range ${cm(low)} to ${cm(high)} cm`,
      steps: [
        `Parents added: ${cm(f)} + ${cm(m)} = ${cm(f + m)} cm.`,
        `${boy ? 'Boy: add' : 'Girl: subtract'} 13 cm, then halve: (${cm(f + m)} ${boy ? '+' : '-'} 13.0) / 2 = ${cm(height)} cm.`,
        `Typical range: plus or minus 8.5 cm, so ${cm(low)} to ${cm(high)} cm.`,
      ],
      note: 'This is a rough estimate from family height, not a diagnosis. Nutrition, health and chance all matter. If you are worried about a child\'s growth, ask a pediatrician.',
    };
  },
  content: {
    formula: [
      'Boy: predicted height = (father + mother + 13 cm) / 2',
      'Girl: predicted height = (father + mother - 13 cm) / 2',
      'Typical range = predicted height plus or minus 8.5 cm',
    ],
    body: [
      'The mid-parental height method (Tanner et al., 1970) is the standard quick estimate of a child\'s adult height. It takes the average of the two parents\' heights and shifts it by 13 cm (about 5 in) up for a boy or down for a girl, because men are on average about 13 cm taller than women.',
      'Most children land within about 8.5 cm (3.3 in) of the estimate. That range is a rule of thumb, so some children will fall outside it.',
      'The result is an estimate for education, not a medical forecast. Pediatricians use growth charts and bone age for a real assessment.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'A father of 180 cm and a mother of 165 cm: for a boy, (180 + 165 + 13) / 2 = 179.0 cm, range 170.5 to 187.5 cm. For a girl, (180 + 165 - 13) / 2 = 166.0 cm, range 157.5 to 174.5 cm.',
          'In inches, with parents of 70 in and 64 in, a girl is estimated at (70 + 64 - 5) / 2 = 64.5 in and a boy at 69.5 in.',
        ],
      },
    ],
    faq: [
      { q: 'How do you predict a child\'s adult height from the parents?', a: 'Add the parents\' heights, add 13 cm (5 in) for a boy or subtract it for a girl, then divide by 2. For parents of 180 and 165 cm, a boy is predicted at 179.0 cm.' },
      { q: 'How accurate is the mid-parental height?', a: 'Most children end up within about 8.5 cm (3.3 in) of it, which is why the calculator shows a range. It cannot account for nutrition, illness or growth spurts.' },
      { q: 'Why add or subtract 13 cm?', a: 'Adult men are on average about 13 cm taller than adult women, so the average of the parents is shifted toward the child\'s sex.' },
      { q: 'Should I worry if my child is outside the range?', a: 'Not necessarily, but a child who crosses growth-chart lines or looks far from the range is worth raising with a pediatrician.' },
    ],
    sources: [
      { label: 'Tanner JM, Goldstein H, Whitehouse RH. Standards for children\'s height at ages 2-9 years allowing for height of parents. Arch Dis Child 1970;45:755-762.' },
    ],
  },
  related: ['ideal-weight', 'bmi', 'waist-to-height-ratio'],
  examples: [
    // boy: (1.80+1.65+0.13)/2 = 1.79 ; range 1.705..1.875
    { values: { sex: 'boy', father: 1.8, mother: 1.65 }, expect: { height: 1.79, low: 1.705, high: 1.875 }, tolerance: 1e-6 },
    // girl: (3.45-0.13)/2 = 1.66 ; range 1.575..1.745
    { values: { sex: 'girl', father: 1.8, mother: 1.65 }, expect: { height: 1.66, low: 1.575, high: 1.745 }, tolerance: 1e-6 },
    { values: { sex: 'boy', father: 1.0, mother: 1.65 }, expect: { error: 'Enter adult heights between about 4 ft and 8 ft.' } },
  ],
});
