import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'bmi',
  title: 'BMI Calculator',
  category: 'health',
  description: 'Calculate your body mass index and see which weight category it falls into.',
  keywords: ['body mass index', 'healthy weight'],
  popular: true,
  inputs: [
    { id: 'weight', label: 'Weight', type: 'number', unit: 'mass', units: ['kg', 'lb', 'st'], defaultUnit: 'lb', default: 165, info: 'Your current body weight. Weigh yourself in the morning, before eating, for the most consistent number.' },
    { id: 'height', label: 'Height', type: 'number', unit: 'length', units: ['cm', 'm', 'in', 'ft'], defaultUnit: 'in', default: 69, info: 'Your height without shoes. 5 ft 9 in is 69 inches — or switch the unit to cm or ft.' },
    { id: 'goal', label: 'Goal weight (optional)', type: 'number', unit: 'mass', units: ['kg', 'lb', 'st'], defaultUnit: 'lb', optional: true, min: 0, placeholder: '150', info: 'A target weight. The calculator shows the BMI you would have at that weight and your current height.' },
  ],
  outputs: [
    { id: 'bmi', label: 'BMI', primary: true, precision: 1, suffix: 'kg/m²', info: 'Body mass index: weight in kilograms divided by height in metres squared. 18.5–24.9 is the healthy range for adults.' },
    { id: 'category', label: 'Category', format: 'text', info: 'The World Health Organization weight category for your BMI. It is a screening tool, not a diagnosis.' },
    { id: 'healthyMin', label: 'Healthy weight from', unit: 'mass', units: ['kg', 'lb', 'st'], defaultUnit: 'lb', precision: 1, info: 'The lowest weight that gives a BMI of 18.5 at your height.' },
    { id: 'healthyMax', label: 'Healthy weight to', unit: 'mass', units: ['kg', 'lb', 'st'], defaultUnit: 'lb', precision: 1, info: 'The highest weight that keeps your BMI under 25 at your height.' },
    { id: 'goalBmi', label: 'BMI at your goal weight', precision: 1, suffix: 'kg/m²', info: 'Goal weight in kilograms divided by height in metres squared. Shown when you enter a goal weight.' },
    { id: 'goalCategory', label: 'Category at your goal', format: 'text', info: 'The WHO category for the BMI at your goal weight. BMI is a screening tool, not a diagnosis.' },
    { id: 'bmiPrime', label: 'BMI Prime', precision: 2, info: 'Your BMI divided by 25, the upper limit of the healthy range. Below 1.0 means you are under that limit; 0.74 to 1.0 is the healthy band.' },
    { id: 'toLose', label: 'To lose to reach the healthy range', unit: 'mass', units: ['kg', 'lb', 'st'], defaultUnit: 'lb', precision: 1, info: 'How much lighter you would be at the top of the healthy range (BMI 24.9) at your height. Shown only when your BMI is 25 or higher.' },
    { id: 'toGain', label: 'To gain to reach the healthy range', unit: 'mass', units: ['kg', 'lb', 'st'], defaultUnit: 'lb', precision: 1, info: 'How much heavier you would be at the bottom of the healthy range (BMI 18.5) at your height. Shown only when your BMI is under 18.5.' },
  ],
  compute: (v) => {
    const w = num(v.weight);
    const h = num(v.height);
    if (!w || !h) return { bmi: null };
    const bmi = w / (h * h);
    const g = num(v.goal);
    const goalBmi = g !== null && g > 0 ? g / (h * h) : null;
    const catOf = (b: number) => (b < 18.5 ? 'Underweight' : b < 25 ? 'Healthy weight' : b < 30 ? 'Overweight' : 'Obesity');
    const category = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy weight' : bmi < 30 ? 'Overweight' : 'Obesity';
    return {
      bmi,
      category,
      tone: category === 'Healthy weight' ? 'good' : category === 'Obesity' ? 'bad' : 'warn',
      badge: category,
      goalBmi,
      goalCategory: goalBmi !== null ? catOf(goalBmi) : null,
      bmiPrime: bmi / 25,
      toLose: bmi >= 25 ? w - 24.9 * h * h : null,
      toGain: bmi < 18.5 ? 18.5 * h * h - w : null,
      healthyMin: 18.5 * h * h,
      healthyMax: 24.9 * h * h,
      chart: {
        type: 'scale',
        title: 'Where you sit',
        min: 15,
        max: 40,
        value: bmi,
        valueLabel: `BMI ${bmi.toFixed(1)}`,
        bands: [
          { from: 15, to: 18.5, label: 'Underweight', tone: 'warn' },
          { from: 18.5, to: 25, label: 'Healthy', tone: 'good' },
          { from: 25, to: 30, label: 'Overweight', tone: 'warn' },
          { from: 30, to: 40, label: 'Obesity', tone: 'bad' },
        ],
      },
      note: `A BMI of ${bmi.toFixed(1)} is in the "${category}" range for adults.`,
    };
  },
  content: {
    formula: ['BMI = weight (kg) ÷ height (m)²'],
    body: [
      'Body mass index compares your weight with your height. It is a quick screening number used by doctors and insurers, not a diagnosis: it cannot tell muscle from fat, and it reads high for athletic people and can read low for older adults who have lost muscle.',
      'For adults, the WHO categories are: under 18.5 underweight, 18.5–24.9 healthy, 25–29.9 overweight, and 30 or more obesity. Children and teens use age- and sex-specific percentiles instead.',
    ],
    faq: [
      { q: 'Is BMI accurate for muscular people?', a: 'Not very. Muscle is denser than fat, so strength athletes often land in the "overweight" range while having low body fat. Waist measurements or body-fat estimates are more useful for them.' },
      { q: 'Does the same BMI scale apply to everyone?', a: 'Some health bodies use lower cut-offs for people of Asian descent (overweight from 23), because health risks start rising at lower BMIs in those populations.' },
      { q: 'Why is BMI not a good measure for athletes?', a: 'BMI only looks at weight and height, so it cannot tell muscle from fat. A lean, muscular person can land in the overweight range while carrying little body fat. A body fat estimate or a waist measurement says more.' },
      { q: 'Can I use these cut-offs for children and teens?', a: 'No. For people under 20, BMI is compared with percentile charts for their age and sex, not the fixed adult cut-offs. Ask a paediatrician or use the CDC growth charts.' },
      { q: 'What should I use besides BMI?', a: 'Waist-to-height ratio is a simple check on where weight sits (see the waist-to-height ratio calculator), and the body fat calculator estimates fat share directly. None of them replace a conversation with your doctor.' },
      { q: 'What BMI will I have at my goal weight?', a: 'Enter a goal weight and the calculator divides it by your height squared. At 69 inches, 165 lb is a BMI of 24.4 and a goal of 150 lb is 22.1, in the healthy weight range. BMI is a screening tool, so talk to a doctor about a goal that suits you.' },
    ],
  },
  related: ['body-fat', 'waist-to-height-ratio', 'bmr', 'tdee', 'ideal-weight'],
  examples: [
    { values: { weight: 70, height: 1.75 }, expect: { bmi: 22.857, category: 'Healthy weight', bmiPrime: 0.9143 }, tolerance: 0.001 },
    // 1.75 m: m² = 3.0625; 100 / 3.0625 = 32.653; top of range 24.9 × 3.0625 = 76.25625 kg; 100 − 76.25625 = 23.74375
    { values: { weight: 100, height: 1.75 }, expect: { bmi: 32.653, toLose: 23.74375 }, tolerance: 0.001 },
    // bottom of range 18.5 × 3.0625 = 56.65625 kg; 56.65625 − 50 = 6.65625
    { values: { weight: 50, height: 1.75 }, expect: { toGain: 6.65625 }, tolerance: 0.001 },
    // 150 lb = 68.0388555 kg; 69 in = 1.7526 m; 68.0389 / 3.07161 = 22.15
    { values: { weight: 74.84, height: 1.7526, goal: 68.0388555 }, expect: { goalBmi: 22.15, goalCategory: 'Healthy weight' }, tolerance: 0.05 },
  ],
});
