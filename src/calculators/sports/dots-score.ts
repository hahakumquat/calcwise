import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

// DOTS coefficient sets (a..e), body weight in kg. Same values as OpenPowerlifting's scoring code.
const COEF = {
  male: { a: -1.093e-6, b: 7.391293e-4, c: -0.1918759221, d: 24.0900756, e: -307.75076, min: 40, max: 210 },
  female: { a: -1.0706e-6, b: 5.158568e-4, c: -0.1126655495, d: 13.6175032, e: -57.96288, min: 40, max: 150 },
} as const;

const MASS = { unit: 'mass' as const, units: ['kg', 'lb'], defaultUnit: 'kg', precision: 1 };

export default defineCalculator({
  slug: 'dots-score',
  title: 'DOTS Score Calculator for Powerlifting',
  category: 'sports',
  description: 'Work out your DOTS score from body weight and your squat, bench and deadlift total. Uses the standard DOTS polynomial for men and women, in kg or lb.',
  keywords: ['DOTS score', 'DOTS calculator', 'powerlifting DOTS', 'DOTS points', 'powerlifting score', 'relative strength powerlifting'],
  updated: '2026-12-10',
  inputs: [
    { id: 'sex', label: 'Sex (coefficient set)', type: 'select', default: 'male', segmented: true, options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }], info: 'DOTS uses a separate polynomial for men and for women.' },
    { id: 'bw', label: 'Body weight', type: 'number', ...{ unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'kg' }, default: 83, min: 0, step: 0.1, info: 'Your body weight at weigh-in. Defined for 40–210 kg (men) and 40–150 kg (women).' },
    { id: 'total', label: 'Lifted total', type: 'number', ...{ unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'kg' }, default: 600, min: 0, step: 0.5, info: 'Squat + bench press + deadlift, your best successful attempt of each.' },
  ],
  outputs: [
    { id: 'dots', label: 'DOTS score', format: 'number', precision: 2, primary: true, info: 'Your total in kg × 500 ÷ the body-weight polynomial.' },
    { id: 'denom', label: 'Polynomial value', format: 'number', precision: 3, info: 'a·bw⁴ + b·bw³ + c·bw² + d·bw + e for your sex.' },
    { id: 'bwOut', label: 'Body weight used', ...MASS, info: 'Body weight as entered, converted for the formula.' },
    { id: 'totalOut', label: 'Total used', ...MASS, info: 'Lifted total as entered.' },
  ],
  compute: (v) => {
    const bw = num(v.bw); // kg (base unit)
    const total = num(v.total); // kg
    const sex = v.sex === 'female' ? 'female' : 'male';
    if (bw === null || total === null) return { dots: null };
    const k = COEF[sex];
    if (bw < k.min || bw > k.max) {
      return { dots: null, error: `DOTS is only defined for body weights of ${k.min}–${k.max} kg (${(k.min / 0.45359237).toFixed(0)}–${(k.max / 0.45359237).toFixed(0)} lb) for ${sex === 'male' ? 'men' : 'women'}.` };
    }
    if (total <= 0) return { dots: null };
    const poly = (w: number) => k.a * w ** 4 + k.b * w ** 3 + k.c * w ** 2 + k.d * w + k.e;
    const denom = poly(bw);
    const dots = (500 / denom) * total;
    const xs: number[] = [];
    for (let w = Math.max(k.min, Math.ceil(bw / 5) * 5 - 20); xs.length < 9 && w <= k.max; w += 5) xs.push(w);
    return {
      chart: {
        type: 'line' as const,
        title: 'DOTS for the same total at other body weights',
        x: xs,
        xLabel: 'Body weight (kg)',
        yLabel: 'DOTS',
        yFormat: { format: 'number' as const },
        series: [{ name: 'DOTS', values: xs.map((w) => (500 / poly(w)) * total) }],
        markers: [{ x: Math.round(bw), label: 'You' }],
      },
      dots,
      denom,
      bwOut: bw,
      totalOut: total,
      tone: 'ok',
      badge: `DOTS ${dots.toFixed(2)}`,
      note: 'DOTS is one of several scoring formulas. Check which one your federation uses before comparing scores.',
      steps: [
        `Polynomial at ${bw.toFixed(1)} kg = ${denom.toFixed(3)}`,
        `DOTS = ${total.toFixed(1)} kg × 500 ÷ ${denom.toFixed(3)} = ${dots.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: [
      'DOTS = total (kg) × 500 ÷ (a·bw⁴ + b·bw³ + c·bw² + d·bw + e)',
      'bw = body weight in kg; a to e are different for men and women',
    ],
    body: [
      'DOTS (Dynamic Objective Team Scoring) lets powerlifters compare squat, bench press and deadlift totals across body weights. It multiplies your total in kg by 500 and divides by a fourth-degree polynomial of your body weight, with one set of coefficients for men and another for women.',
      'It is widely used as a relative-strength score and is one of the formulas OpenPowerlifting reports. Federations differ: some use IPF GL, and older results use Wilks, so the same lifts give different numbers. Check which formula your meet uses before comparing.',
      'Example: a man at 83 kg with a 600 kg total has a polynomial value of 740.645 and a DOTS score of 405.05. A woman at 60 kg with a 300 kg total scores 332.56, and a man at 80 kg with a 500 kg total scores 344.77. The formula is only defined for body weights of 40–210 kg (men) and 40–150 kg (women); outside that the calculator shows an error rather than a number.',
    ],
    faq: [
      { q: 'What is the DOTS score for 83 kg and a 600 kg total?', a: 'For a man it is 405.05, from a polynomial value of 740.645.' },
      { q: 'How is DOTS different from Wilks?', a: 'Both scale your total by body weight, but DOTS uses a fourth-degree polynomial with newer coefficients, so scores differ. Compare it with our Wilks calculator for the same lifts.' },
      { q: 'Can I enter pounds?', a: 'Yes. Pick lb for body weight and total; they are converted to kg before the formula runs.' },
      { q: 'Why do I see an error for my body weight?', a: 'The coefficients are only valid for 40–210 kg for men and 40–150 kg for women, so values outside that range are rejected.' },
    ],
    sources: [{ label: 'OpenPowerlifting, DOTS coefficients in the open-source scoring code (gitlab.com/openpowerlifting)' }],
  },
  related: ['wilks-score', 'one-rep-max', 'bodyweight-strength-ratio'],
  examples: [
    // male 83 kg, 600 kg: denom 740.64487, 500/740.64487*600 = 405.0524
    { values: { sex: 'male', bw: 83, total: 600 }, expect: { dots: 405.0524, denom: 740.6449 }, tolerance: 1e-3 },
    // female 60 kg, 300 kg: denom 451.04143, DOTS 332.5637
    { values: { sex: 'female', bw: 60, total: 300 }, expect: { dots: 332.5637, denom: 451.0414 }, tolerance: 1e-3 },
    // male 80 kg, 500 kg: denom 725.11431, DOTS 344.7732
    { values: { sex: 'male', bw: 80, total: 500 }, expect: { dots: 344.7732 }, tolerance: 1e-3 },
  ],
});
