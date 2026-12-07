import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { str } from '../../lib/helpers/text';

const Z: Record<string, number> = { '90': 1.645, '95': 1.96, '99': 2.576 };

export default defineCalculator({
  slug: 'wilson-score-interval',
  title: 'Wilson Score Interval Calculator',
  category: 'statistics',
  description: 'Get the Wilson score confidence interval for a proportion from successes and trials. Works well for small samples and for rates near 0% or 100%.',
  keywords: ['wilson score interval calculator', 'wilson interval', 'confidence interval for a proportion', 'binomial proportion confidence interval', 'small sample proportion', 'wilson lower bound'],
  updated: '2026-12-02',
  inputs: [
    { id: 'successes', label: 'Successes', type: 'number', default: 8, min: 0, step: 1, info: 'How many of your trials had the outcome you are counting, such as positive reviews, conversions or yes answers. A whole number from 0 up to the number of trials.' },
    { id: 'trials', label: 'Trials (sample size)', type: 'number', default: 10, min: 1, step: 1, info: 'The total number of observations. Must be at least 1 and at least as large as the successes.' },
    { id: 'conf', label: 'Confidence level', type: 'select', default: '95', segmented: true, options: [{ value: '90', label: '90%' }, { value: '95', label: '95%' }, { value: '99', label: '99%' }], info: 'How sure you want to be that the interval covers the true rate. Uses z = 1.645, 1.96 and 2.576 for 90%, 95% and 99%.' },
  ],
  outputs: [
    { id: 'lower', label: 'Lower bound', format: 'percent', precision: 2, primary: true, info: 'The low end of the Wilson interval for the true proportion.' },
    { id: 'upper', label: 'Upper bound', format: 'percent', precision: 2, info: 'The high end of the Wilson interval for the true proportion.' },
    { id: 'p', label: 'Sample proportion', format: 'percent', precision: 2, info: 'Successes divided by trials: the raw observed rate.' },
    { id: 'centre', label: 'Interval centre', format: 'percent', precision: 2, info: 'The midpoint of the Wilson interval. It is pulled slightly toward 50% compared with the raw proportion.' },
    { id: 'z', label: 'z value used', format: 'number', precision: 3, info: 'The normal-distribution critical value for the chosen confidence level.' },
  ],
  compute: (v) => {
    const s = num(v.successes);
    const n = num(v.trials);
    if (s === null || n === null) return { lower: null };
    if (!Number.isInteger(n) || n < 1) return { lower: null, error: 'Trials must be a whole number of at least 1.' };
    if (!Number.isInteger(s) || s < 0) return { lower: null, error: 'Successes must be a whole number of at least 0.' };
    if (s > n) return { lower: null, error: 'Successes cannot be more than trials.' };
    const z = Z[str(v.conf)] ?? 1.96;
    const p = s / n;
    const d = 1 + (z * z) / n;
    const centre = (p + (z * z) / (2 * n)) / d;
    const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
    const lower = Math.max(0, centre - half);
    const upper = Math.min(1, centre + half);
    const pc = (x: number) => (x * 100).toFixed(1) + '%';
    return {
      lower, upper, p, centre, z,
      tone: 'ok',
      badge: `${pc(lower)} to ${pc(upper)}`,
      note: `${s} of ${n} is ${pc(p)}. At ${str(v.conf)}% confidence the true rate is plausibly between ${pc(lower)} and ${pc(upper)}.`,
      chart: {
        type: 'bar',
        title: 'Observed rate and its Wilson interval (%)',
        categories: ['Lower bound', 'Observed', 'Upper bound'],
        series: [{ name: 'Percent', values: [+(lower * 100).toFixed(2), +(p * 100).toFixed(2), +(upper * 100).toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [
        `p = ${s} ÷ ${n} = ${(p).toFixed(4)}; z = ${z}`,
        `Centre = (p + z²/2n) ÷ (1 + z²/n) = ${centre.toFixed(4)}`,
        `Half-width = z × √(p(1 − p)/n + z²/4n²) ÷ (1 + z²/n) = ${half.toFixed(4)}`,
        `Interval = ${centre.toFixed(4)} ± ${half.toFixed(4)} = ${lower.toFixed(4)} to ${upper.toFixed(4)}`,
      ],
    };
  },
  content: {
    formula: ['p = successes ÷ n', 'Centre = (p + z²/2n) ÷ (1 + z²/n)', 'Half-width = z × √(p(1 − p)/n + z²/4n²) ÷ (1 + z²/n)', 'Interval = centre ± half-width'],
    body: [
      'The Wilson score interval is a confidence interval for a proportion, such as the share of customers who say yes or the fraction of reviews that are positive. It was proposed by Edwin Wilson in 1927 and is recommended over the simple "p plus or minus z standard errors" formula when samples are small or the rate is near 0% or 100%.',
      'The plain textbook (Wald) interval can give nonsense, such as a lower bound below 0% or a zero-width interval when you saw 0 or all successes. The Wilson interval stays sensible in those cases and its actual coverage is close to the stated confidence level.',
      'The interval is a statement about the uncertainty from sampling only. It assumes independent trials with the same underlying rate and says nothing about bias in how the sample was collected.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '8 successes in 10 trials at 95% confidence: p = 0.8 and z = 1.96, so z² = 3.8416. The denominator is 1 + 0.38416 = 1.38416. The centre is (0.8 + 0.19208) ÷ 1.38416 ≈ 0.7167. The half-width is 1.96 × √(0.016 + 0.009604) ÷ 1.38416 ≈ 0.2266. The interval is about 49.0% to 94.3%.',
        ],
      },
    ],
    faq: [
      { q: 'What is the 95% Wilson interval for 8 successes out of 10?', a: 'About 49.0% to 94.3%. The observed rate is 80%, and the interval centre is about 71.7%.' },
      { q: 'Why use Wilson instead of the normal approximation?', a: 'The normal (Wald) interval performs badly for small samples and for rates near 0% or 100%. Wilson stays inside 0% to 100% and has coverage close to the stated level.' },
      { q: 'What happens with 0 successes?', a: 'The lower bound is 0% but the upper bound is above 0%. For example 0 of 20 at 95% gives roughly 0% to 16.1%, so you cannot rule out a small true rate.' },
      { q: 'Which confidence levels can I choose?', a: '90%, 95% or 99%, using z values of 1.645, 1.96 and 2.576. A higher level gives a wider interval.' },
      { q: 'Can successes be more than trials?', a: 'No. Successes must be between 0 and the number of trials, and trials must be at least 1.' },
    ],
    sources: [
      { label: 'Binomial proportion confidence interval: Wilson score interval (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval#Wilson_score_interval' },
      { label: 'Wilson, E. B. (1927), Probable inference, the law of succession, and statistical inference, Journal of the American Statistical Association 22(158)' },
      { label: 'Brown, Cai & DasGupta (2001), Interval estimation for a binomial proportion, Statistical Science 16(2)' },
    ],
  },
  related: ['confidence-interval', 'ab-test', 'sample-size', 'net-promoter-score'],
  examples: [
    // p .8, z 1.96: centre .716738, half .226581 -> .490157 to .943319
    { values: { successes: 8, trials: 10, conf: '95' }, expect: { lower: 0.4901568467, upper: 0.943319052, p: 0.8, centre: 0.7167379494, z: 1.96 }, tolerance: 1e-6 },
    // 0 of 20: lower clamps to 0 (centre-half = 0), upper .16113
    { values: { successes: 0, trials: 20, conf: '95' }, expect: { lower: 0, upper: 0.1611301255, p: 0 }, tolerance: 1e-6 },
    // 50 of 100, z 2.576: .375272 to .624728
    { values: { successes: 50, trials: 100, conf: '99' }, expect: { lower: 0.3752718743, upper: 0.6247281256, centre: 0.5, z: 2.576 }, tolerance: 1e-6 },
    // 10 of 10, z 1.645: upper clamps to 1
    { values: { successes: 10, trials: 10, conf: '90' }, expect: { lower: 0.7870282012, upper: 1, p: 1 }, tolerance: 1e-6 },
  ],
});
