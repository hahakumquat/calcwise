import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ACTIVITY_LEVELS, SEX_OPTIONS, fmtInt, harrisBenedict, mifflinStJeor } from '../../lib/helpers/health';

export default defineCalculator({
  slug: 'bmr',
  title: 'BMR Calculator',
  category: 'health',
  description: 'Estimate your basal metabolic rate — the calories your body burns at complete rest.',
  keywords: ['basal metabolic rate', 'resting metabolic rate', 'RMR', 'Mifflin St Jeor', 'Harris Benedict', 'metabolism'],
  inputs: [
    {
      id: 'formula',
      label: 'Equation',
      type: 'select',
      default: 'mifflin',
      segmented: true,
      options: [
        { value: 'mifflin', label: 'Mifflin–St Jeor' },
        { value: 'harris', label: 'Harris–Benedict' },
      ],
      info: 'Mifflin–St Jeor (1990) is usually closer to measured values in modern adults. Harris–Benedict (revised 1984) is the older standard.',
    },
    { id: 'sex', label: 'Sex', type: 'select', options: SEX_OPTIONS, default: 'male', segmented: true, info: 'Both equations use different constants for men and women, reflecting average differences in lean mass.' },
    { id: 'age', label: 'Age', type: 'number', suffix: 'years', default: 35, min: 15, max: 100, info: 'Your age in years. Metabolic rate declines gradually with age.' },
    { id: 'weight', label: 'Weight', type: 'number', unit: 'mass', units: ['kg', 'lb', 'st'], defaultUnit: 'lb', default: 170, info: 'Your current body weight, ideally measured in the morning.' },
    { id: 'height', label: 'Height', type: 'number', unit: 'length', units: ['cm', 'in', 'ft'], defaultUnit: 'in', default: 69, info: 'Your height without shoes. 5 ft 9 in is 69 inches.' },
  ],
  outputs: [
    { id: 'bmr', label: 'Basal metabolic rate', primary: true, precision: 0, suffix: 'kcal/day', info: 'Calories your body would burn in 24 hours at complete rest, just to keep your organs running.' },
    { id: 'other', label: 'Other equation', precision: 0, suffix: 'kcal/day', info: 'The result from the equation you did not pick, so you can see how much they differ.' },
    { id: 'sedentary', label: 'Sedentary daily calories', precision: 0, suffix: 'kcal/day', info: 'Your BMR x 1.2, the standard activity factor for desk work and no exercise. See the TDEE calculator for other activity levels.' },
    { id: 'weekly', label: 'Resting burn per week', precision: 0, suffix: 'kcal/week', info: 'Your BMR x 7: what your body burns in a week at complete rest, before any activity.' },
    { id: 'perHour', label: 'Per hour', precision: 1, suffix: 'kcal/h', info: 'Your BMR divided by 24 — roughly what you burn per hour while resting.' },
  ],
  compute: (v) => {
    const age = num(v.age);
    const kg = num(v.weight);
    const m = num(v.height);
    if (age === null || !kg || !m || age <= 0 || kg <= 0 || m <= 0) return { bmr: null };
    const cm = m * 100;
    const mif = mifflinStJeor(v.sex, kg, cm, age);
    const hb = harrisBenedict(v.sex, kg, cm, age);
    const useHb = v.formula === 'harris';
    const bmr = useHb ? hb : mif;
    if (bmr <= 0) return { bmr: null };
    const female = v.sex === 'female';
    const step = useHb
      ? female
        ? `447.593 + 9.247 × ${kg.toFixed(1)} + 3.098 × ${cm.toFixed(1)} − 4.330 × ${age}`
        : `88.362 + 13.397 × ${kg.toFixed(1)} + 4.799 × ${cm.toFixed(1)} − 5.677 × ${age}`
      : `10 × ${kg.toFixed(1)} + 6.25 × ${cm.toFixed(1)} − 5 × ${age} ${female ? '− 161' : '+ 5'}`;
    return {
      bmr,
      other: useHb ? mif : hb,
      sedentary: bmr * ACTIVITY_LEVELS[0].factor,
      weekly: bmr * 7,
      perHour: bmr / 24,
      chart: {
        type: 'bar',
        title: 'Daily calories by activity level',
        horizontal: true,
        categories: ['BMR (at rest)', ...ACTIVITY_LEVELS.map((a) => a.label.split(' (')[0])],
        series: [{ name: 'Calories', values: [bmr, ...ACTIVITY_LEVELS.map((a) => bmr * a.factor)] }],
        format: { format: 'integer', suffix: 'kcal' },
        highlight: 0,
      },
      steps: [`BMR = ${step} = ${fmtInt(bmr)} kcal/day`],
      note: 'Multiply your BMR by an activity factor to estimate total daily calories (see the TDEE calculator).',
    };
  },
  content: {
    formula: [
      'Mifflin–St Jeor: 10W + 6.25H − 5A + 5 (men), − 161 (women)',
      'Harris–Benedict (revised 1984), men: 88.362 + 13.397W + 4.799H − 5.677A',
      'Harris–Benedict (revised 1984), women: 447.593 + 9.247W + 3.098H − 4.330A',
      'W = weight in kg, H = height in cm, A = age in years',
    ],
    body: [
      'Basal metabolic rate is the energy your body spends just to stay alive while fully at rest: breathing, circulating blood, maintaining body temperature and running your organs. For most people it accounts for 60–70% of the calories they burn in a day.',
      'Both equations here predict BMR from weight, height, age and sex. Harris–Benedict dates from 1919 and was revised in 1984; Mifflin–St Jeor was published in 1990 and tends to be closer to measured values in modern adults, so it is the default. The two usually agree within about 5%.',
      'Because the equations do not know your body composition, they can underestimate BMR for very muscular people and overestimate it for people with a high body-fat percentage. Only lab measurement (indirect calorimetry) gives your true value. This is an estimate, not medical advice.',
    ],
    faq: [
      { q: 'Is BMR the same as RMR?', a: 'Nearly. Resting metabolic rate is measured under slightly less strict conditions and usually comes out a few percent higher, but the terms are often used interchangeably.' },
      { q: 'Can I raise my BMR?', a: 'Building muscle raises it modestly, because muscle tissue uses more energy than fat at rest. Age, height and genetics play a bigger role and cannot be changed.' },
      { q: 'Is my BMR the number of calories I should eat?', a: 'No. BMR is only what you burn at complete rest, so it is not a calorie target. Your daily burn is higher once you add movement. For the default inputs (a 35-year-old man, 170 lb, 5 ft 9 in) the BMR is about 1,696 kcal/day, and the sedentary figure is about 2,036 kcal/day. Use the TDEE calculator to match your activity level.' },
      { q: 'What does the sedentary figure assume?', a: 'It multiplies your BMR by 1.2, the standard factor for desk work and little or no exercise. If you walk a lot, train, or have a physical job, your real daily burn is higher. It is an estimate, not medical advice.' },
    ],
  },
  related: ['tdee', 'macro', 'body-fat', 'bmi', 'calories-burned'],
  examples: [
    { values: { formula: 'mifflin', sex: 'male', age: 30, weight: 70, height: 1.75 }, expect: { bmr: 1648.75, other: 1695.667 }, tolerance: 1e-6 },
    { values: { formula: 'harris', sex: 'female', age: 25, weight: 60, height: 1.65 }, expect: { bmr: 1405.333, other: 1345.25 }, tolerance: 1e-6 },
    // Mifflin, male 35, 170 lb = 77.1107 kg, 69 in = 1.7526 m: 771.107 + 1095.375 - 175 + 5 = 1696.482; x1.2 = 2035.778; x7 = 11875.374
    { values: { formula: 'mifflin', sex: 'male', age: 35, weight: 77.1107, height: 1.7526 }, expect: { bmr: 1696.48, sedentary: 2035.78, weekly: 11875.37 }, tolerance: 0.01 },
    // Mifflin, female 30, 60 kg, 1.65 m: 600 + 1031.25 - 150 - 161 = 1320.25; x1.2 = 1584.3; x7 = 9241.75
    { values: { formula: 'mifflin', sex: 'female', age: 30, weight: 60, height: 1.65 }, expect: { bmr: 1320.25, sedentary: 1584.3, weekly: 9241.75 }, tolerance: 0.01 },
  ],
});
