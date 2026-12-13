import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const Z_ALPHA: Record<string, number> = { '0.05': 1.959964, '0.10': 1.644854, '0.01': 2.575829 };
const Z_BETA: Record<string, number> = { '80': 0.841621, '90': 1.281552 };

/** Per-variant sample size for a two-sided two-proportion test (normal approximation). Unrounded. */
function perVariant(p1: number, lift: number, za: number, zb: number): number {
  const p2 = p1 * (1 + lift);
  const pbar = (p1 + p2) / 2;
  const top = za * Math.sqrt(2 * pbar * (1 - pbar)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
  return (top * top) / ((p2 - p1) * (p2 - p1));
}

export default defineCalculator({
  slug: 'ab-test-sample-size',
  title: 'A/B Test Sample Size Calculator',
  category: 'statistics',
  description: 'Find how many visitors each variant needs to detect a lift in conversion rate, and how many days the test will take at your traffic.',
  keywords: ['a/b test sample size calculator', 'ab test sample size', 'minimum detectable effect', 'split test duration', 'sample size per variant', 'conversion rate test sample size'],
  updated: '2026-12-13',
  inputs: [
    { id: 'base', label: 'Baseline conversion rate (%)', type: 'number', default: 5, min: 0.01, max: 99, step: 0.1, suffix: '%', info: 'The current conversion rate of the control version, as a percent.' },
    { id: 'lift', label: 'Smallest relative lift to detect (%)', type: 'number', default: 20, min: 0.1, max: 1000, step: 0.5, suffix: '%', info: 'Relative to the baseline: a 20% lift on a 5% baseline means detecting 6%. Smaller lifts need far more visitors.' },
    { id: 'alpha', label: 'Significance level (two-sided)', type: 'select', default: '0.05', info: 'The false-positive risk you accept. 0.05 is the usual choice.', options: [{ value: '0.10', label: '0.10' }, { value: '0.05', label: '0.05' }, { value: '0.01', label: '0.01' }] },
    { id: 'power', label: 'Power (%)', type: 'select', default: '80', info: 'The chance of detecting a real lift of at least this size. 80% is common.', options: [{ value: '80', label: '80%' }, { value: '90', label: '90%' }] },
    { id: 'daily', label: 'Daily visitors across both variants', type: 'number', default: 1000, min: 1, step: 1, optional: true, info: 'Total traffic entering the test per day, split evenly. Leave blank to skip the duration.' },
  ],
  outputs: [
    { id: 'n', label: 'Visitors per variant', format: 'integer', primary: true, info: 'Sample size needed in each of the two groups, rounded up.' },
    { id: 'total', label: 'Total visitors', format: 'integer', info: 'Both variants together (twice the per-variant figure).' },
    { id: 'days', label: 'Days to run', precision: 1, info: 'Total visitors divided by daily visitors. Round up to whole weeks in practice.' },
    { id: 'p2', label: 'Variant rate to detect', format: 'percent', precision: 2, info: 'Baseline multiplied by (1 + lift).' },
  ],
  compute: (v) => {
    const base = num(v.base);
    const lift = num(v.lift);
    const dailyRaw = num(v.daily);
    if (base === null || lift === null) return { n: null };
    const p1 = base / 100;
    const l = lift / 100;
    if (p1 <= 0 || p1 >= 1) return { n: null, error: 'Baseline must be between 0% and 100%.' };
    if (l <= 0) return { n: null, error: 'The lift to detect must be above 0%.' };
    const p2 = p1 * (1 + l);
    if (p2 >= 1) return { n: null, error: 'Baseline plus lift reaches 100% or more. Lower the lift.' };
    const za = Z_ALPHA[String(v.alpha ?? '0.05')] ?? Z_ALPHA['0.05'];
    const zb = Z_BETA[String(v.power ?? '80')] ?? Z_BETA['80'];
    const raw = perVariant(p1, l, za, zb);
    const n = Math.ceil(raw);
    const total = 2 * n;
    const days = dailyRaw !== null && dailyRaw > 0 ? total / dailyRaw : null;
    const lifts = [10, 20, 30, 50];
    const cats = lifts.map((x) => `${x}%`);
    const vals = lifts.map((x) => (p1 * (1 + x / 100) >= 1 ? 0 : Math.ceil(perVariant(p1, x / 100, za, zb))));
    return {
      n, total, days, p2,
      tone: 'ok',
      badge: days === null ? 'Plan your test' : days > 56 ? 'Long test' : 'Feasible',
      chart: {
        type: 'bar',
        title: 'Visitors per variant for different relative lifts (smaller lifts cost more)',
        categories: cats,
        series: [{ name: 'Visitors per variant', values: vals }],
      },
      steps: [
        `Baseline p1 = ${fmt(p1, 4)}; variant p2 = p1 × (1 + ${fmt(l, 4)}) = ${fmt(p2, 4)}`,
        `z (alpha) = ${za}, z (power) = ${zb}`,
        `n = (zα√(2·p̄(1−p̄)) + zβ√(p1(1−p1)+p2(1−p2)))² ÷ (p2 − p1)² = ${fmt(raw, 2)}, rounded up to ${n}`,
        `Total = 2 × ${n} = ${total}`,
      ],
      note: 'This plans the test. Decide the sample size first, run whole weeks, and do not stop early because the numbers look good.',
    };
  },
  content: {
    formula: ['p2 = p1 × (1 + lift); p̄ = (p1 + p2) ÷ 2', 'n per variant = (zα·√(2p̄(1−p̄)) + zβ·√(p1(1−p1) + p2(1−p2)))² ÷ (p2 − p1)²', 'Days = 2n ÷ daily visitors'],
    body: [
      'Before you run an A/B test you need to know how many visitors it takes to see the effect you care about. Too few and a real improvement will look like noise. This calculator uses the standard normal-approximation formula for comparing two proportions with equal group sizes.',
      'You set the baseline conversion rate, the smallest relative lift worth detecting, the false-positive risk (significance) and the power. The sample size grows quickly as the lift shrinks: halving the lift roughly quadruples the visitors needed.',
      'Run the test for whole weeks so weekday and weekend behaviour are both covered, and avoid peeking and stopping early, which inflates false positives. Once the test has finished, use the A/B test significance calculator to read the result.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Baseline 5%, relative lift 20%, so the variant is 6%. With alpha 0.05 (z = 1.96) and 80% power (z = 0.8416): p̄ = 0.055, and the formula gives 8,157.7, rounded up to 8,158 per variant. That is 16,316 visitors in total, or about 16.3 days at 1,000 visitors a day.',
          'At 90% power the same test needs 10,921 per variant.',
        ],
      },
    ],
    faq: [
      { q: 'How many visitors do I need for an A/B test?', a: 'It depends on the baseline, the lift and the confidence you want. For a 5% baseline, a 20% relative lift, alpha 0.05 and 80% power, you need 8,158 visitors per variant, 16,316 in total.' },
      { q: 'What does relative lift mean here?', a: 'The change as a share of the baseline. A 20% relative lift on a 5% baseline means detecting 6%, not 25%.' },
      { q: 'What happens at 90% power?', a: 'The same example needs 10,921 visitors per variant instead of 8,158.' },
      { q: 'Can I stop the test early if it looks significant?', a: 'No. Stopping when the numbers first look good raises the false-positive rate well above your alpha. Fix the sample size beforehand.' },
      { q: 'Does this read the result of a test?', a: 'No, it plans one. To judge a finished test, use the A/B test significance calculator.' },
    ],
    sources: [
      { label: 'Sample size for comparing two proportions (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Sample_size_determination' },
      { label: 'NIST e-Handbook of Statistical Methods', url: 'https://www.itl.nist.gov/div898/handbook/' },
    ],
  },
  related: ['ab-test', 'sample-size', 'p-value', 'wilson-score-interval'],
  examples: [
    { values: { base: 5, lift: 20, alpha: '0.05', power: '80', daily: 1000 }, expect: { n: 8158, total: 16316, days: 16.316, p2: 0.06 }, tolerance: 1e-3 },
    { values: { base: 5, lift: 20, alpha: '0.05', power: '90', daily: 1000 }, expect: { n: 10921, total: 21842 } },
    { values: { base: 10, lift: 10, alpha: '0.05', power: '80', daily: 1000 }, expect: { n: 14751, total: 29502 } },
  ],
});
