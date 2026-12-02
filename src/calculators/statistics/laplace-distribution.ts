import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'laplace-distribution',
  title: 'Laplace Distribution Calculator',
  category: 'statistics',
  description: 'Find the Laplace (double exponential) distribution cumulative probability, density, right tail, variance and quartiles from location and scale.',
  keywords: ['laplace distribution calculator', 'double exponential distribution', 'laplace cdf', 'laplace pdf', 'laplace distribution variance', 'laplace distribution quartiles'],
  updated: '2026-12-02',
  inputs: [
    { id: 'mu', label: 'Location (μ)', type: 'number', default: 0, min: -1000000, max: 1000000, step: 0.5, info: 'The centre and peak of the curve. It is the mean, the median and the mode.' },
    { id: 'b', label: 'Scale (b)', type: 'number', default: 1, min: 0.0001, max: 1000000, step: 0.5, info: 'How spread out the curve is. The mean distance from μ equals b. It must be positive.' },
    { id: 'x', label: 'Value (x)', type: 'number', default: 1, min: -1000000, max: 1000000, step: 0.5, info: 'The value you are asking about.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x)', format: 'percent', precision: 3, primary: true, info: '½ e^((x − μ) ÷ b) below μ, and 1 − ½ e^(−(x − μ) ÷ b) from μ upward. The chance the value is at most x.' },
    { id: 'right', label: 'P(X > x), right tail', format: 'percent', precision: 3, info: '1 minus the cumulative probability, computed directly so it stays accurate far out in the tail.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: '1 ÷ (2b) × e^(−|x − μ| ÷ b). A height, not a probability.' },
    { id: 'variance', label: 'Variance', precision: 6, info: '2b². The standard deviation is b√2.' },
    { id: 'q1', label: 'First quartile (25%)', precision: 4, info: 'μ − b ln 2. A quarter of the probability lies below it.' },
    { id: 'q3', label: 'Third quartile (75%)', precision: 4, info: 'μ + b ln 2. Three quarters of the probability lie below it.' },
  ],
  compute: (v) => {
    const mu = num(v.mu), b = num(v.b), x = num(v.x);
    if (mu === null || b === null || x === null) return { cdf: null };
    if (b <= 0) return { cdf: null, error: 'The scale must be greater than 0.' };
    const z = (x - mu) / b;
    const low = 0.5 * Math.exp(-Math.abs(z));
    const cdf = z < 0 ? low : 1 - low;
    const right = z < 0 ? 1 - low : low;
    const pdf = Math.exp(-Math.abs(z)) / (2 * b);
    const variance = 2 * b * b;
    const q1 = mu - b * Math.LN2, q3 = mu + b * Math.LN2;
    const half = Math.max(6 * b, Math.abs(x - mu) * 1.25);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = mu - half + (2 * half * i) / 80;
      xs.push(+t.toPrecision(6));
      ys.push(Math.exp(-Math.abs(t - mu) / b) / (2 * b));
    }
    return {
      cdf, right, pdf, variance, q1, q3,
      tone: 'ok',
      badge: `Variance ${fmt(variance, 4)}`,
      note: `The chance of a value at or below ${fmt(x, 4)} is ${fmt(cdf * 100, 4)}%. The middle half of the probability lies between ${fmt(q1, 4)} and ${fmt(q3, 4)}. The mean and median are both ${fmt(mu, 4)}.`,
      chart: {
        type: 'line',
        title: 'Laplace density f(t)',
        x: xs,
        xLabel: 'Value (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(6), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `z = (x − μ) ÷ b = (${fmt(x)} − ${fmt(mu)}) ÷ ${fmt(b)} = ${fmt(z, 6)}`,
        z < 0 ? `x is below μ, so P(X ≤ x) = ½ e^z = ${fmt(cdf, 6)}` : `x is at or above μ, so P(X ≤ x) = 1 − ½ e^(−z) = ${fmt(cdf, 6)}`,
        `f(x) = e^(−|z|) ÷ (2b) = ${fmt(pdf, 6)}`,
        `Variance = 2b² = ${fmt(variance, 6)}`,
        `Quartiles: μ − b ln 2 = ${fmt(q1, 4)} and μ + b ln 2 = ${fmt(q3, 4)}`,
      ],
    };
  },
  content: {
    formula: ['f(x) = (1 ÷ 2b) × e^(−|x − μ| ÷ b)', 'P(X ≤ x) = ½ e^((x − μ) ÷ b) for x < μ; 1 − ½ e^(−(x − μ) ÷ b) for x ≥ μ', 'Mean = median = mode = μ; variance = 2b²', 'Quartiles μ ± b ln 2'],
    body: [
      'The Laplace distribution, also called the double exponential distribution, is a sharp-peaked curve made of two exponential decays placed back to back around a centre μ. It has heavier tails than the normal distribution but, unlike the Cauchy distribution, it has a finite mean and variance.',
      'It has two parameters: the location μ, which is the centre, and the scale b, which sets the spread. The average distance of a value from μ is exactly b. Enter both and a value x to get the cumulative probability, the right tail and the density.',
      'It appears in statistics as the distribution of the difference between two independent exponential values with the same rate, in robust regression (least absolute deviations) and in differential privacy, where Laplace noise is added to protect data.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With μ = 0, b = 1 and x = 1, the value is at or above μ, so P(X ≤ 1) = 1 − ½ e⁻¹ ≈ 0.81606. The density is ½ e⁻¹ ≈ 0.18394, the variance is 2 × 1² = 2, and the quartiles are −ln 2 ≈ −0.6931 and ln 2 ≈ 0.6931.',
        ],
      },
    ],
    faq: [
      { q: 'What is the variance of a Laplace distribution?', a: '2b². With b = 1 the variance is 2, and with b = 3 it is 18. The standard deviation is b√2.' },
      { q: 'What is P(X ≤ μ)?', a: 'Exactly 0.5, because the curve is symmetric about μ. That is why μ is also the median.' },
      { q: 'What is the peak density?', a: '1 ÷ (2b), reached at x = μ. With b = 1 it is 0.5.' },
      { q: 'How is it different from the normal distribution?', a: 'It has a sharper peak and heavier tails. Its density falls off as e^(−|x − μ| ÷ b), where the normal density falls off as e^(−(x − μ)² ÷ 2σ²).' },
      { q: 'Where are the quartiles?', a: 'At μ − b ln 2 and μ + b ln 2, so the middle half of the probability lies within b ln 2 ≈ 0.693b of the centre.' },
    ],
    sources: [
      { label: 'Laplace distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Laplace_distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: Double exponential distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda366c.htm' },
    ],
  },
  related: ['exponential-distribution', 'normal-distribution', 'logistic-distribution', 'cauchy-distribution'],
  examples: [
    // mu 0, b 1, x 1: cdf 1-.5/e = .81606028; right = pdf = .5/e = .18393972; var 2; q = ∓ln2 = ∓.69314718
    { values: { mu: 0, b: 1, x: 1 }, expect: { cdf: 0.81606028, right: 0.18393972, pdf: 0.18393972, variance: 2, q1: -0.69314718, q3: 0.69314718 }, tolerance: 1e-6 },
    // mu 2, b 3, x -1: z=-1 so cdf .5/e = .18393972; right .81606028; pdf .5/(3)... = e^-1/6 = .06131324; var 18; q1 2-3ln2 = -.07944154; q3 4.07944154
    { values: { mu: 2, b: 3, x: -1 }, expect: { cdf: 0.18393972, right: 0.81606028, pdf: 0.06131324, variance: 18, q1: -0.07944154, q3: 4.07944154 }, tolerance: 1e-6 },
    // x = mu: cdf .5; pdf 1/(2b) = 1/6
    { values: { mu: 5, b: 3, x: 5 }, expect: { cdf: 0.5, right: 0.5, pdf: 0.16666667 }, tolerance: 1e-6 },
  ],
});
