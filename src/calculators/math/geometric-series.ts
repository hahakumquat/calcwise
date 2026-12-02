import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'geometric-series',
  title: 'Geometric Series Calculator',
  category: 'math',
  description: 'Find the nth term, the partial sum of the first n terms and the infinite sum of a geometric series from the first term a and common ratio r.',
  keywords: ['geometric series calculator', 'geometric sequence sum', 'sum of geometric series', 'infinite geometric series', 'geometric series formula', 'nth term geometric sequence'],
  updated: '2026-12-02',
  inputs: [
    { id: 'a', label: 'First term (a)', type: 'number', default: 3, min: -1000000, max: 1000000, step: 1, info: 'The first term of the series.' },
    { id: 'r', label: 'Common ratio (r)', type: 'number', default: 0.5, min: -1000, max: 1000, step: 0.1, info: 'Each term is the previous term multiplied by r.' },
    { id: 'n', label: 'Number of terms (n)', type: 'number', default: 5, min: 1, max: 1000, step: 1, info: 'A whole number from 1 to 1,000.' },
  ],
  outputs: [
    { id: 'sum', label: 'Partial sum S(n)', precision: 8, primary: true, info: 'a(1 − rⁿ) ÷ (1 − r), or n × a when r = 1. The sum of the first n terms.' },
    { id: 'nth', label: 'nth term', precision: 8, info: 'a × r^(n − 1).' },
    { id: 'infinite', label: 'Infinite sum', format: 'text', info: 'a ÷ (1 − r), which exists only when |r| < 1. Otherwise the series diverges.' },
  ],
  compute: (v) => {
    const a = num(v.a), r = num(v.r), n = num(v.n);
    if (a === null || r === null || n === null) return { sum: null };
    if (!Number.isInteger(n) || n < 1 || n > 1000) return { sum: null, error: 'Enter a whole number of terms from 1 to 1,000.' };
    const nth = a * Math.pow(r, n - 1);
    const sum = r === 1 ? n * a : (a * (1 - Math.pow(r, n))) / (1 - r);
    if (!Number.isFinite(sum) || !Number.isFinite(nth)) return { sum: null, error: 'The result is too large to show. Try fewer terms or a ratio closer to 0.' };
    const converges = Math.abs(r) < 1;
    const inf = converges ? a / (1 - r) : null;
    const infinite = converges ? fmt(inf as number, 10) : 'Diverges (|r| ≥ 1)';
    const shown = Math.min(n, 30);
    const xs: number[] = [];
    const ys: number[] = [];
    let term = a, run = 0;
    for (let k = 1; k <= shown; k++) {
      run += term;
      xs.push(k);
      ys.push(run);
      term *= r;
    }
    const series: { name: string; values: number[] }[] = [{ name: 'Partial sum S(k)', values: ys }];
    if (converges) series.push({ name: 'Infinite sum', values: xs.map(() => inf as number) });
    return {
      sum, nth, infinite,
      tone: 'ok',
      badge: converges ? 'Converges' : 'Diverges',
      note: converges
        ? `The first ${n} terms add up to ${fmt(sum, 8)}. Because |r| < 1, the infinite series converges to ${fmt(inf as number, 8)}.`
        : `The first ${n} terms add up to ${fmt(sum, 8)}. Because |r| ≥ 1, the infinite series does not converge.`,
      chart: {
        type: 'line',
        title: `Partial sums S(k)${n > shown ? ` for the first ${shown} terms` : ''}`,
        x: xs,
        xLabel: 'Number of terms (k)',
        yLabel: 'Sum',
        series,
      },
      steps: [
        `nth term = a × r^(n − 1) = ${fmt(a)} × ${fmt(r)}^${n - 1} = ${fmt(nth, 8)}`,
        r === 1 ? `r = 1, so S = n × a = ${n} × ${fmt(a)} = ${fmt(sum, 8)}` : `S(n) = a(1 − rⁿ) ÷ (1 − r) = ${fmt(a)} × (1 − ${fmt(r)}^${n}) ÷ (1 − ${fmt(r)}) = ${fmt(sum, 8)}`,
        converges ? `|r| < 1, so S∞ = a ÷ (1 − r) = ${fmt(a)} ÷ ${fmt(1 - r)} = ${fmt(inf as number, 8)}` : '|r| ≥ 1, so the infinite sum does not exist.',
      ],
    };
  },
  content: {
    formula: ['nth term = a × r^(n − 1)', 'S(n) = a(1 − rⁿ) ÷ (1 − r) for r ≠ 1; S(n) = n × a for r = 1', 'S∞ = a ÷ (1 − r) when |r| < 1'],
    body: [
      'A geometric series adds up the terms of a geometric sequence, where each term is the previous one multiplied by a fixed common ratio r. Starting from a, the terms are a, ar, ar², ar³ and so on.',
      'Enter the first term, the ratio and the number of terms to get the nth term and the sum of the first n terms. If the ratio is between −1 and 1 the terms shrink towards zero, and the infinite series settles on a ÷ (1 − r). If |r| is 1 or more the infinite series has no finite sum.',
      'Geometric series appear in loan and savings formulas, in repeating decimals (0.999… = 9 ÷ 10 ÷ (1 − 1/10) = 1) and in bouncing-ball and decay problems.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With a = 3, r = 0.5 and n = 5 the terms are 3, 1.5, 0.75, 0.375 and 0.1875, which add up to 5.8125. The formula agrees: 3 × (1 − 0.5⁵) ÷ (1 − 0.5) = 3 × 0.96875 ÷ 0.5 = 5.8125. The fifth term is 3 × 0.5⁴ = 0.1875, and the infinite sum is 3 ÷ 0.5 = 6.',
        ],
      },
    ],
    faq: [
      { q: 'What is the sum of 3 + 1.5 + 0.75 + …?', a: 'With a = 3 and r = 0.5, the first five terms add up to 5.8125 and the infinite sum is 3 ÷ (1 − 0.5) = 6.' },
      { q: 'When does an infinite geometric series converge?', a: 'Only when |r| < 1. Then the sum is a ÷ (1 − r). For |r| ≥ 1 the calculator reports that it diverges.' },
      { q: 'What if r = 1?', a: 'Every term equals a, so the sum of n terms is simply n × a. The formula with (1 − r) cannot be used because it divides by zero.' },
      { q: 'What is the nth term?', a: 'a × r^(n − 1). With a = 3, r = 0.5 and n = 5 it is 3 × 0.0625 = 0.1875.' },
      { q: 'Can the ratio be negative?', a: 'Yes. The terms then alternate in sign. With a = 1, r = −0.5 and n = 4 the sum is 1 − 0.5 + 0.25 − 0.125 = 0.625.' },
    ],
    sources: [
      { label: 'Geometric series (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Geometric_series' },
      { label: 'Geometric progression (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Geometric_progression' },
    ],
  },
  related: ['sequence-calculator', 'geometric-harmonic-mean', 'fibonacci', 'habit-compounding'],
  examples: [
    // a=3 r=.5 n=5: 3+1.5+.75+.375+.1875 = 5.8125; nth .1875; infinite 3/.5 = 6
    { values: { a: 3, r: 0.5, n: 5 }, expect: { sum: 5.8125, nth: 0.1875, infinite: '6' } },
    // a=2 r=3 n=4: 2+6+18+54 = 80; diverges
    { values: { a: 2, r: 3, n: 4 }, expect: { sum: 80, nth: 54, infinite: 'Diverges (|r| ≥ 1)' } },
    // r=1: 10 terms of 5 = 50
    { values: { a: 5, r: 1, n: 10 }, expect: { sum: 50, nth: 5 } },
    // a=1 r=-.5 n=4: 1-.5+.25-.125 = .625; infinite 1/1.5 = .6666666667
    { values: { a: 1, r: -0.5, n: 4 }, expect: { sum: 0.625, nth: -0.125, infinite: '0.6666666667' } },
  ],
});
