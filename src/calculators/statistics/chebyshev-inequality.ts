import { defineCalculator } from '../../lib/types';
import { num, erf } from '../../lib/math';

export default defineCalculator({
  slug: 'chebyshev-inequality',
  title: 'Chebyshev Inequality Calculator',
  category: 'statistics',
  description: 'Find the minimum share of any data set within k standard deviations of the mean using Chebyshev, and compare it with the normal curve.',
  keywords: ['chebyshev inequality calculator', 'chebyshevs theorem calculator', 'minimum percentage within k standard deviations', 'chebyshev vs empirical rule', 'k standard deviations'],
  updated: '2026-12-02',
  inputs: [
    { id: 'mean', label: 'Mean', type: 'number', default: 100, step: 0.1, info: 'The average of your data (or of the distribution).' },
    { id: 'sd', label: 'Standard deviation', type: 'number', default: 15, min: 0, step: 0.1, info: 'The standard deviation of your data. It must be greater than 0.' },
    { id: 'k', label: 'k (number of standard deviations)', type: 'number', default: 2, min: 1, step: 0.1, info: 'How many standard deviations either side of the mean to look at. Must be above 1 for a useful bound.' },
  ],
  outputs: [
    { id: 'within', label: 'At least this share is within k SD', format: 'percent', precision: 2, primary: true, info: '1 − 1/k². True for any distribution with a finite mean and standard deviation.' },
    { id: 'outside', label: 'At most this share is outside', format: 'percent', precision: 2, info: '1/k², the most data that can lie farther than k standard deviations from the mean.' },
    { id: 'lower', label: 'Interval: lower end', format: 'number', precision: 4, info: 'Mean − k × SD.' },
    { id: 'upper', label: 'Interval: upper end', format: 'number', precision: 4, info: 'Mean + k × SD.' },
    { id: 'normal', label: 'If the data were normal', format: 'percent', precision: 2, info: 'The exact share within k SD for a normal distribution, 2Φ(k) − 1. Shown for comparison; real data may differ.' },
  ],
  compute: (v) => {
    const mean = num(v.mean), sd = num(v.sd), k = num(v.k);
    if (mean === null || sd === null || k === null) return { within: null };
    if (sd <= 0) return { within: null, error: 'The standard deviation must be greater than 0.' };
    if (k <= 1) return { within: null, error: 'Chebyshev’s bound is only informative for k above 1 (at k = 1 it gives 0%).' };
    const within = 1 - 1 / (k * k);
    const outside = 1 / (k * k);
    const lower = mean - k * sd, upper = mean + k * sd;
    const normal = erf(k / Math.SQRT2);
    const pc = (x: number) => (x * 100).toFixed(2) + '%';
    return {
      within, outside, lower, upper, normal,
      tone: 'ok',
      badge: `At least ${pc(within)} in ${+lower.toFixed(4)} to ${+upper.toFixed(4)}`,
      note: 'This is a guaranteed minimum for any distribution, so it is cautious. Bell-shaped data usually has far more inside the interval.',
      chart: {
        type: 'bar',
        title: `Share within ${k} standard deviations`,
        categories: ['Chebyshev minimum', 'Normal curve'],
        series: [{ name: 'Share', values: [within, normal] }],
        format: { format: 'percent' },
        highlight: 0,
      },
      steps: [
        `Interval: ${mean} ± ${k} × ${sd} = ${+lower.toFixed(4)} to ${+upper.toFixed(4)}`,
        `Chebyshev: 1 − 1 ÷ ${k}² = 1 − ${(1 / (k * k)).toFixed(4)} = ${pc(within)} at least`,
        `Normal curve for comparison: 2Φ(${k}) − 1 = ${pc(normal)}`,
      ],
    };
  },
  content: {
    formula: ['P(|X − μ| < kσ) ≥ 1 − 1/k²   (k > 1)', 'P(|X − μ| ≥ kσ) ≤ 1/k²', 'Normal comparison: 2Φ(k) − 1'],
    body: [
      'Chebyshev’s inequality gives a guaranteed minimum for how much data sits near the mean, whatever the shape of the distribution. At least 75% lies within 2 standard deviations, at least 88.9% within 3, and at least 93.75% within 4.',
      'Because it works for every distribution, it is cautious. For a normal bell curve the true shares are about 95.4%, 99.7% and nearly 100% at those distances. Use Chebyshev when you do not know the shape, and the 68-95-99.7 rule only when the data really is bell-shaped.',
      'Enter the mean, standard deviation and k to see the interval, the guaranteed share and the normal-curve share side by side.',
    ],
    faq: [
      { q: 'What share is within 2 standard deviations?', a: 'At least 1 − 1/4 = 75%. For a normal distribution it is about 95.45%.' },
      { q: 'What share is within 3 standard deviations?', a: 'At least 1 − 1/9 = 88.89%. For a normal distribution it is about 99.73%.' },
      { q: 'Example with mean 100 and SD 15?', a: 'With k = 2 the interval is 70 to 130 and at least 75% of values lie in it, with at most 25% outside.' },
      { q: 'Why must k be above 1?', a: 'At k = 1 the bound is 1 − 1/1 = 0%, which says nothing. Below 1 it would be negative.' },
      { q: 'Does it need a normal distribution?', a: 'No. It holds for any distribution with a finite mean and standard deviation, which is its main advantage.' },
    ],
    sources: [
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods, 7.2.6.1 (Bienaymé-Chebyshev rule)', url: 'https://itl.nist.gov/div898/handbook/prc/section2/prc261.htm' },
    ],
  },
  related: ['z-score', 'standard-deviation', 'normal-distribution', 'confidence-interval'],
  examples: [
    // k=2: 1-1/4 = 0.75; 100±30 = 70..130; erf(2/sqrt2)=0.9544997
    { values: { mean: 100, sd: 15, k: 2 }, expect: { within: 0.75, outside: 0.25, lower: 70, upper: 130, normal: 0.9544997 }, tolerance: 1e-5 },
    // k=3: 1-1/9 = 0.888889; normal 0.9973002
    { values: { mean: 50, sd: 4, k: 3 }, expect: { within: 0.888889, lower: 38, upper: 62, normal: 0.9973002 }, tolerance: 1e-5 },
    // k=1.5: 1-1/2.25 = 0.555556; normal 0.8663856
    { values: { mean: 0, sd: 1, k: 1.5 }, expect: { within: 0.555556, normal: 0.8663856 }, tolerance: 1e-5 },
  ],
});
