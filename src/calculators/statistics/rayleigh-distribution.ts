import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'rayleigh-distribution',
  title: 'Rayleigh Distribution Calculator',
  category: 'statistics',
  description: 'Find the Rayleigh distribution density, cumulative probability, mean, variance, median and mode from the scale σ and a value x, with a density chart.',
  keywords: ['rayleigh distribution calculator', 'rayleigh pdf', 'rayleigh cdf', 'rayleigh distribution mean', 'rayleigh distribution variance', 'rayleigh scale parameter'],
  updated: '2026-12-02',
  inputs: [
    { id: 'sigma', label: 'Scale (σ)', type: 'number', default: 2, min: 0.0001, max: 1000000, step: 0.5, info: 'The scale parameter, which is also the mode (the peak of the curve). It must be positive.' },
    { id: 'x', label: 'Value (x)', type: 'number', default: 3, min: 0, max: 1000000, step: 0.5, info: 'The value you are asking about. The Rayleigh distribution only takes values of 0 or more.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x)', format: 'percent', precision: 3, primary: true, info: '1 − e^(−x² ÷ 2σ²). The chance the value is at most x.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: '(x ÷ σ²) × e^(−x² ÷ 2σ²). A height, not a probability.' },
    { id: 'mean', label: 'Mean', precision: 6, info: 'σ√(π ÷ 2), about 1.2533σ.' },
    { id: 'variance', label: 'Variance', precision: 6, info: '(4 − π) ÷ 2 × σ², about 0.4292σ².' },
    { id: 'median', label: 'Median', precision: 6, info: 'σ√(2 ln 2), about 1.1774σ. Half of the probability lies below it.' },
    { id: 'mode', label: 'Mode', precision: 6, info: 'σ. The density is highest here.' },
  ],
  compute: (v) => {
    const sigma = num(v.sigma), x = num(v.x);
    if (sigma === null || x === null) return { cdf: null };
    if (sigma <= 0) return { cdf: null, error: 'The scale must be greater than 0.' };
    if (x < 0) return { cdf: null, error: 'The Rayleigh distribution only takes values of 0 or more.' };
    const z = (x * x) / (2 * sigma * sigma);
    const cdf = -Math.expm1(-z);
    const pdf = (x / (sigma * sigma)) * Math.exp(-z);
    const mean = sigma * Math.sqrt(Math.PI / 2);
    const variance = ((4 - Math.PI) / 2) * sigma * sigma;
    const median = sigma * Math.sqrt(2 * Math.LN2);
    const mode = sigma;
    const top = Math.max(5 * sigma, x * 1.25);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = (top * i) / 80;
      xs.push(+t.toPrecision(6));
      ys.push((t / (sigma * sigma)) * Math.exp(-(t * t) / (2 * sigma * sigma)));
    }
    return {
      cdf, pdf, mean, variance, median, mode,
      tone: 'ok',
      badge: `Mean ${fmt(mean, 4)}`,
      note: `The chance of a value at or below ${fmt(x, 4)} is ${fmt(cdf * 100, 4)}%. The curve peaks at ${fmt(mode, 4)}, the median is ${fmt(median, 4)} and the mean is ${fmt(mean, 4)}.`,
      chart: {
        type: 'line',
        title: 'Rayleigh density f(t)',
        x: xs,
        xLabel: 'Value (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(6), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `x² ÷ 2σ² = ${fmt(x)}² ÷ (2 × ${fmt(sigma)}²) = ${fmt(z, 6)}`,
        `P(X ≤ x) = 1 − e^(−${fmt(z, 6)}) = ${fmt(cdf, 6)}`,
        `f(x) = (x ÷ σ²) × e^(−${fmt(z, 6)}) = ${fmt(pdf, 6)}`,
        `Mean = σ√(π ÷ 2) = ${fmt(mean, 6)}`,
        `Variance = (4 − π) ÷ 2 × σ² = ${fmt(variance, 6)}`,
        `Median = σ√(2 ln 2) = ${fmt(median, 6)}; mode = σ = ${fmt(mode, 6)}`,
      ],
    };
  },
  content: {
    formula: ['f(x) = (x ÷ σ²) × e^(−x² ÷ 2σ²) for x ≥ 0', 'P(X ≤ x) = 1 − e^(−x² ÷ 2σ²)', 'Mean = σ√(π ÷ 2); variance = (4 − π) ÷ 2 × σ²', 'Median = σ√(2 ln 2); mode = σ'],
    body: [
      'The Rayleigh distribution describes the length of a two-dimensional vector whose two components are independent, zero-mean normal values with the same standard deviation σ. It starts at zero, rises to a peak at x = σ, then falls away in a long right tail.',
      'It has one parameter, the scale σ. Enter σ and a value x to get the cumulative probability, the density and the main summary values. Note that σ is the mode of the Rayleigh distribution, not its standard deviation.',
      'It is used for wind speeds, wave heights, radio signal fading and the distance of a point from the target when errors in two directions are normal. It is a Weibull distribution with shape 2.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With σ = 2 and x = 3, x² ÷ 2σ² = 9 ÷ 8 = 1.125 and e^(−1.125) ≈ 0.32465. So P(X ≤ 3) = 1 − 0.32465 ≈ 0.67535, and the density is (3 ÷ 4) × 0.32465 ≈ 0.24349. The mean is 2√(π ÷ 2) ≈ 2.5066, the variance is 2 × (4 − π) ≈ 1.7168 and the median is 2√(2 ln 2) ≈ 2.3548.',
        ],
      },
    ],
    faq: [
      { q: 'What is the mean of a Rayleigh distribution?', a: 'σ√(π ÷ 2), about 1.2533σ. With σ = 1 the mean is 1.2533 and with σ = 2 it is 2.5066.' },
      { q: 'What is the variance?', a: '(4 − π) ÷ 2 × σ², about 0.4292σ². With σ = 1 it is 0.4292 and with σ = 2 it is 1.7168.' },
      { q: 'Is σ the standard deviation?', a: 'No. σ is the scale and the mode. The standard deviation is σ√((4 − π) ÷ 2), about 0.6551σ.' },
      { q: 'What is the median?', a: 'σ√(2 ln 2), about 1.1774σ. With σ = 1 half of the probability lies below 1.1774.' },
      { q: 'Can x be negative?', a: 'No. The Rayleigh distribution only takes values of 0 or more, so the calculator asks for x ≥ 0.' },
    ],
    sources: [
      { label: 'Rayleigh distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Rayleigh_distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: Weibull distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3668.htm' },
    ],
  },
  related: ['weibull-distribution', 'exponential-distribution', 'normal-distribution', 'gamma-distribution'],
  examples: [
    // sigma 2, x 3: z = 9/8 = 1.125, e^-1.125 = .32465247; cdf .67534753; pdf .75*.32465247 = .24348935
    // mean 2*sqrt(pi/2) = 2.50662827; var 2*(4-pi) = 1.71681469; median 2*sqrt(2 ln2) = 2.35482005
    { values: { sigma: 2, x: 3 }, expect: { cdf: 0.67534753, pdf: 0.24348935, mean: 2.50662827, variance: 1.71681469, median: 2.35482005, mode: 2 }, tolerance: 1e-6 },
    // sigma 1, x 1: z = .5; cdf 1-e^-.5 = .39346934; pdf e^-.5 = .60653066; mean 1.25331414; var .42920367; median 1.17741002
    { values: { sigma: 1, x: 1 }, expect: { cdf: 0.39346934, pdf: 0.60653066, mean: 1.25331414, variance: 0.42920367, median: 1.17741002, mode: 1 }, tolerance: 1e-6 },
    // x = 0: cdf 0, pdf 0
    { values: { sigma: 3, x: 0 }, expect: { cdf: 0, pdf: 0 }, tolerance: 1e-9 },
  ],
});
