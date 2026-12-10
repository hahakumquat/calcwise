import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

// Original 1994 Wilks coefficient sets (a..f), body weight in kg.
const COEF = {
  male: { a: -216.0475144, b: 16.2606339, c: -0.002388645, d: -0.00113732, e: 7.01863e-6, f: -1.291e-8, min: 40, max: 200 },
  female: { a: 594.31747775582, b: -27.23842536447, c: 0.82112226871, d: -0.00930733913, e: 4.731582e-5, f: -9.054e-8, min: 40, max: 150 },
} as const;

const MASS = { unit: 'mass' as const, units: ['kg', 'lb'], defaultUnit: 'kg', precision: 1 };

export default defineCalculator({
  slug: 'wilks-score',
  title: 'Wilks Score Calculator',
  category: 'sports',
  description: 'Work out your Wilks score from body weight and your squat, bench and deadlift total, using the original 1994 Wilks coefficients for men and women.',
  keywords: ['Wilks score', 'Wilks calculator', 'powerlifting score', 'powerlifting total', 'Wilks coefficient', 'relative strength powerlifting'],
  updated: '2026-12-06',
  inputs: [
    { id: 'sex', label: 'Sex (coefficient set)', type: 'select', default: 'male', segmented: true, options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }], info: 'Wilks uses a separate coefficient set for men and for women.' },
    { id: 'bw', label: 'Body weight', type: 'number', ...{ unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'kg' }, default: 80, min: 0, step: 0.1, info: 'Your body weight at weigh-in. Accepted range is 40–200 kg for men and 40–150 kg for women.' },
    { id: 'total', label: 'Lifted total', type: 'number', ...{ unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'kg' }, default: 400, min: 0, step: 0.5, info: 'Squat + bench press + deadlift, your best successful attempt of each.' },
  ],
  outputs: [
    { id: 'wilks', label: 'Wilks score', format: 'number', precision: 2, primary: true, info: 'Wilks coefficient × your lifted total in kg.' },
    { id: 'coeff', label: 'Wilks coefficient', format: 'number', precision: 4, info: '500 ÷ the body-weight polynomial for your sex.' },
    { id: 'bwOut', label: 'Body weight used', ...MASS, info: 'Body weight as entered, converted for the formula.' },
    { id: 'totalOut', label: 'Total used', ...MASS, info: 'Lifted total as entered.' },
  ],
  compute: (v) => {
    const bw = num(v.bw); // kg (base unit)
    const total = num(v.total); // kg
    const sex = v.sex === 'female' ? 'female' : 'male';
    if (bw === null || total === null) return { wilks: null };
    const k = COEF[sex];
    if (bw < k.min || bw > k.max) {
      return { wilks: null, error: `Wilks is only defined for body weights of ${k.min}–${k.max} kg (${(k.min / 0.45359237).toFixed(0)}–${(k.max / 0.45359237).toFixed(0)} lb) for ${sex === 'male' ? 'men' : 'women'}.` };
    }
    if (total <= 0) return { wilks: null };
    const poly = (w: number) => k.a + k.b * w + k.c * w ** 2 + k.d * w ** 3 + k.e * w ** 4 + k.f * w ** 5;
    const denom = poly(bw);
    const coeff = 500 / denom;
    const wilks = coeff * total;
    const xs: number[] = [];
    for (let w = Math.max(k.min, Math.ceil(bw / 5) * 5 - 20); xs.length < 9 && w <= k.max; w += 5) xs.push(w);
    return {
      chart: {
        type: 'line' as const,
        title: 'Wilks score for the same total at other body weights',
        x: xs,
        xLabel: 'Body weight (kg)',
        yLabel: 'Wilks score',
        yFormat: { format: 'number' as const },
        series: [{ name: 'Wilks score', values: xs.map((w) => (500 / poly(w)) * total) }],
        markers: [{ x: Math.round(bw), label: 'You' }],
      },
      wilks,
      coeff,
      bwOut: bw,
      totalOut: total,
      tone: 'ok',
      badge: `Wilks ${wilks.toFixed(2)}`,
      note: 'Original 1994 Wilks formula. Some federations now use IPF GL or DOTS instead, so scores will differ.',
      steps: [
        `Polynomial at ${bw.toFixed(1)} kg = ${denom.toFixed(3)}`,
        `Coefficient = 500 ÷ ${denom.toFixed(3)} = ${coeff.toFixed(4)}`,
        `Wilks = ${coeff.toFixed(4)} × ${total.toFixed(1)} kg = ${wilks.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: [
      'coefficient = 500 ÷ (a + b·bw + c·bw² + d·bw³ + e·bw⁴ + f·bw⁵)',
      'Wilks score = coefficient × lifted total (kg)',
      'bw = body weight in kg; a to f are different for men and women',
    ],
    body: [
      'The Wilks score lets powerlifters compare totals across body weights. It multiplies your squat, bench press and deadlift total (in kg) by a coefficient that depends on body weight and sex, so a lighter lifter and a heavier lifter can be ranked on one scale.',
      'This calculator uses the original 1994 Wilks coefficient set credited to Robert Wilks. Several federations have since moved to other formulas, such as IPF GL or DOTS, so a score here will not match those. Check which formula your federation uses before comparing.',
      'Example: a man at 80 kg with a 400 kg total has a coefficient of 0.6827 and a Wilks score of 273.08. A woman at 60 kg with a 250 kg total has a coefficient of 1.1149 and a score of 278.72. The formula is only defined for body weights of 40–200 kg (men) and 40–150 kg (women); outside that the calculator shows an error rather than a number.',
    ],
    faq: [
      { q: 'What is the Wilks score for 80 kg and a 400 kg total?', a: 'For a man it is 273.08, from a coefficient of 0.6827. A woman at the same body weight and total gets a higher score because her coefficient is larger.' },
      { q: 'Is this the current federation formula?', a: 'No. It is the original 1994 Wilks formula. Some federations now use IPF GL or DOTS, which give different numbers.' },
      { q: 'Can I enter pounds?', a: 'Yes. Pick lb for body weight and total; they are converted to kg before the formula runs. 180 lb and a 1,000 lb total for a man gives about 305.78.' },
      { q: 'Why do I see an error for my body weight?', a: 'The coefficients are only valid for 40–200 kg for men and 40–150 kg for women, so values outside that range are rejected.' },
    ],
    sources: [{ label: 'Robert Wilks, 1994 Wilks coefficient set (original polynomial coefficients for men and women)' }],
  },
  related: ['dots-score', 'one-rep-max', 'plate-calculator', 'bodyweight-strength-ratio'],
  examples: [
    // male 80 kg, 400 kg: denom = 500/0.68269859; coeff 0.6826986; 0.6826986*400 = 273.0794
    { values: { sex: 'male', bw: 80, total: 400 }, expect: { wilks: 273.0794, coeff: 0.682699 }, tolerance: 1e-4 },
    // female 60 kg, 250 kg: coeff 1.114887; * 250 = 278.7217
    { values: { sex: 'female', bw: 60, total: 250 }, expect: { wilks: 278.7217, coeff: 1.114887 }, tolerance: 1e-4 },
    // lb example: 180 lb = 81.646627 kg, 1000 lb = 453.592370 kg (inputs arrive in base kg); coeff 0.674129 * 453.59237 = 305.7793
    { values: { sex: 'male', bw: 81.646627, total: 453.59237 }, expect: { wilks: 305.7793, coeff: 0.674129 }, tolerance: 1e-4 },
  ],
});
