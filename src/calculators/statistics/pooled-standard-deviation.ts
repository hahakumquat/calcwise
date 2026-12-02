import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'pooled-standard-deviation',
  title: 'Pooled Standard Deviation Calculator',
  category: 'statistics',
  description: 'Combine the sample standard deviations of two groups into one pooled standard deviation and pooled variance, with the degrees of freedom shown.',
  keywords: ['pooled standard deviation calculator', 'pooled variance', 'combined standard deviation two groups', 'pooled sd formula', 'two sample t test pooled', 'weighted standard deviation'],
  updated: '2026-12-02',
  inputs: [
    { id: 'n1', label: 'Group 1 sample size', type: 'number', default: 10, min: 2, step: 1, info: 'Number of observations in group 1. Must be at least 2.' },
    { id: 's1', label: 'Group 1 standard deviation', type: 'number', default: 2, min: 0, info: 'The sample standard deviation (n − 1 in the denominator) of group 1.' },
    { id: 'n2', label: 'Group 2 sample size', type: 'number', default: 20, min: 2, step: 1, info: 'Number of observations in group 2. Must be at least 2.' },
    { id: 's2', label: 'Group 2 standard deviation', type: 'number', default: 3, min: 0, info: 'The sample standard deviation (n − 1 in the denominator) of group 2.' },
  ],
  outputs: [
    { id: 'sp', label: 'Pooled standard deviation', format: 'number', precision: 4, primary: true, info: 'The square root of the pooled variance.' },
    { id: 'var', label: 'Pooled variance', format: 'number', precision: 4, info: '((n1 − 1)s1² + (n2 − 1)s2²) ÷ (n1 + n2 − 2).' },
    { id: 'df', label: 'Degrees of freedom', format: 'integer', info: 'n1 + n2 − 2.' },
  ],
  compute: (v) => {
    const n1 = num(v.n1), s1 = num(v.s1), n2 = num(v.n2), s2 = num(v.s2);
    if (n1 === null || s1 === null || n2 === null || s2 === null) return { sp: null, var: null, df: null };
    if (!Number.isInteger(n1) || !Number.isInteger(n2) || n1 < 2 || n2 < 2) return { sp: null, var: null, df: null, error: 'Each sample size must be a whole number of at least 2.' };
    if (s1 < 0 || s2 < 0) return { sp: null, var: null, df: null, error: 'Standard deviations cannot be negative.' };
    const df = n1 + n2 - 2;
    const variance = ((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / df;
    const sp = Math.sqrt(variance);
    return {
      sp, var: variance, df,
      tone: 'ok',
      badge: `Pooled SD ${sp.toFixed(3)}`,
      note: `The pooled SD always sits between the two group SDs (${s1} and ${s2}), closer to the one from the larger group.`,
      chart: {
        type: 'bar',
        title: 'Standard deviations',
        categories: ['Group 1', 'Group 2', 'Pooled'],
        series: [{ name: 'SD', values: [s1, s2, +sp.toFixed(4)] }],
        format: { format: 'number' },
        highlight: 2,
      },
      steps: [
        `df = ${n1} + ${n2} − 2 = ${df}`,
        `Numerator = (${n1} − 1) × ${s1}² + (${n2} − 1) × ${s2}² = ${((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2).toFixed(4)}`,
        `Pooled variance = ${((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2).toFixed(4)} ÷ ${df} = ${variance.toFixed(4)}`,
        `Pooled SD = √${variance.toFixed(4)} = ${sp.toFixed(4)}`,
      ],
    };
  },
  content: {
    formula: ['s_p² = ((n1 − 1)s1² + (n2 − 1)s2²) ÷ (n1 + n2 − 2)', 's_p = √(s_p²)'],
    body: [
      'The pooled standard deviation combines the spread of two groups into a single estimate, assuming both groups come from populations with the same variance. It is a weighted average of the two sample variances, weighted by degrees of freedom, followed by a square root.',
      'It is the standard deviation used in the equal-variance two-sample t-test and in Cohen’s d. Larger groups carry more weight, so the pooled value lands closer to the SD of the larger sample.',
      'Pool the variances, not the standard deviations: averaging the SDs directly gives a different (and wrong) answer. If the two SDs differ a lot, the equal-variance assumption is doubtful and Welch’s test may suit better.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Group 1 has n = 10 and s = 2; group 2 has n = 20 and s = 3. The degrees of freedom are 10 + 20 − 2 = 28. The numerator is 9 × 4 + 19 × 9 = 36 + 171 = 207. Pooled variance = 207 ÷ 28 ≈ 7.3929, so the pooled SD is about 2.7190.',
        ],
      },
    ],
    faq: [
      { q: 'What is the pooled SD for n = 10, s = 2 and n = 20, s = 3?', a: 'The pooled variance is 207 ÷ 28 = 7.3929, so the pooled SD is about 2.7190.' },
      { q: 'What if both groups have the same SD and size?', a: 'The pooled SD equals that SD. For example n = 15 and s = 5 in both groups gives 5.' },
      { q: 'Why not just average the two SDs?', a: 'Variances combine additively when weighted by degrees of freedom; SDs do not. Averaging SDs ignores the group sizes and gives a different number.' },
      { q: 'When should I use it?', a: 'When you can assume equal population variances, as in the Student t-test or when computing Cohen’s d.' },
      { q: 'Which standard deviation should I enter?', a: 'The sample SD (dividing by n − 1), which is what most software and calculators report by default.' },
    ],
    sources: [
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods, 7.3.1 Do two processes have the same mean? (pooled standard deviation)', url: 'https://itl.nist.gov/div898/handbook/prc/section3/prc31.htm' },
      { label: 'NIST/SEMATECH e-Handbook of Statistical Methods, Two-sample t-test for equal means', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda353.htm' },
    ],
  },
  related: ['standard-deviation', 'cohens-d', 'standard-error', 'confidence-interval'],
  examples: [
    // (9*4 + 19*9)/28 = 207/28 = 7.392857; sqrt = 2.718981
    { values: { n1: 10, s1: 2, n2: 20, s2: 3 }, expect: { sp: 2.7189809, var: 7.3928571, df: 28 }, tolerance: 1e-6 },
    // equal groups: sqrt((14*25+14*25)/28) = 5
    { values: { n1: 15, s1: 5, n2: 15, s2: 5 }, expect: { sp: 5, var: 25, df: 28 }, tolerance: 1e-9 },
    // (4*1 + 4*9)/8 = 5
    { values: { n1: 5, s1: 1, n2: 5, s2: 3 }, expect: { var: 5, df: 8 }, tolerance: 1e-9 },
  ],
});
