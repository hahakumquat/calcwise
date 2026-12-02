import { defineCalculator } from '../../lib/types';
import { num, normalCdf } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

function lnPdf(x: number, mu: number, s: number): number {
  if (x <= 0) return 0;
  return Math.exp(-(((Math.log(x) - mu) / s) ** 2) / 2) / (x * s * Math.sqrt(2 * Math.PI));
}

export default defineCalculator({
  slug: 'lognormal-distribution',
  title: 'Lognormal Distribution Calculator',
  category: 'statistics',
  description: 'Find the lognormal probability of a value at or below x from the log-scale mean and spread, plus the density, mean, median and mode, with a chart.',
  keywords: ['lognormal distribution calculator', 'log-normal cdf', 'lognormal mean and median', 'lognormal mu sigma', 'lognormal probability', 'log normal distribution formula'],
  updated: '2026-12-02',
  inputs: [
    { id: 'mu', label: 'Log-scale mean (μ)', type: 'number', default: 1, min: -50, max: 50, step: 0.1, info: 'The mean of ln(X), not of X itself. The median of X is e^μ.' },
    { id: 'sigma', label: 'Log-scale spread (σ)', type: 'number', default: 0.5, min: 0.01, max: 10, step: 0.05, info: 'The standard deviation of ln(X). Larger σ means a longer right tail.' },
    { id: 'x', label: 'Value (x)', type: 'number', default: 3, min: 0, max: 1000000000, step: 0.5, info: 'The value you are asking about. It must be positive for a non-zero probability.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x)', format: 'percent', precision: 3, primary: true, info: 'Φ((ln x − μ) ÷ σ), the standard normal cumulative probability of the log-scale z-score.' },
    { id: 'survival', label: 'P(X > x)', format: 'percent', precision: 3, info: '1 minus the cumulative probability.' },
    { id: 'z', label: 'Log-scale z-score', precision: 4, info: '(ln x − μ) ÷ σ. Blank when x is 0.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: 'e^(−z²/2) ÷ (x × σ × √(2π)). The height of the curve at x, not a probability.' },
    { id: 'mean', label: 'Mean', precision: 4, info: 'e^(μ + σ²/2). Always above the median.' },
    { id: 'median', label: 'Median', precision: 4, info: 'e^μ. Half of all values are smaller.' },
    { id: 'mode', label: 'Mode (peak)', precision: 4, info: 'e^(μ − σ²). The most likely value, where the curve peaks, always below the median.' },
    { id: 'sd', label: 'Standard deviation', precision: 4, info: '√((e^(σ²) − 1) × e^(2μ + σ²)).' },
  ],
  compute: (v) => {
    const mu = num(v.mu);
    const s = num(v.sigma);
    const x = num(v.x);
    if (mu === null || s === null || x === null) return { cdf: null };
    if (s <= 0) return { cdf: null, error: 'Spread must be above 0.' };
    if (x < 0) return { cdf: null, error: 'Value cannot be negative.' };
    const z = x > 0 ? (Math.log(x) - mu) / s : null;
    const cdf = z === null ? 0 : normalCdf(z);
    const pdf = lnPdf(x, mu, s);
    const mean = Math.exp(mu + (s * s) / 2);
    const median = Math.exp(mu);
    const mode = Math.exp(mu - s * s);
    const sd = Math.sqrt((Math.exp(s * s) - 1) * Math.exp(2 * mu + s * s));
    const end = Math.max(mean + 3 * sd, x * 1.25);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = (end * i) / 80;
      xs.push(+t.toPrecision(5));
      ys.push(lnPdf(t, mu, s));
    }
    return {
      cdf, survival: 1 - cdf, z, pdf, mean, median, mode, sd,
      tone: 'ok',
      badge: s < 0.4 ? 'Mild right skew' : s < 1 ? 'Right-skewed' : 'Long right tail',
      note: `The median is ${fmt(median, 5)} but the mean is ${fmt(mean, 5)}, pulled up by the long right tail. The chance of a value at or below ${fmt(x)} is ${fmt(cdf * 100, 4)}%.`,
      chart: {
        type: 'line',
        title: 'Lognormal density f(t)',
        x: xs,
        xLabel: 'Value (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(5), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        z === null ? 'x = 0, so the probability of a smaller value is 0' : `z = (ln ${fmt(x)} − ${fmt(mu)}) ÷ ${fmt(s)} = ${fmt(z, 6)}`,
        `P(X ≤ x) = Φ(z) = ${fmt(cdf, 6)}`,
        `Median = e^μ = ${fmt(median, 6)}; mean = e^(μ + σ²/2) = ${fmt(mean, 6)}`,
        `Mode = e^(μ − σ²) = ${fmt(mode, 6)}`,
      ],
    };
  },
  content: {
    formula: ['If ln(X) is normal with mean μ and standard deviation σ, X is lognormal', 'P(X ≤ x) = Φ((ln x − μ) ÷ σ)', 'f(x) = e^(−((ln x − μ)/σ)²/2) ÷ (x × σ × √(2π))', 'Median = e^μ; mean = e^(μ + σ²/2); mode = e^(μ − σ²)', 'Variance = (e^(σ²) − 1) × e^(2μ + σ²)'],
    body: [
      'A quantity is lognormal when its logarithm follows a normal distribution. That happens naturally when many small effects multiply rather than add, so lognormals describe incomes, city sizes, stock prices over a period, particle sizes and the time to repair a machine. The values are always positive and the curve has a long right tail.',
      'The two parameters μ and σ belong to the log scale, not to X. This is the most common source of confusion: μ is not the mean of X. The mean of X is e^(μ + σ²/2), which is always larger than the median e^μ. If you have a sample, take the natural log of each value and use the mean and standard deviation of those logs.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With μ = 1 and σ = 0.5, the median is e ≈ 2.718 and the mean is e^1.125 ≈ 3.080. For x = 3, z = (ln 3 − 1) ÷ 0.5 = 0.1972, so P(X ≤ 3) = Φ(0.1972) ≈ 57.82%.',
        ],
      },
    ],
    faq: [
      { q: 'What is P(X ≤ 3) for μ = 1 and σ = 0.5?', a: 'z = (ln 3 − 1) ÷ 0.5 = 0.1972 and Φ(0.1972) ≈ 0.5782, so about 57.82%.' },
      { q: 'What are the mean and median for μ = 1, σ = 0.5?', a: 'The median is e^1 ≈ 2.7183 and the mean is e^(1 + 0.125) ≈ 3.0802. The mode is e^(1 − 0.25) ≈ 2.1170.' },
      { q: 'What is the standard lognormal at x = 1?', a: 'With μ = 0 and σ = 1, ln 1 = 0 so z = 0 and the probability is exactly 50%. The density there is 0.3989 and the mean is e^0.5 ≈ 1.6487.' },
      { q: 'Is μ the mean of my data?', a: 'No. μ and σ are the mean and standard deviation of the natural logs of your data. The mean of the data itself is e^(μ + σ²/2).' },
      { q: 'Why is the mean above the median?', a: 'The long right tail of large values drags the mean up, while the median stays at e^μ. The gap grows with σ.' },
    ],
    sources: [
      { label: 'Log-normal distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Log-normal_distribution' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: Lognormal distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3669.htm' },
    ],
  },
  related: ['normal-distribution', 'weibull-distribution', 'gamma-distribution', 'z-score'],
  examples: [
    // mu1 s.5 x3: z=(ln3-1)/.5=.19722458; cdf .57817410; pdf .26083887; mean e^1.125=3.08021685; median 2.71828183; mode e^.75=2.11700002; sd 1.64157185
    { values: { mu: 1, sigma: 0.5, x: 3 }, expect: { cdf: 0.5781741, z: 0.19722458, pdf: 0.26083887, mean: 3.08021685, median: 2.71828183, mode: 2.11700002, sd: 1.64157185 }, tolerance: 1e-6 },
    // mu0 s1 x1: z=0 so cdf .5; pdf 1/sqrt(2pi)=.39894228; mean e^.5=1.64872127; mode e^-1=.36787944
    { values: { mu: 0, sigma: 1, x: 1 }, expect: { cdf: 0.5, z: 0, pdf: 0.39894228, mean: 1.64872127, mode: 0.36787944 }, tolerance: 1e-6 },
  ],
});
