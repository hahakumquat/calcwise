import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'relative-fat-mass',
  title: 'Relative Fat Mass (RFM) Calculator',
  category: 'health',
  description: 'Estimate body fat percentage from just your height and waist with the Relative Fat Mass formula, a quick alternative to BMI. An estimate only.',
  keywords: ['relative fat mass calculator', 'rfm body fat', 'body fat from height and waist', 'rfm formula', 'body fat estimate without bmi'],
  updated: '2026-12-07',
  inputs: [
    { id: 'sex', label: 'Sex', type: 'select', default: 'male', segmented: true, options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }], info: 'The formula uses a different constant for men and women.' },
    { id: 'height', label: 'Height', type: 'number', default: 170, min: 0, step: 1, suffix: 'cm', info: 'Standing height in centimetres.' },
    { id: 'waist', label: 'Waist circumference', type: 'number', default: 85, min: 0, step: 0.5, suffix: 'cm', info: 'Measured around the waist at the navel, in centimetres, using the same tape for both numbers.' },
  ],
  outputs: [
    { id: 'rfm', label: 'Estimated body fat', suffix: '%', format: 'number', precision: 1, primary: true, info: '64 − 20 × (height ÷ waist) for men, 76 − 20 × (height ÷ waist) for women.' },
    { id: 'ratio', label: 'Height ÷ waist', format: 'number', precision: 3, info: 'Height divided by waist circumference. A higher ratio means a lower estimated body fat.' },
  ],
  compute: (v) => {
    const h = num(v.height), w = num(v.waist);
    if (h === null || w === null) return { rfm: null };
    if (h <= 0 || w <= 0) return { rfm: null, error: 'Height and waist must be above 0.' };
    if (w >= h) return { rfm: null, error: 'Waist must be smaller than height. Check both measurements are in cm.' };
    const female = String(v.sex) === 'female';
    const k = female ? 76 : 64;
    const ratio = h / w;
    const rfm = k - 20 * ratio;
    const male = 64 - 20 * ratio;
    const fem = 76 - 20 * ratio;
    return {
      rfm,
      ratio,
      note: 'RFM is a rough estimate from two tape measurements. It can be off for individuals, so it is not a diagnosis. Ask a health professional about your results.',
      chart: {
        type: 'bar',
        title: 'Same measurements, each formula (% body fat)',
        categories: ['Male formula', 'Female formula'],
        series: [{ name: 'RFM', values: [+male.toFixed(2), +fem.toFixed(2)] }],
        highlight: female ? 1 : 0,
        format: { format: 'number' },
      },
      steps: [
        `Height ÷ waist = ${fmt(h)} ÷ ${fmt(w)} = ${fmt(+ratio.toFixed(5))}`,
        `RFM = ${k} − 20 × ${fmt(+ratio.toFixed(5))} = ${fmt(+rfm.toFixed(4))}%`,
      ],
    };
  },
  content: {
    formula: ['RFM (men) = 64 − 20 × (height ÷ waist)', 'RFM (women) = 76 − 20 × (height ÷ waist)'],
    body: [
      'Relative Fat Mass (RFM) estimates the share of your body that is fat using only your height and waist circumference. It was proposed in 2018 as a simple alternative to BMI, which cannot tell fat from muscle.',
      'Measure your height and your waist in the same unit (centimetres here). The calculator divides height by waist, multiplies by 20 and subtracts from 64 for men or 76 for women.',
      'The result is an estimate, not a medical measurement, and this page does not label it as healthy or unhealthy. Scans and clinical methods are more precise. A health professional can explain what a figure means for you.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A man 170 cm tall with an 85 cm waist has height ÷ waist = 2. RFM = 64 − 20 × 2 = 24.0%. A woman 165 cm tall with a 90 cm waist has a ratio of 1.8333, so RFM = 76 − 20 × 1.8333 = 39.3%.'],
      },
    ],
    faq: [
      { q: 'What is RFM for a man 170 cm tall with an 85 cm waist?', a: '24.0%. Height ÷ waist is 2, and 64 − 20 × 2 = 24.' },
      { q: 'What is RFM for a woman 165 cm tall with a 90 cm waist?', a: 'About 39.3%. The ratio is 1.8333 and 76 − 20 × 1.8333 = 39.33.' },
      { q: 'Why is the constant different for women?', a: 'Women typically carry more body fat than men at the same shape, so the formula starts from 76 instead of 64.' },
      { q: 'Is RFM more accurate than BMI?', a: 'The authors reported it estimated whole-body fat better than BMI in their study sample. It is still an estimate and varies between individuals.' },
      { q: 'Why does it say waist must be smaller than height?', a: 'A waist as large as your height is almost certainly a units mix-up, and the formula is not meant for such values.' },
    ],
    sources: [
      { label: 'Woolcott, O. O., & Bergman, R. N. (2018). Relative fat mass (RFM) as a new estimator of whole-body fat percentage. Scientific Reports 8:10980' },
      { label: 'Relative fat mass (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Relative_fat_mass' },
    ],
  },
  related: ['body-fat', 'waist-to-height-ratio', 'bmi', 'waist-hip-ratio'],
  examples: [
    // 64 - 20*(170/85) = 64 - 40 = 24
    { values: { sex: 'male', height: 170, waist: 85 }, expect: { rfm: 24, ratio: 2 }, tolerance: 1e-9 },
    // 76 - 20*(165/90) = 76 - 36.6667 = 39.3333
    { values: { sex: 'female', height: 165, waist: 90 }, expect: { rfm: 39.333333333333336 }, tolerance: 1e-9 },
    // 64 - 20*(180/95) = 26.105263
    { values: { sex: 'male', height: 180, waist: 95 }, expect: { rfm: 26.10526315789474 }, tolerance: 1e-9 },
    // 76 - 20*2 = 36
    { values: { sex: 'female', height: 160, waist: 80 }, expect: { rfm: 36 }, tolerance: 1e-9 },
  ],
});
