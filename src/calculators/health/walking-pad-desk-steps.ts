import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'walking-pad-desk-steps',
  title: 'Walking Pad Desk Steps Calculator',
  category: 'health',
  description: 'Estimate the steps, miles and calories you add by walking on a walking pad while you work, per day and over a year, with an editable MET value.',
  keywords: ['walking pad steps calculator', 'under desk treadmill steps', 'walking pad calories', 'how many steps on a walking pad', 'desk treadmill calories burned'],
  updated: '2026-12-04',
  inputs: [
    { id: 'hours', label: 'Hours walked per day', type: 'number', default: 2, min: 0, max: 16, step: 0.25, suffix: 'hours', info: 'Time actually on the pad while you work.' },
    { id: 'mph', label: 'Walking speed', type: 'number', default: 2, min: 0.5, max: 6, step: 0.1, suffix: 'mph', info: 'Desk walking is usually a slow 1.5 to 2.5 mph.' },
    { id: 'spm', label: 'Steps per mile', type: 'number', default: 2300, min: 1000, max: 4000, step: 50, info: 'Depends on your stride. Many people take about 2,000 to 2,500 steps a mile at a slow pace.' },
    { id: 'kg', label: 'Body weight', type: 'number', default: 75, min: 30, max: 250, step: 1, suffix: 'kg', info: 'Your weight in kilograms.' },
    { id: 'met', label: 'MET value while walking', type: 'number', default: 2.8, min: 1.5, max: 8, step: 0.1, info: 'A rough, compendium-style value for slow walking. Edit it to match your pace. Calories are an estimate.' },
    { id: 'days', label: 'Days per year you do it', type: 'number', default: 250, min: 1, max: 366, step: 1, suffix: 'days', info: 'About 250 for work days only.' },
  ],
  outputs: [
    { id: 'stepCount', label: 'Steps per day', format: 'number', primary: true, info: 'Miles × steps per mile.' },
    { id: 'miles', label: 'Miles per day', format: 'number', precision: 2, info: 'Hours × speed.' },
    { id: 'kcal', label: 'Extra calories per day', format: 'number', precision: 0, suffix: 'kcal', info: '(MET − 1) × kg × hours. The minus 1 removes what you would burn sitting.' },
    { id: 'yearMiles', label: 'Miles per year', format: 'number', precision: 0, info: 'Miles per day × days.' },
    { id: 'yearKcal', label: 'Extra calories per year', format: 'number', precision: 0, suffix: 'kcal', info: 'Calories per day × days.' },
  ],
  compute: (v) => {
    const h = num(v.hours), s = num(v.mph), spm = num(v.spm), kg = num(v.kg), met = num(v.met), d = num(v.days);
    if ([h, s, spm, kg, met, d].some((x) => x === null)) return { stepCount: null };
    if ((h as number) < 0 || (s as number) <= 0 || (spm as number) <= 0 || (kg as number) <= 0 || (met as number) < 1 || (d as number) <= 0) {
      return { stepCount: null, error: 'Enter positive values. MET must be at least 1.' };
    }
    const H = h as number, S = s as number, SPM = spm as number, KG = kg as number, MET = met as number, D = d as number;
    const miles = H * S;
    const steps = miles * SPM;
    const kcal = (MET - 1) * KG * H;
    const yearMiles = miles * D;
    const yearKcal = kcal * D;
    return {
      stepCount: steps,
      miles,
      kcal,
      yearMiles,
      yearKcal,
      tone: 'ok',
      badge: `${fmt(steps)} extra steps a day`,
      note: `${fmt(H, 2)} hours at ${fmt(S, 1)} mph is ${fmt(miles, 2)} miles, about ${fmt(steps)} steps and ${fmt(kcal)} extra kcal. Over ${fmt(D)} days that is ${fmt(yearMiles)} miles and ${fmt(yearKcal)} kcal. Calorie figures are rough estimates.`,
      chart: {
        type: 'bar' as const,
        title: 'Steps added per day',
        categories: ['Per day', 'Per week (5 days)'],
        series: [{ name: 'Steps', values: [steps, steps * 5] }],
        format: { format: 'number' as const },
        highlight: 0,
      },
      steps: [
        `Miles = ${fmt(H, 2)} h × ${fmt(S, 1)} mph = ${fmt(miles, 2)}`,
        `Steps = ${fmt(miles, 2)} × ${fmt(SPM)} = ${fmt(steps)}`,
        `Extra kcal = (${fmt(MET, 1)} − 1) × ${fmt(KG)} kg × ${fmt(H, 2)} h = ${fmt(kcal)}`,
      ],
    };
  },
  content: {
    formula: [
      'Miles = hours walked × speed (mph)',
      'Steps = miles × steps per mile',
      'Extra calories = (MET − 1) × body weight (kg) × hours',
      'Yearly totals = daily totals × days per year',
    ],
    body: [
      'A walking pad turns desk time into steps. This calculator shows how many steps, miles and extra calories a daily session adds, and what that grows to over a year.',
      'The calorie figure uses a MET value, a rough multiple of resting energy use. 2.8 is a typical ballpark for slow walking, but it varies with pace and person, so edit it. We subtract 1 so you only count the calories above sitting. Treat the result as an estimate, not medical advice.',
      'Steps per mile depends on your height and stride. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How many steps is 2 hours on a walking pad at 2 mph?', a: 'That is 4 miles. At 2,300 steps a mile it is 9,200 steps.' },
      { q: 'How many extra calories does that burn?', a: 'With a MET of 2.8 and 75 kg, (2.8 − 1) × 75 × 2 = 270 kcal a day. This is a rough estimate.' },
      { q: 'What does it add up to over a year?', a: 'Over 250 work days that is 1,000 miles and 67,500 extra kcal at the default values.' },
      { q: 'Why subtract 1 from the MET?', a: 'A MET of 1 is resting. Subtracting it counts only the calories beyond what you would burn sitting at the desk anyway.' },
    ],
  },
  related: ['steps-to-distance', 'step-goal-ramp', 'calories-burned', 'treadmill-incline-gain'],
  examples: [
    // miles 4; steps 9200; kcal 1.8*75*2=270; yearMiles 1000; yearKcal 67500
    { values: { hours: 2, mph: 2, spm: 2300, kg: 75, met: 2.8, days: 250 }, expect: { stepCount: 9200, miles: 4, kcal: 270, yearMiles: 1000, yearKcal: 67500 }, tolerance: 1e-6 },
  ],
});
