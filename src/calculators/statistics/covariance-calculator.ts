import { defineCalculator } from '../../lib/types';
import { nums, fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'covariance-calculator',
  title: 'Covariance Calculator',
  seoTitle: 'Covariance Calculator (Sample and Population)',
  category: 'statistics',
  description: 'Enter paired X and Y values to get both sample and population covariance, the two means and the correlation as a cross-check.',
  metaDescription: 'Calculate sample and population covariance from paired X and Y values, with both means, the sum of products and the correlation coefficient as a cross-check.',
  keywords: ['covariance calculator', 'sample covariance', 'population covariance', 'covariance of two variables', 'cov(x,y)', 'covariance formula'],
  inputs: [
    { id: 'x', label: 'X values', type: 'list', default: '1, 2, 3, 4, 5', placeholder: 'e.g. 1, 2, 3, 4, 5', info: 'The first variable of each pair. Separate values with commas, spaces or new lines.' },
    { id: 'y', label: 'Y values', type: 'list', default: '2, 4, 5, 4, 5', placeholder: 'same count as X', info: 'The second variable of each pair, in the same order and with the same count as X.' },
  ],
  outputs: [
    { id: 'sample', label: 'Sample covariance', precision: 6, primary: true, info: 'Σ(x − x̄)(y − ȳ) ÷ (n − 1). Use it when the pairs are a sample from a larger population.' },
    { id: 'population', label: 'Population covariance', precision: 6, info: 'Σ(x − x̄)(y − ȳ) ÷ n. Use it when the pairs are the whole population.' },
    { id: 'sxy', label: 'Sum of products', precision: 6, info: 'Σ(x − x̄)(y − ȳ), the shared numerator of both covariances.' },
    { id: 'mx', label: 'Mean of X', precision: 6, info: 'The average of the X values.' },
    { id: 'my', label: 'Mean of Y', precision: 6, info: 'The average of the Y values.' },
    { id: 'r', label: 'Correlation (r)', precision: 6, info: 'Covariance divided by the product of the two standard deviations. It rescales covariance to between −1 and +1. Blank when X or Y never varies.' },
    { id: 'n', label: 'Number of pairs', format: 'integer', info: 'How many (X, Y) pairs were used.' },
  ],
  compute: (v) => {
    const xs = nums(v.x);
    const ys = nums(v.y);
    if (!xs.length || !ys.length) return { sample: null };
    if (xs.length !== ys.length) return { sample: null, error: `X has ${xs.length} values but Y has ${ys.length}. Each X needs a matching Y.` };
    const n = xs.length;
    if (n < 2) return { sample: null, error: 'Enter at least two pairs.' };
    const mx = xs.reduce((a, b) => a + b, 0) / n;
    const my = ys.reduce((a, b) => a + b, 0) / n;
    const sxy = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0);
    const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
    const syy = ys.reduce((a, y) => a + (y - my) ** 2, 0);
    const sample = sxy / (n - 1);
    const population = sxy / n;
    const r = sxx > 0 && syy > 0 ? Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy))) : null;
    const dir = sxy > 0 ? 'positive: X and Y tend to rise together' : sxy < 0 ? 'negative: when X is above its mean, Y tends to be below its mean' : 'zero: no linear tendency to move together';
    return {
      sample,
      population,
      sxy,
      mx,
      my,
      r,
      n,
      tone: 'ok',
      badge: sxy > 0 ? 'Positive' : sxy < 0 ? 'Negative' : 'Zero',
      note: `Covariance is ${dir}. Its size depends on the units, so compare strength with r.`,
      chart: { type: 'scatter', title: 'Paired data', points: xs.map((x, i): [number, number] => [x, ys[i]]), xLabel: 'X', yLabel: 'Y' },
      steps: [
        `n = ${n}, x̄ = ${fmt(mx)}, ȳ = ${fmt(my)}`,
        `Σ(x − x̄)(y − ȳ) = ${fmt(sxy)}`,
        `Sample covariance = ${fmt(sxy)} ÷ ${n - 1} = ${fmt(sample, 6)}`,
        `Population covariance = ${fmt(sxy)} ÷ ${n} = ${fmt(population, 6)}`,
        r === null ? 'Correlation is undefined because X or Y has no spread.' : `r = ${fmt(sxy)} ÷ √(${fmt(sxx)} × ${fmt(syy)}) = ${fmt(r, 6)}`,
      ],
    };
  },
  content: {
    formula: [
      'Sample cov(X, Y) = Σ(x − x̄)(y − ȳ) ÷ (n − 1)',
      'Population cov(X, Y) = Σ(x − x̄)(y − ȳ) ÷ n',
      'r = cov(X, Y) ÷ (sx × sy)',
    ],
    body: [
      'Covariance measures whether two variables move together. For each pair, multiply how far X is from its mean by how far Y is from its mean, then average those products. A positive result means they tend to be above or below their means together, and a negative result means one is high when the other is low.',
      'Divide by n − 1 for the sample covariance, which is the usual choice when your pairs are a sample from a larger population, and by n for the population covariance when you have every pair. Both are shown so you can match your course or formula sheet.',
      'The size of a covariance depends on the units of X and Y, so it is hard to judge on its own. Dividing by both standard deviations gives the correlation coefficient r, which always lies between −1 and +1. The correlation calculator adds the regression line and a significance test.',
    ],
    faq: [
      { q: 'What is the covariance of x = 1, 2, 3, 4, 5 and y = 2, 4, 5, 4, 5?', a: 'The means are 3 and 4, and the sum of products is 6. Sample covariance is 6 ÷ 4 = 1.5 and population covariance is 6 ÷ 5 = 1.2.' },
      { q: 'What is the correlation for that same data?', a: 'r = 6 ÷ √(10 × 6) = 0.7746, using the sums of squares 10 for X and 6 for Y.' },
      { q: 'Sample or population covariance?', a: 'Use sample covariance (n − 1) if your pairs are a sample drawn from something larger, and population covariance (n) if they are every pair there is.' },
      { q: 'How is covariance different from correlation?', a: 'Covariance carries the units of X times Y, so its size is hard to compare. Correlation divides that out and always falls between −1 and +1.' },
      { q: 'Why is the correlation blank?', a: 'Correlation needs both X and Y to vary. If all X values (or all Y values) are identical the standard deviation is zero and r is undefined, though covariance is 0.' },
    ],
    sources: [{ label: 'Standard definitions of sample and population covariance and Pearson correlation' }],
  },
  related: ['correlation', 'standard-deviation', 'benford-law', 'herfindahl-hirschman-index'],
  examples: [
    // means 3 and 4; products 4, 0, 0, 0, 2 = 6; sample 6/4 = 1.5; population 6/5 = 1.2; r = 6 / sqrt(10 x 6) = 0.7745967
    { values: { x: [1, 2, 3, 4, 5], y: [2, 4, 5, 4, 5] }, expect: { sample: 1.5, population: 1.2, sxy: 6, mx: 3, my: 4, r: 0.7745967, n: 5 }, tolerance: 1e-6 },
    // means 2 and 4; products (-1)(2) + 0 + (1)(-2) = -4; sample -2; population -4/3; r = -1
    { values: { x: [1, 2, 3], y: [6, 4, 2] }, expect: { sample: -2, population: -1.3333333, sxy: -4, r: -1 }, tolerance: 1e-6 },
  ],
});
