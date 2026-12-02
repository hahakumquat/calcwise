import { defineCalculator } from '../../lib/types';
import { num, lnGamma, gammaP } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

/** Gamma density, with the x = 0 edge cases handled. Returns null where it is infinite. */
function gammaPdf(x: number, k: number, theta: number): number | null {
  if (x === 0) return k < 1 ? null : k === 1 ? 1 / theta : 0;
  return Math.exp((k - 1) * Math.log(x) - x / theta - lnGamma(k) - k * Math.log(theta));
}

export default defineCalculator({
  slug: 'gamma-distribution',
  title: 'Gamma Distribution Calculator',
  category: 'statistics',
  description: 'Find the gamma probability of a value at or below x from the shape and scale, plus the density, mean, variance and mode, with a curve chart and steps.',
  keywords: ['gamma distribution calculator', 'gamma cdf', 'gamma distribution shape and scale', 'gamma probability', 'gamma distribution mean and variance', 'waiting time for k events', 'erlang distribution'],
  updated: '2026-12-02',
  inputs: [
    { id: 'shape', label: 'Shape (k)', type: 'number', default: 2, min: 0.1, max: 500, step: 0.1, info: 'Often the number of events you wait for. At k = 1 the gamma is the exponential distribution. Larger k gives a more symmetric, bell-like curve.' },
    { id: 'scale', label: 'Scale (θ)', type: 'number', default: 3, min: 0.0001, max: 1000000, step: 0.5, info: 'The average wait for one event, in your time unit. It is 1 divided by the rate. Mean = k × θ.' },
    { id: 'x', label: 'Value (x)', type: 'number', default: 6, min: 0, max: 100000000, step: 0.5, info: 'The value you are asking about, in the same unit as the scale.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x)', format: 'percent', precision: 3, primary: true, info: 'The regularized lower incomplete gamma function P(k, x ÷ θ). The chance the value is at most x.' },
    { id: 'survival', label: 'P(X > x)', format: 'percent', precision: 3, info: '1 minus the cumulative probability.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: 'x^(k−1) × e^(−x/θ) ÷ (Γ(k) × θ^k). The height of the curve at x, not a probability. Blank when infinite (x = 0 with k below 1).' },
    { id: 'mean', label: 'Mean', precision: 4, info: 'k × θ. The average value, for example the average total wait for k events.' },
    { id: 'variance', label: 'Variance', precision: 4, info: 'k × θ². How widely the values spread around the mean.' },
    { id: 'sd', label: 'Standard deviation', precision: 4, info: 'θ × √k. The square root of the variance, in the same unit as x.' },
    { id: 'mode', label: 'Mode (peak)', precision: 4, info: '(k − 1) × θ when k is at least 1, otherwise 0.' },
  ],
  compute: (v) => {
    const k = num(v.shape);
    const theta = num(v.scale);
    const x = num(v.x);
    if (k === null || theta === null || x === null) return { cdf: null };
    if (k <= 0) return { cdf: null, error: 'Shape must be above 0.' };
    if (theta <= 0) return { cdf: null, error: 'Scale must be above 0.' };
    if (x < 0) return { cdf: null, error: 'Value cannot be negative.' };
    const cdf = Math.min(1, Math.max(0, gammaP(k, x / theta)));
    const survival = 1 - cdf;
    const pdf = gammaPdf(x, k, theta);
    const mean = k * theta;
    const variance = k * theta * theta;
    const sd = theta * Math.sqrt(k);
    const mode = k >= 1 ? (k - 1) * theta : 0;
    const end = Math.max(mean + 4 * sd, x * 1.25);
    const xs: number[] = [];
    const ys: (number | null)[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = (end * i) / 60;
      xs.push(+t.toPrecision(5));
      ys.push(gammaPdf(t, k, theta));
    }
    return {
      cdf, survival, pdf, mean, variance, sd, mode,
      tone: 'ok',
      badge: k === 1 ? 'Exponential case (k = 1)' : k < 1 ? 'Heavily right-skewed' : k < 5 ? 'Right-skewed' : 'Close to symmetric',
      note: `With shape ${fmt(k)} and scale ${fmt(theta)}, the mean is ${fmt(mean, 5)} and the standard deviation is ${fmt(sd, 5)}. The chance of a value at or below ${fmt(x)} is ${fmt(cdf * 100, 4)}%.`,
      chart: {
        type: 'line',
        title: 'Gamma density f(t)',
        x: xs,
        xLabel: 'Value (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(5), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `k = ${fmt(k)}, θ = ${fmt(theta)}, x = ${fmt(x)}, so x ÷ θ = ${fmt(x / theta, 6)}`,
        `P(X ≤ x) = P(k, x ÷ θ) = ${fmt(cdf, 6)}`,
        `P(X > x) = 1 − ${fmt(cdf, 6)} = ${fmt(survival, 6)}`,
        `Mean = k × θ = ${fmt(mean, 6)}; variance = k × θ² = ${fmt(variance, 6)}`,
      ],
    };
  },
  content: {
    formula: ['f(x) = x^(k−1) × e^(−x/θ) ÷ (Γ(k) × θ^k), x ≥ 0', 'P(X ≤ x) = P(k, x ÷ θ), the regularized lower incomplete gamma function', 'Mean = k × θ; variance = k × θ²; mode = (k − 1) × θ for k ≥ 1', 'Whole k: P(X ≤ x) = 1 − e^(−x/θ) × Σ (x/θ)^j ÷ j!, for j = 0 to k − 1'],
    body: [
      'The gamma distribution describes a positive, right-skewed quantity. With a whole-number shape k it is the total waiting time until the kth event of a process whose single waits are exponential with mean θ (this special case is called the Erlang distribution). It is also used for rainfall totals, insurance claim sizes and service times.',
      'The shape k sets how skewed the curve is: k = 1 is the exponential distribution, and as k grows the curve looks more like a bell. The scale θ stretches the curve along the axis. Some textbooks use a rate β = 1 ÷ θ instead, so check which one a problem gives you and enter θ = 1 ÷ β.',
      'Use the same unit for the scale and x. The cumulative probability is computed with a numerical incomplete gamma function.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Shape k = 2 and scale θ = 3 mean you wait for 2 events that each take 3 time units on average. The mean total is 6. The chance it is at most x = 6 is 1 − e^(−2) × (1 + 2) = 1 − 3e^(−2) ≈ 59.40%, and the density at 6 is 6 × e^(−2) ÷ 9 ≈ 0.0902.',
        ],
      },
    ],
    faq: [
      { q: 'What is P(X ≤ 6) for k = 2 and θ = 3?', a: '1 − 3e^(−2) ≈ 0.5940, or 59.40%. The chance of a value above 6 is about 40.60%.' },
      { q: 'What are the mean and variance for k = 2, θ = 3?', a: 'The mean is k × θ = 6 and the variance is k × θ² = 18, so the standard deviation is about 4.243.' },
      { q: 'What is the probability for k = 3, θ = 2 at x = 5?', a: '1 − e^(−2.5) × (1 + 2.5 + 3.125) ≈ 0.4562, or 45.62%. The density at 5 is about 0.1283.' },
      { q: 'How does the gamma relate to the exponential?', a: 'With k = 1 the gamma is exponential with mean θ. A gamma with whole k is the sum of k independent exponential waits.' },
      { q: 'Should I enter scale or rate?', a: 'This calculator uses the scale θ. If you know the rate β, enter θ = 1 ÷ β. A rate of 0.5 per minute is a scale of 2 minutes.' },
    ],
    sources: [
      { label: 'Gamma distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Gamma_distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: Gamma distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda366b.htm' },
    ],
  },
  related: ['exponential-distribution', 'weibull-distribution', 'poisson-probability', 'normal-distribution'],
  examples: [
    // k2 th3 x6: x/th=2; cdf 1-3e^-2=.59399415; pdf 6e^-2/9=.09022352; mean 6; var 18; sd 4.24264069; mode 3
    { values: { shape: 2, scale: 3, x: 6 }, expect: { cdf: 0.59399415, survival: 0.40600585, pdf: 0.09022352, mean: 6, variance: 18, sd: 4.24264069, mode: 3 }, tolerance: 1e-6 },
    // k3 th2 x5: z=2.5; cdf 1-e^-2.5(1+2.5+3.125)=.45618688; pdf 25e^-2.5/16=.12825781; var 12; mode 4
    { values: { shape: 3, scale: 2, x: 5 }, expect: { cdf: 0.45618688, pdf: 0.12825781, mean: 6, variance: 12, mode: 4 }, tolerance: 1e-6 },
    // k1 th2 x2 is exponential mean 2: cdf 1-e^-1=.63212056, pdf e^-1/2=.18393972
    { values: { shape: 1, scale: 2, x: 2 }, expect: { cdf: 0.63212056, pdf: 0.18393972, mean: 2 }, tolerance: 1e-6 },
  ],
});
