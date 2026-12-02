import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const pdfAt = (x: number, xm: number, k: number) => (x < xm ? 0 : (k * Math.pow(xm, k)) / Math.pow(x, k + 1));

export default defineCalculator({
  slug: 'pareto-distribution',
  title: 'Pareto Distribution Calculator',
  category: 'statistics',
  description: 'Find the Pareto probability of a value at or below x from the minimum and shape, plus the density, median, mean and variance, with a heavy-tail chart.',
  keywords: ['pareto distribution calculator', 'pareto cdf', 'pareto distribution shape and scale', 'pareto distribution mean', 'power law distribution', 'heavy tail distribution', '80/20 rule distribution'],
  updated: '2026-12-02',
  inputs: [
    { id: 'xm', label: 'Minimum (xₘ)', type: 'number', default: 2, min: 0.0001, max: 1000000000, step: 0.5, info: 'The smallest value that can occur, also called the scale. Every value is at least this large.' },
    { id: 'alpha', label: 'Shape (α)', type: 'number', default: 3, min: 0.1, max: 1000, step: 0.1, info: 'The tail index. Smaller α means a heavier tail with more extreme values.' },
    { id: 'x', label: 'Value (x)', type: 'number', default: 4, min: 0, max: 1000000000, step: 0.5, info: 'The value you are asking about, in the same unit as the minimum.' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x)', format: 'percent', precision: 3, primary: true, info: '1 − (xₘ ÷ x)^α for x at or above xₘ, and 0 below it.' },
    { id: 'survival', label: 'P(X > x)', format: 'percent', precision: 3, info: '(xₘ ÷ x)^α. The tail probability, which shrinks as a power of x.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: 'α × xₘ^α ÷ x^(α+1) for x at or above xₘ. A height, not a probability.' },
    { id: 'median', label: 'Median', precision: 5, info: 'xₘ × 2^(1/α). Half the values are below it.' },
    { id: 'mean', label: 'Mean', precision: 5, info: 'α × xₘ ÷ (α − 1) when α is above 1. Blank when α is 1 or less, because the mean is infinite.' },
    { id: 'variance', label: 'Variance', precision: 5, info: 'xₘ² × α ÷ ((α − 1)² × (α − 2)) when α is above 2. Blank otherwise, because the variance is infinite.' },
  ],
  compute: (v) => {
    const xm = num(v.xm), k = num(v.alpha), x = num(v.x);
    if (xm === null || k === null || x === null) return { cdf: null };
    if (xm <= 0) return { cdf: null, error: 'The minimum must be above 0.' };
    if (k <= 0) return { cdf: null, error: 'The shape must be above 0.' };
    if (x < 0) return { cdf: null, error: 'The value cannot be negative.' };
    const survival = x < xm ? 1 : Math.pow(xm / x, k);
    const cdf = 1 - survival;
    const pdf = pdfAt(x, xm, k);
    const median = xm * Math.pow(2, 1 / k);
    const mean = k > 1 ? (k * xm) / (k - 1) : null;
    const variance = k > 2 ? (xm * xm * k) / ((k - 1) * (k - 1) * (k - 2)) : null;
    const end = Math.max(xm * 5, x * 1.25, median * 3);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = xm * 0.8 + ((end - xm * 0.8) * i) / 80;
      xs.push(+t.toPrecision(5));
      ys.push(pdfAt(t, xm, k));
    }
    return {
      cdf, survival, pdf, median, mean, variance,
      tone: 'ok',
      badge: k <= 1 ? 'Infinite mean' : k <= 2 ? 'Infinite variance' : 'Finite mean and variance',
      note: `With a minimum of ${fmt(xm)} and shape ${fmt(k)}, half of all values are below ${fmt(median, 5)}. The chance of a value above ${fmt(x)} is ${fmt(survival * 100, 4)}%.`,
      chart: {
        type: 'line',
        title: 'Pareto density f(t)',
        x: xs,
        xLabel: 'Value (t)',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(5), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `xₘ = ${fmt(xm)}, α = ${fmt(k)}, x = ${fmt(x)}`,
        x < xm ? `x is below xₘ, so P(X ≤ x) = 0` : `P(X > x) = (xₘ ÷ x)^α = (${fmt(xm)} ÷ ${fmt(x)})^${fmt(k)} = ${fmt(survival, 6)}`,
        `P(X ≤ x) = 1 − ${fmt(survival, 6)} = ${fmt(cdf, 6)}`,
        `Median = xₘ × 2^(1/α) = ${fmt(median, 6)}`,
      ],
    };
  },
  content: {
    formula: ['f(x) = α × xₘ^α ÷ x^(α+1), x ≥ xₘ', 'P(X ≤ x) = 1 − (xₘ ÷ x)^α', 'Median = xₘ × 2^(1/α)', 'Mean = α × xₘ ÷ (α − 1) for α > 1; variance = xₘ² α ÷ ((α − 1)² (α − 2)) for α > 2'],
    body: [
      'The Pareto distribution is the classic power-law model for quantities where a few values are huge and most are small: wealth, city sizes, file sizes and insurance losses. It starts at a minimum xₘ and then falls off as a power of x, so its tail is much heavier than a bell curve or an exponential.',
      'The shape α controls the tail. A larger α means the tail dies away quickly; a smaller α means extreme values are more common. If α is 1 or less the mean is infinite, and if α is 2 or less the variance is infinite, so those outputs are left blank.',
      'The tail is easy to read: the chance of exceeding x is (xₘ ÷ x)^α. Doubling x multiplies that chance by 2^(−α).',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With a minimum of 2 and α = 3, the chance of a value above 4 is (2 ÷ 4)³ = 12.5%, so P(X ≤ 4) = 87.5%. The density at 4 is 3 × 8 ÷ 4⁴ = 0.09375, the mean is 3 × 2 ÷ 2 = 3 and the variance is 4 × 3 ÷ (4 × 1) = 3.',
        ],
      },
    ],
    faq: [
      { q: 'What is P(X ≤ 4) for xₘ = 2 and α = 3?', a: '1 − (2 ÷ 4)³ = 0.875, or 87.5%.' },
      { q: 'What are the mean and variance for xₘ = 2 and α = 3?', a: 'The mean is 3 × 2 ÷ 2 = 3 and the variance is 4 × 3 ÷ (2² × 1) = 3.' },
      { q: 'What is the median for xₘ = 1 and α = 2?', a: '1 × 2^(1/2) ≈ 1.4142. The mean is 2, but the variance is infinite, so it is left blank.' },
      { q: 'Why are the mean and variance sometimes blank?', a: 'For α of 1 or less the mean is infinite, and for α of 2 or less the variance is infinite. The tail is too heavy for those averages to settle.' },
      { q: 'What is the probability for xₘ = 1 and α = 2 at x = 3?', a: '1 − (1 ÷ 3)² = 0.8889, or 88.89%. The density at 3 is 2 ÷ 27 ≈ 0.0741.' },
    ],
    sources: [
      { label: 'Pareto distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Pareto_distribution' },
    ],
  },
  related: ['exponential-distribution', 'weibull-distribution', 'lognormal-distribution', 'gini-coefficient'],
  examples: [
    // xm2 a3 x4: surv (1/2)^3=.125 cdf .875; pdf 3*8/256=.09375; median 2*2^(1/3)=2.51984210; mean 3; var 4*3/(4*1)=3
    { values: { xm: 2, alpha: 3, x: 4 }, expect: { cdf: 0.875, survival: 0.125, pdf: 0.09375, median: 2.5198421, mean: 3, variance: 3 }, tolerance: 1e-6 },
    // xm1 a2 x3: surv 1/9; cdf .88888889; pdf 2/81*... = 2*1/3^3 = 2/27=.07407407; median sqrt2=1.41421356; mean 2; variance infinite (blank)
    { values: { xm: 1, alpha: 2, x: 3 }, expect: { cdf: 0.88888889, pdf: 0.07407407, median: 1.41421356, mean: 2 }, tolerance: 1e-6 },
  ],
});
