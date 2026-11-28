import { defineCalculator } from '../../lib/types';
import { mean, median, stdev } from '../../lib/math';
import { fmt, nums } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'skewness-calculator',
  title: 'Skewness Calculator',
  category: 'statistics',
  description: 'Paste a list of numbers to get the sample skewness (adjusted Fisher-Pearson), population skewness and Pearson second coefficient with a plain label.',
  keywords: ['skewness calculator', 'how to calculate skewness', 'is my data skewed', 'sample skewness formula', 'pearson skewness coefficient', 'right skewed or left skewed'],
  updated: '2026-11-28',
  inputs: [
    { id: 'data', label: 'Numbers', type: 'list', default: '1, 2, 3, 4, 10', placeholder: 'Numbers separated by commas, spaces or new lines', help: 'At least 3 numbers, not all equal.', info: 'The data set you want to check for lopsidedness. Separate values with commas, spaces or new lines.' },
  ],
  outputs: [
    { id: 'G1', label: 'Sample skewness (G1)', format: 'number', precision: 4, primary: true, info: 'The adjusted Fisher-Pearson coefficient, the version used by Excel SKEW and most statistics software for samples.' },
    { id: 'g1', label: 'Population skewness (g1)', format: 'number', precision: 4, info: 'The third standardized moment with divisor n. It is the unadjusted version.' },
    { id: 'pearson', label: 'Pearson second coefficient', format: 'number', precision: 4, info: '3 × (mean − median) ÷ sample standard deviation. A rougher measure that uses the median.' },
    { id: 'label', label: 'Shape', format: 'text', info: 'A plain-English label based on G1 and a common rule of thumb.' },
    { id: 'mean', label: 'Mean', format: 'number', precision: 4, info: 'The average of the values.' },
    { id: 'median', label: 'Median', format: 'number', precision: 4, info: 'The middle value. A mean well above the median points to a right skew.' },
  ],
  compute: (v) => {
    const xs = nums(v.data);
    if (!xs.length) return { G1: null };
    const n = xs.length;
    if (n < 3) return { G1: null, error: 'Enter at least 3 numbers.' };
    const m = mean(xs);
    const m2 = xs.reduce((a, x) => a + (x - m) ** 2, 0) / n;
    if (m2 < 1e-24 * Math.max(1, m * m)) return { G1: null, error: 'All values are equal, so skewness is undefined.' };
    const m3 = xs.reduce((a, x) => a + (x - m) ** 3, 0) / n;
    const g1 = m3 / m2 ** 1.5;
    const G1 = (g1 * Math.sqrt(n * (n - 1))) / (n - 2);
    const med = median(xs);
    const pearson = (3 * (m - med)) / stdev(xs, true);
    const a = Math.abs(G1);
    const dir = G1 > 0 ? 'right' : 'left';
    const label = a > 1 ? `Strongly skewed ${dir}` : a >= 0.5 ? `Moderately skewed ${dir}` : 'Roughly symmetric';
    const r = (x: number) => +x.toFixed(4);
    return {
      G1, g1, pearson, label, mean: m, median: med,
      tone: a > 1 ? 'warn' : 'ok',
      badge: label,
      note: 'The cut-offs (beyond ±1 strong, 0.5 to 1 moderate) are a common rule of thumb, not a strict test. Small samples give noisy skewness.',
      chart: {
        type: 'bar',
        title: 'Your values in order',
        categories: xs.map((_, i) => `#${i + 1}`),
        series: [{ name: 'Value', values: xs }],
        format: { format: 'number' },
      },
      steps: [
        `Mean = ${fmt(r(m))}; m2 = Σ(x − mean)² ÷ n = ${fmt(r(m2))}`,
        `m3 = Σ(x − mean)³ ÷ n = ${fmt(r(m3))}`,
        `g1 = m3 ÷ m2^1.5 = ${fmt(r(g1))}`,
        `G1 = g1 × √(n(n − 1)) ÷ (n − 2) = ${fmt(r(g1))} × √${n * (n - 1)} ÷ ${n - 2} = ${fmt(r(G1))}`,
        `Pearson = 3 × (${fmt(r(m))} − ${fmt(r(med))}) ÷ ${fmt(r(stdev(xs, true)))} = ${fmt(r(pearson))}`,
      ],
    };
  },
  content: {
    formula: ['m2 = Σ(x − mean)² ÷ n,  m3 = Σ(x − mean)³ ÷ n', 'g1 = m3 ÷ m2^1.5', 'G1 = g1 × √(n(n − 1)) ÷ (n − 2)', 'Pearson second coefficient = 3 × (mean − median) ÷ sample standard deviation'],
    body: [
      'Skewness measures how lopsided a distribution is. A positive value means a longer tail to the right, with a few large values pulling the mean above the median. A negative value means a longer tail to the left. Zero means the data are balanced.',
      'For 1, 2, 3, 4, 10 the mean is 4 and the deviations are −3, −2, −1, 0 and 6. Then m2 = (9 + 4 + 1 + 0 + 36) ÷ 5 = 10 and m3 = (−27 − 8 − 1 + 0 + 216) ÷ 5 = 36. The population skewness is g1 = 36 ÷ 31.623 = 1.1384, and the sample-adjusted value is G1 = 1.1384 × √20 ÷ 3 = 1.697. By the usual rule of thumb that is strongly skewed to the right. Perfectly symmetric data such as 1, 2, 3, 4, 5 give 0.',
      'G1 is the adjusted Fisher-Pearson coefficient used by Excel SKEW and most software for samples. Pearson second coefficient is a simpler alternative based on the gap between mean and median: here 3 × (4 − 3) ÷ 3.5355 = 0.8485.',
      'As a rule of thumb, beyond −1 or +1 is strongly skewed, 0.5 to 1 in size is moderately skewed, and anything else is roughly symmetric. That is a convention, not a test, and small samples can mislead.',
    ],
    faq: [
      { q: 'How do you calculate skewness?', a: 'Find the mean, then m2 = Σ(x − mean)² ÷ n and m3 = Σ(x − mean)³ ÷ n. Population skewness is m3 ÷ m2^1.5, and the sample version multiplies that by √(n(n − 1)) ÷ (n − 2).' },
      { q: 'What is the skewness of 1, 2, 3, 4, 10?', a: 'The sample skewness G1 is 1.697 and the population value g1 is 1.1384. Both are positive, so the data are skewed to the right.' },
      { q: 'What does positive or negative skew mean?', a: 'Positive skew has a long right tail and a mean above the median. Negative skew has a long left tail and a mean below the median.' },
      { q: 'What counts as strongly skewed?', a: 'A common rule of thumb: above 1 or below −1 is strongly skewed, 0.5 to 1 (either sign) is moderate, and the rest is roughly symmetric.' },
      { q: 'Why does it reject identical values?', a: 'If all values are equal the spread is 0, and skewness divides by the spread, so it is undefined.' },
    ],
    sources: [{ label: 'NIST Engineering Statistics Handbook: Measures of Skewness and Kurtosis', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda35b.htm' }],
  },
  related: ['mean-median-mode', 'standard-deviation', 'normal-distribution'],
  examples: [
    // m2=10, m3=36, g1=36/10^1.5=1.13842, G1=g1*sqrt(20)/3=1.69706, pearson=3*(4-3)/3.53553=0.848528
    { values: { data: [1, 2, 3, 4, 10] }, expect: { g1: 1.1384199577, G1: 1.6970562748, pearson: 0.8485281374, mean: 4, median: 3 }, tolerance: 1e-6 },
    // symmetric
    { values: { data: [1, 2, 3, 4, 5] }, expect: { G1: 0, g1: 0, pearson: 0 }, tolerance: 1e-9 },
  ],
});
