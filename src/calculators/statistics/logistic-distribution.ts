import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const pdfAt = (x: number, mu: number, s: number) => {
  const e = Math.exp(-Math.abs((x - mu) / s));
  return e / (s * (1 + e) * (1 + e));
};

export default defineCalculator({
  slug: 'logistic-distribution',
  title: 'Logistic Distribution Calculator',
  category: 'statistics',
  description: 'Find the logistic probability of a value at or below x from the location and scale, plus the density, mean, variance and standard deviation, with a chart.',
  keywords: ['logistic distribution calculator', 'logistic cdf', 'logistic distribution mean and variance', 'logistic distribution location and scale', 'sigmoid probability', 'logistic pdf'],
  updated: '2026-12-02',
  inputs: [
    { id: 'mu', label: 'Location (μ)', type: 'number', default: 0, step: 0.5, info: 'The centre of the curve. It is the mean, median and mode.' },
    { id: 's', label: 'Scale (s)', type: 'number', default: 1, min: 0.0001, max: 1000000, step: 0.1, info: 'Controls the spread. A larger scale gives a wider, flatter curve.' },
    { id: 'x', label: 'Value (x)', type: 'number', default: 1, step: 0.5, info: 'The value you are asking about, in the same unit as the location.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x)', format: 'percent', precision: 3, primary: true, info: '1 ÷ (1 + e^(−(x − μ) ÷ s)), the logistic (sigmoid) function of the standardised value.' },
    { id: 'survival', label: 'P(X > x)', format: 'percent', precision: 3, info: '1 minus the cumulative probability.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: 'e^(−z) ÷ (s × (1 + e^(−z))²) with z = (x − μ) ÷ s. A height, not a probability.' },
    { id: 'mean', label: 'Mean', precision: 5, info: 'Equal to μ, as are the median and the mode.' },
    { id: 'variance', label: 'Variance', precision: 5, info: 's² × π² ÷ 3.' },
    { id: 'sd', label: 'Standard deviation', precision: 5, info: 's × π ÷ √3, about 1.8138 × s.' },
  ],
  compute: (v) => {
    const mu = num(v.mu), s = num(v.s), x = num(v.x);
    if (mu === null || s === null || x === null) return { cdf: null };
    if (s <= 0) return { cdf: null, error: 'The scale must be above 0.' };
    const z = (x - mu) / s;
    const cdf = 1 / (1 + Math.exp(-z));
    const pdf = pdfAt(x, mu, s);
    const variance = (s * s * Math.PI * Math.PI) / 3;
    const sd = Math.sqrt(variance);
    const lo = Math.min(mu - 7 * s, x - s), hi = Math.max(mu + 7 * s, x + s);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = lo + ((hi - lo) * i) / 80;
      xs.push(+t.toPrecision(5));
      ys.push(pdfAt(t, mu, s));
    }
    return {
      cdf, survival: 1 - cdf, pdf, mean: mu, variance, sd,
      tone: 'ok',
      badge: x === mu ? 'At the centre' : x > mu ? 'Above the centre' : 'Below the centre',
      note: `With location ${fmt(mu)} and scale ${fmt(s)}, the standard deviation is ${fmt(sd, 5)}. The chance of a value at or below ${fmt(x)} is ${fmt(cdf * 100, 4)}%.`,
      chart: {
        type: 'line',
        title: 'Logistic density f(t)',
        x: xs,
        xLabel: 'Value (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(5), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `z = (x − μ) ÷ s = (${fmt(x)} − ${fmt(mu)}) ÷ ${fmt(s)} = ${fmt(z, 6)}`,
        `P(X ≤ x) = 1 ÷ (1 + e^(−z)) = ${fmt(cdf, 6)}`,
        `Variance = s² × π² ÷ 3 = ${fmt(variance, 6)}; sd = ${fmt(sd, 6)}`,
      ],
    };
  },
  content: {
    formula: ['z = (x − μ) ÷ s', 'P(X ≤ x) = 1 ÷ (1 + e^(−z))', 'f(x) = e^(−z) ÷ (s × (1 + e^(−z))²)', 'Mean = median = mode = μ; variance = s² × π² ÷ 3'],
    body: [
      'The logistic distribution looks like a normal curve but with heavier tails. It is symmetric around its location μ, and its cumulative probability is the S-shaped logistic (sigmoid) function, which makes it easy to work with.',
      'It is the distribution behind logistic regression, where the log-odds of an outcome change linearly, and it is also used to model growth and ratings. The scale s sets the spread: the standard deviation is s × π ÷ √3, about 1.81 × s.',
      'At the centre the cumulative probability is exactly 50%, and one scale unit above the centre it is about 73.11%.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'For μ = 0 and s = 1 at x = 1, z = 1. The cumulative probability is 1 ÷ (1 + e^(−1)) ≈ 73.11% and the density is e^(−1) ÷ (1 + e^(−1))² ≈ 0.1966. The variance is π² ÷ 3 ≈ 3.2899.',
        ],
      },
    ],
    faq: [
      { q: 'What is P(X ≤ 1) for μ = 0 and s = 1?', a: '1 ÷ (1 + e^(−1)) ≈ 0.7311, or 73.11%.' },
      { q: 'What is the variance for s = 2?', a: '4 × π² ÷ 3 ≈ 13.1595, so the standard deviation is about 3.6276.' },
      { q: 'What is P(X ≤ 3) for μ = 5 and s = 2?', a: 'z = −1, so the probability is 1 ÷ (1 + e^1) ≈ 0.2689, or 26.89%. The density is about 0.0983.' },
      { q: 'How is it different from the normal distribution?', a: 'Both are symmetric bells, but the logistic has heavier tails and a cumulative formula that needs no integral tables.' },
      { q: 'Where is the peak?', a: 'At μ. The mean, median and mode are all equal to the location.' },
    ],
    sources: [
      { label: 'Logistic distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Logistic_distribution' },
    ],
  },
  related: ['normal-distribution', 'uniform-distribution', 'exponential-distribution', 'odds-converter'],
  examples: [
    // mu0 s1 x1: cdf 1/(1+e^-1)=.73105858; pdf e^-1/(1+e^-1)^2=.19661193; var pi^2/3=3.28986813; sd 1.81379936
    { values: { mu: 0, s: 1, x: 1 }, expect: { cdf: 0.73105858, pdf: 0.19661193, mean: 0, variance: 3.28986813, sd: 1.81379936 }, tolerance: 1e-6 },
    // mu5 s2 x3: z=-1; cdf .26894142; pdf .19661193/2=.09830597; var 4pi^2/3=13.15947253; sd 3.62759873
    { values: { mu: 5, s: 2, x: 3 }, expect: { cdf: 0.26894142, pdf: 0.09830597, mean: 5, variance: 13.15947253, sd: 3.62759873 }, tolerance: 1e-6 },
  ],
});
