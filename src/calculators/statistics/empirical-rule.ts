import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num, erf } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const within = (k: number) => erf(k / Math.SQRT2);

export default defineCalculator({
  slug: 'empirical-rule',
  title: 'Empirical Rule Calculator (68-95-99.7)',
  category: 'statistics',
  description: 'Enter a mean and standard deviation to get the 68-95-99.7 ranges and how many values you would expect inside and outside each one.',
  keywords: ['empirical rule', '68 95 99.7 rule', 'three sigma rule', 'normal distribution ranges', '68-95-99.7 calculator', 'standard deviation ranges'],
  inputs: [
    { id: 'mean', info: 'The centre of your roughly bell-shaped data (μ).', label: 'Mean (μ)', type: 'number', default: 100 },
    { id: 'sd', info: 'The standard deviation (σ) of your data.', label: 'Standard deviation (σ)', type: 'number', default: 15, min: 0 },
    { id: 'n', info: 'How many values are in your data set. Used to turn the percentages into expected counts.', label: 'Number of values (optional)', type: 'number', default: 1000, min: 0, step: 1 },
  ],
  outputs: [
    { id: 'lo2', info: 'Lower end of the range that holds about 95% of values: mean − 2σ.', label: '95% range starts at (μ − 2σ)', primary: true, precision: 6 },
    { id: 'hi2', info: 'Upper end of the 95% range: mean + 2σ.', label: '95% range ends at (μ + 2σ)', precision: 6 },
    { id: 'lo1', info: 'Lower end of the range holding about 68% of values: mean − σ.', label: '68% range starts at (μ − σ)', precision: 6 },
    { id: 'hi1', info: 'Upper end of the 68% range: mean + σ.', label: '68% range ends at (μ + σ)', precision: 6 },
    { id: 'lo3', info: 'Lower end of the range holding about 99.7% of values: mean − 3σ.', label: '99.7% range starts at (μ − 3σ)', precision: 6 },
    { id: 'hi3', info: 'Upper end of the 99.7% range: mean + 3σ.', label: '99.7% range ends at (μ + 3σ)', precision: 6 },
    { id: 'in1', info: 'Exact share of a normal distribution within one σ of the mean (the rule rounds it to 68%).', label: 'Within ±1σ', format: 'percent', precision: 4 },
    { id: 'in2', info: 'Exact share within two σ (the rule rounds it to 95%).', label: 'Within ±2σ', format: 'percent', precision: 4 },
    { id: 'in3', info: 'Exact share within three σ (the rule rounds it to 99.7%).', label: 'Within ±3σ', format: 'percent', precision: 4 },
    { id: 'out2', info: 'Expected number of values more than 2σ from the mean, out of your data set.', label: 'Expected beyond ±2σ', precision: 4 },
    { id: 'out3', info: 'Expected number of values more than 3σ from the mean, out of your data set.', label: 'Expected beyond ±3σ', precision: 4 },
  ],
  compute: (v) => {
    const m = num(v.mean);
    const sd = num(v.sd);
    const n = num(v.n) ?? 0;
    if (m === null || sd === null) return { lo2: null };
    if (sd <= 0) return { lo2: null, error: 'Standard deviation must be greater than zero.' };
    if (n < 0) return { lo2: null, error: 'Number of values cannot be negative.' };
    const p = [1, 2, 3].map(within);
    const chart: ChartSpec = {
      type: 'distribution',
      title: 'Shaded: within ±2σ (about 95%)',
      mean: m,
      sd,
      shade: [{ from: m - 2 * sd, to: m + 2 * sd }],
      markers: [
        { x: m - sd, label: '−1σ' },
        { x: m + sd, label: '+1σ' },
        { x: m - 3 * sd, label: '−3σ' },
        { x: m + 3 * sd, label: '+3σ' },
      ],
    };
    return {
      lo1: m - sd, hi1: m + sd, lo2: m - 2 * sd, hi2: m + 2 * sd, lo3: m - 3 * sd, hi3: m + 3 * sd,
      in1: p[0], in2: p[1], in3: p[2],
      out2: n * (1 - p[1]), out3: n * (1 - p[2]),
      chart,
      steps: [
        `±1σ: ${fmt(m)} ± ${fmt(sd)} → ${fmt(m - sd)} to ${fmt(m + sd)} (${fmt(p[0] * 100, 5)}%)`,
        `±2σ: ${fmt(m)} ± ${fmt(2 * sd)} → ${fmt(m - 2 * sd)} to ${fmt(m + 2 * sd)} (${fmt(p[1] * 100, 5)}%)`,
        `±3σ: ${fmt(m)} ± ${fmt(3 * sd)} → ${fmt(m - 3 * sd)} to ${fmt(m + 3 * sd)} (${fmt(p[2] * 100, 5)}%)`,
        `Expected beyond ±2σ in ${fmt(n)} values: ${fmt(n)} × ${fmt((1 - p[1]) * 100, 5)}% = ${fmt(n * (1 - p[1]), 5)}`,
      ],
    };
  },
  content: {
    formula: ['Share within ±kσ = erf(k ÷ √2)', 'Range = μ ± kσ'],
    body: [
      'The empirical rule, also called the 68-95-99.7 rule or three-sigma rule, says that in a bell-shaped (normal) distribution about 68% of values fall within one standard deviation of the mean, about 95% within two and about 99.7% within three.',
      'Enter a mean and standard deviation to see the three ranges. The exact shares are 68.27%, 95.45% and 99.73%; the rule rounds them for easy mental maths. Add the number of values to see how many you would expect to land outside two or three standard deviations.',
      'The rule only holds for data that is roughly normal. For skewed or heavy-tailed data, use Chebyshev’s inequality, which gives weaker guarantees but works for any distribution.',
    ],
    faq: [
      { q: 'What is the empirical rule for a mean of 100 and standard deviation of 15?', a: 'About 68% of values lie between 85 and 115, about 95% between 70 and 130, and about 99.7% between 55 and 145.' },
      { q: 'How many values fall outside three standard deviations?', a: 'About 0.27% of them, roughly 1 in 370. In a data set of 1,000 values you would expect about 2.7 beyond three standard deviations.' },
      { q: 'Does the empirical rule work for any data?', a: 'No. It assumes a roughly normal, bell-shaped distribution. For other shapes, Chebyshev’s inequality guarantees at least 75% within two standard deviations and about 89% within three.' },
    ],
    sources: [{ label: 'Wikipedia: 68–95–99.7 rule', url: 'https://en.wikipedia.org/wiki/68%E2%80%9395%E2%80%9399.7_rule' }],
  },
  related: ['normal-distribution', 'z-score', 'standard-deviation', 'chebyshev-inequality'],
  examples: [
    // erf(k/sqrt2): 0.6826894921, 0.9544997361, 0.9973002039; 1000*(1-p2)=45.50026390, 1000*(1-p3)=2.6997961
    { values: { mean: 100, sd: 15, n: 1000 }, expect: { lo1: 85, hi1: 115, lo2: 70, hi2: 130, lo3: 55, hi3: 145, in1: 0.6826894921, in2: 0.9544997361, in3: 0.9973002039, out2: 45.5002639, out3: 2.6997961 }, tolerance: 1e-6 },
    // mean 0, sd 2: ranges -2..2, -4..4, -6..6
    { values: { mean: 0, sd: 2, n: 0 }, expect: { lo1: -2, hi1: 2, lo2: -4, hi2: 4, lo3: -6, hi3: 6, out2: 0 }, tolerance: 1e-9 },
  ],
});
