import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

function triPdf(x: number, a: number, b: number, c: number): number {
  if (x < a || x > b) return 0;
  if (x === c) return 2 / (b - a);
  if (x < c) return (2 * (x - a)) / ((b - a) * (c - a));
  return (2 * (b - x)) / ((b - a) * (b - c));
}

function triCdf(x: number, a: number, b: number, c: number): number {
  if (x <= a) return 0;
  if (x >= b) return 1;
  if (x <= c) return ((x - a) * (x - a)) / ((b - a) * (c - a));
  return 1 - ((b - x) * (b - x)) / ((b - a) * (b - c));
}

export default defineCalculator({
  slug: 'triangular-distribution',
  title: 'Triangular Distribution Calculator',
  category: 'statistics',
  description: 'Find the triangular probability at or below x from the minimum, most likely value and maximum, plus the mean, median and variance, with a chart.',
  keywords: ['triangular distribution calculator', 'triangular distribution cdf', 'triangular distribution mean', 'min mode max distribution', 'triangular distribution probability', 'three point estimate distribution'],
  updated: '2026-12-02',
  inputs: [
    { id: 'a', label: 'Minimum (a)', type: 'number', default: 0, step: 0.5, info: 'The lowest value that can occur.' },
    { id: 'c', label: 'Most likely (c)', type: 'number', default: 4, step: 0.5, info: 'The peak of the triangle. It must be between the minimum and the maximum.' },
    { id: 'b', label: 'Maximum (b)', type: 'number', default: 10, step: 0.5, info: 'The highest value that can occur. It must be above the minimum.' },
    { id: 'x', label: 'Value (x)', type: 'number', default: 6, step: 0.5, info: 'The value you are asking about. It can be outside [a, b].' },
  ],
  outputs: [
    { id: 'cdf', label: 'P(X ≤ x)', format: 'percent', precision: 3, primary: true, info: 'The area under the triangle to the left of x.' },
    { id: 'survival', label: 'P(X > x)', format: 'percent', precision: 3, info: '1 minus the cumulative probability.' },
    { id: 'pdf', label: 'Density f(x)', precision: 6, info: 'The height of the triangle at x. The peak height is 2 ÷ (b − a). It is not a probability.' },
    { id: 'mean', label: 'Mean', precision: 5, info: '(a + b + c) ÷ 3.' },
    { id: 'median', label: 'Median', precision: 5, info: 'The value with a 50% chance either side. It differs from the peak when the triangle is lopsided.' },
    { id: 'variance', label: 'Variance', precision: 5, info: '(a² + b² + c² − ab − ac − bc) ÷ 18.' },
    { id: 'sd', label: 'Standard deviation', precision: 5, info: 'The square root of the variance.' },
  ],
  compute: (v) => {
    const a = num(v.a), b = num(v.b), c = num(v.c), x = num(v.x);
    if (a === null || b === null || c === null || x === null) return { cdf: null };
    if (b <= a) return { cdf: null, error: 'The maximum must be above the minimum.' };
    if (c < a || c > b) return { cdf: null, error: 'The most likely value must be between the minimum and the maximum.' };
    const cdf = triCdf(x, a, b, c);
    const pdf = triPdf(x, a, b, c);
    const mean = (a + b + c) / 3;
    const variance = (a * a + b * b + c * c - a * b - a * c - b * c) / 18;
    const sd = Math.sqrt(variance);
    const median = c >= (a + b) / 2 ? a + Math.sqrt(((b - a) * (c - a)) / 2) : b - Math.sqrt(((b - a) * (b - c)) / 2);
    const w = b - a;
    const lo = a - 0.1 * w, hi = b + 0.1 * w;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = lo + ((hi - lo) * i) / 60;
      xs.push(+t.toPrecision(5));
      ys.push(triPdf(t, a, b, c));
    }
    return {
      cdf, survival: 1 - cdf, pdf, mean, median, variance, sd,
      tone: 'ok',
      badge: c === (a + b) / 2 ? 'Symmetric' : c < (a + b) / 2 ? 'Skewed toward the maximum' : 'Skewed toward the minimum',
      note: `With a minimum of ${fmt(a)}, a most likely value of ${fmt(c)} and a maximum of ${fmt(b)}, the mean is ${fmt(mean, 5)}. The chance of a value at or below ${fmt(x)} is ${fmt(cdf * 100, 4)}%.`,
      chart: {
        type: 'line',
        title: 'Triangular density',
        x: xs,
        xLabel: 'Value',
        yLabel: 'Density',
        series: [{ name: 'Density', values: ys }],
        markers: [{ x: +x.toPrecision(5), label: `x = ${fmt(x, 4)}` }],
      },
      steps: [
        `a = ${fmt(a)}, c = ${fmt(c)}, b = ${fmt(b)}, x = ${fmt(x)}`,
        `P(X ≤ x) = ${fmt(cdf, 6)}`,
        `Mean = (a + b + c) ÷ 3 = ${fmt(mean, 6)}`,
        `Variance = (a² + b² + c² − ab − ac − bc) ÷ 18 = ${fmt(variance, 6)}`,
        `Median = ${fmt(median, 6)}`,
      ],
    };
  },
  content: {
    formula: ['Left of the peak (a ≤ x ≤ c): P(X ≤ x) = (x − a)² ÷ ((b − a)(c − a))', 'Right of the peak (c ≤ x ≤ b): P(X ≤ x) = 1 − (b − x)² ÷ ((b − a)(b − c))', 'Mean = (a + b + c) ÷ 3', 'Variance = (a² + b² + c² − ab − ac − bc) ÷ 18'],
    body: [
      'The triangular distribution is a simple model for a quantity when you only know three numbers: the lowest it can be, the highest it can be and the most likely value. It is common in project estimates, risk analysis and simulations where data is scarce.',
      'The density rises in a straight line from the minimum to the most likely value, then falls in a straight line to the maximum. The total area is 1, so the peak height is always 2 ÷ (b − a).',
      'The mean is the average of the three inputs. The median is usually not the same as the most likely value unless the triangle is symmetric.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Take a minimum of 0, a most likely value of 4 and a maximum of 10. The mean is 14 ÷ 3 = 4.6667 and the variance is 76 ÷ 18 = 4.2222. At x = 6 the chance of a value at or below is 1 − (4² ÷ (10 × 6)) = 73.33%, and the density is 2 × 4 ÷ 60 = 0.1333.',
        ],
      },
    ],
    faq: [
      { q: 'What is P(X ≤ 6) for a = 0, c = 4, b = 10?', a: '1 − 16 ÷ 60 = 0.7333, or 73.33%.' },
      { q: 'What is the mean for a = 0, c = 4, b = 10?', a: '(0 + 10 + 4) ÷ 3 = 4.6667. The median is 10 − √30 ≈ 4.5228.' },
      { q: 'What is the variance for a = 2, c = 5, b = 8?', a: '(4 + 64 + 25 − 16 − 10 − 40) ÷ 18 = 1.5, so the standard deviation is about 1.2247.' },
      { q: 'What is the peak height of the density?', a: 'It is 2 ÷ (b − a). For a width of 10 that is 0.2.' },
      { q: 'Can the most likely value equal the minimum or maximum?', a: 'Yes. The triangle then becomes a right triangle, and the calculator handles it.' },
    ],
    sources: [
      { label: 'Triangular distribution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Triangular_distribution' },
    ],
  },
  related: ['uniform-distribution', 'normal-distribution', 'beta-distribution', 'expected-value'],
  examples: [
    // a0 c4 b10 x6: cdf 1-16/60=.73333333; pdf 8/60=.13333333; mean 14/3; var 76/18=4.22222222; median 10-sqrt30=4.52277442; sd 2.05480467
    { values: { a: 0, c: 4, b: 10, x: 6 }, expect: { cdf: 0.73333333, pdf: 0.13333333, mean: 4.66666667, variance: 4.22222222, median: 4.52277442, sd: 2.05480467 }, tolerance: 1e-6 },
    // a2 c5 b8 x3: cdf 1/(6*3)=.05555556; pdf 2/18=.11111111; mean 5; var 27/18=1.5; median 2+sqrt(9)=5
    { values: { a: 2, c: 5, b: 8, x: 3 }, expect: { cdf: 0.05555556, pdf: 0.11111111, mean: 5, variance: 1.5, median: 5 }, tolerance: 1e-6 },
  ],
});
