import { defineCalculator } from '../../lib/types';
import { num, lnGamma, betaI } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

/** Beta density on [0, 1], with the edge cases handled. Returns null where it is infinite. */
function betaPdf(x: number, a: number, b: number): number | null {
  if (x < 0 || x > 1) return 0;
  if (x === 0) return a < 1 ? null : a === 1 ? b : 0;
  if (x === 1) return b < 1 ? null : b === 1 ? a : 0;
  return Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x));
}

export default defineCalculator({
  slug: 'beta-distribution',
  title: 'Beta Distribution Calculator',
  category: 'statistics',
  description: 'Find the beta probability of a value at or below x from alpha and beta, plus the density, mean, variance and mode, with a curve chart and steps.',
  keywords: ['beta distribution calculator', 'beta cdf', 'beta distribution alpha and beta', 'beta distribution mean and variance', 'beta distribution probability', 'beta distribution mode', 'beta pdf'],
  updated: '2026-12-02',
  inputs: [
    { id: 'alpha', label: 'Alpha (α)', type: 'number', default: 2, min: 0.1, max: 1000, step: 0.1, info: 'First shape parameter. In a Bayesian proportion model it acts like the number of successes plus 1.' },
    { id: 'beta', label: 'Beta (β)', type: 'number', default: 3, min: 0.1, max: 1000, step: 0.1, info: 'Second shape parameter. In a Bayesian proportion model it acts like the number of failures plus 1.' },
    { id: 'x', label: 'Value (x)', type: 'number', default: 0.4, min: 0, max: 1, step: 0.05, info: 'A value between 0 and 1, such as a proportion or a probability.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x)', format: 'percent', precision: 3, primary: true, info: 'The regularized incomplete beta function I(x; α, β). The chance the value is at most x.' },
    { id: 'survival', label: 'P(X > x)', format: 'percent', precision: 3, info: '1 minus the cumulative probability.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: 'x^(α−1) × (1−x)^(β−1) ÷ B(α, β). The height of the curve at x, not a probability. Blank when infinite (x at 0 or 1 with a shape below 1).' },
    { id: 'mean', label: 'Mean', precision: 5, info: 'α ÷ (α + β).' },
    { id: 'variance', label: 'Variance', precision: 6, info: 'αβ ÷ ((α + β)² × (α + β + 1)).' },
    { id: 'sd', label: 'Standard deviation', precision: 5, info: 'The square root of the variance.' },
    { id: 'mode', label: 'Mode (peak)', precision: 5, info: '(α − 1) ÷ (α + β − 2) when both shapes are above 1. Blank otherwise, because the curve has no single interior peak.' },
  ],
  compute: (v) => {
    const a = num(v.alpha), b = num(v.beta), x = num(v.x);
    if (a === null || b === null || x === null) return { cdf: null };
    if (a <= 0 || b <= 0) return { cdf: null, error: 'Alpha and beta must both be above 0.' };
    if (x < 0 || x > 1) return { cdf: null, error: 'The value must be between 0 and 1.' };
    const cdf = Math.min(1, Math.max(0, betaI(x, a, b)));
    const survival = 1 - cdf;
    const pdf = betaPdf(x, a, b);
    const s = a + b;
    const mean = a / s;
    const variance = (a * b) / (s * s * (s + 1));
    const sd = Math.sqrt(variance);
    const mode = a > 1 && b > 1 ? (a - 1) / (s - 2) : null;
    const xs: number[] = [];
    const ys: (number | null)[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      xs.push(+t.toPrecision(5));
      ys.push(betaPdf(t, a, b));
    }
    return {
      cdf, survival, pdf, mean, variance, sd, mode,
      tone: 'ok',
      badge: a === b ? 'Symmetric' : a > b ? 'Skewed toward 1' : 'Skewed toward 0',
      note: `With α = ${fmt(a)} and β = ${fmt(b)}, the mean is ${fmt(mean, 5)} and the standard deviation is ${fmt(sd, 5)}. The chance of a value at or below ${fmt(x)} is ${fmt(cdf * 100, 4)}%.`,
      chart: {
        type: 'line',
        title: 'Beta density f(t)',
        x: xs,
        xLabel: 'Value (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(5), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `α = ${fmt(a)}, β = ${fmt(b)}, x = ${fmt(x)}`,
        `P(X ≤ x) = I(x; α, β) = ${fmt(cdf, 6)}`,
        `P(X > x) = 1 − ${fmt(cdf, 6)} = ${fmt(survival, 6)}`,
        `Mean = α ÷ (α + β) = ${fmt(a)} ÷ ${fmt(s)} = ${fmt(mean, 6)}`,
        `Variance = αβ ÷ ((α + β)² × (α + β + 1)) = ${fmt(variance, 6)}`,
      ],
    };
  },
  content: {
    formula: ['f(x) = x^(α−1) × (1−x)^(β−1) ÷ B(α, β), 0 ≤ x ≤ 1', 'P(X ≤ x) = I(x; α, β), the regularized incomplete beta function', 'Mean = α ÷ (α + β); variance = αβ ÷ ((α + β)² × (α + β + 1))', 'Mode = (α − 1) ÷ (α + β − 2) for α, β > 1'],
    body: [
      'The beta distribution describes an unknown proportion or probability, so it lives between 0 and 1. It is the standard way to express uncertainty about a rate such as a conversion rate, a free-throw percentage or a defect rate.',
      'The two shape parameters set the curve. With α = β = 1 it is flat (the uniform distribution). Larger α pulls the curve toward 1 and larger β pulls it toward 0. When both are above 1 the curve has a single peak at the mode; when both are below 1 it is U-shaped.',
      'In Bayesian updating, a Beta(1, 1) prior combined with s successes and f failures gives a Beta(1 + s, 1 + f) posterior, which is why α and β are often read as success and failure counts plus 1.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'For α = 2 and β = 3 the mean is 2 ÷ 5 = 0.4 and the variance is 6 ÷ (25 × 6) = 0.04, so the standard deviation is 0.2. At x = 0.4 the density is 12 × 0.4 × 0.6² = 1.728, and the chance of a value at or below 0.4 is 52.48%.',
        ],
      },
    ],
    faq: [
      { q: 'What is P(X ≤ 0.4) for α = 2 and β = 3?', a: 'It is 0.5248, or 52.48%. The chance of a value above 0.4 is 47.52%.' },
      { q: 'What are the mean and variance for α = 2, β = 3?', a: 'The mean is 2 ÷ 5 = 0.4 and the variance is 0.04, so the standard deviation is 0.2.' },
      { q: 'What is the mode for α = 8 and β = 4?', a: '(8 − 1) ÷ (8 + 4 − 2) = 0.7. The mean is 8 ÷ 12 = 0.6667, a little lower than the peak.' },
      { q: 'What does Beta(1, 1) look like?', a: 'It is flat with density 1 everywhere, so P(X ≤ x) = x. This is the continuous uniform distribution on 0 to 1.' },
      { q: 'Why is the mode sometimes blank?', a: 'When α or β is 1 or less, the curve has no single interior peak: it is flat, rising to an edge, or U-shaped.' },
    ],
    sources: [
      { label: 'Beta distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Beta_distribution' },
    ],
  },
  related: ['uniform-distribution', 'gamma-distribution', 'binomial-probability', 'bayes-theorem', 'f-distribution'],
  examples: [
    // a2 b3 x.4: cdf = sum_{j=2..4} C(4,j) .4^j .6^(4-j) = .3456+.1536+.0256 = .5248; pdf 12*.4*.36=1.728; mean .4; var 6/150=.04; sd .2; mode 1/3
    { values: { alpha: 2, beta: 3, x: 0.4 }, expect: { cdf: 0.5248, survival: 0.4752, pdf: 1.728, mean: 0.4, variance: 0.04, sd: 0.2, mode: 0.33333333 }, tolerance: 1e-6 },
    // a8 b4 x.7: cdf = sum_{j=8..11} C(11,j) .7^j .3^(11-j) = .56956234; pdf .7^7 .3^3 / B(8,4) = 2.93510725; mean 2/3; var 32/(144*13)=.01709402; mode .7
    { values: { alpha: 8, beta: 4, x: 0.7 }, expect: { cdf: 0.56956234, pdf: 2.93510725, mean: 0.66666667, variance: 0.01709402, mode: 0.7 }, tolerance: 1e-6 },
    // a1 b1 is uniform: cdf = x, pdf 1, var 1/12
    { values: { alpha: 1, beta: 1, x: 0.3 }, expect: { cdf: 0.3, pdf: 1, mean: 0.5, variance: 0.08333333 }, tolerance: 1e-6 },
  ],
});
