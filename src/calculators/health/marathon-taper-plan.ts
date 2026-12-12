import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const SHAPE = [0.8, 0.6, 0.4];

export default defineCalculator({
  slug: 'marathon-taper-plan',
  title: 'Marathon Taper Plan Calculator',
  category: 'health',
  description: 'Turn your peak weekly mileage into a week-by-week marathon taper using the common 80, 60 and 40 percent rule of thumb, with total miles and miles saved.',
  keywords: ['marathon taper calculator', 'how long should a marathon taper be', 'taper mileage week by week', '3 week marathon taper', 'marathon taper plan'],
  updated: '2026-12-12',
  inputs: [
    { id: 'peak', label: 'Peak weekly miles', type: 'number', default: 50, min: 1, step: 1, suffix: 'mi', info: 'Your highest training week before the taper.' },
    { id: 'weeks', label: 'Taper length', type: 'select', options: [{ value: '1', label: '1 week' }, { value: '2', label: '2 weeks' }, { value: '3', label: '3 weeks' }], default: '3', segmented: true, info: 'A two-week taper uses the last two steps, a one-week taper uses 60 percent.' },
  ],
  outputs: [
    { id: 'total', label: 'Total taper miles', precision: 1, suffix: 'mi', primary: true, info: 'Sum of the weekly taper mileage.' },
    { id: 'week1', label: 'First taper week', precision: 1, suffix: 'mi', info: 'Peak miles times the first fraction in your taper.' },
    { id: 'week2', label: 'Second taper week', precision: 1, suffix: 'mi', showWhen: { input: 'weeks', is: ['2', '3'] }, info: 'Peak miles times the second fraction.' },
    { id: 'week3', label: 'Race week', precision: 1, suffix: 'mi', showWhen: { input: 'weeks', is: '3' }, info: 'Peak miles times 40 percent.' },
    { id: 'saved', label: 'Miles saved vs peak', precision: 1, suffix: 'mi', info: 'Taper weeks times peak miles, minus total taper miles.' },
  ],
  compute: (v) => {
    const peak = num(v.peak), w = Number(v.weeks);
    if (peak === null) return { total: null };
    if (peak <= 0) return { total: null, error: 'Peak weekly miles must be above 0.' };
    if (!Number.isInteger(w) || w < 1 || w > 3) return { total: null, error: 'Taper length must be a whole number from 1 to 3 weeks.' };
    const fr = w === 1 ? [0.6] : SHAPE.slice(3 - w);
    const miles = fr.map((f) => peak * f);
    const total = miles.reduce((a, b) => a + b, 0);
    const saved = w * peak - total;
    const out: Record<string, unknown> = { total, week1: miles[0], saved };
    if (w >= 2) out.week2 = miles[1];
    if (w === 3) out.week3 = miles[2];
    const r1 = (n: number) => +n.toFixed(1);
    return {
      ...out,
      tone: 'ok',
      badge: miles.map((m) => r1(m)).join(' / ') + ' mi',
      note: 'The 80/60/40 percent shape is an approximate coaching rule of thumb, not a rule. Keep some intensity, follow your coach or plan, and adjust for how you feel.',
      chart: {
        type: 'bar',
        title: 'Weekly miles: peak vs taper',
        categories: ['Peak week', ...miles.map((_, i) => `Taper ${i + 1}`)],
        series: [{ name: 'Miles', values: [r1(peak), ...miles.map(r1)] }],
        format: { format: 'number', suffix: ' mi' },
      },
      steps: [
        ...miles.map((m, i) => `Taper week ${i + 1} = ${peak} × ${fr[i]} = ${r1(m)} mi`),
        `Total = ${miles.map(r1).join(' + ')} = ${r1(total)} mi`,
        `Saved = ${w} × ${peak} − ${r1(total)} = ${r1(saved)} mi`,
      ],
    };
  },
  content: {
    formula: ['Week mileage = peak weekly miles × fraction (0.80, 0.60, 0.40)', 'Total taper miles = sum of the weeks', 'Saved = taper weeks × peak − total'],
    body: [
      'A taper cuts mileage before a marathon so your legs arrive fresh. A common coaching rule of thumb over three weeks is about 80 percent of peak mileage, then 60 percent, then 40 percent in race week. This is approximate, not a law: plans differ and many coaches keep some faster running while cutting volume.',
      'A two-week taper uses the last two steps (60 and 40 percent). A one-week taper uses 60 percent.',
      'Example: with a 50 mile peak, a three-week taper is 40, 30 and 20 miles. That totals 90 miles, which is 60 fewer than three weeks at peak (150). This is general information, not medical or coaching advice.',
    ],
    faq: [
      { q: 'How long should a marathon taper be?', a: 'Three weeks is a common rule of thumb, with two weeks also popular. This calculator supports 1 to 3 weeks.' },
      { q: 'What does a 50 mile peak look like over a 3 week taper?', a: '40, 30 and 20 miles (80, 60 and 40 percent), totalling 90 miles.' },
      { q: 'How many miles does the taper save?', a: 'Three weeks at 50 miles is 150, so a 90 mile taper saves 60 miles.' },
      { q: 'What about a 2 week taper?', a: 'It uses 60 and 40 percent: 30 and 20 miles for a 50 mile peak, 50 total, saving 50 miles.' },
    ],
  },
  related: ['race-fueling-plan', 'carb-loading', 'pace-splits', 'race-time-predictor'],
  examples: [
    // 50 x .8,.6,.4 = 40,30,20; total 90; saved 150-90 = 60
    { values: { peak: 50, weeks: '3' }, expect: { week1: 40, week2: 30, week3: 20, total: 90, saved: 60 }, tolerance: 1e-9 },
    // 50 two weeks: 30,20; total 50; saved 100-50 = 50
    { values: { peak: 50, weeks: '2' }, expect: { week1: 30, week2: 20, total: 50, saved: 50 }, tolerance: 1e-9 },
    // 50 one week: 30; saved 20
    { values: { peak: 50, weeks: '1' }, expect: { week1: 30, total: 30, saved: 20 }, tolerance: 1e-9 },
  ],
});
