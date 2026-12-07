import { defineCalculator } from '../../lib/types';
import { num, lnGamma, chi2Cdf } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

/** Chi-square density; null where it is infinite (x = 0 with 1 degree of freedom). */
function chiPdf(x: number, k: number): number | null {
  if (x === 0) return k === 1 ? null : k === 2 ? 0.5 : 0;
  return Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - lnGamma(k / 2));
}

export default defineCalculator({
  slug: 'chi-square-distribution',
  title: 'Chi-Square Distribution Calculator',
  category: 'statistics',
  description: 'Find the chi-square probability of a value at or below x from the degrees of freedom, plus the right-tail p-value, density, mean and variance, with a chart.',
  keywords: ['chi-square distribution calculator', 'chi square cdf', 'chi-square probability', 'chi square right tail', 'chi-square density', 'chi square degrees of freedom mean variance'],
  updated: '2026-12-02',
  inputs: [
    { id: 'k', label: 'Degrees of freedom (k)', type: 'number', default: 4, min: 1, max: 1000, step: 1, info: 'A positive whole number. For a goodness-of-fit test it is the number of categories minus 1.' },
    { id: 'x', label: 'Value (x)', type: 'number', default: 5, min: 0, max: 100000, step: 0.5, info: 'The chi-square statistic or value you are asking about. It cannot be negative.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x)', format: 'percent', precision: 3, primary: true, info: 'The regularized lower incomplete gamma function P(k ÷ 2, x ÷ 2). The chance the value is at most x.' },
    { id: 'survival', label: 'P(X > x), right tail', format: 'percent', precision: 3, info: '1 minus the cumulative probability. For a chi-square test statistic this is the p-value.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: 'x^(k/2 − 1) × e^(−x/2) ÷ (2^(k/2) × Γ(k/2)). A height, not a probability. Blank when infinite (x = 0 with k = 1).' },
    { id: 'mean', label: 'Mean', precision: 4, info: 'Equal to k, the degrees of freedom. It sits to the right of the peak because the curve is skewed.' },
    { id: 'variance', label: 'Variance', precision: 4, info: 'Equal to 2 × k. It measures how widely the values spread around the mean.' },
    { id: 'mode', label: 'Mode (peak)', precision: 4, info: 'k − 2 when k is at least 2, otherwise 0.' },
  ],
  compute: (v) => {
    const k = num(v.k), x = num(v.x);
    if (k === null || x === null) return { cdf: null };
    if (k < 1 || !Number.isInteger(k)) return { cdf: null, error: 'Degrees of freedom must be a whole number of at least 1.' };
    if (x < 0) return { cdf: null, error: 'The value cannot be negative.' };
    const cdf = Math.min(1, Math.max(0, chi2Cdf(x, k)));
    const survival = 1 - cdf;
    const pdf = chiPdf(x, k);
    const mean = k, variance = 2 * k, mode = Math.max(k - 2, 0);
    const end = Math.max(mean + 5 * Math.sqrt(variance), x * 1.25, 4);
    const xs: number[] = [];
    const ys: (number | null)[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = (end * i) / 80;
      xs.push(+t.toPrecision(5));
      ys.push(chiPdf(t, k));
    }
    return {
      cdf, survival, pdf, mean, variance, mode,
      tone: 'ok',
      badge: survival < 0.05 ? 'Right tail below 5%' : 'Right tail 5% or more',
      note: `With ${fmt(k)} degrees of freedom the mean is ${fmt(mean)} and the variance is ${fmt(variance)}. The chance of a value at or below ${fmt(x)} is ${fmt(cdf * 100, 4)}%, and the right-tail probability is ${fmt(survival * 100, 4)}%.`,
      chart: {
        type: 'line',
        title: 'Chi-square density f(t)',
        x: xs,
        xLabel: 'Value (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(5), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `k = ${fmt(k)}, x = ${fmt(x)}, so k ÷ 2 = ${fmt(k / 2)} and x ÷ 2 = ${fmt(x / 2)}`,
        `P(X ≤ x) = P(k ÷ 2, x ÷ 2) = ${fmt(cdf, 6)}`,
        `P(X > x) = 1 − ${fmt(cdf, 6)} = ${fmt(survival, 6)}`,
        `Mean = k = ${fmt(mean)}; variance = 2k = ${fmt(variance)}`,
      ],
    };
  },
  content: {
    formula: ['f(x) = x^(k/2 − 1) × e^(−x/2) ÷ (2^(k/2) × Γ(k/2)), x ≥ 0', 'P(X ≤ x) = P(k ÷ 2, x ÷ 2), the regularized lower incomplete gamma function', 'Mean = k; variance = 2k; mode = k − 2 for k ≥ 2', 'Even k: P(X > x) = e^(−x/2) × Σ (x/2)^j ÷ j!, for j = 0 to k/2 − 1'],
    body: [
      'The chi-square distribution is the distribution of a sum of k squared independent standard normal values. It is always positive and right-skewed, and it is the reference curve behind chi-square goodness-of-fit and independence tests and tests on a variance.',
      'Enter the degrees of freedom k and a value x. The calculator gives the probability of a value at or below x, the right-tail probability (the p-value when x is a test statistic), the density and the mean and variance. The right tail is the one used in most tests.',
      'For a test, k is usually the number of categories minus 1, or (rows − 1) × (columns − 1) for a table. To run the whole test from observed counts, use the chi-square test calculator.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With k = 4 and x = 5, half of x is 2.5. The right tail is e^(−2.5) × (1 + 2.5) ≈ 0.2873, so the cumulative probability is about 71.27%. The density is 5 × e^(−2.5) ÷ 4 ≈ 0.1026. The mean is 4 and the variance is 8.',
        ],
      },
    ],
    faq: [
      { q: 'What is P(X ≤ 5) for k = 4?', a: '1 − 3.5 × e^(−2.5) ≈ 0.7127, or 71.27%. The right tail is about 28.73%.' },
      { q: 'What are the mean and variance for k = 4?', a: 'The mean is k = 4 and the variance is 2k = 8.' },
      { q: 'What is the density for k = 3 at x = 2?', a: 'About 0.2076, and the cumulative probability is about 42.76%.' },
      { q: 'What is the 5% critical value for k = 1?', a: 'About 3.8415. At x = 3.841459 with k = 1 the right tail is 5%, which is the square of the normal critical value 1.96.' },
      { q: 'Is the right tail the p-value?', a: 'For a chi-square test, yes: the p-value is the probability of a statistic at least as large as the one you observed, which is P(X > x).' },
    ],
    sources: [
      { label: 'Chi-squared distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Chi-squared_distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: Chi-square distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3666.htm' },
    ],
  },
  related: ['chi-square-test', 'gamma-distribution', 'p-value', 'normal-distribution', 'pareto-distribution'],
  examples: [
    // k4 x5: cdf 1-3.5e^-2.5=.71270250; sf .28729750; pdf 5e^-2.5/4=.10260625; mean 4; var 8; mode 2
    { values: { k: 4, x: 5 }, expect: { cdf: 0.7127025, survival: 0.2872975, pdf: 0.10260625, mean: 4, variance: 8, mode: 2 }, tolerance: 1e-6 },
    // k3 x2: cdf erf(1)-sqrt(4/pi)e^-1=.42759330; pdf .20755375; var 6; mode 1
    { values: { k: 3, x: 2 }, expect: { cdf: 0.4275933, pdf: 0.20755375, mean: 3, variance: 6, mode: 1 }, tolerance: 1e-6 },
    // k1 x3.841459: right tail 0.05 (critical value)
    { values: { k: 1, x: 3.841459 }, expect: { survival: 0.05 }, tolerance: 1e-6 },
  ],
});
