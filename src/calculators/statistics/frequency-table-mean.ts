import { defineCalculator } from '../../lib/types';
import { nums, fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'frequency-table-mean',
  title: 'Frequency Table Mean, Median and SD Calculator',
  seoTitle: 'Frequency Table Mean and Median Calculator',
  category: 'statistics',
  description: 'Enter class bounds and frequencies from a grouped frequency table to get the grouped mean, modal class, median and standard deviation.',
  metaDescription: 'Estimate the mean, modal class, median and standard deviation from a grouped frequency table. Enter lower bounds, upper bounds and frequencies for each class.',
  keywords: ['frequency table mean', 'grouped data mean', 'grouped frequency table', 'median of grouped data', 'modal class', 'standard deviation grouped data', 'class midpoint'],
  inputs: [
    { id: 'lower', label: 'Lower class bounds', type: 'list', default: '0, 10, 20, 30', placeholder: 'one per class, e.g. 0, 10, 20', info: 'The lower bound of each class, in ascending order, separated by commas or spaces. Up to 12 classes.' },
    { id: 'upper', label: 'Upper class bounds', type: 'list', default: '10, 20, 30, 40', placeholder: 'same count as lower bounds', info: 'The upper bound of each class, in the same order. Each must be above its lower bound. Classes may share a boundary.' },
    { id: 'freq', label: 'Frequencies', type: 'list', default: '2, 5, 8, 5', placeholder: 'how many values in each class', info: 'How many observations fall in each class, in the same order. Zero is allowed.' },
  ],
  outputs: [
    { id: 'mean', label: 'Estimated mean', precision: 4, primary: true, info: 'The sum of frequency times class midpoint, divided by the total frequency. It is an estimate because the raw values are not known.' },
    { id: 'median', label: 'Estimated median', precision: 4, info: 'Interpolated within the median class: lower bound + ((n ÷ 2 − cumulative frequency before) ÷ class frequency) × class width.' },
    { id: 'modal', label: 'Modal class', format: 'text', info: 'The class with the highest frequency. If several tie, the first is shown.' },
    { id: 'sd', label: 'Sample standard deviation', precision: 4, info: 'Square root of the sample variance, dividing by n − 1, using class midpoints.' },
    { id: 'sdPop', label: 'Population standard deviation', precision: 4, info: 'Square root of the population variance, dividing by n, using class midpoints.' },
    { id: 'variance', label: 'Sample variance', precision: 4, info: 'Sum of frequency times (midpoint − mean) squared, divided by n − 1.' },
    { id: 'n', label: 'Total frequency (n)', precision: 6, info: 'The sum of all the frequencies.' },
  ],
  compute: (v) => {
    const lo = nums(v.lower);
    const up = nums(v.upper);
    const f = nums(v.freq);
    if (!lo.length || !up.length || !f.length) return { mean: null };
    if (lo.length !== up.length || lo.length !== f.length) return { mean: null, error: `You gave ${lo.length} lower bounds, ${up.length} upper bounds and ${f.length} frequencies. Each class needs one of each.` };
    const k = lo.length;
    if (k > 12) return { mean: null, error: 'Enter at most 12 classes.' };
    for (let i = 0; i < k; i++) {
      if (up[i] <= lo[i]) return { mean: null, error: `Class ${i + 1}: the upper bound must be above the lower bound.` };
      if (f[i] < 0) return { mean: null, error: `Class ${i + 1}: a frequency cannot be negative.` };
      if (i > 0 && lo[i] < lo[i - 1]) return { mean: null, error: 'List the classes in ascending order.' };
    }
    const n = f.reduce((a, b) => a + b, 0);
    if (n < 2) return { mean: null, error: 'The total frequency must be at least 2.' };
    const mid = lo.map((l, i) => (l + up[i]) / 2);
    const sfx = f.reduce((a, fi, i) => a + fi * mid[i], 0);
    const mean = sfx / n;
    const ss = f.reduce((a, fi, i) => a + fi * (mid[i] - mean) ** 2, 0);
    const variance = ss / (n - 1);
    const varPop = ss / n;
    let modalIdx = 0;
    f.forEach((fi, i) => { if (fi > f[modalIdx]) modalIdx = i; });
    // median class: first class whose cumulative frequency reaches n / 2
    let cf = 0;
    let mi = 0;
    for (let i = 0; i < k; i++) {
      if (cf + f[i] >= n / 2 && f[i] > 0) { mi = i; break; }
      cf += f[i];
    }
    const median = lo[mi] + ((n / 2 - cf) / f[mi]) * (up[mi] - lo[mi]);
    const label = (i: number) => `${fmt(lo[i])}–${fmt(up[i])}`;
    return {
      mean,
      median,
      modal: label(modalIdx),
      sd: Math.sqrt(variance),
      sdPop: Math.sqrt(varPop),
      variance,
      n,
      tone: 'ok',
      badge: `Mean ≈ ${fmt(mean, 5)}`,
      note: 'Grouped values are estimates: every value is treated as sitting at its class midpoint.',
      chart: { type: 'bar', title: 'Frequency by class', categories: lo.map((_, i) => label(i)), series: [{ name: 'Frequency', values: f }], format: { format: 'number' }, highlight: modalIdx },
      steps: [
        `Midpoints = ${mid.map((m) => fmt(m)).join(', ')}; n = ${fmt(n)}`,
        `Σ f·m = ${fmt(sfx)}, so mean = ${fmt(sfx)} ÷ ${fmt(n)} = ${fmt(mean, 6)}`,
        `Median class ${label(mi)}: ${fmt(lo[mi])} + ((${fmt(n / 2)} − ${fmt(cf)}) ÷ ${fmt(f[mi])}) × ${fmt(up[mi] - lo[mi])} = ${fmt(median, 6)}`,
        `Σ f(m − mean)² = ${fmt(ss, 6)}; sample variance = ${fmt(ss, 6)} ÷ ${fmt(n - 1)} = ${fmt(variance, 6)}`,
        `Sample SD = ${fmt(Math.sqrt(variance), 6)}; population SD = √(${fmt(ss, 6)} ÷ ${fmt(n)}) = ${fmt(Math.sqrt(varPop), 6)}`,
      ],
    };
  },
  content: {
    formula: [
      'm = (lower + upper) ÷ 2,  n = Σf',
      'mean = Σ(f × m) ÷ n',
      'median = L + ((n ÷ 2 − cf) ÷ f) × w',
      's² = Σ f(m − mean)² ÷ (n − 1)',
    ],
    body: [
      'A grouped frequency table lists classes (such as 20 to 30) and how many values fall in each, without the raw data. To estimate the mean, treat every value in a class as if it sat at the class midpoint, multiply by the frequency, add them up and divide by the total frequency.',
      'The modal class is the class with the highest frequency. The median is found by locating the class where the running total first reaches half of n, then interpolating inside it: L is its lower bound, cf the cumulative frequency before it, f its frequency and w its width.',
      'Because the raw values are unknown, the mean, median and standard deviation here are estimates. If you have the raw list, the mean-median-mode and standard deviation calculators give exact answers.',
    ],
    faq: [
      { q: 'What is the mean of classes 0-10 (2), 10-20 (5), 20-30 (8) and 30-40 (5)?', a: 'The midpoints are 5, 15, 25 and 35, n is 20, and Σ f·m is 460, so the estimated mean is 23. The modal class is 20–30 and the median is 23.75.' },
      { q: 'What standard deviation does that table give?', a: 'Σ f(m − 23)² is 1720. Sample variance is 1720 ÷ 19 = 90.53, so the sample SD is 9.51. The population SD is √(1720 ÷ 20) = 9.27.' },
      { q: 'Why is the grouped mean only an estimate?', a: 'Each class hides its real values, so the calculation assumes they sit at the midpoint. The true mean can be a little higher or lower.' },
      { q: 'What if two classes tie for the highest frequency?', a: 'The first of them is shown as the modal class. The data then has more than one mode.' },
      { q: 'Do the classes need equal widths?', a: 'No. The mean and standard deviation use each class midpoint, and the median uses the width of the median class only.' },
    ],
    sources: [{ label: 'Standard grouped-data formulas (midpoint mean, interpolated median, sample and population variance)' }],
  },
  related: ['mean-median-mode', 'standard-deviation', 'bonferroni-correction', 'pert-estimate'],
  examples: [
    // midpoints 5,15,25,35; n 20; Σfm = 10+75+200+175 = 460; mean 23; median 20 + (10-7)/8 x 10 = 23.75
    // Σf(m-23)² = 648+320+32+720 = 1720; sample var 1720/19 = 90.5263, SD 9.51454; pop SD sqrt(86) = 9.27362
    { values: { lower: [0, 10, 20, 30], upper: [10, 20, 30, 40], freq: [2, 5, 8, 5] }, expect: { mean: 23, median: 23.75, modal: '20–30', variance: 90.526316, sd: 9.514537, sdPop: 9.273618, n: 20 }, tolerance: 1e-5 },
    // midpoints 2.5, 7.5; n 4; mean 25/4 = 6.25; median 5 + (2-1)/3 x 5 = 6.66667; Σf(m-mean)² = 14.0625 + 3 x 1.5625 = 18.75; var 6.25, SD 2.5
    { values: { lower: [0, 5], upper: [5, 10], freq: [1, 3] }, expect: { mean: 6.25, median: 6.666667, modal: '5–10', variance: 6.25, sd: 2.5 }, tolerance: 1e-5 },
  ],
});
