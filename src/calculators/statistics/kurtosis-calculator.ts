import { defineCalculator } from '../../lib/types';
import { mean } from '../../lib/math';
import { fmt, nums } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'kurtosis-calculator',
  title: 'Kurtosis Calculator',
  category: 'statistics',
  description: 'Paste a list of numbers to get the sample excess kurtosis (the Excel KURT value), population kurtosis and a plain label for how heavy the tails are.',
  keywords: ['kurtosis calculator', 'how to calculate kurtosis', 'excess kurtosis', 'excel kurt function', 'sample kurtosis formula', 'heavy tails data', 'leptokurtic platykurtic'],
  updated: '2026-12-02',
  inputs: [
    { id: 'data', label: 'Numbers', type: 'list', default: '1, 2, 3, 4, 10', placeholder: 'Numbers separated by commas, spaces or new lines', help: 'At least 4 numbers, not all equal.', info: 'The data set whose tails you want to check. Separate values with commas, spaces or new lines.' },
  ],
  outputs: [
    { id: 'G2', label: 'Sample excess kurtosis (G2)', format: 'number', precision: 4, primary: true, info: 'The bias-adjusted excess kurtosis used by Excel KURT and most software for samples. A normal distribution gives about 0.' },
    { id: 'g2', label: 'Population excess kurtosis (g2)', format: 'number', precision: 4, info: 'm4 ÷ m2² − 3, the unadjusted version with divisor n.' },
    { id: 'raw', label: 'Population kurtosis (m4 ÷ m2²)', format: 'number', precision: 4, info: 'Kurtosis before subtracting 3. A normal distribution gives 3.' },
    { id: 'label', label: 'Tail shape', format: 'text', info: 'A plain label based on G2 and a common rule of thumb.' },
    { id: 'mean', label: 'Mean', format: 'number', precision: 4, info: 'The average of the values.' },
  ],
  compute: (v) => {
    const xs = nums(v.data);
    if (!xs.length) return { G2: null };
    const n = xs.length;
    if (n < 4) return { G2: null, error: 'Enter at least 4 numbers.' };
    const m = mean(xs);
    const m2 = xs.reduce((a, x) => a + (x - m) ** 2, 0) / n;
    if (m2 < 1e-24 * Math.max(1, m * m)) return { G2: null, error: 'All values are equal, so kurtosis is undefined.' };
    const m4 = xs.reduce((a, x) => a + (x - m) ** 4, 0) / n;
    const raw = m4 / (m2 * m2);
    const g2 = raw - 3;
    const G2 = ((n - 1) / ((n - 2) * (n - 3))) * ((n + 1) * g2 + 6);
    const label = G2 > 1 ? 'Heavy tails (leptokurtic)' : G2 < -1 ? 'Light tails (platykurtic)' : 'Close to normal tails';
    const r = (x: number) => +x.toFixed(4);
    return {
      G2, g2, raw, label, mean: m,
      tone: 'ok',
      badge: label,
      note: 'The cut-offs (beyond ±1) are a rule of thumb, not a test. Kurtosis is driven by extreme values, and small samples give noisy results.',
      chart: {
        type: 'bar',
        title: 'Your values in order',
        categories: xs.map((_, i) => `#${i + 1}`),
        series: [{ name: 'Value', values: xs }],
        format: { format: 'number' },
      },
      steps: [
        `Mean = ${fmt(r(m))}; m2 = Σ(x − mean)² ÷ n = ${fmt(r(m2))}`,
        `m4 = Σ(x − mean)⁴ ÷ n = ${fmt(r(m4))}`,
        `m4 ÷ m2² = ${fmt(r(raw))}, so g2 = ${fmt(r(raw))} − 3 = ${fmt(r(g2))}`,
        `G2 = (n − 1) ÷ ((n − 2)(n − 3)) × ((n + 1) × g2 + 6) = ${fmt(r(G2))}`,
      ],
    };
  },
  content: {
    formula: ['m2 = Σ(x − mean)² ÷ n,  m4 = Σ(x − mean)⁴ ÷ n', 'g2 = m4 ÷ m2² − 3 (population excess kurtosis)', 'G2 = (n − 1) ÷ ((n − 2)(n − 3)) × ((n + 1) × g2 + 6)'],
    body: [
      'Kurtosis measures how heavy the tails of a data set are compared with a normal distribution. Excess kurtosis subtracts 3, the value for a normal distribution, so a normal sample sits near 0. Positive values mean more extreme values than normal (heavy tails); negative values mean fewer (light tails).',
      'For 1, 2, 3, 4, 10 the mean is 4 and the deviations are −3, −2, −1, 0 and 6. So m2 = 10 and m4 = (81 + 16 + 1 + 0 + 1296) ÷ 5 = 278.8. Then m4 ÷ m2² = 2.788 and g2 = −0.212. The sample-adjusted value is G2 = 4 ÷ 6 × (6 × −0.212 + 6) = 3.152, which is what Excel KURT returns.',
      'The evenly spaced data 1, 2, 3, 4, 5 give G2 = −1.2: no outliers, so lighter tails than normal. Kurtosis is about tails, not about how peaked the middle looks.',
    ],
    faq: [
      { q: 'How do you calculate kurtosis?', a: 'Find the mean, then m2 = Σ(x − mean)² ÷ n and m4 = Σ(x − mean)⁴ ÷ n. Population kurtosis is m4 ÷ m2², and excess kurtosis subtracts 3. The sample version is G2 = (n − 1) ÷ ((n − 2)(n − 3)) × ((n + 1) × g2 + 6).' },
      { q: 'What is the kurtosis of 1, 2, 3, 4, 10?', a: 'm4 ÷ m2² = 2.788, so the population excess kurtosis is −0.212 and the sample excess kurtosis (Excel KURT) is 3.152.' },
      { q: 'What is the kurtosis of 1, 2, 3, 4, 5?', a: 'm2 = 2 and m4 = 6.8, so m4 ÷ m2² = 1.7. Population excess kurtosis is −1.3 and the sample value is −1.2.' },
      { q: 'What is a normal kurtosis value?', a: 'A normal distribution has kurtosis 3, which is excess kurtosis 0. Values well above 0 point to heavy tails and outliers.' },
      { q: 'Why does it need at least 4 numbers?', a: 'The sample correction divides by (n − 2)(n − 3), which is zero for n = 2 or 3.' },
    ],
    sources: [
      { label: 'Kurtosis (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Kurtosis' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods: Measures of skewness and kurtosis', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda35b.htm' },
    ],
  },
  related: ['skewness-calculator', 'standard-deviation', 'coefficient-of-variation', 'quartile-calculator'],
  examples: [
    // m2=10, m4=278.8, raw 2.788, g2 -0.212, G2 = 4/6*(6*-0.212+6)=3.152
    { values: { data: [1, 2, 3, 4, 10] }, expect: { G2: 3.152, g2: -0.212, raw: 2.788, mean: 4 }, tolerance: 1e-6 },
    // m2=2, m4=6.8, raw 1.7, g2 -1.3, G2 = 4/6*(-7.8+6) = -1.2
    { values: { data: [1, 2, 3, 4, 5] }, expect: { G2: -1.2, g2: -1.3, raw: 1.7 }, tolerance: 1e-6 },
  ],
});
