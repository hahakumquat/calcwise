import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'uniform-distribution',
  title: 'Uniform Distribution Calculator',
  category: 'statistics',
  description: 'Find the probability that a continuous uniform variable falls between two values, plus its mean, variance, standard deviation and density, with a chart.',
  keywords: ['uniform distribution calculator', 'continuous uniform distribution', 'uniform probability between two values', 'uniform distribution mean and variance', 'uniform distribution standard deviation', 'probability density uniform'],
  updated: '2026-12-02',
  inputs: [
    { id: 'a', label: 'Minimum (a)', type: 'number', default: 0, step: 0.5, info: 'The lowest value the variable can take.' },
    { id: 'b', label: 'Maximum (b)', type: 'number', default: 10, step: 0.5, info: 'The highest value the variable can take. It must be above the minimum.' },
    { id: 'x1', label: 'From (x₁)', type: 'number', default: 2, step: 0.5, info: 'The lower end of the range you are asking about. It can fall outside [a, b]; only the overlap counts.' },
    { id: 'x2', label: 'To (x₂)', type: 'number', default: 5, step: 0.5, info: 'The upper end of the range you are asking about.' },
  ],
  outputs: [
    { id: 'prob', label: 'P(x₁ ≤ X ≤ x₂)', format: 'percent', precision: 3, primary: true, info: 'The length of the overlap between [x₁, x₂] and [a, b], divided by b − a.' },
    { id: 'mean', label: 'Mean', precision: 4, info: '(a + b) ÷ 2, which is also the median.' },
    { id: 'variance', label: 'Variance', precision: 4, info: '(b − a)² ÷ 12.' },
    { id: 'sd', label: 'Standard deviation', precision: 4, info: 'The square root of the variance, (b − a) ÷ √12.' },
    { id: 'density', label: 'Density f(x)', precision: 5, info: '1 ÷ (b − a) everywhere between a and b, and 0 outside. It is a height, not a probability.' },
  ],
  compute: (v) => {
    const a = num(v.a), b = num(v.b), x1 = num(v.x1), x2 = num(v.x2);
    if (a === null || b === null || x1 === null || x2 === null) return { prob: null };
    if (b <= a) return { prob: null, error: 'The maximum must be above the minimum.' };
    if (x2 < x1) return { prob: null, error: 'The "to" value must not be below the "from" value.' };
    const w = b - a;
    const overlap = Math.max(0, Math.min(x2, b) - Math.max(x1, a));
    const prob = overlap / w;
    const mean = (a + b) / 2;
    const variance = (w * w) / 12;
    const sd = Math.sqrt(variance);
    const density = 1 / w;
    const lo = a - 0.15 * w, hi = b + 0.15 * w;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = lo + ((hi - lo) * i) / 60;
      xs.push(+t.toPrecision(5));
      ys.push(t >= a && t <= b ? density : 0);
    }
    return {
      prob, mean, variance, sd, density,
      tone: 'ok',
      badge: `${fmt(prob * 100, 4)}% chance`,
      note: `Between ${fmt(a)} and ${fmt(b)} every value is equally likely, so the chance of landing in [${fmt(x1)}, ${fmt(x2)}] is ${fmt(overlap)} ÷ ${fmt(w)}.`,
      chart: {
        type: 'line',
        title: 'Uniform density',
        x: xs,
        xLabel: 'Value',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +mean.toPrecision(5), label: `mean ${fmt(mean, 4)}` }],
      },
      steps: [
        `Width b − a = ${fmt(b)} − ${fmt(a)} = ${fmt(w)}`,
        `Overlap of [${fmt(x1)}, ${fmt(x2)}] with [${fmt(a)}, ${fmt(b)}] = ${fmt(overlap)}`,
        `P = ${fmt(overlap)} ÷ ${fmt(w)} = ${fmt(prob, 6)}`,
        `Mean = ${fmt(mean, 6)}; variance = ${fmt(w)}² ÷ 12 = ${fmt(variance, 6)}; sd = ${fmt(sd, 6)}`,
      ],
    };
  },
  content: {
    formula: ['f(x) = 1 ÷ (b − a) for a ≤ x ≤ b, otherwise 0', 'P(x₁ ≤ X ≤ x₂) = (overlap length) ÷ (b − a)', 'Mean = (a + b) ÷ 2;  variance = (b − a)² ÷ 12'],
    body: [
      'The continuous uniform distribution describes a value that is equally likely to land anywhere between a minimum a and a maximum b. Think of a bus that arrives at a random moment in a 10-minute window, or a random number generator that returns any value from 0 to 10.',
      'Because the density is flat, probabilities are just proportions of length. The chance of landing in a range is the length of that range (clipped to [a, b]) divided by the full width b − a.',
      'The mean and median are both halfway between a and b. The variance is (b − a)² ÷ 12, so the standard deviation is about 0.2887 times the width.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'For a = 0 and b = 10, the chance of a value between 2 and 5 is 3 ÷ 10 = 30%. The mean is 5, the variance is 100 ÷ 12 = 8.3333 and the standard deviation is 2.8868.',
        ],
      },
    ],
    faq: [
      { q: 'What is the probability between 2 and 5 for a uniform distribution on 0 to 10?', a: '(5 − 2) ÷ (10 − 0) = 0.3, or 30%.' },
      { q: 'What are the mean and variance of a uniform distribution on 0 to 10?', a: 'The mean is 5 and the variance is 10² ÷ 12 = 8.3333, so the standard deviation is 2.8868.' },
      { q: 'What happens if my range goes outside a and b?', a: 'Only the part inside [a, b] counts. For a = 2, b = 8 and the range 1 to 4, the overlap is 2 to 4, so the probability is 2 ÷ 6 = 33.33%.' },
      { q: 'What is the standard deviation for a = 2 and b = 8?', a: 'The variance is 6² ÷ 12 = 3, so the standard deviation is √3 ≈ 1.7321.' },
      { q: 'Is the density a probability?', a: 'No. The density 1 ÷ (b − a) is a height; for a width of 10 it is 0.1. Probabilities come from multiplying that height by a length.' },
    ],
    sources: [
      { label: 'Continuous uniform distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Continuous_uniform_distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: Uniform distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3662.htm' },
    ],
  },
  related: ['exponential-distribution', 'normal-distribution', 'random-number', 'weibull-distribution'],
  examples: [
    // overlap 3 / 10; var 100/12=8.33333333; sd 2.88675135; density .1
    { values: { a: 0, b: 10, x1: 2, x2: 5 }, expect: { prob: 0.3, mean: 5, variance: 8.33333333, sd: 2.88675135, density: 0.1 }, tolerance: 1e-6 },
    // overlap [2,4] = 2 / 6; var 36/12=3; sd sqrt3
    { values: { a: 2, b: 8, x1: 1, x2: 4 }, expect: { prob: 0.33333333, mean: 5, variance: 3, sd: 1.73205081 }, tolerance: 1e-6 },
  ],
});
